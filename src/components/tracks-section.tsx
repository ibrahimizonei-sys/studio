
"use client";

import React, { useRef, useEffect } from 'react';
import { tracks } from '@/app/lib/data';
import type { Track } from '@/app/lib/types';
import { TrackCard } from '@/components/track-card';
import { cn } from '@/lib/utils';
import { MoveRight, Music4 } from 'lucide-react';

interface TracksSectionProps extends React.HTMLAttributes<HTMLElement> {
  onTrackInView: (track: Track | null) => void;
  onTrackSelect: (track: Track) => void;
}

export const TracksSection = React.forwardRef<HTMLElement, TracksSectionProps>(
  ({ className, onTrackInView, onTrackSelect, ...props }, ref) => {
    const trackRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          const intersectingEntry = entries.find(entry => entry.isIntersecting);
          if (intersectingEntry) {
            const trackId = intersectingEntry.target.getAttribute('data-track-id');
            const track = tracks.find(t => t.id.toString() === trackId);
            onTrackInView(track || null);
          }
        },
        {
          root: null, 
          threshold: 0.5,
        }
      );

      trackRefs.current.forEach(trackRef => {
        if (trackRef) observer.observe(trackRef);
      });

      return () => {
        trackRefs.current.forEach(trackRef => {
          if (trackRef) observer.unobserve(trackRef);
        });
      };
    }, [onTrackInView]);

    return (
      <section ref={ref} className={cn("flex flex-col justify-center", className)} {...props}>
        <div className="w-full">
            <div className="text-center mb-8 md:mb-12">
                <h2 className="text-4xl md:text-6xl font-headline font-bold text-primary text-shadow-md">The Tracks</h2>
                <p className="text-lg text-muted-foreground mt-2">Tap a track to see the magic behind it.</p>
            </div>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background/80 via-background/50 to-transparent z-10" />
                <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background/80 via-background/50 to-transparent z-10" />
                <div className="flex overflow-x-auto gap-6 md:gap-8 py-4 px-16 scrollbar-hide">
                    <div className="flex-shrink-0 w-24 flex flex-col items-center justify-center text-muted-foreground/50">
                        <Music4 className="w-10 h-10 mb-2" />
                        <span className="text-xs uppercase">Swipe</span>
                    </div>
                    {tracks.map((track, index) => (
                        <div
                            key={track.id}
                            ref={el => trackRefs.current[index] = el}
                            data-track-id={track.id}
                        >
                            <TrackCard track={track} index={index} onSelect={onTrackSelect} />
                        </div>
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

TracksSection.displayName = 'TracksSection';
