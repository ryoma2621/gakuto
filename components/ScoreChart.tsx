import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Score } from '../types';

interface ScoreChartProps {
  scores: Score[];
}

const ScoreChart: React.FC<ScoreChartProps> = ({ scores }) => {
  // Sort scores by year ascending for the chart
  const sortedScores = [...scores].sort((a, b) => a.year - b.year);

  if (scores.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 text-slate-400">
        データがありません。スコアを追加してください。
      </div>
    );
  }

  return (
    <div className="w-full h-80 bg-white p-4 rounded-lg shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-700 mb-4 text-center">得点率の推移</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={sortedScores}
          margin={{
            top: 5,
            right: 30,
            left: 0,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="year" 
            tick={{ fill: '#64748b' }} 
            padding={{ left: 20, right: 20 }}
          />
          <YAxis 
            domain={[0, 100]} 
            tick={{ fill: '#64748b' }} 
            label={{ value: '得点率 (%)', angle: -90, position: 'insideLeft', fill: '#64748b', style: { textAnchor: 'middle' } }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value: number) => [`${value}%`, '']}
            labelFormatter={(label) => `${label}年度`}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          <Line
            name="自分の得点率"
            type="monotone"
            dataKey="studentScore"
            stroke="#3b82f6" // blue-500
            strokeWidth={3}
            activeDot={{ r: 8 }}
            dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2 }}
          />
          <Line
            name="合格最低点"
            type="monotone"
            dataKey="cutoffScore"
            stroke="#f43f5e" // rose-500
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 4, fill: '#f43f5e', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreChart;