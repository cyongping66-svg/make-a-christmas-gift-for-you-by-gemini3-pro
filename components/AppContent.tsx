import React, { useState, useRef, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Loader } from '@react-three/drei';
import { Wand2, MessageCircle, Image as ImageIcon, Sparkles, X, Send, Play, Loader2, StopCircle, Music, Volume2, VolumeX, RefreshCw, PenTool } from 'lucide-react';
import ChristmasTree from './ChristmasTree';
import Snow from './Snow';
import FloatingGreeting from './FloatingGreeting';
import { AppMode, ChatMessage, ImageSize } from '../types';
import { sendChatMessage, generateChristmasImage, generateChristmasSpeech } from '../services/gemini';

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
  const [greetingText, setGreetingText] = useState("Merry Christmas");
  
  // Music State
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

  // Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', text: 'Merry Christmas! I am your holiday spirit guide. How can I bring you joy today?', timestamp: new Date() }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Image Gen State
  const [imagePrompt, setImagePrompt] = useState('A magical snowy village inside a glass ball, 8k resolution');
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.Size_1K);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);

  // TTS State
  const [ttsText, setTtsText] = useState('May your holidays be filled with warmth and cheerful moments.');
  const [isTTSLoading, setIsTTSLoading] = useState(false);
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const ttsAudioContextRef = useRef<AudioContext | null>(null);
  const ttsSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Greeting Input State
  const [greetingInput, setGreetingInput] = useState("");

  // Chat Auto Scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, activeMode]);

  // Music Init
  useEffect(() => {
    // Royalty free ambient Christmas track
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

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const newMsg: ChatMessage = { role: 'user', text: chatInput, timestamp: new Date() };
    setChatHistory(prev => [...prev, newMsg]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const apiHistory = chatHistory.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      apiHistory.push({ role: 'user', parts: [{ text: newMsg.text }] });

      const responseText = await sendChatMessage(apiHistory, newMsg.text);
      setChatHistory(prev => [...prev, { role: 'model', text: responseText, timestamp: new Date() }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: 'model', text: "The magic faded momentarily. Please try again.", timestamp: new Date() }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim() || isImageLoading) return;
    setIsImageLoading(true);
    setGeneratedImage(null);
    try {
      const b64 = await generateChristmasImage(imagePrompt, imageSize);
      setGeneratedImage(b64);
    } catch (e) {
      alert("Failed to generate image.");
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleTTS = async () => {
    if (!ttsText.trim() || isTTSLoading || isPlayingTTS) return;
    setIsTTSLoading(true);

    try {
      const arrayBuffer = await generateChristmasSpeech(ttsText);
      if (!ttsAudioContextRef.current) {
        ttsAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = ttsAudioContextRef.current;
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => {
        setIsPlayingTTS(false);
        ttsSourceRef.current = null;
      };
      ttsSourceRef.current = source;
      source.start();
      setIsPlayingTTS(true);
    } catch (e) {
      alert("Could not generate speech.");
    } finally {
      setIsTTSLoading(false);
    }
  };

  const handleStopTTS = () => {
    if (ttsSourceRef.current) {
      ttsSourceRef.current.stop();
      ttsSourceRef.current = null;
    }
    setIsPlayingTTS(false);
  };

  const handleSetGreeting = () => {
    if(greetingInput.trim()) {
      setGreetingText(greetingInput);
      setGreetingInput("");
      setActiveMode(AppMode.VIEW);
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      
      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <Canvas 
          camera={{ position: [0, 2, 22], fov: 40 }}
          dpr={[1, 2]} // Handle high DPI screens
        >
          {/* Deep blue background ensures we see the canvas even if env fails */}
          <color attach="background" args={['#000510']} />
          <Suspense fallback={null}>
            <Environment preset="night" />
            <ambientLight intensity={0.1} />
            <ChristmasTree decorationSeed={decorationSeed} />
            <FloatingGreeting text={greetingText} />
            <Snow />
            <OrbitControls 
              enablePan={false} 
              maxPolarAngle={Math.PI / 1.6} 
              minDistance={5} 
              maxDistance={50} 
              autoRotate={activeMode === AppMode.VIEW}
              autoRotateSpeed={0.8}
            />
          </Suspense>
        </Canvas>
        <Loader />
      </div>

      {/* Main Gradient Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,_transparent_10%,_#000000_100%)] opacity-40"></div>

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 z-10 flex justify-between items-start pointer-events-none">
        <div className="pointer-events-auto">
           <h1 className="text-4xl md:text-6xl font-extralight tracking-widest text-white drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]">
             <span className="text-gold font-serif italic">Merry</span> Christmas
           </h1>
           <p className="text-white/60 text-sm mt-2 tracking-wider max-w-md">
             A grand, magical particle experience. 
           </p>
        </div>
        
        {/* Top Right Controls */}
        <div className="pointer-events-auto flex gap-3">
          <button 
            onClick={shuffleDecorations}
            className="p-3 rounded-full bg-white/10 backdrop-blur-md text-white/80 hover:bg-white/20 hover:text-gold transition-all"
            title="Change Decorations"
          >
            <RefreshCw size={20} />
          </button>
          <button 
            onClick={toggleMusic}
            className={`p-3 rounded-full backdrop-blur-md transition-all ${isMusicPlaying ? 'bg-gold/20 text-gold' : 'bg-white/10 text-white/80'}`}
            title="Toggle Music"
          >
            {isMusicPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
      </div>

      {/* Navigation Dock */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex gap-4 w-full justify-center px-4 overflow-x-auto no-scrollbar">
        <SidebarButton mode={AppMode.WISHES} activeMode={activeMode} icon={PenTool} label="Wishes" onClick={setActiveMode} />
        <SidebarButton mode={AppMode.CHAT} activeMode={activeMode} icon={MessageCircle} label="Chat" onClick={setActiveMode} />
        <SidebarButton mode={AppMode.IMAGE} activeMode={activeMode} icon={ImageIcon} label="Create Art" onClick={setActiveMode} />
        <SidebarButton mode={AppMode.TTS} activeMode={activeMode} icon={Wand2} label="Speak" onClick={setActiveMode} />
      </div>

      {/* Panels */}
      
      {/* Wishes Panel */}
      {activeMode === AppMode.WISHES && (
        <div className="absolute right-4 top-24 w-80 z-30 flex flex-col animate-in slide-in-from-right fade-in duration-500">
           <div className="backdrop-blur-xl bg-black/60 border border-gold/30 rounded-3xl p-6 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
              <div className="flex justify-between items-center mb-4">
                 <h2 className="text-lg text-gold font-serif italic">Send a Wish</h2>
                 <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={18} className="text-white/50 hover:text-white"/></button>
              </div>
              <p className="text-xs text-white/60 mb-4">
                Type your blessing below. It will appear as floating stardust around the tree.
              </p>
              <input 
                type="text" 
                value={greetingInput}
                onChange={(e) => setGreetingInput(e.target.value)}
                placeholder="E.g. Peace on Earth..."
                maxLength={30}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold/50 outline-none mb-4 text-center"
              />
              <button 
                onClick={handleSetGreeting}
                className="w-full py-2 bg-gradient-to-r from-gold/80 to-yellow-600 rounded-xl text-black font-bold tracking-wide hover:brightness-110"
              >
                Cast Spell
              </button>
           </div>
        </div>
      )}

      {/* Chat Panel */}
      {activeMode === AppMode.CHAT && (
        <div className="absolute right-4 top-4 bottom-32 w-full max-w-md z-30 flex flex-col animate-in slide-in-from-right fade-in duration-300">
          <div className="flex-1 backdrop-blur-xl bg-black/60 border border-white/10 rounded-3xl p-4 flex flex-col shadow-2xl">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
              <h2 className="text-xl font-light text-gold flex items-center gap-2"><Sparkles size={18}/> Holiday Spirit</h2>
              <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={20} className="text-white/50 hover:text-white"/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-gradient-to-br from-gold/20 to-gold/5 text-white rounded-br-none border border-gold/20' 
                      : 'bg-white/10 text-gray-100 rounded-bl-none border border-white/5'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                   <div className="bg-white/5 p-3 rounded-2xl rounded-bl-none flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin text-gold"/> <span className="text-xs text-white/50">Thinking...</span>
                   </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="mt-4 relative">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask for a Christmas story..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-white placeholder-white/30 focus:outline-none focus:border-gold/50 transition-colors"
              />
              <button 
                onClick={handleSendMessage}
                disabled={!chatInput.trim() || isChatLoading}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gold hover:text-white disabled:opacity-30 transition-colors"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Gen Panel */}
      {activeMode === AppMode.IMAGE && (
        <div className="absolute right-4 top-4 bottom-32 w-full max-w-md z-30 flex flex-col animate-in slide-in-from-right fade-in duration-300">
           <div className="w-full backdrop-blur-xl bg-black/60 border border-white/10 rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-full">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-light text-gold flex items-center gap-2"><ImageIcon size={18}/> Magic Painter</h2>
                <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={20} className="text-white/50 hover:text-white"/></button>
             </div>

             <div className="space-y-6">
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-widest mb-2 block">Prompt</label>
                  <textarea 
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-gold/50 min-h-[80px] resize-none"
                  />
                </div>

                <div>
                   <label className="text-xs text-white/40 uppercase tracking-widest mb-2 block">Quality Size</label>
                   <div className="flex gap-2">
                      {Object.values(ImageSize).map((size) => (
                        <button
                          key={size}
                          onClick={() => setImageSize(size)}
                          className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${
                            imageSize === size 
                            ? 'bg-gold/20 border-gold text-gold' 
                            : 'bg-transparent border-white/10 text-white/40 hover:border-white/30'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                   </div>
                </div>

                <button
                  onClick={handleGenerateImage}
                  disabled={isImageLoading}
                  className="w-full py-3 bg-gradient-to-r from-red-900 to-red-700 rounded-xl text-white font-medium tracking-wide shadow-lg hover:brightness-110 active:scale-95 transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isImageLoading ? <Loader2 className="animate-spin" size={18}/> : <Sparkles size={18}/>}
                  {isImageLoading ? 'Painting...' : 'Generate Magic'}
                </button>

                {generatedImage && (
                  <div className="mt-6 rounded-xl overflow-hidden border border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.1)] relative group">
                    <img src={generatedImage} alt="Generated" className="w-full h-auto object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <a href={generatedImage} download="christmas_magic.png" className="bg-white/20 hover:bg-white/40 backdrop-blur px-4 py-2 rounded-full text-sm">Download</a>
                    </div>
                  </div>
                )}
             </div>
           </div>
        </div>
      )}

      {/* TTS Panel */}
      {activeMode === AppMode.TTS && (
        <div className="absolute right-4 top-4 bottom-32 w-full max-w-md z-30 flex flex-col animate-in slide-in-from-right fade-in duration-300">
          <div className="w-full backdrop-blur-xl bg-black/60 border border-white/10 rounded-3xl p-6 shadow-2xl">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-light text-gold flex items-center gap-2"><Wand2 size={18}/> Voice of Christmas</h2>
                <button onClick={() => setActiveMode(AppMode.VIEW)}><X size={20} className="text-white/50 hover:text-white"/></button>
             </div>

             <div className="space-y-6">
                <div>
                  <label className="text-xs text-white/40 uppercase tracking-widest mb-2 block">Message</label>
                  <textarea 
                    value={ttsText}
                    onChange={(e) => setTtsText(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-gold/50 min-h-[120px] resize-none"
                    placeholder="Enter text to speak..."
                  />
                </div>

                <div className="flex gap-3">
                  {!isPlayingTTS ? (
                    <button
                      onClick={handleTTS}
                      disabled={isTTSLoading || !ttsText.trim()}
                      className="flex-1 py-3 bg-gradient-to-r from-green-900 to-green-700 rounded-xl text-white font-medium tracking-wide shadow-lg hover:brightness-110 active:scale-95 transition-all flex justify-center items-center gap-2 disabled:opacity-50"
                    >
                      {isTTSLoading ? <Loader2 className="animate-spin" size={18}/> : <Play size={18} fill="currentColor"/>}
                      {isTTSLoading ? 'Generating...' : 'Read Aloud'}
                    </button>
                  ) : (
                    <button
                      onClick={handleStopTTS}
                      className="flex-1 py-3 bg-red-900/80 hover:bg-red-800 rounded-xl text-white font-medium tracking-wide shadow-lg transition-all flex justify-center items-center gap-2"
                    >
                      <StopCircle size={18} /> Stop
                    </button>
                  )}
                </div>
                
                <p className="text-xs text-center text-white/30 italic">
                  Powered by Gemini 2.5 Flash TTS
                </p>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AppContent;