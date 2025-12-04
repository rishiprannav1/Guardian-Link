import React, { useEffect, useState } from 'react';
import { X, Copy, Cpu, Check, Key } from 'lucide-react';
import { generateArduinoCode } from '../services/geminiService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const HardwareGuide: React.FC<Props> = ({ isOpen, onClose }) => {
  const [code, setCode] = useState<string>("// Loading snippet...");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      generateArduinoCode().then(setCode);
    }
  }, [isOpen]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Cpu className="text-blue-400 w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Hardware Configuration</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <div className="mb-4 bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg flex items-start gap-3">
             <Key className="text-amber-500 w-5 h-5 flex-shrink-0 mt-0.5" />
             <div>
                <h4 className="text-amber-400 font-semibold text-sm">API Key Integration</h4>
                <p className="text-xs text-amber-200/70 mt-1">
                   Replace <code>YOUR_APP_API_KEY_HERE</code> in the code below with your generated secure token. This ensures only your hardware can send crash alerts to your dashboard.
                </p>
             </div>
          </div>

          <p className="text-slate-300 mb-4 text-sm">
            Flash this firmware to your Arduino UNO. This code reads specific X, Y, Z axis data from the ADXL345 accelerometer and transmits it alongside GPS coordinates via the SIM800L GSM module.
          </p>
          
          <div className="relative group">
            <div className="absolute right-4 top-4">
              <button 
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-md text-xs font-medium text-white transition-all"
              >
                {copied ? <Check size={14} className="text-emerald-400"/> : <Copy size={14}/>}
                {copied ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs font-mono text-blue-300 overflow-x-auto h-64 md:h-80">
              <code>{code}</code>
            </pre>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h3 className="font-semibold text-white mb-2 text-sm">Wiring Diagram</h3>
                <ul className="list-disc list-inside text-xs text-slate-400 space-y-2">
                   <li><span className="text-emerald-400">GSM</span>: RX→Pin 8, TX→Pin 7</li>
                   <li><span className="text-amber-400">GPS</span>: RX→Pin 3, TX→Pin 4</li>
                   <li><span className="text-purple-400">ADXL345</span>: SDA→A4, SCL→A5</li>
                   <li><span className="text-slate-300">Power</span>: External 9V for GSM recommended</li>
                </ul>
             </div>
             <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                <h3 className="font-semibold text-white mb-2 text-sm">Troubleshooting</h3>
                <ul className="text-xs text-slate-400 space-y-2">
                   <li>• Ensure API Key is set in line 12.</li>
                   <li>• If "No ADXL345 detected", check I2C wiring.</li>
                   <li>• GPS requires outdoor line-of-sight to lock.</li>
                   <li>• GSM blinking rapidly means no signal.</li>
                </ul>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HardwareGuide;