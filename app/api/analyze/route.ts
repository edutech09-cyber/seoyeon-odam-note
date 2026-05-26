import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { normalizeFigureSpec } from "@/lib/math/normalizeFigureSpec";
import { validateFigureSpec } from "@/lib/math/validateFigure";
import { renderMathFigure } from "@/lib/math/renderMathFigure";
import { fallbackFigure } from "@/lib/math/fallbackFigure";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SUBJECT_NAMES: Record<string, string> = {
  korean: "중학교 국어",
  english: "중학교 영어",
  math: "중학교 수학",
  science: "중학교 과학",
  history: "중학교 역사",
};

const FIGURE_PROMPT = `
수학 과목인 경우, 각 유사 문제에 도형이나 그래프가 필요하면 figures 배열에 포함하세요 (필요 없으면 null).

도형 스펙 형식 (반드시 아래 중 하나):

1. 2D 도형:
{"kind":"geometry2d","figureType":"triangle","points":{"A":[0,0],"B":[6,0],"C":[3,5.2]},"segments":[["A","B"],["B","C"],["C","A"]],"measurements":[{"type":"angle","target":"A","label":"60°"},{"type":"length","target":"AB","label":"6cm"}]}

2. 3D 도형:
{"kind":"solid3d","solidType":"cuboid","width":4,"height":3,"depth":5,"labels":["4cm","5cm","3cm"],"view":{"projection":"isometric","hiddenLineStyle":"dashed"}}
solidType 가능값: "cuboid" | "cube" | "cylinder" | "cone" | "pyramid" | "prism" | "sphere"
cylinder/cone/sphere는 radius 필드 필수

3. 도형 불필요: null

figures 배열은 problems 배열과 같은 길이여야 합니다.`;

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, subject, count } = await req.json();

    if (!imageBase64 || !subject) {
      return NextResponse.json({ error: "이미지와 과목을 선택해주세요." }, { status: 400 });
    }

    const subjectName = SUBJECT_NAMES[subject] ?? subject;
    const problemCount = Number(count) || 3;
    const isMath = subject === "math";

    const jsonSchema = isMath
      ? `{
  "topic": "문제의 주제",
  "concept": "관련 핵심 개념 요약 (3~5문장)",
  "problems": ["유사 문제 1 (선택지 포함 완성된 문제)", ...정확히 ${problemCount}개...],
  "blanks": [{"question": "빈칸 포함 문장", "answer": "정답"}, ...정확히 10개...],
  "figures": [null 또는 도형스펙, ...problems와 같은 길이...]
}`
      : `{
  "topic": "문제의 주제",
  "concept": "관련 핵심 개념 요약 (3~5문장)",
  "problems": ["유사 문제 1 (선택지 포함 완성된 문제)", ...정확히 ${problemCount}개...],
  "blanks": [{"question": "빈칸 포함 문장", "answer": "정답"}, ...정확히 10개...]
}`;

    const prompt = `당신은 ${subjectName} 전문 교사입니다. 업로드된 문제 사진을 분석하여 다음 JSON 형식으로 응답해주세요.

분석 규칙:
1. 업로드된 문제의 주제와 관련 개념을 분석합니다.
2. 동일한 유형의 유사 문제를 ${problemCount}개 생성합니다.
3. 해당 단원의 핵심 개념에 대한 빈칸 채우기 문제를 정확히 10개 생성합니다.
${isMath ? `4. 각 유사 문제에 도형/그래프가 필요하면 figures에 포함합니다.\n${FIGURE_PROMPT}` : ""}

반드시 아래 JSON 형식으로만 응답하세요 (다른 텍스트 없이):
${jsonSchema}`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: imageBase64, detail: "high" },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
      max_tokens: 4000,
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content ?? "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "AI 응답을 파싱할 수 없습니다. 다시 시도해주세요." }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);

    // Process figures through normalize → validate → render pipeline
    if (isMath && Array.isArray(result.figures)) {
      result.renderedFigures = result.figures.map((rawSpec: unknown, idx: number) => {
        // normalize
        let normalized = normalizeFigureSpec(rawSpec);

        // fallback if GPT skipped this figure
        if (!normalized.figure && typeof result.problems[idx] === "string") {
          const fb = fallbackFigure(result.problems[idx]);
          if (fb) normalized = { figure: fb, warnings: ["Used fallback figure"] };
        }

        // validate
        const validation = validateFigureSpec(normalized.figure);

        // render (도형 실패 시 문제 텍스트는 살림, 도형만 null)
        if (!normalized.figure || !validation.ok) return null;

        try {
          return renderMathFigure(normalized.figure);
        } catch {
          return null;
        }
      });
    } else if (isMath) {
      result.renderedFigures = result.problems.map((_: string) => null);
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "서버 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
