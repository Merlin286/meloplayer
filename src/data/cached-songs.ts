/**
 * @fileOverview In-memory cache for song and library data.
 * This cache prevents repeated, slow reads from localStorage on every page navigation.
 * It is populated once and then intelligently invalidated and rebuilt only when data changes.
 */

import type { Song, Playlist } from '@/types';
import { predefinedSongs } from './songs';
import { USER_UPLOADED_SONGS_KEY, USER_PLAYLISTS_STORAGE_KEY } from '@/lib/constants';

interface AppCache {
  allUserUploadedSongs: Song[] | null;
  publicUserUploadedSongs: Song[] | null;
  songMap: Map<string, Song> | null;
  publicLibrary: Song[] | null;
  userLibraries: Map<string, Song[]>; // Cache for each user's library view
}

// Initialize the global cache.
const cache: AppCache = {
  allUserUploadedSongs: null,
  publicUserUploadedSongs: null,
  songMap: null,
  publicLibrary: null,
  userLibraries: new Map(),
};

/**
 * Invalidates the entire song cache.
 * Called when songs are added/deleted/updated or when auth state changes.
 */
export function invalidateSongCache(): void {
  // console.log('[Cache] Invalidating song cache.');
  cache.allUserUploadedSongs = null;
  cache.publicUserUploadedSongs = null;
  cache.songMap = null;
  cache.publicLibrary = null;
  cache.userLibraries.clear();
}

/**
 * Gets all user-uploaded songs, using the cache if available.
 */
export function getCachedUserUploadedSongs(): Song[] {
  if (cache.allUserUploadedSongs !== null) {
    return cache.allUserUploadedSongs;
  }

  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const storedSongs = localStorage.getItem(USER_UPLOADED_SONGS_KEY);
    const parsedSongs = storedSongs ? (JSON.parse(storedSongs) as Song[]) : [];
    
    if (Array.isArray(parsedSongs) && parsedSongs.every(s => typeof s === 'object' && s !== null && 'id' in s && 'title' in s)) {
      cache.allUserUploadedSongs = parsedSongs;
      return parsedSongs;
    }

    console.warn("[data/songs] Malformed data in localStorage for userUploadedSongs. Resetting.");
    localStorage.removeItem(USER_UPLOADED_SONGS_KEY);
    cache.allUserUploadedSongs = [];
    return [];

  } catch (error) {
    console.error("[data/songs] Error retrieving user uploaded songs from localStorage:", error);
    cache.allUserUploadedSongs = [];
    return [];
  }
}

/**
 * Gets a combined library for a specific user ID, using the cache if available.
 * This function now only returns PUBLIC songs. A user's private songs are handled
 * separately in the component that needs them (MyUploadsPage).
 * The currentUserId parameter is kept for potential future features where a user's
 * view of the public library might differ slightly (e.g., personalized sorting),
 * and to maintain a consistent cache key.
 * @param currentUserId The ID of the user, or null/undefined for a public-only view.
 */
export function getCachedSongsForLibrary(currentUserId?: string | null): Song[] {
  const cacheKey = currentUserId || 'public';

  if (cache.userLibraries.has(cacheKey)) {
    return cache.userLibraries.get(cacheKey)!;
  }

  const allUserUploadedSongs = getCachedUserUploadedSongs();
  const songMap = new Map<string, Song>();

  // 1. Add predefined songs (which are all public).
  predefinedSongs.forEach(song => songMap.set(song.id, song));

  // 2. Add all public songs from any user.
  const publicUserSongs = allUserUploadedSongs.filter(song => song.isPublic);
  publicUserSongs.forEach(song => songMap.set(song.id, song));

  // PRIVATE SONGS ARE NO LONGER ADDED HERE TO ENSURE THEY DON'T LEAK
  // INTO GENERAL LIBRARY VIEWS LIKE DASHBOARD, ALBUMS, ETC.

  const library = Array.from(songMap.values());
  cache.userLibraries.set(cacheKey, library);
  return library;
}

// Initialize cache on load and add listeners for changes
if (typeof window !== 'undefined') {
    // Invalidate cache on login/logout or when songs/playlists change
    window.addEventListener('authChanged', invalidateSongCache);
    window.addEventListener('songsChanged', invalidateSongCache);
    window.addEventListener('playlistsChanged', invalidateSongCache);
}
