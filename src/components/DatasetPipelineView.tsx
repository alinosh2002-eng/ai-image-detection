import React from 'react';
import { DatasetStats } from '../types';

export const DatasetPipelineView: React.FC<{ stats: DatasetStats }> = ({ stats }) => (
  <div className="max-w-4xl mx-auto space-y-6">
    <h2 className="text-2xl font-bold text-white">10,000 Dataset Architecture & 80/20 Split</h2>
    
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
        <span className="text-[10px] text-slate-400 block uppercase">Total Images</span>
        <span className="text-2xl font-black text-white">{stats.totalImages}</span>
      </div>
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
        <span className="text-[10px] text-indigo-400 block uppercase">Train Split (80%)</span>
        <span className="text-2xl font-black text-indigo-300">{stats.trainSplit}</span>
      </div>
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
        <span className="text-[10px] text-amber-400 block uppercase">Test Split (20%)</span>
        <span className="text-2xl font-black text-amber-300">{stats.testSplit}</span>
      </div>
      <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center">
        <span className="text-[10px] text-emerald-400 block uppercase">Real / AI Pool</span>
        <span className="text-2xl font-black text-emerald-300">5K / 5K</span>
      </div>
    </div>

    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
      <h3 className="text-sm font-bold text-white">4-Stage Preprocessing Pipeline:</h3>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        {stats.preprocessingPipeline.map((p, idx) => (
          <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs">
            <span className="text-indigo-400 font-bold block mb-1">{p.step}</span>
            <p className="text-slate-400 text-[11px]">{p.description}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);