import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Pill, Beaker, Play, Loader2, Dna, Download, Network, Activity } from 'lucide-react';
import { exportToCSV } from '@/src/lib/exportUtils';
import { PathwayGraph, PathwayLink } from './PathwayGraph';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function PharmaEngine() {
  const [medInput, setMedInput] = useState('');
  const [medications, setMedications] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [pathways, setPathways] = useState<PathwayLink[]>([]);
  const [kinetics, setKinetics] = useState<any[]>([]);
  const [kineticKeys, setKineticKeys] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'text' | 'graph' | 'ai' | 'kinetics'>('text');
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [simDuration, setSimDuration] = useState<number>(72);

  const [cyp2c19, setCyp2c19] = useState('*1/*2 (POOR)');
  const [cyp2d6, setCyp2d6] = useState('*1/*1 (EXTENSIVE)');

  const handleAddMed = () => {
    if (medInput.trim() && !medications.includes(medInput.trim())) {
      setMedications([...medications, medInput.trim()]);
      setMedInput('');
    }
  };

  const removeMed = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const simulateDDI = async () => {
    let currentMeds = [...medications];
    if (medInput.trim() && !medications.includes(medInput.trim())) {
      currentMeds.push(medInput.trim());
      setMedications(currentMeds);
      setMedInput('');
    }

    if (currentMeds.length === 0) return;
    setLoading(true);
    setResult(null);
    setAiInsights(null);
    setPathways([]);
    setKinetics([]);
    setKineticKeys([]);
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: `Patient Profile:
Age: 42, Gender: M, Weight: 85kg
Genotype: CYP2C19 ${cyp2c19}, CYP2D6 ${cyp2d6}
Current Meds: Aspirin 81mg, Atorvastatin 40mg

Simulate adding: ${currentMeds.join(', ')}.
Consider genomic factors, especially the provided genotypes for CYP2C19 and CYP2D6. Focus on clinical pharmacological impacts and Drug-Drug-Gene interactions.
Provide a world-standard, high-accuracy, precision metabolic output. Use advanced clinical terminology and precise scientific data.
Include granular detail on the specific metabolic pathways affected by the drug interactions, and include a confidence score (0.0 to 1.0) for each predicted interaction within the pathway array.
For the aiInsightsHtml, provide a highly structured HTML output with distinct sections. Use <h4> headings for "Potential Contraindications", "Dosage Recommendations", "ADR Predictions", and "Synergistic Effects". Based on the genomic profile (CYP2C19, CYP2D6), current medications, and simulated drug interactions: 1) Suggest precise dosage modifications, 2) Predict potential ADRs with a likelihood percentage, 3) Analyze potential synergistic effects with a confidence score. Use clear, actionable HTML formatting like <ul>, <li>, and semantic tags for consistency.
IMPORTANT: Return ONLY a valid JSON object. Do not include markdown code blocks. The JSON must match this structure exactly:
{
  "summaryHtml": "String of HTML formatted clinical analysis with paragraph tags and strong tags",
  "pathways": [
    { "source": "Drug Name", "target": "Enzyme or Drug", "type": "string describing interaction", "confidence": 0.95 }
  ],
  "pharmacokinetics": [
    { "timeHour": 0, "Aspirin": 100, "Atorvastatin": 100 }
  ],
  "aiInsightsHtml": "Detailed HTML string with potential contraindications, synergistic effects, and personalized dosage adjustments."
}
For the pharmacokinetics tracking simulate ${simDuration} hours. Dynamically adjust pharmacokinetic parameters like half-life and clearance rate based on the patient's genotypes. Include exactly ${simDuration + 1} items in the pharmacokinetics array for timeHour 0 through ${simDuration}. For the dynamic keys, provide the estimated concentration percentage (100 to 0) for each current and added medication simulating half-life clearance over ${simDuration} hours.`
      });

      const responseText = response.text || '{}';
      const cleanJson = responseText.replace(/```json/gi, '').replace(/```/gi, '').trim();
      const parsed = JSON.parse(cleanJson);
      setResult(parsed.summaryHtml || "No summary provided.");
      setAiInsights(parsed.aiInsightsHtml || "No AI insights provided.");
      setPathways(parsed.pathways || []);
      
      const pkData = parsed.pharmacokinetics || [];
      setKinetics(pkData);
      if (pkData.length > 0) {
        setKineticKeys(Object.keys(pkData[0]).filter(k => k !== 'timeHour'));
      }
    } catch (e) {
      console.error(e);
      setResult("Simulation failed. Please check AI connection. Be sure the model returns valid JSON.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold uppercase tracking-tighter text-emerald-400">B: Pharmacological Sandbox</h2>
          <p className="text-[10px] uppercase font-bold text-slate-500">Drug-Drug-Gene Interaction (DDGI) biochemistry simulation.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportToCSV('pharma_sim_data', [{ time: new Date().toISOString(), addedMedications: medications.join(', '), aiOutput: result || 'No simulation run' }])} className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 transition-colors rounded text-[9px] font-bold text-slate-300 uppercase tracking-widest">
            <Download className="w-3 h-3" /> Export
          </button>
          <span className="text-[9px] bg-emerald-400/10 text-emerald-400 px-2 py-1 rounded border border-emerald-400/20 font-bold tracking-widest">BIOCHEM SYNC</span>
        </div>
      </div>

      <div className="flex flex-1 gap-4 min-h-0">
        
        {/* Left Side: Inputs */}
        <div className="w-1/3 flex flex-col gap-4">
          <div className="bg-[#0A0F1C] p-4 rounded-xl border border-slate-800/80 flex flex-col gap-4 shadow-lg top-glow">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2 flex items-center gap-2"><Dna className="w-3 h-3 text-emerald-400" /> Genomic Pre-conditions</h3>
            <div className="grid grid-cols-2 gap-2 text-[10px] uppercase font-mono tracking-tighter text-slate-300">
               <div className="bg-slate-950 p-2 rounded border border-slate-800 flex flex-col gap-1">
                 <p className="text-slate-500">CYP2C19</p>
                 <select value={cyp2c19} onChange={(e) => setCyp2c19(e.target.value)} className="bg-slate-900 border border-slate-700 rounded text-emerald-400 focus:outline-none focus:border-emerald-500 py-0.5">
                   <option value="*1/*1 (NORMAL)">*1/*1 (NORMAL)</option>
                   <option value="*1/*2 (POOR)">*1/*2 (POOR)</option>
                   <option value="*17/*17 (RAPID)">*17/*17 (RAPID)</option>
                 </select>
               </div>
               <div className="bg-slate-950 p-2 rounded border border-slate-800 flex flex-col gap-1">
                 <p className="text-slate-500">CYP2D6</p>
                 <select value={cyp2d6} onChange={(e) => setCyp2d6(e.target.value)} className="bg-slate-900 border border-slate-700 rounded text-slate-300 focus:outline-none focus:border-slate-500 py-0.5">
                   <option value="*1/*1 (EXTENSIVE)">*1/*1 (EXTENSIVE)</option>
                   <option value="*4/*4 (POOR)">*4/*4 (POOR)</option>
                   <option value="*1xN (ULTRA-RAPID)">*1xN (ULTRA-RAPID)</option>
                 </select>
               </div>
            </div>
            
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2 flex items-center gap-2 mt-2"><Pill className="w-3 h-3 text-emerald-400" /> Current Regimen</h3>
            <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] uppercase font-mono tracking-tighter text-slate-400 space-y-1">
               <p>Aspirin 81mg <span className="text-slate-600">(DAILY)</span></p>
               <p>Atorvastatin 40mg <span className="text-slate-600">(DAILY)</span></p>
            </div>
          </div>

          <div className="bg-[#0A0F1C] p-4 rounded-xl border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)] flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/30 to-emerald-500/0"></div>
            <h3 className="text-xs font-bold uppercase tracking-tighter text-emerald-400">Propose Intervention</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Simulation Duration</label>
              <select 
                value={simDuration}
                onChange={(e) => setSimDuration(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors font-mono mb-2"
              >
                <option value={12}>12 Hours</option>
                <option value={24}>24 Hours</option>
                <option value={48}>48 Hours</option>
                <option value={72}>72 Hours</option>
              </select>

              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Compound Name & Dose</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="e.g. Clopidogrel 75mg"
                  value={medInput}
                  onChange={(e) => setMedInput(e.target.value)}
                  className="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors uppercase font-mono placeholder:text-slate-700"
                  onKeyDown={(e) => { if(e.key === 'Enter') handleAddMed(); }}
                />
                <button onClick={handleAddMed} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 rounded text-xs font-bold transition-colors">
                  ADD
                </button>
              </div>

              {medications.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {medications.map((med, idx) => (
                    <div key={idx} className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono px-2 py-1 rounded flex items-center gap-1">
                      <span>{med}</span>
                      <button onClick={() => removeMed(idx)} className="text-emerald-500 hover:text-emerald-300 ml-1 font-bold">
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button 
              onClick={simulateDDI}
              disabled={loading || (medications.length === 0 && !medInput.trim())}
              className="w-full mt-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 font-bold uppercase tracking-widest text-[10px] rounded-md py-2 px-4 flex items-center justify-center gap-2 hover:bg-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
              {loading ? 'ANALYZING PATHWAYS...' : 'RUN METABOLIC SIMULATION'}
            </button>
          </div>
        </div>

        {/* Right Side: Simulation Results */}
        <div className="flex-1 bg-[#030812] rounded-xl border border-slate-800/80 overflow-hidden flex flex-col shadow-[inset_0_2px_20px_rgba(0,0,0,0.5)]">
          <div className="p-3 border-b border-slate-800/80 bg-slate-950/50 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-tighter text-emerald-400 flex items-center gap-2"><Beaker className="w-3 h-3" /> Output Diagnostics</h3>
            <div className="flex gap-1 bg-slate-950 border border-slate-700 rounded p-0.5">
              <button 
                onClick={() => setActiveTab('text')}
                className={`px-3 py-1 rounded-[3px] text-[9px] font-bold uppercase tracking-wider transition-colors ${activeTab === 'text' ? 'bg-emerald-900/50 text-emerald-300' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Clinical Summary
              </button>
              <button 
                onClick={() => setActiveTab('graph')}
                className={`px-3 py-1 rounded-[3px] text-[9px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1 ${activeTab === 'graph' ? 'bg-emerald-900/50 text-emerald-300' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Network className="w-3 h-3" /> Pathway Graph
              </button>
              <button 
                onClick={() => setActiveTab('ai')}
                className={`px-3 py-1 rounded-[3px] text-[9px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1 ${activeTab === 'ai' ? 'bg-emerald-900/50 text-emerald-300' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Beaker className="w-3 h-3" /> AI Insights
              </button>
              <button 
                onClick={() => setActiveTab('kinetics')}
                className={`px-3 py-1 rounded-[3px] text-[9px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1 ${activeTab === 'kinetics' ? 'bg-emerald-900/50 text-emerald-300' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Activity className="w-3 h-3" /> Pharmacokinetics
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 text-slate-300 text-xs font-mono leading-relaxed prose prose-invert max-w-none relative">
            {result ? (
              activeTab === 'text' ? (
                <div dangerouslySetInnerHTML={{ __html: result }} />
              ) : activeTab === 'graph' ? (
                <div className="absolute inset-0 bg-[#030812]">
                  <PathwayGraph links={pathways} />
                </div>
              ) : activeTab === 'ai' ? (
                <div dangerouslySetInnerHTML={{ __html: aiInsights || "No AI insights generated." }} />
              ) : (
                <div className="absolute inset-0 bg-[#030812] p-4 pb-8 flex flex-col">
                  <h4 className="text-xs font-bold text-center text-slate-400 uppercase mb-4 tracking-widest">{simDuration}-Hour Clearance Simulation</h4>
                  {kinetics.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={kinetics} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="timeHour" stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(val) => `${val}h`} axisLine={false} tickLine={false} />
                        <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '4px', fontSize: '10px' }}
                          itemStyle={{ color: '#cbd5e1' }}
                          labelStyle={{ color: '#64748b' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        {kineticKeys.map((key, i) => (
                          <Line 
                            key={key} 
                            type="monotone" 
                            dataKey={key} 
                            stroke={['#10b981', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6'][i % 5]} 
                            strokeWidth={2} 
                            dot={false} 
                            activeDot={{ r: 4 }} 
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500 uppercase font-bold text-[10px]">No pharmacokinetic data available</div>
                  )}
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-3">
                <Beaker className="w-10 h-10 opacity-20" />
                <p className="text-[10px] uppercase font-bold tracking-widest text-center">AWAITING COMPOUND INPUT<br/><span className="text-slate-700 font-normal mt-1 block">READY FOR BIOCHEMICAL ANALYSIS</span></p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
