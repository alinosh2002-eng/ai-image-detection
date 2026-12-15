import React from 'react';
import { AnalysisRecord } from '../types';
import { Trash2, ExternalLink, Download } from 'lucide-react';

interface Props {
  records: AnalysisRecord[];
  onSelectRecord: (r: AnalysisRecord) => void;
  onDeleteRecord: (id: string) => Promise<void>;
  onNavigateToUpload: () => void;
}

// Downloads one analysis record as a JSON file (the large image preview is left out).
const exportRecord = (r: AnalysisRecord) => {
  const json = JSON.stringify(r, (key, value) => (key === 'imagePreviewUrl' ? undefined : value), 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `analysis_${r.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const HistoryView: React.FC<Props> = ({ records, onSelectRecord, onDeleteRecord, onNavigateToUpload }) => (
  <div className="max-w-4xl mx-auto space-y-4">
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-bold text-white">Database Analysis Records</h2>
      <button onClick={onNavigateToUpload} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg">
        Scan New
      </button>
    </div>

    <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
      {records.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400">No records found.</div>
      ) : (
        records.map((r) => (
          <div key={r.id} className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={r.imagePreviewUrl} className="w-12 h-12 object-cover rounded-lg" />
              <div>
                <p className="text-xs font-bold text-white">{r.imageName}</p>
                <p className="text-[10px] text-slate-400">{new Date(r.analysisDate).toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-xs px-2.5 py-1 rounded font-bold ${r.classification === 'Real' ? 'bg-emerald-950 text-emerald-400' : 'bg-purple-950 text-purple-400'}`}>
                {r.classification} ({r.confidence}%)
              </span>
              <button onClick={() => onSelectRecord(r)} className="text-slate-400 hover:text-white">
                <ExternalLink className="w-4 h-4" />
              </button>
              <button onClick={() => exportRecord(r)} title="Export JSON" className="text-slate-400 hover:text-white">
                <Download className="w-4 h-4" />
              </button>
              <button onClick={() => onDeleteRecord(r.id)} className="text-slate-400 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);