
"use client";

import { PageHeader } from "@/components/common/page-header";
import { getSongsForLibrary } from "@/data/songs";
import Link from "next/link";
import { Card, CardTitle } from "@/components/ui/card";
import {
  Zap,
  PartyPopper,
  Heart,
  CloudRain,
  Feather,
  SmilePlus,
  Sun,
  Guitar,
  Waves,
  Clock,
  Brain,
  Headphones,
  Flame,
  Theater,
  Palette,
  Music,
} from "lucide-react";
import type React from "react";
import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";

const moodIcons: { [key: string]: React.ElementType } = {
  Energetic: Zap,
  Party: PartyPopper,
  Romantic: Heart,
  Melancholic: CloudRain,
  Love: Heart,
  Soulful: Feather,
  Upbeat: SmilePlus,
  Folk: Guitar,
  Chill: Waves,
  Nostalgic: Clock,
  Conscious: Brain,
  "Hip Hop": Headphones,
  Hype: Flame,
  "Traditional Dance": Theater,
  Dreamy: Sun,
  Melody: Palette,
  Default: Music,
};

export default function MoodsPage() {
  const { user } = useAuth(); // Kept to re-trigger memoization if needed
  
  // This is a public page, so we fetch all public songs.
  const allPublicSongs = useMemo(() => getSongsForLibrary(null), []);

  const moods = useMemo(() => {
    const uniqueMoods = [
      ...new Set(allPublicSongs.map((song) => song.mood).filter((mood): mood is string => !!mood)),
    ];
    return uniqueMoods.sort();
  }, [allPublicSongs]);


  return (
    <div>
      <PageHeader title="Moods" description="Find music that matches your vibe." />
      {moods.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6">
          {moods.map((mood) => {
            const Icon = moodIcons[mood] || moodIcons.Default;
            return (
              <Link key={mood} href={`/moods/${encodeURIComponent(mood)}`} passHref>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer aspect-square flex flex-col items-center justify-center text-center group p-4">
                  <div className="flex flex-col items-center">
                    <Icon size={48} className="text-accent mb-3 group-hover:scale-110 transition-transform" />
                    <CardTitle className="text-xl">{mood}</CardTitle>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="text-muted-foreground mt-6">No moods found. Songs need to be tagged with moods to appear here.</p>
      )}
    </div>
  );
}
