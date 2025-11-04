
"use client";

import type { Song } from "@/types";
import React, { createContext, useState, useRef, useEffect, ReactNode, useCallback } from "react";
import { LIKED_SONGS_STORAGE_KEY } from "@/lib/constants";
import { generateDjCommentary } from "@/ai/flows/generate-dj-commentary";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { useAuth } from "@/hooks/use-auth";

type PlayerMode = 'bottom' | 'box';
type PlayerPosition = { x: number, y: number };

interface PlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  userTriedPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  playlist: Song[];
  originalPlaylist: Song[];
  likedSongs: string[];
  isShuffle: boolean;
  repeatMode: 'none' | 'one' | 'all';
  isQueueOpen: boolean;
  isPlayerMaximized: boolean;
  playerMode: PlayerMode;
  playerPosition: PlayerPosition;
  playSong: (song: Song | null, songs?: Song[]) => void;
  togglePlayPause: () => void;
  nextSong: () => void;
  prevSong: () => void;
  setVolume: (volume: number) => void;
  seek: (progress: number) => void;
  toggleLikeSong: (songId: string) => void;
  toggleShuffle: () => void;
  toggleRepeatMode: () => void;
  toggleQueue: () => void;
  togglePlayerMaximized: () => void;
  togglePlayerMode: () => void;
  removeFromQueue: (songId: string) => void;
  setPlayerPosition: (position: PlayerPosition) => void;
  audioRef: React.RefObject<HTMLAudioElement>;
  canRemoveFromQueue: boolean; // Added this line
}

export const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

interface PlayerProviderProps {
  children: ReactNode;
}

export const PlayerProvider: React.FC<PlayerProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userTriedPlaying, setUserTriedPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.5);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playlist, setPlaylist] = useState<Song[]>([]);
  const [originalPlaylist, setOriginalPlaylist] = useState<Song[]>([]);
  const [likedSongs, setLikedSongs] = useState<string[]>([]);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isPlayerMaximized, setIsPlayerMaximized] = useState(false);
  const [playerMode, setPlayerMode] = useState<PlayerMode>('bottom');
  const [commentarySrc, setCommentarySrc] = useState<string | null>(null);
  const [playerPosition, setPlayerPosition] = useState<PlayerPosition>({ x: 0, y: 0 });
  const isTransitioning = useRef(false);
  const [canRemoveFromQueue, setCanRemoveFromQueue] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const commentaryAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // Set initial position after mount
    setPlayerPosition({ x: window.innerWidth - 320 - 20, y: window.innerHeight - 250 - 20 });
    
    try {
      const storedLikedSongs = localStorage.getItem(LIKED_SONGS_STORAGE_KEY);
      if (storedLikedSongs) {
        setLikedSongs(JSON.parse(storedLikedSongs));
      }
    } catch (error) {
      console.error("[PlayerContext] Error loading liked songs:", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LIKED_SONGS_STORAGE_KEY, JSON.stringify(likedSongs));
    } catch (error)      {
      console.error("[PlayerContext] Error saving liked songs:", error);
    }
  }, [likedSongs]);

  const shuffleArray = useCallback((array: Song[]): Song[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }, []);

  const playSong = useCallback((song: Song | null, newPlaylistContext?: Song[]) => {
    if (newPlaylistContext) {
      setOriginalPlaylist(newPlaylistContext);
      // Logic to enable queue editing for any created playlist.
      setCanRemoveFromQueue(true);
      
      if (isShuffle) {
        let shuffled = shuffleArray(newPlaylistContext);
        if (song) {
            const csIndex = shuffled.findIndex(s => s.id === song.id);
            if (csIndex > -1) {
                const [cs] = shuffled.splice(csIndex, 1);
                shuffled.unshift(cs);
            }
        }
        setPlaylist(shuffled);
      } else {
        setPlaylist(newPlaylistContext);
      }
    } else if (!song) {
        // If we are clearing the song, the playlist context is also cleared.
        setCanRemoveFromQueue(false);
    }

    setCurrentSong(song);
    setUserTriedPlaying(true);

    if (!song && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
    }
  }, [isShuffle, shuffleArray]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    if (isPlaying) {
      audio.pause();
    } else {
      setUserTriedPlaying(true);
      audio.play().catch(error => {
          console.warn("Error during audio.play():", error);
          setIsPlaying(false);
        });
    }
  }, [isPlaying, currentSong]);

  const handleSongEndTransition = useCallback(async () => {
    if (!currentSong || isTransitioning.current) return;
    
    isTransitioning.current = true;

    if (repeatMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      await audioRef.current.play().catch(e => console.warn("Error restarting song:", e));
      isTransitioning.current = false;
      return;
    }
  
    const currentIndex = playlist.findIndex(s => s.id === currentSong.id);
    let nextIndex = currentIndex + 1;
  
    if (nextIndex >= playlist.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        playSong(null);
        isTransitioning.current = false;
        return;
      }
    }
  
    const nextSongToPlay = playlist[nextIndex];
  
    if (!nextSongToPlay) {
      playSong(null);
      isTransitioning.current = false;
      return;
    }

    try {
      const commentaryResult = await generateDjCommentary({
        currentSongTitle: currentSong.title,
        currentSongArtist: currentSong.artist,
        nextSongTitle: nextSongToPlay.title,
        nextSongArtist: nextSongToPlay.artist,
        personality: user?.djPersonality || 'Hype Master',
      });
      const ttsResult = await textToSpeech({ text: commentaryResult.commentary });
      
      setCommentarySrc(ttsResult.media);
      setTimeout(() => {
        if (commentaryAudioRef.current) {
          commentaryAudioRef.current.play().catch(e => {
            console.error("Commentary playback failed, skipping to next song:", e);
            playSong(nextSongToPlay); 
            isTransitioning.current = false;
          });
          commentaryAudioRef.current.onended = () => {
            setCommentarySrc(null);
            playSong(nextSongToPlay);
            isTransitioning.current = false;
          };
        } else {
           playSong(nextSongToPlay);
           isTransitioning.current = false;
        }
      }, 0);

    } catch (error) {
      console.error("DJ commentary failed, playing next song directly:", error);
      playSong(nextSongToPlay);
      isTransitioning.current = false;
    }
  }, [currentSong, playlist, repeatMode, playSong, user?.djPersonality]);


  const nextSong = useCallback(() => {
    if (!currentSong) return;
    handleSongEndTransition();
  }, [currentSong, handleSongEndTransition]);

  const prevSong = useCallback(() => {
    if (!currentSong || playlist.length === 0) return;
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    const currentIndex = playlist.findIndex(s => s.id === currentSong.id);
    let prevIndex = currentIndex - 1;

    if (prevIndex < 0) {
      if (repeatMode === 'all') {
        prevIndex = playlist.length - 1;
      } else {
        audio.currentTime = 0;
        return;
      }
    }
    
    if (playlist[prevIndex]) {
      playSong(playlist[prevIndex]);
    }
  }, [playlist, currentSong, playSong, repeatMode]);

  const toggleShuffle = useCallback(() => {
    setIsShuffle(prevShuffleState => {
      const newShuffleState = !prevShuffleState;
      if (newShuffleState) {
        let shuffled = shuffleArray([...originalPlaylist]);
        if (currentSong) {
          const csIndex = shuffled.findIndex(s => s.id === currentSong.id);
          if (csIndex > -1) {
            const [cs] = shuffled.splice(csIndex, 1);
            shuffled.unshift(cs);
          }
        }
        setPlaylist(shuffled);
      } else {
        setPlaylist(originalPlaylist);
      }
      return newShuffleState;
    });
  }, [originalPlaylist, currentSong, shuffleArray]);

  const setVolumeCb = useCallback((newVolume: number) => {
    setVolumeState(newVolume);
    if(audioRef.current) audioRef.current.volume = newVolume;
    if(commentaryAudioRef.current) commentaryAudioRef.current.volume = newVolume;
  }, []);

  const seek = useCallback((newProgress: number) => {
    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = (newProgress / 100) * duration;
    }
  }, [duration]);

  const toggleRepeatMode = useCallback(() => {
    setRepeatMode(prev => (prev === 'none' ? 'all' : prev === 'all' ? 'one' : 'none'));
  }, []);

  const toggleLikeSong = useCallback((songId: string) => {
    setLikedSongs(prev => {
      const isLiked = prev.includes(songId);
      return isLiked ? prev.filter(id => id !== songId) : [...prev, songId];
    });
  }, []);

  const removeFromQueue = useCallback((songId: string) => {
    if (currentSong?.id === songId) {
        nextSong();
    }
    setPlaylist(p => p.filter(s => s.id !== songId));
    setOriginalPlaylist(p => p.filter(s => s.id !== songId));
  }, [currentSong, nextSong]);

  const togglePlayerMode = useCallback(() => {
    if (playerMode === 'bottom') {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Recalculate initial position to be safe
      const initialX = vw - 320 - 20; // 320 is width, 20 is margin
      const initialY = vh - 250 - 20; // 250 is approx height, 20 is margin
      setPlayerPosition({ x: initialX, y: initialY });
    }
    setPlayerMode(prev => (prev === 'bottom' ? 'box' : 'bottom'));
  }, [playerMode]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
  
    if (currentSong && currentSong.url) {
      if (audio.src !== currentSong.url) {
        audio.src = currentSong.url;
        audio.load(); 
      }
      if (userTriedPlaying) {
        audio.play().catch(e => {
          console.warn(`Could not autoplay song "${currentSong.title}"`, e);
          setIsPlaying(false);
        });
      }
    } else if (!currentSong) {
      audio.pause();
      if(audio.src) audio.src = "";
      setIsPlaying(false);
      setUserTriedPlaying(false);
      setProgress(0);
      setDuration(0);
    }
  }, [currentSong, userTriedPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => handleSongEndTransition();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = (e: Event) => {
        e.preventDefault();
        console.warn(`Audio playback error for song "${currentSong?.title}". Skipping.`);
        if (playlist.length > 1) {
            handleSongEndTransition();
        } else {
            setIsPlaying(false);
        }
    };

    audio.volume = volume;
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [volume, currentSong?.title, playlist.length, handleSongEndTransition]);

  useEffect(() => {
      const handleLogout = () => {
        playSong(null, []);
        setLikedSongs([]);
        setIsShuffle(false);
        setRepeatMode('none');
      }
      window.addEventListener('playerContextLogout', handleLogout);
      return () => window.removeEventListener('playerContextLogout', handleLogout);
  }, [playSong]);

  return (
    <PlayerContext.Provider
      value={{
        currentSong, isPlaying, userTriedPlaying, volume, progress, duration, playlist,
        originalPlaylist, likedSongs, isShuffle, repeatMode, isQueueOpen, isPlayerMaximized,
        playerMode, playerPosition, playSong, togglePlayPause, nextSong, prevSong, setVolume: setVolumeCb, seek, toggleLikeSong,
        toggleShuffle, toggleRepeatMode, toggleQueue: () => setIsQueueOpen(p => !p),
        togglePlayerMaximized: () => setIsPlayerMaximized(p => !p),
        togglePlayerMode, removeFromQueue, setPlayerPosition, audioRef,
        canRemoveFromQueue,
      }}
    >
      {children}
      {currentSong && currentSong.url && (
        <audio ref={audioRef} />
      )}
      {commentarySrc && (
        <audio ref={commentaryAudioRef} src={commentarySrc} />
      )}
    </PlayerContext.Provider>
  );
};
