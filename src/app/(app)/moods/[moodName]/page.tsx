
"use client";

import { PageHeader } from "@/components/common/page-header";
import { SongList } from "@/components/song/song-list";
import { getSongsForLibrary } from "@/data/songs";
import { notFound, useParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

export default function MoodDetailPage() {
  const params = useParams();
  const moodNameParam = params.moodName;
  const { user } = useAuth(); // To react to user login/logout

  const decodedMoodName = useMemo(() => {
    if (typeof moodNameParam !== 'string') return "";
    try {
      return decodeURIComponent(moodNameParam);
    } catch (e) {
      console.error("Failed to decode moodName from URL param:", moodNameParam, e);
      return "";
    }
  }, [moodNameParam]);

  // This is a public page, so we get all public songs.
  const allSongs = useMemo(() => getSongsForLibrary(null), []);

  const moodSongs = useMemo(() => {
    if (!decodedMoodName) return [];
    const lowercasedMoodName = decodedMoodName.toLowerCase();
    return allSongs.filter(song => song.mood?.toLowerCase() === lowercasedMoodName);
  }, [decodedMoodName, allSongs]);

  useEffect(() => {
    // This effect handles the case where the mood does not exist.
    if (user !== undefined && decodedMoodName && moodSongs.length === 0) {
      // We check if the mood exists in the first place in the library
      const anySongHasMood = allSongs.some(s => s.mood?.toLowerCase() === decodedMoodName.toLowerCase());
      if (!anySongHasMood) {
        notFound();
      }
    }
  }, [user, decodedMoodName, moodSongs, allSongs]);

  if (user === undefined) {
    // Initial loading state while auth is being resolved.
    return (
       <div>
        <Skeleton className="h-10 w-2/5 mb-2" />
        <Skeleton className="h-6 w-3/5 mb-6" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-2 rounded-lg mb-1">
            <Skeleton className="w-12 h-12 rounded" />
            <div className="flex-1 min-w-0 space-y-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  
  return (
    <div>
      <PageHeader title={`${decodedMoodName} Vibes`} description={`Songs to match your ${decodedMoodName.toLowerCase()} mood.`} />
      <SongList songs={moodSongs} listContext={`mood-${decodedMoodName}`} />
    </div>
  );
}
