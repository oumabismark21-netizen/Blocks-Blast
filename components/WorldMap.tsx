
import React from 'react';
import { WORLD_THEMES } from '../constants';
import { WorldId, GameState } from '../types';
import { Lock, CheckCircle, ChevronRight, ArrowLeft, Trophy } from 'lucide-react';

interface WorldMapProps {
  gameState: GameState;
  onSelectWorld: (worldId: WorldId) => void;
  onBack: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({ gameState, onSelectWorld, onBack }) => {
  const worlds = Object.values(WORLD_THEMES);

  return (
    <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col p-8 animate-in slide-in-from-left duration-500 overflow-hidden">
      <div className="flex justify-between items-center mb-10">
        <div className="flex flex-col">
          <h1 className="text-4xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            WORLDS
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">Select Adventure</p>
        </div>
        <button 
          onClick={onBack}
          className="bg-white/5 p-4 rounded-3xl hover:bg-white/10 active:scale-90 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pb-20 -mx-2 px-2 scroll-smooth">
        {worlds.map((world, index) => {
          const isUnlocked = gameState.highScore >= world.requirement;
          const isCurrent = gameState.currentWorld === world.id;

          return (
            <div 
              key={world.id}
              onClick={() => isUnlocked && onSelectWorld(world.id)}
              className={`relative overflow-hidden p-8 rounded-[32px] border-[3px] transition-all duration-300 ${
                isUnlocked 
                  ? 'border-white/10 border-emerald-500/50 bg-slate-900/50 cursor-pointer hover:bg-slate-900 scale-100 hover:scale-[1.02] shadow-xl' 
                  : 'border-white/5 bg-slate-950 opacity-50 grayscale'
              }`}
            >
              <div className="flex justify-between items-center relative z-10">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-black tracking-tight">{world.name}</h2>
                    {isCurrent && <span className="bg-emerald-500 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-emerald-500/30">Active</span>}
                  </div>
                  <p className="text-white/40 text-xs font-bold uppercase tracking-wider">
                    {isUnlocked ? 'Region Mastered' : `Unlock at ${world.requirement.toLocaleString()} PTS`}
                  </p>
                </div>
                {isUnlocked ? (
                  <div className="bg-emerald-500/10 p-4 rounded-2xl">
                    <CheckCircle className="text-emerald-500" size={24} />
                  </div>
                ) : (
                  <div className="bg-white/5 p-4 rounded-2xl">
                    <Lock className="text-white/20" size={24} />
                  </div>
                )}
              </div>
              
              <div className="mt-8 flex gap-2">
                 <div className={`h-1.5 w-16 rounded-full ${world.accent} shadow-lg shadow-${world.accent.split('-')[1]}-500/50`} />
                 <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full ${world.accent} opacity-20`} style={{ width: isUnlocked ? '100%' : '0%' }} />
                 </div>
              </div>

              <div className={`absolute -right-20 -bottom-20 w-40 h-40 rounded-full blur-[80px] opacity-20 ${world.accent}`} />
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 p-6 rounded-[32px] border-2 border-white/5 mt-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
           <Trophy className="text-amber-400" />
           <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/30">Master Score</span>
              <span className="text-xl font-black">{gameState.highScore.toLocaleString()}</span>
           </div>
        </div>
        <div className="text-white/20 text-[10px] font-black uppercase tracking-widest">Global Rank: #--</div>
      </div>
    </div>
  );
};
