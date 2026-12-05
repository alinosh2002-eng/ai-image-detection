import React from 'react';
import { ModelMetric } from '../types';

export const ModelArchitectureView: React.FC<{ metrics: ModelMetric[] }> = ({ metrics }) => (
  <div className="max-w-4xl mx-auto space-y-6">
    <h2 className="text-2xl font-bold text-white">CNN Models: ResNet-50 vs EfficientNet-B0</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {metrics.map((m) => (
        <div key={m.name} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-lg font-black text-white">{m.name}</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 block">Accuracy:</span>
              <span className="font-bold text-indigo-400 text-base">{m.accuracy}%</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 block">F1-Score:</span>
              <span className="font-bold text-emerald-400 text-base">{m.f1Score}%</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 block">Params:</span>
              <span className="font-bold text-white">{m.parameters}</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 block">Speed:</span>
              <span className="font-bold text-white">{m.inferenceSpeed}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);