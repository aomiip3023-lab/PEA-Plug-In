
import React, { useState, useEffect, useMemo } from 'react';
import { UserRole, AppState, Ticket, ElectricityUser, TicketStatus } from './types';
import { MOCK_USERS, MOCK_TICKETS, DEPARTMENTS } from './constants';
import { 
  LayoutDashboard, 
  Search, 
  FileText, 
  LogOut, 
  AlertCircle, 
  User as UserIcon
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import UserSearch from './pages/UserSearch';
import TicketDetail from './pages/TicketDetail';
import TicketManagement from './pages/TicketManagement';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentUser: null,
    users: MOCK_USERS,
    tickets: MOCK_TICKETS
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'search' | 'tickets'>('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  useEffect(() => {
    if (!appState.currentUser) {
      setAppState(prev => ({
        ...prev,
        currentUser: { name: 'คุณสมร ใจดี', role: UserRole.ADMIN }
      }));
    }
  }, []);

  const handleUpdateTicket = (updatedTicket: Ticket) => {
    setAppState(prev => ({
      ...prev,
      tickets: prev.tickets.map(t => t.id === updatedTicket.id ? updatedTicket : t)
    }));
  };

  const handleCreateTicket = (newTicket: Ticket) => {
    setAppState(prev => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets]
    }));
    setActiveTab('tickets');
  };

  const currentView = useMemo(() => {
    if (selectedTicketId) {
      const ticket = appState.tickets.find(t => t.id === selectedTicketId);
      const user = appState.users.find(u => u.id === ticket?.userId);
      if (ticket && user) {
        return (
          <TicketDetail 
            ticket={ticket} 
            user={user} 
            onBack={() => setSelectedTicketId(null)} 
            onUpdate={handleUpdateTicket}
            currentUser={appState.currentUser!}
          />
        );
      }
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard state={appState} onTicketClick={setSelectedTicketId} />;
      case 'search':
        return (
          <UserSearch 
            users={appState.users} 
            tickets={appState.tickets}
            onTicketClick={setSelectedTicketId}
            onCreateTicket={handleCreateTicket} 
          />
        );
      case 'tickets':
        return (
          <TicketManagement 
            tickets={appState.tickets} 
            users={appState.users} 
            onTicketClick={setSelectedTicketId} 
            currentUser={appState.currentUser!}
          />
        );
      default:
        return <Dashboard state={appState} onTicketClick={setSelectedTicketId} />;
    }
  }, [activeTab, selectedTicketId, appState]);

  if (!appState.currentUser) return <div className="p-10 text-center font-bold">กำลังเริ่มต้นระบบ...</div>;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Sarabun']">
      <aside className="w-64 bg-slate-900 text-white flex flex-col no-print shrink-0 border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-purple-600 p-2 rounded-lg">
            <AlertCircle className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">PEA Plug-In</h1>
            <p className="text-xs text-slate-400 mt-1">Ticket System</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => { setActiveTab('dashboard'); setSelectedTicketId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span>ภาพรวมระบบ</span>
          </button>
          <button 
            onClick={() => { setActiveTab('search'); setSelectedTicketId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'search' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Search size={20} />
            <span>ค้นหาผู้ใช้ไฟฟ้า</span>
          </button>
          <button 
            onClick={() => { setActiveTab('tickets'); setSelectedTicketId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'tickets' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <FileText size={20} />
            <span>จัดการงานร้องเรียน</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-800 rounded-xl">
            <div className="bg-slate-700 p-2 rounded-full">
              <UserIcon size={16} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{appState.currentUser.name}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-tighter">{appState.currentUser.role}</p>
            </div>
          </div>
          <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-400 hover:text-red-400 transition-colors">
            <LogOut size={18} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto relative h-full">
        {currentView}
      </main>
    </div>
  );
};

export default App;
