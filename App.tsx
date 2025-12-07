import React, { useState, useEffect } from 'react';
import { Download, Upload, Trash2, Plus, School, BookOpen, AlertCircle } from 'lucide-react';
import { University, Subject, Score, AppData } from './types';
import ScoreChart from './components/ScoreChart';
import ScoreForm from './components/ScoreForm';

const STORAGE_KEY = 'exam_tracker_data_v1';

// Initial Data for first-time users
const INITIAL_DATA: AppData = {
  universities: [],
  subjects: [],
  scores: [],
};

export default function App() {
  // Global State
  const [data, setData] = useState<AppData>(INITIAL_DATA);
  const [isInitialized, setIsInitialized] = useState(false);

  // Selection State
  const [selectedUniId, setSelectedUniId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');

  // UI State
  const [isUniModalOpen, setIsUniModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [newUniName, setNewUniName] = useState('');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Load from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse data", e);
      }
    }
    setIsInitialized(true);
  }, []);

  // Save to LocalStorage whenever data changes
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isInitialized]);

  // Notifications helper
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // --- Handlers ---

  const handleAddUniversity = () => {
    if (!newUniName.trim()) return;
    const newUni: University = {
      id: crypto.randomUUID(),
      name: newUniName.trim(),
    };
    setData((prev) => ({ ...prev, universities: [...prev.universities, newUni] }));
    setSelectedUniId(newUni.id); // Auto select
    setNewUniName('');
    setIsUniModalOpen(false);
    showNotification(`「${newUni.name}」を追加しました`);
  };

  const handleAddSubject = () => {
    if (!newSubjectName.trim() || !selectedUniId) return;
    const newSubject: Subject = {
      id: crypto.randomUUID(),
      universityId: selectedUniId,
      name: newSubjectName.trim(),
    };
    setData((prev) => ({ ...prev, subjects: [...prev.subjects, newSubject] }));
    setSelectedSubjectId(newSubject.id); // Auto select
    setNewSubjectName('');
    setIsSubjectModalOpen(false);
    showNotification(`「${newSubject.name}」を追加しました`);
  };

  const handleAddScore = (year: number, studentScore: number, cutoffScore: number) => {
    if (!selectedUniId || !selectedSubjectId) return;

    // Check if score exists for this year
    const existingIndex = data.scores.findIndex(
      (s) => s.universityId === selectedUniId && s.subjectId === selectedSubjectId && s.year === year
    );

    if (existingIndex !== -1) {
      // Update existing
      if (!window.confirm(`${year}年度のデータは既に存在します。上書きしますか？`)) return;
      
      const updatedScores = [...data.scores];
      updatedScores[existingIndex] = {
        ...updatedScores[existingIndex],
        studentScore,
        cutoffScore
      };
      setData(prev => ({ ...prev, scores: updatedScores }));
      showNotification(`${year}年度のデータを更新しました`);
    } else {
      // Add new
      const newScore: Score = {
        id: crypto.randomUUID(),
        universityId: selectedUniId,
        subjectId: selectedSubjectId,
        year,
        studentScore,
        cutoffScore,
      };
      setData((prev) => ({ ...prev, scores: [...prev.scores, newScore] }));
      showNotification(`${year}年度のデータを保存しました`);
    }
  };

  const handleDeleteScore = (id: string) => {
    if (!window.confirm('このデータを削除してもよろしいですか？')) return;
    setData((prev) => ({
      ...prev,
      scores: prev.scores.filter((s) => s.id !== id),
    }));
    showNotification('データを削除しました', 'error');
  };

  const handleExport = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `exam_tracker_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Basic validation
        if (json.universities && json.subjects && json.scores) {
          if (window.confirm('現在のデータを上書きしてインポートしますか？この操作は取り消せません。')) {
            setData(json);
            setSelectedUniId('');
            setSelectedSubjectId('');
            showNotification('データをインポートしました');
          }
        } else {
          alert('ファイル形式が無効です。');
        }
      } catch (err) {
        alert('ファイルの読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  // --- Derived Data ---

  const activeSubjects = data.subjects.filter((s) => s.universityId === selectedUniId);
  
  // Filter scores for current selection and sort by year DESCENDING for the table
  const currentScores = data.scores
    .filter((s) => s.universityId === selectedUniId && s.subjectId === selectedSubjectId)
    .sort((a, b) => b.year - a.year);

  const selectedUni = data.universities.find(u => u.id === selectedUniId);
  const selectedSubject = data.subjects.find(s => s.id === selectedSubjectId);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <School className="text-blue-600" size={24} />
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">合格への軌跡</h1>
          </div>
          <div className="flex gap-2">
             <label className="p-2 text-slate-500 hover:text-slate-800 cursor-pointer rounded-full hover:bg-slate-100 transition-colors" title="バックアップを復元">
                <Upload size={20} />
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
             </label>
            <button onClick={handleExport} className="p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 transition-colors" title="データを保存 (JSON)">
              <Download size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-20 right-4 px-4 py-2 rounded-lg shadow-lg text-white text-sm animate-fade-in-down z-50 ${notification.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        
        {/* Controls Area */}
        <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* University Select */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-600">大学</label>
                <button 
                  onClick={() => setIsUniModalOpen(true)}
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                >
                  <Plus size={14} /> 大学を追加
                </button>
              </div>
              <div className="relative">
                <select
                  value={selectedUniId}
                  onChange={(e) => {
                    setSelectedUniId(e.target.value);
                    setSelectedSubjectId(''); // Reset subject
                  }}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow text-slate-700"
                >
                  <option value="">大学を選択してください</option>
                  {data.universities.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                </div>
              </div>
            </div>

            {/* Subject Select */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-600">科目</label>
                <button 
                  onClick={() => selectedUniId ? setIsSubjectModalOpen(true) : alert('先に大学を選択してください')}
                  className={`text-xs flex items-center gap-1 font-medium ${selectedUniId ? 'text-blue-600 hover:text-blue-800' : 'text-slate-400 cursor-not-allowed'}`}
                >
                  <Plus size={14} /> 科目を追加
                </button>
              </div>
              <div className="relative">
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  disabled={!selectedUniId}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow text-slate-700 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">
                    {selectedUniId ? '科目を選択してください' : '大学を選択してください'}
                  </option>
                  {activeSubjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Main Content Area */}
        {selectedUniId && selectedSubjectId ? (
          <>
            <div className="flex items-end justify-between border-b pb-2 border-slate-200">
              <div>
                <span className="text-sm text-slate-500 block mb-1">{selectedUni?.name}</span>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <BookOpen className="text-slate-400" size={24} />
                  {selectedSubject?.name}
                </h2>
              </div>
            </div>

            {/* Input Form */}
            <ScoreForm onAdd={handleAddScore} disabled={false} />

            {/* Chart */}
            <ScoreChart scores={currentScores} />

            {/* Data Table */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                履歴一覧
              </div>
              {currentScores.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500">
                        <th className="px-4 py-3 font-medium">年度</th>
                        <th className="px-4 py-3 font-medium">自分の得点率</th>
                        <th className="px-4 py-3 font-medium">合格最低点</th>
                        <th className="px-4 py-3 font-medium text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentScores.map((score) => (
                        <tr key={score.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-bold text-slate-700">{score.year}年度</td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                              score.studentScore >= score.cutoffScore 
                                ? 'bg-blue-100 text-blue-700' 
                                : 'bg-rose-100 text-rose-700'
                            }`}>
                              {score.studentScore}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{score.cutoffScore}%</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleDeleteScore(score.id)}
                              className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 transition-colors"
                              title="削除"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-400">
                  データがまだありません
                </div>
              )}
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="py-20 flex flex-col items-center justify-center text-center text-slate-400">
             <div className="bg-white p-6 rounded-full shadow-sm mb-4">
                <School size={48} className="text-slate-300" />
             </div>
             <p className="text-lg font-medium text-slate-600 mb-2">大学と科目を選択してください</p>
             <p className="text-sm">上のメニューから選択、または新しく追加して記録を始めましょう。</p>
          </div>
        )}
      </main>

      {/* Modals */}
      {isUniModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 animate-scale-in">
            <h3 className="text-lg font-bold mb-4">大学を追加</h3>
            <input
              autoFocus
              type="text"
              placeholder="大学名 (例: 東洋大学)"
              value={newUniName}
              onChange={e => setNewUniName(e.target.value)}
              className="w-full border border-slate-300 rounded p-3 mb-6 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setIsUniModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded"
              >
                キャンセル
              </button>
              <button 
                onClick={handleAddUniversity}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
              >
                追加する
              </button>
            </div>
          </div>
        </div>
      )}

      {isSubjectModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 animate-scale-in">
            <h3 className="text-lg font-bold mb-4">科目を追加</h3>
            <p className="text-xs text-slate-500 mb-2">選択中の大学: {selectedUni?.name}</p>
            <input
              autoFocus
              type="text"
              placeholder="科目名 (例: 英語、数学IA)"
              value={newSubjectName}
              onChange={e => setNewSubjectName(e.target.value)}
              className="w-full border border-slate-300 rounded p-3 mb-6 focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setIsSubjectModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded"
              >
                キャンセル
              </button>
              <button 
                onClick={handleAddSubject}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
              >
                追加する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}