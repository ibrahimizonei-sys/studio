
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
          <div className="animate-card-in" style={{ animationDelay: '200ms', opacity: 0 }}>
            <h1 className="text-5xl md:text-7xl font-headline font-bold text-center text-primary text-shadow-lg mb-8 drop-shadow-lg">
              JAKE Album
            </h1>
          </div>
          <div className="animate-card-in" style={{ animationDelay: '400ms', opacity: 0 }}>
            <BmoTimer releaseDate={RELEASE_DATE} variant="hero" />
          </div>
      </section>
    );
  }
);

ReleaseSection.displayName = 'ReleaseSection';
