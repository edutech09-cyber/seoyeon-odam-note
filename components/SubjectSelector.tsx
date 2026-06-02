"use client";

const SUBJECTS = [
  { id: "korean",  label: "국어",  color: "bg-red-500 border-red-700 text-white",    inactive: "bg-white text-red-500 border-red-400 hover:bg-red-50" },
  { id: "english", label: "영어",  color: "bg-blue-500 border-blue-700 text-white",  inactive: "bg-white text-blue-500 border-blue-400 hover:bg-blue-50" },
  { id: "math",    label: "수학",  color: "bg-green-500 border-green-700 text-white", inactive: "bg-white text-green-500 border-green-400 hover:bg-green-50" },
  { id: "science", label: "과학",  color: "bg-orange-500 border-orange-700 text-white", inactive: "bg-white text-orange-500 border-orange-400 hover:bg-orange-50" },
  { id: "history", label: "역사",  color: "bg-purple-500 border-purple-700 text-white", inactive: "bg-white text-purple-500 border-purple-400 hover:bg-purple-50" },
];

interface Props {
  selected: string;
  onChange: (subject: string) => void;
}

export default function SubjectSelector({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {SUBJECTS.map((subject) => {
        const isActive = selected === subject.id;
        return (
          <button
            key={subject.id}
            onClick={() => onChange(subject.id)}
            className={`px-5 py-2.5 rounded-lg font-extrabold text-sm border-2 transition-all cursor-pointer roblox-btn
              ${isActive ? subject.color : subject.inactive}`}
          >
            {subject.label}
          </button>
        );
      })}
    </div>
  );
}
