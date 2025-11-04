
"use client";

import { PageHeader } from "@/components/common/page-header";
import { SongList } from "@/components/song/song-list";
import { getSongsForLibrary } from "@/data/songs";
import type { Playlist as PlaylistType, Song } from "@/types";
import Image from "next/image";
import { useParams, useRouter, notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { AddSongsToPlaylistDialog } from "@/components/playlist/add-songs-to-playlist-dialog";
import { useAuth } from "@/hooks/use-auth";
import { USER_PLAYLISTS_STORAGE_KEY } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";


const getPlaylistById = (playlistId: string, currentUserId: string | null | undefined): PlaylistType | null => {
  // getSongsForLibrary(null) will return all predefined songs and all public user songs.
  const publicLibrary = getSongsForLibrary(null);
  
  // These predefined playlists are now just templates.
  const predefinedPlaylistTemplates = [
    { id: "pl1", name: "Chill Vibes", coverArtUrl: "/images/music.webp", dataAiHint:"chill vibes", filter: (s: Song) => s.mood === "Chill" || s.mood === "Melody" },
    { id: "pl2", name: "Workout Hits", coverArtUrl: "/images/music.webp", dataAiHint:"workout fitness", filter: (s: Song) => s.mood === "Energetic" || s.mood === "Upbeat" },
    { id: "pl3", name: "Road Trip Anthems", coverArtUrl: "/images/music.webp", dataAiHint:"road trip", filter: (s: Song) => s.mood === "Party" || s.title.toLowerCase().includes("road") || s.album.toLowerCase().includes("trip") },
  ];

  const template = predefinedPlaylistTemplates.find(p => p.id === playlistId);
  if (template) {
    return {
        ...template,
        songs: publicLibrary.filter(template.filter).slice(0, 10), // Populate with up to 10 matching public songs
    };
  }

  if (typeof window !== 'undefined') {
    const userPlaylistsString = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
    if (userPlaylistsString) {
      const userPlaylists: PlaylistType[] = JSON.parse(userPlaylistsString);
      const userPlaylist = userPlaylists.find(p => p.id === playlistId);
      
      // A user can view their own playlist OR a public playlist from another user
      if (userPlaylist && (userPlaylist.userId === currentUserId || userPlaylist.isPublic)) {
        // Ensure song objects in the playlist are up-to-date and accessible
        // A logged-in user can see all public songs and their own private ones.
        const allAccessibleSongs = getSongsForLibrary(currentUserId);
        const songMap = new Map(allAccessibleSongs.map(s => [s.id, s]));
        
        userPlaylist.songs = userPlaylist.songs
            .map(playlistSong => songMap.get(playlistSong.id))
            .filter((s): s is Song => !!s);
        
        return userPlaylist;
      }
    }
  }
  return null;
};

const generateHintFromPlaylistName = (name: string): string => {
  const words = name.toLowerCase().split(' ').slice(0, 2);
  if (words.length === 1 && words[0].length > 15) {
    return words[0].substring(0,15);
  }
  return words.join(' ') || "music playlist";
};


export default function PlaylistDetailPage() {
  const params = useParams();
  const router = useRouter();
  const playlistId = params.playlistId as string;
  const { user } = useAuth();

  const [playlist, setPlaylist] = useState<PlaylistType | null>(null);
  const [isAddSongsDialogOpen, setIsAddSongsDialogOpen] = useState(false);
  const [allLibrarySongsForDialog, setAllLibrarySongsForDialog] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);


  const fetchPlaylistData = useCallback(() => {
    if (playlistId && user !== undefined) {
      setIsLoading(true);
      const fetchedPlaylist = getPlaylistById(playlistId, user?.id);
      setPlaylist(fetchedPlaylist);
      setIsLoading(false);
    }
  }, [playlistId, user]);

  const loadAllSongsForDialog = useCallback(() => {
    if (user !== undefined) {
        // A user can add any song they have access to into their own playlist.
        setAllLibrarySongsForDialog(getSongsForLibrary(user?.id));
    }
  }, [user]);

  useEffect(() => {
    fetchPlaylistData();
    loadAllSongsForDialog();

    const handleStorageAndSongsChange = () => {
        fetchPlaylistData();
        loadAllSongsForDialog();
    };

    window.addEventListener('songsChanged', handleStorageAndSongsChange);
    window.addEventListener('playlistsChanged', handleStorageAndSongsChange);
    window.addEventListener('authChanged', handleStorageAndSongsChange);

    return () => {
        window.removeEventListener('songsChanged', handleStorageAndSongsChange);
        window.removeEventListener('playlistsChanged', handleStorageAndSongsChange);
        window.removeEventListener('authChanged', handleStorageAndSongsChange);
    };
  }, [fetchPlaylistData, loadAllSongsForDialog]);

  useEffect(() => {
    if (!isLoading && !playlist) {
        notFound();
    }
  }, [isLoading, playlist]);


  const updatePlaylistInStorage = (updatedSongs: Song[]) => {
    if (playlist && playlist.id.startsWith('user-pl-') && typeof window !== 'undefined' && user) {
      const userPlaylistsString = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
      if (userPlaylistsString) {
        let allPlaylists: PlaylistType[] = JSON.parse(userPlaylistsString);
        const userPlaylistIndex = allPlaylists.findIndex(p => p.id === playlist.id && p.userId === user.id);
        if (userPlaylistIndex > -1) {
          allPlaylists[userPlaylistIndex].songs = updatedSongs;
          localStorage.setItem(USER_PLAYLISTS_STORAGE_KEY, JSON.stringify(allPlaylists));
          window.dispatchEvent(new CustomEvent('playlistsChanged'));
        }
      }
    }
  };

  const handleAddSongs = (newSongs: Song[]) => {
    if (!playlist) return;
    const currentSongs = playlist.songs || [];
    const updatedSongs = [...currentSongs];
    newSongs.forEach(newSong => {
      if (!updatedSongs.find(s => s.id === newSong.id)) {
        updatedSongs.push(newSong);
      }
    });
    setPlaylist(prev => prev ? {...prev, songs: updatedSongs} : null);
    updatePlaylistInStorage(updatedSongs);
  };

  const handleRemoveSong = (songIdToRemove: string) => {
     if (!playlist) return;
     const currentSongs = playlist.songs || [];
     const updatedSongs = currentSongs.filter(song => song.id !== songIdToRemove);
     setPlaylist(prev => prev ? {...prev, songs: updatedSongs} : null);
     updatePlaylistInStorage(updatedSongs);
  };

  if (isLoading || user === undefined) {
    return (
      <div>
        <div className="flex flex-col md:flex-row items-center md:items-end mb-6 gap-6 border-b pb-6">
          <Skeleton className="w-48 h-48 md:w-60 md:h-60 rounded-lg shadow-xl" />
          <div className="text-center md:text-left space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-56" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
        <div className="mb-6 flex justify-between items-center">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        {[...Array(3)].map((_, i) => (
           <div key={i} className="flex items-center gap-4 p-2 rounded-lg mb-1">
             <Skeleton className="w-12 h-12 rounded" />
             <div className="flex-1 min-w-0 space-y-1.5">
               <Skeleton className="h-4 w-3/4" />
               <Skeleton className="h-3 w-1/2" />
             </div>
             <Skeleton className="h-6 w-16 hidden md:block" />
             <Skeleton className="h-6 w-10 hidden sm:block" />
             <Skeleton className="w-8 h-8 rounded-full" />
           </div>
        ))}
      </div>
    );
  }

  if (!playlist) {
    return (
        <div>
            <PageHeader title="Playlist Not Found" description="This playlist could not be found, is private, or no longer exists." />
            <Button onClick={() => router.push('/library')}>Go to Library</Button>
        </div>
    );
  }

  const playlistSongs = playlist.songs || [];

  const coverArtDetails = playlist.coverArtUrl
    ? { src: playlist.coverArtUrl, hint: playlist.dataAiHint || generateHintFromPlaylistName(playlist.name) }
    : playlistSongs.find(s => s.coverArtUrl)
        ? { src: playlistSongs.find(s => s.coverArtUrl)!.coverArtUrl!, hint: playlistSongs.find(s => s.coverArtUrl)!.dataAiHint || "playlist cover" }
        : { src: `/images/music.webp`, hint: generateHintFromPlaylistName(playlist.name) };

  const isUserOwnedPlaylist = playlist.userId === user?.id;
  const canModifyPlaylist = isUserOwnedPlaylist;


  return (
    <div>
      <div className="flex flex-col md:flex-row items-center md:items-end mb-6 gap-6 border-b pb-6">
        <Image
          src={coverArtDetails.src}
          alt={playlist.name}
          width={240}
          height={240}
          className="rounded-lg shadow-xl object-cover aspect-square"
          data-ai-hint={coverArtDetails.hint}
          key={coverArtDetails.src}
          priority
        />
        <div className="text-center md:text-left">
            <p className="text-sm uppercase text-muted-foreground tracking-wider">Playlist</p>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">{playlist.name}</h1>
            <p className="mt-2 text-muted-foreground">{playlistSongs.length} song{playlistSongs.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Songs</h2>
        { canModifyPlaylist &&
          <Button
            onClick={() => setIsAddSongsDialogOpen(true)}
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Songs
          </Button>
        }
      </div>

      <AddSongsToPlaylistDialog
        allSongs={allLibrarySongsForDialog}
        currentPlaylistSongs={playlistSongs}
        onAddSongs={handleAddSongs}
        open={isAddSongsDialogOpen}
        onOpenChange={setIsAddSongsDialogOpen}
      />

      <SongList
        songs={playlistSongs}
        listContext={`playlist-${playlist.id}`}
        onRemoveSongFromPlaylist={ canModifyPlaylist ? handleRemoveSong : undefined}
      />
    </div>
  );
}
