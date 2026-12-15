import React, { useState } from 'react';
import { AnalysisRecord } from '../types';
import { ShieldCheck, Sparkles, ArrowLeft, Eye } from 'lucide-react';

interface Props {
  record: AnalysisRecord;
  onUploadAnother: () => void;
}

export const AnalysisResultView: React.FC<Props> = ({ record, onUploadAnother }) => {
  const [showGradCam, setShowGradCam] = useState(false);
  const isAI = record.classification === 'AI-Generated';

  // Timings: field names may differ in your AnalysisRecord type (see note below)
  const rec = record as any;
  const preprocessMs = rec.preprocessingTimeMs;
  const inferenceMs = rec.inferenceTimeMs;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <button
          onClick={onUploadAnother}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl border border-slate-800 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Upload Another Image
        </button>
      </div>

      <div
        className={`p-6 rounded-2xl border ${
          isAI ? 'bg-purple-950/40 border-purple-500/40 text-purple-100' : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
        }`}
      >
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white ${isAI ? 'bg-purple-600' : 'bg-emerald-600'}`}>
              {isAI ? <Sparkles className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold opacity-75">Classification Result</span>
              <h2 className="text-2xl font-black text-white">{record.classification}</h2>
              <p className="text-xs text-slate-300">Model: {record.modelUsed}</p>
            </div>
          </div>

          <div className="bg-slate-950 px-6 py-3 rounded-2xl border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Confidence</span>
            <div className="text-3xl font-black text-white">{record.confidence}%</div>
          </div>
        </div>

        {(preprocessMs !== undefined || inferenceMs !== undefined) && (
          <div className="mt-4 pt-3 border-t border-slate-700/50 flex gap-6 text-xs text-slate-300">
            {preprocessMs !== undefined && <span>Preprocessing: {preprocessMs} ms</span>}
            {inferenceMs !== undefined && <span>Inference: {inferenceMs} ms</span>}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-indigo-400" />
              Inspected Image (224×224)
            </h3>
            <button
              onClick={() => setShowGradCam(!showGradCam)}
              className="text-xs px-2.5 py-1 bg-slate-800 text-slate-300 rounded border border-slate-700"
            >
              {showGradCam ? 'Hide Overlay' : 'Illustrative overlay – not real Grad-CAM'}
            </button>
          </div>

          <div className="relative bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center min-h-[280px]">
            <img src={record.imagePreviewUrl} alt="Analyzed" className="max-h-[300px] object-contain rounded" />
            {showGradCam && (
              <div
                className="absolute inset-0 mix-blend-color-dodge opacity-70"
                style={{
                  background: isAI
                    ? 'radial-gradient(circle, rgba(255,0,128,0.8) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(0,255,128,0.7) 0%, transparent 70%)',
                }}
              />
            )}
          </div>
          {showGradCam && (
            <p className="text-[10px] text-amber-400">Illustrative overlay – not real Grad-CAM</p>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <p className="text-[11px] font-semibold text-amber-400">Heuristic values – computed, not validated</p>
          <h3 className="text-xs font-bold text-white">Forensic Indicators:</h3>
          {Object.entries(record.indicators).map(([key, val]) => (
            <div key={key}>
              <div className="flex justify-between text-xs mb-1 text-slate-300">
                <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <span className="font-mono">{val}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${val}%` }} />
              </div>
            </div>
          ))}

          <button
            onClick={onUploadAnother}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl mt-4"
          >
            Upload Another Image
          </button>
        </div>
      </div>
    </div>
  );
};
