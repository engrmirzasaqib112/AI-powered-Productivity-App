import React, { useState } from 'react';
import { PenLine, Wand2, Loader2 } from 'lucide-react';
import { Note } from '../types';
import { organizeNotesAI } from '../services/geminiService';

const NoteTaker: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([
    { id: '1', content: 'Meeting notes: Discuss roadmap for Q4', category: 'Work', timestamp: Date.now() },
    { id: '2', content: 'Grocery list: eggs, bread, milk', category: 'Personal', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [processing, setProcessing] = useState(false);

  const addNote = () => {
    if (!input.trim()) return;
    setNotes([...notes, {
      id: Date.now().toString(),
      content: input,
      timestamp: Date.now()
    }]);
    setInput('');
  };

  const handleOrganize = async () => {
    setProcessing(true);
    try {
      const organized = await organizeNotesAI(notes);
      setNotes(organized);
    } catch (error) {
      console.error("Failed to organize", error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <PenLine className="text-primary" /> Quick Notes
        </h2>
        <button 
          onClick={handleOrganize}
          disabled={processing}
          className="text-xs bg-gray-800 hover:bg-gray-700 text-purple-300 px-3 py-1.5 rounded-lg border border-purple-500/30 flex items-center gap-2"
        >
          {processing ? <Loader2 className="animate-spin w-3 h-3"/> : <Wand2 className="w-3 h-3"/>}
          AI Organize
        </button>
      </div>

      <textarea
        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-primary mb-4 resize-none h-24"
        placeholder="Jot down a quick thought..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
           if(e.key === 'Enter' && !e.shiftKey) {
             e.preventDefault();
             addNote();
           }
        }}
      />

      <div className="flex-1 overflow-y-auto space-y-3">
        {notes.map(note => (
          <div key={note.id} className="bg-gray-800/50 p-3 rounded-lg border border-gray-700">
            <p className="text-gray-300 text-sm mb-2">{note.content}</p>
            {note.category && (
              <span className="text-[10px] uppercase tracking-wider font-semibold bg-primary/20 text-primary px-2 py-0.5 rounded">
                {note.category}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NoteTaker;
