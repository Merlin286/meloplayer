
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/common/page-header";
import { useAuth } from "@/hooks/use-auth";
import { addUserUploadedSong, getUserUploadedSongs, updateUserSongVisibility, updateUserUploadedSongDetails } from "@/data/songs";
import { SongList } from "@/components/song/song-list";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useCallback } from "react";
import type { Song } from "@/types";
import { Loader2, UploadCloud, Eye, EyeOff, Edit3, Shield, Download, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_AUDIO_TYPES = ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp3"];
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];


const uploadFormSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }).max(100, { message: "Title must be 100 characters or less."}),
  artist: z.string().min(2, { message: "Artist name must be at least 2 characters." }).max(100, { message: "Artist name must be 100 characters or less."}),
  album: z.string().min(1, { message: "Album name is required." }).max(100, { message: "Album name must be 100 characters or less."}),
  language: z.string().optional(),
  mood: z.string().optional(),
  isPublic: z.boolean().default(true),
  audioFile: z
    .custom<FileList>()
    .refine((files) => files && files.length === 1, "Audio file is required.")
    .refine((files) => files && files[0]?.size <= MAX_FILE_SIZE, `Audio file size must be less than 5MB.`)
    .refine(
      (files) => files && ACCEPTED_AUDIO_TYPES.includes(files[0]?.type),
      "Invalid audio file type. Accepted: MP3, WAV, OGG."
    ),
  coverArtFile: z
    .custom<FileList>()
    .refine((files) => !files || files.length === 0 || files[0]?.size <= MAX_FILE_SIZE, `Cover art file size must be less than 5MB.`)
    .refine(
      (files) => !files || files.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files[0]?.type),
      "Invalid cover art file type. Accepted: JPG, PNG, WEBP, GIF."
    )
    .optional(),
});

const editFormSchema = z.object({
  title: z.string().min(2, { message: "Title must be at least 2 characters." }).max(100),
  artist: z.string().min(2, { message: "Artist name must be at least 2 characters." }).max(100),
  album: z.string().min(1, { message: "Album name is required." }).max(100),
  language: z.string().optional(),
  mood: z.string().optional(),
  isPublic: z.boolean(),
  audioFile: z
    .custom<FileList>()
    .refine((files) => !files || files.length === 0 || (files?.[0]?.size <= MAX_FILE_SIZE), `Audio file size must be less than 5MB.`)
    .refine((files) => !files || files.length === 0 || ACCEPTED_AUDIO_TYPES.includes(files?.[0]?.type), "Invalid audio file type.")
    .optional(),
  coverArtFile: z
    .custom<FileList>()
    .refine((files) => !files || files.length === 0 || (files?.[0]?.size <= MAX_FILE_SIZE), `Cover art file size must be less than 5MB.`)
    .refine((files) => !files || files.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Invalid cover art file type.")
    .optional(),
});


export default function MyUploadsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [userPublicSongs, setUserPublicSongs] = useState<Song[]>([]);
  const [userPrivateSongs, setUserPrivateSongs] = useState<Song[]>([]);
  
  const [songToEdit, setSongToEdit] = useState<Song | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const uploadForm = useForm<z.infer<typeof uploadFormSchema>>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      title: "",
      artist: user?.name || "",
      album: "",
      language: "",
      mood: "",
      isPublic: true,
    },
  });

  const editForm = useForm<z.infer<typeof editFormSchema>>({
    resolver: zodResolver(editFormSchema),
    defaultValues: { 
      title: "",
      artist: "",
      album: "",
      language: "",
      mood: "",
      isPublic: true,
      audioFile: undefined,
      coverArtFile: undefined,
    },
  });


   useEffect(() => {
    if (user?.name) {
      uploadForm.setValue("artist", user.name);
    }
  }, [user?.name, uploadForm]);

  const loadUserSongs = useCallback(() => {
    if (user) {
      const allUploaded = getUserUploadedSongs();
      const currentUserSongs = allUploaded.filter(song => song.userId === user.id);
      setUserPublicSongs(currentUserSongs.filter(song => song.isPublic));
      setUserPrivateSongs(currentUserSongs.filter(song => !song.isPublic));
    }
  }, [user]);

  useEffect(() => {
    loadUserSongs();
    window.addEventListener('songsChanged', loadUserSongs);
    return () => {
      window.removeEventListener('songsChanged', loadUserSongs);
    };
  }, [loadUserSongs]);

  const onUploadSubmit = useCallback(async (values: z.infer<typeof uploadFormSchema>) => {
    if (!user) {
      toast({ title: "Error", description: "You must be logged in to upload songs.", variant: "destructive" });
      return;
    }
    setIsUploading(true);
    try {
      const audioFile = values.audioFile[0];
      const coverArtFile = values.coverArtFile?.[0];

      const songDetails: Omit<Song, 'id' | 'url' | 'coverArtUrl' | 'duration' | 'userId' | 'uploaderName' | 'isPublic' | 'originalAudioFileName' | 'originalCoverArtFileName' | 'dataAiHint'> = {
        title: values.title,
        artist: values.artist,
        album: values.album,
        language: values.language,
        mood: values.mood,
      };

      const newSong = await addUserUploadedSong(
        songDetails,
        values.isPublic,
        user.id,
        user.name || "Unknown Uploader",
        audioFile,
        coverArtFile
      );

      if (newSong) {
        toast({
          title: "Song Uploaded!",
          description: `"${newSong.title}" has been added to your uploads.`,
        });
        uploadForm.reset({
            title: "",
            artist: user.name || "",
            album: "",
            language: "",
            mood: "",
            isPublic: true,
            audioFile: undefined,
            coverArtFile: undefined
        });
      } else {
        toast({ title: "Upload Failed", description: "Could not save your song. Please try again.", variant: "destructive" });
      }
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({ title: "Upload Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  }, [user, toast, uploadForm]);

  const handleToggleVisibility = useCallback((songId: string, newIsPublicStatus: boolean) => {
    if (!user) return;
    const success = updateUserSongVisibility(songId, newIsPublicStatus, user.id);
    if (success) {
      toast({
        title: "Visibility Updated",
        description: `Song is now ${newIsPublicStatus ? "public" : "private"}.`,
      });
    } else {
      toast({
        title: "Update Failed",
        description: "Could not update song visibility.",
        variant: "destructive",
      });
    }
  }, [user, toast]);

  const handleOpenEditDialog = useCallback((song: Song) => {
    setSongToEdit(song);
    editForm.reset({
      title: song.title,
      artist: song.artist,
      album: song.album,
      language: song.language || "",
      mood: song.mood || "",
      isPublic: song.isPublic === undefined ? true : song.isPublic,
      audioFile: undefined,
      coverArtFile: undefined,
    });
    setIsEditDialogOpen(true);
  }, [editForm]);

  const onEditSubmit = useCallback(async (values: z.infer<typeof editFormSchema>) => {
    if (!user || !songToEdit) {
      toast({ title: "Error", description: "Could not edit song. User or song data missing.", variant: "destructive" });
      return;
    }
    setIsEditing(true);
    const metadataUpdates: Partial<Song> = {
        title: values.title,
        artist: values.artist,
        album: values.album,
        language: values.language,
        mood: values.mood,
        isPublic: values.isPublic,
    };

    const newAudioFile = values.audioFile?.[0];
    const newCoverArtFile = values.coverArtFile?.[0];

    const success = await updateUserUploadedSongDetails(
        songToEdit.id, 
        metadataUpdates, 
        user.id,
        newAudioFile,
        newCoverArtFile
    );

    if (success) {
      toast({
        title: "Song Updated!",
        description: `"${values.title}" has been updated.`,
      });
      setIsEditDialogOpen(false);
      setSongToEdit(null);
    } else {
      toast({ title: "Update Failed", description: "Could not update your song. Please try again.", variant: "destructive" });
    }
    setIsEditing(false);
  }, [user, songToEdit, toast]);


  if (!user) {
    return (
      <div>
        <PageHeader title="My Uploads" description="Upload and manage your songs." />
        <p className="mt-6 text-muted-foreground">Please log in to manage your uploads.</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="My Uploads" description="Share your music with the world, or keep it private." />

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <UploadCloud className="h-5 w-5 text-primary" />
            Upload New Song
          </CardTitle>
          <CardDescription>
            Fill in the details for your song. Fields marked with * are required. Max file size 5MB.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6">
              <Shield className="h-4 w-4" />
              <AlertTitle>Copyright Notice</AlertTitle>
              <AlertDescription>
                Please ensure you own the rights or have permission to upload this music.
              </AlertDescription>
          </Alert>

          <Form {...uploadForm}>
            <form onSubmit={uploadForm.handleSubmit(onUploadSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={uploadForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title *</FormLabel>
                      <FormControl><Input placeholder="Song Title" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={uploadForm.control}
                  name="artist"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Artist *</FormLabel>
                      <FormControl><Input placeholder="Artist Name" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={uploadForm.control}
                name="album"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Album *</FormLabel>
                    <FormControl><Input placeholder="Album Name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={uploadForm.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <FormControl><Input placeholder="e.g., English, Tamil" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={uploadForm.control}
                  name="mood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mood</FormLabel>
                      <FormControl><Input placeholder="e.g., Energetic, Chill" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={uploadForm.control}
                  name="audioFile"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Audio File *</FormLabel>
                      <FormControl><Input type="file" accept={ACCEPTED_AUDIO_TYPES.join(",")} onChange={(e) => onChange(e.target.files)} className="pt-2" {...rest} /></FormControl>
                      <FormDescription>MP3, WAV, OGG. Max 5MB.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={uploadForm.control}
                  name="coverArtFile"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Cover Art (Optional)</FormLabel>
                      <FormControl><Input type="file" accept={ACCEPTED_IMAGE_TYPES.join(",")} onChange={(e) => onChange(e.target.files)} className="pt-2" {...rest} /></FormControl>
                      <FormDescription>JPG, PNG, WEBP, GIF. Max 5MB.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                  control={uploadForm.control}
                  name="isPublic"
                  render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                          <FormLabel>Make Song Public?</FormLabel>
                          <FormDescription>Public songs are visible to all users.</FormDescription>
                      </div>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  </FormItem>
                  )}
              />
              
              <Alert variant="destructive" className="bg-yellow-500/10 border-yellow-500/50 text-yellow-700 dark:text-yellow-400 [&>svg]:text-yellow-500 dark:[&>svg]:text-yellow-400">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="font-semibold">Note on Public Uploads</AlertTitle>
                <AlertDescription>
                  In this demo version, uploads are stored only in your browser. Other users won’t be able to see your public uploads.
                </AlertDescription>
              </Alert>


              <Button
                type="submit"
                disabled={isUploading}
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
              >
                {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</> : "Upload Song"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Edit Song Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-lg p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Edit3 className="h-5 w-5 text-primary" />
              Edit Song Details
            </DialogTitle>
            <DialogDescription>
              Update the information for your song "{songToEdit?.title}".
            </DialogDescription>
          </DialogHeader>
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(onEditSubmit)} id="edit-song-form" className="space-y-6 max-h-[60vh] overflow-y-auto p-1 pr-4">
                  <FormField
                  control={editForm.control}
                  name="title"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Title *</FormLabel>
                      <FormControl><Input placeholder="Song Title" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={editForm.control}
                  name="artist"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Artist *</FormLabel>
                      <FormControl><Input placeholder="Artist Name" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                  control={editForm.control}
                  name="album"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Album *</FormLabel>
                      <FormControl><Input placeholder="Album Name" {...field} /></FormControl>
                      <FormMessage />
                      </FormItem>
                  )}
                  />
                  <FormField
                      control={editForm.control}
                      name="language"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Language</FormLabel>
                          <FormControl><Input placeholder="e.g., English, Tamil" {...field} /></FormControl>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                  <FormField
                      control={editForm.control}
                      name="mood"
                      render={({ field }) => (
                      <FormItem>
                          <FormLabel>Mood</FormLabel>
                          <FormControl><Input placeholder="e.g., Energetic, Chill" {...field} /></FormControl>
                          <FormMessage />
                      </FormItem>
                      )}
                  />
                  <FormField
                  control={editForm.control}
                  name="isPublic"
                  render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                          <FormLabel>Make Song Public?</FormLabel>
                      </div>
                      <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      </FormItem>
                  )}
                  />

                  <Separator className="my-6" />

                  <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-4">Replace Files (Optional)</h4>
                      <div className="space-y-6">
                          <FormField
                              control={editForm.control}
                              name="audioFile"
                              render={({ field: { onChange, value, ...rest } }) => (
                                  <FormItem>
                                      <FormLabel>Replace Audio File</FormLabel>
                                      <FormControl>
                                          <Input type="file" accept={ACCEPTED_AUDIO_TYPES.join(",")} onChange={(e) => onChange(e.target.files)} className="pt-2" {...rest} />
                                      </FormControl>
                                      <FormDescription>Current: {songToEdit?.originalAudioFileName || 'N/A'}</FormDescription>
                                      <FormMessage />
                                  </FormItem>
                              )}
                          />
                          <FormField
                              control={editForm.control}
                              name="coverArtFile"
                              render={({ field: { onChange, value, ...rest } }) => (
                                  <FormItem>
                                      <FormLabel>Replace Cover Art</FormLabel>
                                      <FormControl>
                                          <Input type="file" accept={ACCEPTED_IMAGE_TYPES.join(",")} onChange={(e) => onChange(e.target.files)} className="pt-2" {...rest} />
                                      </FormControl>
                                       <FormDescription>Current: {songToEdit?.originalCoverArtFileName || 'N/A'}</FormDescription>
                                      <FormMessage />
                                  </FormItem>
                              )}
                          />
                      </div>
                  </div>
              </form>
            </Form>
          <DialogFooter className="pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              type="submit"
              form="edit-song-form"
              disabled={isEditing}
              className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
            >
              {isEditing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <div className="mt-10 space-y-10">
        <section>
          <h2 className="text-2xl font-semibold mb-4 font-headline">Your Public Uploads</h2>
          {userPublicSongs.length > 0 ? (
            <SongList
              songs={userPublicSongs}
              listContext="my-public-uploads"
              onToggleVisibility={handleToggleVisibility}
              onEdit={handleOpenEditDialog}
              isOwnerView={true}
            />
          ) : (
            <p className="text-muted-foreground text-center py-6">You haven't uploaded any public songs yet.</p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 font-headline">Your Private Uploads</h2>
          {userPrivateSongs.length > 0 ? (
            <SongList
              songs={userPrivateSongs}
              listContext="my-private-uploads"
              onToggleVisibility={handleToggleVisibility}
              onEdit={handleOpenEditDialog}
              isOwnerView={true}
            />
          ) : (
            <p className="text-muted-foreground text-center py-6">You don't have any private songs.</p>
          )}
        </section>
      </div>
    </div>
  );
}
