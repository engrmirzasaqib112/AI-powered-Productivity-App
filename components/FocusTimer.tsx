import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Coffee } from 'lucide-react';

const FocusTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'FOCUS' | 'BREAK'>('FOCUS');

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Auto switch mode for demo purposes
      if (mode === 'FOCUS') {
        setMode('BREAK');
        setTimeLeft(5 * 60);
      } else {
        setMode('FOCUS');
        setTimeLeft(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'FOCUS' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col items-center justify-center h-full relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gray-700">
        <div 
          className="h-full bg-secondary transition-all duration-1000"
          style={{ width: `${((mode === 'FOCUS' ? 1500 : 300) - timeLeft) / (mode === 'FOCUS' ? 1500 : 300) * 100}%` }}
        />
      </div>

      <div className={`mb-6 p-4 rounded-full ${mode === 'FOCUS' ? 'bg-primary/20 text-primary' : 'bg-green-500/20 text-green-400'}`}>
        {mode === 'FOCUS' ? <RotateCcw className="w-8 h-8 opacity-0" /> /* Spacer */ : <Coffee className="w-8 h-8" />}
        {mode === 'FOCUS' && <div className="w-8 h-8 border-2 border-primary rounded-full animate-pulse" />}
      </div>

      <h3 className="text-gray-400 text-sm tracking-widest uppercase mb-2">
        {mode === 'FOCUS' ? 'Focus Session' : 'Short Break'}
      </h3>
      
      <div className="text-7xl font-mono font-bold text-white mb-8 tracking-tighter">
        {formatTime(timeLeft)}
      </div>

      <div className="flex gap-4">
        <button 
          onClick={toggleTimer}
          className="w-16 h-16 rounded-full bg-white text-dark hover:bg-gray-200 flex items-center justify-center transition-colors"
        >
          {isActive ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </button>
        <button 
          onClick={resetTimer}
          className="w-16 h-16 rounded-full bg-gray-800 text-white hover:bg-gray-700 border border-gray-600 flex items-center justify-center transition-colors"
        >
          <RotateCcw className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default FocusTimer;
