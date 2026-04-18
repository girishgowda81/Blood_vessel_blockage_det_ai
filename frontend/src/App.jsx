import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/UploadPage';
import ResultPage from './pages/ResultPage';
import PatientList from './pages/PatientList';
import Home from './pages/Home';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/scan" element={<UploadPage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="/patients" element={<PatientList />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
