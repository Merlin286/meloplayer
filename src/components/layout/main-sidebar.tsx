
"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Home,
  Library,
  Users,
  Disc3,
  Smile,
  PlusCircle,
  Heart,
  ListMusic,
  X,
  UploadCloud,
  Bot, // Replaced Mic with Bot
  Search,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import Logo from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { Playlist } from "@/types";
import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Label } from "@/components/ui/label";
import { USER_PLAYLISTS_STORAGE_KEY } from "@/lib/constants";
import { Switch } from "@/components/ui/switch";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "My Library", icon: Library },
  { href: "/my-uploads", label: "My Uploads", icon: UploadCloud },
];

const discoverItems = [
  { href: "/artists", label: "Artists", icon: Users },
  { href: "/albums", label: "Albums", icon: Disc3 },
  { href: "/moods", label: "Moods", icon: Smile },
]

export function MainSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isCreatePlaylistDialogOpen, setIsCreatePlaylistDialogOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistIsPublic, setNewPlaylistIsPublic] = useState(false);
  const [playlistToDelete, setPlaylistToDelete] = useState<Playlist | null>(null);


  const loadPlaylists = useCallback(() => {
    if (typeof window !== 'undefined' && user) {
      const storedPlaylists = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
      if (storedPlaylists) {
        const allPlaylists = JSON.parse(storedPlaylists) as Playlist[];
        // Show playlists that are public OR belong to the current user
        const visiblePlaylists = allPlaylists.filter(p => p.isPublic || p.userId === user.id);
        setPlaylists(visiblePlaylists);
      } else {
        setPlaylists([]);
      }
    } else if (typeof window !== 'undefined' && !user) {
      // For logged out users, only show public playlists
       const storedPlaylists = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
       if (storedPlaylists) {
         const allPlaylists = JSON.parse(storedPlaylists) as Playlist[];
         setPlaylists(allPlaylists.filter(p => p.isPublic));
       } else {
         setPlaylists([]);
       }
    }
  }, [user]);

  useEffect(() => {
    loadPlaylists();
    const handlePlaylistsChanged = () => loadPlaylists();
    window.addEventListener('playlistsChanged', handlePlaylistsChanged);

    const handleAuthChanged = () => loadPlaylists();
    window.addEventListener('authChanged', handleAuthChanged);
    return () => {
      window.removeEventListener('playlistsChanged', handlePlaylistsChanged);
      window.removeEventListener('authChanged', handleAuthChanged);
    }
  }, [loadPlaylists]);

  const savePlaylistsToLocalStorage = (updatedPlaylists: Playlist[]) => {
    if (typeof window !== 'undefined' && user) {
      const allStoredPlaylistsString = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
      let allStoredPlaylists: Playlist[] = [];
      if (allStoredPlaylistsString) {
        try {
          allStoredPlaylists = JSON.parse(allStoredPlaylistsString);
        } catch (error) {
            console.error("Failed to parse existing playlists from local storage", error);
            allStoredPlaylists = []; // Reset if parsing fails
        }
      }
      const otherUsersPlaylists = allStoredPlaylists.filter(p => p.userId !== user.id);
      const newCompleteList = [...otherUsersPlaylists, ...updatedPlaylists];
      localStorage.setItem(USER_PLAYLISTS_STORAGE_KEY, JSON.stringify(newCompleteList));
      window.dispatchEvent(new CustomEvent('playlistsChanged'));
    }
  };

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim() === "" || !user) {
      return;
    }
    const newPlaylist: Playlist = {
      id: `user-pl-${Date.now()}`,
      name: newPlaylistName.trim(),
      songs: [],
      userId: user.id,
      isPublic: newPlaylistIsPublic,
    };
    
    // Get all user-specific playlists from state, add the new one
    const userSpecificPlaylists = playlists.filter(p => p.userId === user.id);
    const updatedUserPlaylists = [...userSpecificPlaylists, newPlaylist];
    
    // Call the master save function with the updated list of THIS user's playlists
    savePlaylistsToLocalStorage(updatedUserPlaylists);
    
    setNewPlaylistName("");
    setNewPlaylistIsPublic(false);
    setIsCreatePlaylistDialogOpen(false);
  };

  const confirmDeletePlaylist = (playlist: Playlist) => {
    setPlaylistToDelete(playlist);
  };

  const handleDeletePlaylist = () => {
    if (!playlistToDelete || !user) return;
    
    const userSpecificPlaylists = playlists.filter(p => p.userId === user.id);
    const updatedUserPlaylists = userSpecificPlaylists.filter(p => p.id !== playlistToDelete.id);
    
    savePlaylistsToLocalStorage(updatedUserPlaylists);

    if (pathname === `/playlists/${playlistToDelete.id}`) {
      router.push('/library');
    }
    setPlaylistToDelete(null);
  };

  const currentUrlTab = searchParams?.get('tab');
  
  return (
    <>
    <Sidebar collapsible="icon" variant="sidebar" className="border-r">
      <SidebarHeader className="p-4 mb-2">
        <div className="flex items-center justify-between group">
          <Link href="/dashboard" className="group-data-[collapsible=icon]:hidden">
              <Logo />
          </Link>
          {/* This trigger is for desktop view to collapse/expand */}
          <SidebarTrigger className="hidden md:flex" />
        </div>
      </SidebarHeader>

      <SidebarContent asChild>
        <ScrollArea className="h-full">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href && (item.href === '/library' ? (!currentUrlTab || currentUrlTab === 'playlists') : true)}
                tooltip={{ children: item.label, side: "right", align: "center" }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <SidebarSeparator className="my-4" />

        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Discover</SidebarGroupLabel>
           <SidebarMenu>
            {discoverItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(item.href)}
                  tooltip={{ children: item.label, side: "right", align: "center" }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator className="my-4" />

         <SidebarGroup>
            <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Tools</SidebarGroupLabel>
            <SidebarMenu>
                <SidebarMenuItem>
                <SidebarMenuButton
                    asChild
                    isActive={pathname === "/dj"}
                    tooltip={{ children: "AI DJ", side: "right", align: "center" }}
                >
                    <Link href="/dj">
                    <Bot />
                    <span>AI DJ</span>
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarGroup>

        <SidebarSeparator className="my-4" />

        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between group-data-[collapsible=icon]:justify-center">
            <span className="group-data-[collapsible=icon]:hidden">Playlists</span>
             {user && (
              <Dialog open={isCreatePlaylistDialogOpen} onOpenChange={setIsCreatePlaylistDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 group-data-[collapsible=icon]:hidden">
                    <PlusCircle size={16} />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Create Playlist</DialogTitle>
                    <DialogDescription>
                      Give your new playlist a name. You can add songs later.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="playlist-name" className="text-right">
                        Name
                      </Label>
                      <Input
                        id="playlist-name"
                        value={newPlaylistName}
                        onChange={(e) => setNewPlaylistName(e.target.value)}
                        className="col-span-3"
                        placeholder="My Awesome Mix"
                      />
                    </div>
                     <div className="flex items-center space-x-2 justify-end col-span-4">
                      <Label htmlFor="public-playlist-switch">Make Public</Label>
                       <Switch
                          id="public-playlist-switch"
                          checked={newPlaylistIsPublic}
                          onCheckedChange={setNewPlaylistIsPublic}
                       />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button
                      type="button"
                      onClick={handleCreatePlaylist}
                      className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
                    >
                      Create
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </SidebarGroupLabel>
          <SidebarMenu>
             <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/library' && currentUrlTab === 'liked'}
                  tooltip={{ children: "Liked Songs", side: "right", align: "center" }}
                >
                  <Link href="/library?tab=liked">
                    <Heart />
                    <span>Liked Songs</span>
                  </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            {playlists.map((playlist) => (
              <SidebarMenuItem key={playlist.id} className="group/playlist-item">
                <div className="flex items-center w-full">
                    <SidebarMenuButton
                    asChild
                    isActive={pathname === `/playlists/${playlist.id}`}
                    tooltip={{ children: playlist.name, side: "right", align: "center" }}
                    className="flex-grow"
                    >
                    <Link href={`/playlists/${playlist.id}`}>
                        <ListMusic />
                        <span>{playlist.name}</span>
                    </Link>
                    </SidebarMenuButton>
                    {playlist.userId === user?.id && (
                         <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 ml-1 opacity-0 group-hover/playlist-item:opacity-100 group-data-[collapsible=icon]:hidden text-muted-foreground hover:text-destructive"
                            onClick={(e) => {
                                e.stopPropagation();
                                confirmDeletePlaylist(playlist);
                            }}
                            title={`Delete playlist ${playlist.name}`}
                        >
                            <X size={14} />
                        </Button>
                    )}
                </div>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        </ScrollArea>
      </SidebarContent>
    </Sidebar>

    {playlistToDelete && (
        <AlertDialog open={!!playlistToDelete} onOpenChange={() => setPlaylistToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Delete Playlist "{playlistToDelete.name}"?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the playlist "{playlistToDelete.name}". Songs within the playlist will not be deleted from your library.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setPlaylistToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeletePlaylist} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete Playlist
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )}
    </>
  );
}

    