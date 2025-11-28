
import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Loader } from '@react-three/drei';
import { BookHeart, ImagePlus, Sparkles, X, Volume2, VolumeX, RefreshCw, Send } from 'lucide-react';
import ChristmasTree from './ChristmasTree';
import Snow from './Snow';
import DynamicWishes from './DynamicWishes';
import MemoryParticles from './MemoryParticles';
import { AppMode, Memory, Wish } from '../types';

// Helper to generate random wishes
const INITIAL_WISHES: Wish[] = [
  { id: '1', text: "Merry Christmas!", color: "#FFD700", speed: 0.2, radius: 9, yOffset: 4, inclination: 0.1, size: 0.8 },
  { id: '2', text: "Peace & Love", color: "#ffffff", speed: -0.15, radius: 10, yOffset: -2, inclination: -0.2, size: 0.6 },
  { id: '3', text: "Joy to the World", color: "#ffcccc", speed: 0.1, radius: 11, yOffset: 1, inclination: 0.3, size: 0.7 },
  { id: '4', text: "Happy Holidays", color: "#add8e6", speed: -0.25, radius: 8, yOffset: 6, inclination: 0, size: 0.5 },
];

const SidebarButton = ({ mode, activeMode, icon: Icon, label, onClick }: { mode: AppMode, activeMode: AppMode, icon: any, label: string, onClick: (m: AppMode) => void }) => (
  <button
    onClick={() => onClick(mode === activeMode ? AppMode.VIEW : mode)}
    className={`p-4 rounded-2xl backdrop-blur-md transition-all duration-300 group flex flex-col items-center gap-2
      ${activeMode === mode ? 'bg-white/20 text-gold scale-110 shadow-[0_0_15px_rgba(255,215,0,0.3)]' : 'bg-black/30 text-white/70 hover:bg-white/10 hover:text-white'}
    `}
  >
    <Icon size={24} className={activeMode === mode ? 'animate-pulse' : ''} />
    <span className="text-xs font-medium tracking-wide">{label}</span>
  </button>
);

const AppContent: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.VIEW);
  
  // App State
  const [decorationSeed, setDecorationSeed] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

  // 2.0 Feature State
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  
  // Input States
  const [wishInput, setWishInput] = useState("");
  const [guestbookInput, setGuestbookInput] = useState("");
  const [guestbookSent, setGuestbookSent] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Initialization ---
  useEffect(() => {
    // Load persisted data
    const savedWishes = localStorage.getItem('christmas_wishes');
    if (savedWishes) {
      setWishes(JSON.parse(savedWishes));
    } else {
      setWishes(INITIAL_WISHES);
    }

    const savedMemories = localStorage.getItem('christmas_memories');
    if (savedMemories) {
      setMemories(JSON.parse(savedMemories));
    }

    // Music Setup
    const audio = new Audio("https://cdn.pixabay.com/audio/2022/11/22/audio_febc508520.mp3"); 
    audio.loop = true;
    audio.volume = 0.3;
    musicAudioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  const toggleMusic = () => {
    if (!musicAudioRef.current) return;
    if (isMusicPlaying) {
      musicAudioRef.current.pause();
    } else {
      musicAudioRef.current.play().catch(e => console.log("Audio play failed interaction required", e));
    }
    setIsMusicPlaying(!isMusicPlaying);
  };

  const shuffleDecorations = () => {
    setDecorationSeed(prev => prev + 1);
  };

  // --- Handlers ---

  const handleAddWish = () => {
    if (!wishInput.trim()) return;
    
    const newWish: Wish = {
      id: Date.now().toString(),
      text: wishInput,
      color: ["#FFD700", "#FFFFFF", "#ffb7b2", "#b2d8ff"][Math.floor(Math.random() * 4)],
      speed: (Math.random() - 0.5) * 0.4, 
      radius: 8 + Math.random() * 7, 
      yOffset: (Math.random() - 0.5) * 12, 
      inclination: (Math.random() - 0.5) * 1.0, 
      size: 0.6 + Math.random() * 0.6
    };

    const updatedWishes = [...wishes, newWish];
    setWishes(updatedWishes);
    localStorage.setItem('christmas_wishes', JSON.stringify(updatedWishes));
    setWishInput("");
    setActiveMode(AppMode.VIEW);
  };

  const handleUploadMemory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        
        // Random position inside the tree cone (roughly)
        const t = Math.random();
        const height = t * 14 - 7;
        const maxR = (1 - t) * 6;
        const r = maxR * Math.sqrt(Math.random()) * 0.8; // slightly inside
        const theta = Math.random() * Math.PI * 2;
        
        const newMemory: Memory = {
          id: Date.now().toString(),
          url: base64,
          timestamp: Date.now(),
          position: [r * Math.cos(theta), height, r * Math.sin(theta)]
        };

        const updatedMemories = [...memories, newMemory];
        setMemories(updatedMemories);
        localStorage.setItem('christmas_memories', JSON.stringify(updatedMemories));
        setActiveMode(AppMode.VIEW);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGuestbookSubmit = () => {
    if (!guestbookInput.trim()) return;
    // In a real app, this sends to a backend. Here we simulate it.
    console.log("Guestbook message sent:", guestbookInput);
    setGuestbookSent(true);
    setTimeout(() => {
      setGuestbookSent(false);
      setGuestbookInput("");
      setActiveMode(AppMode.VIEW);
    }, 2000);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas 
          camera={{ position: [0, 2, 22], fov: 45 }}
          dpr={[1, 2]} 
        >
          {/* Fallback color to verify canvas rendering */}
          <color attach="background" args={['#000510']} />
          
          <Suspense fallback={null}>
            <Environment preset="night" />
            
            {/* Brighten the scene to avoid black screen on some devices */}
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.5} penumbra={1} intensity={1} />
            
            <ChristmasTree decorationSeed={decorationSeed} />
            <DynamicWishes wishes={wishes} />
            <MemoryParticles memories={memories} />
            <Snow />
            <OrbitControls 
              enablePan={false} 
              maxPolarAngle={Math.PI / 1.6} 
              minDistance={5} 
              maxDistance={40} 
              autoRotate={activeMode === AppMode.VIEW}
              autoRotateSpeed={0.5}
            />
          </Suspense>
        </Canvas>
        <Loader />
      </div>

      {/* Vignette Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,_transparent_10%,_#000000_100%)] opacity-30"></div>

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-10 flex justify-between items-start pointer-events-none">
        <div className="pointer-events-auto">
           <h1 className="text-4xl md:text-6xl font-extralight tracking-widest text-white drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]">
             <span className="text-gold font-serif italic">Christmas</span> Memories
           </h1>
           <p className="text-white/60 text-sm mt-2 tracking-wider max-w-md font-light">
             A timeless space for your wishes and cherished moments.
           </p>
        </div>
        
        <div className="pointer-events-auto flex gap-3">
          <button 
            onClick={shuffleDecorations}
            className="p-3 rounded-full bg-white/10 backdrop-blur-md text-white/80 hover:bg-white/20 hover:text-gold transition-all"
            title="Remix Magic"
          >
            <RefreshCw size={20} />
          </button>
          <button 
            onClick={toggleMusic}
            className={`p-3 rounded-full backdrop-blur-md transition-all ${isMusicPlaying ? 'bg-gold/20 text-gold' : 'bg-white/10 text-white/80'}`}
            title="Music"
          >
            {isMusicPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
      </div>

      {/* Main Navigation Dock */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 z-20 flex gap-6 w-full justify-center px-4 overflow-x-auto no-scrollbar py-4">
        <SidebarButton mode={AppMode.WISHES} activeMode={activeMode} icon={Sparkles} label="Make a Wish" onClick={setActiveMode} />
        <SidebarButton mode={AppMode.UPLOAD} activeMode={activeMode} icon={ImagePlus} label="Upload Memory" onClick={setActiveMode} />
        <SidebarButton mode={AppMode.GUESTBOOK} activeMode={activeMode} icon={BookHeart} label="Guestbook" onClick={setActiveMode} />
      </div>

      {/* --- PANELS --- */}
      
      {/* Wishes Panel */}
      {activeMode === AppMode.WISHES && (
        <div className="absolute right-4 top-32 w-80 z-30 flex flex-col animate-in slide-in-from-right fade-in duration-500">
           <div className="backdrop-blur-xl bg-black/70 border border-gold/30 rounded-3xl p-6 shadow-[0_0_50px_rgba(255,215,0,0.2)]">
              <div className="flex justify-between items-center mb-4">
                 <h2 className="text-lg text-gold font-serif italic">Cast a Wish</h2>
                 <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={18} className="text-white/50 hover:text-white"/></button>
              </div>
              <p className="text-xs text-white/60 mb-4 font-light leading-relaxed">
                Your wish will become a star, orbiting this tree forever.
              </p>
              <textarea 
                value={wishInput}
                onChange={(e) => setWishInput(e.target.value)}
                placeholder="I wish for..."
                maxLength={60}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold/50 outline-none mb-4 min-h-[80px] resize-none text-sm"
              />
              <button 
                onClick={handleAddWish}
                className="w-full py-2 bg-gradient-to-r from-gold/80 to-yellow-600 rounded-xl text-black font-bold tracking-wide hover:brightness-110 shadow-lg"
              >
                Release to Stars
              </button>
           </div>
        </div>
      )}

      {/* Upload Memory Panel */}
      {activeMode === AppMode.UPLOAD && (
        <div className="absolute right-4 top-32 w-80 z-30 flex flex-col animate-in slide-in-from-right fade-in duration-500">
           <div className="backdrop-blur-xl bg-black/70 border border-white/10 rounded-3xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                 <h2 className="text-lg text-white font-serif italic flex items-center gap-2"><ImagePlus size={18}/> Add Memory</h2>
                 <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={18} className="text-white/50 hover:text-white"/></button>
              </div>
              <p className="text-xs text-white/60 mb-6 font-light">
                Upload a photo to hang it as a glowing ornament within the tree.
              </p>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors group"
              >
                <ImagePlus size={32} className="text-white/30 group-hover:text-gold transition-colors mb-2" />
                <span className="text-xs text-white/40 group-hover:text-white">Click to Select Photo</span>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleUploadMemory} 
                accept="image/*" 
                className="hidden" 
              />
           </div>
        </div>
      )}

      {/* Guestbook Panel */}
      {activeMode === AppMode.GUESTBOOK && (
        <div className="absolute right-4 top-32 w-80 z-30 flex flex-col animate-in slide-in-from-right fade-in duration-500">
           <div className="backdrop-blur-xl bg-black/70 border border-white/10 rounded-3xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                 <h2 className="text-lg text-white font-serif italic flex items-center gap-2"><BookHeart size={18}/> Author's Guestbook</h2>
                 <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={18} className="text-white/50 hover:text-white"/></button>
              </div>
              
              {!guestbookSent ? (
                <>
                  <p className="text-xs text-white/60 mb-4 font-light">
                    Leave a private note for the creator. It will be sent quietly into the night.
                  </p>
                  <textarea 
                    value={guestbookInput}
                    onChange={(e) => setGuestbookInput(e.target.value)}
                    placeholder="Dear creator..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-white/40 outline-none mb-4 min-h-[120px] resize-none text-sm"
                  />
                  <button 
                    onClick={handleGuestbookSubmit}
                    className="w-full py-2 bg-white/10 border border-white/20 rounded-xl text-white font-medium tracking-wide hover:bg-white/20 flex justify-center items-center gap-2"
                  >
                    <Send size={14}/> Send Secretly
                  </button>
                </>
              ) : (
                <div className="h-[200px] flex flex-col items-center justify-center text-center animate-in fade-in zoom-in">
                   <div className="w-12 h-12 rounded-full bg-green-900/50 flex items-center justify-center text-green-400 mb-3 border border-green-500/30">
                     <Send size={24} />
                   </div>
                   <h3 className="text-white font-serif text-lg">Message Sent</h3>
                   <p className="text-white/50 text-xs mt-2">Your words have been received.</p>
                </div>
              )}
           </div>
        </div>
      )}

    </div>
  );
};

export default AppContent;
