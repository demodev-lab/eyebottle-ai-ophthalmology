export function DefaultEyeIcon({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* 원형 배경 */}
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="#f0f9ff"
        stroke="#0ea5e9"
        strokeWidth="2"
      />
      
      {/* 의료 십자가 */}
      <rect x="42" y="25" width="16" height="50" rx="2" fill="#0ea5e9"/>
      <rect x="25" y="42" width="50" height="16" rx="2" fill="#0ea5e9"/>
      
      {/* 내부 흰색 십자가 (더 선명하게) */}
      <rect x="45" y="28" width="10" height="44" rx="1" fill="white"/>
      <rect x="28" y="45" width="44" height="10" rx="1" fill="white"/>
    </svg>
  );
}