
"use client";

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { SongList } from '@/components/song/song-list';
import { getSongsForLibrary, getUserUploadedSongs } from '@/data/songs';
import type { Song } from '@/types';
import { useAuth } from '@/hooks/use-auth';

const KNOWN_LANGUAGES = ['tamil', 'hindi', 'malayalam', 'telugu', 'kannada', 'english', 'punjabi', 'bengali', 'marathi', 'gujarati', 'urdu', 'sanskrit'];

export default function SearchResultsPage() {
  const searchParams = useSearchParams();
  const queryFromUrl = searchParams.get('q');
  const [searchResults, setSearchResults] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const [searchMetaMessage, setSearchMetaMessage] = useState<string | null>(null);

  const hasActualQuery = queryFromUrl !== null && queryFromUrl.trim() !== "";

  const performSearch = useCallback(() => {
    setSearchMetaMessage(null);
    if (!hasActualQuery) {
      setSearchResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const lowerCaseQuery = queryFromUrl!.toLowerCase().trim();

    // Special handling for "public songs" query
    const publicSongQueries = ["public songs", "user songs", "public uploads", "user uploads"];
    if (publicSongQueries.includes(lowerCaseQuery)) {
        const allUserSongs = getUserUploadedSongs();
        const publicUploads = allUserSongs.filter(song => song.isPublic);
        setSearchResults(publicUploads);
        setIsLoading(false);
        return;
    }


    // A logged-in user searches their entire library (all public songs + their private songs)
    // A logged-out user searches only the public library
    const allSongs = getSongsForLibrary(user?.id);
    const queryParts = lowerCaseQuery.split(' ').filter(term => term.length > 0);

    let languageQueryTerm: string | null = null;
    const generalQueryTerms: string[] = [];
    let yearQueryTerm: number | null = null;
    let isNewSongsQuery = false;

    const yearRegex = /\b(19\d{2}|20\d{2})\b/;
    const yearMatch = lowerCaseQuery.match(yearRegex);

    if (yearMatch && yearMatch[1]) {
      yearQueryTerm = parseInt(yearMatch[1], 10);
    }

    if (lowerCaseQuery.includes("new song") || lowerCaseQuery.includes("latest song")) {
      isNewSongsQuery = true;
    }

    queryParts.forEach(part => {
      if (KNOWN_LANGUAGES.includes(part)) {
        if (!languageQueryTerm) languageQueryTerm = part;
      } else if (yearQueryTerm && part === yearQueryTerm.toString()) {
        // Year already extracted
      } else if ((part === "new" || part === "latest") && (queryParts.includes("songs") || queryParts.includes("song"))) {
        // Handled by isNewSongsQuery
      } else if (["songs", "song", "music", "from", "released", "in", "year", "for"].includes(part)) {
        // Ignore noise words
      } else {
        generalQueryTerms.push(part);
      }
    });
    
    let metaMsg = "";
    if (yearQueryTerm) {
      metaMsg += `Looking for songs related to ${yearQueryTerm}. `;
    }
    if (isNewSongsQuery) {
      metaMsg += `Looking for "new/latest" songs. `;
    }
    if (yearQueryTerm || isNewSongsQuery) {
      metaMsg += "Note: Song data may not have precise release years for all entries. Results are based on keyword matching.";
      setSearchMetaMessage(metaMsg);
    }

    if (yearQueryTerm && !generalQueryTerms.includes(yearQueryTerm.toString())) {
      generalQueryTerms.push(yearQueryTerm.toString());
    }
    if (isNewSongsQuery) {
      if (!generalQueryTerms.includes('new')) generalQueryTerms.push('new');
      if (!generalQueryTerms.includes('latest')) generalQueryTerms.push('latest');
    }
    
    if (generalQueryTerms.length === 0 && (yearQueryTerm || isNewSongsQuery || languageQueryTerm)) {
        if (yearQueryTerm) generalQueryTerms.push(yearQueryTerm.toString());
        if (isNewSongsQuery && !generalQueryTerms.includes('new')) generalQueryTerms.push('new');
    }

    const filteredSongs = allSongs.filter(song => {
      const songLanguage = song.language?.toLowerCase() || '';
      const songTitle = song.title.toLowerCase();
      const songArtist = song.artist.toLowerCase();
      const songAlbum = song.album.toLowerCase();
      const songMood = song.mood?.toLowerCase() || '';
      
      const combinedText = `${songTitle} ${songArtist} ${songAlbum} ${songMood} ${songLanguage} ${song.releaseYear || ''} ${song.era || ''}`;

      if (languageQueryTerm && !songLanguage.includes(languageQueryTerm)) {
        return false;
      }
      
      if (generalQueryTerms.length > 0) {
        const matchAllGeneralTerms = generalQueryTerms.every(term => combinedText.includes(term));
        if (!matchAllGeneralTerms) return false;
      } else if (!languageQueryTerm) {
         return false;
      }
      return true; 
    });

    setSearchResults(filteredSongs);
    setIsLoading(false);
  }, [queryFromUrl, user?.id, hasActualQuery]);

  useEffect(() => {
    // wait for user object to be resolved
    if (user !== undefined) {
      performSearch();
    }
    
    const handleDataChange = () => performSearch();
    window.addEventListener('songsChanged', handleDataChange);
    window.addEventListener('authChanged', handleDataChange);

    return () => {
      window.removeEventListener('songsChanged', handleDataChange);
      window.removeEventListener('authChanged', handleDataChange);
    };

  }, [performSearch, user]);

  if (isLoading && hasActualQuery) {
    return (
      <div>
        <PageHeader title={`Searching for "${queryFromUrl}"...`} />
        <p className="text-muted-foreground mt-6">Loading results...</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={hasActualQuery ? `Search Results for "${queryFromUrl}"` : "Search"}
        description={
          hasActualQuery
            ? `${searchResults.length} song(s) found.`
            : "Please enter a search term."
        }
      />
      {searchMetaMessage && (
        <p className="text-sm text-muted-foreground mt-1 mb-4 italic">{searchMetaMessage}</p>
      )}
      {hasActualQuery ? (
        searchResults.length > 0 ? (
          <SongList songs={searchResults} listContext={`search-${queryFromUrl}`} />
        ) : (
          <p className="text-muted-foreground mt-6">
            No songs found matching your search criteria for "{queryFromUrl}". Try using different or fewer keywords.
          </p>
        )
      ) : (
        <p className="text-muted-foreground mt-6">
          Enter a term in the search bar above to find songs.
        </p>
      )}
    </div>
  );
}
