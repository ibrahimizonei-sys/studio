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
        'w-full max-w-sm flex items-center gap-6 p-4 rounded-2xl bg-card/60 backdrop-blur-md border border-white/10 opacity-0',
        inView ? 'animate-card-in' : ''
      )}
      style={{ animationDelay: `${index * 150}ms` }}
    >
      <div className="flex-shrink-0">
          <Card className="overflow-hidden border-2 border-foreground/10 bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-primary/20 transition-shadow duration-300 rounded-full w-24 h-24 md:w-32 md:h-32">
            <CardContent className="p-0">
              <div className="relative aspect-square w-full rounded-full overflow-hidden">
                <Image
                  src={artist.photo}
                  alt={artist.name}
                  fill
                  className="object-cover"
                  data-ai-hint={artist.dataAiHint}
                  sizes="128px"
                />
              </div>
            </CardContent>
          </Card>
      </div>
      <div className="text-left">
        <h3 className="text-xl md:text-2xl font-headline font-semibold text-foreground">{artist.name}</h3>
        <p className="text-sm md:text-base text-muted-foreground">{artist.bio}</p>
      </div>
    </div>
  );
}
