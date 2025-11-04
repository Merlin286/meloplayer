
"use client";

import type { Song } from "@/types";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import Image from "next/image";
import { Label } from "@/components/ui/label";

interface AddSongsToPlaylistDialogProps {
  allSongs: Song[];
  currentPlaylistSongs: Song[];
  onAddSongs: (selectedSongs: Song[]) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddSongsToPlaylistDialog({
  allSongs,
  currentPlaylistSongs,
  onAddSongs,
  open,
  onOpenChange,
}: AddSongsToPlaylistDialogProps) {
  const [selectedSongIds, setSelectedSongIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelectedSongIds(new Set());
  }, [open]);

  const handleSongToggle = (songId: string) => {
    setSelectedSongIds((prevSelected) => {
      const newSelected = new Set(prevSelected);
      if (newSelected.has(songId)) {
        newSelected.delete(songId);
      } else {
        newSelected.add(songId);
      }
      return newSelected;
    });
  };

  const handleSubmit = () => {
    const songsToAdd = allSongs.filter((song) => selectedSongIds.has(song.id));
    onAddSongs(songsToAdd);
    onOpenChange(false);
  };

  const songsNotInPlaylist = allSongs.filter(
    (song) => !currentPlaylistSongs.find((ps) => ps.id === song.id)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add Songs to Playlist</DialogTitle>
          <DialogDescription>
            Select songs from your library to add to this playlist.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3 py-2">
            {songsNotInPlaylist.length === 0 && (
                <p className="text-muted-foreground text-center py-4">All library songs are already in this playlist.</p>
            )}
            {songsNotInPlaylist.map((song) => {
              const isSelected = selectedSongIds.has(song.id);
              return (
                <div
                  key={song.id}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors cursor-pointer"
                  onClick={() => handleSongToggle(song.id)}
                >
                  <Checkbox
                    id={`song-${song.id}`}
                    checked={isSelected}
                    onCheckedChange={() => handleSongToggle(song.id)}
                    aria-label={`Select ${song.title}`}
                  />
                  <Image
                    src={song.coverArtUrl || "/images/music.webp"}
                    alt={song.title}
                    width={40}
                    height={40}
                    className="rounded object-cover"
                    data-ai-hint={song.dataAiHint || "music album"}
                  />
                  <div className="flex-grow">
                    <Label htmlFor={`song-${song.id}`} className="font-medium cursor-pointer">
                      {song.title}
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {song.artist}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button 
            type="button" 
            onClick={handleSubmit} 
            disabled={selectedSongIds.size === 0}
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
          >
            Add Selected Songs ({selectedSongIds.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
