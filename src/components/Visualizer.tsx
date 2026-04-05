import React, { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface VisualizerProps {
  isPlaying: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ isPlaying }) => {
  const { mode, colors } = useTheme();
  const BAR_COUNT = 20;
  // Começa baixinho (5%)
  const [heights, setHeights] = useState<number[]>(new Array(BAR_COUNT).fill(5));

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying) {
      // Atualiza a cada 80ms para um efeito frenético mas fluido
      interval = setInterval(() => {
        setHeights(Array.from({ length: BAR_COUNT }, () => Math.floor(Math.random() * 85) + 10));
      }, 80);
    } else {
      // Reseta para o chão quando pausa
      setHeights(new Array(BAR_COUNT).fill(5));
    }

    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="w-full h-[60px] flex items-end justify-between gap-1 px-4 opacity-90 pointer-events-none select-none my-2">
      {heights.map((height, i) => (
        <div
          key={i}
          className="w-full transition-all duration-100 ease-linear"
          style={{
            height: `${height}%`,
            // Broklin: Ciano Neon | Jonah: Laranja Industrial
            backgroundColor: mode === 'BROKLIN' ? colors.primary : '#ff3300',
            // Broklin: Glow Suave | Jonah: Sem glow, seco
            boxShadow: mode === 'BROKLIN' ? `0 0 10px ${colors.primary}, 0 0 20px ${colors.primary}` : 'none',
            borderRadius: mode === 'BROKLIN' ? '2px 2px 0 0' : '0',
            // Jonah: Glitch de opacidade aleatória
            opacity: mode === 'JONAH' ? (Math.random() > 0.7 ? 0.4 : 1) : 1,
            // Jonah: Glitch de posição (Jitter)
            transform: mode === 'JONAH' && isPlaying && Math.random() > 0.8 ? `translateX(${Math.random() * 4 - 2}px)` : 'none'
          }}
        />
      ))}
    </div>
  );
};

export default Visualizer;