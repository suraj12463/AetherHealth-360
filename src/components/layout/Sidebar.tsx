import React from 'react';
import { Activity, Beaker, Brain, HeartPulse, Building2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type EngineType = 'surgical' | 'pharma' | 'neuro' | 'logistics';

interface SidebarProps {
  activeEngine: EngineType;
  onChange: (engine: EngineType) => void;
}

export function Sidebar({ activeEngine, onChange }: SidebarProps) {
  const items = [
    { id: 'surgical', icon: HeartPulse, label: 'Surgical Metaverse' },
    { id: 'pharma', icon: Beaker, label: 'Pharma Sandbox' },
    { id: 'neuro', icon: Brain, label: 'Neuro Pathophysiology' },
    { id: 'logistics', icon: Building2, label: 'Hospital Logistics' },
  ] as const;

  return (
    <aside className="w-64 bg-[#050B14] border-r border-slate-800/80 h-full flex flex-col pt-6 pb-4 shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-20">
      <div className="flex items-center gap-3 w-full px-6 border-b border-indigo-900/30 pb-6 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-700 rounded-lg flex items-center justify-center font-bold text-white text-xl shadow-[0_0_15px_rgba(79,70,229,0.3)]">A</div>
        <div className="flex flex-col">
          <h1 className="text-white font-bold tracking-tight uppercase text-[15px] leading-tight">AetherHealth<br/><span className="text-indigo-400 font-medium">360</span></h1>
        </div>
      </div>
      
      <nav className="w-full flex-1 flex flex-col gap-1.5 px-3 overflow-y-auto">
        <p className="px-3 text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-2 flex items-center gap-2">
           <span className="w-1.5 h-1.5 bg-slate-600 rounded-sm"></span> Simulation Engines
        </p>
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-300 text-[11px] font-bold tracking-widest uppercase group relative overflow-hidden",
              activeEngine === item.id 
                ? "bg-indigo-950/40 text-indigo-300 border border-indigo-500/30 shadow-inner" 
                : "text-slate-500 hover:bg-slate-900/60 hover:text-slate-300 border border-transparent"
            )}
          >
            {activeEngine === item.id && (
               <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></div>
            )}
            <item.icon className={cn("w-4 h-4 transition-colors", activeEngine === item.id ? "text-indigo-400" : "text-slate-600 group-hover:text-slate-400")} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="w-full px-4 mt-auto">
        <div className="mt-4 flex gap-3 text-[10px] font-mono bg-[#0A0F1C] p-4 rounded-xl border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] flex-col relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-70"></div>
          <div className="flex items-center gap-2 border-b border-slate-800/50 pb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            <span className="text-slate-300 uppercase tracking-wider font-bold">Global Link: ACTIVE</span>
          </div>
          <div className="text-slate-400 text-[9px] flex justify-between items-center mt-1">
            <span className="text-indigo-400">CALIBRATION: 99.9%</span>
            <span className="bg-indigo-500/20 px-1.5 py-0.5 border border-indigo-500/30 rounded text-indigo-300 tracking-widest">ISO-STD</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
