
import type { Track, Artist } from './types';
import imageData from './placeholder-images.json';

const getImageUrl = (image: { seed: string; width: number; height: number; }) => `https://picsum.photos/seed/${image.seed}/${image.width}/${image.height}`;

const lyricsPlaceholder = "Whispers in the candy floss clouds, secrets told to laughing crowds. A river of soda, a mountain of pie, under a marzipan sky.";

export const tracks: Track[] = [
  {
    id: 1,
    title: "Bacon Pancakes",
    artist: "Jake the Dog",
    artwork: getImageUrl(imageData.tracks[0]),
    dataAiHint: imageData.tracks[0].hint,
    dominantColor: "#E84A9B", // Bubblegum Pink
    metadata: {
      producer: "Finn the Human",
      writer: "Jake the Dog",
      mixing_engineer: "Princess Bubblegum",
      lyrics: "Bacon pancakes, makin' bacon pancakes, Take some bacon and I'll put it in a pancake, Bacon pancakes, that's what it's gonna make, Bacon pancaaake!"
    }
  },
  {
    id: 2,
    title: "My Lumps",
    artist: "Lumpy Space Princess",
    artwork: getImageUrl(imageData.tracks[1]),
    dataAiHint: imageData.tracks[1].hint,
    dominantColor: "#F7B538", // Lumpy Gold
    metadata: {
      producer: "Lumpy Space King",
      writer: "Lumpy Space Princess",
      mixing_engineer: "Melissa",
      lyrics: "These lumps, I know you wanna slump upon my lumps, but you can't, 'cause you're a chump."
    }
  },
  {
    id: 3,
    title: "A Gunter's Lament",
    artist: "Ice King",
    artwork: getImageUrl(imageData.tracks[2]),
    dataAiHint: imageData.tracks[2].hint,
    dominantColor: "#44A1D7", // Ice Blue
    metadata: {
      producer: "Ice King",
      writer: "Orgalorg",
      mixing_engineer: "Gunter",
      lyrics: "Wenk, wenk, wenk... wenk. Wenk!"
    }
  },
  {
    id: 4,
    title: "Finn Cakes",
    artist: "Finn the Human",
    artwork: getImageUrl(imageData.tracks[3]),
    dataAiHint: imageData.tracks[3].hint,
    dominantColor: "#52B788", // Grass Green
    metadata: {
      producer: "Jake the Dog",
      writer: "Finn the Human",
      mixing_engineer: "Neptr",
      lyrics: "A special kind of cake, for my best mate. Topped with adventure, tastes so great!"
    }
  },
  {
    id: 5,
    title: "Mathematical!",
    artist: "Princess Bubblegum",
    artwork: getImageUrl(imageData.tracks[4]),
    dataAiHint: imageData.tracks[4].hint,
    dominantColor: "#44D7B8", // PB Turquoise
    metadata: {
      producer: "Root Beer Guy",
      writer: "Princess Bubblegum",
      mixing_engineer: "Science the Rat",
      lyrics: "Algebraic! Rhombus! The numbers sing a chorus. Logic and reason, for every season."
    }
  }
];

export const artists: Artist[] = [
  {
    id: 1,
    name: "Marceline",
    photo: getImageUrl(imageData.artists[0]),
    dataAiHint: imageData.artists[0].hint,
  },
  {
    id: 2,
    name: "Jake the Dog",
    photo: getImageUrl(imageData.artists[1]),
    dataAiHint: imageData.artists[1].hint,
  },
  {
    id: 3,
    name: "Lumpy Space Princess",
    photo: getImageUrl(imageData.artists[2]),
    dataAiHint: imageData.artists[2].hint,
  },
  {
    id: 4,
    name: "Ice King",
    photo: getImageUrl(imageData.artists[3]),
    dataAiHint: imageData.artists[3].hint,
  }
];

export const AMBIENT_AUDIO_URL = "/audio/ambient-loop.mp3";
export const RELEASE_DATE = "2024-10-17T19:30:00.000Z";
