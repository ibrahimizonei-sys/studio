
"use client";

import { useState, useRef, useEffect, useMemo } from "react";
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

  const mainContainerRef = useRef<HTMLElement>(null);
  const releaseRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const artistsRef = useRef<HTMLDivElement>(null);

  const autoScrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const interactionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  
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

  const stopAutoScroll = () => {
    if (autoScrollIntervalRef.current) {
      clearInterval(autoScrollIntervalRef.current);
      autoScrollIntervalRef.current = null;
    }
    if (interactionTimeoutRef.current) {
      clearTimeout(interactionTimeoutRef.current);
    }
  };

  const startAutoScroll = () => {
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
  };
  
  const handleUserInteraction = () => {
    stopAutoScroll();
    if (!hasInteracted) {
      setHasInteracted(true);
      // Let's not automatically unmute, let the user control it.
      // setIsMuted(false); 
    }
    interactionTimeoutRef.current = setTimeout(startAutoScroll, 10000); // Restart after 10s of inactivity
  };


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
  }, [shuffledArtists]);

  // Handle audio playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    if (!isMuted) {
      audio.play().catch(error => {
          console.error("Audio play failed, user may need to interact with the page first.", error);
          // If autoplay fails, we should probably mute it so the user can unmute it themselves.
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
  }, [activeSection, activeTrack, activeArtist, initialTracks]);
  
  const toggleMute = () => {
    setIsMuted(prev => !prev);
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  };

  return (
    <>
      <audio ref={audioRef} loop autoPlay>
        {/* IMPORTANT: Replace this with your actual audio file URL */}
        <source src="https://file.kiwi/a27e56d9-60d3-4d44-b95a-0e72351d6a17/b48a106a2f1b40a3.webm" type="audio/webm" />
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

    