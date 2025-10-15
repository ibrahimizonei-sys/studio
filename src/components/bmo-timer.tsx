"use client";

import { useState, useEffect } from 'react';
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
  const difference = +new Date(releaseDate) - +new Date();
  if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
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

const formatReleaseDate = (dateString: string) => {
  const [date, setDate] = useState({datePart: "Loading...", timePart: ""});
  
  useEffect(() => {
    const d = new Date(dateString);
    if (!isNaN(d.getTime())) {
      const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
      const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
      setDate({
          datePart: d.toLocaleDateString('en-US', dateOptions).replace(',', ''),
          timePart: d.toLocaleTimeString('en-US', timeOptions)
      });
    }
  }, [dateString]);
  
  return date;
}

export function BmoTimer({ releaseDate, variant }: BmoTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(releaseDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(releaseDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [releaseDate]);
  
  const { datePart, timePart } = formatReleaseDate(releaseDate);

  const pad = (num: number) => num.toString().padStart(2, '0');
  
  const timerComponents = timeLeft ? [
    { label: 'days', value: pad(timeLeft.days) },
    { label: 'hrs', value: pad(timeLeft.hours) },
    { label: 'min', value: pad(timeLeft.minutes) },
    { label: 'sec', value: pad(timeLeft.seconds) },
  ] : Array(4).fill({ label: '...', value: '00' });


  if (variant === 'hero') {
    return (
      <div className="relative w-[300px] h-[450px] md:w-[320px] md:h-[480px] bg-accent/80 rounded-3xl shadow-2xl p-6 flex flex-col justify-between perspective-1000 transform-style-3d border-4 border-foreground/20">
        <div className="absolute inset-2 bg-accent rounded-2xl" />
        
        <div className="relative z-10 text-center">
            <h2 className="font-mono text-xl md:text-2xl text-primary-foreground/80 tracking-widest">RELEASE DATE</h2>
            <p className="font-body text-2xl md:text-3xl font-bold text-primary-foreground mt-1">{datePart}</p>
            <p className="font-mono text-lg md:text-xl font-bold text-primary-foreground/80">{timePart} GMT+3</p>
        </div>

        <div className="relative z-10 flex-grow flex items-center justify-center">
          <BmoFace />
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 text-center">
          {timerComponents.map(({ label, value }, index) => (
            <div key={index} className="bg-primary/20 rounded-lg p-2 backdrop-blur-sm">
              <div className="text-4xl md:text-5xl font-mono font-bold text-primary-foreground text-shadow-lg">{value}</div>
              <div className="text-xs uppercase tracking-widest text-primary-foreground/70">{label}</div>
            </div>
          ))}
        </div>
        
        <div className="relative z-10 flex justify-between items-center mt-6">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-2xl">▲</div>
            <div className="w-20 h-8 rounded-full bg-destructive/80" />
            <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-yellow-400" />
                <div className="w-8 h-8 rounded-full bg-blue-500" />
            </div>
        </div>

      </div>
    );
  }

  // Header variant
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center p-2">
      <div className="flex items-center gap-4 bg-card/80 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-foreground/10" style={{backgroundColor: 'hsl(var(--accent) / 0.8)'}}>
        <p className="font-headline text-sm text-accent-foreground/80">Countdown:</p>
        {timeLeft && (
            <p className="font-mono text-lg font-semibold text-accent-foreground">
                {pad(timeLeft.days)}:{pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
            </p>
        )}
      </div>
    </header>
  );
}
