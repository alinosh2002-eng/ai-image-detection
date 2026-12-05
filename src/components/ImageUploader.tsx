import React, { useState, useRef } from 'react';
import { Upload, Sparkles, AlertCircle, RefreshCw, Cpu } from 'lucide-react';
import { sampleTestImages } from '../data/sampleImages';

interface Props {
  onAnalyze: (base64: string, fileName: string, model: 'ResNet-50' | 'EfficientNet-B0') => Promise<void>;
  isAnalyzing: boolean;
  analysisStep: string;
}

export const ImageUploader: React.FC<Props> = ({ onAnalyze, isAnalyzing, analysisStep }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<'ResNet-50' | 'EfficientNet-B0'>('ResNet-50');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'jpg' && ext !== 'jpeg' && ext !== 'png') {
      setError('Format Error: Only JPG and PNG are accepted.');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-white">AI-Generated Image Detection System</h1>
        <p className="text-xs text-slate-400">Upload an image to classify Real vs AI-Generated with confidence score.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-800">
          <span className="text-xs text-slate-400 font-semibold uppercase">CNN Model</span>
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setModel('ResNet-50')}
              className={`px-3 py-1 text-xs rounded-lg ${model === 'ResNet-50' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
            >
              ResNet-50
            </button>
            <button
              onClick={() => setModel('EfficientNet-B0')}
              className={`px-3 py-1 text-xs rounded-lg ${model === 'EfficientNet-B0' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
            >
              EfficientNet-B0
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs flex gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!previewUrl ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-12 text-center cursor-pointer bg-slate-950/50"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              accept=".jpg,.jpeg,.png"
              className="hidden"
            />
            <Upload className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-white">Click or drag image here</h3>
            <p className="text-xs text-slate-500 mt-1">Supports JPG and PNG</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-slate-950 p-2 rounded-xl flex items-center justify-center max-h-[380px]">
              <img src={previewUrl} alt="Preview" className="max-h-[360px] object-contain rounded-lg" />
            </div>

            {isAnalyzing ? (
              <div className="p-4 bg-slate-950 border border-indigo-500/30 rounded-xl text-center space-y-2">
                <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin mx-auto" />
                <p className="text-xs text-indigo-300">{analysisStep}</p>
              </div>
            ) : (
              <div className="flex justify-between items-center pt-2">
                <span className="text-xs text-slate-400">{fileName}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPreviewUrl(null)} className="px-4 py-2 bg-slate-800 text-xs text-slate-300 rounded-xl">
                    Change
                  </button>
                  <button
                    onClick={() => onAnalyze(previewUrl, fileName, model)}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    Analyze Image
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <h3 className="text-xs font-bold text-slate-300 mb-3">Quick Benchmark Samples:</h3>
        <div className="flex gap-3">
          {sampleTestImages.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setFileName(s.name);
                setPreviewUrl(s.thumbnailUrl);
              }}
              className="p-2 bg-slate-950 rounded-xl border border-slate-800 text-left hover:border-indigo-500 text-xs text-slate-300"
            >
              <img src={s.thumbnailUrl} className="w-20 h-20 object-cover rounded mb-1" />
              <span>{s.label} ({s.generatorOrSource})</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};