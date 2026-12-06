// @ts-nocheck
import React from 'react';
import { MousePointer2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * Botão discreto que ativa o efeito "enxame de cursores" (DA Swarm, MIT).
 * O script (carregado no __root.tsx) fica inerte até a URL ter ?swarm
 * ou até o clique num elemento com o atributo data-swarm-toggle.
 */
export const SwarmToggle: React.FC<{ visible: boolean }> = ({ visible }) => {
  const { isDark } = useTheme();

  if (!visible) return null;

  return (
    <button
      type="button"
      data-swarm-toggle=""
      aria-label="Ver os agentes construindo"
      title="Ver os agentes construindo"
      className={`fixed bottom-4 right-4 z-[70] flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-lg backdrop-blur transition hover:scale-105 active:scale-95 cursor-pointer ${
        isDark
          ? 'border-emerald-400/40 bg-[#00101c]/85 text-emerald-300 hover:border-emerald-300 hover:text-emerald-200'
          : 'border-emerald-600/40 bg-white/85 text-emerald-700 hover:border-emerald-500 hover:text-emerald-600'
      }`}
    >
      <MousePointer2 className="h-3.5 w-3.5" />
      <span>Ver os agentes construindo</span>
    </button>
  );
};
