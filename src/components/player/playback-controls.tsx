
"use client";

import { Button } from "@/components/ui/button";
import { usePlayer } from "@/hooks/use-player";
import { Play, Pause, SkipForward, SkipBack, Shuffle, Repeat, Repeat1Icon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PlaybackControls() {
  const { 
    isPlaying, 
    togglePlayPause, 
    nextSong, 
    prevSong, 
    currentSong,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeatMode,
    playlist,
  } = usePlayer();

  const RepeatIcon = repeatMode === 'one' ? Repeat1Icon : Repeat;
  const canControlQueue = playlist.length > 0;

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2">
       <Button 
        variant="ghost" 
        size="icon" 
        className={cn(
            "hover:text-foreground transition-colors h-9 w-9",
            isShuffle ? "text-primary" : "text-muted-foreground"
        )} 
        title="Shuffle"
        onClick={toggleShuffle}
        disabled={!canControlQueue}
        >
        <Shuffle size={18} />
      </Button>
      <Button variant="ghost" size="icon" onClick={prevSong} disabled={!currentSong} title="Previous" className="h-9 w-9">
        <SkipBack size={20} />
      </Button>
      <Button 
        variant="default" 
        size="icon" 
        onClick={togglePlayPause} 
        disabled={!currentSong} 
        className="h-10 w-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90" 
        title={isPlaying ? "Pause" : "Play"}
        key={isPlaying ? 'pause-btn' : 'play-btn'} // Add key to help React differentiate
      >
        {isPlaying ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={nextSong} disabled={!currentSong} title="Next" className="h-9 w-9">
        <SkipForward size={20} />
      </Button>
      <Button 
        variant="ghost" 
        size="icon" 
        className={cn(
            "hover:text-foreground transition-colors h-9 w-9",
            repeatMode !== 'none' ? "text-primary" : "text-muted-foreground" 
        )} 
        title={`Repeat: ${repeatMode.charAt(0).toUpperCase() + repeatMode.slice(1)}`}
        onClick={toggleRepeatMode}
        disabled={!canControlQueue}
      >
        <RepeatIcon size={18} />
      </Button>
    </div>
  );
}
