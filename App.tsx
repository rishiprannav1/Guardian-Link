import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  AlertTriangle, 
  Activity, 
  MapPin, 
  Smartphone, 
  Settings, 
  ShieldCheck, 
  PlayCircle, 
  StopCircle,
  PhoneCall,
  Navigation,
  Move3d
} from 'lucide-react';
import TelemetryChart from './components/TelemetryChart';
import HardwareGuide from './components/HardwareGuide';
import { TelemetryData, ConnectionStatus, AccidentReport } from './types';
import { analyzeCrashData } from './services/geminiService';
import Markdown from 'markdown-to-jsx';

const MAX_HISTORY = 30;

function App() {
  // State
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryData[]>([]);
  const [currentTelemetry, setCurrentTelemetry] = useState<TelemetryData | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [accidentDetected, setAccidentDetected] = useState(false);
  const [report, setReport] = useState<AccidentReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showHardwareGuide, setShowHardwareGuide] = useState(false);
  
  // Refs for simulation loop
  const intervalRef = useRef<number | null>(null);

  // Initialize with dummy data structure
  useEffect(() => {
    // Attempt to get real location for realism
    if (navigator.geolocation) {
       navigator.geolocation.getCurrentPosition(
         (pos) => {
           console.log("User location acquired for map grounding context");
         },
         () => console.log("Location permission denied, using defaults")
       );
    }
  }, []);

  // --- Simulation Logic (Replaces actual GSM Hardware for Demo) ---
  const startSimulation = useCallback(() => {
    setStatus(ConnectionStatus.CONNECTING);
    setTimeout(() => {
      setStatus(ConnectionStatus.CONNECTED);
      setIsMonitoring(true);
      setAccidentDetected(false);
      setReport(null);
    }, 1500);
  }, []);

  const stopSimulation = useCallback(() => {
    setIsMonitoring(false);
    setStatus(ConnectionStatus.DISCONNECTED);
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Main Monitoring Loop
  useEffect(() => {
    if (isMonitoring && !accidentDetected) {
      intervalRef.current = window.setInterval(() => {
        const now = Date.now();
        
        // Simulating sensor drift
        const baseSpeed = 60 + Math.random() * 5;
        const gNoiseX = (Math.random() - 0.5) * 0.2;
        const gNoiseY = (Math.random() - 0.5) * 0.2;
        const gNoiseZ = 0.98 + (Math.random() - 0.5) * 0.1; // Gravity ~1G
        
        const newData: TelemetryData = {
          timestamp: now,
          speed: baseSpeed,
          gForceX: gNoiseX,
          gForceY: gNoiseY,
          gForceZ: gNoiseZ,
          impactDetected: false,
          location: { lat: 34.0522, lng: -118.2437 } // Example: LA
        };

        setCurrentTelemetry(newData);
        setTelemetryHistory(prev => {
          const newHist = [...prev, newData];
          if (newHist.length > MAX_HISTORY) return newHist.slice(newHist.length - MAX_HISTORY);
          return newHist;
        });

      }, 1000);
    } else if (accidentDetected && intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isMonitoring, accidentDetected]);

  // Trigger Artificial Crash
  const simulateCrash = async () => {
    if (!currentTelemetry) return;

    const crashData: TelemetryData = {
      ...currentTelemetry,
      timestamp: Date.now(),
      speed: 0,
      gForceX: 4.5, // High Side Impact
      gForceY: 0.5,
      gForceZ: 1.2,
      impactDetected: true
    };

    setCurrentTelemetry(crashData);
    setTelemetryHistory(prev => [...prev, crashData]);
    setAccidentDetected(true);
    setAnalyzing(true);

    // Call Gemini
    const result = await analyzeCrashData(crashData);
    setReport(result);
    setAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg transition-colors duration-500 ${accidentDetected ? 'bg-red-500 animate-pulse' : 'bg-blue-600'}`}>
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-white text-lg tracking-tight">GuardianLink</h1>
              <div className="flex items-center gap-2 text-xs">
                <span className={`w-2 h-2 rounded-full ${
                  status === ConnectionStatus.CONNECTED ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 
                  status === ConnectionStatus.CONNECTING ? 'bg-amber-500 animate-pulse' : 'bg-slate-600'
                }`} />
                <span className="text-slate-400 uppercase tracking-wider font-semibold">{status}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowHardwareGuide(true)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-full border border-slate-700 text-xs text-slate-300 transition-colors"
            >
              <Smartphone size={14} />
              Connect Hardware
            </button>
            <button className="p-2 text-slate-400 hover:text-white transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Vehicle Telemetry</h2>
            <p className="text-slate-400 text-sm">Real-time sensor data from Arduino/GSM Module</p>
          </div>

          <div className="flex items-center gap-3">
             {!isMonitoring ? (
               <button 
                onClick={startSimulation}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold shadow-lg shadow-emerald-900/20 transition-all hover:scale-105"
               >
                 <PlayCircle size={20} />
                 Start Monitoring
               </button>
             ) : (
                <>
                  <button 
                    onClick={simulateCrash}
                    disabled={accidentDetected}
                    className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-semibold shadow-lg shadow-rose-900/20 transition-all hover:scale-105"
                  >
                    <AlertTriangle size={20} />
                    Simulate Crash
                  </button>
                  <button 
                    onClick={stopSimulation}
                    className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
                    title="Stop Simulation"
                  >
                    <StopCircle size={20} />
                  </button>
                </>
             )}
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart Card */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-slate-200 flex items-center gap-2">
                <Activity size={18} className="text-blue-400"/>
                Live Dynamics
              </h3>
              <div className="flex gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-blue-500 rounded-full"></span> Speed
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-red-500 rounded-full"></span> Total G
                </div>
              </div>
            </div>
            
            <div className="flex-1 min-h-[250px]">
              {telemetryHistory.length > 0 ? (
                 <TelemetryChart data={telemetryHistory} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-lg">
                  <Activity size={48} className="mb-4 opacity-20" />
                  <p>Waiting for data stream...</p>
                  <p className="text-xs mt-2">Connect GSM module or Start Simulation</p>
                </div>
              )}
            </div>
            
            {/* Quick Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
               <StatBox label="SPEED" value={currentTelemetry ? currentTelemetry.speed.toFixed(0) : '--'} unit="km/h" color="text-blue-400" />
               <StatBox label="MAX G-FORCE" value={currentTelemetry ? Math.max(Math.abs(currentTelemetry.gForceX), Math.abs(currentTelemetry.gForceY), Math.abs(currentTelemetry.gForceZ)).toFixed(2) : '--'} unit="g" color={accidentDetected ? "text-red-500 animate-pulse" : "text-emerald-400"} />
               <StatBox label="LATITUDE" value={currentTelemetry ? currentTelemetry.location.lat.toFixed(4) : '--'} unit="°N" color="text-slate-300" />
               <StatBox label="LONGITUDE" value={currentTelemetry ? currentTelemetry.location.lng.toFixed(4) : '--'} unit="°W" color="text-slate-300" />
            </div>
          </div>

          {/* Right Column: Axis Data & Map */}
          <div className="space-y-6">
            
            {/* 3-Axis Accelerometer Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
               <h3 className="font-semibold text-slate-200 flex items-center gap-2 mb-4">
                  <Move3d size={18} className="text-purple-400"/>
                  Accelerometer (ADXL345)
               </h3>
               
               <div className="space-y-4">
                  <AxisBar 
                    label="X-Axis (Side)" 
                    value={currentTelemetry?.gForceX || 0} 
                    color="bg-rose-500" 
                    textColor="text-rose-400" 
                  />
                  <AxisBar 
                    label="Y-Axis (Front/Back)" 
                    value={currentTelemetry?.gForceY || 0} 
                    color="bg-emerald-500" 
                    textColor="text-emerald-400" 
                  />
                  <AxisBar 
                    label="Z-Axis (Vertical)" 
                    value={currentTelemetry?.gForceZ || 0} 
                    color="bg-blue-500" 
                    textColor="text-blue-400" 
                  />
               </div>
               
               <div className="mt-4 pt-4 border-t border-slate-800 text-xs text-slate-500 flex justify-between">
                  <span>Sensor ID: ADXL-001</span>
                  <span>Polling: 1000ms</span>
               </div>
            </div>

            {/* Map / Status Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col min-h-[240px]">
               <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-200 flex items-center gap-2">
                    <MapPin size={18} className="text-amber-400"/>
                    GPS Module (NEO-6M)
                  </h3>
               </div>
               
               <div className="flex-1 bg-slate-800 rounded-lg relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/-118.2437,34.0522,12,0/600x400?access_token=PK_MOCK')] bg-cover bg-center opacity-50 mix-blend-overlay"></div>
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800/0 via-slate-900/50 to-slate-900"></div>
                  
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="relative">
                       <span className={`absolute inset-0 rounded-full animate-ping-slow ${accidentDetected ? 'bg-red-500' : 'bg-blue-500'} opacity-75`}></span>
                       <div className={`relative p-3 rounded-full border-4 border-slate-900 ${accidentDetected ? 'bg-red-500' : 'bg-blue-500'} text-white shadow-lg`}>
                         <Navigation size={24} className="transform -rotate-45" />
                       </div>
                     </div>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur border border-slate-700 p-2.5 rounded flex items-center justify-between">
                     <div className="flex flex-col">
                       <span className="text-[10px] text-slate-400">LAT / LNG</span>
                       <span className="text-xs font-mono text-white">
                         {currentTelemetry ? `${currentTelemetry.location.lat.toFixed(4)}, ${currentTelemetry.location.lng.toFixed(4)}` : 'Scanning...'}
                       </span>
                     </div>
                     <div className="text-right">
                        <div className="flex gap-0.5 justify-end items-end h-4">
                          <div className="w-1 h-2 bg-emerald-500 rounded-sm"></div>
                          <div className="w-1 h-3 bg-emerald-500 rounded-sm"></div>
                          <div className="w-1 h-4 bg-emerald-500 rounded-sm"></div>
                          <div className="w-1 h-5 bg-slate-700 rounded-sm"></div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Accident Report Section (Visible on Crash) */}
        {accidentDetected && (
          <div className="mt-8 animate-fade-in-up">
            <div className="bg-gradient-to-r from-red-950/50 to-slate-900 border border-red-900/50 rounded-xl overflow-hidden shadow-2xl">
              <div className="p-1 bg-red-600/20">
                 <div className="bg-red-600 h-1 w-full animate-pulse"></div>
              </div>
              
              <div className="p-6 md:p-8">
                 <div className="flex items-start gap-6">
                    <div className="p-4 bg-red-500/10 rounded-full border border-red-500/20 hidden md:block">
                       <AlertTriangle className="w-10 h-10 text-red-500" />
                    </div>
                    
                    <div className="flex-1">
                       <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                         CRASH DETECTED
                         <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full uppercase tracking-wider animate-pulse">
                           Critical Alert
                         </span>
                       </h2>
                       <p className="text-slate-300 mb-6">
                         Abnormal G-Force pattern detected on {currentTelemetry?.gForceX && currentTelemetry.gForceX > 2 ? 'X-Axis (Side)' : 'Y-Axis (Front/Rear)'}. 
                         Automated distress signal sent via GSM.
                       </p>

                       {analyzing ? (
                         <div className="space-y-4 max-w-2xl">
                           <div className="flex items-center gap-3 text-blue-400">
                             <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                             <span className="font-mono text-sm">Gemini AI analyzing crash vectors...</span>
                           </div>
                           <div className="h-4 bg-slate-800 rounded w-3/4 animate-pulse"></div>
                           <div className="h-4 bg-slate-800 rounded w-1/2 animate-pulse"></div>
                         </div>
                       ) : report ? (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                               <div className="bg-slate-800/50 p-5 rounded-lg border border-slate-700">
                                  <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-3">AI Situation Assessment</h4>
                                  <div className="prose prose-invert prose-sm">
                                    <Markdown>{report.advice}</Markdown>
                                  </div>
                               </div>
                            </div>
                            
                            <div className="space-y-4">
                               <h4 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                 <PhoneCall size={16} />
                                 Emergency Contacts Notified
                               </h4>
                               <div className="bg-slate-800/50 rounded-lg divide-y divide-slate-700 border border-slate-700">
                                  <ContactRow name="Emergency Services" phone="911" status="Calling..." />
                                  <ContactRow name="Family Contact" phone="+1 (555) 0123" status="SMS Sent" />
                               </div>

                               <h4 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-3 mt-6 flex items-center gap-2">
                                  Nearby Medical Centers
                               </h4>
                               {/* Grounding Results would appear here. Simulating display for demo */}
                               <div className="space-y-2">
                                 {['City General Hospital', 'Trauma Center West', 'Urgent Care Clinic'].map((hospital, i) => (
                                   <div key={i} className="flex items-center justify-between p-3 bg-slate-800/30 border border-slate-700/50 rounded hover:bg-slate-800 transition-colors cursor-pointer">
                                      <div className="flex items-center gap-3">
                                        <div className="p-2 bg-slate-700 rounded-full">
                                          <MapPin size={14} className="text-slate-300"/>
                                        </div>
                                        <span className="text-sm text-slate-200">{hospital}</span>
                                      </div>
                                      <span className="text-xs text-slate-500 font-mono">{1.2 + i * 0.8} km</span>
                                   </div>
                                 ))}
                               </div>
                            </div>
                         </div>
                       ) : null}
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}

      </main>

      <HardwareGuide isOpen={showHardwareGuide} onClose={() => setShowHardwareGuide(false)} />
    </div>
  );
}

// Sub-components for cleaner App.tsx

const StatBox = ({ label, value, unit, color }: { label: string, value: string, unit: string, color: string }) => (
  <div>
    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">{label}</p>
    <div className={`text-2xl md:text-3xl font-mono font-bold ${color}`}>
      {value}
      <span className="text-sm text-slate-600 ml-1 font-sans font-normal">{unit}</span>
    </div>
  </div>
);

const AxisBar = ({ label, value, color, textColor }: { label: string, value: number, color: string, textColor: string }) => {
  // Normalize value for display (0-5g scale roughly)
  const width = Math.min(Math.abs(value) * 20, 100); 
  
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-slate-400 font-medium">{label}</span>
        <span className={`font-mono text-xs ${textColor}`}>{value.toFixed(2)} g</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-300 ease-out`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};

const ContactRow = ({ name, phone, status }: { name: string, phone: string, status: string }) => (
  <div className="p-3 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-200">{name}</p>
      <p className="text-xs text-slate-500">{phone}</p>
    </div>
    <span className={`text-xs px-2 py-1 rounded-full ${status === 'Calling...' ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-emerald-500/20 text-emerald-400'}`}>
      {status}
    </span>
  </div>
);

export default App;