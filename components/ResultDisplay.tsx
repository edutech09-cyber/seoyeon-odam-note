"use client";
import { useState } from "react";
import FigureDisplay from "./figures/FigureDisplay";

interface AnalysisResult {
  topic: string;
  concept: string;
  problems: string[];
  blanks: { question: string; answer: string }[];
  renderedFigures?: (string | null)[];
}

interface Props {
  result: AnalysisResult;
}

export default function ResultDisplay({ result }: Props) {
  const [showAnswers, setShowAnswers] = useState<Record<number, boolean>>({});

  const toggleAnswer = (i: number) =>
    setShowAnswers((prev) => ({ ...prev, [i]: !prev[i] }));

  const figures = result.renderedFigures ?? [];

  return (
    <div className="space-y-5">
      {/* 주제 & 개념 분석 */}
      <div className="bg-white rounded-2xl p-6 roblox-card">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">🔍</span>
          <h3 className="text-gray-900 font-extrabold text-base">문제 분석</h3>
        </div>
        <div className="mb-4 bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
          <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">📌 주제</span>
          <p className="text-gray-900 font-bold mt-1">{result.topic}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200">
          <span className="text-xs font-extrabold text-green-600 uppercase tracking-wide">📚 관련 개념</span>
          <p className="text-gray-700 mt-1 text-sm leading-relaxed whitespace-pre-line">{result.concept}</p>
        </div>
      </div>

      {/* 유사 문제 */}
      <div className="bg-white rounded-2xl p-6 roblox-card">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">📝</span>
          <h3 className="text-gray-900 font-extrabold text-base">유사 문제</h3>
        </div>
        <div className="space-y-3">
          {result.problems.map((problem, i) => (
            <div key={i} className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200">
              <span className="text-orange-600 text-xs font-extrabold">문제 {i + 1}</span>
              {figures[i] && (
                <div className="bg-white rounded-xl border border-orange-100 mt-2">
                  <FigureDisplay svg={figures[i]} />
                </div>
              )}
              <p className="text-gray-900 mt-2 text-sm leading-relaxed whitespace-pre-line">{problem}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 빈칸 채우기 */}
      <div className="bg-white rounded-2xl p-6 roblox-card">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">✏️</span>
          <h3 className="text-gray-900 font-extrabold text-base">핵심 개념 빈칸 채우기</h3>
        </div>
        <div className="space-y-3">
          {result.blanks.map((item, i) => (
            <div key={i} className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200">
              <div className="flex items-start gap-2">
                <span className="text-purple-600 text-xs font-extrabold mt-0.5 shrink-0 bg-purple-200 rounded-full w-6 h-6 flex items-center justify-center">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-gray-900 text-sm leading-relaxed">{item.question}</p>
                  <button
                    onClick={() => toggleAnswer(i)}
                    className={`mt-2 text-xs font-extrabold cursor-pointer transition-all px-3 py-1.5 rounded-lg roblox-btn
                      ${showAnswers[i]
                        ? "bg-gray-200 text-gray-700 border-2 border-gray-400"
                        : "bg-yellow-400 text-gray-900 border-2 border-yellow-600 hover:bg-yellow-300"
                      }`}
                  >
                    {showAnswers[i] ? "🙈 정답 숨기기" : "💡 정답 보기"}
                  </button>
                  {showAnswers[i] && (
                    <div className="mt-2 bg-white rounded-lg px-3 py-2 border-2 border-green-400">
                      <span className="text-xs text-green-600 font-extrabold">✅ 정답: </span>
                      <span className="text-sm text-gray-900 font-bold">{item.answer}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
