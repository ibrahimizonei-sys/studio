"use client";

import Image from 'next/image';
import type { Artist } from '@/app/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useInView } from 'react-intersection-observer';

interface ArtistCardProps {
  artist: Artist;
  index: number;
}

export function ArtistCard({ artist, index }: ArtistCardProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <div
      ref={ref}
      className={cn(
        'w-64 flex-shrink-0 animate-card-in opacity-0',
        inView ? 'animate-card-in' : 'opacity-0'
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <Card className="overflow-hidden border-2 border-foreground/10 bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-primary/20 transition-shadow duration-300 rounded-full w-48 h-48 mx-auto">
        <CardContent className="p-0">
          <div className="relative aspect-square w-full rounded-full overflow-hidden">
            <Image
              src={artist.photo}
              alt={artist.name}
              fill
              className="object-cover"
              data-ai-hint={artist.dataAiHint}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        </CardContent>
      </Card>
      <div className="p-4 mt-2 text-center">
        <h3 className="text-lg font-headline font-semibold text-foreground">{artist.name}</h3>
        <p className="text-sm text-muted-foreground">{artist.bio}</p>
      </div>
    </div>
  );
}
