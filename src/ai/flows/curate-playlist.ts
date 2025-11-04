
'use server';
/**
 * @fileOverview Curates a playlist by intelligently filtering a provided list of songs.
 *
 * - curatePlaylist - A function that takes a command and a song list, returning a curated playlist.
 * - CuratePlaylistInput - The input type for the function.
 * - CuratePlaylistOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import type { Song } from '@/types';
import { z } from 'zod';

// Zod schema for a single song, to be used in the input array
const SongSchema = z.object({
  id: z.string(),
  title: z.string(),
  artist: z.string(),
  album: z.string(),
  url: z.string().optional(),
  coverArtUrl: z.string().optional(),
  dataAiHint: z.string().optional(),
  duration: z.number().optional(),
  language: z.string().optional(),
  mood: z.string().optional(),
  era: z.string().optional(),
  releaseYear: z.number().optional(),
  isPublic: z.boolean().optional(),
  userId: z.string().optional(),
  uploaderName: z.string().optional(),
});


const CuratePlaylistInputSchema = z.object({
  command: z.string().describe('The user\'s voice command, e.g., "Play 80s rock".'),
  availableSongs: z.array(SongSchema).describe('The full list of songs available for the user to search from.'),
});
export type CuratePlaylistInput = z.infer<typeof CuratePlaylistInputSchema>;

const CuratePlaylistOutputSchema = z.object({
  songIds: z.array(z.string()).describe('An array of song IDs for the curated playlist.'),
  response: z.string().describe('A message to show to the user about the playlist.'),
});
export type CuratePlaylistOutput = z.infer<typeof CuratePlaylistOutputSchema>;

// This is the primary exported function that the UI calls.
export async function curatePlaylist(input: CuratePlaylistInput): Promise<CuratePlaylistOutput> {
  // It now correctly calls the Genkit flow with the full song list.
  return curatePlaylistFlow(input);
}

// The Genkit flow, which contains the core AI logic.
const curatePlaylistFlow = ai.defineFlow(
  {
    name: 'curatePlaylistFlow',
    inputSchema: CuratePlaylistInputSchema,
    outputSchema: CuratePlaylistOutputSchema,
  },
  async ({ command, availableSongs }): Promise<CuratePlaylistOutput> => {
    
    const lowerCommand = command.toLowerCase().trim();
    
    // 1. Handle special direct commands first
    const publicSongQueries = ["public uploads", "public upload", "public song", "public songs", "user songs", "user uploads", "user public songs", "public playlist", "community songs"];
    if (publicSongQueries.some(query => lowerCommand.includes(query))) {
        const publicUploads = availableSongs.filter(song => song.isPublic);
        if (publicUploads.length > 0) {
            const shuffled = publicUploads.sort(() => 0.5 - Math.random());
            return {
                songIds: shuffled.map(s => s.id),
                response: `Here's a selection of public songs from the community.`,
            };
        } else {
             return {
                songIds: [],
                response: `I couldn't find any public songs uploaded by users yet.`,
            };
        }
    }

    // 2. Clean the command for searching
    const noiseWords = /\b(play|clay|tay|pley|the|a|an|song|songs|artist|by|from|album|music|and|some|find|me|of|for|playlist|about|something)\b/g;
    const cleanCommand = lowerCommand.replace(noiseWords, " ").replace(/\s+/g, ' ').trim();

    // 3. Check for Moods with smarter grouping
    if (cleanCommand.includes('romantic') || cleanCommand.includes('love')) {
        const romanticSongs = availableSongs.filter(s => 
            s.mood && (s.mood.toLowerCase() === 'romantic' || s.mood.toLowerCase() === 'love')
        );
        if (romanticSongs.length > 0) {
            const shuffled = romanticSongs.sort(() => 0.5 - Math.random());
            return {
                songIds: shuffled.map(s => s.id),
                response: 'Here are some romantic songs to set the mood.',
            };
        }
    }

    const moodKeywords = ['party', 'chill', 'hype', 'upbeat', 'energetic', 'melancholic', 'sad', 'soulful', 'dreamy', 'folk', 'conscious', 'traditional'];
    const foundMood = moodKeywords.find(mood => cleanCommand.includes(mood));

    if (foundMood) {
      const moodMatches = availableSongs.filter(s => s.mood && s.mood.toLowerCase().includes(foundMood));
      if (moodMatches.length > 0) {
        const shuffled = moodMatches.sort(() => 0.5 - Math.random());
        return {
          songIds: shuffled.map(s => s.id),
          response: `Here are some ${foundMood} songs for you.`,
        };
      }
    }
    
    // 4. Prioritize Exact Matches (Title, Album, Artist)
    let matchedSongs: Song[] = [];

    // Prioritize Title match
    matchedSongs = availableSongs.filter(s => s.title.toLowerCase().includes(cleanCommand));
    if (matchedSongs.length > 0) {
      if (matchedSongs.some(s => s.title.toLowerCase() === cleanCommand)) {
        const exactMatches = matchedSongs.filter(s => s.title.toLowerCase() === cleanCommand);
        return {
            songIds: exactMatches.map(s => s.id),
            response: `Now playing "${exactMatches[0].title}".`,
        };
      }
    }

    // Then Album match
    const albumMatches = availableSongs.filter(s => s.album.toLowerCase().includes(cleanCommand));
    if (albumMatches.length > 0) {
      const shuffled = albumMatches.sort(() => 0.5 - Math.random());
      return {
        songIds: shuffled.map(s => s.id),
        response: `Here are some songs from the album "${albumMatches[0].album}".`,
      };
    }
    
    // Then Artist match
    const artistMatches = availableSongs.filter(s => s.artist.toLowerCase().split(',').some(a => a.trim().includes(cleanCommand)));
     if (artistMatches.length > 0) {
        const shuffled = artistMatches.sort(() => 0.5 - Math.random());
        const representativeArtist = artistMatches[0].artist.split(',').find(a => a.trim().toLowerCase().includes(cleanCommand)) || artistMatches[0].artist;
        return {
            songIds: shuffled.map(s => s.id),
            response: `Playing a selection of songs by ${representativeArtist}.`,
        };
    }
    
    if (matchedSongs.length > 0) {
       return {
        songIds: matchedSongs.map(s => s.id),
        response: `Now playing songs with "${cleanCommand}" in the title.`,
      };
    }


    // 5. Fallback to broad keyword search if no direct matches are found
    const searchKeywords = cleanCommand.split(' ').filter(w => w.length > 1);
    if (searchKeywords.length > 0) {
        const keywordMatches = availableSongs.filter(s => {
            const songText = `${s.title} ${s.album} ${s.artist} ${s.mood || ''} ${s.language || ''} ${s.era || ''}`.toLowerCase();
            return searchKeywords.some(kw => songText.includes(kw));
        });

        if (keywordMatches.length > 0) {
            const shuffled = keywordMatches.sort(() => 0.5 - Math.random());
            return {
                songIds: shuffled.map(s => s.id),
                response: `Here are some songs I found related to "${cleanCommand}".`,
            };
        }
    }
    
    // 6. Final fallback if absolutely nothing could be found
    return {
      songIds: [],
      response: `I'm sorry, I couldn't find anything that matched "${command}". Please try a different request!`,
    };
  }
);
