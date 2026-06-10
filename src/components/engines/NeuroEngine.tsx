import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, BrainCircuit, Zap, Download, Play, AlertTriangle } from 'lucide-react';
import { exportToCSV } from '@/src/lib/exportUtils';

const generateData = (timeOffset: number) => {
  const data = [];
  let basePain = 60;
  let baseAnesthesia = 20;

  for (let i = 0; i < 20; i++) {
    const time = i + timeOffset;
    basePain = Math.max(10, basePain - (Math.random() * 5) + (time > 10 ? Math.random() * 10 : 0));
    baseAnesthesia = Math.max(0, baseAnesthesia - Math.random() * 3);

    data.push({
      time: `T+${time}m`,
      painIndex: Math.round(basePain),
      anesthesiaDepth: Math.round(baseAnesthesia),
      nerveResponse: Math.round(Math.random() * 20 + 40),
    });
  }
  return data;
};

export function NeuroEngine() {
  const [data, setData] = useState(generateData(0));
  
  // Event state
  const [eventType, setEventType] = useState('Seizure Onset');
  const [duration, setDuration] = useState(10);
  const [severity, setSeverity] = useState(5);
  const [region, setRegion] = useState('Global');
  
  const [activeEvent, setActiveEvent] = useState<{
    type: string;
    severity: number;
    ticksRemaining: number;
  } | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => {
        const newData = [...prev.slice(1)];
        const last = prev[prev.length - 1];
        const newTime = parseInt(last.time.replace('T+', '').replace('m', '')) + 1;
        
        let newPain = last.painIndex;
        let newAnesthesia = last.anesthesiaDepth;
        let newNerve = Math.round(Math.random() * 20 + 40);

        setActiveEvent((currentEvent) => {
          if (currentEvent && currentEvent.ticksRemaining > 0) {
            const severityFactor = currentEvent.severity / 10;
            
            if (currentEvent.type === 'Seizure Onset') {
              newPain += 8 * severityFactor;
              newAnesthesia = Math.max(0, newAnesthesia - 5 * severityFactor);
              newNerve = Math.min(100, newNerve + 40 * severityFactor);
            } else if (currentEvent.type === 'Stroke Ischemia') {
              newPain += 3 * severityFactor;
              newAnesthesia += 2 * severityFactor;
              newNerve = Math.max(0, newNerve - 25 * severityFactor);
            } else if (currentEvent.type === 'Anesthesia Overdose') {
              newPain = Math.max(0, newPain - 8 * severityFactor);
              newAnesthesia = Math.min(100, newAnesthesia + 15 * severityFactor);
              newNerve = Math.max(0, newNerve - 15 * severityFactor);
            }
            
            return { ...currentEvent, ticksRemaining: currentEvent.ticksRemaining - 1 };
          } else {
            // Normal drift
            newPain += (Math.random() * 4 - 2);
            newAnesthesia = Math.max(0, newAnesthesia - 0.5);
            return null;
          }
        });

        newData.push({
          time: `T+${newTime}m`,
          painIndex: Math.max(0, Math.min(100, Math.round(newPain))),
          anesthesiaDepth: Math.max(0, Math.min(100, Math.round(newAnesthesia))),
          nerveResponse: Math.round(newNerve),
        });

        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const triggerEvent = () => {
    setActiveEvent({
      type: eventType,
      severity: severity,
      // Assume 1 tick = 2 seconds, so duration in seconds / 2 = ticks
      ticksRemaining: Math.ceil(duration / 2)
    });
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold uppercase tracking-tighter text-cyan-400">C: Neural Pathophysiology</h2>
          <p className="text-[10px] uppercase font-bold text-slate-500">Real-time prediction of nervous system response to anesthesia and surgical trauma.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportToCSV('neuro_sim_data', data)} className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 transition-colors rounded text-[9px] font-bold text-slate-300 uppercase tracking-widest">
            <Download className="w-3 h-3" /> Export
          </button>
          <span className="text-[9px] bg-cyan-400/10 text-cyan-400 px-2 py-1 rounded border border-cyan-400/20 font-bold tracking-widest">NEURO-MODULATORY</span>
        </div>
      </div>

      <div className="flex gap-4 h-32 flex-shrink-0">
        {/* Top KPI Cards */}
        <div className="flex-1 bg-[#0A0F1C] p-6 rounded-xl border border-slate-800/80 flex flex-col justify-center relative overflow-hidden shadow-lg group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity className="w-16 h-16 text-red-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-red-500" />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Pain Index (VAS)</p>
            </div>
            <span className="text-[9px] text-red-500/50 font-mono tracking-widest">SIMULATED</span>
          </div>
          <div className="flex items-baseline gap-2 mt-auto relative z-10">
            <span className="text-5xl font-bold text-slate-200 tracking-tighter leading-none font-mono">{data[data.length - 1].painIndex}</span>
            <span className="text-xs text-slate-600 font-mono">/100</span>
          </div>
        </div>

        <div className="flex-1 bg-[#0A0F1C] p-6 rounded-xl border border-slate-800/80 flex flex-col justify-center relative overflow-hidden shadow-lg group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <BrainCircuit className="w-16 h-16 text-cyan-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-cyan-500" />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Anesthesia (BIS)</p>
            </div>
            <span className="text-[9px] text-cyan-500/50 font-mono tracking-widest">EEG DERIVED</span>
          </div>
          <div className="flex items-baseline gap-2 mt-auto relative z-10">
            <span className="text-5xl font-bold text-slate-200 tracking-tighter leading-none font-mono">{data[data.length - 1].anesthesiaDepth}</span>
          </div>
        </div>

        <div className="flex-1 bg-[#0A0F1C] p-6 rounded-xl border border-slate-800/80 flex flex-col justify-center relative overflow-hidden shadow-lg group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
             <Zap className="w-16 h-16 text-fuchsia-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
             <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-fuchsia-500" />
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Conductivity</p>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-auto relative z-10">
            <span className="text-5xl font-bold text-slate-200 tracking-tighter leading-none font-mono">{data[data.length - 1].nerveResponse}</span>
            <span className="text-xs text-slate-600 font-mono uppercase">m/s</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex gap-4 min-h-0 mt-2">
        {/* Left Side: Controls */}
        <div className="w-72 bg-[#0A0F1C] rounded-xl border border-slate-800/80 overflow-y-auto flex flex-col p-5 shadow-lg">
          <h3 className="text-xs font-bold uppercase tracking-tighter text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
            <AlertTriangle className="w-4 h-4" /> Event Triggers
          </h3>
          
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Event Type</label>
              <select 
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="Seizure Onset">Seizure Onset</option>
                <option value="Stroke Ischemia">Stroke Ischemia</option>
                <option value="Anesthesia Overdose">Anesthesia Overdose</option>
              </select>
            </div>
            
            <div>
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Duration (Seconds)</label>
              <input 
                type="number"
                min="2"
                max="60"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
            
            <div>
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1 flex justify-between">
                <span>Severity (1-10)</span>
                <span className="text-cyan-400">{severity}</span>
              </label>
              <input 
                type="range"
                min="1"
                max="10"
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
            
            <div>
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Affected Brain Regions</label>
              <select 
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="Global">Global</option>
                <option value="Frontal Lobe">Frontal Lobe</option>
                <option value="Temporal Lobe">Temporal Lobe</option>
                <option value="Parietal Lobe">Parietal Lobe</option>
                <option value="Occipital Lobe">Occipital Lobe</option>
                <option value="Brainstem">Brainstem</option>
              </select>
            </div>
            
            <button 
              onClick={triggerEvent}
              disabled={!!activeEvent}
              className={`mt-2 w-full font-bold uppercase tracking-widest text-[10px] rounded-md py-2 px-4 flex items-center justify-center gap-2 transition-colors border ${activeEvent ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed' : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50 hover:bg-cyan-500/30'}`}
            >
              {activeEvent ? 'Event Active...' : <><Play className="w-3 h-3" /> Trigger Simulation</>}
            </button>
          </div>
        </div>

        {/* Right Side: Charts */}
        <div className="flex-1 flex flex-col gap-4 min-h-0 relative">
          {/* Pain Chart */}
          <div className="flex-1 bg-[#030812] p-5 rounded-xl border border-slate-800/80 flex flex-col min-h-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-tighter text-red-400">Pain Metrics & Conductivity</h3>
              {activeEvent && (
                <span className="text-[9px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded border border-red-500/30 uppercase tracking-widest animate-pulse font-bold">
                  {activeEvent.type} ACTIVE
                </span>
              )}
            </div>
            <div className="flex-1 w-full min-h-0 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '4px' }}
                    itemStyle={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#64748b', marginBottom: '8px', fontFamily: 'monospace', fontSize: '10px' }}
                  />
                  <Line type="monotone" dataKey="painIndex" name="Pain (VAS)" stroke="#ef4444" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#ef4444' }} />
                  <Line type="monotone" dataKey="nerveResponse" name="Conductivity" stroke="#d946ef" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Anesthesia Chart */}
          <div className="flex-1 bg-[#030812] p-5 rounded-xl border border-slate-800/80 flex flex-col min-h-0 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-tighter text-cyan-400">Anesthesia Depth (BIS)</h3>
            </div>
            <div className="flex-1 w-full min-h-0 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAnes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '4px' }}
                    itemStyle={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#64748b', marginBottom: '8px', fontFamily: 'monospace', fontSize: '10px' }}
                  />
                  <Area type="monotone" dataKey="anesthesiaDepth" name="BIS Depth" stroke="#06b6d4" fillOpacity={1} fill="url(#colorAnes)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

