import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  User, 
  Calendar, 
  AlertCircle, 
  ShieldCheck, 
  Activity,
  ArrowUpDown,
  SearchX,
  Plus,
  FileDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [sortOrder, setSortOrder] = useState('desc'); // risk score sort
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = () => {
    setLoading(true);
    axios.get(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/patients/`)
      .then(res => {
        setPatients(res.data);
        setFilteredPatients(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching patients:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    let result = patients.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (activeFilters.includes('critical')) {
      result = result.filter(p => p.latest_scan?.risk_level === 'High');
    }
    if (activeFilters.includes('diabetes')) {
      result = result.filter(p => p.diabetes);
    }
    if (activeFilters.includes('smoking')) {
      result = result.filter(p => p.smoking);
    }
    if (activeFilters.includes('unverified')) {
       result = result.filter(p => !p.latest_scan?.is_verified);
    }

    result.sort((a, b) => {
      const scoreA = a.latest_score || 0;
      const scoreB = b.latest_score || 0;
      return sortOrder === 'desc' ? scoreB - scoreA : scoreA - scoreB;
    });

    setFilteredPatients(result);
  }, [searchTerm, activeFilters, patients, sortOrder]);

  const toggleFilter = (filter) => {
    setActiveFilters(prev => 
      prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
    );
  };

  const exportToCSV = () => {
    if (filteredPatients.length === 0) return;
    
    const headers = ["ID", "Name", "Age", "Gender", "Diabetes", "Smoker", "Blockage (%)", "Risk Level", "Condition", "Clinical Stage", "Verified", "Date Registered"];
    const rows = filteredPatients.map(p => [
      p.id,
      p.name,
      p.age,
      p.gender,
      p.diabetes ? 'Yes' : 'No',
      p.smoking ? 'Yes' : 'No',
      p.latest_scan?.blockage || 'N/A',
      p.latest_scan?.risk_level || 'N/A',
      p.latest_scan?.condition || 'N/A',
      p.latest_scan?.clinical_stage || 'N/A',
      p.latest_scan?.is_verified ? 'Yes' : 'No',
      new Date(p.created_at).toLocaleDateString()
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `VascuScan_Clinical_Index_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const rowVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      <p className="text-textMuted animate-pulse font-medium">Synchronizing Patient Database...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Physician's Patient Index</h1>
          <p className="text-textMuted text-sm">Manage {patients.length} diagnostic records and clinical staging.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={exportToCSV}
            className="btn-secondary flex items-center gap-2 px-6 bg-surface border border-white/5 hover:border-primary/40 text-xs font-bold uppercase tracking-widest"
          >
            <FileDown size={18} /> Export Index (CSV)
          </button>
          <button 
            onClick={() => navigate('/scan')}
            className="btn-primary flex items-center gap-2 px-6 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all"
          >
            <Plus size={20} /> New Clinical Analysis
          </button>
        </div>
      </header>

      {/* Search and Filters Hub */}
      <div className="glass-card p-6 border border-white/5 space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-textMuted group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by Patient Name or Clinical ID..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-white focus:border-primary outline-none transition-all placeholder:text-textMuted/50 shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="flex items-center gap-2 px-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 text-white text-sm font-medium transition-all"
          >
            <ArrowUpDown size={16} className="text-primary" />
            Sort by Risk {sortOrder === 'desc' ? '(High)' : '(Low)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 mr-2 text-[10px] text-textMuted uppercase font-black tracking-widest">
            <Filter size={14}/> Active Triage Filters:
          </div>
          {[
            { id: 'critical', label: 'Critical (Stage D)', icon: AlertCircle },
            { id: 'diabetes', label: 'Diabetic Positive', icon: Activity },
            { id: 'smoking', label: 'Chronic Smokers', icon: Activity },
            { id: 'unverified', label: 'Awaiting Verification', icon: ShieldCheck }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => toggleFilter(f.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                activeFilters.includes(f.id) 
                  ? 'bg-primary/20 text-primary border-primary/40 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                  : 'bg-white/5 text-textMuted border-white/5 hover:bg-white/10'
              }`}
            >
              <f.icon size={14}/> {f.label}
            </button>
          ))}
          {activeFilters.length > 0 && (
            <button 
               onClick={() => setActiveFilters([])}
               className="text-[10px] text-danger uppercase font-bold tracking-widest hover:underline ml-2"
            >
               Clear All
            </button>
          )}
        </div>
      </div>

      {/* Patient Table */}
      <div className="glass-card overflow-hidden border border-white/5 shadow-2xl">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="px-6 py-5 text-[10px] font-black text-textMuted uppercase tracking-widest">Patient Identity</th>
                <th className="px-6 py-5 text-[10px] font-black text-textMuted uppercase tracking-widest text-center">Diagnostic Metrics</th>
                <th className="px-6 py-5 text-[10px] font-black text-textMuted uppercase tracking-widest text-center">Co-morbidities</th>
                <th className="px-6 py-5 text-[10px] font-black text-textMuted uppercase tracking-widest text-center">Clinical Staging</th>
                <th className="px-6 py-5 text-[10px] font-black text-textMuted uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-5 text-[10px] font-black text-textMuted uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="divide-y divide-white/[0.03]"
            >
              {filteredPatients.map((patient) => {
                const latest = patient.latest_scan;
                const riskColor = latest?.risk_level === 'High' ? 'text-danger' : latest?.risk_level === 'Moderate' ? 'text-warning' : 'text-accent';
                
                return (
                  <motion.tr 
                    key={patient.id}
                    variants={rowVariants}
                    className="hover:bg-white/[0.02] transition-all group cursor-pointer"
                    onClick={() => navigate('/result', { state: { result: { ...latest, patient } } })}
                  >
                    <td className="px-6 py-5 min-w-[240px]">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-surface flex items-center justify-center text-primary font-black shadow-lg border border-white/5 group-hover:scale-110 transition-transform">
                          {patient.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white group-hover:text-primary transition-colors">{patient.name}</div>
                          <div className="text-[10px] text-textMuted uppercase tracking-widest flex items-center gap-2">
                             <Calendar size={10}/> Added {new Date(patient.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-sm font-black ${riskColor}`}>{latest ? `${latest.blockage}% Blockage` : 'N/A'}</span>
                        <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                           <div className={`h-full ${latest?.risk_level === 'High' ? 'bg-danger' : 'bg-primary'}`} style={{ width: `${latest?.blockage || 0}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                       <div className="flex justify-center gap-2">
                          {patient.diabetes && <div className="p-2 bg-warning/10 text-warning rounded-lg" title="Diabetes"><Activity size={14}/></div>}
                          {patient.smoking && <div className="p-2 bg-danger/10 text-danger rounded-lg" title="Smoker"><AlertCircle size={14}/></div>}
                          {!patient.diabetes && !patient.smoking && <span className="text-xs text-textMuted opacity-40 italic">None</span>}
                       </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                       {latest ? (
                         <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-black text-white tracking-widest uppercase">
                            Stage {latest.clinical_stage || 'B'}
                         </span>
                       ) : (
                         <span className="text-xs text-textMuted opacity-20">PENDING</span>
                       )}
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex justify-center">
                        {latest?.is_verified ? (
                          <div className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-1 rounded-full uppercase tracking-widest border border-primary/20">
                            <ShieldCheck size={12}/> Verified
                          </div>
                        ) : latest ? (
                          <div className="flex items-center gap-1 text-[10px] font-bold text-textMuted bg-white/5 px-2 py-1 rounded-full uppercase tracking-widest">
                            Provisional
                          </div>
                        ) : (
                           <div className="w-2 h-2 rounded-full bg-white/10 mx-auto"></div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button className="p-2.5 bg-white/5 hover:bg-primary/20 hover:text-white rounded-xl text-textMuted transition-all">
                        <ChevronRight size={20} />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </motion.tbody>
          </table>
        </div>
        
        <AnimatePresence>
          {filteredPatients.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="py-20 flex flex-col items-center justify-center text-center space-y-6"
            >
              <div className="p-8 bg-white/5 rounded-full text-textMuted border border-white/5 border-dashed">
                <SearchX size={48} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">No Matching Clinical Cases</h3>
                <p className="text-textMuted max-w-sm">Adjust your triage filters or search terms to find specific patient diagnostic records.</p>
              </div>
              <button onClick={() => { setSearchTerm(''); setActiveFilters([]); }} className="text-primary text-sm font-bold uppercase tracking-widest hover:underline">
                Reset All Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="mt-8 pt-8 border-t border-white/5 flex items-center justify-between text-[10px] text-textMuted uppercase font-bold tracking-widest">
          <p>© 2026 VascuScan AI Platform • Clinical Operations Mode</p>
          <div className="flex items-center gap-4">
             <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div> DB Status: Integrated</span>
             <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-accent"></div> XAI Analytics: Enabled</span>
          </div>
      </footer>
    </div>
  );
};

export default PatientList;
