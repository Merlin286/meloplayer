
"use client";

import type { Song } from "@/types";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Play, Plus, MoreHorizontal, Heart, Pause, Trash2, Eye, EyeOff, Edit3, Download } from "lucide-react";
import { usePlayer } from "@/hooks/use-player";
import { useAuth } from "@/hooks/use-auth";
import { formatTime } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { deleteUserUploadedSong } from "@/data/songs";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import Link from 'next/link';

interface SongItemProps {
  song: Song;
  onPlay?: (song: Song) => void;
  showAlbum?: boolean;
  className?: string;
  onRemoveFromPlaylist?: (songId: string) => void;
  animationIndex?: number;
  isOwnerView?: boolean;
  onToggleVisibility?: (songId: string, newIsPublicStatus: boolean) => void;
  onEdit?: (song: Song) => void;
  asCard?: boolean;
}

export function SongItem({
  song,
  onPlay,
  showAlbum = true,
  className,
  onRemoveFromPlaylist,
  animationIndex = 0,
  isOwnerView = false,
  onToggleVisibility,
  onEdit,
  asCard = false,
}: SongItemProps) {
  const { playSong, currentSong, isPlaying, togglePlayPause, likedSongs, toggleLikeSong, playlist } = usePlayer();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (currentSong?.id === song.id) {
      togglePlayPause();
    } else {
      if (onPlay) {
        onPlay(song);
      } else {
        // When playing from a generic item, the playlist context is just this one song
        // unless a broader context is available (e.g., from a list component)
        playSong(song, playlist.length > 0 ? playlist : [song]);
      }
    }
  };


  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLikeSong(song.id);
  };

  const handleDeleteSongConfirmed = () => {
    if (user && song.userId && song.id.startsWith('user-song-') && user.id === song.userId) {
      deleteUserUploadedSong(song.id);
      toast({
        title: "Song Deleted",
        description: `${song.title} has been removed from your uploads.`,
      });
    }
    setIsDeleteDialogOpen(false);
  };

  const handleVisibilityToggle = () => {
    if (onToggleVisibility && song.userId === user?.id) {
      onToggleVisibility(song.id, !song.isPublic);
    }
  };

  const handleEdit = () => {
    if (onEdit && song.userId === user?.id) {
      onEdit(song);
    }
  };
  
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!song.url) {
      toast({
        title: "Download Unavailable",
        description: "The audio source for this song is not available for download.",
        variant: "destructive",
      });
      return;
    }

    try {
        const link = document.createElement("a");
        link.href = song.url;
        link.download = song.originalAudioFileName || `${song.title}.mp3`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error("Download failed:", error);
        toast({
            title: "Download Failed",
            description: "Could not initiate the file download. Please try again.",
            variant: "destructive",
        });
    }
  };

  const isActive = currentSong?.id === song.id;
  const isSongPlayingInMainPlayer = isActive && isPlaying;
  const isLiked = likedSongs.includes(song.id);
  const isOwner = user && song.userId && user.id === song.userId;
  const canDeleteSong = isOwnerView && isOwner && song.id.startsWith('user-song-');
  const canToggleVisibility = isOwnerView && isOwner && onToggleVisibility;
  const canEditSong = isOwnerView && isOwner && onEdit;


  const PlayIconToUse = isSongPlayingInMainPlayer ? Pause : Play;
  const playIconSize = 20;
  const playIconClassName = isSongPlayingInMainPlayer ? "" : "ml-0.5";
  const playActionText = isSongPlayingInMainPlayer ? "Pause" : "Play";

  if (asCard) {
    return (
      <Link href={`/albums/${encodeURIComponent(song.album)}`} passHref>
        <Card
          className={cn(
            "h-full w-full group/card transition-all duration-300 ease-in-out cursor-pointer overflow-hidden",
            "hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1",
             isActive ? 'bg-gradient-to-br from-primary/30 to-accent/30' : 'bg-card'
          )}
        >
          <CardHeader className="p-0 relative aspect-square">
            <Image
              src={song.coverArtUrl || `/images/music.webp`}
              alt={song.title}
              fill
              sizes="(max-width: 768px) 50vw, 180px"
              className="object-cover transition-transform duration-300 group-hover/card:scale-105"
              data-ai-hint={song.dataAiHint || "album art"}
            />
            <Button
              variant="default"
              size="icon"
              className={cn(
                "absolute bottom-2 right-2 bg-primary/80 text-primary-foreground backdrop-blur-sm rounded-full h-10 w-10 shadow-lg transition-all duration-300",
                "translate-y-4 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100",
                isActive && "translate-y-0 opacity-100"
              )}
              onClick={handlePlay}
              title={playActionText}
            >
              <PlayIconToUse size={22} className={playIconClassName}/>
            </Button>
          </CardHeader>
          <CardContent className="p-3">
            <p className="font-semibold truncate text-sm" title={song.title}>{song.title}</p>
            <p className="text-muted-foreground truncate text-xs" title={song.artist}>{song.artist}</p>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <>
      <div
        className={cn(
          "flex items-center gap-4 p-2 rounded-lg transition-all duration-300 ease-in-out group animate-in fade-in slide-in-from-bottom-4",
          className || '',
          isActive
            ? 'bg-gradient-to-r from-primary via-[hsl(var(--gradient-middle-active-song))] to-accent shadow-lg'
            : 'hover:bg-accent/20 hover:scale-[1.02]'
        )}
        style={{ animationDelay: `${animationIndex * 70}ms`, animationFillMode: 'backwards' }}
      >
        <div className="relative w-12 h-12 shrink-0">
          <Image
            src={song.coverArtUrl || "/images/music.webp"}
            alt={song.title}
            width={48}
            height={48}
            className="rounded object-cover aspect-square"
            data-ai-hint={song.dataAiHint || "album art"}
          />
          <Button
            variant="default"
            size="icon"
            className={cn(
              "absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity h-full w-full rounded",
              isActive && "opacity-100 bg-black/30"
            )}
            onClick={handlePlay}
            title={playActionText}
          >
            <PlayIconToUse size={playIconSize} className={playIconClassName} />
          </Button>
        </div>
        <div className="flex-1 min-w-0">
          <p className={cn(
              'font-medium truncate',
              isActive ? 'text-primary-foreground' : 'text-foreground'
            )}>{song.title}</p>
          <div className={cn(
            'text-sm truncate',
            isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
          )}>
            <span>{song.artist}</span>
            {song.uploaderName && song.userId !== user?.id && (
              <span className="italic text-xs opacity-80 ml-2">(by {song.uploaderName})</span>
            )}
          </div>
        </div>
        {showAlbum && (
          <div className="hidden md:block flex-1 min-w-0">
            <p className={cn(
              'text-sm truncate',
              isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
            )}>{song.album}</p>
          </div>
        )}
        <div className="hidden sm:flex items-center gap-2 text-sm">
          <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8",
                 isActive ? "text-primary-foreground/80 hover:text-primary-foreground" : "text-muted-foreground hover:text-destructive",
                 isLiked && (isActive ? "text-primary-foreground" : "text-destructive")
              )}
              onClick={handleToggleLike}
              title={isLiked ? "Unlike song" : "Like song"}
          >
            <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
          </Button>
          <span className={cn(isActive ? 'text-primary-foreground/80' : 'text-muted-foreground', 'w-10 text-right')}>{song.duration ? formatTime(song.duration) : '-:--'}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className={cn("h-8 w-8", isActive && "text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10")}>
              <MoreHorizontal size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handlePlay}>
              <PlayIconToUse size={16} className="mr-2" />
              <span>{playActionText}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleToggleLike}>
              <Heart className="mr-2 h-4 w-4" fill={isLiked ? "currentColor" : "none"} />
              <span>{isLiked ? "Unlike" : "Like"}</span>
            </DropdownMenuItem>

            {canEditSong && (
              <DropdownMenuItem onClick={handleEdit}>
                <Edit3 className="mr-2 h-4 w-4" />
                <span>Edit Song Details</span>
              </DropdownMenuItem>
            )}

            {canToggleVisibility && (
              <DropdownMenuItem onClick={handleVisibilityToggle}>
                {song.isPublic ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
                <span>{song.isPublic ? "Make Private" : "Make Public"}</span>
              </DropdownMenuItem>
            )}
            
            {isOwner && song.id.startsWith('user-song-') && song.url && (
                <DropdownMenuItem onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    <span>Download File</span>
                </DropdownMenuItem>
            )}

            {onRemoveFromPlaylist && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onRemoveFromPlaylist(song.id)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Remove from playlist</span>
                </DropdownMenuItem>
              </>
            )}
            {canDeleteSong && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete Song</span>
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {canDeleteSong && (
          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the song "{song.title}" from your uploads.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteSongConfirmed} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete Song
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </>
  );
}
