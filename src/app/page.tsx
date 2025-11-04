

"use client";

import { AuthProvider } from "@/contexts/auth-context";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef, FormEvent, FC } from "react";
import Logo from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { ArrowRight, ListMusicIcon, Menu, MessageSquare, Music, Plus, RadioTower, Send, Trash2, Users, X, Edit } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LoginForm } from "@/components/auth/login-form";
import { SignupForm } from "@/components/auth/signup-form";
import { PlayerProvider } from "@/contexts/player-context";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import placeholderImages from "@/app/lib/placeholder-images.json";

type AuthView = "login" | "signup";
const TESTIMONIAL_COMMENTS_KEY = "testimonial_comments";
const ANONYMOUS_USER_ID_KEY = "anonymous_user_id";
const USER_TESTIMONIALS_KEY = "user_testimonials";


const initialTestimonials = [
  {
    id: "testimonial-1",
    quote: "MeloPlayer has completely changed how I listen to music. The AI DJ is mind-blowingly good at picking the right vibe!",
    name: "Alex Johnson",
    role: "Music Enthusiast",
    avatar: "AJ",
    dataAiHint: "happy user",
  },
  {
    id: "testimonial-2",
    quote: "Finally, a place where I can upload my own tracks and mix them with a huge library. The interface is so clean and intuitive.",
    name: "Samantha Lee",
    role: "Indie Artist",
    avatar: "SL",
     dataAiHint: "musician portrait",
  },
  {
    id: "testimonial-3",
    quote: "I've discovered so many new artists just by browsing the public library. It feels like a community-driven radio station.",
    name: "Mike Chen",
    role: "Podcast Producer",
    avatar: "MC",
     dataAiHint: "person listening music",
  },
    {
    id: "testimonial-4",
    quote: "The audio quality is superb, and managing my personal library is a breeze. The ability to mark songs as public or private is a game-changer for my workflow.",
    name: "Daniela Rossi",
    role: "Sound Engineer",
    avatar: "DR",
    dataAiHint: "audio engineer headphones",
  },
  {
    id: "testimonial-5",
    quote: "I'm not a power user, but MeloPlayer makes it so easy to just jump in and find something great to listen to. The mood-based playlists are my favorite feature.",
    name: "James O'Malley",
    role: "Casual Listener",
    avatar: "JO",
    dataAiHint: "person relaxing",
  },
];

interface Comment {
    id: string;
    authorId: string;
    text: string;
    timestamp: number;
}
type CommentsState = Record<string, Comment[]>;

// Defining the Testimonial type for user submissions
type Testimonial = typeof initialTestimonials[0];

const features = [
  {
    icon: Music,
    title: "Your Music, Your Library",
    description: "Upload your own private songs or make them public. Browse a vast library of predefined music and discover what others are sharing.",
    dataAiHint: "music library collection",
  },
  {
    icon: ListMusicIcon,
    title: "Dynamic Playlists",
    description: "Craft the perfect playlist for any occasion. Like songs to save them to your favorites, and organize your music exactly how you want it.",
    dataAiHint: "music playlist interface",
  },
  {
    icon: RadioTower,
    title: "AI-Powered DJ",
    description: "Use voice commands like 'Play 80s rock' or 'I need something to chill' and let the AI curate a personalized playlist just for you.",
     dataAiHint: "artificial intelligence dj",
  },
  {
    icon: Users,
    title: "Community & Discovery",
    description: "Explore public songs from other users, browse by artist, album, or mood, and find your next favorite track with our powerful search.",
    dataAiHint: "community music sharing",
  },
];

const CommentDialog: FC<{
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onCommentSubmit: (comment: string) => void;
}> = ({ isOpen, onOpenChange, onCommentSubmit }) => {
    const [comment, setComment] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (comment.trim()) {
            onCommentSubmit(comment.trim());
            setComment("");
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a comment</DialogTitle>
                    <DialogDescription>Share your thoughts on this testimonial.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="comment-text">Your Comment</Label>
                        <Textarea
                            id="comment-text"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Type your comment here..."
                            autoFocus
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit">Post Comment</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

const AddTestimonialDialog: FC<{
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onTestimonialSubmit: (testimonial: Omit<Testimonial, 'id' | 'avatar' | 'dataAiHint'>) => void;
}> = ({ isOpen, onOpenChange, onTestimonialSubmit }) => {
    const [name, setName] = useState("");
    const [role, setRole] = useState("");
    const [quote, setQuote] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (name.trim() && role.trim() && quote.trim()) {
            onTestimonialSubmit({ name, role, quote });
            setName("");
            setRole("");
            setQuote("");
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Leave a Review</DialogTitle>
                    <DialogDescription>Share your experience with MeloPlayer. Your feedback helps us grow!</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="testimonial-name">Your Name</Label>
                        <Input id="testimonial-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Alex Johnson" required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="testimonial-role">Your Role</Label>
                        <Input id="testimonial-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Music Enthusiast" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="testimonial-quote">Your Review</Label>
                        <Textarea id="testimonial-quote" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="Type your review here..." required />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit">Submit Review</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};


const CommentsList: FC<{ comments: Comment[]; currentUserId: string; onDelete: (commentId: string) => void; onAddCommentClick: () => void }> = ({ comments, currentUserId, onDelete, onAddCommentClick }) => {
    return (
        <div className="mt-6 pt-4 border-t border-border/50">
            <div className="flex justify-between items-center mb-2">
                 <h4 className="text-sm font-semibold flex items-center gap-2"><MessageSquare size={16} /> Comments</h4>
                 <Button variant="ghost" size="sm" onClick={onAddCommentClick}>
                     <Plus size={14} className="mr-2"/> Add Comment
                 </Button>
            </div>
            {comments.length === 0 ? (
                 <p className="text-xs text-muted-foreground mt-4 text-center">Be the first to comment.</p>
            ) : (
                <div className="mt-4 space-y-3 max-h-40 overflow-y-auto pr-2">
                    {comments.map((comment) => (
                        <div key={comment.id} className="flex items-start gap-2 text-sm group">
                            <Avatar className="w-6 h-6 mt-0.5">
                                <AvatarFallback className="text-xs bg-muted">
                                   {comment.authorId === currentUserId ? 'Y' : 'A'}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-muted/50 p-2 rounded-lg">
                                <p className="text-foreground/90">{comment.text}</p>
                                <p className="text-xs text-muted-foreground mt-1">{new Date(comment.timestamp).toLocaleTimeString()}</p>
                            </div>
                            {comment.authorId === currentUserId && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => onDelete(comment.id)}
                                >
                                    <Trash2 size={14} />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};


function LandingPageContent() {
  const { isAuthenticated, loading, user } = useAuth();
  const router = useRouter();
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authDialogView, setAuthDialogView] = useState<AuthView>("login");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [anonymousUserId, setAnonymousUserId] = useState<string>("");
  
  const [userTestimonials, setUserTestimonials] = useState<Testimonial[]>([]);
  const [isAddTestimonialDialogOpen, setIsAddTestimonialDialogOpen] = useState(false);

  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const featuresRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  
  const [comments, setComments] = useState<CommentsState>({});
  const [testimonialToComment, setTestimonialToComment] = useState<string | null>(null);

  const allTestimonials = [...initialTestimonials, ...userTestimonials];

  // Group testimonials into pairs for the carousel
  const testimonialPairs = allTestimonials.reduce((acc, _, i) => {
    if (i % 2 === 0) {
      acc.push(allTestimonials.slice(i, i + 2));
    }
    return acc;
  }, [] as (typeof allTestimonials)[]);

  const [currentTestimonialSlide, setCurrentTestimonialSlide] = useState(0);

  // Effect for auto-sliding carousel, pauses when a dialog is open
  useEffect(() => {
    if (testimonialToComment || isAddTestimonialDialogOpen) {
      return; 
    }

    const timer = setInterval(() => {
      setCurrentTestimonialSlide(prevIndex =>
        prevIndex === testimonialPairs.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000); 
    
    return () => clearInterval(timer); 
  }, [testimonialPairs.length, testimonialToComment, isAddTestimonialDialogOpen]);

  // Load comments, user testimonials and set anonymous user ID from local storage on mount
  useEffect(() => {
    try {
      const storedComments = localStorage.getItem(TESTIMONIAL_COMMENTS_KEY);
      if (storedComments) setComments(JSON.parse(storedComments));

      const storedUserTestimonials = localStorage.getItem(USER_TESTIMONIALS_KEY);
      if (storedUserTestimonials) setUserTestimonials(JSON.parse(storedUserTestimonials));
      
      let anonId = localStorage.getItem(ANONYMOUS_USER_ID_KEY);
      if (!anonId) {
        anonId = `anon-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem(ANONYMOUS_USER_ID_KEY, anonId);
      }
      setAnonymousUserId(anonId);
    } catch (error) {
      console.error("Failed to load from local storage:", error);
    }
  }, []);

  // Save comments to local storage whenever they change
  useEffect(() => {
    try {
      if (Object.keys(comments).length > 0) {
        localStorage.setItem(TESTIMONIAL_COMMENTS_KEY, JSON.stringify(comments));
      }
    } catch (error) {
      console.error("Failed to save comments:", error);
    }
  }, [comments]);
  
  // Save user testimonials to local storage whenever they change
  useEffect(() => {
    try {
      if (userTestimonials.length > 0) {
        localStorage.setItem(USER_TESTIMONIALS_KEY, JSON.stringify(userTestimonials));
      }
    } catch (error) {
      console.error("Failed to save user testimonials:", error);
    }
  }, [userTestimonials]);

  const handleAddComment = (commentText: string) => {
    if (!anonymousUserId || !testimonialToComment) return;
    const newComment: Comment = { 
        id: crypto.randomUUID(),
        authorId: anonymousUserId,
        text: commentText, 
        timestamp: Date.now() 
    };
    setComments(prev => ({
        ...prev,
        [testimonialToComment]: [...(prev[testimonialToComment] || []), newComment]
    }));
  };

  const handleDeleteComment = (testimonialId: string, commentId: string) => {
    setComments(prev => {
        const testimonialComments = (prev[testimonialId] || []).filter(c => c.id !== commentId);
        return {
            ...prev,
            [testimonialId]: testimonialComments
        };
    });
  };

  const handleAddTestimonial = (testimonialData: Omit<Testimonial, 'id' | 'avatar' | 'dataAiHint'>) => {
      const newTestimonial: Testimonial = {
          ...testimonialData,
          id: `user-testimonial-${Date.now()}`,
          avatar: testimonialData.name.substring(0, 2).toUpperCase(),
          dataAiHint: 'user testimonial person',
      };
      setUserTestimonials(prev => [...prev, newTestimonial]);
  };

  useEffect(() => {
    if (!loading && isAuthenticated && user) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, loading, user, router]);

  useEffect(() => {
    const handleScroll = () => {
      setIsHeaderScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (ref: React.RefObject<HTMLDivElement>) => {
    setIsMobileMenuOpen(false);
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAuthDialog = (view: AuthView) => {
    setIsMobileMenuOpen(false);
    setAuthDialogView(view);
    setShowAuthDialog(true);
  };

  const handleAuthSuccess = () => {
    setShowAuthDialog(false);
    router.push("/dashboard");
  };

  if (loading || (isAuthenticated && user)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 animate-pulse rounded-full bg-primary/20"></div>
            <p className="text-muted-foreground">Loading Your Experience...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex min-h-screen flex-col overflow-x-hidden bg-background">
        <header
          className={cn(
            "w-full sticky top-0 z-50 transition-all duration-300",
            isHeaderScrolled ? "bg-background/80 backdrop-blur-lg shadow-md border-b" : "bg-transparent"
          )}
        >
            <div className="px-4 sm:px-6 lg:px-8 grid grid-cols-3 items-center h-16">
                {/* Left Section: Logo */}
                <div className="flex justify-start">
                  <Link href="/"><Logo /></Link>
                </div>
                
                {/* Center Section: Navigation Links */}
                <nav className="hidden md:flex justify-center items-center gap-2">
                    <Button variant="link" onClick={() => scrollTo(featuresRef)} className="text-foreground/80 hover:text-primary">Features</Button>
                    <Button variant="link" onClick={() => scrollTo(howItWorksRef)} className="text-foreground/80 hover:text-primary">How It Works</Button>
                    <Button variant="link" onClick={() => scrollTo(testimonialsRef)} className="text-foreground/80 hover:text-primary">Testimonials</Button>
                </nav>

                {/* Right Section: Auth Buttons */}
                <div className="hidden md:flex justify-end items-center space-x-2">
                    <Button onClick={() => openAuthDialog("login")} variant="ghost" className="hover:text-primary-foreground hover:bg-white/10">
                    Login
                    </Button>
                    <Button onClick={() => openAuthDialog("signup")} className="bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90">
                    Sign Up
                    </Button>
                </div>
                
                 {/* Mobile Menu */}
                <div className="md:hidden flex justify-end col-start-3">
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu />
                                <span className="sr-only">Open menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[80vw]">
                             <div className="flex flex-col h-full p-6">
                                <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="mb-8"><Logo /></Link>
                                <nav className="flex flex-col gap-4 text-lg">
                                    <Button variant="link" onClick={() => scrollTo(featuresRef)} className="justify-start p-0 h-auto">Features</Button>
                                    <Button variant="link" onClick={() => scrollTo(howItWorksRef)} className="justify-start p-0 h-auto">How It Works</Button>
                                    <Button variant="link" onClick={() => scrollTo(testimonialsRef)} className="justify-start p-0 h-auto">Testimonials</Button>
                                </nav>
                                <div className="mt-auto space-y-3">
                                    <Button onClick={() => openAuthDialog("login")} variant="outline" className="w-full">
                                    Login
                                    </Button>
                                    <Button onClick={() => openAuthDialog("signup")} className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-accent/50 hover:brightness-110 active:scale-[0.97] active:brightness-90">
                                    Sign Up
                                    </Button>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>

        <main className="w-full flex-1">
            <section className="relative w-full overflow-hidden">
                 <div className="absolute inset-0 bg-background">
                    <Image
                        src={placeholderImages.landing.background}
                        alt="Abstract Music Background"
                        fill
                        priority
                        className="object-cover"
                        data-ai-hint="abstract music background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/30 to-black/50" />
                </div>
                <div className="container mx-auto relative flex flex-col items-center justify-center text-center p-4 z-10 pt-20 pb-20 md:pt-32 md:pb-32">
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 text-white tracking-tight drop-shadow-lg animate-in fade-in slide-in-from-top-12 duration-1000 ease-out font-headline">
                        Your Music, Your Vibe.
                    </h1>
                    <p className="text-xl md:text-2xl text-white/80 mb-10 max-w-3xl drop-shadow animate-in fade-in slide-in-from-top-16 duration-1000 ease-out delay-200">
                        Discover, organize, and enjoy your favorite tunes with MeloPlayer. AI-powered recommendations and a vibrant community await.
                    </p>
                    <div className="animate-in fade-in slide-in-from-top-20 duration-1000 ease-out delay-400">
                        <Button
                            size="lg"
                            onClick={() => openAuthDialog("signup")}
                            className="relative overflow-hidden w-full text-lg px-8 py-6 shadow-lg hover:shadow-xl bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:brightness-110 active:scale-[0.97] active:brightness-90"
                        >
                             <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></span>
                             <span className="relative z-10 flex items-center">Get Started Free <ArrowRight className="ml-2 h-5 w-5" /></span>
                        </Button>
                    </div>
                </div>
            </section>

            <section ref={featuresRef} className="py-16 md:py-24 bg-background/80 backdrop-blur-sm">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold font-headline">Everything You Need to Listen</h2>
                        <p className="text-lg text-muted-foreground mt-4">
                            MeloPlayer is packed with features designed for the ultimate music experience, from personal libraries to intelligent discovery.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {features.map((feature) => (
                        <div key={feature.title} className="flex flex-col text-left p-6 bg-card rounded-lg shadow-md transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-xl hover:shadow-primary/20">
                            <div className="flex items-center mb-4">
                                <div className="p-3 rounded-full bg-primary/10 text-primary">
                                    <feature.icon className="h-6 w-6" />
                                </div>
                            </div>
                            <h3 className="text-xl font-semibold font-headline mb-2">{feature.title}</h3>
                            <p className="text-muted-foreground text-sm flex-grow">
                                {feature.description}
                            </p>
                        </div>
                        ))}
                    </div>
                </div>
            </section>
            
            <section ref={howItWorksRef} className="py-16 md:py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold font-headline">How It Works</h2>
                        <p className="text-lg text-muted-foreground mt-4">
                            Your personalized music journey in three simple steps.
                        </p>
                    </div>
                    <div className="relative flex flex-col md:flex-row justify-center items-start md:items-center gap-y-12 md:gap-x-8 lg:gap-x-16">
                        {/* Step 1 */}
                        <div className="relative flex flex-col items-center text-center max-w-xs z-10">
                            <div className="step-circle h-24 w-24 rounded-full border-4 flex items-center justify-center text-3xl font-bold transition-colors duration-500 !bg-primary !border-primary !text-primary-foreground">1</div>
                            <h3 className="mt-4 text-xl font-semibold font-headline">Create Your Account</h3>
                            <p className="text-muted-foreground mt-2">Sign up for free with your email or phone. It's quick, easy, and secure.</p>
                        </div>

                        {/* Line 1 */}
                        <div className="hidden md:block h-0.5 w-24 bg-border relative">
                             <div className="step-line h-full w-full bg-primary origin-left transform scale-x-100"></div>
                        </div>
                        
                        {/* Step 2 */}
                        <div className="relative flex flex-col items-center text-center max-w-xs z-10">
                             <div className="step-circle h-24 w-24 rounded-full border-4 flex items-center justify-center text-3xl font-bold transition-colors duration-500 !bg-primary !border-primary !text-primary-foreground">2</div>
                            <h3 className="mt-4 text-xl font-semibold font-headline">Build & Discover</h3>
                            <p className="text-muted-foreground mt-2">Upload your personal songs, create custom playlists, and explore a public library of music from other users.</p>
                        </div>

                        {/* Line 2 */}
                        <div className="hidden md:block h-0.5 w-24 bg-border relative">
                            <div className="step-line h-full w-full bg-primary origin-left transform scale-x-100"></div>
                        </div>

                         {/* Step 3 */}
                        <div className="relative flex flex-col items-center text-center max-w-xs z-10">
                            <div className="step-circle h-24 w-24 rounded-full border-4 flex items-center justify-center text-3xl font-bold transition-colors duration-500 !bg-primary !border-primary !text-primary-foreground">3</div>
                            <h3 className="mt-4 text-xl font-semibold font-headline">Press Play</h3>
                            <p className="text-muted-foreground mt-2">Use the sleek music player, command the AI DJ for a curated vibe, or browse by artist, album, and mood.</p>
                        </div>
                    </div>
                </div>
            </section>

             <section ref={testimonialsRef} className="py-16 md:py-24 bg-card">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-3xl mx-auto mb-12">
                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            <h2 className="text-3xl md:text-4xl font-bold font-headline">Loved by Listeners & Creators</h2>
                            <Button onClick={() => setIsAddTestimonialDialogOpen(true)} variant="outline" className="shrink-0">
                                <Edit size={16} className="mr-2" />
                                Leave a Review
                            </Button>
                        </div>
                    </div>
                    <div className="relative overflow-hidden w-full max-w-5xl mx-auto">
                        <div
                            className="flex transition-transform duration-500 ease-in-out"
                            style={{ transform: `translateX(-${currentTestimonialSlide * 100}%)` }}
                        >
                            {testimonialPairs.map((pair, slideIndex) => (
                                <div
                                    key={`slide-${slideIndex}`}
                                    className="w-full shrink-0 flex flex-col md:flex-row gap-8 px-4"
                                >
                                  {pair.map(testimonial => (
                                      <div key={testimonial.id} className="w-full md:w-1/2 shrink-0">
                                          <div className="flex flex-col bg-background p-6 rounded-lg shadow-lg h-full">
                                              <div className="flex-grow">
                                                  <div className="w-10 h-10 text-primary/50 mb-4 text-6xl leading-none animate-pulse-icon">“</div>
                                                  <p className="text-foreground">"{testimonial.quote}"</p>
                                                  <div className="flex items-center mt-6">
                                                      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg mr-4">
                                                          {testimonial.avatar}
                                                      </div>
                                                      <div>
                                                          <p className="font-semibold">{testimonial.name}</p>
                                                          <p className="text-muted-foreground text-sm">{testimonial.role}</p>
                                                      </div>
                                                  </div>
                                              </div>
                                              <CommentsList
                                                  comments={comments[testimonial.id] || []}
                                                  currentUserId={anonymousUserId}
                                                  onDelete={(commentId) => handleDeleteComment(testimonial.id, commentId)}
                                                  onAddCommentClick={() => setTestimonialToComment(testimonial.id)}
                                              />
                                          </div>
                                      </div>
                                  ))}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-center gap-2 mt-8">
                        {testimonialPairs.map((_, index) => (
                            <button
                                key={`dot-${index}`}
                                onClick={() => setCurrentTestimonialSlide(index)}
                                className={cn(
                                    "h-2 w-2 rounded-full transition-all duration-300",
                                    currentTestimonialSlide === index ? "w-6 bg-primary" : "bg-muted hover:bg-muted-foreground/50"
                                )}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </section>


            <section className="py-20 md:py-32">
                 <div className="container mx-auto px-4 text-center">
                    <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-foreground tracking-tight drop-shadow-lg font-headline">
                       Ready to Dive In?
                    </h2>
                    <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto drop-shadow">
                        Your next favorite song is just a click away. Join MeloPlayer now and rediscover your music.
                    </p>
                    <div>
                        <Button
                            size="lg"
                            onClick={() => openAuthDialog("signup")}
                            className="relative overflow-hidden w-full sm:w-auto text-lg px-8 py-6 shadow-lg hover:shadow-xl bg-gradient-to-r from-primary to-accent text-primary-foreground transition-all duration-300 ease-in-out hover:brightness-110 active:scale-[0.97] active:brightness-90"
                        >
                             <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></span>
                             <span className="relative z-10 flex items-center">Sign Up for Free <ArrowRight className="ml-2 h-5 w-5" /></span>
                        </Button>
                    </div>
                </div>
            </section>

        </main>
        
        <footer className="w-full relative z-10 border-t">
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <Link href="/"><Logo /></Link>
                     <p className="text-sm text-muted-foreground text-center md:text-right">
                       © {new Date().getFullYear()} MeloPlayer. All Rights Reserved. Developed by Merlin
                    </p>
                </div>
            </div>
        </footer>
      </div>

      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogTitle className="sr-only">
            {authDialogView === 'login' ? 'Login to MeloPlayer' : 'Sign Up for MeloPlayer'}
          </DialogTitle>
          {authDialogView === "login" && (
            <LoginForm
              onSwitchToSignup={() => setAuthDialogView("signup")}
              onSuccess={handleAuthSuccess}
            />
          )}
          {authDialogView === "signup" && (
            <SignupForm
              onSwitchToLogin={() => setAuthDialogView("login")}
              onSuccess={handleAuthSuccess}
            />
          )}
        </DialogContent>
      </Dialog>
      <CommentDialog 
        isOpen={!!testimonialToComment}
        onOpenChange={(isOpen) => !isOpen && setTestimonialToComment(null)}
        onCommentSubmit={handleAddComment}
      />
      <AddTestimonialDialog
        isOpen={isAddTestimonialDialogOpen}
        onOpenChange={setIsAddTestimonialDialogOpen}
        onTestimonialSubmit={handleAddTestimonial}
      />
    </>
  );
}

export default function HomePage() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <LandingPageContent />
      </PlayerProvider>
    </AuthProvider>
  );
}
