"use client";

import { Slider } from "@/components/ui/slider";
import { usePlayer } from "@/hooks/use-player";
import { formatTime } from "@/lib/utils"; // To be created

export function ProgressBar() {
  const { progress, duration, seek, currentSong } = usePlayer();

  const handleSeek = (value: number[]) => {
    seek(value[0]);
  };

  return (
    <div className="flex w-full items-center gap-3">
      <span className="text-xs text-muted-foreground w-10 text-right">
        {currentSong ? formatTime(progress / 100 * duration) : '0:00'}
      </span>
      <Slider
        defaultValue={[0]}
        value={[currentSong ? progress : 0]}
        max={100}
        step={0.1}
        onValueChange={handleSeek}
        disabled={!currentSong}
        className="flex-1 [&>span:first-child]:h-1.5 [&_[role=slider]]:h-3 [&_[role=slider]]:w-3 [&_[role=slider]]:border-0 [&_[role=slider]]:bg-primary [&_[role=slider]:focus-visible]:ring-0 [&_[role=slider]:focus-visible]:ring-offset-0 [&_[role=slider]:hover]:bg-primary/80"
        aria-label="Song progress"
      />
      <span className="text-xs text-muted-foreground w-10">
        {currentSong ? formatTime(duration) : '0:00'}
      </span>
    </div>
  );
}
