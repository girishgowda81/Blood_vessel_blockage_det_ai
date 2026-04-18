import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import ResultCard from '../components/ResultCard';
import { 
  Download, 
  ArrowLeft, 
  Printer, 
  Share2, 
  User, 
  ChevronRight, 
  Activity, 
  Heart,
  History,
  TrendingDown,
  Columns,
  Minus,
  Maximize2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;
  const [history, setHistory] = useState([]);
  const [compareMode, setCompareMode] = useState(false);
  const [baselineScan, setBaselineScan] = useState(null);

  useEffect(() => {
    if (result?.patient_id) {
      axios.get(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/patients/${result.patient_id}`)
        .then(res => {
          if (res.data.scans) {
            // Format for chart: sort by date ascending
            const scans = res.data.scans;
            const trendData = scans.map(s => ({
              date: new Date(s.scan_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              risk_score: s.risk_score
            })).reverse();
            setHistory(trendData);
            
            // Set baseline (the oldest scan) if there's more than one
            if (scans.length > 1) {
                setBaselineScan(scans[scans.length - 1]);
            }
          }
        })
        .catch(err => console.error("History fetch failed", err));
    }
  }, [result]);

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
        <div className="p-6 bg-white/5 rounded-full text-textMuted border border-white/5">
          <Activity size={48} className="animate-pulse" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">No Analysis Data</h2>
          <p className="text-textMuted max-w-xs">Please complete a scan analysis first to view detailed clinical results.</p>
        </div>
        <button onClick={() => navigate('/scan')} className="btn-primary flex items-center gap-2">
          <ArrowLeft size={20} /> Back to Scans
        </button>
      </div>
    );
  }

  const handleDownload = async () => {
    try {
      const reportResponse = await axios.post(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/report/generate`, {
        name: result.patient.name,
        age: result.patient.age,
        gender: result.patient.gender,
        diabetes: result.patient.diabetes || false,
        bp: result.patient.bp || 'Normal',
        cholesterol: result.patient.cholesterol || 'Normal',
        smoking: result.patient.smoking || false,
        blockage: result.blockage,
        condition: result.condition,
        risk_score: result.risk_score,
        risk: result.risk_level,
        clinical_stage: result.clinical_stage,
        recommendation: result.recommendation,
        confidence: result.confidence
      });
      
      const downloadUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}${reportResponse.data.pdf_url}`;
      window.open(downloadUrl, '_blank');
    } catch (error) {
      console.error("Report generation failed", error);
      alert("Failed to generate PDF report.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 transition-all duration-500">
      
      {/* Header Actions */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/scan')} className="p-3 bg-surface hover:bg-white/10 rounded-xl border border-white/5 transition-all text-textMuted hover:text-white shadow-lg">
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-1">
              <Activity size={14}/> Diagnostic Analysis • AI-Powered 
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Clinical Report Summary</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {baselineScan && (
              <button 
                onClick={() => setCompareMode(!compareMode)}
                className={`btn-secondary flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-all ${
                    compareMode ? 'bg-primary/20 text-primary border-primary/40' : 'bg-surface/50 border-white/5'
                }`}
              >
                <Columns size={16} /> {compareMode ? 'Exit Compare' : 'Compare Scans'}
              </button>
          )}
          <button className="btn-secondary flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest border border-white/5 bg-surface/50">
            <Share2 size={18} />
          </button>
          <button onClick={handleDownload} className="btn-primary flex items-center gap-2 px-6 py-2.5 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Download size={18} /> Download Medical PDF
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {compareMode && baselineScan ? (
            <motion.div 
                key="compare"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
                {/* Baseline Scan */}
                <div className="glass-card p-8 border-l-4 border-l-textMuted">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                             <History className="text-textMuted"/> Baseline Analysis
                        </h3>
                        <span className="text-[10px] bg-white/5 px-2 py-1 rounded-lg text-textMuted font-bold uppercase tracking-widest">
                            {new Date(baselineScan.scan_date).toLocaleDateString()}
                        </span>
                    </div>
                    <div className="aspect-square w-full rounded-2xl overflow-hidden border border-white/10 mb-6 bg-surface/40">
                        {baselineScan.heatmap_data ? (
                            <img src={`data:image/jpeg;base64,${baselineScan.heatmap_data}`} alt="baseline" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-textMuted italic text-sm">Heatmap Log Not Found</div>
                        )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                            <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">Blockage</p>
                            <p className="text-xl font-black text-white">{baselineScan.blockage}%</p>
                         </div>
                         <div className="p-4 bg-white/5 rounded-xl border border-white/5 text-center">
                            <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">Risk Score</p>
                            <p className="text-xl font-black text-white">{baselineScan.risk_score}</p>
                         </div>
                    </div>
                </div>

                {/* Current Scan */}
                <div className="glass-card p-8 border-l-4 border-l-primary bg-gradient-to-br from-primary/[0.03] to-transparent">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                             <Activity className="text-primary"/> Latest Analysis
                        </h3>
                        <span className="text-[10px] bg-primary/20 px-2 py-1 rounded-lg text-primary font-bold uppercase tracking-widest">
                            CURRENT
                        </span>
                    </div>
                    <div className="aspect-square w-full rounded-2xl overflow-hidden border border-primary/20 mb-6 bg-surface/40 shadow-[0_0_30px_rgba(59,130,246,0.1)]">
                         <img src={result.heatmap} alt="current" className="w-full h-full object-cover" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div className="p-4 bg-white/5 rounded-xl border border-primary/20 text-center">
                            <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">Blockage</p>
                            <p className="text-xl font-black text-white">{result.blockage}%</p>
                         </div>
                         <div className="p-4 bg-white/5 rounded-xl border border-primary/20 text-center">
                            <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">Risk Score</p>
                            <p className="text-xl font-black text-white">{result.risk_score}</p>
                         </div>
                    </div>
                </div>
            </motion.div>
        ) : (
            <motion.div 
                key="main"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 xl:grid-cols-4 gap-8"
            >
                {/* Left Sidebar: Patient Summary */}
                <div className="xl:col-span-1 space-y-6">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-6 border-l-4 border-l-primary"
                    >
                        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/5">
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shadow-[0_0_20px_rgba(59,130,246,0.15)]">
                            <User size={24}/>
                        </div>
                        <div>
                            <p className="text-xs text-textMuted uppercase font-bold tracking-wider">Patient Profile</p>
                            <h3 className="text-xl font-bold text-white truncate">{result.patient.name}</h3>
                        </div>
                        </div>

                        <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-textMuted">Clinical ID</span>
                            <span className="text-white font-medium">#VSCN-{1000 + (result.patient_id || 0)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-textMuted">Age / Gender</span>
                            <span className="text-white font-medium">{result.patient.age} / {result.patient.gender}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-textMuted">Latest Analysis</span>
                            <span className="text-white font-medium text-right underline underline-offset-4 decoration-primary/40">{new Date().toLocaleDateString()}</span>
                        </div>
                        </div>
                        
                        <div className="mt-8 pt-6 border-t border-white/5">
                        <div className="flex items-center gap-2 text-accent font-bold text-[10px] uppercase tracking-widest mb-4">
                            <Heart size={14}/> Vital Signs & History
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-center">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                                <p className="text-[10px] text-textMuted uppercase mb-1">Diabetes</p>
                                <p className={`text-xs font-bold ${result.patient.diabetes ? 'text-danger' : 'text-accent'}`}>{result.patient.diabetes ? 'Positive' : 'None'}</p>
                            </div>
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                                <p className="text-[10px] text-textMuted uppercase mb-1">Blood Pressure</p>
                                <p className={`text-xs font-bold ${result.patient.bp === 'High' ? 'text-danger' : 'text-accent'}`}>{result.patient.bp || 'Normal'}</p>
                            </div>
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                                <p className="text-[10px] text-textMuted uppercase mb-1">Cholesterol</p>
                                <p className={`text-xs font-bold ${result.patient.cholesterol === 'High' ? 'text-danger' : 'text-accent'}`}>{result.patient.cholesterol || 'Normal'}</p>
                            </div>
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                                <p className="text-[10px] text-textMuted uppercase mb-1">Smoking</p>
                                <p className={`text-xs font-bold ${result.patient.smoking ? 'text-danger' : 'text-accent'}`}>{result.patient.smoking ? 'Yes' : 'No'}</p>
                            </div>
                        </div>
                        </div>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-6 border border-white/5"
                    >
                        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-4">
                        <History size={16}/> Vascular History
                        </div>
                        {history.length > 1 ? (
                        <div className="space-y-4">
                            <div className="h-32 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={history}>
                                <defs>
                                    <linearGradient id="historyColor" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="risk_score" stroke="#3b82f6" strokeWidth={2} fill="url(#historyColor)" />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '10px' }} />
                                </AreaChart>
                            </ResponsiveContainer>
                            </div>
                            <p className="text-[10px] text-textMuted text-center italic leading-tight">Risk score progression across {history.length} analysis points.</p>
                        </div>
                        ) : (
                        <div className="py-4 text-center">
                            <div className="inline-flex p-3 bg-white/5 rounded-2xl mb-2 text-textMuted">
                            <TrendingDown size={20} />
                            </div>
                            <p className="text-[10px] text-textMuted leading-tight px-4">Initial scan complete. History will build across consecutive visits.</p>
                        </div>
                        )}
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group shadow-xl"
                    >
                        <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-primary/20 blur-[50px] pointer-events-none group-hover:bg-primary/30 transition-all duration-500" />
                        <h4 className="text-sm font-bold text-white mb-2">Clinical Oversight</h4>
                        <p className="text-xs text-textMuted mb-4 leading-relaxed">This report is an AI-assisted diagnostic. Final clinical decisions must be made by a certified medical provider.</p>
                        <button className="text-primary text-xs font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                        Cardiology Support Center <ChevronRight size={14}/>
                        </button>
                    </motion.div>
                </div>

                {/* Main Content: Result Info */}
                <main className="xl:col-span-3">
                    <ResultCard result={result} />
                </main>
            </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
