
"use client";
import { useMemo } from 'react';

interface StretchingJakeProps {
  progress: number;
}

const StretchingJake = ({ progress }: StretchingJakeProps) => {
  const scaleX = 1 + (progress / 100) * 1.5;
  const translateX = (progress / 100) * -20;

  const style = useMemo(() => ({
    transform: `translateX(${translateX}%) scaleX(${scaleX})`,
    transition: 'transform 0.1s linear',
  }), [translateX, scaleX]);
  
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
        <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="w-full h-full"
            style={style}
        >
            <path
                d="M -10,30 Q 15,10 40,40 T 90,50 T 120,20"
                stroke="hsl(var(--primary))"
                fill="transparent"
                strokeWidth="8"
                strokeLinecap="round"
            />
            <path
                d="M -10,70 Q 20,90 50,60 T 80,80 T 120,50"
                stroke="hsl(var(--accent))"
                fill="transparent"
                strokeWidth="10"
                strokeLinecap="round"
            />
        </svg>
    </div>
  );
};

export default StretchingJake;
