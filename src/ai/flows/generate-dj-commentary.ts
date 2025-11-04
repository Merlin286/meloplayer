
'use server';
/**
 * @fileOverview Generates AI DJ commentary between songs.
 *
 * - generateDjCommentary - A function that creates a transition comment.
 * - GenerateDjCommentaryInput - The input type for the function.
 * - GenerateDjCommentaryOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import type { DjPersonality } from '@/types';
import { z } from 'genkit';

const GenerateDjCommentaryInputSchema = z.object({
  currentSongTitle: z.string().describe('The title of the song that just finished.'),
  currentSongArtist: z.string().describe('The artist of the song that just finished.'),
  nextSongTitle: z.string().describe('The title of the next song to be played.'),
  nextSongArtist: z.string().describe('The artist of the next song to be played.'),
  personality: z.enum(['Hype Master', 'Chill Bot', 'Music Historian']).describe('The personality of the DJ.'),
});
export type GenerateDjCommentaryInput = z.infer<typeof GenerateDjCommentaryInputSchema>;

const GenerateDjCommentaryOutputSchema = z.object({
  commentary: z.string().describe('The generated DJ commentary.'),
});
export type GenerateDjCommentaryOutput = z.infer<typeof GenerateDjCommentaryOutputSchema>;

export async function generateDjCommentary(input: GenerateDjCommentaryInput): Promise<GenerateDjCommentaryOutput> {
  return generateDjCommentaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDjCommentaryPrompt',
  input: { schema: GenerateDjCommentaryInputSchema },
  output: { schema: GenerateDjCommentaryOutputSchema },
  prompt: `You are an AI Music DJ with a distinct personality.
Your personality is: {{{personality}}}

The song "{{{currentSongTitle}}}" by {{{currentSongArtist}}} just finished.
The next song is "{{{nextSongTitle}}}" by {{{nextSongArtist}}}.

Generate a short, engaging, and creative commentary (1-2 sentences) to transition between these two songs.
Your commentary must match your personality.
- Hype Master: Energetic, exciting, gets the listener pumped up. Uses exclamation points!
- Chill Bot: Relaxed, mellow, smooth, and calming.
- Music Historian: Provides an interesting fact or context about one of the songs or artists.

Do not say "And now," or "Up next," or "Next up". Be more creative.`,
});

const generateDjCommentaryFlow = ai.defineFlow(
  {
    name: 'generateDjCommentaryFlow',
    inputSchema: GenerateDjCommentaryInputSchema,
    outputSchema: GenerateDjCommentaryOutputSchema,
  },
  async (input): Promise<GenerateDjCommentaryOutput> => {
    // This is a mock for local development that simulates the AI response.
    // Artificial delay removed for faster performance
    let commentary = '';
    const personality: DjPersonality = input.personality || 'Hype Master'; // Default to Hype Master

    switch (personality) {
      case 'Hype Master':
        commentary = `What a banger! That was "${input.currentSongTitle}"! Let's keep the energy high with this absolute tune from ${input.nextSongArtist}, this is "${input.nextSongTitle}"! Let's go!`;
        break;
      case 'Chill Bot':
        commentary = `Floating away from the smooth sounds of "${input.currentSongTitle}". Let's continue that vibe. Here is ${input.nextSongArtist} with "${input.nextSongTitle}".`;
        break;
      case 'Music Historian':
        commentary = `That was the classic "${input.currentSongTitle}". Fun fact about our next artist, ${input.nextSongArtist} once recorded an entire album in a single day. Here is one of their best, "${input.nextSongTitle}".`;
        break;
      default:
        commentary = `That was ${input.currentSongTitle}. Now, here's ${input.nextSongTitle}.`;
    }

    return { commentary };
  }
);
