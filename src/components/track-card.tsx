"use client";

import { useState } from 'react';
import Image from 'next/image';
import type { Track } from '@/app/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useInView } from 'react-intersection-observer';
import { Album, Clock, User } from 'lucide-react';

interface TrackCardProps {
  track: Track;
  index: number;
}

const MetadataChip = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string }) => (
  <div className="flex items-center gap-2 bg-black/30 rounded-full px-3 py-1.5 text-sm text-primary-foreground/90">
    <Icon className="w-4 h-4 text-primary" />
    <div>
      <span className="font-bold">{label}:</span> {value}
    </div>
  </div>
);

export function TrackCard({ track, index }: TrackCardProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      ref={ref}
      className={cn(
        'w-72 h-72 flex-shrink-0 perspective-1000',
        inView ? 'animate-card-in' : 'opacity-0'
      )}
      style={{ animationDelay: `${index * 100}ms` }}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className={cn(
          "relative w-full h-full transform-style-3d transition-transform duration-700",
          isFlipped && "transform -rotate-y-180"
        )}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full backface-hidden">
            <Card className="group w-full h-full overflow-hidden border-2 border-foreground/10 bg-card/80 backdrop-blur-sm shadow-lg transition-all duration-300 hover:shadow-primary/20 cursor-pointer">
              <CardContent className="p-0">
                <div className="relative aspect-square w-full h-full">
                  <Image
                    src={track.artwork}
                    alt={track.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={track.dataAiHint}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 p-4">
                  <h3 className="text-xl font-headline font-bold text-primary-foreground text-shadow-md">{track.title}</h3>
                  <p className="text-sm text-primary-foreground/80">{track.artist}</p>
                </div>
              </CardContent>
            </Card>
        </div>

        {/* Back of the card */}
        <div className="absolute w-full h-full backface-hidden transform rotate-y-180">
            <Card className="w-full h-full overflow-hidden border-2 border-primary/50 bg-card/90 backdrop-blur-md shadow-lg flex flex-col justify-center p-6">
                <h3 className="text-2xl font-headline font-bold text-primary text-center mb-4">{track.title}</h3>
                <div className="space-y-3">
                  <MetadataChip icon={User} label="Artist" value={track.artist} />
                  <MetadataChip icon={Album} label="Album" value={track.metadata.album} />
                  <MetadataChip icon={Clock} label="Duration" value={track.metadata.duration} />
                </div>
            </Card>
        </div>
      </div>
    </div>
  );
}
