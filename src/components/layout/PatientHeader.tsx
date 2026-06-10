import React from 'react';
import { Fingerprint, Dna, Activity } from 'lucide-react';

export function PatientHeader() {
  return (
    <header className="flex justify-between items-center bg-[#020617] border-b border-slate-800 pb-4 pt-4 px-6 shrink-0 relative z-10">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600/10 border border-indigo-500/30 rounded flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.15)] relative overflow-hidden">
          <div className="absolute inset-0 bg-indigo-500/20 animate-pulse mix-blend-overlay"></div>
          <Dna className="text-indigo-400 w-5 h-5 relative z-10" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight uppercase flex items-center gap-2">
            Patient ID: <span className="text-indigo-400 font-medium">PATIENT_EV_7721_BETA</span>
            <span className="px-1.5 py-0.5 rounded-sm bg-indigo-500/20 text-indigo-300 text-[8px] font-mono border border-indigo-500/30 tracking-widest">VERIFIED</span>
          </h1>
          <div className="flex gap-4 text-[10px] text-slate-400 font-mono tracking-widest mt-1">
             <span className="flex items-center gap-1"><span className="text-slate-600">GENO:</span> <span className="text-slate-200">CYP2C19 *1/*2</span></span>
             <span className="flex items-center gap-1"><span className="text-slate-600">AGE:</span> <span className="text-slate-200">42</span></span>
             <span className="flex items-center gap-1"><span className="text-slate-600">SEX:</span> <span className="text-slate-200">M</span></span>
          </div>
        </div>
      </div>
      <div className="flex gap-8 text-right">
        <div className="flex flex-col items-end justify-center pr-6 border-r border-slate-800">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">World Standard Accuracy</p>
          </div>
          <p className="text-[8px] text-slate-500 font-mono uppercase tracking-widest">Global Medical Data Grid Sync: OK</p>
        </div>
        <div className="min-w-[100px]">
          <p className="text-[9px] text-slate-500 font-mono uppercase font-semibold mb-0.5 tracking-wider">Tension State</p>
          <p className="text-sm font-mono text-amber-400 font-bold">120/80 <span className="text-[9px] text-amber-400/50">mmHg</span></p>
        </div>
        <div className="min-w-[100px]">
          <p className="text-[9px] text-slate-500 font-mono uppercase font-semibold mb-0.5 tracking-wider">Sim Time</p>
          <p className="text-sm font-mono text-emerald-400 font-bold tracking-tighter">T+ 00:00:00</p>
        </div>
      </div>
    </header>
  );
}
