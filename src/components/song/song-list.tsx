
"use client";

import type { Song } from "@/types";
import { SongItem } from "./song-item";
import { usePlayer } from "@/hooks/use-player";

interface SongListProps {
  songs: Song[];
  showAlbum?: boolean;
  listContext?: string;
  onRemoveSongFromPlaylist?: (songId: string) => void;
  isOwnerView?: boolean; 
  onToggleVisibility?: (songId: string, newIsPublicStatus: boolean) => void;
  onEdit?: (song: Song) => void;
}

export function SongList({
  songs,
  showAlbum = true,
  listContext = 'default',
  onRemoveSongFromPlaylist,
  isOwnerView = false,
  onToggleVisibility,
  onEdit,
}: SongListProps) {
  const { playSong } = usePlayer();

  const handlePlaySong = (song: Song) => {
    // When playing from a list, the entire list becomes the playback context.
    playSong(song, songs);
  };

  if (!songs || songs.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No songs in this list.</p>;
  }

  return (
    <div className="space-y-1">
      {songs.map((song, index) => (
        <SongItem
          key={`${listContext}-${song.id}-${index}`}
          song={song}
          onPlay={() => handlePlaySong(song)}
          showAlbum={showAlbum}
          onRemoveFromPlaylist={onRemoveSongFromPlaylist ? () => onRemoveSongFromPlaylist(song.id) : undefined}
          animationIndex={index}
          isOwnerView={isOwnerView}
          onToggleVisibility={onToggleVisibility}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}
