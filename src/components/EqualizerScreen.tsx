import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ArrowLeft, Zap, Waves, ChevronRight, RotateCcw } from 'lucide-react';

interface EqualizerProps {
  onBack: () => void;
}

// 1. O DICIONÁRIO COMPLETO (Copie isso com atenção!)
// Aqui estão os nomes EXATOS que a lógica vai procurar.
const ALL_PRESETS: Record<string, number[]> = {
  // --- PRESETS EXCLUSIVOS (Assinaturas) ---
  'BROKLIN ORDER': [50, 45, 60, 80, 95],   // Só aparece no modo Azul
  'JONAH CHAOS':   [95, 80, 40, 30, 60],   // Só aparece no modo Laranja
  
  // --- PRESETS COMUNS ---
  'ROCK': [70, 40, 35, 60, 80],
  'METAL': [90, 30, 20, 70, 95],
  'VOCAL': [40, 55, 85, 60, 40],
  'FLAT': [50, 50, 50, 50, 50],
};

const EqualizerScreen: React.FC<EqualizerProps> = ({ onBack }) => {
  const { colors, mode } = useTheme();
  console.log("Current mode:", mode); // Adicione este log
  const labels = ['60', '230', '910', '4k', '14k'];

  // 2. O FILTRO INTELIGENTE (availablePresets)
  // Cria a lista de opções permitidas para cada modo
  const availablePresets = useMemo(() => {
    const common = ['ROCK', 'METAL', 'VOCAL', 'FLAT'];
    if (mode === 'BROKLIN') {
      return ['BROKLIN ORDER', ...common]; // Azul: Vê Broklin + Comuns
    } else {
      return ['JONAH CHAOS', ...common];   // Laranja: Vê Jonah + Comuns
    }
  }, [mode]);

  // 3. ESTADO INICIAL
  // Garante que começa com o preset certo
  const [activePresetName, setActivePresetName] = useState(mode === 'BROKLIN' ? 'BROKLIN ORDER' : 'JONAH CHAOS');
  
  // Níveis dos faders
  const [currentLevels, setCurrentLevels] = useState<number[]>([...(ALL_PRESETS[mode === 'BROKLIN' ? 'BROKLIN ORDER' : 'JONAH CHAOS'] || ALL_PRESETS['FLAT'])]);

  // 4. O VIGIA (Aqui estava o bug!)
  // Quando o 'mode' muda (lá no menu), isso roda IMEDIATAMENTE.
  useEffect(() => {
    const targetPreset = mode === 'BROKLIN' ? 'BROKLIN ORDER' : 'JONAH CHAOS';
    setActivePresetName(targetPreset);
    if (ALL_PRESETS[targetPreset]) {
        setCurrentLevels([...ALL_PRESETS[targetPreset]]);
    }
  }, [mode]);

  // Função de Rodar Presets
  const cyclePreset = () => {
    const currentIndex = availablePresets.indexOf(activePresetName);
    // Segurança: se não achar, volta pro zero
    const safeIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex = (safeIndex + 1) % availablePresets.length;
    
    const nextPresetName = availablePresets[nextIndex];
    setActivePresetName(nextPresetName);
    // Opcional: Se quiser que os sliders mudem sozinhos ao trocar o nome, descomente:
    // setCurrentLevels([...ALL_PRESETS[nextPresetName]]);
  };

  // Função Magnetizar (Resetar faders para o preset)
  const applyPresetToFaders = () => {
    if (ALL_PRESETS[activePresetName]) {
        setCurrentLevels([...ALL_PRESETS[activePresetName]]);
    }
  };

  // 5. LÓGICA DE ARRASTAR (DRAG & DROP) - FIX MOBILE 📱
  // Usamos useRef para acesso INSTANTÂNEO à memória (sem lag do React)
  const dragRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId); // "Gruda" o evento no elemento
    dragRef.current = index; // Gravação imediata
    calculateLevel(e.clientY, e.currentTarget, index);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>, index: number) => {
    if (dragRef.current === index) {
      e.preventDefault();
      calculateLevel(e.clientY, e.currentTarget, index);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const calculateLevel = (clientY: number, element: HTMLElement, index: number) => {
    const rect = element.getBoundingClientRect();
    const y = clientY - rect.top;
    let newPercent = 100 - ((y / rect.height) * 100);
    
    // Trava entre 0 e 100
    if (newPercent < 0) newPercent = 0;
    if (newPercent > 100) newPercent = 100;

    setCurrentLevels(prev => {
        const newLevels = [...prev];
        newLevels[index] = newPercent;
        return newLevels;
    });
  };

  // 5. LÓGICA DE ARRASTAR (MOUSE) - ALTERNATIVA PARA DESKTOP 💻
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    dragRef.current = index;
    calculateLevel(e.clientY, e.currentTarget, index);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    if (dragRef.current === index) {
      e.preventDefault();
      calculateLevel(e.clientY, e.currentTarget, index);
    }
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  // Para evitar "perder" o mouse fora do componente, o ideal é
  // adicionar o handler no documento inteiro (ou no body)
  useEffect(() => {
    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, []);

  // 6. LÓGICA DE TOQUE (TOUCH) - FIX FINAL PARA MOBILE 📱
  // Falando a língua nativa do Android/iOS
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>, index: number) => {
    if (e.cancelable) e.preventDefault(); // Impede o navegador de rolar a tela
    dragRef.current = index;
    if (e.touches.length > 0) {
        calculateLevel(e.touches[0].clientY, e.currentTarget, index);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>, index: number) => {
    if (dragRef.current === index && e.touches.length > 0) {
        if (e.cancelable) e.preventDefault(); // Garante que o scroll não atrapalhe
        calculateLevel(e.touches[0].clientY, e.currentTarget, index);
    }
  };

  // ESSA FOI A FUNÇÃO QUE FALTOU! 👇
  const handleTouchEnd = () => {
    dragRef.current = null;
  };

  return (
    <div 
      className="absolute inset-0 z-[60] flex flex-col"
      style={{ backgroundColor: colors.background }}
    >
      {/* BACKGROUND TEXTURIZADO */}
      <div 
        className="absolute inset-0 z-0 opacity-40 pointer-events-none"
        style={{ 
          backgroundImage: `url(${colors.backgroundImage})`,
          backgroundSize: 'cover',
          filter: mode === 'BROKLIN' ? 'blur(10px)' : 'sepia(1) contrast(1.5)'
        }} 
      />
      
      {/* HEADER */}
      <div className="relative z-10 flex items-center justify-between p-6 pt-8">
        <button onClick={onBack} className="p-2 rounded-full bg-black/20 text-white active:scale-90 transition-transform">
            <ArrowLeft />
        </button>
        <h2 className="text-white font-bold tracking-[0.2em]" style={{ fontFamily: colors.fontHeading }}>EQ CONSOLE</h2>
        <div className="w-10"></div>
      </div>

      {/* CONTEÚDO */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-20">
        
        {/* BOTÃO DE PRESET (DINÂMICO) */}
        <div className="flex gap-2 mb-10">
            <button 
                onClick={cyclePreset}
                className={`
                    px-6 py-3 rounded-full flex items-center gap-3 font-bold tracking-widest shadow-lg transition-all active:scale-95 min-w-[220px] justify-center
                    ${mode === 'BROKLIN' 
                        ? 'bg-cyan-500/10 border border-cyan-400 text-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.2)]' 
                        : 'bg-gradient-to-r from-red-700 to-orange-600 text-white border border-orange-500 shadow-[0_0_20px_rgba(255,69,0,0.4)]'
                    }
                `}
            >
                {/* Ícone muda conforme o nome do preset */}
                {activePresetName.includes('ORDER') && <Waves size={18} />}
                {activePresetName.includes('CHAOS') && <Zap size={18} fill="white" />}
                {!activePresetName.includes('ORDER') && !activePresetName.includes('CHAOS') && <Waves size={18} className="opacity-50"/>}
                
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

        {/* SLIDERS */}
        <div className="flex justify-between w-full h-[350px] px-2 select-none">
            {currentLevels.map((level, i) => {
                // Segurança: Se o preset atual sumiu (bug), usa 50%
                const targetLevel = ALL_PRESETS[activePresetName] ? ALL_PRESETS[activePresetName][i] : 50;
                const isMatched = Math.abs(level - targetLevel) < 3; // Gamification: Acertou o alvo?
                
                return (
                    <div 
                        key={i} 
                        className="flex flex-col items-center h-full w-14 relative group cursor-pointer touch-none" // touch-none: O Segredo! Bloqueia o scroll da tela
                        style={{ touchAction: 'none' }} // GARANTIA EXTRA: Bloqueia scroll via CSS inline
                        
                        // 1. Eventos de Ponteiro (Padrão Moderno)
                        onPointerDown={(e) => handlePointerDown(e, i)}
                        onPointerMove={(e) => handlePointerMove(e, i)}
                        onPointerUp={handlePointerUp}
                        onPointerLeave={handlePointerUp} // Segurança extra

                        // 2. Eventos de Toque (Fallback Raiz para Mobile)
                        onTouchStart={(e) => handleTouchStart(e, i)}
                        onTouchMove={(e) => handleTouchMove(e, i)}
                        onTouchEnd={handleTouchEnd}

                        // 3. Eventos de Mouse (Fallback Desktop Antigo)
                        onMouseDown={(e) => handleMouseDown(e, i)}
                        onMouseMove={(e) => handleMouseMove(e, i)}
                    >                                        

                        {/* TRILHA */}
                        <div className="absolute top-0 bottom-8 w-1.5 rounded-full bg-white/10 overflow-hidden pointer-events-none">
                            <div 
                                className="absolute bottom-0 w-full transition-all duration-150"
                                style={{ 
                                    height: `${level}%`,
                                    backgroundColor: mode === 'BROKLIN' ? colors.primary : '#ef4444',
                                    opacity: 0.5
                                }}
                            />
                        </div>

                        {/* --- GHOST DOT (O ALVO/GABARITO) --- */}
                        <div 
                            className={`
                                absolute w-4 h-4 rounded-full border-2 transition-all duration-500 pointer-events-none z-10
                                ${mode === 'BROKLIN' 
                                    ? 'border-cyan-400 bg-cyan-400/20 shadow-[0_0_10px_rgba(0,240,255,0.4)]' 
                                    : 'border-red-600 bg-red-600/20 shadow-[0_0_10px_rgba(255,0,0,0.6)]'
                                }
                                ${isMatched ? 'opacity-0 scale-150' : 'opacity-100 scale-100'} 
                            `}
                            style={{ 
                                bottom: `calc(${targetLevel}% + 22px)`, // Centralizado com o Real Dot
                            }}
                        />

                        {/* REAL DOT (O CONTROLE) */}
                        <div 
                            className={`
                                absolute w-6 h-6 bg-white rounded-full shadow-xl border-2 transition-all duration-150 pointer-events-none z-20
                                ${isMatched ? 'border-green-400 scale-110 shadow-[0_0_15px_rgba(74,222,128,0.8)]' : 'border-transparent'}
                            `}
                            style={{ 
                                bottom: `calc(${level}% + 18px)`,
                            }}
                        />
                        
                        <span className="absolute bottom-0 text-[10px] font-mono text-white/40 tracking-tighter pointer-events-none">
                            {labels[i]}
                        </span>
                    </div>
                );
            })}
        </div>
        
        <p className="mt-8 text-xs text-white/30 font-mono text-center uppercase tracking-widest">
           {mode === 'BROKLIN' ? '/// SYSTEM OPTIMIZED ///' : '/// WARNING: BASS CRITICAL ///'}
        </p>

      </div>
    </div>
  );
};

export default EqualizerScreen;