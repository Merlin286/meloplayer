
"use client";

import type { User, DjPersonality } from "@/types";
import React, { createContext, useState, useEffect, ReactNode } from "react";
import { USER_UPLOADED_SONGS_KEY, LIKED_SONGS_STORAGE_KEY, USER_PLAYLISTS_STORAGE_KEY } from "@/lib/constants";
import type { Song, Playlist } from "@/types";
import { sendNotificationEmail } from "@/ai/flows/send-notification-email";

// Return type for login function to give more feedback
type LoginResult = true | false | 'email-exists'; // 'email-exists' now means identifier exists

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (identifier: string, name?: string, password?: string) => LoginResult; // Add password
  logout: () => void;
  updateUserDetails: (updatedDetails: Partial<Pick<User, 'name' | 'dob' | 'email' | 'phone' | 'djPersonality' | 'profilePictureUrl'>>) => boolean;
  updatePassword: (currentPassword: string, newPassword: string) => boolean;
  deleteAccount: (password: string) => boolean;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

// Key for storing the list of all users (for demo purposes)
const ALL_MELO_USERS_KEY = "allMeloUsers";
// Key for storing the currently logged-in user
const CURRENT_MELO_USER_KEY = "meloUser";

const isEmail = (identifier: string): boolean => identifier.includes('@');

// Helper to safely get users from localStorage
const getAllUsers = (): User[] => {
    if (typeof window === 'undefined') return [];
    try {
        const usersJson = localStorage.getItem(ALL_MELO_USERS_KEY);
        return usersJson ? JSON.parse(usersJson) : [];
    } catch (error) {
        console.error("Failed to parse all users from localStorage", error);
        localStorage.removeItem(ALL_MELO_USERS_KEY); // Clear corrupted data
        return [];
    }
};

// Helper to safely save users to localStorage
const saveAllUsers = (users: User[]): void => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(ALL_MELO_USERS_KEY, JSON.stringify(users));
    } catch (error) {
        console.error("Failed to save all users to localStorage", error);
    }
};


export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    try {
      const savedUser = localStorage.getItem(CURRENT_MELO_USER_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
      localStorage.removeItem(CURRENT_MELO_USER_KEY);
    }
    setLoading(false);
  }, []);

  const login = (identifier: string, name?: string, password?: string): LoginResult => {
    let allUsers = getAllUsers();
    const existingUser = allUsers.find(u => u.email === identifier || u.phone === identifier);

    if (name && password) { // Signup flow
      if (existingUser) {
        return 'email-exists';
      }
      const newUserPartial: Partial<User> = { name, password, djPersonality: 'Hype Master' };
      if (isEmail(identifier)) {
        newUserPartial.email = identifier;
      } else {
        newUserPartial.phone = identifier;
      }
      const newUser: User = { id: `user-${Date.now()}`, ...newUserPartial } as User;

      allUsers.push(newUser);
      saveAllUsers(allUsers);
      
      try {
        localStorage.setItem(CURRENT_MELO_USER_KEY, JSON.stringify(newUser));
        setUser(newUser);
      } catch (error) {
        console.error("Failed to save new user to localStorage during signup", error);
        return false;
      }
      
      if (newUser.email) {
          sendNotificationEmail({
              email: newUser.email,
              name: newUser.name || 'User',
              notificationType: 'welcome',
          }).catch(err => console.error("Failed to send welcome email simulation:", err));
      }

      window.dispatchEvent(new CustomEvent('authChanged'));
      return true;
    } else { // Login flow
      if (existingUser) {
        // In a real app, you'd check the password here. We just check if it exists.
        try {
          localStorage.setItem(CURRENT_MELO_USER_KEY, JSON.stringify(existingUser));
          setUser(existingUser);
          window.dispatchEvent(new CustomEvent('authChanged'));
          return true;
        } catch (error) {
          console.error("Failed to save current user to localStorage during login", error);
          return false;
        }
      } else {
        setUser(null);
        localStorage.removeItem(CURRENT_MELO_USER_KEY);
        window.dispatchEvent(new CustomEvent('authChanged'));
        return false;
      }
    }
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem(CURRENT_MELO_USER_KEY);
    } catch (error) {
      console.error("Failed to remove user from localStorage", error);
    }
    window.dispatchEvent(new CustomEvent('authChanged'));
    window.dispatchEvent(new CustomEvent('playerContextLogout'));
  };

  const updateUserDetails = (updatedDetails: Partial<Pick<User, 'name' | 'dob' | 'email' | 'phone' | 'djPersonality' | 'profilePictureUrl'>>) => {
    if (!user) return false;

    const updatedUser = { ...user, ...updatedDetails };
    if (updatedDetails.profilePictureUrl === '') {
        updatedUser.profilePictureUrl = '';
    }
    
    try {
      // Update the master list of users
      let allUsers = getAllUsers();
      const userIndex = allUsers.findIndex(u => u.id === user.id);
      if (userIndex > -1) {
        allUsers[userIndex] = updatedUser;
        saveAllUsers(allUsers);
      }
      
      // Update the currently logged-in user's data
      localStorage.setItem(CURRENT_MELO_USER_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      const isOnlyProfilePicUpdate = 'profilePictureUrl' in updatedDetails && Object.keys(updatedDetails).length === 1;

      if(updatedUser.email && !isOnlyProfilePicUpdate && !('djPersonality' in updatedDetails && Object.keys(updatedDetails).length === 1)) {
        sendNotificationEmail({
          email: updatedUser.email,
          name: updatedUser.name || 'User',
          notificationType: 'profileUpdate'
        }).catch(err => console.error("Failed to send profile update email simulation:", err));
      }

      window.dispatchEvent(new CustomEvent('songsChanged'));
      return true;
    } catch (error) {
      console.error("Failed to update user details in localStorage", error);
      return false;
    }
  };

  const updatePassword = (currentPassword: string, newPassword: string): boolean => {
    if (!user) return false;

    if (user.password !== currentPassword) {
      return false;
    }

    const updatedUser = { ...user, password: newPassword };

    try {
      localStorage.setItem(CURRENT_MELO_USER_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);

      let allUsers = getAllUsers();
      const userIndex = allUsers.findIndex(u => u.id === user.id);
      if (userIndex > -1) {
        allUsers[userIndex].password = newPassword;
        saveAllUsers(allUsers);
      }
      return true;
    } catch (error) {
      console.error("Failed to update password in localStorage", error);
      return false;
    }
  };

  const deleteAccount = (password: string): boolean => {
    if (!user) return false;

    // Check if the provided password matches the user's password
    if (user.password !== password) {
      return false;
    }
    
    const userIdToDelete = user.id;

    try {
      let allUsers = getAllUsers();
      allUsers = allUsers.filter(u => u.id !== userIdToDelete);
      saveAllUsers(allUsers);

      const userSongsString = localStorage.getItem(USER_UPLOADED_SONGS_KEY);
      if (userSongsString) {
        let userSongs: Song[] = JSON.parse(userSongsString);
        userSongs = userSongs.filter(song => song.userId !== userIdToDelete);
        localStorage.setItem(USER_UPLOADED_SONGS_KEY, JSON.stringify(userSongs));
      }

      const userPlaylistsString = localStorage.getItem(USER_PLAYLISTS_STORAGE_KEY);
      if (userPlaylistsString) {
        let userPlaylists: Playlist[] = JSON.parse(userPlaylistsString);
        userPlaylists = userPlaylists.filter(playlist => playlist.userId !== userIdToDelete);
        localStorage.setItem(USER_PLAYLISTS_STORAGE_KEY, JSON.stringify(userPlaylists));
      }

      localStorage.removeItem(LIKED_SONGS_STORAGE_KEY);
      logout();
      return true;
    } catch (error) {
      console.error("Failed to delete account data from localStorage", error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, logout, updateUserDetails, updatePassword, deleteAccount, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
