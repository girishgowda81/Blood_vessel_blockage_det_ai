import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
  Activity, 
  AlertTriangle, 
  ShieldCheck, 
  FileText, 
  TrendingUp, 
  Zap, 
  BrainCircuit, 
  CheckCircle2, 
  AlertCircle,
  Stethoscope,
  Pill,
  Apple,
  Wind,
  Dumbbell,
  Scale,
  Crosshair,
  Microscope,
  Info,
  Clock,
  Save,
  MessageSquare,
  ShieldAlert,
  HelpCircle,
  ActivitySquare
} from 'lucide-react';

const GlossaryTooltip = ({ term, definition }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block ml-1 align-middle">
      <div 
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="cursor-help text-primary/60 hover:text-primary transition-colors"
      >
        <HelpCircle size={14} />
      </div>
      <AnimatePresence>
        {show && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-4 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl text-[10px] leading-relaxed text-textMuted font-medium"
          >
            <div className="text-white font-bold mb-1 uppercase tracking-widest">{term}</div>
            {definition}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 border-r border-b border-white/10 rotate-45 -mt-1" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const RiskGauge = ({ score, label = "Risk Score", size = "lg" }) => {
  const radius = size === "lg" ? 80 : 50;
  const stroke = size === "lg" ? 12 : 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = (s) => {
    if (s > 75) return '#ef4444'; // red
    if (s > 40) return '#f59e0b'; // amber
    return '#10b981'; // green
  };

  return (
    <div className="relative flex items-center justify-center">
      <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
        <circle stroke="rgba(255,255,255,0.05)" fill="transparent" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius} />
        <motion.circle
          stroke={getColor(score)}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          style={{ filter: `drop-shadow(0 0 10px ${getColor(score)}44)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`${size === 'lg' ? 'text-4xl' : 'text-xl'} font-bold text-white leading-none`}>{Math.round(score)}%</span>
        <span className={`${size === 'lg' ? 'text-[10px]' : 'text-[8px]'} text-textMuted uppercase font-bold tracking-tighter`}>{label}</span>
      </div>
    </div>
  );
};

export default function ResultCard({ result }) {
  const [isVerified, setIsVerified] = useState(result.is_verified || false);
  const [notes, setNotes] = useState(result.doctor_notes || '');
  const [isSaving, setIsSaving] = useState(false);

  const isHighRisk = result.risk_level === 'High';
  const isModerateRisk = result.risk_level === 'Moderate';
  
  const handleSaveVerifiedStatus = async () => {
    if (!result.id) return;
    setIsSaving(true);
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/patients/scans/${result.id}?is_verified=${isVerified}&doctor_notes=${encodeURIComponent(notes)}`);
    } catch (err) {
      console.error("Failed to save clinical verification", err);
    } finally {
      setIsSaving(false);
    }
  };

  const getSeverityIcon = () => {
    if (isHighRisk) return <AlertTriangle className="text-danger" size={28} />;
    if (isModerateRisk) return <AlertCircle className="text-warning" size={28} />;
    return <ShieldCheck className="text-accent" size={28} />;
  };

  const getSeverityBg = () => {
    if (isHighRisk) return 'bg-danger/10 border-danger/20 shadow-[0_0_50px_rgba(239,68,68,0.05)]';
    if (isModerateRisk) return 'bg-warning/10 border-warning/20';
    return 'bg-accent/10 border-accent/20';
  };

  const recommendations = result.recommendation ? result.recommendation.split('\n') : [];
  const mainRecommendation = recommendations.length > 0 ? recommendations[0] : "No specific recommendations available.";
  const clinicalStage = result.clinical_stage || (isHighRisk ? 'D' : isModerateRisk ? 'C' : 'B');

  const protocols = {
    'Healthy': { guideline: 'AHA Preventive Staging', therapy: 'Lifestyle Monitoring', meds: ['None'], next: 'Annual follow-up' },
    'Mild': { guideline: 'ACC Preventive Care', therapy: 'Early Intervention', meds: ['ASA (81mg)', 'Omega-3'], next: '6-Month review' },
    'Moderate': { guideline: 'Chronic Vascular Staging', therapy: 'Pharmacological Support', meds: ['Statin (40mg)', 'ACEi'], next: '3-Month Stress Test' },
    'Severe': { guideline: 'Critical Surgical ACS', therapy: 'Immediate Intervention', meds: ['Heparin', 'DAPT', 'Surgical Consult'], next: 'Urgent Cardiology Consult' }
  };

  const protocol = protocols[result.condition] || protocols['Healthy'];

  return (
    <div className="space-y-8 h-full">
      
      {/* Top Banner Status */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-3xl border flex items-center gap-6 relative overflow-hidden group ${getSeverityBg()}`}
      >
        <div className="p-4 rounded-2xl bg-white/5 backdrop-blur-md shadow-inner">
          {getSeverityIcon()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {result.condition} Diagnostic Findings
            </h2>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
              isHighRisk ? 'bg-danger/20 text-danger animate-pulse' : 
              isModerateRisk ? 'bg-warning/20 text-warning' : 'bg-accent/20 text-accent'
            }`}>
              {result.risk_level} Risk Assessment
            </span>
            {isVerified && (
                <span className="flex items-center gap-1.5 px-3 py-1 bg-primary/20 text-primary border border-primary/20 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                   <ShieldCheck size={12}/> Physician Verified
                </span>
            )}
          </div>
          <p className="text-textMuted text-sm max-w-2xl leading-relaxed">{mainRecommendation}</p>
        </div>
        
        <div className="hidden md:flex flex-col items-end">
            <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1 text-right">AHA Clinical Stage</p>
            <div className={`text-2xl font-black px-4 py-1 rounded-xl border-2 shadow-lg ${
                clinicalStage === 'D' ? 'border-danger text-danger' : 
                clinicalStage === 'C' ? 'border-warning text-warning' : 'border-accent text-accent'
            }`}>
                Stage {clinicalStage} <GlossaryTooltip term="Clinical Staging" definition="AHA/ACC Classification System for disease progression." />
            </div>
        </div>
      </motion.div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Risk Analysis Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-8 flex flex-col items-center justify-center text-center space-y-8 bg-gradient-to-br from-surface to-transparent"
        >
          <RiskGauge score={result.risk_score} />
          
          <div className="w-full space-y-4">
             <div className="flex justify-between items-center px-4 py-3 bg-white/5 rounded-2xl border border-white/5 transition-all hover:border-primary/30">
                <span className="text-textMuted text-[11px] flex items-center gap-2 uppercase tracking-widest font-bold"><Zap size={14} className="text-primary"/> AI Confidence</span>
                <span className="text-white font-black">{result.confidence}%</span>
             </div>
             <div className="flex justify-between items-center px-4 py-3 bg-white/5 rounded-2xl border border-white/5 transition-all hover:border-accent/30">
                <span className="text-textMuted text-[11px] flex items-center gap-2 uppercase tracking-widest font-bold"><TrendingUp size={14} className="text-accent"/> Luminal Stenosis</span>
                <span className="text-white font-black">{result.blockage}% <GlossaryTooltip term="Stenosis" definition="The abnormal narrowing of a passage in the body, here referring to vascular occlusion." /></span>
             </div>
          </div>
        </motion.div>

        {/* XAI Heatmap & Prognosis */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 glass-card p-8 flex flex-col bg-gradient-to-tr from-surface to-white/[0.02]"
        >
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <ActivitySquare className="text-primary" /> Cerebrovascular Outlook
              </h3>
              <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mt-1">10-Year Risk Probability Model</p>
            </div>
            <div className="flex gap-2">
                <div className="px-3 py-1 bg-white/5 border border-white/5 rounded-lg text-[10px] text-textMuted uppercase font-bold tracking-tighter">CDSS Enabled</div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Probability Gauge */}
            <div className="bg-white/5 rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center relative group min-h-[140px]">
                <div className="absolute top-4 right-4"><Info size={16} className="text-textMuted opacity-30"/></div>
                <RiskGauge score={result.stroke_risk_prob || 15} size="sm" label="Stroke Risk" />
                <div className="mt-4 text-center">
                    <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">CVD Forecast</p>
                    <p className="text-xs text-white font-medium opacity-80 decoration-primary/40 underline underline-offset-4">High Probability for Stage {clinicalStage}</p>
                </div>
            </div>
            
            {/* Heatmap Thumbnail */}
            <div className="space-y-4">
              <div className="relative group aspect-video rounded-2xl overflow-hidden border border-primary/20 shadow-2xl bg-surface/50">
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Zap className="text-white drop-shadow-lg" size={32} />
                  </div>
                  {result.heatmap_data || result.heatmap ? (
                    <img 
                        src={result.heatmap || `data:image/jpeg;base64,${result.heatmap_data}`} 
                        alt="prognosis_map" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-textMuted gap-2">
                        <ShieldAlert size={24} />
                        <span className="text-[10px] uppercase font-bold tracking-widest">No Active Heatmap Data</span>
                    </div>
                  )}
              </div>
              <p className="text-[10px] text-textMuted text-center font-bold tracking-widest uppercase">
                  AI Structural Analysis Map <GlossaryTooltip term="Echogenic Map" definition="A visual representation of ultrasound return signals, highlighting dense calcification (XAI hotspots)." />
              </p>
            </div>
          </div>
        </motion.div>

      </div>
      
      {/* Mid-Row: Verification & Protocol */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Clinical Verification Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card p-8 border border-white/5 relative overflow-hidden group shadow-2xl"
          >
              <div className="flex items-center justify-between mb-8">
                  <div>
                      <h3 className="text-xl font-bold text-white mb-1">Case Verification Panel</h3>
                      <p className="text-xs text-textMuted uppercase tracking-widest font-black">Physican-In-The-Loop Sign-off</p>
                  </div>
                  <CheckCircle2 className={`${isVerified ? 'text-primary' : 'text-textMuted/20'} transition-colors duration-500`} size={32} />
              </div>

              <div className="space-y-6">
                  <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 hover:border-primary/30 transition-all">
                      <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl ${isVerified ? 'bg-primary/20 text-primary' : 'bg-white/5 text-textMuted'} transition-colors`}>
                              <ShieldCheck size={24}/>
                          </div>
                          <div>
                              <p className="text-sm font-bold text-white">Certify Analysis</p>
                              <p className="text-xs text-textMuted leading-tight">Doctor verifies findings match clinical standards.</p>
                          </div>
                      </div>
                      <button 
                        onClick={() => setIsVerified(!isVerified)}
                        className={`w-14 h-8 rounded-full p-1 relative transition-colors ${isVerified ? 'bg-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-white/5 border border-white/10'}`}
                      >
                         <motion.div animate={{ x: isVerified ? 24 : 0 }} className="w-6 h-6 bg-white rounded-full shadow-lg" />
                      </button>
                  </div>

                  <div className="relative">
                      <div className="flex items-center gap-2 mb-3 text-xs text-textMuted font-bold uppercase tracking-widest">
                          <MessageSquare size={14}/> Diagnostic Notes & Impressions
                      </div>
                      <textarea 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add professional observations or triage recommendations..."
                        className="w-full h-28 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm text-white focus:border-primary outline-none transition-all placeholder:text-textMuted/50 custom-scrollbar resize-none font-medium mb-1"
                      />
                  </div>

                  <button 
                    onClick={handleSaveVerifiedStatus}
                    disabled={isSaving}
                    className="w-full py-4 bg-primary hover:bg-primary/90 text-white font-bold text-sm uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-all active:scale-95 disabled:opacity-50"
                  >
                     {isSaving ? <Clock className="animate-spin" size={18}/> : <Save size={18}/>}
                     {isSaving ? 'Synchronizing Clinical Index...' : 'Persist Verified Record'}
                  </button>
              </div>
          </motion.div>

          {/* Standard CDSS Protocol */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col gap-6"
        >
            <div className="flex-1 glass-card p-8 border-l-4 border-l-primary relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Scale size={80}/></div>
                <h4 className="text-sm font-bold text-white mb-8 flex items-center gap-2 uppercase tracking-widest font-black">
                    <ShieldAlert size={18} className="text-primary"/> Standard Recommendation System
                </h4>
                
                <div className="space-y-5">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/20 transition-all">
                        <div className="flex items-center gap-2 text-[9px] text-textMuted uppercase tracking-widest mb-1.5 font-black">
                           <Crosshair size={12} className="text-accent"/> Guideline Mapping
                        </div>
                        <p className="text-sm text-white font-black">{protocol.guideline}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2 text-[9px] text-textMuted uppercase tracking-widest mb-1.5 font-black">
                            <Pill size={12} className="text-danger"/> Therapy <GlossaryTooltip term="DAPT" definition="Dual Antiplatelet Therapy (e.g., Aspirin + Clopidogrel), often used for significant vascular blockage." />
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {protocol.meds.map((m, idx) => (
                                    <span key={idx} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-[9px] text-white/50">{m}</span>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-2 text-[9px] text-textMuted uppercase tracking-widest mb-1.5 font-black">
                            <Clock size={12} className="text-accent"/> Follow-Up
                            </div>
                            <p className="text-[11px] text-white/80 font-bold leading-tight">{protocol.next}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className={`p-6 rounded-3xl border ${
                 clinicalStage === 'D' ? 'bg-danger/10 border-danger/20' : 'bg-primary/10 border-primary/20 shadow-lg'
            } flex items-center gap-4`}>
                <div className={`p-3 rounded-xl bg-white/10 ${clinicalStage === 'D' ? 'text-danger' : 'text-primary'}`}>
                    <Microscope size={20}/>
                </div>
                <div>
                    <p className="text-[10px] text-textMuted uppercase font-black tracking-widest">Protocol Priority Status</p>
                    <p className="text-sm text-white font-black">Stage {clinicalStage}: {protocol.therapy}</p>
                </div>
            </div>
        </motion.div>
      </div>

    </div>
  );
}
