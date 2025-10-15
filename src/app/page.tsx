
"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import type { Track, Artist } from "@/app/lib/types";
import { RELEASE_DATE } from "@/app/lib/data";
import Image from "next/image";
import { tracks as initialTracks, artists as initialArtists } from "@/app/lib/data";
import { Music, Music2 } from "lucide-react";

import { ReleaseSection } from "@/components/release-section";
import { TracksSection } from "@/components/tracks-section";
import { ArtistsSection } from "@/components/artists-section";
import { BmoTimer } from "@/components/bmo-timer";
import { Button } from "@/components/ui/button";


// Function to shuffle an array
const shuffleArray = <T,>(array: T[]): T[] => {
  if (!Array.isArray(array)) {
    console.error("shuffleArray expects an array, but received:", array);
    return [];
  }
  return [...array].sort(() => Math.random() - 0.5);
};


export default function Home() {
  const [activeSection, setActiveSection] = useState("release");
  const [shuffledTracks, setShuffledTracks] = useState<Track[]>([]);
  const [shuffledArtists, setShuffledArtists] = useState<Artist[]>([]);
  
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [activeArtist, setActiveArtist] = useState<Artist | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const mainContainerRef = useRef<HTMLElement>(null);
  const releaseRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const artistsRef = useRef<HTMLDivElement>(null);

  const autoScrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const interactionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  
  useEffect(() => {
    // Shuffle tracks and artists on initial client-side render
    const sTracks = shuffleArray(initialTracks);
    const sArtists = shuffleArray(initialArtists);
    setShuffledTracks(sTracks);
    setShuffledArtists(sArtists);

    if (sTracks.length > 0) {
      setActiveTrack(sTracks[0]);
    }
    if (sArtists.length > 0) {
      setActiveArtist(sArtists[0]);
    }
  }, []);

  const sectionRefs = [
    { id: "release", ref: releaseRef },
    { id: "tracks", ref: tracksRef },
    { id: "artists", ref: artistsRef },
  ];

  const stopAutoScroll = useCallback(() => {
    if (autoScrollIntervalRef.current) {
      clearInterval(autoScrollIntervalRef.current);
      autoScrollIntervalRef.current = null;
    }
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    stopAutoScroll(); // Ensure no multiple intervals
    const container = mainContainerRef.current;
    if (!container) return;

    autoScrollIntervalRef.current = setInterval(() => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      const sectionWidth = clientWidth;
      
      let nextScrollLeft = Math.floor(scrollLeft / sectionWidth) * sectionWidth + sectionWidth;

      if (nextScrollLeft >= scrollWidth) {
        nextScrollLeft = 0; // Loop back to the beginning
      }
      
      container.scrollTo({
        left: nextScrollLeft,
        behavior: 'smooth'
      });
    }, 5000); // Scroll every 5 seconds
  }, [mainContainerRef, stopAutoScroll]);
  
  const handleUserInteraction = useCallback(() => {
    stopAutoScroll();
    interactionTimeoutRef.current = setTimeout(startAutoScroll, 10000); // Restart after 10s of inactivity

    if (!hasInteracted) {
      setIsMuted(false);
      setHasInteracted(true);
    }
  }, [stopAutoScroll, startAutoScroll, hasInteracted]);


  useEffect(() => {
    const container = mainContainerRef.current;
    
    // Start initial scroll timer
    interactionTimeoutRef.current = setTimeout(startAutoScroll, 5000);

    const interactionEvents = ['wheel', 'touchstart', 'keydown', 'click'];
    interactionEvents.forEach(event => window.addEventListener(event, handleUserInteraction));
    
    // Intersection Observer for section background
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            // Also update the active artist when scrolling into the artists section
            if (entry.target.id === 'artists' && shuffledArtists.length > 0) {
              setActiveArtist(shuffledArtists[0]);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    sectionRefs.forEach(({ ref }) => {
      if (ref.current) {
        observer.observe(ref.current);
      }
    });

    return () => {
      stopAutoScroll();
      interactionEvents.forEach(event => window.removeEventListener(event, handleUserInteraction));
      sectionRefs.forEach(({ ref }) => {
        if (ref.current) {
          observer.unobserve(ref.current);
        }
      });
    };
  }, [shuffledArtists, handleUserInteraction, startAutoScroll, stopAutoScroll]);

  // Handle audio playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.muted = isMuted;

    if (!isMuted) {
      audio.play().catch(error => {
          console.error("Audio play failed:", error);
          // If play fails for any reason, ensure we are in a muted state.
          setIsMuted(true);
      });
    } else {
      audio.pause();
    }
  }, [isMuted]);

  const handleTrackInView = (track: Track | null) => {
    if (track) {
      setActiveTrack(track);
    }
  };
  
  const backgroundSource = useMemo(() => {
    switch (activeSection) {
      case 'tracks':
        return activeTrack?.artwork;
      case 'artists':
        // Use the first artist's photo for the artist section background
        return activeArtist?.photo ?? initialTracks[0]?.artwork;
      case 'release':
      default:
        // Default to the first track's artwork for the release section
        return initialTracks[0]?.artwork;
    }
  }, [activeSection, activeTrack, activeArtist]);
  
  const toggleMute = () => {
    setIsMuted(prev => !prev);
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  return (
    <>
      <audio ref={audioRef} loop>
        <source src="https://cdn1.suno.ai/1ee2a8de-1e18-47c5-bd5f-2c7933a9b331.webm" type="audio/webm" />
        Your browser does not support the audio element.
      </audio>

      <Button
        variant="ghost"
        size="icon"
        onClick={toggleMute}
        className="fixed bottom-4 right-4 z-50 bg-black/30 backdrop-blur-md"
      >
        {isMuted ? <Music2 /> : <Music />}
      </Button>

       <div className="fixed inset-0 -z-20 transition-all duration-1000">
        {backgroundSource && (
          <Image
            key={backgroundSource} // Add key to force re-render on change
            src={backgroundSource}
            alt="Blurred background"
            fill
            className="object-cover transition-all duration-1000 animate-card-in"
            style={{
              filter: 'blur(30px) brightness(0.6)',
              transform: 'scale(1.1)'
            }}
          />
        )}
      </div>
      
      {activeSection !== "release" && (
        <BmoTimer releaseDate={RELEASE_DATE} variant="header" />
      )}

      <main ref={mainContainerRef}>
        <ReleaseSection ref={releaseRef} id="release" />
        <TracksSection ref={tracksRef} id="tracks" tracks={shuffledTracks} onTrackInView={handleTrackInView} />
        <ArtistsSection ref={artistsRef} id="artists" artists={shuffledArtists} />
      </main>
    </>
  );
}
