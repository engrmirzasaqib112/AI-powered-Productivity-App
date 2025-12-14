import React from 'react';
import { 
  CheckSquare, 
  StickyNote, 
  Clock, 
  LayoutDashboard, 
  MessageSquare,
  Sparkles,
  Radio
} from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  children: React.ReactNode;
}

const NavItem: React.FC<{ 
  icon: React.ElementType, 
  label: string, 
  active: boolean, 
  onClick: () => void 
}> = ({ icon: Icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      active 
        ? 'bg-primary text-white shadow-lg shadow-primary/30' 
        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium">{label}</span>
  </button>
);

const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children }) => {
  return (
    <div className="min-h-screen bg-dark text-gray-100 font-sans flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-gray-800 flex flex-col p-4 hidden md:flex">
        <div className="mb-8 px-4 py-2">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Nexus AI
          </h1>
          <p className="text-xs text-gray-500">Productivity Suite</p>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={currentView === AppView.DASHBOARD} 
            onClick={() => onNavigate(AppView.DASHBOARD)} 
          />
          <NavItem 
            icon={CheckSquare} 
            label="Tasks" 
            active={currentView === AppView.TASKS} 
            onClick={() => onNavigate(AppView.TASKS)} 
          />
          <NavItem 
            icon={StickyNote} 
            label="Notes" 
            active={currentView === AppView.NOTES} 
            onClick={() => onNavigate(AppView.NOTES)} 
          />
          <NavItem 
            icon={Clock} 
            label="Focus" 
            active={currentView === AppView.FOCUS} 
            onClick={() => onNavigate(AppView.FOCUS)} 
          />
          <div className="pt-4 pb-2 text-xs font-semibold text-gray-500 px-4 uppercase tracking-wider">
            AI Tools
          </div>
          <NavItem 
            icon={MessageSquare} 
            label="Assistant" 
            active={currentView === AppView.ASSISTANT} 
            onClick={() => onNavigate(AppView.ASSISTANT)} 
          />
          <NavItem 
            icon={Sparkles} 
            label="Creative Studio" 
            active={currentView === AppView.CREATIVE} 
            onClick={() => onNavigate(AppView.CREATIVE)} 
          />
          <NavItem 
            icon={Radio} 
            label="Live Voice" 
            active={currentView === AppView.LIVE} 
            onClick={() => onNavigate(AppView.LIVE)} 
          />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative flex flex-col">
        {/* Mobile Header */}
        <div className="md:hidden bg-card border-b border-gray-800 p-4 flex justify-between items-center">
          <h1 className="font-bold text-primary">Nexus AI</h1>
          <select 
            value={currentView} 
            onChange={(e) => onNavigate(e.target.value as AppView)}
            className="bg-gray-900 border border-gray-700 rounded p-1 text-sm text-white"
          >
            {Object.values(AppView).map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
