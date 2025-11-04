
"use client";

import { Slider } from "@/components/ui/slider";
import { usePlayer } from "@/hooks/use-player";
import { Volume1, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface VolumeControlProps {
  isCompact?: boolean;
}

export function VolumeControl({ isCompact = false }: VolumeControlProps) {
  const { volume, setVolume } = usePlayer();
  const [currentVolume, setCurrentVolume] = useState(volume);
  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(volume);


  useEffect(() => {
    setCurrentVolume(volume);
    if (volume === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
  }, [volume]);


  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0] / 100;
    setVolume(newVolume);
    setCurrentVolume(newVolume);
    setIsMuted(newVolume === 0);
  };
  
  const toggleMute = () => {
    if (isMuted) {
      setVolume(previousVolume > 0.01 ? previousVolume : 0.5); // Restore previous or default volume
      setIsMuted(false);
    } else {
      setPreviousVolume(currentVolume); // Save current volume before muting
      setVolume(0);
      setIsMuted(true);
    }
  };

  const getVolumeIcon = () => {
    if (isMuted || currentVolume === 0) return <VolumeX size={20} />;
    if (currentVolume < 0.5) return <Volume1 size={20} />;
    return <Volume2 size={20} />;
  };

  return (
    <div className={cn("flex items-center gap-2", isCompact ? "w-full" : "w-[150px]")}>
      <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8">
        {getVolumeIcon()}
      </Button>
      <Slider
        defaultValue={[50]}
        value={[isMuted ? 0 : currentVolume * 100]}
        max={100}
        step={1}
        onValueChange={handleVolumeChange}
        className="flex-1 [&>span:first-child]:h-1.5 [&_[role=slider]]:h-3 [&_[role=slider]]:w-3 [&_[role=slider]]:border-0 [&_[role=slider]]:bg-primary [&_[role=slider]:focus-visible]:ring-0 [&_[role=slider]:focus-visible]:ring-offset-0 [&_[role=slider]:hover]:bg-primary/80"
        aria-label="Volume control"
      />
    </div>
  );
}
