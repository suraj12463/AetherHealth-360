import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Activity, Droplet, AlertTriangle, Download, Crosshair } from 'lucide-react';
import { exportToCSV } from '@/src/lib/exportUtils';

function SurgicalTool({ 
  type, 
  activeToolRef, 
  posRef, 
  rotRef, 
  accRef, 
  accBarRef,
  distRef,
  angDevRef,
  smoothRef,
  offsetPath
}: { 
  type: string, 
  activeToolRef: React.MutableRefObject<string>, 
  posRef: React.RefObject<HTMLSpanElement>, 
  rotRef: React.RefObject<HTMLSpanElement>, 
  accRef: React.RefObject<HTMLSpanElement>, 
  accBarRef: React.RefObject<HTMLDivElement>,
  distRef: React.RefObject<HTMLSpanElement>,
  angDevRef: React.RefObject<HTMLSpanElement>,
  smoothRef: React.RefObject<HTMLSpanElement>,
  offsetPath: (t: number) => THREE.Vector3
}) {
  const meshRef = useRef<THREE.Group>(null);
  const prevPos = useRef(new THREE.Vector3());
  const velocities = useRef<number[]>([]);
  
  useFrame((state) => {
     // Match cursor position to 3D space by unprojecting from camera
     const vec = new THREE.Vector3(state.pointer.x, state.pointer.y, 0.5);
     vec.unproject(state.camera);
     const dir = vec.sub(state.camera.position).normalize();
     // Set intersection distance to slightly in front of the origin (where the organ is)
     const distance = (1.5 - state.camera.position.z) / dir.z; 
     const basePos = state.camera.position.clone().add(dir.multiplyScalar(distance));
     
     const t = state.clock.getElapsedTime();
     const pathOffset = offsetPath(t);
     const targetPos = basePos.add(pathOffset);
     
     if (meshRef.current) {
        // Smoothly interpolate position
        meshRef.current.position.lerp(targetPos, 0.2);
        
        // Tool-specific orientation
        if (type === 'scalpel') {
           meshRef.current.rotation.set(Math.PI / 4, 0, Math.sin(t * 3) * 0.05);
        } else if (type === 'forceps') {
           meshRef.current.rotation.set(Math.PI / 6, Math.sin(t * 2) * 0.1, 0);
        } else if (type === 'endoscope') {
           meshRef.current.rotation.set(Math.sin(t) * 0.1, -Math.cos(t) * 0.1, 0);
        }

        // More nuanced accuracy metrics
        const currentPos = meshRef.current.position.clone();
        
        // 1. Proximity to organ surface (assuming organ is around origin with radius ~1.0)
        const distToSurface = Math.abs(currentPos.length() - 1.0);
        
        // 2. Angular deviation from a 'stable' surgical pose (default 0,0,0)
        const dummy = new THREE.Object3D();
        dummy.position.copy(currentPos);
        dummy.lookAt(0, 0, 0); // Ideal pose looks towards organ
        const angularDeviation = meshRef.current.quaternion.angleTo(dummy.quaternion);
        const angularDevDeg = angularDeviation * (180 / Math.PI);
        
        // 3. Movement smoothness tracking
        const velocity = currentPos.distanceTo(prevPos.current);
        velocities.current.push(velocity);
        if (velocities.current.length > 20) velocities.current.shift();
        
        const avgVel = velocities.current.reduce((a, b) => a + b, 0) / Math.max(1, velocities.current.length);
        const variance = velocities.current.reduce((a, b) => a + Math.pow(b - avgVel, 2), 0) / Math.max(1, velocities.current.length);
        const smoothness = Math.max(0, Math.min(100, 100 - (variance * 200000)));
        
        prevPos.current.copy(currentPos);

        // Only update DOM elements if this tool is currently selected for tracking
        if (activeToolRef.current === type) {
            if (posRef.current) {
               posRef.current.innerText = `${currentPos.x.toFixed(2)}, ${currentPos.y.toFixed(2)}, ${currentPos.z.toFixed(2)}`;
            }
            if (rotRef.current) {
               rotRef.current.innerText = `${(meshRef.current.rotation.x * 180 / Math.PI).toFixed(1)}°, ${(meshRef.current.rotation.y * 180 / Math.PI).toFixed(1)}°, ${(meshRef.current.rotation.z * 180 / Math.PI).toFixed(1)}°`;
            }
            
            // Nuanced Accuracy
            const targetDist = currentPos.distanceTo(new THREE.Vector3(0, 0, 1.5));
            const baseAcc = 100 - (targetDist * 20);
            const angPenalty = Math.max(0, (angularDevDeg - 15) * 1.5);
            const distPenalty = Math.max(0, distToSurface * 20);
            const jitterPenalty = (100 - smoothness) * 0.4;
            
            const accuracy = Math.max(0, Math.min(100, baseAcc - angPenalty - distPenalty - jitterPenalty + (Math.sin(t * 10) * 1.5)));
            
            if (distRef.current) distRef.current.innerText = `${distToSurface.toFixed(3)}m`;
            if (angDevRef.current) angDevRef.current.innerText = `${angularDevDeg.toFixed(1)}°`;
            if (smoothRef.current) smoothRef.current.innerText = `${smoothness.toFixed(1)}%`;
            if (accRef.current) accRef.current.innerText = `${accuracy.toFixed(1)}%`;
            
            if (accBarRef.current) {
               accBarRef.current.style.width = `${accuracy}%`;
               const color = accuracy > 85 ? '#34d399' : accuracy > 60 ? '#fbbf24' : '#ef4444';
               accBarRef.current.style.backgroundColor = color;
               if (accRef.current) accRef.current.style.color = color;
            }
        }
     }
  });

  return (
    <group ref={meshRef}>
       {type === 'scalpel' && (
          <mesh castShadow position={[0, 0.2, 0]}>
             <boxGeometry args={[0.02, 0.4, 0.08]} />
             <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
          </mesh>
       )}
       {type === 'forceps' && (
          <group position={[0, 0.2, 0]}>
             <mesh position={[-0.04, 0, 0]} castShadow rotation={[0, 0, -0.05]}>
                <boxGeometry args={[0.02, 0.5, 0.04]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
             </mesh>
             <mesh position={[0.04, 0, 0]} castShadow rotation={[0, 0, 0.05]}>
                <boxGeometry args={[0.02, 0.5, 0.04]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
             </mesh>
          </group>
       )}
       {type === 'endoscope' && (
          <group position={[0, 0.5, 0]}>
             <mesh castShadow>
                <cylinderGeometry args={[0.06, 0.06, 1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
             </mesh>
             <pointLight position={[0, -0.5, 0]} color="#e0f2fe" intensity={2} distance={3} />
          </group>
       )}
    </group>
  );
}

function OrganModel({ onCut, elasticity, gravity }: { onCut: () => void, elasticity: number, gravity: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Simulate beating/breathing
      const t = state.clock.getElapsedTime();
      const beatAmplitude = 0.02 * elasticity;
      const baseScale = 1;
      const sag = (gravity - 9.8) * 0.01;
      
      meshRef.current.scale.set(
        baseScale + Math.sin(t * 5) * beatAmplitude,
        baseScale - sag + Math.sin(t * 5) * beatAmplitude,
        baseScale + Math.sin(t * 5) * beatAmplitude
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onCut();
      }}
      castShadow
      receiveShadow
    >
      {/* Abstract organ representation (Heart/Liver) */}
      <sphereGeometry args={[1.5, 64, 64]} />
      <meshPhysicalMaterial 
        color="#aa2233" 
        roughness={0.2}
        metalness={0.1}
        transmission={0.1}
        thickness={0.5}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

export function SurgicalEngine() {
  const [bloodLoss, setBloodLoss] = useState(0);
  const [status, setStatus] = useState('Stable');
  const [anomalyLogs, setAnomalyLogs] = useState<{time: string, message: string, severity: 'warning' | 'critical'}[]>([]);
  
  const [gravity, setGravity] = useState(9.8);
  const [elasticity, setElasticity] = useState(1.0);
  const [cuttingForce, setCuttingForce] = useState(1.0);

  const [selectedTool, setSelectedTool] = useState('scalpel');
  const posRef = useRef<HTMLSpanElement>(null);
  const rotRef = useRef<HTMLSpanElement>(null);
  const accRef = useRef<HTMLSpanElement>(null);
  const accBarRef = useRef<HTMLDivElement>(null);
  const distRef = useRef<HTMLSpanElement>(null);
  const angDevRef = useRef<HTMLSpanElement>(null);
  const smoothRef = useRef<HTMLSpanElement>(null);
  
  const activeToolRef = useRef(selectedTool);
  activeToolRef.current = selectedTool;

  const logAnomaly = (message: string, severity: 'warning' | 'critical') => {
    setAnomalyLogs(prev => {
      const now = new Date().toLocaleTimeString('en-US', { hour12: false });
      return [{ time: now, message, severity }, ...prev].slice(0, 10);
    });
  };

  const handleCut = () => {
    // Simulated physics engine calculation of a vessel being cut
    const baseDamage = Math.random() * 50 + 20;
    // Higher force increases damage (exponentially), higher elasticity absorbs it
    const physicsMultiplier = Math.pow(cuttingForce, 1.5) / Math.max(0.2, Math.sqrt(elasticity));
    
    const newLoss = bloodLoss + Math.floor(baseDamage * physicsMultiplier);
    
    const oldSys = Math.max(80, 120 - bloodLoss * 0.05);
    const newSys = Math.max(80, 120 - newLoss * 0.05);

    if (newLoss > 500 && bloodLoss <= 500) {
      logAnomaly('Critical blood loss threshold (>500mL) exceeded.', 'critical');
    }
    if (newSys < 90 && oldSys >= 90) {
      logAnomaly('Severe hypotension (SYS < 90) detected.', 'critical');
    }
    if (newLoss > 200 && bloodLoss <= 200) {
      logAnomaly('Warning: Elevated blood loss.', 'warning');
    }
    if (newSys < 100 && oldSys >= 100 && newSys >= 90) {
      logAnomaly('Warning: Approaching hypotensive state.', 'warning');
    }
    
    let currentStatus = 'Stable';
    if (newLoss > 500 || newSys < 90) {
      currentStatus = 'Critical: Immediate Intervention Required';
    } else if (newLoss > 200 || newSys < 100) {
      currentStatus = 'Warning: Hypotension Risk';
    }
    
    setBloodLoss(newLoss);
    setStatus(currentStatus);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-start flex-col gap-1">
          <h2 className="text-xl font-bold uppercase tracking-tighter text-amber-400">A: Surgical Metaverse</h2>
          <p className="text-[10px] uppercase font-bold text-slate-500">Physics-accurate visualization with real-time hemodynamic tracking.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportToCSV('surgical_sim_data', [{ time: new Date().toISOString(), bloodLoss, status, gravity, elasticity, cuttingForce }])} className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-700 hover:bg-slate-800 transition-colors rounded text-[9px] font-bold text-slate-300 uppercase tracking-widest">
            <Download className="w-3 h-3" /> Export
          </button>
          <span className="text-[9px] bg-amber-400/10 text-amber-400 px-2 py-1 rounded border border-amber-400/20 font-bold tracking-widest">PHYSICS ENGINE 4.2</span>
        </div>
      </div>

      <div className="flex flex-1 gap-4 min-h-0">
        {/* WebGL Canvas */}
        <div className="flex-1 rounded-xl bg-[#030812] border border-slate-800 relative overflow-hidden flex flex-col shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]">
          <div className="absolute top-6 left-6 z-10 p-3 bg-slate-950/90 backdrop-blur-md rounded border border-slate-800 shadow-xl">
             <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> SYSTEM READY</p>
             <p className="text-xs font-bold text-amber-400 tracking-wider uppercase">RENDERER: WEBGL2 + WASM PHYSICS</p>
          </div>

          <Canvas shadows camera={{ position: [0, 0, 5], fov: 50 }}>
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />
            <OrganModel onCut={handleCut} elasticity={elasticity} gravity={gravity} />
            <SurgicalTool 
              type="scalpel" 
              activeToolRef={activeToolRef} 
              posRef={posRef} 
              rotRef={rotRef} 
              accRef={accRef} 
              accBarRef={accBarRef} 
              distRef={distRef}
              angDevRef={angDevRef}
              smoothRef={smoothRef}
              offsetPath={(t) => new THREE.Vector3(Math.sin(t) * 0.15, Math.cos(t * 1.2) * 0.15, 0)} 
            />
            <SurgicalTool 
              type="forceps" 
              activeToolRef={activeToolRef} 
              posRef={posRef} 
              rotRef={rotRef} 
              accRef={accRef} 
              accBarRef={accBarRef} 
              distRef={distRef}
              angDevRef={angDevRef}
              smoothRef={smoothRef}
              offsetPath={(t) => new THREE.Vector3(-0.35 + Math.sin(t * 0.8) * 0.1, -0.1 + Math.cos(t * 0.9) * 0.1, 0.15)} 
            />
            <SurgicalTool 
              type="endoscope" 
              activeToolRef={activeToolRef} 
              posRef={posRef} 
              rotRef={rotRef} 
              accRef={accRef} 
              accBarRef={accBarRef} 
              distRef={distRef}
              angDevRef={angDevRef}
              smoothRef={smoothRef}
              offsetPath={(t) => new THREE.Vector3(0.4 + Math.sin(t * 0.5) * 0.1, 0.2 + Math.cos(t * 0.6) * 0.1, 0.2)} 
            />
            <ContactShadows position={[0, -2, 0]} opacity={0.5} scale={10} blur={2} far={4} />
            <Environment preset="city" />
            <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 1.5} minDistance={3} maxDistance={8} />
          </Canvas>
        </div>

        {/* Stats Panel */}
        <div className="w-68 flex flex-col gap-4 overflow-y-auto pr-2">
          <div className="bg-[#0A0F1C] p-5 rounded-xl border border-slate-800/80 shadow-lg top-glow">
             <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
                <Crosshair className="text-amber-400 w-4 h-4" />
                <h3 className="font-bold text-xs uppercase tracking-tighter text-slate-300">Tool Tracking</h3>
             </div>
             <div className="mb-2">
                 <select value={selectedTool} onChange={(e) => setSelectedTool(e.target.value)} className="w-full bg-slate-950 border border-slate-700 text-[10px] uppercase font-bold text-slate-300 p-1.5 rounded focus:outline-none focus:border-amber-500">
                     <option value="scalpel">Scalpel</option>
                     <option value="forceps">Forceps</option>
                     <option value="endoscope">Endoscope</option>
                 </select>
             </div>
             <div className="space-y-2 mt-3 animate-in fade-in slide-in-from-top-2">
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] uppercase font-bold text-slate-500">Position</span>
                    <span ref={posRef} className="font-mono text-[9px] text-emerald-400">0.00, 0.00, 0.00</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] uppercase font-bold text-slate-500">Orientation</span>
                    <span ref={rotRef} className="font-mono text-[9px] text-emerald-400">0.00, 0.00, 0.00</span>
                 </div>
                 <div className="border-t border-slate-700/50 mt-2 pt-2 space-y-2">
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Proximity</span>
                      <span ref={distRef} className="font-mono text-[9px] text-emerald-400">0.00m</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Ang. Dev</span>
                      <span ref={angDevRef} className="font-mono text-[9px] text-emerald-400">0.0°</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] uppercase font-bold text-slate-500">Smoothness</span>
                      <span ref={smoothRef} className="font-mono text-[9px] text-emerald-400">100%</span>
                   </div>
                 </div>
                 <div className="flex flex-col gap-1 mt-3">
                    <span className="text-[9px] uppercase font-bold text-slate-500 flex justify-between">
                       Target Accuracy <span ref={accRef} className="text-emerald-400">98%</span>
                    </span>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                       <div ref={accBarRef} className="bg-emerald-400 h-full w-full transition-all duration-75" />
                    </div>
                 </div>
               </div>
          </div>

          <div className="bg-[#0A0F1C] p-5 rounded-xl border border-slate-800/80 shrink-0 shadow-lg top-glow">
            <h3 className="font-bold text-xs uppercase tracking-tighter text-slate-300 mb-4 border-b border-slate-800/80 pb-3">Physics Parameters</h3>
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-500">
                  <label>Gravity</label>
                  <span className="font-mono text-amber-400">{gravity.toFixed(1)} m/s²</span>
                </div>
                <input type="range" min="0" max="20" step="0.1" value={gravity} onChange={(e) => setGravity(parseFloat(e.target.value))} className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-500">
                  <label>Tissue Elasticity</label>
                  <span className="font-mono text-amber-400">{elasticity.toFixed(1)}x</span>
                </div>
                <input type="range" min="0.1" max="3" step="0.1" value={elasticity} onChange={(e) => setElasticity(parseFloat(e.target.value))} className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500" />
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-500">
                  <label>Cutting Force</label>
                  <span className="font-mono text-amber-400">{cuttingForce.toFixed(1)}N</span>
                </div>
                <input type="range" min="0.1" max="5" step="0.1" value={cuttingForce} onChange={(e) => setCuttingForce(parseFloat(e.target.value))} className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500" />
              </div>
            </div>
          </div>

          <div className="bg-[#0A0F1C] p-5 rounded-xl border border-slate-800/80 shrink-0 shadow-lg top-glow">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
              <Activity className="text-amber-400 w-4 h-4" />
              <h3 className="font-bold text-xs uppercase tracking-tighter text-slate-300">Hemodynamics</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Estimated Blood Loss</p>
                <div className="flex items-end gap-1">
                  <span className="text-2xl font-mono text-white leading-none">{bloodLoss}</span>
                  <span className="text-slate-500 text-[10px] font-mono leading-none mb-0.5">mL</span>
                </div>
              </div>
              
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Blood Pressure Effect</p>
                <div className="flex items-end gap-1 text-slate-300">
                  <span className="text-lg font-mono leading-none">{Math.max(80, 120 - bloodLoss * 0.05).toFixed(0)} / {Math.max(50, 80 - bloodLoss * 0.03).toFixed(0)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-xl border transition-colors duration-300 flex-shrink-0 ${status.includes('Critical') ? 'bg-red-950/40 border-red-900/50' : status.includes('Warning') ? 'bg-amber-950/30 border-amber-500/20' : 'bg-slate-900/50 border-slate-800'}`}>
            <div className="flex items-center justify-between mb-2">
               <h3 className={`text-[10px] font-bold uppercase tracking-wider ${status.includes('Critical') ? 'text-red-400' : status.includes('Warning') ? 'text-amber-400' : 'text-slate-400'}`}>System Status</h3>
              {status !== 'Stable' && <AlertTriangle className={`w-4 h-4 ${status.includes('Critical') ? 'text-red-400' : 'text-amber-400'}`} />}
            </div>
            <p className={`text-xs font-mono tracking-tighter mt-1 ${status.includes('Critical') ? 'text-red-300' : status.includes('Warning') ? 'text-amber-300' : 'text-slate-500'}`}>{status.toUpperCase()}</p>
          </div>

          <div className={`p-5 rounded-xl border shrink-0 flex flex-col h-48 transition-all duration-300 shadow-lg ${status.includes('Critical') ? 'animate-critical' : 'bg-[#0A0F1C] border-slate-800/80'}`}>
            <h3 className={`font-bold text-xs uppercase tracking-tighter mb-3 border-b pb-3 ${status.includes('Critical') ? 'text-red-400 border-red-900/50' : 'text-slate-300 border-slate-800/80'}`}>Anomaly Log</h3>
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {anomalyLogs.length === 0 ? (
                <p className="text-[10px] text-slate-600 font-mono italic">All parameters stable.</p>
              ) : (
                anomalyLogs.map((log, i) => (
                  <div key={i} className={`p-2 rounded border text-[10px] flex items-start gap-2 ${log.severity === 'critical' ? 'bg-red-950/20 border-red-900/50 text-red-300' : 'bg-amber-950/20 border-amber-900/50 text-amber-300'}`}>
                    <span className="font-mono opacity-50 shrink-0">[{log.time}]</span>
                    <span>{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
