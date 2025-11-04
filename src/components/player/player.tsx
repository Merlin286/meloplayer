
"use client";

import { PlaybackControls } from "./playback-controls";
import { ProgressBar } from "./progress-bar";
import { VolumeControl } from "./volume-control";
import { MetadataDisplay } from "./metadata-display";
import { Maximize2, Minimize2, ListMusic, MoreVertical, Minus, LayoutGrid } from "lucide-react";
import { Button } from "../ui/button";
import { usePlayer } from "@/hooks/use-player";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React, { useRef, useState, useCallback, useEffect } from "react";

export function Player() {
  const { 
    toggleQueue, 
    isPlayerMaximized, 
    togglePlayerMaximized, 
    currentSong, 
    playerMode, 
    togglePlayerMode,
    playerPosition,
    setPlayerPosition,
  } = usePlayer();

  const [isDragging, setIsDragging] = useState(false);
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const playerRef = useRef<HTMLDivElement>(null);


  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Prevent dragging on buttons or interactive elements
    if ((e.target as HTMLElement).closest('button, input, [role="slider"]')) {
      return;
    }
    if (playerRef.current) {
        const rect = playerRef.current.getBoundingClientRect();
        dragStartOffset.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
        setIsDragging(true);
        e.preventDefault();
    }
  }, []);
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;

    const visibleMargin = 40;
    const newX = e.clientX - dragStartOffset.current.x;
    const newY = e.clientY - dragStartOffset.current.y;
    
    const clampedX = Math.max(
      -320 + visibleMargin, // player width is 320px
      Math.min(newX, window.innerWidth - visibleMargin)
    );
    const clampedY = Math.max(
      0,
      Math.min(newY, window.innerHeight - visibleMargin)
    );

    setPlayerPosition({ x: clampedX, y: clampedY });
  }, [isDragging, setPlayerPosition]);


  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      document.body.style.userSelect = '';
    }
    return () => {
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);


  if (isPlayerMaximized) {
    return (
      <TooltipProvider> {/* Add TooltipProvider here for tooltips in maximized view */}
        <div
          className={cn(
            "fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 sm:p-8 bg-background/90 backdrop-blur-xl text-foreground",
            "animate-in fade-in duration-300"
          )}
        >
          <div className="absolute top-6 right-6 flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleQueue}
                  disabled={!currentSong}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ListMusic size={22} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>View Queue</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={togglePlayerMaximized}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Minimize2 size={24} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Minimize Player</p>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="flex flex-col items-center gap-6 w-full max-w-lg text-center">
            <MetadataDisplay isMaximized={true} />
            <div className="w-full px-4 sm:px-0">
              <ProgressBar />
            </div>
            <PlaybackControls />
            <div className="md:hidden">
              <VolumeControl isCompact={true} />
            </div>
            <div className="hidden md:block">
              <VolumeControl />
            </div>
          </div>
        </div>
      </TooltipProvider>
    );
  }

  if (playerMode === 'box') {
    return (
      <div 
        ref={playerRef}
        className="fixed z-[150] w-80 rounded-lg bg-background/80 backdrop-blur-lg border border-border/50 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-300"
        style={{
          top: `${playerPosition.y}px`,
          left: `${playerPosition.x}px`,
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="p-4 space-y-4">
           <div className="flex items-start justify-between">
              <MetadataDisplay />
              <div className="flex items-center -mt-2 -mr-2 cursor-auto" onMouseDown={(e) => e.stopPropagation()}>
                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={togglePlayerMode} title="Dock to bottom">
                    <Minus size={16} />
                 </Button>
              </div>
           </div>
           <div onMouseDown={(e) => e.stopPropagation()} className="cursor-auto">
              <ProgressBar />
           </div>
           <div className="flex items-center justify-between cursor-auto" onMouseDown={(e) => e.stopPropagation()}>
              <PlaybackControls />
              <VolumeControl />
           </div>
        </div>
      </div>
    );
  }


  return (
    <TooltipProvider>
      <div className="fixed bottom-0 left-0 right-0 h-[90px] bg-background/95 backdrop-blur-md border-t border-border/50 z-50 flex items-center justify-between px-2 sm:px-4 shadow-2xl gap-4">
        <div className="w-1/3 min-w-0">
            <MetadataDisplay />
        </div>
        
        {/* Combined Controls for different screen sizes */}
        <div className="flex flex-col items-center gap-1 flex-1 max-w-xl min-w-0">
            <PlaybackControls />
            <ProgressBar />
        </div>

        <div className="flex items-center gap-1 md:gap-3 justify-end w-1/3 shrink-0">
          <div className="hidden md:flex">
             <VolumeControl />
          </div>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleQueue}
                  disabled={!currentSong}
                  className="h-9 w-9"
              >
                <ListMusic size={18} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
                <p>Playlist Queue</p>
            </TooltipContent>
          </Tooltip>
           
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={togglePlayerMode} className="hidden md:inline-flex h-9 w-9">
                <LayoutGrid size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>Compact Player</p>
            </TooltipContent>
          </Tooltip>

          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <MoreVertical size={18} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-48 mb-2">
                 <DropdownMenuItem className="p-0">
                   <div className="py-2 px-3 w-full">
                     <VolumeControl isCompact={true} />
                   </div>
                 </DropdownMenuItem>
                  <DropdownMenuItem onClick={togglePlayerMode}>
                    <LayoutGrid size={16} className="mr-2"/>
                    <span>Compact Player</span>
                  </DropdownMenuItem>
                 <DropdownMenuItem
                    onClick={togglePlayerMaximized}
                    disabled={!currentSong}
                 >
                    <Maximize2 size={16} className="mr-2"/>
                    <span>Maximize Player</span>
                 </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                  variant="ghost"
                  size="icon"
                  onClick={togglePlayerMaximized}
                  disabled={!currentSong}
                  className="hidden md:inline-flex h-9 w-9"
              >
                  <Maximize2 size={18} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
                  <p>Maximize Player</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}
