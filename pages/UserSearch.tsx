
import React, { useState, useMemo } from 'react';
import { ElectricityUser, Ticket, TicketStatus, UserRole } from '../types';
import { Search, UserPlus, Phone, MapPin, Mail, ChevronRight, FilePlus, Sparkles, History, ExternalLink } from 'lucide-react';
import { gemini } from '../services/geminiService';
import { DEPARTMENTS } from '../constants';

const UserSearch: React.FC<{ 
  users: ElectricityUser[]; 
  tickets: Ticket[];
  onTicketClick: (id: string) => void;
  onCreateTicket: (ticket: Ticket) => void 
}> = ({ users, tickets, onTicketClick, onCreateTicket }) => {
  const [query, setQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<ElectricityUser | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'MEDIUM' as any,
    dept: 'NONE' as any
  });

  const filteredUsers = useMemo(() => {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    return users.filter(u => 
      u.id.toLowerCase().includes(q) ||
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.meterId.toLowerCase().includes(q)
    ).slice(0, 20); // Limit display for performance
  }, [query, users]);

  const userHistory = useMemo(() => {
    if (!selectedUser) return [];
    return tickets
      .filter(t => t.userId === selectedUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [selectedUser, tickets]);

  const handleAnalyze = async () => {
    if (!formData.description) return;
    setAnalyzing(true);
    const result = await gemini.analyzeIssue(formData.description);
    if (result) {
      setFormData(prev => ({
        ...prev,
        subject: result.summary,
        priority: result.priority,
        dept: result.department
      }));
    }
    setAnalyzing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    const newTicket: Ticket = {
      id: `TKT-${Date.now()}`,
      userId: selectedUser.id,
      subject: formData.subject,
      description: formData.description,
      category: 'ทั่วไป',
      status: TicketStatus.PENDING,
      assignedDept: formData.dept === 'NONE' ? UserRole.CUSTOMER_SERVICE : formData.dept,
      priority: formData.priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      logs: [{
        id: `L-${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'สร้างคำร้องใหม่',
        operator: 'Admin สมร',
        note: 'ลงบันทึกผ่านระบบค้นหา PEA'
      }]
    };

    onCreateTicket(newTicket);
    setIsCreating(false);
    setSelectedUser(null);
    setFormData({ subject: '', description: '', priority: 'MEDIUM', dept: 'NONE' });
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">ค้นหาผู้ใช้ไฟฟ้า PEA</h2>
          <p className="text-slate-500">ฐานข้อมูลผู้ใช้ไฟฟ้าในระบบ</p>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-500 transition-colors" />
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหา (อย่างน้อย 2 ตัวอักษร) รหัสผู้ใช้, ชื่อ หรือ มิเตอร์..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-lg"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredUsers.map(user => (
          <div 
            key={user.id}
            onClick={() => setSelectedUser(user)}
            className={`p-6 bg-white rounded-2xl border transition-all cursor-pointer flex items-center gap-6 ${selectedUser?.id === user.id ? 'border-purple-500 shadow-md ring-1 ring-purple-500' : 'border-slate-100 hover:border-slate-300'}`}
          >
            <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
              <UserPlus className="text-slate-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-800">{user.firstName} {user.lastName}</h3>
                <span className="text-xs font-mono bg-purple-50 text-purple-600 px-2 py-0.5 rounded uppercase">ID: {user.id}</span>
              </div>
              <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                <MapPin size={14} /> {user.address}
              </p>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-700">{user.phoneNumber}</p>
              <p className="text-xs text-slate-400">Meter: {user.meterId}</p>
            </div>
            <ChevronRight className="text-slate-300" />
          </div>
        ))}
      </div>

      {selectedUser && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
            <div className="bg-slate-900 p-8 text-white border-b-4 border-purple-600">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold">{selectedUser.firstName} {selectedUser.lastName}</h3>
                  <p className="text-slate-400 mt-1">รหัสผู้ใช้: {selectedUser.id} | มิเตอร์: {selectedUser.meterId}</p>
                </div>
                <button 
                  onClick={() => setIsCreating(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg shadow-purple-900/40"
                >
                  <FilePlus size={20} />
                  เปิดคำร้องใหม่
                </button>
              </div>
            </div>
            
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">ข้อมูลติดต่อ</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-slate-700">
                    <Phone size={18} className="text-slate-300" />
                    <span>{selectedUser.phoneNumber}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <Mail size={18} className="text-slate-300" />
                    <span>{selectedUser.email}</span>
                  </div>
                  <div className="flex items-start gap-3 text-slate-700">
                    <MapPin size={18} className="text-slate-300 shrink-0 mt-1" />
                    <span className="text-sm leading-relaxed">{selectedUser.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-6">
            <div className="flex items-center gap-3">
              <History className="text-purple-600" size={24} />
              <h3 className="text-xl font-bold text-slate-800">ประวัติการแจ้งปัญหา (Ticket History)</h3>
            </div>

            {userHistory.length > 0 ? (
              <div className="space-y-4">
                {userHistory.map(ticket => (
                  <div 
                    key={ticket.id}
                    onClick={() => onTicketClick(ticket.id)}
                    className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${
                        ticket.status === TicketStatus.RESOLVED ? 'bg-emerald-500' :
                        ticket.status === TicketStatus.PENDING ? 'bg-amber-500' :
                        ticket.status === TicketStatus.CLOSED ? 'bg-slate-500' :
                        'bg-indigo-500'
                      }`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{ticket.subject}</span>
                          <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded font-mono text-slate-500">{ticket.id}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          วันที่แจ้ง: {new Date(ticket.createdAt).toLocaleDateString('th-TH')} • สถานะ: {ticket.status}
                        </p>
                      </div>
                    </div>
                    <ExternalLink size={16} className="text-slate-300 group-hover:text-purple-600 transition-colors" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-slate-400">ไม่พบประวัติการแจ้งปัญหาสำหรับผู้ใช้รายนี้</p>
              </div>
            )}
          </div>
        </div>
      )}

      {isCreating && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold">บันทึกปัญหาผู้ใช้ไฟฟ้า PEA</h3>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">รายละเอียดปัญหา</label>
                <textarea 
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                  placeholder="เช่น ไฟตกตอนกลางคืน, มาตรวัดหมุนเร็วผิดปกติ..."
                />
                <button 
                  type="button"
                  disabled={analyzing || !formData.description}
                  onClick={handleAnalyze}
                  className="flex items-center gap-2 text-purple-600 text-sm font-bold hover:text-purple-700 disabled:opacity-50"
                >
                  <Sparkles size={16} />
                  {analyzing ? 'กำลังวิเคราะห์...' : 'ให้ AI ช่วยระบุหัวข้อและแผนก'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">หัวข้อ</label>
                  <input 
                    required
                    type="text" 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                    placeholder="สรุปปัญหา"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600">ความเร่งด่วน</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="LOW">ปกติ</option>
                    <option value="MEDIUM">ปานกลาง</option>
                    <option value="HIGH">สูง</option>
                    <option value="CRITICAL">เร่งด่วนที่สุด</option>
                  </select>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-bold text-slate-600">แผนกที่เกี่ยวข้อง</label>
                  <select 
                    value={formData.dept}
                    onChange={(e) => setFormData({...formData, dept: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="NONE">-- เลือกแผนก (หรือปล่อยว่างให้ Admin) --</option>
                    {DEPARTMENTS.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-6 flex gap-3">
                <button 
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-purple-500/20"
                >
                  บันทึกคำร้อง
                </button>
                <button 
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-8 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-4 rounded-2xl transition-all"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSearch;
