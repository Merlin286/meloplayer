
"use client";

import { SongList } from "@/components/song/song-list";
import { getSongsForLibrary } from "@/data/songs";
import Image from "next/image";
import { useParams, notFound, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useMemo } from "react";
import type { Song } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { usePlayer } from "@/hooks/use-player";
import { useToast } from "@/hooks/use-toast";

export default function AlbumDetailPage() {
  const params = useParams();
  const albumNameParam = params.albumName;
  const router = useRouter();
  const { playSong } = usePlayer();
  const { toast } = useToast();
  const { user } = useAuth();

  const decodedAlbumName = useMemo(() => {
    if (typeof albumNameParam !== 'string') return "";
    try {
      return decodeURIComponent(albumNameParam);
    } catch (e) {
      console.error("Failed to decode albumName from URL param:", albumNameParam, e);
      return "";
    }
  }, [albumNameParam]);

  const allSongs = useMemo(() => getSongsForLibrary(user?.id), [user]);

  const { albumSongs, albumDetails } = useMemo(() => {
    if (!decodedAlbumName) return { albumSongs: [], albumDetails: null };

    const lowercasedAlbumName = decodedAlbumName.toLowerCase();
    const filteredSongs = allSongs.filter(song => song.album.toLowerCase() === lowercasedAlbumName);

    return {
      albumSongs: filteredSongs,
      albumDetails: filteredSongs.length > 0 ? filteredSongs[0] : null,
    };
  }, [decodedAlbumName, allSongs]);

  useEffect(() => {
    // This effect handles the case where the album does not exist.
    // It runs after the initial computation.
    if (user !== undefined && decodedAlbumName && !albumDetails) {
      notFound();
    }
  }, [user, decodedAlbumName, albumDetails]);


  const handlePlayAlbum = () => {
    if (albumSongs.length > 0) {
      playSong(albumSongs[0], albumSongs);
      toast({
        title: `Playing Album: ${decodedAlbumName}`,
        description: `Starting with "${albumSongs[0].title}".`,
      });
    }
  };

  const getAlbumImageHint = () => {
    if (albumDetails?.dataAiHint && !["music art", "album art", "album cover"].includes(albumDetails.dataAiHint.toLowerCase())) {
      return albumDetails.dataAiHint;
    }
    const albumNameWords = decodedAlbumName.toLowerCase().split(' ').slice(0, 2).join(' ');
    return albumNameWords || "music album";
  };
  
  if (user === undefined) {
    // Initial loading state while auth is being resolved.
     return (
      <div>
        <div className="flex flex-col md:flex-row items-center md:items-start mb-8 gap-6 md:gap-8">
          <Skeleton className="w-48 h-48 md:w-60 md:h-60 rounded-lg shadow-xl shrink-0" />
          <div className="text-center md:text-left space-y-3 mt-4 md:mt-0">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full max-w-md" />
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-12 w-32 rounded-full mt-4" />
          </div>
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-2 rounded-lg mb-1">
            <Skeleton className="w-12 h-12 rounded" />
            <div className="flex-1 min-w-0 space-y-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  
  const displayDetails = albumDetails;

  if (!displayDetails) {
    // This case is now mostly handled by the notFound() effect, but serves as a fallback.
    return (
        <div>
          <h1 className="text-2xl font-bold mb-2">Album: {decodedAlbumName || "Not Found"}</h1>
          <p className="text-muted-foreground">
            {decodedAlbumName 
              ? "No songs found for this album, or the album does not exist."
              : "The requested album could not be found."}
          </p>
          <Button onClick={() => router.push('/albums')} className="mt-4">Back to Albums</Button>
        </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-primary/30 via-background/50 to-background text-foreground">
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start mb-8 gap-6 md:gap-8">
          <Image
            src={displayDetails.coverArtUrl || `/images/music.webp`}
            alt={decodedAlbumName}
            width={240}
            height={240}
            className="rounded-lg shadow-2xl object-cover aspect-square shrink-0"
            data-ai-hint={getAlbumImageHint()}
            key={displayDetails.coverArtUrl || decodedAlbumName}
            priority
          />
          <div className="text-center md:text-left mt-4 md:mt-0">
            <p className="text-sm uppercase text-primary-foreground/80 tracking-wider font-semibold">Album</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-primary-foreground drop-shadow-md">{decodedAlbumName}</h1>
            <p className="mt-3 text-xl text-primary-foreground/90">{displayDetails.artist}</p>
            <p className="mt-2 text-sm text-primary-foreground/70">
              {albumSongs.length} song{albumSongs.length !== 1 ? 's' : ''}
              {displayDetails.language && ` • ${displayDetails.language}`}
            </p>
            <Button
              onClick={handlePlayAlbum}
              disabled={albumSongs.length === 0}
              className="mt-6 bg-accent hover:bg-accent/90 text-accent-foreground rounded-full px-6 py-3 text-base font-semibold shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              <Play className="mr-2 h-5 w-5 fill-current" />
              Play Album
            </Button>
          </div>
        </div>
        <SongList songs={albumSongs} showAlbum={false} listContext={`album-${decodedAlbumName}`} />
      </div>
    </div>
  );
}
