
"use client";

import React from 'react';
import { BmoTimer } from '@/components/bmo-timer';
import { RELEASE_DATE } from '@/app/lib/data';
import { cn } from '@/lib/utils';

interface ReleaseSectionProps extends React.HTMLAttributes<HTMLElement> {}

export const ReleaseSection = React.forwardRef<HTMLElement, ReleaseSectionProps>(
  ({ className, ...props }, ref) => {
    return (
      <section ref={ref} className={cn("flex flex-col items-center justify-center p-4", className)} {...props}>
          <div className="text-center mb-8" style={{ animation: 'fade-in 1s ease-out 0.5s forwards', opacity: 0 }}>
            <h1 className="text-5xl md:text-7xl font-headline font-bold text-primary text-shadow-lg drop-shadow-lg">
              JAKE Album
            </h1>
          </div>
          <BmoTimer releaseDate={RELEASE_DATE} variant="hero" />
      </section>
    );
  }
);

ReleaseSection.displayName = 'ReleaseSection';
