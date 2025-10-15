"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import type { Track, Artist } from "@/app/lib/types";
import { RELEASE_DATE } from "@/app/lib/data";
import Image from "next/image";
import { tracks as initialTracks, artists as initialArtists } from "@/app/lib/data";

import { ReleaseSection } from "@/components/release-section";
import { TracksSection } from "@/components/tracks-section";
import { ArtistsSection } from "@/components/artists-section";
import { BmoTimer } from "@/components/bmo-timer";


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
    interactionTimeoutRef.current = setTimeout(startAutoScroll, 10000); // Restart after 10s of inactivity
  };


  useEffect(() => {
    const container = mainContainerRef.current;
    
    // Start initial scroll timer
    interactionTimeoutRef.current = setTimeout(startAutoScroll, 5000);

    window.addEventListener('wheel', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    
    // Intersection Observer for section background
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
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
      window.removeEventListener('wheel', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
      sectionRefs.forEach(({ ref }) => {
        if (ref.current) {
          observer.unobserve(ref.current);
        }
      });
    };
  }, []);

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
        return activeArtist?.photo ?? initialTracks[0]?.artwork;
      case 'release':
      default:
        return initialTracks[0]?.artwork;
    }
  }, [activeSection, activeTrack, activeArtist, initialTracks]);
  
  return (
    <>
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
