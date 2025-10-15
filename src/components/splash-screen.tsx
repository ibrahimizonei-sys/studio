
"use client";

import { Button } from '@/components/ui/button';
import { Music } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SplashScreenProps {
  isVisible: boolean;
  onStart: () => void;
}

export function SplashScreen({ isVisible, onStart }: SplashScreenProps) {
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-background/80 backdrop-blur-xl flex flex-col items-center justify-center transition-opacity duration-1000",
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
    >
      <div className="text-center">
        <h1 className="text-6xl md:text-8xl font-headline font-bold text-primary text-shadow-lg">
          OooScroll
        </h1>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-md">
          An auditory adventure awaits. Tap to begin your journey through the Land of Ooo.
        </p>
        <Button
          size="lg"
          className="mt-8 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg hover:shadow-primary/30 transition-all duration-300 transform hover:scale-105"
          onClick={onStart}
        >
          <Music className="mr-2 h-5 w-5" />
          Enter the Experience
        </Button>
      </div>
    </div>
  );
}
