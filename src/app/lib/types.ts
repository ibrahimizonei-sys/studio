
export interface Track {
  id: number;
  title: string;
  artist: string;
  artwork: string;
  dataAiHint: string;
  dominantColor: string;
  metadata: {
    producer: string;
    writer: string;
    mixing_engineer: string;
    lyrics: string;
  };
}

export interface Artist {
  id: number;
  name: string;
  photo: string;
  dataAiHint: string;
}
