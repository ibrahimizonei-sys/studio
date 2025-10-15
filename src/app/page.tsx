"use client";

import { useState, useRef, useEffect } from "react";
import type { Track } from "@/app/lib/types";
import { RELEASE_DATE } from "@/app/lib/data";

import { ReleaseSection } from "@/components/release-section";
import { TracksSection } from "@/components/tracks-section";
import { ArtistsSection } from "@/components/artists-section";
import { BmoTimer } from "@/components/bmo-timer";
import { TrackDetailPopup } from "@/components/track-detail-popup";

export default function Home() {
  const [activeSection, setActiveSection] = useState("release");
  const [activeTrackColor, setActiveTrackColor] = useState("hsl(330, 10%, 10%)");
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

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

  const handleTrackInView = (color: string | null) => {
    if (color) {
      setActiveTrackColor(color);
    }
  };

  const handleTrackSelect = (track: Track) => {
    setSelectedTrack(track);
  };
  
  return (
    <>
      <div
        className="fixed inset-0 -z-20 transition-colors duration-1000"
        style={{ backgroundColor: activeTrackColor }}
      />
      
      {activeSection !== "release" && (
        <BmoTimer releaseDate={RELEASE_DATE} variant="header" />
      )}

      <main ref={mainContainerRef}>
        <ReleaseSection ref={releaseRef} id="release" />
        <TracksSection ref={tracksRef} id="tracks" onTrackInView={handleTrackInView} onTrackSelect={handleTrackSelect} />
        <ArtistsSection ref={artistsRef} id="artists" />
      </main>

      <TrackDetailPopup track={selectedTrack} onOpenChange={(isOpen) => !isOpen && setSelectedTrack(null)} />
    </>
  );
}
