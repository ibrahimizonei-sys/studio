
"use client";
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface StretchingJakeProps {
  progress: number;
}

const StretchingJake = ({ progress }: StretchingJakeProps) => {

  const isWaving = progress < 1;

  // We want Jake's body to stretch across the screen.
  // The total width to stretch is 100vw minus his head and tail width.
  // Let's approximate this with a scale factor.
  // The factor 30 seems to work well on a typical viewport. May need tweaking for different aspect ratios.
  const bodyScaleX = 1 + (progress / 100) * 30;

  const bodyStyle = useMemo(() => ({
    transform: `scaleX(${bodyScaleX})`,
    transformOrigin: 'left center'
  }), [bodyScaleX]);

  // The head needs to move with the end of the stretched body.
  // The body's original width is 100. So the translation is (scaledWidth - originalWidth).
  const headTranslateX = (bodyScaleX - 1) * 100;
  
  const headStyle = useMemo(() => ({
      transform: `translateX(${headTranslateX}px)`,
  }), [headTranslateX]);


  return (
    <div 
        className="fixed bottom-0 left-4 w-[150px] h-[200px] z-20 pointer-events-none" 
        style={{ 
            // This transform moves the whole SVG container.
            // It ensures the head of Jake aligns with the right side of the screen as progress hits 100.
            // It's a bit of a magic formula: progress as a % of viewport width, minus the progress-scaled width of the component itself.
            transform: `translateX(calc(${progress}vw - ${progress * 150 / 100}px - 1rem))` 
        }}
    >
        <svg
            viewBox="0 0 200 250"
            className="w-full h-full drop-shadow-lg"
            style={{ overflow: 'visible' }}
        >
            <defs>
                <style>
                    {`
                        @keyframes wave {
                            0% { transform: rotate(0deg) translate(0px, 0px); }
                            25% { transform: rotate(-25deg) translate(5px, -5px); }
                            50% { transform: rotate(0deg) translate(0px, 0px); }
                            75% { transform: rotate(-25deg) translate(5px, -5px); }
                            100% { transform: rotate(0deg) translate(0px, 0px); }
                        }
                        .waving-arm {
                            animation: wave 2s ease-in-out infinite;
                            transform-origin: 25px 125px;
                        }
                    `}
                </style>
            </defs>
            <g transform="translate(0, 50)">
                {/* Body - A simple rounded rectangle that will stretch */}
                <rect x="20" y="100" width="100" height="50" rx="25" fill="#F7B538" style={bodyStyle}/>

                {/* Left Leg (Waving Arm Side) */}
                <rect x="25" y="145" width="15" height="30" rx="7.5" fill="#F7B538"/>

                {/* Right Leg (Tail Side) */}
                <rect x="50" y="145" width="15" height="30" rx="7.5" fill="#F7B538"/>

                {/* Head Group (includes face, snout, waving arm) */}
                <g style={headStyle} >
                    <g transform="translate(100, 0)">
                        {/* Head shape */}
                        <path d="M 60,30 a 30,30 0 1,1 -60,0 a 30,30 0 1,1 60,0" fill="#F7B538" />
                        <circle cx="30" cy="30" r="28" fill="#F7B538" />
                        <path d="M 30,58 C 40,53 55,60 55,70 L 5,70 C 5,60 20,53 30,58" fill="#F7B538" />
                        
                        {/* Eyes */}
                        <circle cx="15" cy="30" r="10" fill="white" />
                        <circle cx="45" cy="30" r="10" fill="white" />
                        <circle cx="17" cy="32" r="2.5" fill="black" />
                        <circle cx="43" cy="32" r="2.5" fill="black" />

                        {/* Snout */}
                        <path d="M 22,42 C 22,50 38,50 38,42 C 38,34 22,34 22,42" fill="#FCCC78" />
                        <path d="M 30,44 C 28.5,44 28.5,47 30,47 C 31.5,47 31.5,44 30,44" fill="black" />
                        
                        {/* Leg on head */}
                        <rect x="5" y="65" width="15" height="30" rx="7.5" fill="#F7B538"/>
                        <rect x="35" y="65" width="15" height="30" rx="7.5" fill="#F7B538"/>
                    </g>
                </g>

                {/* TAIL/STATIC GROUP */}
                <g>
                    {/* Waving Arm */}
                    <path d="M 25,125 C 15,120 0,100 0,80 L 15,75 C 20,95 20,115 25,120 Z" fill="#F7B538" className={cn({ 'waving-arm': isWaving })}/>
                    
                    {/* Jake's "butt"/tail end */}
                     <path d="M 25,100 a 25,25 0 0,0 0,50" fill="#F7B538" />
                </g>
            </g>
        </svg>
    </div>
  );
};

export default StretchingJake;

