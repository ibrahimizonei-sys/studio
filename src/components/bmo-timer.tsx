
"use client";

import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface BmoTimerProps {
  releaseDate: string;
  variant: 'hero' | 'header';
}

const calculateTimeLeft = (releaseDate: string): TimeLeft | null => {
  const difference = +new Date(releaseDate) - +new  Date();
  if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const BmoFace = () => (
    <div className="absolute inset-0 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
        <div className="w-1/3 h-1/4 flex items-center justify-around">
            <div className="w-3 h-3 rounded-full bg-accent animate-ping" />
            <div className="w-8 h-1 rounded-full bg-foreground/30" />
            <div className="w-3 h-3 rounded-full bg-accent animate-ping animation-delay-300" />
        </div>
    </div>
);

const formatReleaseDate = (dateString: string) => {
  const [dateParts, setDateParts] = useState({ day: "00", month: "00", year: "0000", time: "00:00" });

  useEffect(() => {
      const d = new Date(dateString);
      if (!isNaN(d.getTime())) {
          setDateParts({
              day: d.getDate().toString().padStart(2, '0'),
              month: (d.getMonth() + 1).toString().padStart(2, '0'),
              year: d.getFullYear().toString(),
              time: `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
          });
      }
  }, [dateString]);
  
  return dateParts;
}

export function BmoTimer({ releaseDate, variant }: BmoTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    // Set initial time left
    setTimeLeft(calculateTimeLeft(releaseDate));
    
    // Update time left every second
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(releaseDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [releaseDate]);
  
  const { day, month, year, time } = formatReleaseDate(releaseDate);

  const pad = (num: number) => num.toString().padStart(2, '0');
  
  const timerComponents = useMemo(() => (timeLeft ? [
    { label: 'days', value: pad(timeLeft.days) },
    { label: 'hrs', value: pad(timeLeft.hours) },
    { label: 'min', value: pad(timeLeft.minutes) },
    { label: 'sec', value: pad(timeLeft.seconds) },
  ] : Array(4).fill({ label: '...', value: '00' })), [timeLeft]);


  if (variant === 'hero') {
    return (
      <div 
        className="group relative w-[320px] md:w-[360px] bg-black/30 border-2 border-foreground/10 rounded-3xl shadow-2xl p-4 flex flex-col gap-4 backdrop-blur-md transition-all duration-500 ease-spring"
        style={{ animation: 'bmo-wake 0.8s ease-out forwards' }}
      >
        <div className="absolute -inset-px bg-gradient-to-br from-primary/30 to-accent/30 rounded-3xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Screen */}
        <div className="relative bg-black/50 rounded-xl p-4 flex-grow flex flex-col justify-between border border-white/5 shadow-inner">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

          {/* Date and Time */}
          <div className="text-center font-mono text-primary-foreground/80 tracking-widest relative" style={{'--stagger-index': 2} as React.CSSProperties}>
              <div className="flex justify-center items-baseline gap-2 text-2xl md:text-3xl font-bold text-shadow-lg">
                <span style={{'--stagger-index': 0} as React.CSSProperties} className="slot-flip">{day}</span>
                <span>/</span>
                <span style={{'--stagger-index': 1} as React.CSSProperties} className="slot-flip">{month}</span>
                <span>/</span>
                <span style={{'--stagger-index': 2} as React.CSSProperties} className="slot-flip">{year}</span>
                <span style={{'--stagger-index': 3} as React.CSSProperties} className="ml-3 text-2xl slot-flip">{time}</span>
              </div>
              <p className="text-xs uppercase text-primary-foreground/50 type-in" style={{'--stagger-index': 4} as React.CSSProperties}>Sudan Time (GMT+3)</p>
          </div>

          <div className="relative flex-grow flex items-center justify-center my-4">
            <BmoFace />
          </div>

          {/* Countdown */}
          <div className="grid grid-cols-4 gap-2 text-center" style={{'--stagger-index': 5} as React.CSSProperties}>
            {timerComponents.map(({ label, value }, index) => (
              <div key={index} className="countdown-cascade bg-black/30 rounded-md p-1 border border-white/5" style={{'--stagger-index': index} as React.CSSProperties}>
                <div className="text-3xl md:text-4xl font-mono font-bold text-accent text-shadow-lg">{value}</div>
                <div className="text-[10px] uppercase tracking-widest text-accent/60">{label}</div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Buttons */}
        <div className="flex justify-between items-center px-4" style={{'--stagger-index': 6} as React.CSSProperties}>
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl pop-in">▲</div>
            <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-yellow-400 pop-in" style={{'--stagger-index': 1} as React.CSSProperties}/>
                <div className="w-8 h-8 rounded-full bg-blue-500 pop-in" style={{'--stagger-index': 2} as React.CSSProperties}/>
                <div className="w-8 h-8 rounded-full bg-red-500 pop-in" style={{'--stagger-index': 3} as React.CSSProperties}/>
            </div>
        </div>
      </div>
    );
  }

  // Header variant
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center p-2">
      <div className="flex items-center gap-4 bg-accent/90 backdrop-blur-md rounded-full px-4 py-1 shadow-lg border border-foreground/10">
        <div className="w-4 h-4 rounded-full bg-accent-foreground/20 flex items-center justify-center">
            <div className="w-1 h-1 bg-accent rounded-full animate-ping"/>
        </div>
        {timeLeft && (
            <p className="font-mono text-base font-semibold text-accent-foreground">
                {pad(timeLeft.days)}:{pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
            </p>
        )}
      </div>
    </header>
  );
}
