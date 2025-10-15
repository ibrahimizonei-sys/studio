
"use client";
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface StretchingJakeProps {
  progress: number;
}

const StretchingJake = ({ progress }: StretchingJakeProps) => {

  const isWaving = progress < 1;
  const bodyScaleX = 1 + (progress / 100) * 50;

  const bodyStyle = useMemo(() => ({
    transform: `scaleX(${bodyScaleX})`,
    transformOrigin: 'left center',
    transition: 'transform 0.2s linear',
  }), [bodyScaleX]);

  return (
    <div className="fixed bottom-0 left-4 w-[200px] h-[250px] z-0" style={{ transform: `translateX(${progress * 80 / 100}vw)` }}>
        <svg
            viewBox="0 0 200 250"
            className="w-full h-full drop-shadow-lg"
        >
            <defs>
                <style>
                    {`
                        @keyframes wave {
                            0% { transform: rotate(0deg); }
                            25% { transform: rotate(-25deg); }
                            50% { transform: rotate(0deg); }
                            75% { transform: rotate(-25deg); }
                            100% { transform: rotate(0deg); }
                        }
                        .waving-arm {
                            animation: wave 2s ease-in-out infinite;
                            transform-origin: 95px 140px;
                        }
                    `}
                </style>
            </defs>
            <g transform="translate(0, 50)">
                {/* Body */}
                <path d="M 50 100 C 40 100, 40 200, 50 200 L 150 200 C 160 200, 160 100, 150 100 Z" fill="#F7B538" style={bodyStyle}/>

                {/* Left Leg */}
                <rect x="65" y="195" width="20" height="30" rx="10" fill="#F7B538"/>
                {/* Right Leg */}
                <rect x="115" y="195" width="20" height="30" rx="10" fill="#F7B538" style={{ transform: `translateX(${ (bodyScaleX -1) * 50 }px)` }}/>

                {/* Head */}
                <g style={{ transform: `translateX(${ (bodyScaleX -1) * 100 }px)` }}>
                    <path d="M 120,50 a 40,40 0 1,1 -80,0 a 40,40 0 1,1 80,0" fill="#F7B538" />
                    <circle cx="90" cy="50" r="35" fill="#F7B538" />
                    <path d="M 90,85 C 100,80 120,90 120,100 L 60,100 C 60,90 80,80 90,85" fill="#F7B538" />
                    
                    {/* Eyes */}
                    <circle cx="70" cy="50" r="12" fill="white" />
                    <circle cx="110" cy="50" r="12" fill="white" />
                    <circle cx="72" cy="52" r="3" fill="black" />
                    <circle cx="108" cy="52" r="3" fill="black" />

                    {/* Snout */}
                    <path d="M 80,65 C 80,75 100,75 100,65 C 100,55 80,55 80,65" fill="#FCCC78" />
                    <path d="M 90,68 C 88,68 88,72 90,72 C 92,72 92,68 90,68" fill="black" />
                </g>

                {/* Waving Arm */}
                <g className={cn({ 'waving-arm': isWaving })} >
                     <path d="M 95,140 C 80,130 60,110 50,80 L 70,75 C 75,100 90,125 95,130 Z" fill="#F7B538" />
                </g>

            </g>
        </svg>
    </div>
  );
};

export default StretchingJake;

    