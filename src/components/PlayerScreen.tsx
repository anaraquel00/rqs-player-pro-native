import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Play, Pause, SkipBack, SkipForward, Waves, ChevronRight, RotateCcw,
  ListMusic, SlidersHorizontal, Settings, 
  Battery, Wifi, Signal, Music, Zap
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import Visualizer from './Visualizer';

interface PlayerScreenProps {
  track?: {
    title: string;
    artist: string;
    duration: string;
    url: string;
    cover?: string; // Adicionamos suporte a capa individual
  } | null;
  onTrackEnd?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
}

// Frequências das 5 bandas do equalizador
const EQ_FREQUENCIES = [60, 230, 910, 4000, 14000];

// --- PRESETS (Copiados do EqualizerScreen para consistência total) ---
const ALL_PRESETS: Record<string, number[]> = {
  // --- PRESETS EXCLUSIVOS ---
  'BROKLIN ORDER': [50, 45, 60, 80, 95],   // Azul
  'JONAH CHAOS':   [95, 80, 40, 30, 60],   // Laranja
  
  // --- PRESETS COMUNS ---
  'ROCK': [70, 40, 35, 60, 80],
  'METAL': [90, 30, 20, 70, 95],
  'VOCAL': [40, 55, 85, 60, 40],
  'FLAT': [50, 50, 50, 50, 50],
};

const PlayerScreen: React.FC<PlayerScreenProps> = ({ track, onTrackEnd, onNext, onPrev }) => {
  const { mode, colors, toggleTheme } = useTheme();
  
  // ESTADOS
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeTab, setActiveTab] = useState<'PLAYER' | 'PLAYLIST' | 'EQ' | 'SETTINGS'>('PLAYER');
  
  // ESTADOS DO EQUALIZADOR
  const [eqGains, setEqGains] = useState([0, 0, 0, 0, 0]); // Ganhos em dB (padrão 0)
  const [activePresetName, setActivePresetName] = useState(mode === 'BROKLIN' ? 'BROKLIN ORDER' : 'JONAH CHAOS');

  // REF DO MOTOR DE ÁUDIO (WEB AUDIO API)
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const eqFiltersRef = useRef<BiquadFilterNode[]>([]);
  const dragRef = useRef<number | null>(null); // REF PARA O DRAG (Igual ao EqualizerScreen)

  // REF PARA O CALLBACK (O Segredo do Fix 🤫)
  // Mantém a função atualizada sem forçar o useEffect do áudio a rodar de novo
  const onTrackEndRef = useRef(onTrackEnd);
  useEffect(() => { onTrackEndRef.current = onTrackEnd; }, [onTrackEnd]);

  // 1. INICIALIZAR O ÁUDIO E O GRAFO DE CONEXÕES
  useEffect(() => {
    if (track?.url) {
      // Cria o elemento de áudio HTML se não existir
      if (!audioElementRef.current) {
        audioElementRef.current = new Audio();
        audioElementRef.current.crossOrigin = "anonymous";
      }
      
      const audio = audioElementRef.current;
      audio.src = track.url;

      // Se o contexto de áudio ainda não existe, cria (Mesa de Som Virtual)
      if (!audioContextRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContext();
        
        // Cria a fonte
        audioSourceRef.current = audioContextRef.current.createMediaElementSource(audio);
        
        // Cria os 5 Filtros de EQ
        const filters = EQ_FREQUENCIES.map((freq) => {
          const filter = audioContextRef.current!.createBiquadFilter();
          filter.type = 'peaking'; // Filtro de pico (aumenta/diminui a freq)
          filter.frequency.value = freq;
          filter.Q.value = 1; // Largura da banda
          filter.gain.value = 0; // Começa flat
          return filter;
        });
        eqFiltersRef.current = filters;

        // CONECTA OS CABOS: Fonte -> Filtro 1 -> Filtro 2... -> Saída
        let previousNode = audioSourceRef.current as AudioNode;
        filters.forEach((filter) => {
          previousNode.connect(filter);
          previousNode = filter;
        });
        previousNode.connect(audioContextRef.current.destination);
      }

      // Event Listeners
      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
        audio.play().then(() => setIsPlaying(true)).catch(e => console.error("Autoplay prevent:", e));
      });
      
      audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime));
      audio.addEventListener('ended', () => { 
        setIsPlaying(false); 
        setCurrentTime(0);
        if (onTrackEndRef.current) onTrackEndRef.current(); // Usa a ref blindada!
      });

      return () => {
        audio.pause();
      };
    }
  }, [track]); // REMOVIDO onTrackEnd: Agora o áudio só reinicia se a MÚSICA mudar!

  // 2.1. FILTRO DE PRESETS (Igual ao EqualizerScreen)
  const availablePresets = useMemo(() => {
    const common = ['ROCK', 'METAL', 'VOCAL', 'FLAT'];
    if (mode === 'BROKLIN') {
      return ['BROKLIN ORDER', ...common];
    } else {
      return ['JONAH CHAOS', ...common];
    }
  }, [mode]);


  // 2. FUNÇÃO PARA MUDAR O EQ
  const handleEqChange = (index: number, value: number) => {
    // Atualiza o estado visual
    const newGains = [...eqGains];
    newGains[index] = value;
    setEqGains(newGains);

    // Atualiza o motor de áudio real
    if (eqFiltersRef.current[index]) {
      eqFiltersRef.current[index].gain.value = value;
    }
  };

  // 3. CICLAR PRESETS (A Lógica da Seta)
  const cyclePreset = () => {
    const currentIndex = availablePresets.indexOf(activePresetName);
    const safeIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex = (safeIndex + 1) % availablePresets.length;
    const nextPresetName = availablePresets[nextIndex];
    
    setActivePresetName(nextPresetName);
    // Opcional: Aplicar automaticamente ao mudar? Vamos manter manual ou visual por enquanto.
    // Se quiser aplicar direto: applyPresetToAudio(nextPresetName);
  };

  // 3.1 APLICAR PRESET AOS FADERS (Botão Reset/Magnetizar)
  const applyPresetToFaders = () => {
    const targetValues = ALL_PRESETS[activePresetName];
    if (targetValues) {
        // Converte 0-100% para dB (-12 a 12) e aplica
        targetValues.forEach((val, i) => {
            const dbValue = (val / 100 * 24) - 12;
            handleEqChange(i, dbValue);
        });
    }
  };

  // 3.2 SINCRONIZAR MODO COM PRESET
  useEffect(() => {
    const targetPreset = mode === 'BROKLIN' ? 'BROKLIN ORDER' : 'JONAH CHAOS';
    setActivePresetName(targetPreset);
    // Aplica o preset visualmente e no áudio ao trocar de modo
    const targetValues = ALL_PRESETS[targetPreset];
    targetValues.forEach((val, i) => {
        handleEqChange(i, (val / 100 * 24) - 12);
    });
  }, [mode]);

  const togglePlay = () => {
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }
    
    if (audioElementRef.current) {
      if (isPlaying) {
        audioElementRef.current.pause();
      } else {
        audioElementRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    if (audioElementRef.current) audioElementRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // --- LÓGICA DE ARRASTAR DO EQUALIZADOR (Portado do EqualizerScreen) ---
  
  const calculateEqLevel = (clientY: number, element: HTMLElement, index: number) => {
    const rect = element.getBoundingClientRect();
    const y = clientY - rect.top;
    let newPercent = 100 - ((y / rect.height) * 100);
    
    if (newPercent < 0) newPercent = 0;
    if (newPercent > 100) newPercent = 100;

    // Converte 0-100% para -12dB a +12dB
    const newDb = (newPercent / 100 * 24) - 12;
    handleEqChange(index, newDb);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = index;
    calculateEqLevel(e.clientY, e.currentTarget, index);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    if (dragRef.current === index) {
      e.preventDefault();
      calculateEqLevel(e.clientY, e.currentTarget, index);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Fallback para Touch (Mobile Raiz)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, index: number) => {
    if (e.cancelable) e.preventDefault();
    dragRef.current = index;
    if (e.touches.length > 0) calculateEqLevel(e.touches[0].clientY, e.currentTarget, index);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>, index: number) => {
    if (dragRef.current === index && e.touches.length > 0) {
        if (e.cancelable) e.preventDefault();
        calculateEqLevel(e.touches[0].clientY, e.currentTarget, index);
    }
  };

  const handleTouchEnd = () => {
    dragRef.current = null;
  };

  // Listener global para soltar o mouse fora
  useEffect(() => {
    const handleGlobalUp = () => { dragRef.current = null; };
    document.addEventListener("mouseup", handleGlobalUp);
    return () => document.removeEventListener("mouseup", handleGlobalUp);
  }, []);


  // --- VIEWS ---

  const EqualizerView = () => (
    <div className="w-full h-full flex flex-col items-center justify-center px-4 gap-6">
      
      {/* CONTROLE DE PRESETS (A Consistência que faltava!) */}
      <div className="flex gap-2 w-full justify-center">
            <button 
                onClick={cyclePreset}
                className={`
                    px-4 py-3 rounded-full flex items-center gap-2 font-bold tracking-widest shadow-lg transition-all active:scale-95 min-w-[200px] justify-center text-sm
                    ${mode === 'BROKLIN' 
                        ? 'bg-cyan-500/10 border border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)]' 
                        : 'bg-gradient-to-r from-red-700 to-orange-600 text-white border border-orange-500 shadow-[0_0_15px_rgba(255,69,0,0.4)]'
                    }
                `}
            >
                {activePresetName.includes('ORDER') && <Waves size={16} />}
                {activePresetName.includes('CHAOS') && <Zap size={16} fill="white" />}
                {!activePresetName.includes('ORDER') && !activePresetName.includes('CHAOS') && <Waves size={16} className="opacity-50"/>}
                
                {activePresetName}
                
                <ChevronRight size={16} className="opacity-50 ml-auto" />
            </button>

            <button 
                onClick={applyPresetToFaders}
                className="p-3 rounded-full bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 active:rotate-180 transition-all"
                title="Alinhar com o Preset"
            >
                <RotateCcw size={18} />
            </button>
        </div>

      {/* Sliders de Frequência */}
      <div className="flex justify-between w-full h-48 gap-2 select-none">
        {EQ_FREQUENCIES.map((freq, i) => {
          // Calcula a porcentagem visual baseada no ganho atual (-12 a 12)
          const currentDb = eqGains[i];
          const levelPercent = ((currentDb + 12) / 24) * 100;
          
          // Lógica do Ghost UI (Alvo)
          const targetPercent = ALL_PRESETS[activePresetName] ? ALL_PRESETS[activePresetName][i] : 50;
          const isMatched = Math.abs(levelPercent - targetPercent) < 5; // Margem de erro

          return (
            <div 
              key={freq} 
              className={`flex flex-col items-center h-full w-12 relative group touch-none cursor-pointer`}
              style={{ touchAction: 'none' }}
              
              // Eventos de Ponteiro (Moderno)
              onPointerDown={(e) => handlePointerDown(e, i)}
              onPointerMove={(e) => handlePointerMove(e, i)}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              
              // Eventos de Toque (Mobile Raiz)
              onTouchStart={(e) => handleTouchStart(e, i)}
              onTouchMove={(e) => handleTouchMove(e, i)}
              onTouchEnd={handleTouchEnd}
            >
              {/* TRILHA */}
              <div className="absolute top-0 bottom-6 w-1.5 rounded-full bg-white/10 overflow-hidden pointer-events-none">
                  <div 
                      className="absolute bottom-0 w-full transition-all duration-100"
                      style={{ 
                          height: `${levelPercent}%`,
                          backgroundColor: mode === 'BROKLIN' ? colors.primary : '#DC2626',
                          opacity: 0.6
                      }}
                  />
              </div>

              {/* GHOST DOT (O Alvo) */}
              <div 
                  className={`
                      absolute w-3 h-3 rounded-full border transition-all duration-500 pointer-events-none z-10
                      ${mode === 'BROKLIN' ? 'border-cyan-400 bg-cyan-400/20' : 'border-red-600 bg-red-600/20'}
                      ${isMatched ? 'opacity-0 scale-150' : 'opacity-100 scale-100'}
                  `}
                  style={{
                      bottom: `calc(${targetPercent}% + 10px)`
                  }}
              />

              {/* BOLINHA (THUMB) */}
              <div 
                  className={`
                    absolute w-4 h-4 rounded-full shadow-md pointer-events-none transition-all duration-75 z-20 border-2
                    ${isMatched ? 'border-green-400 scale-110 shadow-[0_0_10px_rgba(74,222,128,0.8)]' : 'border-transparent'}
                  `}
                  style={{
                      bottom: `calc(${levelPercent}% + 10px)`, // Ajuste fino para alinhar com o dedo
                      backgroundColor: 'white',
                  }}
              />
              
              {/* LABEL */}
              <span className="absolute bottom-0 text-[10px] font-mono text-white/50 pointer-events-none">
                {freq >= 1000 ? `${freq/1000}k` : freq}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const PlaylistView = () => (
    <div className="w-full h-full flex items-center justify-center text-white/50 text-sm">
      <p>Biblioteca de Músicas (Volte para o Menu)</p>
    </div>
  );

  const SettingsView = () => (
    <div className="w-full h-full flex flex-col items-center justify-center text-center opacity-70">
        <Settings size={48} style={{ color: colors.primary }} className="mb-4 animate-spin-slow" />
        <h2 style={{ fontFamily: colors.fontHeading }} className="text-xl text-white mb-2">SYSTEM CONFIG</h2>
        <p className="text-xs text-white/60">Audio Engine: Web Audio API<br/>DSP: 5-Band Biquad Filter</p>
    </div>
  );

  const StatusBar = () => (
    <div className="w-full flex justify-between items-center px-8 py-4 z-50 text-white/70 text-xs font-semibold tracking-wider">
      <span>13:33</span>
      <div className="flex gap-1.5 items-center">
        <Signal size={14} />
        <Wifi size={14} />
        <Battery size={14} />
      </div>
    </div>
  );

  const SegmentedToggle = () => (
    <div className="flex justify-center items-center w-full mt-2 mb-2 relative z-40 shrink-0">
      <div 
        className={`
          relative flex items-center p-1 w-64 h-12 rounded-full border transition-all duration-300
          ${mode === 'BROKLIN' 
            ? 'bg-black/60 border-cyan-500/30 backdrop-blur-md' 
            : 'bg-[#1a0500] border-orange-700/50 shadow-inner'
          }
        `}
      >
        <div 
          className={`
            absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full shadow-md transition-all duration-300 ease-out
            ${mode === 'BROKLIN' 
              ? 'left-1 bg-cyan-500 shadow-[0_0_10px_rgba(0,240,255,0.4)]' 
              : 'translate-x-full left-1 bg-gradient-to-br from-orange-600 to-red-800 border border-orange-400 shadow-[0_0_8px_rgba(255,69,0,0.5)]'
            }
          `}
        />
        <button onClick={() => mode === 'JONAH' && toggleTheme()} className={`flex-1 z-10 text-xs font-bold tracking-[0.2em] ${mode === 'BROKLIN' ? 'text-black' : 'text-orange-900/40 hover:text-orange-500'}`}>ORDER</button>
        <button onClick={() => mode === 'BROKLIN' && toggleTheme()} className={`flex-1 z-10 text-xs font-bold tracking-[0.2em] ${mode === 'JONAH' ? 'text-orange-100' : 'text-cyan-900/40 hover:text-cyan-500'}`}>CHAOS</button>
      </div>
    </div>
  );

  const BottomIcon = ({ Icon, label, tabName }: { Icon: any, label: string, tabName: string }) => {
    const isActive = activeTab === tabName;
    return (
        <div 
            onClick={() => setActiveTab(tabName as any)}
            className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
        >
        <div 
            className={`
            p-3 transition-all duration-300
            ${isActive 
                ? (mode === 'BROKLIN' ? 'text-cyan-300 drop-shadow-[0_0_5px_rgba(0,240,255,0.8)] scale-110' : 'text-orange-500 drop-shadow-[0_0_5px_rgba(255,69,0,0.8)] scale-110') 
                : (mode === 'BROKLIN' ? 'text-cyan-900 hover:text-cyan-400' : 'text-orange-900 hover:text-orange-600')
            }
            `}
        >
            <Icon size={26} strokeWidth={isActive ? 2.5 : 2} />
        </div>
        </div>
    );
  };

  return (
    <div 
      className="w-full h-full flex flex-col relative overflow-hidden transition-all duration-700 font-sans"
      style={{ backgroundColor: colors.background, fontFamily: colors.fontBody }}
    >
      <div 
        className="absolute inset-0 z-0 transition-opacity duration-1000 ease-in-out"
        style={{
          backgroundImage: `url(${colors.backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.4,
          filter: mode === 'BROKLIN' ? 'blur(2px)' : 'sepia(1) contrast(1.2) blur(1px)',
        }}
      />
      {mode === 'BROKLIN' && <div className="absolute inset-0 z-0 opacity-10 bg-[linear-gradient(rgba(0,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />}
      {mode === 'JONAH' && <div className="absolute inset-0 z-0 opacity-20 pointer-events-none mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]" />}

      <StatusBar />
      <SegmentedToggle />

      <div className="flex-1 flex flex-col px-8 pb-4 relative z-10 w-full max-w-md mx-auto gap-2">
        
        {activeTab === 'PLAYER' ? (
            <>
                {/* 1. ALBUM ART */}
                <div className="w-64 aspect-square flex items-center justify-center my-2 mx-auto">
                <div 
                    className={`
                    relative w-full h-full transition-all duration-500
                    ${mode === 'BROKLIN' 
                        ? 'rounded-[20px] shadow-[0_0_35px_rgba(0,240,255,0.35)] ring-1 ring-white/20' 
                        : 'rounded-none border-2 border-dashed border-[#FF4500] p-1.5 shadow-none rotate-1'
                    }
                    `}
                >
                    <img 
                      src={track?.cover || colors.albumArt} 
                      alt="Album Art" 
                      className={`w-full h-full object-cover shadow-2xl ${mode === 'BROKLIN' ? 'rounded-[18px]' : 'rounded-none grayscale-[0.3] contrast-125'} ${isPlaying ? 'scale-100' : 'scale-95 opacity-80 transition-all duration-700'}`} 
                    />
                    {mode === 'BROKLIN' && <div className="absolute inset-0 rounded-[18px] bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />}
                    {mode === 'JONAH' && <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/scratches.png')] opacity-40 mix-blend-overlay pointer-events-none" />}
                </div>
                </div>

                {/* 2. TRACK INFO */}
                <div className="w-full text-center space-y-1 mt-2 mb-1">
                <h1 
                    className="text-2xl tracking-wide drop-shadow-lg truncate px-2"
                    style={{ fontFamily: colors.fontHeading, color: '#FFFFFF', fontWeight: mode === 'BROKLIN' ? 600 : 800 }}
                >
                    {track?.title || "No Track Selected"}
                </h1>
                <p className="text-sm tracking-widest uppercase opacity-75" style={{ color: colors.primary }}>
                    {track?.artist || "RaQuel Synths"}
                </p>
                </div>

                {/* 4. VISUALIZER */}
                <Visualizer isPlaying={isPlaying} />

                {/* 3. CONTROLS */}
                <div className="w-full space-y-4">
                <div className="space-y-2">
                    <input
                    type="range" 
                    min="0" 
                    max={duration || 100} 
                    value={currentTime} 
                    onChange={handleSliderChange}
                    className="w-full h-1 rounded-lg appearance-none cursor-pointer bg-white/10 focus:outline-none"
                    style={{ background: `linear-gradient(to right, ${colors.primary} ${(currentTime/duration)*100}%, rgba(255,255,255,0.15) ${(currentTime/duration)*100}%)` }}
                    />
                    <div className="flex justify-between text-[10px] font-mono opacity-50 text-white tracking-widest">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between px-2">
                    <button 
                        onClick={onPrev}
                        className={`p-4 transition-all active:scale-90 opacity-80 hover:opacity-100`} 
                        style={{ color: colors.accent }}
                    >
                        <SkipBack size={32} />
                    </button>
                    
                    <button 
                    onClick={togglePlay}
                    disabled={!track} 
                    className={`
                        group relative flex items-center justify-center w-16 h-16 transition-all duration-300 active:scale-95
                        ${mode === 'BROKLIN' 
                        ? 'rounded-full bg-cyan-500/10 border border-cyan-400/50 shadow-[0_0_25px_rgba(0,240,255,0.25)]' 
                        : 'rounded-lg bg-[#2a0a00] border-2 border-[#FF4500] shadow-[4px_4px_0px_#5c1c05] active:translate-y-1 active:shadow-none'
                        }
                        ${!track ? 'opacity-50 grayscale cursor-not-allowed' : ''}
                    `}
                    >
                    {isPlaying ? <Pause size={32} fill={colors.primary} className="text-transparent" /> : <Play size={32} fill={colors.primary} className="text-transparent ml-1" />}
                    </button>
                    
                    <button 
                        onClick={onNext}
                        className={`p-4 transition-all active:scale-90 opacity-80 hover:opacity-100`} 
                        style={{ color: colors.accent }}
                    >
                        <SkipForward size={32} />
                    </button>
                </div>
                </div>
            </>
        ) : activeTab === 'PLAYLIST' ? (
            <PlaylistView />
        ) : activeTab === 'EQ' ? (
            <EqualizerView />
        ) : (
            <SettingsView />
        )}

        <div className="w-full flex justify-between items-center px-4 pt-2 border-t border-white/5 mt-auto h-20 shrink-0">
             <BottomIcon Icon={activeTab === 'PLAYER' ? ListMusic : Music} label="Library" tabName={activeTab === 'PLAYER' ? 'PLAYLIST' : 'PLAYER'} />
             <BottomIcon Icon={SlidersHorizontal} label="EQ" tabName="EQ" />
             <BottomIcon Icon={Settings} label="Settings" tabName="SETTINGS" />
        </div>

      </div>
    </div>
  );
};

export default PlayerScreen;