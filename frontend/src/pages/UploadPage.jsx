import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import PatientForm from '../components/PatientForm';
import ImageUpload from '../components/ImageUpload';
import { ArrowRight, ArrowLeft, Loader2, CheckCircle, Activity } from 'lucide-react';

export default function UploadPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [patientData, setPatientData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    diabetes: false,
    bp: 'Normal',
    cholesterol: 'Normal',
    smoking: false
  });

  const handleAnalyze = async () => {
    if (files.length === 0) {
      alert("Please upload at least one scan image.");
      return;
    }
    setLoading(true);

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    formData.append('name', patientData.name);
    formData.append('age', patientData.age);
    formData.append('gender', patientData.gender);
    formData.append('diabetes', patientData.diabetes);
    formData.append('bp', patientData.bp);
    formData.append('cholesterol', patientData.cholesterol);
    formData.append('smoking', patientData.smoking);

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/analyze/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/result', { state: { result: response.data } });
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Analysis failed. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const stepVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <div className="max-w-4xl mx-auto py-4">
      {/* Progress Stepper */}
      <div className="flex items-center justify-between mb-12 px-4">
        {[1, 2].map((i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-500 ${
                step >= i ? 'bg-primary text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-surface text-textMuted border border-white/10'
              }`}>
                {step > i ? <CheckCircle size={20} /> : i}
              </div>
              <span className={`text-xs font-medium uppercase tracking-widest ${step >= i ? 'text-primary' : 'text-textMuted'}`}>
                {i === 1 ? 'Patient Info' : 'Image Upload'}
              </span>
            </div>
            {i < 2 && (
              <div className="flex-1 h-[2px] mx-4 bg-surface relative overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: step > 1 ? "100%" : "0%" }}
                  className="absolute top-0 left-0 h-full bg-primary shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            variants={stepVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-8"
          >
            <PatientForm data={patientData} onChange={setPatientData} />
            <div className="flex justify-end">
              <button 
                onClick={nextStep}
                disabled={!patientData.name || !patientData.age}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Step <ArrowRight size={20} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            variants={stepVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-8"
          >
            <ImageUpload onFilesSelect={setFiles} selectedFiles={files} />
            <div className="flex justify-between items-center bg-surface/30 p-6 rounded-3xl border border-white/5">
              <button onClick={prevStep} className="btn-secondary flex items-center gap-2">
                <ArrowLeft size={20} /> Back
              </button>
              
              <button 
                onClick={handleAnalyze}
                disabled={loading || files.length === 0}
                className="btn-primary flex items-center gap-2 min-w-[180px] justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} /> Analyzing...
                  </>
                ) : (
                  <>
                    <Activity size={20} /> Start AI Analysis
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analysis Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex flex-col items-center justify-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-t-4 border-primary rounded-full shadow-[0_0_20px_rgba(59,130,246,0.6)]"
              />
              <Activity size={40} className="text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Analyzing Vascular Scans</h2>
            <p className="text-textMuted max-w-xs mx-auto">Our AI model is processing hybrid imaging data and calculating vascular risk scores...</p>
          </motion.div>
        </div>
      )}
    </div>
  );
}
