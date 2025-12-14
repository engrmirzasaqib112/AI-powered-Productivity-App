import React, { useState } from 'react';
import Layout from './components/Layout';
import TaskManager from './components/TaskManager';
import NoteTaker from './components/NoteTaker';
import FocusTimer from './components/FocusTimer';
import Insights from './components/Insights';
import AiAssistant from './components/AiAssistant';
import CreativeStudio from './components/CreativeStudio';
import LiveConversation from './components/LiveConversation';
import { AppView } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);

  const renderContent = () => {
    switch (currentView) {
      case AppView.TASKS:
        return <TaskManager />;
      case AppView.NOTES:
        return <NoteTaker />;
      case AppView.FOCUS:
        return <FocusTimer />;
      case AppView.ASSISTANT:
        return <AiAssistant />;
      case AppView.CREATIVE:
        return <CreativeStudio />;
      case AppView.LIVE:
        return <LiveConversation />;
      case AppView.DASHBOARD:
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            <div className="col-span-1 md:col-span-2 lg:col-span-1 h-96"><Insights /></div>
            <div className="h-96"><TaskManager /></div>
            <div className="h-96"><NoteTaker /></div>
            <div className="h-96"><FocusTimer /></div>
          </div>
        );
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderContent()}
    </Layout>
  );
};

export default App;
