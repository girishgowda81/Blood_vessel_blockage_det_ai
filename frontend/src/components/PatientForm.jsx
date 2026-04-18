import React from 'react';
import { User, Calendar, Activity, HeartPulse, Droplet, Flame } from 'lucide-react';

export default function PatientForm({ data, onChange }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    onChange({
      ...data,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  return (
    <div className="w-full h-full p-8 md:p-12 glass-card rounded-3xl relative overflow-hidden">
      
      {/* Decorative Orbs inside card */}
      <div className="absolute top-[-10%] right-[-10%] w-40 h-40 bg-accent/10 rounded-full blur-[50px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-40 h-40 bg-primary/10 rounded-full blur-[50px] pointer-events-none" />

      <h3 className="text-2xl font-bold mb-8 text-white flex items-center gap-3">
        <User className="text-primary" /> Patient Information
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        
        {/* Name */}
        <div className="col-span-1 md:col-span-2 space-y-2">
          <label className="text-sm font-medium text-textMuted flex items-center gap-2">
            <User size={16} /> Full Name
          </label>
          <input 
            type="text" 
            name="name" 
            value={data.name || ''} 
            onChange={handleChange} 
            placeholder="e.g. John Doe"
            className="input-field"
          />
        </div>

        {/* Age */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-textMuted flex items-center gap-2">
             <Calendar size={16} /> Age
          </label>
          <input 
            type="number" 
            name="age" 
            value={data.age || ''} 
            onChange={handleChange} 
            placeholder="Years"
            className="input-field"
          />
        </div>

        {/* Gender */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-textMuted flex items-center gap-2">
             <Activity size={16} /> Gender
          </label>
          <div className="flex gap-4 p-1">
            {['Male', 'Female', 'Other'].map((g) => (
              <label key={g} className="flex items-center gap-2 cursor-pointer text-white">
                <input 
                  type="radio" 
                  name="gender" 
                  value={g} 
                  checked={data.gender === g} 
                  onChange={handleChange} 
                  className="w-4 h-4 text-primary bg-surface border-white/20 focus:ring-primary focus:ring-2"
                />
                {g}
              </label>
            ))}
          </div>
        </div>

        {/* BP */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-textMuted flex items-center gap-2">
             <HeartPulse size={16} className="text-red-400" /> Blood Pressure
          </label>
          <select 
            name="bp" 
            value={data.bp || 'Normal'} 
            onChange={handleChange} 
            className="input-field appearance-none"
          >
            <option value="Normal">Normal (&lt; 120/80)</option>
            <option value="Elevated">Elevated (120-129 / &lt;80)</option>
            <option value="High">High (Hypertension)</option>
          </select>
        </div>

        {/* Cholesterol */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-textMuted flex items-center gap-2">
             <Droplet size={16} className="text-yellow-400" /> Cholesterol Level
          </label>
          <select 
            name="cholesterol" 
            value={data.cholesterol || 'Normal'} 
            onChange={handleChange} 
            className="input-field appearance-none"
          >
            <option value="Normal">Normal</option>
            <option value="Borderline">Borderline High</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* Toggles */}
        <div className="col-span-1 md:col-span-2 flex flex-col sm:flex-row gap-6 p-6 glass-panel rounded-2xl mt-4">
          <label className="flex items-center gap-4 cursor-pointer">
            <div className="relative">
              <input 
                type="checkbox" 
                name="diabetes" 
                checked={data.diabetes || false} 
                onChange={handleChange} 
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface border border-white/10 rounded-full peer peer-checked:bg-primary/50 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
            </div>
            <span className="text-white font-medium flex items-center gap-2">
               Patient has Diabetes
            </span>
          </label>

          <label className="flex items-center gap-4 cursor-pointer">
            <div className="relative">
              <input 
                type="checkbox" 
                name="smoking" 
                checked={data.smoking || false} 
                onChange={handleChange} 
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface border border-white/10 rounded-full peer peer-checked:bg-primary/50 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
            </div>
            <span className="text-white font-medium flex items-center gap-2">
               <Flame size={16} className="text-orange-400"/> Smoker
            </span>
          </label>
        </div>

      </div>
    </div>
  );
}
