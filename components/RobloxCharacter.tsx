"use client";

export default function RobloxCharacter({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 100"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* 머리 */}
      <rect x="15" y="5" width="50" height="45" rx="6" fill="#FFD5B0" stroke="#333" strokeWidth="2" />
      {/* 눈 왼쪽 */}
      <rect x="24" y="20" width="12" height="12" rx="2" fill="white" stroke="#333" strokeWidth="1.5" />
      <rect x="27" y="23" width="6" height="6" rx="1" fill="#1a1aff" />
      <rect x="29" y="25" width="2" height="2" fill="white" />
      {/* 눈 오른쪽 */}
      <rect x="44" y="20" width="12" height="12" rx="2" fill="white" stroke="#333" strokeWidth="1.5" />
      <rect x="47" y="23" width="6" height="6" rx="1" fill="#1a1aff" />
      <rect x="49" y="25" width="2" height="2" fill="white" />
      {/* 입 */}
      <rect x="27" y="38" width="26" height="5" rx="2.5" fill="#e26050" />
      {/* 볼 */}
      <ellipse cx="22" cy="36" rx="5" ry="4" fill="#ffaaaa" opacity="0.6" />
      <ellipse cx="58" cy="36" rx="5" ry="4" fill="#ffaaaa" opacity="0.6" />
      {/* 몸통 */}
      <rect x="18" y="52" width="44" height="32" rx="4" fill="#e2231a" stroke="#333" strokeWidth="2" />
      {/* 팔 왼쪽 */}
      <rect x="4" y="52" width="13" height="26" rx="4" fill="#FFD5B0" stroke="#333" strokeWidth="2" />
      {/* 팔 오른쪽 */}
      <rect x="63" y="52" width="13" height="26" rx="4" fill="#FFD5B0" stroke="#333" strokeWidth="2" />
      {/* 다리 왼쪽 */}
      <rect x="18" y="85" width="18" height="14" rx="4" fill="#006eb7" stroke="#333" strokeWidth="2" />
      {/* 다리 오른쪽 */}
      <rect x="44" y="85" width="18" height="14" rx="4" fill="#006eb7" stroke="#333" strokeWidth="2" />
    </svg>
  );
}
