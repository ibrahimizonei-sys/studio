
"use client";

import Image from 'next/image';
import type { Track } from '@/app/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';

interface TrackDetailPopupProps {
  track: Track | null;
  onOpenChange: (open: boolean) => void;
}

const MetadataChip = ({ label, value }: { label: string, value: string }) => (
  <div className="bg-secondary text-secondary-foreground rounded-full px-4 py-2 text-sm">
    <span className="font-semibold">{label}:</span> {value}
  </div>
);

export function TrackDetailPopup({ track, onOpenChange }: TrackDetailPopupProps) {
  if (!track) return null;

  return (
    <Dialog open={!!track} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 m-0 w-screen h-screen max-w-none rounded-none border-none bg-card/80 backdrop-blur-lg flex flex-col md:flex-row overflow-y-auto">
        <div className="w-full md:w-1/2 lg:w-2/5 flex-shrink-0 relative">
          <Image
            src={track.artwork}
            alt={track.title}
            fill
            className="object-cover"
            data-ai-hint={track.dataAiHint}
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
        <div className="w-full md:w-1/2 lg:w-3/5 p-6 md:p-10 lg:p-12 flex flex-col">
          <DialogHeader className="text-left mb-6">
            <DialogTitle className="font-headline text-4xl md:text-6xl font-bold text-primary">
              {track.title}
            </DialogTitle>
            <DialogDescription className="text-xl md:text-2xl text-muted-foreground mt-2">
              by {track.artist}
            </DialogDescription>
          </DialogHeader>
          
          <div className="mb-8">
            <h4 className="text-lg font-semibold mb-3 text-foreground/80">Credits</h4>
            <div className="flex flex-wrap gap-3">
              <MetadataChip label="Producer" value={track.metadata.producer} />
              <MetadataChip label="Writer" value={track.metadata.writer} />
              <MetadataChip label="Mixing" value={track.metadata.mixing_engineer} />
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-3 text-foreground/80">Lyrics</h4>
            <p className="text-foreground/90 whitespace-pre-wrap font-serif italic text-lg leading-relaxed">
              &ldquo;{track.metadata.lyrics}&rdquo;
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
