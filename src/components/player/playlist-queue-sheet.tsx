
"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { usePlayer } from "@/hooks/use-player";
import Image from "next/image";
import { Play, X, Music, Pause, ListMusic } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Song } from "@/types";

export function PlaylistQueueSheet() {
  const {
    isQueueOpen,
    toggleQueue,
    playlist,
    currentSong,
    playSong,
    removeFromQueue,
    isPlaying,
    togglePlayPause,
    canRemoveFromQueue,
  } = usePlayer();

  const handlePlayFromQueue = (song: Song) => {
    playSong(song, playlist);
  };

  const getQueueContextName = () => {
    if (!currentSong) return "Up Next";
    if (currentSong.album && playlist.every(song => song.album === currentSong.album)) {
      return `Next from: ${currentSong.album}${currentSong.language ? ` (${currentSong.language})` : ''}`;
    }
    return "Up Next";
  };

  const upNextSongs = playlist.filter(song => song.id !== currentSong?.id);

  return (
    <Sheet open={isQueueOpen} onOpenChange={toggleQueue}>
      <SheetContent 
        className={cn(
          "w-full sm:max-w-sm flex flex-col p-0 text-card-foreground border-l border-border/50 shadow-2xl bg-card/95 backdrop-blur-sm",
          "z-[160]" // Ensure queue is above maximized player & compact player
        )}
      >
        <SheetHeader className="p-4 border-b border-border/50 flex flex-row justify-between items-center sticky top-0 bg-card/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2">
            <ListMusic className="h-6 w-6 text-primary" />
            <SheetTitle className="text-xl font-semibold">Queue</SheetTitle>
          </div>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
              <X size={20} />
            </Button>
          </SheetClose>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            {/* Now Playing Section */}
            {currentSong && (
              <section>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Now playing</h3>
                <div
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-lg transition-all group cursor-pointer bg-card/70 backdrop-blur-sm shadow-md",
                    "hover:shadow-primary/30"
                  )}
                  onClick={togglePlayPause}
                >
                  <div className={cn(
                      "relative w-16 h-16 shrink-0 rounded-md overflow-hidden shadow-lg",
                      isPlaying && "animate-pulse-icon" // Pulse if playing
                    )}
                  >
                    <Image
                      src={currentSong.coverArtUrl || `/images/music.webp`}
                      alt={currentSong.title}
                      fill
                      sizes="64px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      data-ai-hint={currentSong.dataAiHint || "album art"}
                      key={currentSong.id + "-now-playing"} // Force re-render on song change
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                       {isPlaying ? <Pause size={32} className="text-white/90" /> : <Play size={32} className="text-white/90 ml-1" />}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                        "font-semibold truncate text-lg transition-colors",
                        isPlaying ? "text-primary" : "text-foreground"
                      )}
                    >
                      {currentSong.title}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {currentSong.artist}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Up Next Section */}
            {upNextSongs.length > 0 && (
              <section>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">{getQueueContextName()}</h3>
                <div className="space-y-2">
                  {upNextSongs.map((song, index) => (
                    <div
                      key={song.id}
                      className={cn(
                        "flex items-center gap-3 p-2.5 rounded-lg transition-all group bg-card/60 backdrop-blur-sm shadow-sm",
                        "hover:bg-muted/60 hover:shadow-md animate-in fade-in slide-in-from-right-8 duration-300"
                      )}
                      style={{ animationDelay: `${index * 75}ms` }}
                    >
                      <div className="relative w-12 h-12 shrink-0 rounded-md overflow-hidden shadow">
                        <Image
                          src={song.coverArtUrl || `/images/music.webp`}
                          alt={song.title}
                          fill
                          sizes="48px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          data-ai-hint={song.dataAiHint || "album art"}
                          key={song.id + "-up-next"}
                        />
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity h-full w-full rounded-none"
                            onClick={() => handlePlayFromQueue(song)}
                            title={`Play ${song.title}`}
                        >
                            <Play size={20} className="ml-0.5" />
                        </Button>
                      </div>
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => handlePlayFromQueue(song)}
                        title={`Play ${song.title}`}
                      >
                        <p className="font-medium truncate text-foreground group-hover:text-primary transition-colors">
                          {song.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {song.artist}
                        </p>
                      </div>
                      {canRemoveFromQueue && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0 opacity-50 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeFromQueue(song.id)}
                          title={`Remove ${song.title} from queue`}
                        >
                          <X size={16} />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {playlist.length === 0 && !currentSong && (
              <p className="text-muted-foreground text-center py-10">The queue is empty.</p>
            )}
             {playlist.length === 1 && currentSong && upNextSongs.length === 0 && (
              <p className="text-muted-foreground text-center py-10">End of queue.</p>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
