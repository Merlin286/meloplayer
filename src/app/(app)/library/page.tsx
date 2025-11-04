
"use client";

import { PageHeader } from "@/components/common/page-header";
import { SongList } from "@/components/song/song-list";
import { getSongsForLibrary, getUserUploadedSongs } from "@/data/songs";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSearchParams, useRouter } from "next/navigation";
import type React from "react";
import { usePlayer } from "@/hooks/use-player";
import type { Song, Playlist as PlaylistType } from "@/types";
import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { USER_PLAYLISTS_STORAGE_KEY } from "@/lib/constants"; // Import the constant
import { Switch } from "@/components/ui/switch";

export default function LibraryPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialTab = searchParams.get("tab") || "playlists";
  const { user } = useAuth();
  const { likedSongs: likedSongIds } = usePlayer();

  const [isCreatePlaylistDialogOpen, setIsCreatePlaylistDialogOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistIsPublic, setNewPlaylistIsPublic] = useState(false);

  const songsForLibraryView = useMemo(() => getSongsForLibrary(user?.id), [user]);
  const publicUploads = useMemo(() => getUserUploadedSongs().filter(song => song.isPublic), []);

  const myPlaylists = useMemo(() => {
    if (user === undefined) return [];
    const storedPlaylists = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
    if (storedPlaylists) {
      try {
        const allParsedPlaylists = JSON.parse(storedPlaylists) as PlaylistType[];
        return allParsedPlaylists.filter(p => p.isPublic || p.userId === user?.id);
      } catch (e) {
        console.error("Error parsing playlists", e);
        return [];
      }
    }
    return [];
  }, [user]);

  const actualLikedSongs = useMemo(() => songsForLibraryView.filter(song => likedSongIds.includes(song.id)), [songsForLibraryView, likedSongIds]);

  const userAlbums = useMemo(() => {
    return [...new Set(songsForLibraryView.map(s => s.album))].map(albumName => ({
      name: albumName,
      songs: songsForLibraryView.filter(s => s.album === albumName),
    }));
  }, [songsForLibraryView]);

  const handleTabChange = useCallback((value: string) => {
    router.push(`/library?tab=${value}`, { scroll: false });
  }, [router]);

  const handleCreatePlaylist = useCallback(() => {
    if (newPlaylistName.trim() === "" || !user) {
      return;
    }
    const newPlaylist: PlaylistType = {
      id: `user-pl-${Date.now()}`,
      name: newPlaylistName.trim(),
      songs: [],
      userId: user.id,
      isPublic: newPlaylistIsPublic,
    };
    
    if (typeof window !== 'undefined') {
      const allExistingPlaylistsString = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
      let allExistingPlaylists: PlaylistType[] = [];
      if (allExistingPlaylistsString) {
        try {
          allExistingPlaylists = JSON.parse(allExistingPlaylistsString);
        } catch (error) {
          console.error("Error parsing playlists from localStorage in LibraryPage:", error);
          allExistingPlaylists = [];
        }
      }
      allExistingPlaylists.push(newPlaylist);
      localStorage.setItem(USER_PLAYLISTS_STORAGE_KEY, JSON.stringify(allExistingPlaylists));
      
      window.dispatchEvent(new CustomEvent('playlistsChanged'));
    }
    setNewPlaylistName("");
    setNewPlaylistIsPublic(false);
    setIsCreatePlaylistDialogOpen(false);
  }, [newPlaylistName, newPlaylistIsPublic, user]);

  return (
    <div>
      <PageHeader title="My Library" description="Your personal music collection and community uploads.">
        <Dialog open={isCreatePlaylistDialogOpen} onOpenChange={setIsCreatePlaylistDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90">
              <PlusCircle className="mr-2 h-4 w-4" /> Create Playlist
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Playlist</DialogTitle>
              <DialogDescription>
                Give your new playlist a name. You can add songs later.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="playlist-name" className="text-right">
                  Name
                </Label>
                <Input
                  id="playlist-name"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="col-span-3"
                  placeholder="My Awesome Mix"
                />
              </div>
              <div className="flex items-center space-x-2 justify-end col-span-4">
                <Label htmlFor="public-playlist-switch">Make Public</Label>
                <Switch
                    id="public-playlist-switch"
                    checked={newPlaylistIsPublic}
                    onCheckedChange={setNewPlaylistIsPublic}
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button
                type="button"
                onClick={handleCreatePlaylist}
                className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
              >
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Tabs
        value={initialTab}
        className="mt-6"
        onValueChange={handleTabChange}
      >
        <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-flex">
          <TabsTrigger value="playlists">Playlists</TabsTrigger>
          <TabsTrigger value="liked">Liked Songs ({actualLikedSongs.length})</TabsTrigger>
          <TabsTrigger value="albums">Albums</TabsTrigger>
          <TabsTrigger value="public">Public Uploads ({publicUploads.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="playlists" className="mt-6">
          {myPlaylists.length > 0 ? (
             myPlaylists.map(playlist => (
               <div key={playlist.id} className="mb-8">
                 <Link href={`/playlists/${playlist.id}`} className="block hover:underline">
                    <h3 className="text-xl font-semibold mb-1">{playlist.name}</h3>
                 </Link>
                 <p className="text-sm text-muted-foreground mb-3">{playlist.songs.length} song{playlist.songs.length !==1 ? 's' : ''}</p>
                 <SongList songs={playlist.songs.slice(0,5)} listContext={`playlist-summary-${playlist.id}`} />
                 {playlist.songs.length > 5 && (
                    <Link href={`/playlists/${playlist.id}`} className="text-sm text-primary hover:underline mt-2 inline-block">
                        View all songs
                    </Link>
                 )}
               </div>
             ))
          ) : (
            <p className="text-muted-foreground">You haven't created any playlists yet.</p>
          )}
        </TabsContent>
        <TabsContent value="liked" className="mt-6">
          {actualLikedSongs.length > 0 ? (
            <SongList songs={actualLikedSongs} listContext="liked-songs" />
          ) : (
             <p className="text-muted-foreground">You haven't liked any songs yet.</p>
          )}
        </TabsContent>
        <TabsContent value="albums" className="mt-6">
           {userAlbums.length > 0 ? (
             userAlbums.map(album => (
                <div key={album.name} className="mb-8">
                    <Link href={`/albums/${encodeURIComponent(album.name)}`} className="block hover:underline">
                        <h3 className="text-xl font-semibold mb-3">{album.name}</h3>
                    </Link>
                    <SongList songs={album.songs.slice(0,5)} showAlbum={false} listContext={`album-summary-${album.name}`} />
                    {album.songs.length > 5 && (
                        <Link href={`/albums/${encodeURIComponent(album.name)}`} className="text-sm text-primary hover:underline mt-2 inline-block">
                            View all songs
                        </Link>
                    )}
                </div>
             ))
           ) : (
             <p className="text-muted-foreground">No albums found in your library.</p>
           )}
        </TabsContent>
        <TabsContent value="public" className="mt-6">
          {publicUploads.length > 0 ? (
            <SongList songs={publicUploads} listContext="public-uploads" />
          ) : (
             <p className="text-muted-foreground">No public uploads found yet. Be the first to share a song!</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
