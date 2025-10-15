
"use client";

import Image from 'next/image';
import type { Track } from '@/app/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useInView } from 'react-intersection-observer';

interface TrackCardProps {
  track: Track;
  index: number;
  onSelect: (track: Track) => void;
}

export function TrackCard({ track, index, onSelect }: TrackCardProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <div
      ref={ref}
      className={cn(
        'w-72 flex-shrink-0 perspective-1000',
        inView ? 'animate-card-in' : 'opacity-0'
      )}
      style={{ animationDelay: `${index * 100}ms` }}
      onClick={() => onSelect(track)}
    >
      <Card className="group overflow-hidden border-2 border-foreground/10 bg-card/80 backdrop-blur-sm shadow-lg transition-all duration-300 hover:shadow-primary/20 hover:-translate-y-2 cursor-pointer transform-style-3d">
        <CardContent className="p-0 transition-transform duration-300 group-hover:transform-none">
          <div className="relative aspect-square w-full">
            <Image
              src={track.artwork}
              alt={track.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              data-ai-hint={track.dataAiHint}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
             <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
          <div className="absolute bottom-0 left-0 p-4">
            <h3 className="text-xl font-headline font-bold text-primary-foreground text-shadow-md">{track.title}</h3>
            <p className="text-sm text-primary-foreground/80">{track.artist}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
