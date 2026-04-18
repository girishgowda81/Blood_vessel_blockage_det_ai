import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, Users, TrendingUp, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState({
    total_patients: 0,
    total_scans: 0,
    severe_cases_percentage: 0,
    average_risk: 0,
    trends: [],
    stage_distribution: [],
    critical_queue: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/dashboard/metrics`)
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Dashboard DB empty or connection error.", err);
        setLoading(false);
      });
  }, []);

  const STAGE_COLORS = {
    'A': '#10b981', // green
    'B': '#3b82f6', // blue
    'C': '#f59e0b', // amber
    'D': '#ef4444'  // red
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, type: 'spring' }
    })
  };

  const metrics = [
    { title: "Total Patients", value: data.total_patients, icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
    { title: "Total Scans", value: data.total_scans, icon: Activity, color: "text-purple-400", bg: "bg-purple-400/10" },
    { title: "Avg Risk Score", value: `${data.average_risk}%`, icon: TrendingUp, color: "text-yellow-400", bg: "bg-yellow-400/10" },
    { title: "Severe Cases", value: `${data.severe_cases_percentage}%`, icon: AlertTriangle, color: "text-red-400", bg: "bg-red-400/10" },
  ];

  if (loading) return <div className="animate-pulse flex items-center justify-center h-full text-white">Loading Clinical Data...</div>;

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Clinical Power Dashboard</h1>
          <p className="text-textMuted max-w-xl text-sm leading-relaxed">
            AI-driven population health monitoring and high-risk patient triage. 
            Automated monitoring across {data.total_patients} registered clinical cases.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs font-bold text-white uppercase tracking-widest">System Operational</span>
        </div>
      </header>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <motion.div
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            key={m.title}
            className="glass-card p-6 flex items-center justify-between group cursor-default"
          >
            <div>
              <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">{m.title}</p>
              <h3 className="text-3xl font-black text-white tracking-tighter">{m.value}</h3>
            </div>
            <div className={`p-4 rounded-2xl ${m.bg} ${m.color} group-hover:scale-110 transition-all duration-300 shadow-inner`}>
              <m.icon size={24} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Risk Staging Hub */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass-card p-8"
        >
          <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="text-primary" /> Population Risk Staging
                </h2>
                <p className="text-xs text-textMuted mt-1">AHA/ACC Clinical Stage Distribution (Total: {data.total_scans} scans)</p>
              </div>
              <Activity className="opacity-10 text-primary" size={32} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-3 h-[280px]">
                {data.stage_distribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.stage_distribution} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                            <XAxis 
                                dataKey="stage" 
                                stroke="#94a3b8" 
                                tickFormatter={(val) => `Stage ${val}`}
                                tickLine={false} 
                                axisLine={false} 
                            />
                            <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: 'rgba(18,26,40,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                {data.stage_distribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={STAGE_COLORS[entry.stage] || '#3b82f6'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-textMuted text-sm italic">
                        Insufficient data for staging visualization.
                    </div>
                )}
            </div>
            
            <div className="flex flex-col gap-4 justify-center">
                {Object.keys(STAGE_COLORS).map(s => (
                    <div key={s} className="flex items-center gap-3">
                        <div className="w-2 h-10 rounded-full" style={{ backgroundColor: STAGE_COLORS[s] }}></div>
                        <div>
                            <p className="text-xs text-textMuted uppercase font-bold tracking-tighter">Stage {s}</p>
                            <p className="text-sm font-bold text-white">
                                {data.stage_distribution.find(i => i.stage === s)?.count || 0} Case(s)
                            </p>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        </motion.div>

        {/* Triage Critical Queue */}
        <motion.div
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ delay: 0.5 }}
           className="glass-card p-8 flex flex-col h-full bg-gradient-to-br from-white/[0.03] to-red-500/[0.03]"
        >
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="text-danger" /> Triage Queue
                </h2>
                <span className="text-[10px] bg-danger/20 text-danger px-2 py-1 rounded-lg font-black uppercase tracking-widest shadow-lg animate-pulse">Critical</span>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {data.critical_queue.length > 0 ? data.critical_queue.map((patient, idx) => (
                    <div 
                        key={idx} 
                        className="group relative flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all cursor-pointer"
                        onClick={() => navigate('/patients')}
                    >
                        <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-xs font-black shadow-md border border-white/5">
                            {patient.risk}%
                        </div>
                        <div className="flex-1">
                            <h4 className="text-sm font-bold text-white group-hover:text-primary transition-colors">{patient.name}</h4>
                            <p className="text-[10px] text-textMuted uppercase tracking-wider">Stage {patient.stage} • {patient.condition}</p>
                        </div>
                        <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-primary" />
                    </div>
                )) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                        <Heart size={40} className="mb-3" />
                        <p className="text-sm font-medium">No critical cases detected.</p>
                    </div>
                )}
            </div>
            
            <button 
                onClick={() => navigate('/patients')}
                className="mt-6 w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest text-textMuted transition-all"
            >
                View Full Patient Index
            </button>
        </motion.div>

      </div>

      {/* Historical Trends Plot */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.8 }}
        className="glass-card p-8"
      >
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-primary" /> Real-Time Clinical Activity
            </h2>
            <div className="flex gap-4">
               <div className="flex items-center gap-2 text-xs text-textMuted">
                   <div className="w-3 h-3 rounded-full bg-primary/20 border border-primary"></div> Risk Trending
               </div>
            </div>
        </div>
        
        {data.trends.length > 0 ? (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(18,26,40,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="risk" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorRisk)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-textMuted text-sm italic border border-dashed border-white/10 rounded-2xl">
            No system activity identified in this period.
          </div>
        )}
      </motion.div>

    </div>
  );
}
