
"use client";

import { PageHeader } from "@/components/common/page-header";
import { getSongsForLibrary, deleteUserUploadedSong } from "@/data/songs";
import type { Song } from "@/types";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface AlbumInfo {
  name: string;
  artist: string;
  songsCount: number;
  coverArtUrl?: string;
  dataAiHint?: string;
  isUserOwned?: boolean;
  songsInAlbum?: Song[];
}

export default function AlbumsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [albumToDelete, setAlbumToDelete] = useState<AlbumInfo | null>(null);

  const allSongs = useMemo(() => getSongsForLibrary(user?.id), [user]);

  const albums = useMemo(() => {
    const albumsMap = new Map<string, { artist: string, songsCount: number, coverArtUrl?: string, dataAiHint?: string, songs: Song[] }>();

    allSongs.forEach(song => {
      if (!albumsMap.has(song.album)) {
        albumsMap.set(song.album, {
          artist: song.artist,
          songsCount: 0,
          coverArtUrl: song.coverArtUrl,
          dataAiHint: song.dataAiHint || song.album.toLowerCase().split(' ').slice(0,2).join(' ') || "album cover",
          songs: []
        });
      }
      const albumData = albumsMap.get(song.album)!;
      albumData.songsCount++;
      albumData.songs.push(song);
      if (song.userId === user?.id && song.coverArtUrl) {
          albumData.coverArtUrl = song.coverArtUrl;
      }
    });

    return Array.from(albumsMap.entries()).map(([name, data]) => {
      const isUserOwned = !!user && data.songs.length > 0 && data.songs.every(
        s => s.userId === user.id && s.id.startsWith('user-song-')
      );
      return { name, ...data, isUserOwned, songsInAlbum: data.songs };
    });
  }, [allSongs, user]);


  const handleDeleteAlbum = () => {
    if (!albumToDelete || !albumToDelete.songsInAlbum || !user) return;

    albumToDelete.songsInAlbum.forEach(song => {
      if (song.userId === user.id && song.id.startsWith('user-song-')) {
        deleteUserUploadedSong(song.id);
      }
    });

    toast({
      title: "Album Songs Deleted",
      description: `All your songs from the album "${albumToDelete.name}" have been deleted.`,
    });
    setAlbumToDelete(null);
  };

  return (
    <div>
      <PageHeader title="Albums" description="Browse all available albums." />
      {albums.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6">
          {albums.map((album) => (
            <Card
              key={album.name}
              className="transition-all duration-300 ease-in-out h-full flex flex-col group relative hover:scale-105 hover:shadow-primary/30"
            >
              <Link href={`/albums/${encodeURIComponent(album.name)}`} passHref className="flex flex-col h-full">
                <div className="relative aspect-square w-full overflow-hidden rounded-t-lg">
                  <Image
                    src={album.coverArtUrl || `/images/music.webp`}
                    alt={album.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                    className="object-cover transition-all duration-300"
                    data-ai-hint={album.dataAiHint || "album cover"}
                    key={album.coverArtUrl || album.name}
                    priority
                  />
                </div>
                <CardHeader className="p-4 flex-grow">
                  <CardTitle className="text-lg truncate">{album.name}</CardTitle>
                  <CardDescription className="truncate">{album.artist}</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
                  {album.songsCount} song{album.songsCount !== 1 ? 's' : ''}
                </CardContent>
              </Link>
              {album.isUserOwned && (
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAlbumToDelete(album);
                  }}
                  title={`Delete album ${album.name}`}
                >
                  <Trash2 size={16} />
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground mt-6">No albums found. Try uploading some songs!</p>
      )}

      {albumToDelete && (
        <AlertDialog open={!!albumToDelete} onOpenChange={() => setAlbumToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Delete Album "{albumToDelete.name}"?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will delete all songs you uploaded that belong to this album. This action cannot be undone.
                    Predefined songs or songs by other users (if any) in this album view will not be affected.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setAlbumToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAlbum} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete My Songs From Album
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
