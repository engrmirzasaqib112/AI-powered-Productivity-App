import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { BarChart3 } from 'lucide-react';

const data = [
  { name: 'Mon', tasks: 12, focus: 4 },
  { name: 'Tue', tasks: 19, focus: 5 },
  { name: 'Wed', tasks: 15, focus: 3 },
  { name: 'Thu', tasks: 22, focus: 7 },
  { name: 'Fri', tasks: 18, focus: 6 },
  { name: 'Sat', tasks: 8, focus: 2 },
  { name: 'Sun', tasks: 5, focus: 1 },
];

const Insights: React.FC = () => {
  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
        <BarChart3 className="text-secondary" /> Insights
      </h2>

      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9ca3af" tick={{fill: '#9ca3af'}} />
            <YAxis stroke="#9ca3af" tick={{fill: '#9ca3af'}} />
            <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                itemStyle={{ color: '#fff' }}
            />
            <Bar dataKey="tasks" fill="#6366f1" radius={[4, 4, 0, 0]} name="Tasks Completed" />
            <Bar dataKey="focus" fill="#a855f7" radius={[4, 4, 0, 0]} name="Focus Hours" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 grid grid-cols-2 gap-4">
         <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Total Tasks</p>
            <p className="text-2xl font-bold text-white">99</p>
         </div>
         <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Focus Hours</p>
            <p className="text-2xl font-bold text-white">28</p>
         </div>
      </div>
    </div>
  );
};

export default Insights;
