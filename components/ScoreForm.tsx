import React, { useState } from 'react';
import { PlusCircle, Save } from 'lucide-react';

interface ScoreFormProps {
  onAdd: (year: number, student: number, cutoff: number) => void;
  disabled: boolean;
}

const ScoreForm: React.FC<ScoreFormProps> = ({ onAdd, disabled }) => {
  const [year, setYear] = useState<string>('');
  const [studentScore, setStudentScore] = useState<string>('');
  const [cutoffScore, setCutoffScore] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const y = parseInt(year);
    const s = parseFloat(studentScore);
    const c = parseFloat(cutoffScore);

    if (isNaN(y) || y < 1900 || y > 2100) {
      setError('年度を正しく入力してください (例: 2024)');
      return;
    }
    if (isNaN(s) || s < 0 || s > 100) {
      setError('得点率は 0〜100 の間で入力してください');
      return;
    }
    if (isNaN(c) || c < 0 || c > 100) {
      setError('合格最低点は 0〜100 の間で入力してください');
      return;
    }

    onAdd(y, s, c);
    
    // Reset form mostly, but maybe keep year decrement? No, let's clear for simplicity.
    setYear('');
    setStudentScore('');
    setCutoffScore('');
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 mb-6">
      <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
        <PlusCircle size={20} className="text-blue-500" />
        スコアを追加
      </h3>
      
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-start md:items-end">
        <div className="w-full md:w-1/4">
          <label className="block text-xs font-medium text-slate-500 mb-1">年度</label>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="例) 2025"
            disabled={disabled}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
          />
        </div>
        
        <div className="w-full md:w-1/4">
          <label className="block text-xs font-medium text-slate-500 mb-1">自分の得点率 (%)</label>
          <input
            type="number"
            value={studentScore}
            onChange={(e) => setStudentScore(e.target.value)}
            placeholder="例) 75"
            disabled={disabled}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
          />
        </div>

        <div className="w-full md:w-1/4">
          <label className="block text-xs font-medium text-slate-500 mb-1">合格最低点 (%)</label>
          <input
            type="number"
            value={cutoffScore}
            onChange={(e) => setCutoffScore(e.target.value)}
            placeholder="例) 70"
            disabled={disabled}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
          />
        </div>

        <div className="w-full md:w-auto">
          <button
            type="submit"
            disabled={disabled}
            className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            <Save size={18} />
            保存
          </button>
        </div>
      </form>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
};

export default ScoreForm;