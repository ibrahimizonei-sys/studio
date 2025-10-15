import type { Track, Artist } from './types';

const data = {
  "album_info": {
    "title": "JAKE",
    "type": "Music",
    "track_count": 5,
    "total_duration": "11:41"
  },
  "songs": [
    {
      "track_number": 1,
      "title": "Leaving Ooo",
      "artist": "Bara´",
      "album": "JAKE Album",
      "duration": "3:11",
      "publisher": "The Jakeband",
      "cover_art_url": "https://i.postimg.cc/SK5ggrDH/20251002-042837.jpg"
    },
    {
      "track_number": 2,
      "title": "Adventure, Friendship & Harmony",
      "artist": "Bara´",
      "album": "JAKE Album",
      "duration": "3:35",
      "publisher": "The Jakeband",
      "cover_art_url": "https://images.genius.com/c75f3fcb75f705b5b1dcb05d8ecb158b.1000x1000x1.png"
    },
    {
      "track_number": 3,
      "title": "JAKE",
      "artist": "Olive",
      "album": "JAKE Album",
      "duration": "1:42",
      "publisher": "The Jakeband",
      "cover_art_url": "https://images.genius.com/4a6ca1c2f853ff513cae753a084afe48.1000x1000x1.jpg"
    },
    {
      "track_number": 4,
      "title": "Jagger ft. 11Music",
      "artist": "Bara´, 11Music",
      "album": "JAKE Album",
      "duration": "1:24",
      "publisher": "The Jakeband",
      "cover_art_url": "https://i.postimg.cc/G3j5Ck25/20250926-044930.jpg"
    },
    {
      "track_number": 5,
      "title": "Streatching Goals",
      "artist": "SH A HD",
      "album": "JAKE Album",
      "duration": "1:49",
      "publisher": "The Jakeband",
      "cover_art_url": "https://images.genius.com/31deb2652df764970ef3d0bb546581d0.1000x1000x1.jpg"
    }
  ],
  "artist_info": [
    {
      "name": "Bara´",
      "profile_pic_url": "https://i.postimg.cc/jSR8kCKM/Screenshot-20251015-133701.jpg",
      "bio": "THE OWNER"
    },
    {
      "name": "Olive",
      "profile_pic_url": "https://i.postimg.cc/JzRTdtmf/IMG-20251015-133449-259.jpg",
      "bio": "Senior Producer /Signer /Songwriter"
    },
    {
      "name": "SH A HD",
      "profile_pic_url": "https://i.postimg.cc/T3TkHhfX/IMG-20251015-133424-086.jpg",
      "bio": "Music Producer"
    },
    {
        "name": "11Music",
        "profile_pic_url": "https://picsum.photos/seed/11music/500/500",
        "bio": "Featured Artist"
    }
  ]
};

const dominantColors = ["#1a1a1a", "#1a1a1a", "#1a1a1a", "#1a1a1a", "#1a1a1a"];

export const tracks: Track[] = data.songs.map((song, index) => ({
  id: song.track_number,
  title: song.title,
  artist: song.artist,
  artwork: song.cover_art_url,
  dataAiHint: 'album cover', // Generic hint for real images
  dominantColor: dominantColors[index % dominantColors.length],
  metadata: {
    album: song.album,
    duration: song.duration,
    publisher: song.publisher,
  }
}));

export const artists: Artist[] = data.artist_info.map((artist, index) => ({
  id: index + 1,
  name: artist.name,
  photo: artist.profile_pic_url,
  dataAiHint: 'artist portrait', // Generic hint
  bio: artist.bio,
}));


export const AMBIENT_AUDIO_URL = "/audio/ambient-loop.mp3";
export const RELEASE_DATE = "2024-10-17T19:30:00.000Z";
