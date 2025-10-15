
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
import StretchingJake from "@/components/icons/stretching-jake";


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
  const [scrollProgress, setScrollProgress] = useState(0);

  const mainContainerRef = useRef<HTMLElement>(null);
  const releaseRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const artistsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Shuffle tracks and artists on initial client-side render
    const sTracks = shuffleArray(initialTracks);
    const sArtists = shuffleArray(initialArtists);
    setShuffledTracks(sTracks);
    setShuffledArtists(sArtists);

    // Set initial active track and artist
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

  useEffect(() => {
    const main = mainContainerRef.current;
    if (!main) return;

    const handleScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = main;
      const totalScrollableWidth = scrollWidth - clientWidth;
      const currentProgress = (scrollLeft / totalScrollableWidth) * 100;
      setScrollProgress(isNaN(currentProgress) ? 0 : currentProgress);
    };

    main.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initial call
    handleScroll();

    return () => {
      main.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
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
        // For artist section, we can use a generic theme image or a specific artist image
        return activeArtist?.photo ?? initialTracks[0]?.artwork;
      case 'release':
      default:
        return initialTracks[0]?.artwork;
    }
  }, [activeSection, activeTrack, activeArtist]);
  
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
      
      <StretchingJake progress={scrollProgress} />
      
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
