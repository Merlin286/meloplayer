
"use client";

import { useState, useEffect, useRef } from 'react';
import type { Song } from '@/types';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SongItem } from '@/components/song/song-item';
import Link from 'next/link';
import { usePlayer } from '@/hooks/use-player';
import { getSongsForLibrary } from '@/data/songs';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '../ui/skeleton';

// This function simulates fetching recommendations.
// In a real app, this would call an AI flow.
const fetchRecommendations = (allSongs: Song[], currentSong: Song | null): Song[] => {
  if (allSongs.length === 0) return [];
  
  // Create a copy and shuffle it to get a random recommendation list each time.
  const shuffled = [...allSongs].sort(() => 0.5 - Math.random());
  
  // If a song is playing, try to find songs with a similar mood, otherwise return a random slice.
  if (currentSong?.mood) {
    const moodMatches = shuffled.filter(s => s.mood === currentSong.mood && s.id !== currentSong.id);
    // Combine mood matches with other random songs to ensure enough recommendations.
    const others = shuffled.filter(s => s.mood !== currentSong.mood && s.id !== currentSong.id);
    return [...moodMatches, ...others].slice(0, 10);
  }
  
  return shuffled.slice(0, 10);
};


export function RecommendedSongsList() {
  const [recommendedSongs, setRecommendedSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { currentSong } = usePlayer();
  const { user } = useAuth();


  useEffect(() => {
    setIsLoading(true);
    const allSongs = getSongsForLibrary(user?.id);
    const recommendations = fetchRecommendations(allSongs, currentSong);
    setRecommendedSongs(recommendations);
    setIsLoading(false);
  }, [currentSong, user]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320; // Scroll by a card width + gap
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-6 w-20" />
            </div>
            <div className="flex space-x-4 pb-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="min-w-[180px] w-[180px] space-y-2">
                        <Skeleton className="w-full h-[180px] rounded-lg" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                ))}
            </div>
        </div>
    );
  }

  return (
    <div className="relative group">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold font-headline">Recommended for You</h2>
      </div>
      <div className="relative">
        {/* Left Arrow */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 bg-background/80 hover:bg-background rounded-full h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          onClick={() => scroll('left')}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        {/* Right Arrow */}
         <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-20 bg-background/80 hover:bg-background rounded-full h-10 w-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          onClick={() => scroll('right')}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>

        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto hide-scrollbar space-x-6 pb-4 -mx-2 px-2"
        >
          {recommendedSongs.map((song, index) => (
            <div key={song.id} className="w-[180px] min-w-[180px] snap-start">
              <SongItem song={song} asCard={true} animationIndex={index} />
            </div>
          ))} 
        </div>
      </div>
    </div>
  );
}
