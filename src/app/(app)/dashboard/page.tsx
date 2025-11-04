
"use client";

import { PageHeader } from "@/components/common/page-header";
import { SongList } from "@/components/song/song-list";
import { getSongsForLibrary } from "@/data/songs";
import { Button } from "@/components/ui/button";
import { Heart, Play, Shuffle } from "lucide-react";
import { usePlayer } from "@/hooks/use-player";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import type { Song } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { RecommendedSongsList } from "@/components/recommendations/recommended-songs-list";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

const LeftArrow = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 512" fill="currentColor" className="h-6 w-6">
        <path d="M9.4 278.6c-12.5-12.5-12.5-32.8 0-45.3l128-128c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3L89.3 256l93.4 93.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0l-128-128z"/>
    </svg>
);

const RightArrow = () => (
     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 512" fill="currentColor" className="h-6 w-6">
        <path d="M246.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-128-128c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L166.7 256 73.4 349.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l128-128z"/>
    </svg>
);


export default function DashboardPage() {
  const { playSong, likedSongs, toggleLikeSong } = usePlayer();
  const { user } = useAuth();
  const { toast } = useToast();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Directly use useMemo which will re-calculate when `user` changes.
  const allSongs = useMemo(() => getSongsForLibrary(user?.id), [user]);
  
  const trendingSong = useMemo(() => {
    const amaranSongs = allSongs.filter(s => s.album === 'Amaran');
    return amaranSongs.length > 0 ? amaranSongs[0] : (allSongs.length > 0 ? allSongs[0] : null);
  }, [allSongs]);

  const topArtists = useMemo(() => {
    const artistsMap = new Map<string, { songsCount: number; coverArtUrls: Set<string>; dataAiHints: Set<string>; }>();
    allSongs.forEach(song => {
      const artistNames = song.artist.split(',').map(name => name.trim());
      artistNames.forEach(name => {
        if (!artistsMap.has(name)) artistsMap.set(name, { songsCount: 0, coverArtUrls: new Set(), dataAiHints: new Set() });
        const artistData = artistsMap.get(name)!;
        artistData.songsCount++;
        if(song.coverArtUrl) artistData.coverArtUrls.add(song.coverArtUrl);
        if(song.dataAiHint) artistData.dataAiHints.add(song.dataAiHint);
      });
    });
    return Array.from(artistsMap.entries())
      .map(([name, data]) => ({ 
          name, 
          songsCount: data.songsCount,
          coverArtUrl: `https://source.unsplash.com/featured/128x128/?musician ${encodeURIComponent(name)}`,
          dataAiHint: name.toLowerCase().split(' ').slice(0, 2).join(' ') || "musician portrait"
      }))
      .sort((a, b) => b.songsCount - a.songsCount)
      .slice(0, 10);
  }, [allSongs]);

  const popularAlbums = useMemo(() => {
    const albumsMap = new Map<string, { songsCount: number; artist: string }>();
    allSongs.forEach(song => {
      if (!albumsMap.has(song.album)) {
        albumsMap.set(song.album, { songsCount: 0, artist: song.artist });
      }
      albumsMap.get(song.album)!.songsCount++;
    });
    return Array.from(albumsMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.songsCount - a.songsCount)
      .slice(0, 15);
  }, [allSongs]);

  const isTrendingLiked = useMemo(() => trendingSong ? likedSongs.includes(trendingSong.id) : false, [trendingSong, likedSongs]);

  const handlePlayTrending = useCallback(() => {
    if (trendingSong) {
      playSong(trendingSong, [trendingSong]);
    }
  }, [playSong, trendingSong]);

  const handleToggleLikeTrending = useCallback(() => {
    if (trendingSong) {
      toggleLikeSong(trendingSong.id);
    }
  }, [toggleLikeSong, trendingSong]);

  const handleScroll = useCallback((direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
        const { current } = scrollContainerRef;
        const scrollAmount = current.offsetWidth * 0.8;
        current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  }, []);

  const handleShufflePlay = useCallback(() => {
    if (allSongs.length > 0) {
      const shuffledSongs = [...allSongs].sort(() => 0.5 - Math.random());
      playSong(shuffledSongs[0], shuffledSongs);
      toast({
        title: "Shuffle Play",
        description: "Playing all songs in your current library view, shuffled.",
      });
    }
  }, [allSongs, playSong, toast]);

  return (
    <div className="space-y-12">
      {trendingSong && (
        <section className="bg-card rounded-xl p-8">
            <div>
                <p className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">Trending New Hit</p>
                <h1 className="text-4xl md:text-6xl font-extrabold my-2 drop-shadow-lg font-headline">{trendingSong.title}</h1>
                <p className="text-lg text-muted-foreground">{trendingSong.artist}</p>
                <div className="flex items-center gap-4 mt-6">
                    <Button onClick={handlePlayTrending} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full font-bold px-8">
                        <Play className="mr-2 h-5 w-5" /> Listen Now
                    </Button>
                    <Button onClick={handleToggleLikeTrending} variant="outline" size="icon" className={cn("rounded-full", isTrendingLiked && "border-primary text-primary bg-primary/10")}>
                        <Heart size={20} fill={isTrendingLiked ? "currentColor" : "none"}/>
                    </Button>
                </div>
            </div>
        </section>
      )}
    
     <section className="relative">
         <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold font-headline">Popular Albums</h2>
            <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={() => handleScroll('left')}><LeftArrow /></Button>
                 <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={() => handleScroll('right')}><RightArrow /></Button>
            </div>
         </div>
         <div ref={scrollContainerRef} className="flex items-center gap-3 overflow-x-auto hide-scrollbar pb-2">
            {popularAlbums.map(album => (
                <Link key={album.name} href={`/albums/${encodeURIComponent(album.name)}`} passHref>
                    <Button
                        variant="secondary"
                        className="rounded-full shrink-0 h-10 px-5 text-base"
                    >
                        {album.name}
                    </Button>
                </Link>
            ))}
         </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold font-headline">Top Artists</h2>
          <Link href="/artists"><Button variant="link">Show All</Button></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {topArtists.map(artist => (
            <Link key={artist.name} href={`/artists/${encodeURIComponent(artist.name)}`}>
              <Card className="flex items-center gap-4 p-3 hover:bg-accent/50 transition-colors cursor-pointer">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={artist.coverArtUrl} alt={artist.name} data-ai-hint={artist.dataAiHint} />
                  <AvatarFallback>{artist.name.substring(0,2)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold truncate">{artist.name}</p>
                  <p className="text-sm text-muted-foreground">{artist.songsCount} songs</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
         <RecommendedSongsList />
      </section>

      <section>
        <PageHeader title="All Songs" description="Browse every song in your library.">
          <Button
            onClick={handleShufflePlay}
            size="sm"
            disabled={allSongs.length === 0}
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
          >
            <Shuffle className="mr-2 h-4 w-4" />
            Shuffle All
          </Button>
        </PageHeader>
        <SongList songs={allSongs} />
      </section>
    </div>
  );
}
