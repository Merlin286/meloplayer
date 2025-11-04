
"use client";

import { PageHeader } from "@/components/common/page-header";
import { getSongsForLibrary } from "@/data/songs";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth"; 
import { cn } from "@/lib/utils";
import placeholderImages from "@/app/lib/placeholder-images.json";

interface ArtistInfo {
  name: string;
  songsCount: number;
  coverArtUrl?: string; 
  dataAiHint?: string;
}

const glowColors = [
  "hover:shadow-blue-500/50",
  "hover:shadow-green-500/50",
  "hover:shadow-orange-500/50",
  "hover:shadow-pink-500/50",
  "hover:shadow-violet-500/50",
  "hover:shadow-sky-400/50",    
  "hover:shadow-purple-500/50",
  "hover:shadow-yellow-400/50",
  "hover:shadow-red-500/50",
  "hover:shadow-amber-300/50",  
  "hover:shadow-rose-500/50",   
  "hover:shadow-indigo-500/50", 
  "hover:shadow-lime-300/50",   
  "hover:shadow-cyan-500/50",
  "hover:shadow-emerald-500/50",
  "hover:shadow-fuchsia-500/50"
];

export default function ArtistsPage() {
  const { user } = useAuth(); // Kept to re-trigger memoization on auth change
  
  // This page always shows public artists, so we pass `null`.
  const allSongs = useMemo(() => getSongsForLibrary(null), []);

  const artists = useMemo(() => {
    const artistsMap = new Map<string, { songsCount: number; coverArtUrls: Set<string>; dataAiHints: Set<string> }>();

    allSongs.forEach(song => {
      const artistNames = song.artist.split(',').map(name => name.trim());
      artistNames.forEach(individualArtistName => {
        if (!artistsMap.has(individualArtistName)) {
          artistsMap.set(individualArtistName, {
            songsCount: 0,
            coverArtUrls: new Set<string>(),
            dataAiHints: new Set<string>()
          });
        }
        const artistData = artistsMap.get(individualArtistName)!;
        artistData.songsCount++;
        
        const coverUrl = song.coverArtUrl || placeholderImages.artist.default.replace(/\b\d+\b/, "11");
        artistData.coverArtUrls.add(coverUrl);
        
        if (song.dataAiHint) {
            artistData.dataAiHints.add(song.dataAiHint);
        }
      });
    });

    return Array.from(artistsMap.entries()).map(([name, data]) => {
      const representativeCover = data.coverArtUrls.values().next().value;
      let artistSpecificHint = name.toLowerCase().split(' ').slice(0, 2).join(' ');
      if (!artistSpecificHint.trim() || artistSpecificHint.length < 3) {
          artistSpecificHint = "musician portrait";
      } else {
          artistSpecificHint = artistSpecificHint.split(' ').slice(0,2).join(' ');
      }
      return { 
        name, 
        songsCount: data.songsCount,
        coverArtUrl: representativeCover,
        dataAiHint: artistSpecificHint
      };
    }).sort((a,b) => a.name.localeCompare(b.name));
  }, [allSongs]);

  return (
    <div>
      <PageHeader title="Artists" description="Browse music by all available artists." />
      {artists.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6">
          {artists.map((artist, index) => (
            <Link key={artist.name} href={`/artists/${encodeURIComponent(artist.name)}`} passHref>
              <Card 
                className={cn(
                  "transition-all duration-300 ease-in-out cursor-pointer h-full flex flex-col group hover:scale-105 hover:shadow-xl",
                  glowColors[index % glowColors.length]
                )}
              >
                <CardHeader className="items-center p-4">
                  <Avatar className="w-24 h-24 mb-2 transition-all duration-300 rounded-full">
                    <AvatarImage src={artist.coverArtUrl} alt={artist.name} data-ai-hint={artist.dataAiHint} className="object-cover"/>
                    <AvatarFallback className="rounded-full">{artist.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-lg text-center truncate w-full">{artist.name}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 text-center mt-auto">
                  <p className="text-sm text-muted-foreground">{artist.songsCount} song{artist.songsCount !== 1 ? 's' : ''}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
         <p className="text-muted-foreground mt-6">No artists found. Try uploading some songs!</p>
      )}
    </div>
  );
}
