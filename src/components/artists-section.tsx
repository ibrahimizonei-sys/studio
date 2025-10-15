
"use client";

import React from 'react';
import { artists } from '@/app/lib/data';
import { ArtistCard } from '@/components/artist-card';
import { cn } from '@/lib/utils';
import { MoveRight } from 'lucide-react';

interface ArtistsSectionProps extends React.HTMLAttributes<HTMLElement> {}

export const ArtistsSection = React.forwardRef<HTMLElement, ArtistsSectionProps>(
  ({ className, ...props }, ref) => {
    return (
      <section ref={ref} className={cn("flex flex-col justify-center", className)} {...props}>
        <div className="w-full max-w-7xl mx-auto px-4 md:px-8">
            <div className="text-center mb-8 md:mb-12">
                <h2 className="text-4xl md:text-6xl font-headline font-bold text-primary text-shadow-md">The Artists</h2>
                <p className="text-lg text-muted-foreground mt-2">Meet the talent behind the music.</p>
            </div>
            <div className="relative">
                <div className="flex overflow-x-auto gap-6 md:gap-8 py-4 px-4 scrollbar-hide">
                    {artists.map((artist, index) => (
                        <ArtistCard key={artist.id} artist={artist} index={index} />
                    ))}
                    <div className="flex-shrink-0 w-24 flex items-center justify-center text-muted-foreground">
                        <MoveRight className="w-10 h-10 animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
      </section>
    );
  }
);

ArtistsSection.displayName = 'ArtistsSection';
