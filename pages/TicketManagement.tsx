
import React, { useState, useMemo } from 'react';
import { Ticket, ElectricityUser, TicketStatus, UserRole } from '../types';
import { Filter, Search, MoreHorizontal, Calendar, Clock, AlertCircle } from 'lucide-react';

const TicketManagement: React.FC<{ 
  tickets: Ticket[]; 
  users: ElectricityUser[]; 
  onTicketClick: (id: string) => void;
  currentUser: { name: string; role: UserRole };
}> = ({ tickets, users, onTicketClick, currentUser }) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterDept, setFilterDept] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTickets = useMemo(() => {
    let list = tickets;
    
    // Role based filtering
    if (currentUser.role !== UserRole.ADMIN && currentUser.role !== UserRole.CUSTOMER_SERVICE) {
      list = list.filter(t => t.assignedDept === currentUser.role);
    } else if (filterDept !== 'ALL') {
      list = list.filter(t => t.assignedDept === filterDept);
    }

    if (filterStatus !== 'ALL') {
      list = list.filter(t => t.status === filterStatus);
    }

    if (searchTerm) {
      list = list.filter(t => 
        t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return list;
  }, [tickets, filterStatus, searchTerm, currentUser]);

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">จัดการงานร้องเรียน</h2>
          <p className="text-slate-500">
            {currentUser.role === UserRole.ADMIN ? 'แสดงงานทั้งหมดในระบบ' : `แสดงงานในความรับผิดชอบของ ${currentUser.role}`}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขที่หรือหัวข้อ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm w-64"
            />
          </div>
          {(currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.CUSTOMER_SERVICE) && (
            <select 
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none"
            >
              <option value="ALL">ทุกแผนก</option>
              {Object.values(UserRole).filter(role => role !== UserRole.ADMIN && role !== UserRole.CUSTOMER_SERVICE).map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          )}
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none"
          >
            <option value="ALL">ทุกสถานะ</option>
            <option value={TicketStatus.PENDING}>รอดำเนินการ</option>
            <option value={TicketStatus.IN_PROGRESS}>กำลังดำเนินการ</option>
            <option value={TicketStatus.RESOLVED}>แก้ไขเรียบร้อย</option>
            <option value={TicketStatus.CLOSED}>ปิดเรื่องแล้ว</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredTickets.length > 0 ? filteredTickets.map(ticket => {
          const user = users.find(u => u.id === ticket.userId);
          return (
            <div 
              key={ticket.id}
              onClick={() => onTicketClick(ticket.id)}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold text-blue-600 tracking-wider">{ticket.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      ticket.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                      ticket.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {ticket.priority}
                    </span>
                    <div className="h-1 w-1 rounded-full bg-slate-300" />
                    <span className="text-xs text-slate-400">{new Date(ticket.createdAt).toLocaleDateString('th-TH')}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{ticket.subject}</h3>
                  <p className="text-sm text-slate-500 line-clamp-1 mt-1">{ticket.description}</p>
                </div>

                <div className="flex items-center gap-8 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-slate-400">ID: {user?.id}</p>
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-sm font-bold border ${
                    ticket.status === TicketStatus.PENDING ? 'bg-amber-50 border-amber-200 text-amber-700' :
                    ticket.status === TicketStatus.RESOLVED ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                    'bg-indigo-50 border-indigo-200 text-indigo-700'
                  }`}>
                    {ticket.status}
                  </div>
                </div>
              </div>
            </div>
          );
        }) : (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
             <AlertCircle className="mx-auto text-slate-300 mb-4" size={48} />
             <p className="text-slate-400 font-medium">ไม่มีรายการงานร้องเรียนตามเงื่อนไขที่เลือก</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketManagement;
