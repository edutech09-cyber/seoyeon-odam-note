"use client";

const COUNTS = [1, 3, 5, 10];

interface Props {
  count: number;
  onChange: (count: number) => void;
}

export default function ProblemCountSelector({ count, onChange }: Props) {
  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      <span className="text-gray-700 font-extrabold text-sm">문제 개수:</span>
      {COUNTS.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`w-12 h-12 rounded-xl font-extrabold text-sm border-2 transition-all cursor-pointer roblox-btn
            ${count === n
              ? "bg-yellow-400 text-gray-900 border-yellow-600 scale-110"
              : "bg-white text-gray-700 border-gray-300 hover:border-yellow-400 hover:bg-yellow-50 hover:scale-105"
            }`}
        >
          {n}
        </button>
      ))}
      <span className="text-gray-500 text-sm font-bold">개</span>
    </div>
  );
}
