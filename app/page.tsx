"use client";
import { useState } from "react";
import SubjectSelector from "@/components/SubjectSelector";
import ImageUploader from "@/components/ImageUploader";
import ProblemCountSelector from "@/components/ProblemCountSelector";
import ResultDisplay from "@/components/ResultDisplay";
import RobloxCharacter from "@/components/RobloxCharacter";

interface AnalysisResult {
  topic: string;
  concept: string;
  problems: string[];
  blanks: { question: string; answer: string }[];
}

export default function Home() {
  const [subject, setSubject] = useState("korean");
  const [count, setCount] = useState(3);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (base64: string) => {
    setImageBase64(base64);
    setPreview(base64);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!imageBase64) {
      setError("문제 사진을 먼저 업로드해줘요! 📸");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, subject, count }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "오류가 발생했어요. 다시 시도해봐요!");
      } else {
        setResult(data);
      }
    } catch {
      setError("네트워크 오류가 발생했어요. 다시 시도해줘요!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* 상단 배너 */}
      <div className="bg-gradient-to-r from-red-500 via-orange-400 to-yellow-400 px-4 py-3 text-center">
        <p className="text-white font-extrabold text-xs tracking-wide">
          🎮 AI 오답노트 — 문제 사진을 올리면 유사 문제를 만들어줘요!
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-3">
            <RobloxCharacter className="w-16 h-20 bounce-slow" />
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                서연이의
              </h1>
              <h1 className="text-3xl font-extrabold text-red-500 leading-tight">
                오답노트 📒
              </h1>
            </div>
            <RobloxCharacter className="w-16 h-20 bounce-slow" />
          </div>
          <p className="text-gray-500 text-sm font-bold">
            문제 사진을 올리면 AI가 비슷한 문제를 만들어줘요! 🚀
          </p>
        </div>

        {/* 메인 카드 */}
        <div className="bg-white rounded-2xl shadow-md roblox-card p-6 space-y-6">

          {/* 과목 선택 */}
          <div>
            <h2 className="text-gray-900 font-extrabold text-sm mb-3">
              🎯 과목 선택
            </h2>
            <SubjectSelector selected={subject} onChange={setSubject} />
          </div>

          {/* 구분선 */}
          <div className="border-t-2 border-dashed border-gray-200" />

          {/* 이미지 업로드 */}
          <div>
            <h2 className="text-gray-900 font-extrabold text-sm mb-3">
              📸 문제 사진 업로드
            </h2>
            <ImageUploader onImageSelect={handleImageSelect} preview={preview} />
          </div>

          {/* 구분선 */}
          <div className="border-t-2 border-dashed border-gray-200" />

          {/* 문제 개수 선택 */}
          <div>
            <h2 className="text-gray-900 font-extrabold text-sm mb-3">
              🔢 생성할 유사 문제 개수
            </h2>
            <ProblemCountSelector count={count} onChange={setCount} />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl px-4 py-3 text-red-600 text-sm text-center font-bold">
              ❌ {error}
            </div>
          )}

          {/* 생성 버튼 */}
          <button
            onClick={handleAnalyze}
            disabled={loading || !imageBase64}
            className={`w-full py-4 rounded-xl font-extrabold text-base transition-all cursor-pointer roblox-btn
              ${loading || !imageBase64
                ? "bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed"
                : "bg-red-500 text-white border-2 border-red-700 hover:bg-red-400 active:scale-[0.98]"
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI가 문제를 분석 중이에요...
              </span>
            ) : (
              "🎮 문제 생성하기!"
            )}
          </button>
        </div>

        {/* 결과 */}
        {result && (
          <div className="mt-6">
            <div className="text-center mb-4">
              <span className="inline-block bg-green-100 border-2 border-green-400 rounded-xl px-4 py-2 text-green-700 font-extrabold text-sm">
                🎉 문제 생성 완료!
              </span>
            </div>
            <ResultDisplay result={result} />
          </div>
        )}

        {/* 푸터 */}
        <p className="text-center text-gray-400 text-xs mt-8 font-bold">
          powered by GPT-4o Vision 🤖
        </p>
      </div>
    </div>
  );
}
