
import type { Song } from '@/types';
import { USER_UPLOADED_SONGS_KEY } from '@/lib/constants';
import { getCachedUserUploadedSongs, getCachedSongsForLibrary, invalidateSongCache } from './cached-songs';


export const predefinedSongs: Song[] = [
  // 1980s Malayalam
  { id: 'mal-86-puzhayorazhakulla', title: 'Puzhayorazhakulla Pennu', artist: 'K. J. Yesudas', album: 'Ente Nandinikuttykku', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'malayalam classic', duration: 270, language: 'Malayalam', mood: 'Romantic', era: '1980s', releaseYear: 1986 },
  { id: 'mal-86-aaro', title: 'Aaro Viral Neetti', artist: 'K. J. Yesudas, S. Janaki', album: 'Pranamam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'malayalam duet', duration: 265, language: 'Malayalam', mood: 'Melody', era: '1980s', releaseYear: 1986 },
  { id: 'mal-87-onnam', title: 'Onnam Raagam Paadi', artist: 'K. J. Yesudas, S. Janaki', album: 'Thoovanathumbikal', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'padmarajan classic', duration: 280, language: 'Malayalam', mood: 'Romantic', era: '1980s', releaseYear: 1987 },
  { id: 'mal-88-vaanambadi', title: 'Vaanambadi Etho', artist: 'K. S. Chithra', album: 'Desadanakkili Karayarilla', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'emotional melody', duration: 260, language: 'Malayalam', mood: 'Melancholic', era: '1980s', releaseYear: 1988 },
  { id: 'mal-89-devadoothar', title: 'Devadoothar Paadi', artist: 'K. J. Yesudas', album: 'Kathodu Kathoram', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'mammotty classic', duration: 275, language: 'Malayalam', mood: 'Soothing', era: '1980s', releaseYear: 1989 },
  { id: 'mal-82-chembarathi', title: 'Chembarathi Poovil', artist: 'K. J. Yesudas', album: 'Dheera', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic hit', duration: 255, language: 'Malayalam', mood: 'Romantic', era: '1980s', releaseYear: 1982 },
  { id: 'mal-81-ponveene', title: 'Ponveene', artist: 'K. J. Yesudas', album: 'Thalavattam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'mohanlal hit', duration: 280, language: 'Malayalam', mood: 'Melody', era: '1980s', releaseYear: 1981 },
  { id: 'mal-84-oru-madhurakinavin', title: 'Oru Madhurakinavin', artist: 'K. J. Yesudas', album: 'Kanamarayathu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'classic feel', duration: 268, language: 'Malayalam', mood: 'Soothing', era: '1980s', releaseYear: 1984 },
  { id: 'mal-85-poomaname', title: 'Poomaname', artist: 'K. J. Yesudas', album: 'Nirakkoottu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'evergreen hit', duration: 272, language: 'Malayalam', mood: 'Melancholic', era: '1980s', releaseYear: 1985 },
  { id: 'mal-88-kunnithen', title: 'Kunnithen Kootil', artist: 'M. G. Sreekumar, K. S. Chithra', album: 'Oru Muthassi Katha', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'lively duet', duration: 258, language: 'Malayalam', mood: 'Playful', era: '1980s', releaseYear: 1988 },

  // 1980s Tamil
  { id: 'tam-80-annakili', title: 'Annakkili Unnai', artist: 'Ilaiyaraaja', album: 'Annakili', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'folk romantic', duration: 280, language: 'Tamil', mood: 'Folk', era: '1980s', releaseYear: 1980 },
  { id: 'tam-82-naanaga', title: 'Naanaga Naanillai', artist: 'S. Janaki, S. P. Balasubrahmanyam', album: 'Sakalakala Vallavan', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'playful romantic', duration: 258, language: 'Tamil', mood: 'Playful', era: '1980s', releaseYear: 1982 },
  { id: 'tam-85-ilamai', title: 'Ilamai Idho Idho', artist: 'S. P. Balasubrahmanyam', album: 'Panneer Pushpangal', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'youthful nostalgic', duration: 275, language: 'Tamil', mood: 'Nostalgic', era: '1980s', releaseYear: 1985 },
  { id: 'tam-81-poongatru', title: 'Poongatru Puthithaanathu', artist: 'K. J. Yesudas', album: 'Nizhalgal', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'melancholic lyrical', duration: 265, language: 'Tamil', mood: 'Melancholic', era: '1980s', releaseYear: 1981 },
  { id: 'tam-87-paadava', title: 'Paadava Un Paadalai', artist: 'S. Janaki', album: 'Punnagai Mannan', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'soothing romantic', duration: 270, language: 'Tamil', mood: 'Soothing', era: '1980s', releaseYear: 1987 },
  { id: 'tam-87-aval', title: 'Aval Varuvala', artist: 'Mano', album: 'Payanangal Mudivathillai', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'gentle romantic', duration: 268, language: 'Tamil', mood: 'Romantic', era: '1980s', releaseYear: 1987 },
  { id: 'tam-88-sangeetha', title: 'Sangeetha Megam Karuvarai', artist: 'S. Janaki, Ilaiyaraaja', album: 'Kanne Kalaimaane', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'soft lyrical', duration: 272, language: 'Tamil', mood: 'Lyrical', era: '1980s', releaseYear: 1988 },
  
  // 1980s Hindi
  { id: 'hin-80-sheesha', title: 'Sheesha Ho Ya Dil Ho', artist: 'Lata Mangeshkar', album: 'Aasha', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'lata mangeshkar', duration: 280, language: 'Hindi', mood: 'Romantic', era: '1980s', releaseYear: 1980 },
  { id: 'hin-80-aap-jaisa', title: 'Aap Jaisa Koi', artist: 'Nazia Hassan', album: 'Qurbani', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'nazia hassan', duration: 245, language: 'Hindi', mood: 'Disco', era: '1980s', releaseYear: 1980 },
  { id: 'hin-82-tum-itna', title: 'Tum Itna Jo Muskura Rahe Ho', artist: 'Jagjit Singh', album: 'Arth', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'jagjit singh', duration: 320, language: 'Hindi', mood: 'Melancholic', era: '1980s', releaseYear: 1982 },
  { id: 'hin-82-disco-dancer', title: 'I Am a Disco Dancer', artist: 'Vijay Benedict', album: 'Disco Dancer', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'mithun chakraborty', duration: 455, language: 'Hindi', mood: 'Upbeat', era: '1980s', releaseYear: 1982 },
  { id: 'hin-80-om-shanti', title: 'Om Shanti Om', artist: 'Kishore Kumar', album: 'Karz', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'rishi kapoor', duration: 530, language: 'Hindi', mood: 'Disco', era: '1980s', releaseYear: 1980 },
  { id: 'hin-88-papa', title: 'Papa Kehte Hain', artist: 'Udit Narayan', album: 'Qayamat Se Qayamat Tak', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'aamir khan', duration: 355, language: 'Hindi', mood: 'Reflective', era: '1980s', releaseYear: 1988 },
  { id: 'hin-88-ek-do-teen', title: 'Ek Do Teen', artist: 'Alka Yagnik', album: 'Tezaab', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'madhuri dixit', duration: 375, language: 'Hindi', mood: 'Energetic', era: '1980s', releaseYear: 1988 },
  
  // 1980s English
  { id: 'eng-83-red-wine', title: 'Red Red Wine', artist: 'UB40', album: 'Labour of Love', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'reggae mellow', duration: 183, language: 'English', mood: 'Reggae', era: '1980s', releaseYear: 1983 },
  { id: 'eng-89-another-day', title: 'Another Day in Paradise', artist: 'Phil Collins', album: '…But Seriously', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'thoughtful heartfelt', duration: 322, language: 'English', mood: 'Thoughtful', era: '1980s', releaseYear: 1989 },
  { id: 'eng-84-karma', title: 'Karma Chameleon', artist: 'Culture Club', album: 'Colour by Numbers', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'upbeat pop', duration: 242, language: 'English', mood: 'Upbeat', era: '1980s', releaseYear: 1984 },
  { id: 'eng-87-never-gonna', title: 'Never Gonna Give You Up', artist: 'Rick Astley', album: 'Whenever You Need Somebody', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'dance pop', duration: 213, language: 'English', mood: 'Cheerful', era: '1980s', releaseYear: 1987 },
  { id: 'eng-87-englishman', title: 'Englishman in New York', artist: 'Sting', album: '…Nothing Like the Sun', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'sophisticated jazzy', duration: 267, language: 'English', mood: 'Jazzy', era: '1980s', releaseYear: 1987 },
  { id: 'eng-87-need-you', title: 'Need You Tonight', artist: 'INXS', album: 'Kick', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'funk rock', duration: 189, language: 'English', mood: 'Funk-rock', era: '1980s', releaseYear: 1987 },
  { id: 'eng-86-take-my-breath', title: 'Take My Breath Away', artist: 'Berlin', album: 'Top Gun', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic dreamy', duration: 251, language: 'English', mood: 'Romantic', era: '1980s', releaseYear: 1986 },

  // 1980s Telugu
  { id: 'tel-81-opriya', title: 'O Priya', artist: 'S. P. Balasubrahmanyam', album: 'Gang Leader', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic soulful', duration: 250, language: 'Telugu', mood: 'Romantic', era: '1980s', releaseYear: 1981 },
  { id: 'tel-82-chiluka', title: 'Chiluka Kshemama', artist: 'S. Janaki', album: 'Subhalekha', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'lighthearted serene', duration: 240, language: 'Telugu', mood: 'Light-hearted', era: '1980s', releaseYear: 1982 },
  { id: 'tel-85-okaradha', title: 'Oka Radha Iddaru Krishnulu', artist: 'S. P. Balasubrahmanyam, S. Janaki', album: 'Oka Radha Iddaru Krishnulu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'playful upbeat', duration: 260, language: 'Telugu', mood: 'Playful', era: '1980s', releaseYear: 1985 },
  { id: 'tel-83-jigijigi', title: 'Jigi Jigi Ja', artist: 'S. P. Balasubrahmanyam, Chitra', album: 'Varasudu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic melodious', duration: 270, language: 'Telugu', mood: 'Romantic', era: '1980s', releaseYear: 1983 },
  { id: 'tel-86-premalokam', title: 'Prema Lokam', artist: 'S. P. Balasubrahmanyam, Chitra', album: 'Prema Lokam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'classic romantic', duration: 280, language: 'Telugu', mood: 'Romantic', era: '1980s', releaseYear: 1986 },
  { id: 'tel-89-vaanavaana', title: 'Vaana Vaana', artist: 'S. P. Balasubrahmanyam, Vijayashanti', album: 'Gang Leader', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'upbeat feelgood', duration: 290, language: 'Telugu', mood: 'Upbeat', era: '1980s', releaseYear: 1989 },
  { id: 'tel-88-pongiporale', title: 'Pongi Porale', artist: 'S. P. Balasubrahmanyam, S. Janaki', album: 'Nireekshana', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'energetic romantic', duration: 300, language: 'Telugu', mood: 'Energetic', era: '1980s', releaseYear: 1988 },

  // 1980s Kannada
  { id: 'kan-80-baare', title: 'Baare Baare Chandada Cheluvina Taare', artist: 'S. P. Balasubrahmanyam', album: 'Bayalu Daari', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada romantic', duration: 270, language: 'Kannada', mood: 'Soothing', era: '1980s', releaseYear: 1980 },
  { id: 'kan-82-anuraaga', title: 'Anuraaga Sangama', artist: 'S. P. Balasubrahmanyam, S. Janaki', album: 'Auto Raja', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada uplifting', duration: 265, language: 'Kannada', mood: 'Uplifting', era: '1980s', releaseYear: 1982 },
  { id: 'kan-83-raama', title: 'Raama Dhanya Doniyalli', artist: 'S. P. Balasubrahmanyam, S. Janaki', album: 'Rama Lakshmana', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada playful', duration: 255, language: 'Kannada', mood: 'Playful', era: '1980s', releaseYear: 1983 },
  { id: 'kan-85-aaha', title: 'Aaha Enendu Ee Naguva', artist: 'S. Janaki', album: 'Besuge', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada sentimental', duration: 260, language: 'Kannada', mood: 'Sentimental', era: '1980s', releaseYear: 1985 },
  { id: 'kan-87-yaava', title: 'Yaava Janmada Maitri', artist: 'S. P. Balasubrahmanyam', album: 'Nanna Devaru', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada melancholic', duration: 280, language: 'Kannada', mood: 'Melancholic', era: '1980s', releaseYear: 1987 },
  { id: 'kan-88-olume', title: 'Olume Uttara', artist: 'S. P. Balasubrahmanyam, Chitra', album: 'Anuraga Aralithu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada energetic', duration: 275, language: 'Kannada', mood: 'Energetic', era: '1980s', releaseYear: 1988 },
  { id: 'kan-89-kanasalu', title: 'Kanasalu Neene Manasalu Neene', artist: 'S. Janaki, S. P. Balasubrahmanyam', album: 'Chinna', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada dreamy', duration: 270, language: 'Kannada', mood: 'Dreamy', era: '1980s', releaseYear: 1989 },

  // 1990s
  { id: 'tam-94-ennavale', title: 'Ennavale Adi Ennavale', artist: 'Unni Krishnan, S. P. Balasubrahmanyam', album: 'Kadhalan', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'prabhu deva', duration: 310, language: 'Tamil', mood: 'Romantic', era: '1990s', releaseYear: 1994 },
  { id: 'hin-95-tujhe', title: 'Tujhe Dekha Toh Yeh Jaana Sanam', artist: 'Lata Mangeshkar, Kumar Sanu', album: 'Dilwale Dulhania Le Jayenge', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'srk kajol', duration: 302, language: 'Hindi', mood: 'Romantic', era: '1990s', releaseYear: 1995 },
  { id: 'eng-91-smells', title: 'Smells Like Teen Spirit', artist: 'Nirvana', album: 'Nevermind', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kurt cobain', duration: 301, language: 'English', mood: 'Hype', era: '1990s', releaseYear: 1991 },

  // 2000s
  { id: 'tam-00-pachai', title: 'Pachai Nirame', artist: 'Hariharan, A.R. Rahman', album: 'Alaipayuthey', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'alaipayuthey madhavan', duration: 367, language: 'Tamil', mood: 'Peaceful', era: '2000s', releaseYear: 2000 },
  { id: 'tam-02-enna', title: 'Enna Solla Pogirai', artist: 'Shankar Mahadevan, A.R. Rahman', album: 'Kandukondain Kandukondain', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kandukondain movie', duration: 360, language: 'Tamil', mood: 'Uplifting', era: '2000s', releaseYear: 2002 },
  { id: 'tam-08-nenjukkul', title: 'Nenjukkul Peidhidum', artist: 'Hariharan, Harris Jayaraj', album: 'Vaaranam Aayiram', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'surya gautham menon', duration: 370, language: 'Tamil', mood: 'Emotional', era: '2000s', releaseYear: 2008 },
  { id: 'tam-01-vaseegara', title: 'Vaseegara', artist: 'Bombay Jayashri, Harris Jayaraj', album: 'Minnale', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'minnale madhavan', duration: 298, language: 'Tamil', mood: 'Soulful', era: '2000s', releaseYear: 2001 },
  { id: 'tam-05-suttum', title: 'Suttum Vizhi', artist: 'Karthik, Harris Jayaraj', album: 'Ghajini', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'surya asin', duration: 310, language: 'Tamil', mood: 'Reflective', era: '2000s', releaseYear: 2005 },
  { id: 'tam-06-munbevaa', title: 'Munbe Vaa', artist: 'Shreya Ghoshal, Naresh Iyer, A.R. Rahman', album: 'Sillunu Oru Kaadhal', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'surya jyothika', duration: 356, language: 'Tamil', mood: 'Romantic', era: '2000s', releaseYear: 2006 },
  { id: 'tam-10-omana-penne', title: 'Omana Penne', artist: 'Benny Dayal, Kalyani Menon, A.R. Rahman', album: 'Vinnaithaandi Varuvaayaa', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'simbu trisha', duration: 335, language: 'Tamil', mood: 'Romantic', era: '2000s', releaseYear: 2010 },
  { id: 'tam-10-hosanna', title: 'Hosanna', artist: 'Vijay Prakash, Suzanne D\'Mello, A.R. Rahman', album: 'Vinnaithaandi Varuvaayaa', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'gautham menon', duration: 330, language: 'Tamil', mood: 'Hopeful', era: '2000s', releaseYear: 2010 },
  { id: 'tam-10-adada', title: 'Adada Mazhaida', artist: 'Rahul Nambiar, Yuvan Shankar Raja', album: 'Paiya', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'karthi tamannaah', duration: 310, language: 'Tamil', mood: 'Energetic', era: '2000s', releaseYear: 2010 },
  
  { id: 'hin-00-humko', title: 'Humko Humise Chura Lo', artist: 'Lata Mangeshkar, Udit Narayan', album: 'Mohabbatein', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'mohabbatein movie', duration: 476, language: 'Hindi', mood: 'Romantic', era: '2000s', releaseYear: 2000 },
  { id: 'hin-01-jaane', title: 'Jaane Kyon', artist: 'Udit Narayan, Alka Yagnik', album: 'Dil Chahta Hai', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'dil chahta hai', duration: 299, language: 'Hindi', mood: 'Chill', era: '2000s', releaseYear: 2001 },
  
  { id: 'eng-00-yellow', title: 'Yellow', artist: 'Coldplay', album: 'Parachutes', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'coldplay atmospheric', duration: 266, language: 'English', mood: 'Chill', era: '2000s', releaseYear: 2000 },
  { id: 'eng-00-slimshady', title: 'The Real Slim Shady', artist: 'Eminem', album: 'The Marshall Mathers LP', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'eminem hiphop', duration: 284, language: 'English', mood: 'Hype', era: '2000s', releaseYear: 2000 },
  { id: 'eng-00-stan', title: 'Stan', artist: 'Eminem, Dido', album: 'The Marshall Mathers LP', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'eminem dido', duration: 404, language: 'English', mood: 'Melancholic', era: '2000s', releaseYear: 2000 },
  { id: 'eng-01-fallin', title: 'Fallin\'', artist: 'Alicia Keys', album: 'Songs in A Minor', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'alicia keys', duration: 210, language: 'English', mood: 'Soulful', era: '2000s', releaseYear: 2001 },
  { id: 'eng-01-intheend', title: 'In the End', artist: 'Linkin Park', album: 'Hybrid Theory', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'linkin park rock', duration: 216, language: 'English', mood: 'Hype', era: '2000s', releaseYear: 2001 },
  { id: 'eng-02-complicated', title: 'Complicated', artist: 'Avril Lavigne', album: 'Let Go', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'avril lavigne', duration: 243, language: 'English', mood: 'Pop', era: '2000s', releaseYear: 2002 },
  { id: 'eng-03-crazyinlove', title: 'Crazy in Love', artist: 'Beyoncé, Jay-Z', album: 'Dangerously in Love', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'beyonce jay-z', duration: 236, language: 'English', mood: 'Party', era: '2000s', releaseYear: 2003 },
  { id: 'eng-03-mrbrightside', title: 'Mr. Brightside', artist: 'The Killers', album: 'Hot Fuss', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'the killers', duration: 222, language: 'English', mood: 'Hype', era: '2000s', releaseYear: 2003 },
  { id: 'eng-04-yeah', title: 'Yeah!', artist: 'Usher, Lil Jon, Ludacris', album: 'Confessions', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'usher crunk', duration: 250, language: 'English', mood: 'Party', era: '2000s', releaseYear: 2004 },
  { id: 'eng-03-toxic', title: 'Toxic', artist: 'Britney Spears', album: 'In the Zone', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'britney spears', duration: 198, language: 'English', mood: 'Pop', era: '2000s', releaseYear: 2003 },
  { id: 'eng-05-fixyou', title: 'Fix You', artist: 'Coldplay', album: 'X&Y', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'coldplay rock', duration: 295, language: 'English', mood: 'Melancholic', era: '2000s', releaseYear: 2005 },
  { id: 'eng-05-webelong', title: 'We Belong Together', artist: 'Mariah Carey', album: 'The Emancipation of Mimi', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'mariah carey', duration: 201, language: 'English', mood: 'Romantic', era: '2000s', releaseYear: 2005 },
  { id: 'eng-07-umbrella', title: 'Umbrella', artist: 'Rihanna, Jay-Z', album: 'Good Girl Gone Bad', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'rihanna pop', duration: 255, language: 'English', mood: 'Pop', era: '2000s', releaseYear: 2007 },
  { id: 'eng-09-igottafeeling', title: 'I Gotta Feeling', artist: 'The Black Eyed Peas', album: 'The E.N.D.', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'black eyed peas', duration: 289, language: 'English', mood: 'Party', era: '2000s', releaseYear: 2009 },

  { id: 'tel-02-andamaina', title: 'Andamaina Bhamalu', artist: 'Devi Sri Prasad', album: 'Manmadhudu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'telugu romantic', duration: 295, language: 'Telugu', mood: 'Romantic', era: '2000s', releaseYear: 2002 },
  { id: 'tel-04-aaante', title: 'Aa Ante Amalapuram', artist: 'Malathi, Devi Sri Prasad', album: 'Arya', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'telugu party', duration: 290, language: 'Telugu', mood: 'Party', era: '2000s', releaseYear: 2004 },
  { id: 'tel-09-ringa', title: 'Ringa Ringa', artist: 'Devi Sri Prasad', album: 'Arya 2', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'allu arjun', duration: 305, language: 'Telugu', mood: 'Party', era: '2000s', releaseYear: 2009 },
  { id: 'tel-09-pilla-ra', title: 'Pilla Ra', artist: 'Devi Sri Prasad', album: 'Arya 2', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'fun track', duration: 300, language: 'Telugu', mood: 'Fun', era: '2000s', releaseYear: 2009 },
  
  { id: 'mal-02-innu-ethra', title: 'Innu Ethra Pranayam', artist: 'K.J. Yesudas, K.S. Chithra', album: 'Meesha Madhavan', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'malayalam romantic', duration: 290, language: 'Malayalam', mood: 'Romantic', era: '2000s', releaseYear: 2002 },
  
  // 2010s
  { id: 'tam-11-kolaveri', title: 'Why This Kolaveri Di', artist: 'Anirudh Ravichander, Dhanush', album: '3', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'viral song', duration: 258, language: 'Tamil', mood: 'Party', era: '2010s', releaseYear: 2011 },
  { id: 'tam-12-google', title: 'Google Google', artist: 'Harris Jayaraj, Vijay', album: 'Thuppakki', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'vijay hit', duration: 360, language: 'Tamil', mood: 'Party', era: '2010s', releaseYear: 2012 },
  { id: 'tam-15-aaluma', title: 'Aaluma Doluma', artist: 'Anirudh Ravichander', album: 'Vedalam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'ajith kumar', duration: 259, language: 'Tamil', mood: 'Party', era: '2010s', releaseYear: 2015 },
  { id: 'tam-18-rowdy', title: 'Rowdy Baby', artist: 'Dhanush, Dhee', album: 'Maari 2', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'dhanush sai pallavi', duration: 241, language: 'Tamil', mood: 'Party', era: '2010s', releaseYear: 2018 },
  
  { id: 'hin-13-badtameez', title: 'Badtameez Dil', artist: 'Benny Dayal, Pritam', album: 'Yeh Jawaani Hai Deewani', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'ranbir kapoor', duration: 252, language: 'Hindi', mood: 'Party', era: '2010s', releaseYear: 2013 },
  { id: 'hin-13-tumhiho', title: 'Tum Hi Ho', artist: 'Arijit Singh, Mithoon', album: 'Aashiqui 2', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic hit', duration: 262, language: 'Hindi', mood: 'Romantic', era: '2010s', releaseYear: 2013 },
  { id: 'hin-19-apnatime', title: 'Apna Time Aayega', artist: 'Ranveer Singh', album: 'Gully Boy', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'gully boy rap', duration: 140, language: 'Hindi', mood: 'Hype', era: '2010s', releaseYear: 2019 },
  
  { id: 'mal-15-malare', title: 'Malare', artist: 'Vijay Yesudas, Rajesh Murugesan', album: 'Premam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'nivin pauly', duration: 304, language: 'Malayalam', mood: 'Melody', era: '2010s', releaseYear: 2015 },
  { id: 'mal-17-jimikki', title: 'Jimikki Kammal', artist: 'Vineeth Sreenivasan, Shaan Rahman', album: 'Velipadinte Pusthakam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'viral dance', duration: 191, language: 'Malayalam', mood: 'Party', era: '2010s', releaseYear: 2017 },
  
  { id: 'kan-16-belageddu', title: 'Belageddu', artist: 'Vijay Prakash, Anuradha Bhat', album: 'Kirik Party', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'rakshit shetty', duration: 213, language: 'Kannada', mood: 'Romantic', era: '2010s', releaseYear: 2016 },
  { id: 'kan-17-bombe', title: 'Bombe Helutaithe', artist: 'Vijay Prakash, B. Ajaneesh Loknath', album: 'Raajakumara', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'puneeth rajkumar', duration: 287, language: 'Kannada', mood: 'Emotional', era: '2010s', releaseYear: 2017 },
  
  // 2020s
  { id: 'tam-20-vaathi', title: 'Vaathi Coming', artist: 'Anirudh Ravichander', album: 'Master', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'master vijay', duration: 238, language: 'Tamil', mood: 'Party', era: '2020s', releaseYear: 2020 },
  { id: 'tam-21-enjoy', title: 'Enjoy Enjaami', artist: 'Dhee, Arivu, Santhosh Narayanan', album: 'Single', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'dhee arivu', duration: 243, language: 'Tamil', mood: 'Conscious', era: '2020s', releaseYear: 2021 },
  { id: 'tam-22-arabic', title: 'Arabic Kuthu', artist: 'Anirudh Ravichander, Jonita Gandhi', album: 'Beast', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'vijay pooja', duration: 285, language: 'Tamil', mood: 'Energetic', era: '2020s', releaseYear: 2022 },
  { id: 'tam-23-naaready', title: 'Naa Ready', artist: 'Anirudh Ravichander, Vijay', album: 'Leo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'leo vijay', duration: 241, language: 'Tamil', mood: 'Hype', era: '2020s', releaseYear: 2023 },
  { id: 'tam-23-kaavaalaa', title: 'Kaavaalaa', artist: 'Anirudh Ravichander, Shilpa Rao', album: 'Jailer', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'jailer rajinikanth', duration: 191, language: 'Tamil', mood: 'Party', era: '2020s', releaseYear: 2023 },
  { id: 'tam-24-sai-intro', title: 'Sai Pallavi\'s Intro', artist: 'G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'instrumental theme', duration: 90, language: 'Tamil', mood: 'Theme', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-hey-minnale', title: 'Hey Minnale', artist: 'Haricharan, Shweta Mohan, G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 240, language: 'Tamil', mood: 'Romantic', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-vennilavu', title: 'Vennilavu Saaral', artist: 'Kapil Kapilan, Rakshita Suresh, G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 230, language: 'Tamil', mood: 'Melody', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-por-veeran', title: 'Por Veeran (Azadi)', artist: 'Arivu, G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 210, language: 'Tamil', mood: 'Hype', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-uyirey', title: 'Uyirey', artist: 'Nakul Abhyankar, Ramya Bhat Abhyankar, G.V. Prakash Kumar', album: 'Amaran', url: 'https://wwws.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 225, language: 'Tamil', mood: 'Emotional', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-vaane', title: 'Vaane Vaane', artist: 'G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 215, language: 'Tamil', mood: 'Soothing', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-amara', title: 'Amara', artist: 'Arivu, G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 190, language: 'Tamil', mood: 'Hype', era: '2020s', releaseYear: 2024 },
  { id: 'tam-24-kanave', title: 'Kanave', artist: 'G.V. Prakash Kumar', album: 'Amaran', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'amaran movie', duration: 205, language: 'Tamil', mood: 'Dreamy', era: '2020s', releaseYear: 2024 },
  
  { id: 'hin-20-shayad', title: 'Shayad', artist: 'Arijit Singh', album: 'Love Aaj Kal', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'love aaj kal', duration: 249, language: 'Hindi', mood: 'Romantic', era: '2020s', releaseYear: 2020 },
  { id: 'hin-22-kesariya', title: 'Kesariya', artist: 'Arijit Singh, Pritam', album: 'Brahmastra', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'ranbir alia', duration: 244, language: 'Hindi', mood: 'Romantic', era: '2020s', releaseYear: 2022 },
  { id: 'hin-23-chaleya', title: 'Chaleya', artist: 'Arijit Singh, Shilpa Rao, Anirudh Ravichander', album: 'Jawan', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'jawan srk', duration: 200, language: 'Hindi', mood: 'Romantic', era: '2020s', releaseYear: 2023 },
  { id: 'hin-23-jhoome', title: 'Jhoome Jo Pathaan', artist: 'Arijit Singh, Sukriti Kakar, Vishal-Shekhar', album: 'Pathaan', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'pathaan srk', duration: 208, language: 'Hindi', mood: 'Party', era: '2020s', releaseYear: 2023 },
  
  { id: 'eng-19-blindinglights', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'the weeknd', duration: 200, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2019 },
  { id: 'eng-21-good4u', title: 'good 4 u', artist: 'Olivia Rodrigo', album: 'SOUR', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'olivia rodrigo', duration: 178, language: 'English', mood: 'Hype', era: '2020s', releaseYear: 2021 },
  { id: 'eng-22-asitwas', title: 'As It Was', artist: 'Harry Styles', album: 'Harry\'s House', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'harry styles', duration: 167, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2022 },
  { id: 'eng-23-flowers', title: 'Flowers', artist: 'Miley Cyrus', album: 'Endless Summer Vacation', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'miley cyrus', duration: 200, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2023 },
  
  { id: 'tel-20-buttabomma', title: 'ButtaBomma', artist: 'Armaan Malik, Thaman S', album: 'Ala Vaikunthapurramuloo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'allu arjun', duration: 233, language: 'Telugu', mood: 'Upbeat', era: '2020s', releaseYear: 2020 },
  { id: 'tel-22-kalaavathi', title: 'Kalaavathi', artist: 'Sid Sriram, Thaman S', album: 'Sarkaru Vaari Paata', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'mahesh babu', duration: 288, language: 'Telugu', mood: 'Romantic', era: '2020s', releaseYear: 2022 },
  { id: 'tel-24-chuttamalle', title: 'Chuttamalle', artist: 'Anirudh Ravichander, Shilpa Rao', album: 'Devara', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'devara movie', duration: 250, language: 'Telugu', mood: 'Party', era: '2020s', releaseYear: 2024 },
  
  { id: 'pun-22-pasoori', title: 'Pasoori', artist: 'Ali Sethi, Shae Gill', album: 'Coke Studio 14', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'coke studio', duration: 224, language: 'Punjabi', mood: 'Soulful', era: '2020s', releaseYear: 2022 },
  
  { id: 'kan-23-sapta', title: 'Sapta Sagaradaache Ello', artist: 'Charan Raj', album: 'Sapta Sagaradaache Ello', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'rakshit shetty', duration: 215, language: 'Kannada', mood: 'Melancholic', era: '2020s', releaseYear: 2023 },
  
  { id: 'mal-24-premalola', title: 'Premalola', artist: 'Vishnu Vijay, Suhail Koya', album: 'Premalu', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'premalu movie', duration: 188, language: 'Malayalam', mood: 'Upbeat', era: '2020s', releaseYear: 2024 },
  
  // 2025 Songs
  // Tamil
  { id: 'tam-25-song-a', title: 'Song A', artist: 'Santhosh Narayanan', album: 'Think Indie', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'indie pop', duration: 210, language: 'Tamil', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'tam-25-sithira', title: 'Sithira Puthiri', artist: 'Sai Abhyankar', album: 'Retro', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'nostalgic retro', duration: 220, language: 'Tamil', mood: 'Nostalgic', era: '2020s', releaseYear: 2025 },
  { id: 'tam-25-kannadi', title: 'Kannadi Poove', artist: 'G. V. Prakash Kumar', album: 'Retro', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic retro', duration: 230, language: 'Tamil', mood: 'Romantic', era: '2020s', releaseYear: 2025 },
  { id: 'tam-25-og', title: 'Og Sambavam', artist: 'G. V. Prakash Kumar', album: 'Good Bad Ugly', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'quirky experimental', duration: 240, language: 'Tamil', mood: 'Quirky', era: '2020s', releaseYear: 2025 },
  { id: 'tam-25-ennavilai', title: 'Enna Vilai Azhage', artist: 'A. R. Rahman', album: 'Kadhalar Dhinam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'melodic expressive', duration: 250, language: 'Tamil', mood: 'Melody', era: '2020s', releaseYear: 2025 },
  { id: 'tam-25-kuthu', title: 'Kuthu Beat X', artist: 'Various', album: 'Kuthu Collection', url: 'https://wwws.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'energetic dance', duration: 260, language: 'Tamil', mood: 'Energetic', era: '2020s', releaseYear: 2025 },
  { id: 'tam-25-love-sad', title: 'Love / Sad Mix 2025', artist: 'Multiple', album: 'Love & Sad Collection', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'emotional mix', duration: 270, language: 'Tamil', mood: 'Emotional', era: '2020s', releaseYear: 2025 },
  // Hindi
  { id: 'hin-25-uyi-amma', title: 'Uyi Amma', artist: 'Amit Trivedi, Namashi C', album: 'Azaad', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'soulful cinematic', duration: 250, language: 'Hindi', mood: 'Soulful', era: '2020s', releaseYear: 2025 },
  { id: 'hin-25-afsos', title: 'Afsos', artist: 'Anuv Jain', album: 'Hindi Pop Chart', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'melancholic pop', duration: 230, language: 'Hindi', mood: 'Melancholic', era: '2020s', releaseYear: 2025 },
  { id: 'hin-25-ishq-mein', title: 'Ishq Mein', artist: 'Sachin–Jigar', album: 'Nadaaniyan OST', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic peppy', duration: 220, language: 'Hindi', mood: 'Romantic', era: '2020s', releaseYear: 2025 },
  { id: 'hin-25-maniac', title: 'MANIAC', artist: 'Sachin–Jigar', album: 'Glory (bonus track)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'dance pop', duration: 210, language: 'Hindi', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'hin-25-sajna', title: 'Sajna', artist: 'Darshan Raval', album: 'Official Hindi Pop', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'melodic heartfelt', duration: 240, language: 'Hindi', mood: 'Melody', era: '2020s', releaseYear: 2025 },
  { id: 'hin-25-stay-king', title: 'Stay King', artist: 'Yo Yo Honey Singh', album: 'Pop Singles', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'party energetic', duration: 200, language: 'Hindi', mood: 'Party', era: '2020s', releaseYear: 2025 },
  { id: 'hin-25-jaane-tu', title: 'Jaane Tu', artist: 'A.R. Rahman', album: 'Chhaava', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'multilingual pop', duration: 260, language: 'Hindi', mood: 'Pop', era: '2020s', releaseYear: 2025 },
  // Telugu
  { id: 'tel-25-hey-naa', title: 'Hey Naa Chandamama Nuvve', artist: 'Anudeep, Arjun Vijay', album: 'Mango Music Hits', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'telugu romantic', duration: 240, language: 'Telugu', mood: 'Romantic', era: '2020s', releaseYear: 2025 },
  { id: 'tel-25-karide', title: 'Karide Rajanna Theme', artist: 'J. V.', album: 'Jagamerigina Satyam', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'cinematic reflective', duration: 180, language: 'Telugu', mood: 'Reflective', era: '2020s', releaseYear: 2025 },
  { id: 'tel-25-nidhurettapone', title: 'Nidhurettapone', artist: 'Arjun Vijay', album: 'Single', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'upbeat energetic', duration: 220, language: 'Telugu', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'tel-25-my-love', title: 'My Love Album', artist: 'Kishor Tejaa, Satwika J', album: 'Ram Reddy Pannala', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'telugu love', duration: 210, language: 'Telugu', mood: 'Romantic', era: '2020s', releaseYear: 2025 },
  { id: 'tel-25-viral', title: 'Recent Viral 2025', artist: 'Various', album: 'Trending Playlist', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'party electronic', duration: 200, language: 'Telugu', mood: 'Party', era: '2020s', releaseYear: 2025 },
  { id: 'tel-25-fresh', title: 'Fresh Melodies', artist: 'Various', album: 'Mango Music Collection', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'telugu melody', duration: 230, language: 'Telugu', mood: 'Melody', era: '2020s', releaseYear: 2025 },
  { id: 'tel-25-ballad', title: 'Emotional Ballad', artist: 'Multiple', album: 'Top Hits Playlist', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'heartwarming emotional', duration: 250, language: 'Telugu', mood: 'Emotional', era: '2020s', releaseYear: 2025 },
  // Malayalam
  { id: 'mal-25-lucky-bhaskar', title: 'Lucky Bhaskar Track', artist: 'G. V. Prakash Kumar, GV', album: 'Roller Coaster', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'joyful pop', duration: 210, language: 'Malayalam', mood: 'Pop', era: '2020s', releaseYear: 2025 },
  { id: 'mal-25-pidi-hrudhayam', title: 'Pidi Hrudhayam', artist: 'P. S. Jayahari, Mahesh Gopal', album: 'Mr & Mrs Bachelor', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'romantic melodic', duration: 220, language: 'Malayalam', mood: 'Romantic', era: '2020s', releaseYear: 2025 },
  { id: 'mal-25-jemaimu', title: 'Jemaimu', artist: 'P. S. Jayahari', album: 'Mr. 2025', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'soothing jemaimu', duration: 230, language: 'Malayalam', mood: 'Soothing', era: '2020s', releaseYear: 2025 },
  { id: 'mal-25-party-bgm', title: 'Party BGM Hits', artist: 'Multiple Artists', album: 'Party Songs', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'energetic party', duration: 200, language: 'Malayalam', mood: 'Party', era: '2020s', releaseYear: 2025 },
  { id: 'mal-25-new-film', title: 'New Film Release Hits', artist: 'Various', album: 'Latest Malayalam Movies', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'cinematic film', duration: 240, language: 'Malayalam', mood: 'Cinematic', era: '2020s', releaseYear: 2025 },
  { id: 'mal-25-classic-remix', title: 'Classic Remix 2025', artist: 'Multiple', album: 'Album Mix', url: 'https://wwws.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'nostalgic remix', duration: 250, language: 'Malayalam', mood: 'Nostalgic', era: '2020s', releaseYear: 2025 },
  { id: 'mal-25-emotional-ballad', title: 'Emotional Movie Ballad', artist: 'Multiple', album: 'Film OST', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'heartfelt emotional', duration: 260, language: 'Malayalam', mood: 'Emotional', era: '2020s', releaseYear: 2025 },
  // Kannada
  { id: 'kan-25-romantic-viral', title: 'Romantic Viral Track', artist: 'Various', album: 'Trending Kannada', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada romantic', duration: 210, language: 'Kannada', mood: 'Romantic', era: '2020s', releaseYear: 2025 },
  { id: 'kan-25-melody-jukebox', title: 'Melody Jukebox Hits', artist: 'Multiple', album: 'MelodyMane Collection', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada soulful', duration: 220, language: 'Kannada', mood: 'Soulful', era: '2020s', releaseYear: 2025 },
  { id: 'kan-25-kaadhu-kootha', title: 'Kaadhu Kootha Chandira', artist: 'Kiran Raj, Yasha', album: 'Bharjari Gandu OST', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada energetic', duration: 230, language: 'Kannada', mood: 'Energetic', era: '2020s', releaseYear: 2025 },
  { id: 'kan-25-baduku-ondu', title: 'Baduku Ondu Ranaranga', artist: 'VyasRaj Sosale', album: 'Album', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada reflective', duration: 240, language: 'Kannada', mood: 'Reflective', era: '2020s', releaseYear: 2025 },
  { id: 'kan-25-appuge-vijay', title: 'Appuge Vijay Prakash', artist: 'Vijay Prakash', album: 'Single', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada uplifting', duration: 250, language: 'Kannada', mood: 'Uplifting', era: '2020s', releaseYear: 2025 },
  { id: 'kan-25-trending-love', title: 'Trending Love Songs', artist: 'Various', album: 'Romantic Playlist', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada emotional', duration: 260, language: 'Kannada', mood: 'Emotional', era: '2020s', releaseYear: 2025 },
  { id: 'kan-25-superhit-mashup', title: 'Superhit Mashup', artist: 'Anuradha Bhat, Arjun Melody', album: 'Love Mashup', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'kannada nostalgic', duration: 270, language: 'Kannada', mood: 'Nostalgic', era: '2020s', releaseYear: 2025 },
  // English 2025
  { id: 'eng-25-messy', title: 'Messy', artist: 'Lola Young', album: 'Single', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'lola young', duration: 210, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'eng-25-fame', title: 'Fame Is a Gun', artist: 'Addison Rae', album: 'Vogue Pick', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'addison rae', duration: 220, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'eng-25-tonight', title: 'Tonight', artist: 'PinkPantheress', album: 'Vogue Pick', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'pinkpantheress electronic', duration: 200, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'eng-25-man-of-year', title: 'Man of the Year', artist: 'Lorde', album: 'Virgin', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'lorde alt pop', duration: 240, language: 'English', mood: 'Hype', era: '2020s', releaseYear: 2025 },
  { id: 'eng-25-leave-alone', title: 'Leave Me Alone', artist: 'Renee Rapp', album: 'Vogue Pick', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'renee rapp', duration: 215, language: 'English', mood: 'Upbeat', era: '2020s', releaseYear: 2025 },
  { id: 'eng-25-sally', title: 'Sally, When the Wine…', artist: 'Role Model', album: 'Vogue Pick', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'role model', duration: 250, language: 'English', mood: 'Emotional', era: '2020s', releaseYear: 2025 },
  { id: 'eng-25-nice-to-each-other', title: 'Nice to Each Other', artist: 'Olivia Dean', album: 'Vogue Pick', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', coverArtUrl: '/images/music.webp', dataAiHint: 'olivia dean', duration: 230, language: 'English', mood: 'Chill', era: '2020s', releaseYear: 2025 },
];

const getDuration = (file: File): Promise<number> => {
  return new Promise((resolve) => {
    if (typeof Audio === 'undefined') { 
      resolve(180); 
      return;
    }
    const audioElement = document.createElement('audio');
    audioElement.preload = 'metadata';
    audioElement.onloadedmetadata = () => {
      window.URL.revokeObjectURL(audioElement.src);
      resolve(Math.round(audioElement.duration));
    };
    audioElement.onerror = () => {
      console.warn("Error loading audio metadata for duration, using default.");
      resolve(180); 
    };
    try {
      audioElement.src = URL.createObjectURL(file);
    } catch (e) {
      console.error("Error creating object URL for duration check:", e);
      resolve(180);
    }
  });
};


export function getUserUploadedSongs(): Song[] {
  return getCachedUserUploadedSongs();
}

export async function addUserUploadedSong(
  songDetails: Omit<Song, 'id' | 'url' | 'coverArtUrl' | 'duration' | 'userId' | 'uploaderName' | 'isPublic' | 'originalAudioFileName' | 'originalCoverArtFileName' | 'dataAiHint' | 'releaseYear'>,
  isPublic: boolean,
  currentUserId: string,
  currentUserName: string,
  audioFile: File,
  coverArtFile?: File
): Promise<Song | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const newSongId = `user-song-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    let coverArtUrl: string | undefined;
    let audioDataUrl: string | undefined;
    let dataAiHintForCover = `${songDetails.title} ${songDetails.artist}`.substring(0,20);

    audioDataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(audioFile);
    });

    if (coverArtFile) {
        coverArtUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(coverArtFile);
        });
        dataAiHintForCover = coverArtFile.name.split('.')[0].substring(0,20) || dataAiHintForCover;
    } else {
      coverArtUrl = `/images/music.webp`;
    }
    
    const duration = await getDuration(audioFile);

    const newSong: Song = {
      ...songDetails,
      id: newSongId,
      userId: currentUserId,
      uploaderName: currentUserName,
      isPublic: isPublic,
      url: audioDataUrl,
      duration: duration || 180,
      coverArtUrl: coverArtUrl,
      dataAiHint: dataAiHintForCover,
      originalAudioFileName: audioFile.name,
      originalCoverArtFileName: coverArtFile?.name,
      releaseYear: new Date().getFullYear(),
    };

    const existingSongs = getCachedUserUploadedSongs();
    existingSongs.push(newSong);
    localStorage.setItem(USER_UPLOADED_SONGS_KEY, JSON.stringify(existingSongs));
    invalidateSongCache(); // Invalidate cache after modification
    window.dispatchEvent(new CustomEvent('songsChanged'));
    return newSong;

  } catch (error) {
    console.error("[data/songs] Error saving user uploaded song to localStorage:", error);
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      alert("Storage full! Please remove some songs or clear site data.");
      throw new Error("LocalStorage quota exceeded. Please remove some songs or clear site data.");
    }
    throw error;
  }
}

/**
 * Returns a combined library of songs for a given user.
 * This now uses the in-memory cache for performance.
 */
export function getSongsForLibrary(currentUserId?: string | null): Song[] {
  return getCachedSongsForLibrary(currentUserId);
}


export function deleteUserUploadedSong(songId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const existingSongs = getCachedUserUploadedSongs();
    const updatedSongs = existingSongs.filter(song => song.id !== songId);
    localStorage.setItem(USER_UPLOADED_SONGS_KEY, JSON.stringify(updatedSongs));
    invalidateSongCache(); // Invalidate cache after modification
    window.dispatchEvent(new CustomEvent('songsChanged'));
  } catch (error) {
    console.error("[data/songs] Error deleting song:", error);
  }
}

export function updateUserSongVisibility(songId: string, newIsPublicStatus: boolean, currentUserId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const songs = getCachedUserUploadedSongs();
    const songIndex = songs.findIndex(s => s.id === songId);

    if (songIndex === -1 || songs[songIndex].userId !== currentUserId) {
      return false;
    }

    songs[songIndex].isPublic = newIsPublicStatus;
    localStorage.setItem(USER_UPLOADED_SONGS_KEY, JSON.stringify(songs));
    invalidateSongCache(); // Invalidate cache after modification
    window.dispatchEvent(new CustomEvent('songsChanged'));
    return true;
  } catch (error) {
    console.error("[data/songs] Error updating visibility:", error);
    return false;
  }
}

export async function updateUserUploadedSongDetails(
  songId: string,
  updates: Partial<Song>,
  currentUserId: string,
  newAudioFile?: File,
  newCoverArtFile?: File
): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  try {
    const songs = getCachedUserUploadedSongs();
    const songIndex = songs.findIndex(s => s.id === songId);

    if (songIndex === -1 || songs[songIndex].userId !== currentUserId) {
      return false;
    }
    
    const songToUpdate = { ...songs[songIndex], ...updates };

    if (newAudioFile) {
      songToUpdate.url = await new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(newAudioFile);
      });
      songToUpdate.duration = await getDuration(newAudioFile);
      songToUpdate.originalAudioFileName = newAudioFile.name;
    }

    if (newCoverArtFile) {
      songToUpdate.coverArtUrl = await new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(newCoverArtFile);
      });
      songToUpdate.originalCoverArtFileName = newCoverArtFile.name;
      songToUpdate.dataAiHint = newCoverArtFile.name.split('.')[0].substring(0,20) || `${songToUpdate.title} ${songToUpdate.artist}`.substring(0,20);
    }

    songs[songIndex] = songToUpdate;
    localStorage.setItem(USER_UPLOADED_SONGS_KEY, JSON.stringify(songs));
    invalidateSongCache(); // Invalidate cache after modification
    window.dispatchEvent(new CustomEvent('songsChanged'));
    return true;

  } catch (error) {
    console.error("[data/songs] Error updating song details:", error);
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      alert("Storage full! Please remove some data.");
    }
    return false;
  }
}
