import { Link } from 'react-router-dom';
import { ShieldCheck, Activity, FileText } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <div className="space-y-6 max-w-3xl">
        <h1 className="text-5xl font-extrabold text-white tracking-tight">
          Intelligent Blood Vessel Blockage Detection
        </h1>
        <p className="text-xl text-slate-600">
          Upload ultrasound images and let our advanced AI model analyze them instantly. Receive comprehensive risk assessments and expert recommendations within seconds.
        </p>
        <div className="pt-4">
          <Link to="/scan" className="inline-flex items-center justify-center px-8 py-4 text-base font-medium text-white bg-blue-600 border border-transparent rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
            Start Diagnosis
            <Activity className="ml-2 -mr-1 h-5 w-5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl px-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full mb-4">
            <Activity className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">AI-Powered Analysis</h3>
          <p className="text-slate-600">State-of-the-art CNN model detects stenosis and blockage percentages with high confidence.</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">Risk Assessment</h3>
          <p className="text-slate-600">Combines image analysis with patient health history (diabetes, BP) for a holistic risk score.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full mb-4">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">Instant Medical Reports</h3>
          <p className="text-slate-600">Download comprehensive diagnostic PDF reports to share with specialists or patients.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
