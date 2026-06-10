import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { BedDouble, AlertCircle, Play, Loader2, Workflow, Download } from 'lucide-react';
import { exportToCSV } from '@/src/lib/exportUtils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const baselineData = [
  { day: 'Day 1', icuBeds: 45, wardBeds: 180, totalCapacity: 50 },
  { day: 'Day 2', icuBeds: 48, wardBeds: 185, totalCapacity: 50 },
  { day: 'Day 3', icuBeds: 49, wardBeds: 190, totalCapacity: 50 },
  { day: 'Day 4', icuBeds: 46, wardBeds: 188, totalCapacity: 50 },
  { day: 'Day 5', icuBeds: 44, wardBeds: 182, totalCapacity: 50 },
];

const projectedData = [
  { day: 'Day 1', icuBeds: 45, wardBeds: 180, totalCapacity: 50 },
  { day: 'Day 2', icuBeds: 48, wardBeds: 185, totalCapacity: 50 },
  { day: 'Day 3', icuBeds: 50, wardBeds: 190, totalCapacity: 50 }, // Over capacity event triggered
  { day: 'Day 4', icuBeds: 52, wardBeds: 188, totalCapacity: 50 }, // Overflow
  { day: 'Day 5', icuBeds: 51, wardBeds: 182, totalCapacity: 50 },
];

export function LogisticsEngine() {
  const [daysDelayed, setDaysDelayed] = useState(2);
  const [isSimulated, setIsSimulated] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setIsSimulated(true);
    setLoading(true);
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `AETHER360 Hospital Logistics Simulation:
Patient ID-7X-992A has encountered a surgical complication causing a ${daysDelayed}-day delay in ICU discharge.
The hospital's ICU capacity is 50 beds. Currently operating at 96% utilization.

Analyze the "Butterfly Effect" on hospital operations.
1. Immediate impact on incoming trauma/surgical patients.
2. Knock-on effects to step-down wards and staff allocation.
3. Financial/Operational recommendations to mitigate the bottleneck.
Format as 3 concise bullet points or short paragraphs. Focus strictly on hospital logistics.`,
      });

      setAiAnalysis(response.text);
    } catch (e) {
      setAiAnalysis("Simulation analysis failed. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = isSimulated ? projectedData : baselineData;

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold uppercase tracking-tighter text-fuchsia-400">D: Logistics Twin</h2>
          <p className="text-[10px] uppercase font-bold text-slate-500">Simulate macroscopic 'Butterfly Effect' on hospital capacity.</p>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={() => exportToCSV('logistics_sim_data', chartData.map(d => ({ ...d, configuredDelay: daysDelayed, aiAnalysis: aiAnalysis ? 'Generated' : 'None' })))} className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 transition-colors rounded text-[9px] font-bold text-slate-300 uppercase tracking-widest">
            <Download className="w-3 h-3" /> Export
          </button>
          <span className="text-[9px] bg-fuchsia-400/10 text-fuchsia-400 px-2 py-1 rounded border border-fuchsia-400/20 font-bold tracking-widest">RESOURCE MAPPING</span>
        </div>
      </div>

      <div className="flex flex-1 gap-4 min-h-0">
        
        {/* Left Side: Setup & AI Analysis */}
        <div className="w-1/3 flex flex-col gap-4">
          
          <div className="bg-[#0A0F1C] p-5 rounded-xl border border-slate-800/80 flex flex-col gap-4 shadow-lg top-glow">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 pb-3 flex items-center gap-2"><Workflow className="w-4 h-4 text-fuchsia-400" /> Event Trigger</h3>
            
            <div className="flex flex-col gap-2 mt-2">
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">ICU Delay (Days)</label>
              <div className="flex items-center gap-4 bg-slate-950 p-3 rounded border border-slate-800">
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={daysDelayed}
                  onChange={(e) => setDaysDelayed(parseInt(e.target.value))}
                  className="flex-1 accent-fuchsia-500"
                />
                <span className="font-light text-2xl text-slate-200 w-8 text-center">{daysDelayed}</span>
              </div>
            </div>

            <button 
              onClick={runSimulation}
              disabled={loading}
              className="w-full mt-2 bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/30 font-bold uppercase tracking-widest text-[10px] rounded-md py-3 px-4 flex items-center justify-center gap-2 hover:bg-fuchsia-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
              {loading ? 'CRUNCHING LOGISTICS MODEL...' : 'SIMULATE BUTTERFLY EFFECT'}
            </button>
          </div>

          <div className={`flex-1 p-5 rounded-xl border transition-colors duration-500 shadow-lg ${isSimulated ? 'bg-red-950/20 border-red-900/50' : 'bg-[#0A0F1C] border-slate-800/80'} overflow-y-auto flex flex-col gap-3`}>
            {isSimulated ? (
              <>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-400 border-b border-fuchsia-500/20 pb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Operations Analysis
                </h3>
                {loading ? (
                   <div className="flex-1 flex items-center justify-center text-slate-500 gap-2 text-xs font-mono uppercase tracking-widest">
                     <Loader2 className="w-4 h-4 animate-spin" /> Gathering variables...
                   </div>
                ) : (
                  <div className="text-xs text-slate-300 font-mono leading-relaxed space-y-3 mt-2 prose prose-invert max-w-none" 
                       dangerouslySetInnerHTML={{ __html: aiAnalysis?.replace(/\n\n/g, '</p><p class="mb-2">').replace(/\*\*(.*?)\*\*/g, '<strong class="text-fuchsia-300">$1</strong>') || '' }} />
                )}
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-3">
                <BedDouble className="w-8 h-8 opacity-20" />
                <p className="text-[10px] text-center font-bold uppercase tracking-widest leading-relaxed">CONFIGURE EVENT TRIGGER<br/><span className="text-slate-700 font-normal">RUN LOGISTICS SIMULATION TO PREDICT CAPACITY</span></p>
              </div>
            )}
          </div>
          
        </div>

        {/* Right Side: Charts */}
        <div className="flex-1 bg-[#030812] rounded-xl border border-slate-800/80 flex flex-col min-h-0 overflow-hidden shadow-[inset_0_2px_20px_rgba(0,0,0,0.5)]">
           <div className="p-4 border-b border-slate-800/80 bg-slate-950/50">
            <h3 className="text-xs font-bold uppercase tracking-tighter text-fuchsia-400">ICU Bed Utilization</h3>
          </div>
          
          <div className="flex-1 p-6 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#475569" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} domain={[0, 60]} />
                <Tooltip 
                  cursor={{ fill: 'rgba(30, 41, 59, 0.5)' }}
                  contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '4px' }}
                  itemStyle={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 'bold' }}
                  labelStyle={{ color: '#64748b', marginBottom: '8px', fontFamily: 'monospace', fontSize: '10px' }}
                />
                <Legend iconType="square" wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', paddingTop: '10px', textTransform: 'uppercase', color: '#64748b' }} />
                <ReferenceLine y={50} label={{ position: 'top', value: 'MAX CAPACITY [50]', fill: '#ef4444', fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold' }} stroke="#ef4444" strokeDasharray="3 3" />
                
                <Bar 
                  dataKey="icuBeds" 
                  name="Occupied ICU Beds" 
                  fill="#d946ef" 
                  radius={[2, 2, 0, 0]} 
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.icuBeds > 50 ? '#ef4444' : '#d946ef'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
