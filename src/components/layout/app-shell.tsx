
"use client";

import type React from "react";
import { Player } from "@/components/player/player";
import { MainSidebar } from "@/components/layout/main-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { getSongsForLibrary } from "@/data/songs";
import type { Song } from "@/types";
import { PlaylistQueueSheet } from "@/components/player/playlist-queue-sheet";
import Logo from "../common/logo";
import { Button } from "../ui/button";
import { usePlayer } from "@/hooks/use-player";
import { cn } from "@/lib/utils";
import placeholderImages from "@/app/lib/placeholder-images.json";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Song[]>([]);
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { toast } = useToast();
  const { currentSong, playerMode } = usePlayer();

  const loadAllSongs = useCallback(() => {
    if (user !== undefined) {
      setAllSongs(getSongsForLibrary(user?.id));
    }
  }, [user]);

  useEffect(() => {
    loadAllSongs();
    const handleSongsChanged = () => loadAllSongs();
    window.addEventListener('songsChanged', handleSongsChanged);

    const handleAuthChanged = () => loadAllSongs();
    window.addEventListener('authChanged', handleAuthChanged);


    return () => {
      window.removeEventListener('songsChanged', handleSongsChanged);
      window.removeEventListener('authChanged', handleAuthChanged);
    };
  }, [loadAllSongs]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (query.trim().length > 1) {
      const lowerCaseQuery = query.toLowerCase();
      const filteredSuggestions = allSongs
        .filter(
          (song) =>
            song.title.toLowerCase().includes(lowerCaseQuery) ||
            song.artist.toLowerCase().includes(lowerCaseQuery) ||
            song.album.toLowerCase().includes(lowerCaseQuery)
        )
        .slice(0, 7);
      setSuggestions(filteredSuggestions);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (event?: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) => {
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    setShowSuggestions(false);
    const query = searchQuery.trim();
    if (query) {
      toast({
        title: "Searching...",
        description: `Looking for "${query}"`,
      });
      router.push(`/search?q=${encodeURIComponent(query)}`);
    } else {
      toast({
        title: "Empty Search",
        description: "Please type something to search for.",
        variant: "destructive"
      });
    }
  };

  const handleSuggestionClick = (songTitle: string) => {
    setSearchQuery(songTitle);
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(songTitle)}`);
  };
  
  const displayIdentifier = user?.email || user?.phone || "";
  const avatarInitial = (user?.name || displayIdentifier)[0]?.toUpperCase() || "U";

  return (
    <SidebarProvider>
      <MainSidebar />
      <SidebarInset className="flex flex-col h-svh overflow-hidden">
        <header className="grid grid-cols-[auto_1fr_auto] h-[69px] shrink-0 items-center border-b bg-background/95 px-4 backdrop-blur-sm z-20 sticky top-0 gap-4">
          {/* Left Section (for mobile nav) */}
          <div className="flex items-center gap-2 md:hidden">
            <SidebarTrigger />
            <Link href="/dashboard">
              <Logo iconSize={24} textSize="text-xl"/>
            </Link>
          </div>
          <div className="hidden md:flex"></div> {/* Empty div for grid alignment on desktop */}

          {/* Center Section (Search Bar) */}
          <div className="hidden md:flex justify-center">
            <div className="w-full max-w-xl">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <div className="relative">
                  <button
                      type="button"
                      onClick={(e) => handleSearchSubmit(e)}
                      className="absolute left-0 top-1/2 -translate-y-1/2 p-2.5 text-muted-foreground hover:text-foreground z-10"
                      aria-label="Submit search"
                    >
                    <SearchIcon className="h-4 w-4" />
                  </button>
                  <Input
                    type="search"
                    placeholder="Search songs, artists, albums..."
                    className="h-9 w-full min-w-0 pl-10 pr-4"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => searchQuery.trim().length > 1 && suggestions.length > 0 && setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  />
                </div>
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full mt-1 w-full bg-background border border-border rounded-md shadow-lg z-20 max-h-60 overflow-y-auto">
                    {suggestions.map((song) => (
                      <div
                        key={song.id}
                        className="px-3 py-2 hover:bg-accent/20 cursor-pointer"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSuggestionClick(song.title);
                        }}
                      >
                        <p className="font-medium text-sm truncate">{song.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Right Section (User Menu, Mobile Search) */}
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <div className="md:hidden">
              <Button variant="ghost" size="icon" onClick={() => router.push('/search')}>
                  <SearchIcon className="h-5 w-5" />
              </Button>
            </div>
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 cursor-pointer">
                    <AvatarImage
                      src={user?.profilePictureUrl || placeholderImages.avatar.default}
                      alt={user?.name || "User"}
                      data-ai-hint="user avatar"
                    />
                    <AvatarFallback>{avatarInitial}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="font-medium">{user?.name || "User"}</p>
                  <p className="text-xs text-muted-foreground truncate">{displayIdentifier}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        
        <main className={cn(
          "flex-1 overflow-y-auto",
          currentSong && playerMode === 'bottom' ? "pb-[90px]" : "pb-8"
          )}>
            <div className="w-full max-w-screen-2xl mx-auto p-4 sm:p-6 lg:p-8">
              {children}
            </div>
        </main>
        
        {currentSong && <Player />}
        <PlaylistQueueSheet />
      </SidebarInset>
    </SidebarProvider>
  );
}
