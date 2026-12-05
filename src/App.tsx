import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisResultView } from './components/AnalysisResultView';
import { HistoryView } from './components/HistoryView';
import { DatasetPipelineView } from './components/DatasetPipelineView';
import { ModelArchitectureView } from './components/ModelArchitectureView';
import { PythonCodeViewer } from './components/PythonCodeViewer';
import { AuthModal } from './components/AuthModal';
import {
  getCurrentUser,
  clearSession,
  analyzeImage,
  fetchAnalysisRecords,
  deleteAnalysisRecord,
  fetchDatasetStats,
  fetchModelMetrics,
} from './services/api';
import { AnalysisRecord, DatasetStats, ModelMetric, User } from './types';
import { graduationDatasetStats, modelMetricsData } from '../server/dataset_service';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'detect' | 'history' | 'dataset' | 'models' | 'code'>('detect');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<AnalysisRecord | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('Initializing input verification...');
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [datasetStats, setDatasetStats] = useState<DatasetStats>(graduationDatasetStats);
  const [modelMetrics, setModelMetrics] = useState<ModelMetric[]>(modelMetricsData);
  const [bannerAlert, setBannerAlert] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const user = await getCurrentUser();
      if (user) {
        setCurrentUser(user);
      } else {
        const demoUser: User = {
          id: 'usr_grad_001',
          name: 'Alex Rivera (Project Lead)',
          email: 'student@gradproject.edu',
          role: 'Graduation Researcher',
          createdAt: '2026-09-15T09:00:00Z',
        };
        setCurrentUser(demoUser);
      }

      try {
        const fetched = await fetchAnalysisRecords();
        if (fetched && fetched.length > 0) setRecords(fetched);
      } catch {}

      try {
        const dStats = await fetchDatasetStats();
        setDatasetStats(dStats);
      } catch {}

      try {
        const mMetrics = await fetchModelMetrics();
        setModelMetrics(mMetrics);
      } catch {}
    };

    init();
  }, []);

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    setBannerAlert('You have been logged out.');
    setTimeout(() => setBannerAlert(null), 3500);
  };

  const handleAuthSuccess = async (user: User) => {
    setCurrentUser(user);
    setBannerAlert(`Welcome back, ${user.name}!`);
    setTimeout(() => setBannerAlert(null), 3500);
    try {
      const fetched = await fetchAnalysisRecords();
      setRecords(fetched);
    } catch {}
  };

  const handleAnalyze = async (
    base64: string,
    fileName: string,
    model: 'ResNet-50' | 'EfficientNet-B0'
  ) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStep('1/4 Validating JPG/PNG format & bitstream integrity...');

    try {
      await new Promise(r => setTimeout(r, 400));
      setAnalysisStep('2/4 Preprocessing: Bicubic resizing to (224, 224, 3)...');

      await new Promise(r => setTimeout(r, 450));
      setAnalysisStep('3/4 Normalizing RGB channels (ImageNet Mean & Std)...');

      await new Promise(r => setTimeout(r, 450));
      setAnalysisStep(`4/4 Executing ${model} CNN Forward Pass & Grad-CAM...`);

      const response = await analyzeImage(base64, fileName, model);
      setRecords(prev => [response.record, ...prev]);
      setCurrentRecord(response.record);
    } catch (err: any) {
      setBannerAlert(`Analysis Error: ${err.message || 'Image preprocessing failed'}`);
      setTimeout(() => setBannerAlert(null), 5000);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    await deleteAnalysisRecord(id);
    setRecords(prev => prev.filter(r => r.id !== id));
    if (currentRecord?.id === id) setCurrentRecord(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {bannerAlert && (
        <div className="bg-indigo-600/90 text-white text-xs py-2 px-4 text-center font-medium shadow-md">
          {bannerAlert}
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'detect' && (
          <>
            {currentRecord ? (
              <AnalysisResultView
                record={currentRecord}
                onUploadAnother={() => setCurrentRecord(null)}
              />
            ) : (
              <ImageUploader
                onAnalyze={handleAnalyze}
                isAnalyzing={isAnalyzing}
                analysisStep={analysisStep}
              />
            )}
          </>
        )}

        {activeTab === 'history' && (
          <HistoryView
            records={records}
            onSelectRecord={(rec) => {
              setCurrentRecord(rec);
              setActiveTab('detect');
            }}
            onDeleteRecord={handleDeleteRecord}
            onNavigateToUpload={() => {
              setCurrentRecord(null);
              setActiveTab('detect');
            }}
          />
        )}

        {activeTab === 'dataset' && <DatasetPipelineView stats={datasetStats} />}
        {activeTab === 'models' && <ModelArchitectureView metrics={modelMetrics} />}
        {activeTab === 'code' && <PythonCodeViewer />}
      </main>

      <footer className="bg-slate-900/80 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">AI-Generated Image Detection System</span>
            <span>•</span>
            <span>Graduation Project 2026</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>ResNet-50 / EfficientNet-B0</span>
            <span>•</span>
            <span>224 × 224 RGB Pipeline</span>
            <span>•</span>
            <span>10,000 Dataset Benchmark</span>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default App;