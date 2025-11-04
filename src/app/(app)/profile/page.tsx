
"use client";

import { PageHeader } from "@/components/common/page-header";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Calendar as CalendarIcon, Edit3, LogOut, Save, X, ShieldAlert, Mail, Phone, Lock, Bot, Upload, Camera, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { User, DjPersonality } from "@/types";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import placeholderImages from "@/app/lib/placeholder-images.json";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];


const djPersonalities: { value: DjPersonality; label: string; description: string }[] = [
    { value: "Hype Master", label: "Hype Master", description: "Energetic and gets you pumped up." },
    { value: "Chill Bot", label: "Chill Bot", description: "Relaxed, mellow, and calming." },
    { value: "Music Historian", label: "Music Historian", description: "Provides fun facts about songs." },
];

export default function ProfilePage() {
  const { user, logout, updateUserDetails, updatePassword, deleteAccount } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for editing general info
  const [isEditing, setIsEditing] = useState(false);
  const [editableName, setEditableName] = useState(user?.name || "");
  const [editableEmail, setEditableEmail] = useState(user?.email || "");
  const [editablePhone, setEditablePhone] = useState(user?.phone || "");
  const [editableDob, setEditableDob] = useState<Date | undefined>(
    user?.dob ? parseISO(user.dob) : undefined
  );
  
  // State for DJ Personality
  const [djPersonality, setDjPersonality] = useState<DjPersonality>(user?.djPersonality || 'Hype Master');

  // State for password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // State for delete confirmation
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isRemovePicAlertOpen, setIsRemovePicAlertOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setEditableName(user.name || "");
      setEditableEmail(user.email || "");
      setEditablePhone(user.phone || "");
      setEditableDob(user.dob ? parseISO(user.dob) : undefined);
      setDjPersonality(user.djPersonality || 'Hype Master');
    }
  }, [user]);

  if (!user) {
    if (typeof window !== 'undefined') {
        router.push('/');
    }
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset all fields on cancel
      setEditableName(user.name || "");
      setEditableEmail(user.email || "");
      setEditablePhone(user.phone || "");
      setEditableDob(user.dob ? parseISO(user.dob) : undefined);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    }
    setIsEditing(!isEditing);
  };

  const handleSaveChanges = () => {
    const newDetails: Partial<User> = {
      name: editableName,
      email: editableEmail,
      phone: editablePhone,
      djPersonality: djPersonality,
      dob: editableDob ? format(editableDob, "yyyy-MM-dd") : undefined,
    };

    if (updateUserDetails(newDetails)) {
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved.",
      });
    } else {
      toast({
        title: "Update Failed",
        description: "Could not save your profile information. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleProfilePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
        toast({ title: "Image too large", description: "Please select an image smaller than 5MB.", variant: "destructive" });
        return;
    }
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast({ title: "Invalid image type", description: "Accepted types: JPG, PNG, WEBP, GIF.", variant: "destructive" });
        return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
        const dataUrl = reader.result as string;
        if (updateUserDetails({ profilePictureUrl: dataUrl })) {
            toast({ title: "Profile picture updated!" });
        } else {
            toast({ title: "Update Failed", description: "Could not save your new profile picture.", variant: "destructive" });
        }
    };
    reader.readAsDataURL(file);
  };

   const handleRemoveProfilePicture = () => {
    if (updateUserDetails({ profilePictureUrl: '' })) {
      toast({ title: "Profile picture removed" });
    } else {
      toast({ title: "Update Failed", description: "Could not remove your profile picture.", variant: "destructive" });
    }
    setIsRemovePicAlertOpen(false);
  };


  const handleUpdatePassword = () => {
    if (newPassword !== confirmNewPassword) {
      toast({ title: "Error", description: "New passwords do not match.", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
        toast({ title: "Error", description: "New password must be at least 6 characters.", variant: "destructive" });
        return;
    }

    const success = updatePassword(currentPassword, newPassword);

    if (success) {
      toast({ title: "Password Updated", description: "Your password has been changed successfully." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsEditing(false); // Exit edit mode on successful password change
    } else {
      toast({ title: "Password Update Failed", description: "Your current password was incorrect. Please try again.", variant: "destructive" });
    }
  };

  const handleConfirmDeleteAccount = () => {
    if (deleteAccount(deletePassword)) {
      toast({
        title: "Account Closed",
        description: "Your account and associated data have been deleted.",
      });
      router.push("/");
    } else {
      toast({
        title: "Deletion Failed",
        description: "The password you entered was incorrect. Please try again.",
        variant: "destructive",
      });
    }
    setIsDeleteAlertOpen(false);
    setDeletePassword(""); // Clear password after attempt
  };
  
  const handleDjPersonalityChange = (value: DjPersonality) => {
    setDjPersonality(value);
    if(updateUserDetails({ djPersonality: value })) {
       toast({
        title: "DJ Personality Updated",
        description: `Your AI DJ is now the ${value}.`,
      });
    }
  };

  const displayIdentifier = user.email || user.phone || "No contact info";
  const avatarInitial = (editableName || user.name || displayIdentifier)[0]?.toUpperCase() || "U";

  return (
    <div>
      <PageHeader title="My Profile" description="Manage your account settings and preferences." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="space-y-8">
            <Card>
                <CardHeader className="flex flex-col gap-4">
                    <div className="flex flex-row items-center gap-4">
                        <div className="relative group">
                            <Avatar className="w-20 h-20">
                                <AvatarImage src={user.profilePictureUrl || placeholderImages.avatar.default} alt={editableName || user.name || "User"} data-ai-hint="profile avatar" />
                                <AvatarFallback className="text-3xl">{avatarInitial}</AvatarFallback>
                            </Avatar>
                            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleProfilePictureChange}
                                    className="hidden"
                                    accept={ACCEPTED_IMAGE_TYPES.join(',')}
                                />
                                <Button size="icon" variant="ghost" className="h-9 w-9 text-white hover:bg-white/20" onClick={() => fileInputRef.current?.click()}>
                                    <Camera size={18} />
                                </Button>
                                {user.profilePictureUrl && (
                                <Button size="icon" variant="ghost" className="h-9 w-9 text-white hover:bg-white/20 hover:text-destructive" onClick={() => setIsRemovePicAlertOpen(true)}>
                                    <Trash2 size={18} />
                                </Button>
                                )}
                            </div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <CardTitle className="text-2xl">{isEditing ? editableName : user.name || "User"}</CardTitle>
                            <CardDescription className="flex items-center gap-1 mt-1">
                                {user.email ? <Mail size={14} /> : user.phone ? <Phone size={14} /> : null}
                                <span className="truncate">{displayIdentifier}</span>
                            </CardDescription>
                        </div>
                    </div>
                     <div className="flex flex-col sm:flex-row gap-2 mt-4">
                        <Button variant="outline" onClick={handleEditToggle} className="w-full">
                            {isEditing ? <X className="mr-2 h-4 w-4" /> : <Edit3 className="mr-2 h-4 w-4" />}
                            {isEditing ? "Cancel" : "Edit Profile"}
                        </Button>
                     </div>
                </CardHeader>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                        {isEditing ? "Update your personal details here." : "View your personal details."}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] items-center gap-x-4 gap-y-1">
                        <Label htmlFor="name" className="text-muted-foreground">Name</Label>
                        <Input
                            id="name"
                            value={editableName}
                            onChange={(e) => setEditableName(e.target.value)}
                            placeholder="Your Name"
                            readOnly={!isEditing}
                            className={cn(
                                !isEditing && "border-transparent bg-transparent px-0 shadow-none focus-visible:ring-0 h-auto",
                                "md:col-start-2"
                            )}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] items-center gap-x-4 gap-y-1">
                        <Label htmlFor="email" className="text-muted-foreground">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={editableEmail}
                            onChange={(e) => setEditableEmail(e.target.value)}
                            placeholder="your@email.com"
                            readOnly={!isEditing}
                            className={cn(
                                !isEditing && "border-transparent bg-transparent px-0 shadow-none focus-visible:ring-0 h-auto",
                                "md:col-start-2"
                            )}
                        />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] items-center gap-x-4 gap-y-1">
                        <Label htmlFor="phone" className="text-muted-foreground">Phone Number</Label>
                        <Input
                            id="phone"
                            type="tel"
                            value={editablePhone}
                            onChange={(e) => setEditablePhone(e.target.value)}
                            placeholder="Your Phone Number"
                            readOnly={!isEditing}
                            className={cn(
                                !isEditing && "border-transparent bg-transparent px-0 shadow-none focus-visible:ring-0 h-auto",
                                "md:col-start-2"
                            )}
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] items-center gap-x-4 gap-y-1">
                        <Label htmlFor="dob" className="text-muted-foreground">Date of Birth</Label>
                        {isEditing ? (
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                    "w-full justify-start text-left font-normal md:col-start-2",
                                    !editableDob && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {editableDob ? format(editableDob, "PPP") : <span>Pick a date</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={editableDob}
                                    onSelect={setEditableDob}
                                    initialFocus
                                    captionLayout="dropdown-buttons"
                                    fromYear={1900}
                                    toYear={new Date().getFullYear()}
                                />
                                </PopoverContent>
                            </Popover>
                        ) : (
                            <Input
                                id="dob"
                                value={user.dob ? format(parseISO(user.dob), "PPP") : "Not set"}
                                readOnly
                                className="border-transparent bg-transparent px-0 shadow-none focus-visible:ring-0 h-auto md:col-start-2"
                            />
                        )}
                    </div>
                     {isEditing && (
                        <Button
                            onClick={handleSaveChanges}
                            className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90 mt-4"
                        >
                            <Save className="mr-2 h-4 w-4" /> Save Changes
                        </Button>
                     )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Settings</CardTitle>
                    <CardDescription>Customize your app experience.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="theme" className="text-base">Theme</Label>
                        <ThemeToggle />
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bot />AI DJ Settings</CardTitle>
                    <CardDescription>Choose the personality for your AI DJ commentary.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Select value={djPersonality} onValueChange={handleDjPersonalityChange}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a personality" />
                        </SelectTrigger>
                        <SelectContent>
                            {djPersonalities.map(p => (
                                <SelectItem key={p.value} value={p.value}>
                                    <div>
                                        <p>{p.label}</p>
                                        <p className="text-xs text-muted-foreground">{p.description}</p>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {isEditing && (
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>Update your password here. You will be logged out upon success.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                       placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-new-password">Confirm New Password</Label>
                    <Input
                      id="confirm-new-password"
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                       placeholder="••••••••"
                    />
                  </div>
                   <Button
                      onClick={handleUpdatePassword}
                      className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90"
                    >
                      <Lock className="mr-2 h-4 w-4" /> Update Password
                    </Button>
                </CardContent>
              </Card>
            )}

            <Card className="border-destructive/50">
                <CardHeader>
                    <CardTitle className="text-destructive flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5" />
                        Danger Zone
                    </CardTitle>
                    <CardDescription>Manage irreversible account actions.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Button variant="destructive" className="w-full sm:w-auto" onClick={() => setIsDeleteAlertOpen(true)}>
                        <LogOut className="mr-2 h-4 w-4" /> Close Account
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                        Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                </CardContent>
            </Card>
        </div>
      </div>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              account. To confirm, please type your password below.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2 pt-2">
              <Label htmlFor="delete-password">Password</Label>
              <Input
                  id="delete-password"
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter your password to confirm"
                  autoFocus
              />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletePassword("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteAccount}
              disabled={deletePassword.length === 0}
              className={buttonVariants({ variant: "destructive" })}
            >
              Yes, Close My Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isRemovePicAlertOpen} onOpenChange={setIsRemovePicAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Profile Picture?</AlertDialogTitle>
            <AlertDialogDescription>
                This will reset your profile picture to the default avatar. Are you sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveProfilePicture}>
              Yes, Remove It
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}

    