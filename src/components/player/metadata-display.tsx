
"use client";

import { usePlayer } from "@/hooks/use-player";
import Image from "next/image";
import { Music } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface MetadataDisplayProps {
  isMaximized?: boolean;
}

export function MetadataDisplay({ isMaximized = false }: MetadataDisplayProps) {
  const { currentSong } = usePlayer();
  const [key, setKey] = useState(0); // Key for re-triggering animation

  useEffect(() => {
    if (currentSong) {
      setKey(prevKey => prevKey + 1); // Change key when song changes
    }
  }, [currentSong]);

  const imageSize = isMaximized ? 240 : 48; // Increased maximized image size
  const containerClasses = isMaximized
    ? "flex flex-col items-center gap-4 text-center" // Increased gap for maximized
    : "flex items-center gap-3 min-w-0";
  const textContainerClasses = isMaximized ? "mt-2" : "min-w-0"; // Adjusted margin for maximized
  const titleClasses = isMaximized
    ? "text-3xl font-bold tracking-tight" // Larger and bolder title
    : "text-sm font-semibold truncate";
  const artistClasses = isMaximized
    ? "text-lg text-muted-foreground"
    : "text-xs text-muted-foreground truncate";
  const albumClasses = isMaximized
    ? "text-md text-muted-foreground/80 mt-1"
    : "";


  if (!currentSong) {
    if (isMaximized) {
      return (
        <div className={containerClasses}>
          <div className={cn(
            "bg-muted rounded-lg flex items-center justify-center shadow-xl", // Added shadow
            `w-[${imageSize}px] h-[${imageSize}px]`
            )}
            style={{width: `${imageSize}px`, height: `${imageSize}px`}}
          >
            <Music size={imageSize / 2} className="text-muted-foreground" />
          </div>
          <div className={textContainerClasses}>
            <p className={titleClasses}>No Song Playing</p>
          </div>
        </div>
      );
    }
    return (
      <div className={containerClasses}>
        <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center shrink-0">
          <Music size={24} className="text-muted-foreground" />
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-medium text-muted-foreground">No song playing</p>
        </div>
      </div>
    );
  }

  return (
    <div
      key={key} // Add key here
      className={cn(
        containerClasses,
        !isMaximized && "animate-in fade-in slide-in-from-left-4 duration-300 ease-out"
      )}
    >
      <Image
        key={currentSong.coverArtUrl || currentSong.id}
        src={currentSong.coverArtUrl || `/images/music.webp`}
        alt={currentSong.title}
        width={imageSize}
        height={imageSize}
        className={cn(
            "object-cover aspect-square shadow-2xl shrink-0", // Enhanced shadow
            isMaximized ? "rounded-lg" : "rounded-md"
        )}
        data-ai-hint={currentSong.dataAiHint || "music album"}
        priority={isMaximized}
      />
      <div className={cn("min-w-0", textContainerClasses)}>
        <p className={titleClasses} title={currentSong.title}>{currentSong.title}</p>
        <p className={artistClasses} title={currentSong.artist}>{currentSong.artist}</p>
        {isMaximized && currentSong.album && (
          <p className={albumClasses} title={currentSong.album}>
            {currentSong.album}
          </p>
        )}
      </div>
    </div>
  );
}
