

export type DjPersonality = 'Hype Master' | 'Chill Bot' | 'Music Historian';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  url?: string; // For local files, direct MP3 links, SoundHelix, or Data URIs - NOW OPTIONAL
  coverArtUrl?: string;
  dataAiHint?: string;
  duration?: number; // in seconds
  language?: string;
  mood?: string;
  era?: string; // e.g., '2020s', '1990s'
  releaseYear?: number; // Specific release year
  activity?: string; // e.g., 'workout', 'study'
  isPublic?: boolean; // For user-uploaded songs
  userId?: string;    // For user-uploaded songs (owner)
  uploaderName?: string; // Name of the user who uploaded the song

  originalAudioFileName?: string; // Store original name of uploaded audio file
  originalCoverArtFileName?: string; // Store original name of uploaded cover art

  // Fields for platform links
  platformName?: 'Spotify' | 'Gaana' | 'YouTube' | 'SoundCloud' | 'Other';
  platformUrl?: string;
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
  userId?: string; // For user-specific playlists
  isPublic?: boolean;
  coverArtUrl?: string; // Optional: for user-created playlists
  dataAiHint?: string; // Optional: for user-created playlists
}

export type UserRole = "listener" | "artist_creator";

export interface User {
  id: string;
  email?: string; // Made optional
  phone?: string; // Added optional phone
  name?: string;
  password?: string; // Added for password management
  role?: UserRole;
  dob?: string; // Date of Birth - YYYY-MM-DD format
  djPersonality?: DjPersonality; // Added DJ personality setting
  profilePictureUrl?: string; // For custom profile pictures
}
