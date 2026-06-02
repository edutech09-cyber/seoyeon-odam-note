"use client";
import { useRef, useState } from "react";

interface Props {
  onImageSelect: (base64: string) => void;
  preview: string | null;
}

export default function ImageUploader({ onImageSelect, preview }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onImageSelect(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative w-full min-h-48 rounded-xl border-3 border-dashed cursor-pointer flex flex-col items-center justify-center transition-all
        ${dragging
          ? "border-blue-400 bg-blue-50"
          : "border-gray-300 bg-white hover:bg-yellow-50 hover:border-yellow-400"
        }`}
      style={{ borderWidth: "3px" }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
      {preview ? (
        <div className="relative w-full flex justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="업로드된 문제"
            className="max-h-72 rounded-xl shadow-md object-contain border-2 border-gray-200"
          />
          <div className="absolute inset-0 flex items-center justify-center rounded-xl opacity-0 hover:opacity-100 bg-black/10 transition-opacity">
            <p className="text-black font-extrabold text-sm bg-yellow-300 px-4 py-2 rounded-lg border-2 border-yellow-500">
              📷 클릭하여 변경
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 p-8 text-center">
          <div className="w-16 h-16 rounded-xl bg-yellow-100 border-2 border-yellow-400 flex items-center justify-center text-3xl">
            📸
          </div>
          <p className="font-extrabold text-gray-700 text-base">문제 사진을 올려봐요!</p>
          <p className="text-gray-500 text-sm">클릭하거나 드래그 앤 드롭</p>
          <p className="text-gray-400 text-xs">JPG, PNG, GIF 지원</p>
        </div>
      )}
    </div>
  );
}
