import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductVisualProps {
  imageKey: string;
  alt: string;
  className?: string;
}

export function ProductVisual({ imageKey, alt, className = '' }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageKey === 'svg:architect-mat') {
    return (
      <div
        className={`w-full h-full bg-[#ECEAE3] flex items-center justify-center p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 320 240"
          className="w-full h-full max-w-[260px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="20" y="54" width="280" height="132" rx="6" fill="#D9D5CB" />
          <rect
            x="24"
            y="50"
            width="272"
            height="128"
            rx="4"
            fill="#57534E"
            stroke="#44403C"
            strokeWidth="1.5"
          />
          <rect
            x="32"
            y="58"
            width="256"
            height="112"
            rx="2"
            stroke="#78716C"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <rect x="252" y="144" width="30" height="18" rx="1.5" fill="#B48A4E" />
          <line x1="258" y1="150" x2="276" y2="150" stroke="#292524" strokeWidth="1.2" />
          <line x1="258" y1="155" x2="270" y2="155" stroke="#292524" strokeWidth="1.2" />
          <line x1="24" y1="198" x2="296" y2="198" stroke="#A8A29E" strokeWidth="1" />
          <line x1="24" y1="193" x2="24" y2="203" stroke="#A8A29E" strokeWidth="1" />
          <line x1="296" y1="193" x2="296" y2="203" stroke="#A8A29E" strokeWidth="1" />
          <text
            x="160"
            y="214"
            textAnchor="middle"
            fill="#78716C"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            800 x 360 MM · 4MM MERINO
          </text>
        </svg>
      </div>
    );
  }

  if (failed || !imageKey) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#F2EFE8] to-[#E6E2D8] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Package className="w-7 h-7 text-zinc-400 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium text-zinc-500 line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageKey}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
