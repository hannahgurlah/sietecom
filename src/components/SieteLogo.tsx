'use client';

import { useState } from 'react';

export function SieteLogo({ className = 'h-12 w-auto' }: { className?: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/siete-logo.jpg"
        alt="SIETE.com"
        onError={() => setImgFailed(true)}
        className={`object-contain ${className}`}
      />
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 select-none">
      <span className="text-2xl font-black tracking-tight text-[#004aad]">
        SIETE
      </span>
      <span className="rounded-md bg-[#fbbf24] px-1.5 py-0.5 text-sm font-extrabold text-[#004aad]">
        .com
      </span>
    </div>
  );
}
