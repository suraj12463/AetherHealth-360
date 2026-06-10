import React, { useState } from 'react';
import { Sidebar, EngineType } from './components/layout/Sidebar';
import { PatientHeader } from './components/layout/PatientHeader';
import { SurgicalEngine } from './components/engines/SurgicalEngine';
import { PharmaEngine } from './components/engines/PharmaEngine';
import { NeuroEngine } from './components/engines/NeuroEngine';
import { LogisticsEngine } from './components/engines/LogisticsEngine';

export default function App() {
  const [activeEngine, setActiveEngine] = useState<EngineType>('surgical');

  return (
    <div className="flex h-screen w-full bg-[#020617] text-slate-300 font-sans overflow-hidden">
      <Sidebar activeEngine={activeEngine} onChange={setActiveEngine} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <PatientHeader />
        
        <div className="flex-1 w-full relative overflow-y-auto overflow-x-hidden p-6 gap-4">
          {activeEngine === 'surgical' && <SurgicalEngine />}
          {activeEngine === 'pharma' && <PharmaEngine />}
          {activeEngine === 'neuro' && <NeuroEngine />}
          {activeEngine === 'logistics' && <LogisticsEngine />}
        </div>

        <div className="border-t border-slate-800 bg-[#020617] p-2 flex justify-between items-center text-[9px] text-slate-600 font-mono uppercase tracking-widest px-6 shrink-0 z-10 relative shadow-[0_-10px_20px_rgba(2,6,23,1)]">
          <p>AetherHealth Global Medical Simulation Platform • High-Fidelity Research Build</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Validated Models</span>
            <span>World Standard Accuracy Level 4</span>
          </div>
        </div>
      </main>
    </div>
  );
}
