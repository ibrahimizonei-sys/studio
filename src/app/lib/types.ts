
export interface Track {
  id: number;
  title: string;
  artist: string;
  artwork: string;
  dataAiHint: string;
  dominantColor: string;
  metadata: {
    album: string;
    duration: string;
    publisher: string;
  };
}

export interface Artist {
  id: number;
  name: string;
  photo: string;
  dataAiHint: string;
  bio: string;
}
