"use client";

import React from 'react';
import type { Artist } from '@/app/lib/types';
import { ArtistCard } from '@/components/artist-card';
import { cn } from '@/lib/utils';
import { MoveRight } from 'lucide-react';

interface ArtistsSectionProps extends React.HTMLAttributes<HTMLElement> {
    artists: Artist[];
}

export const ArtistsSection = React.forwardRef<HTMLElement, ArtistsSectionProps>(
  ({ artists, className, ...props }, ref) => {
    return (
      <section ref={ref} className={cn("flex flex-col justify-center", className)} {...props}>
        <div className="w-full max-w-lg mx-auto px-4 md:px-8">
            <div className="text-center mb-8 md:mb-12">
                <h2 className="text-4xl md:text-6xl font-headline font-bold text-primary text-shadow-md">The Artists</h2>
                <p className="text-lg text-muted-foreground mt-2">Meet the talent behind the music.</p>
            </div>
            <div className="flex flex-col items-center gap-8">
                {artists.map((artist, index) => (
                    <ArtistCard key={artist.id} artist={artist} index={index} />
                ))}
            </div>
        </div>
      </section>
    );
  }
);

ArtistsSection.displayName = 'ArtistsSection';
