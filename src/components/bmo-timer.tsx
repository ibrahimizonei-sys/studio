
"use client";

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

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

const calculateTimeLeft = (releaseDate: string): TimeLeft => {
  const difference = +new Date(releaseDate) - +new Date();
  let timeLeft: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

  if (difference > 0) {
    timeLeft = {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }

  return timeLeft;
};

const BmoFace = () => (
    <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-1/3 h-1/4 bg-foreground/10 rounded-full flex items-center justify-around">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <div className="w-8 h-2 rounded-full bg-foreground/20" />
            <div className="w-3 h-3 rounded-full bg-accent" />
        </div>
    </div>
);

export function BmoTimer({ releaseDate, variant }: BmoTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(releaseDate));

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(releaseDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [releaseDate]);

  const formattedReleaseDate = format(new Date(releaseDate), "dd MMM yyyy");
  const pad = (num: number) => num.toString().padStart(2, '0');
  const timerComponents = timeLeft ? [
    { label: 'days', value: pad(timeLeft.days) },
    { label: 'hrs', value: pad(timeLeft.hours) },
    { label: 'min', value: pad(timeLeft.minutes) },
    { label: 'sec', value: pad(timeLeft.seconds) },
  ] : [];

  if (variant === 'hero') {
    return (
      <div className="relative w-[300px] h-[450px] md:w-[350px] md:h-[525px] bg-accent/80 rounded-3xl shadow-2xl p-4 flex flex-col justify-between perspective-1000 transform-style-3d border-4 border-foreground/20">
        <div className="absolute inset-2 bg-accent rounded-2xl" />
        
        <div className="relative z-10 text-center">
            <h2 className="font-headline text-3xl md:text-4xl text-primary-foreground text-shadow-md">Release Date</h2>
            <p className="font-body text-xl md:text-2xl font-bold text-primary-foreground/80 mt-1">{formattedReleaseDate}</p>
        </div>

        <div className="relative z-10 flex-grow flex items-center justify-center">
          <BmoFace />
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-3 text-center">
          {timerComponents.map(({ label, value }) => (
            <div key={label} className="bg-primary/20 rounded-lg p-2 backdrop-blur-sm">
              <div className="text-4xl md:text-5xl font-mono font-bold text-primary-foreground text-shadow-lg">{value}</div>
              <div className="text-xs uppercase tracking-widest text-primary-foreground/70">{label}</div>
            </div>
          ))}
        </div>
        
        <div className="relative z-10 flex justify-between items-center mt-4">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">▲</div>
            <div className="w-16 h-6 rounded-full bg-destructive/80" />
            <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full bg-yellow-400" />
                <div className="w-6 h-6 rounded-full bg-blue-500" />
            </div>
        </div>

      </div>
    );
  }

  // Header variant
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center p-2">
      <div className="flex items-center gap-4 bg-card/80 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-foreground/10">
        <p className="font-headline text-sm text-muted-foreground">Countdown:</p>
        {timeLeft && (
            <p className="font-mono text-lg font-semibold text-foreground">
                {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
            </p>
        )}
      </div>
    </header>
  );
}
