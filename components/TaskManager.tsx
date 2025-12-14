import React, { useState } from 'react';
import { Plus, Check, Star, RefreshCw } from 'lucide-react';
import { Task } from '../types';
import { prioritizeTasksAI } from '../services/geminiService';

const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Prepare Q3 report', priority: 'Medium', completed: false },
    { id: '2', title: 'Buy milk', priority: 'Low', completed: false },
    { id: '3', title: 'Fix critical bug #404', priority: 'High', completed: false },
  ]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(false);

  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTask,
      priority: 'Medium', // Default, AI will fix
      completed: false
    };
    setTasks([...tasks, task]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleAiPrioritize = async () => {
    setLoading(true);
    try {
      const prioritized = await prioritizeTasksAI(tasks);
      setTasks(prioritized);
    } catch (e) {
      console.error("AI Prioritization failed", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Check className="text-secondary" /> Smart Tasks
        </h2>
        <button 
          onClick={handleAiPrioritize}
          disabled={loading}
          className="flex items-center gap-2 bg-secondary hover:bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
        >
          {loading ? <RefreshCw className="animate-spin w-4 h-4"/> : <Star className="w-4 h-4" />}
          AI Prioritize
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a new task..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-secondary"
        />
        <button onClick={addTask} className="bg-primary hover:bg-indigo-600 text-white p-2 rounded-lg">
          <Plus />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {tasks.map(task => (
          <div key={task.id} className={`flex items-center justify-between p-3 rounded-lg border ${task.completed ? 'bg-gray-900 border-gray-800 opacity-50' : 'bg-gray-800 border-gray-700'}`}>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => toggleTask(task.id)}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${task.completed ? 'bg-secondary border-secondary' : 'border-gray-500'}`}
              >
                {task.completed && <Check className="w-3 h-3 text-white" />}
              </button>
              <span className={task.completed ? 'line-through text-gray-400' : 'text-gray-100'}>{task.title}</span>
            </div>
            <span className={`text-xs px-2 py-1 rounded ${
              task.priority === 'High' ? 'bg-red-500/20 text-red-400' :
              task.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-blue-500/20 text-blue-400'
            }`}>
              {task.priority}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskManager;
