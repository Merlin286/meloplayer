
"use client";

import { PageHeader } from "@/components/common/page-header";
import { SongList } from "@/components/song/song-list";
import { getSongsForLibrary } from "@/data/songs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { notFound, useParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import placeholderImages from "@/app/lib/placeholder-images.json";
import { useAuth } from "@/hooks/use-auth";

export default function ArtistDetailPage() {
  const params = useParams();
  const artistNameParam = params.artistName;
  const { user } = useAuth(); // Needed to determine loading state

  const decodedArtistName = useMemo(() => {
    if (typeof artistNameParam !== 'string') return "";
    try {
      return decodeURIComponent(artistNameParam);
    } catch (e) {
      console.error("Failed to decode artistName from URL param:", artistNameParam, e);
      return "";
    }
  }, [artistNameParam]);

  const allSongs = useMemo(() => getSongsForLibrary(null), []);

  const { artistSongs, artistDetails } = useMemo(() => {
    if (!decodedArtistName) return { artistSongs: [], artistDetails: null };

    const lowercasedArtistName = decodedArtistName.toLowerCase();
    const filteredSongs = allSongs.filter(song => {
      const songArtistNames = song.artist.split(',').map(name => name.trim().toLowerCase());
      return songArtistNames.includes(lowercasedArtistName);
    });

    return {
      artistSongs: filteredSongs,
      artistDetails: filteredSongs.length > 0 ? filteredSongs[0] : null,
    };
  }, [decodedArtistName, allSongs]);

  useEffect(() => {
    // This effect handles the case where the artist does not exist.
    if (user !== undefined && decodedArtistName && !artistDetails) {
      notFound();
    }
  }, [user, decodedArtistName, artistDetails]);

  if (user === undefined) {
    // Initial loading state while auth is being resolved.
    return (
      <div>
        <div className="flex items-center mb-6 gap-6 border-b pb-6">
          <Skeleton className="w-32 h-32 md:w-40 md:h-40 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-56" />
            <Skeleton className="h-6 w-24" />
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

  if (!artistDetails) {
     return (
        <div>
          <PageHeader title={decodedArtistName || "Artist Not Found"} description={decodedArtistName ? "Artist" : ""} />
          <p className="mt-4 text-muted-foreground">
            {decodedArtistName 
              ? `No public songs found for "${decodedArtistName}".`
              : "The requested artist could not be found."}
          </p>
        </div>
     );
  }
  
  const representativeCoverArt = artistDetails?.coverArtUrl || placeholderImages.artist.default.replace(/\b\d+\b/, "10");
  
  let imageHintForArtist = decodedArtistName.toLowerCase().split(' ').slice(0,2).join(' ');
  if (!imageHintForArtist || imageHintForArtist.length < 3) {
      imageHintForArtist = "musician portrait";
  }


  return (
    <div>
        <div className="flex items-center mb-6 gap-6 border-b pb-6">
          <Avatar className="w-32 h-32 md:w-40 md:h-40 rounded-lg shadow-lg">
              <AvatarImage src={representativeCoverArt} alt={decodedArtistName} data-ai-hint={imageHintForArtist} key={representativeCoverArt} className="object-cover"/>
              <AvatarFallback className="text-5xl rounded-lg">{decodedArtistName.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
              <p className="text-sm uppercase text-muted-foreground tracking-wider">Artist</p>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight">{decodedArtistName}</h1>
              <p className="mt-2 text-muted-foreground">{artistSongs.length} song{artistSongs.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <SongList songs={artistSongs} showAlbum={true} listContext={`artist-${decodedArtistName}`} />
    </div>
  );
}
