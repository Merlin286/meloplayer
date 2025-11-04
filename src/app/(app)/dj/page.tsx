
"use client";

import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getSongsForLibrary } from "@/data/songs";
import { usePlayer } from "@/hooks/use-player";
import type { Song } from "@/types";
import { Mic, Loader2 } from "lucide-react";
import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { SongList } from "@/components/song/song-list";
import { curatePlaylist } from "@/ai/flows/curate-playlist";
import { useAuth } from "@/hooks/use-auth";

// Extend the Window interface for webkitSpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function AiDjPage() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [statusMessage, setStatusMessage] = useState("Click the mic and say something like 'Play some 80s rock'.");
  const [suggestedPlaylist, setSuggestedPlaylist] = useState<Song[]>([]);
  const recognitionRef = useRef<any>(null);
  const { playSong } = usePlayer();
  const { user } = useAuth();
  
  const hasSongs = useMemo(() => {
    if (user === undefined) return false;
    return getSongsForLibrary(user?.id).length > 0;
  }, [user]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);


  const handleVoiceCommand = useCallback(async (command: string) => {
    if (!command) {
        setStatusMessage("I didn't hear anything. Please try again.");
        setIsProcessing(false);
        return;
    }
    setStatusMessage(`Processing: "${command}"...`);
    setIsProcessing(true);
    setSuggestedPlaylist([]);
    try {
      // DEFINITIVE FIX: Fetch the full library on the client and pass it to the AI.
      const availableSongs = getSongsForLibrary(user?.id);
      
      const result = await curatePlaylist({
        command,
        availableSongs, // Pass the song list to the flow
      });
      
      setStatusMessage(result.response);

      if (result.songIds.length > 0) {
        // The song objects are already available on the client, no need to re-fetch
        const songMap = new Map(availableSongs.map(s => [s.id, s]));
        const orderedPlaylist = result.songIds
          .map(id => songMap.get(id))
          .filter((s): s is Song => !!s);
        
        if (orderedPlaylist.length > 0) {
          setSuggestedPlaylist(orderedPlaylist);
          playSong(orderedPlaylist[0], orderedPlaylist);
          stopListening();
        }
      }
    } catch (error) {
      console.error("Error curating playlist:", error);
      setStatusMessage("Sorry, something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }, [playSong, user?.id, stopListening]);


  const startListening = useCallback(() => {
    if (isListening || isProcessing) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage("Sorry, your browser doesn't support voice commands.");
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true; // Keep listening even after pauses
    recognition.interimResults = true; // Get results as the user speaks
    recognition.maxAlternatives = 1;
    
    recognition.onstart = () => {
      setIsListening(true);
      setTranscript("");
      setStatusMessage("Listening... Click the mic again to stop.");
    };
    
    let finalTranscript = '';
    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      setTranscript(finalTranscript || interimTranscript);
      
      // If we have a final result, process it
      if (finalTranscript) {
          stopListening();
          handleVoiceCommand(finalTranscript.trim());
      }
    };
    
    recognition.onerror = (event: any) => {
      if (event.error === 'aborted') {
        // User clicked the button to stop, do nothing.
      } else if (event.error === 'no-speech') {
        setStatusMessage("I didn't hear anything. Please make sure your microphone is working and try again.");
      } else {
        console.error("Speech recognition error", event.error);
        setStatusMessage(`Error: ${event.error}. Please try again.`);
      }
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
       // Check if we have a transcript that wasn't finalized
      const finalCommand = finalTranscript || transcript;
      if (!isProcessing && finalCommand.trim()) {
        handleVoiceCommand(finalCommand.trim());
      } else if (!isProcessing) {
        setStatusMessage("Click the mic and say something like 'Play some 80s rock'.");
      }
    };

    recognitionRef.current = recognition;
    
    try {
        setSuggestedPlaylist([]); 
        setTranscript("");
        finalTranscript = '';
        recognitionRef.current.start();
    } catch(e) {
        console.error("Could not start recognition service:", e);
        setStatusMessage("Could not start listening. Please check microphone permissions.");
        setIsListening(false);
    }
  }, [isListening, isProcessing, handleVoiceCommand, transcript, stopListening]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const ButtonIcon = isProcessing ? Loader2 : Mic;
  const buttonText = isProcessing ? "Processing..." : isListening ? "Listening..." : "Start Listening";
  const isButtonDisabled = isProcessing || !hasSongs;


  return (
    <div>
      <PageHeader
        title="AI DJ Voice Assistant"
        description="Control your music with your voice. Powered by a smarter AI."
      />
      <div className="mt-8 flex flex-col items-center gap-6">
        <Button
          size="lg"
          onClick={isListening ? stopListening : startListening}
          className="w-48 h-48 rounded-full text-lg bg-gradient-to-br from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-2xl hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90 flex flex-col gap-2 disabled:bg-muted"
          disabled={isButtonDisabled}
        >
          <ButtonIcon className={`h-16 w-16 ${isProcessing ? 'animate-spin' : isListening ? 'animate-pulse-icon' : ''}`} />
          <span>{buttonText}</span>
        </Button>

        <Card className="w-full max-w-2xl text-center p-6">
            <CardContent className="p-0">
                <p className="text-muted-foreground text-lg font-medium">{statusMessage}</p>
                {transcript && !isProcessing && <p className="mt-2 text-sm text-foreground">You said: "{transcript}"</p>}
            </CardContent>
        </Card>

        <div className="mt-8 w-full max-w-4xl">
          {suggestedPlaylist.length > 0 && !isProcessing && (
            <section className="animate-in fade-in slide-in-from-bottom-8 duration-500">
              <h2 className="text-2xl font-semibold mb-4 font-headline text-center">Your Curated Playlist</h2>
              <SongList songs={suggestedPlaylist} listContext="ai-dj-suggestion" />
            </section>
          )}
        </div>

      </div>
    </div>
  );
}
