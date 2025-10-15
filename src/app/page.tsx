"use client";

import { useState, useRef, useEffect } from "react";
import type { Track } from "@/app/lib/types";
import { RELEASE_DATE } from "@/app/lib/data";
import Image from "next/image";
import { tracks } from "@/app/lib/data";

import { ReleaseSection } from "@/components/release-section";
import { TracksSection } from "@/components/tracks-section";
import { ArtistsSection } from "@/components/artists-section";
import { BmoTimer } from "@/components/bmo-timer";

export default function Home() {
  const [activeSection, setActiveSection] = useState("release");
  const [activeTrack, setActiveTrack] = useState<Track | null>(tracks[0] || null);

  const mainContainerRef = useRef<HTMLElement>(null);
  const releaseRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const artistsRef = useRef<HTMLDivElement>(null);

  const sectionRefs = [
    { id: "release", ref: releaseRef },
    { id: "tracks", ref: tracksRef },
    { id: "artists", ref: artistsRef },
  ];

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
  
  return (
    <>
       <div className="fixed inset-0 -z-20 transition-all duration-1000">
        {activeTrack && (
          <Image
            src={activeTrack.artwork}
            alt="Blured background"
            fill
            className="object-cover transition-all duration-1000"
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
        <TracksSection ref={tracksRef} id="tracks" onTrackInView={handleTrackInView} />
        <ArtistsSection ref={artistsRef} id="artists" />
      </main>
    </>
  );
}
