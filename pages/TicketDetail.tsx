
import React, { useState } from 'react';
import { Ticket, ElectricityUser, TicketStatus, UserRole, TicketLog } from '../types';
import { 
  ArrowLeft, 
  Clock, 
  Send, 
  CheckCircle, 
  Printer, 
  AlertTriangle,
  FileText,
  History,
  MapPin,
  Calendar,
  Archive
} from 'lucide-react';
import PrintView from './PrintView';
import { DEPARTMENTS } from '../constants';

const TicketDetail: React.FC<{ 
  ticket: Ticket; 
  user: ElectricityUser; 
  onBack: () => void;
  onUpdate: (ticket: Ticket) => void;
  currentUser: { name: string; role: UserRole };
}> = ({ ticket, user, onBack, onUpdate, currentUser }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
  const [isPrinting, setIsPrinting] = useState(false);
  const [printType, setPrintType] = useState<'REPORT' | 'APPOINTMENT'>('REPORT');
  const [note, setNote] = useState('');

  const updateStatus = (newStatus: TicketStatus, action: string) => {
    const newLog: TicketLog = {
      id: `L-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: action,
      operator: currentUser.name,
      note: note
    };

    const updatedTicket: Ticket = {
      ...ticket,
      status: newStatus,
      updatedAt: new Date().toISOString(),
      logs: [newLog, ...ticket.logs],
      resolutionNote: (newStatus === TicketStatus.RESOLVED || newStatus === TicketStatus.CLOSED) ? (note || ticket.resolutionNote) : ticket.resolutionNote
    };

    onUpdate(updatedTicket);
    setNote('');
  };

  const dispatchTo = (deptId: UserRole) => {
    const deptName = DEPARTMENTS.find(d => d.id === deptId)?.name || deptId;
    const newLog: TicketLog = {
      id: `L-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: `ส่งเรื่องไปที่ ${deptName}`,
      operator: currentUser.name,
      note: note
    };

    const updatedTicket: Ticket = {
      ...ticket,
      status: TicketStatus.DISPATCHED,
      assignedDept: deptId,
      updatedAt: new Date().toISOString(),
      logs: [newLog, ...ticket.logs]
    };

    onUpdate(updatedTicket);
    setNote('');
  };

  if (isPrinting) {
    return <PrintView ticket={ticket} user={user} type={printType} onBack={() => setIsPrinting(false)} />;
  }

  const assignedDeptName = DEPARTMENTS.find(d => d.id === ticket.assignedDept)?.name || (ticket.assignedDept === 'NONE' ? 'ยังไม่ได้มอบหมาย' : ticket.assignedDept);

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-10 no-print">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-50 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-tighter">{ticket.id}</span>
              <div className="h-1 w-1 rounded-full bg-slate-300" />
              <span className="text-xs text-slate-400">สร้างเมื่อ {new Date(ticket.createdAt).toLocaleString('th-TH')}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800">{ticket.subject}</h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => { setPrintType('REPORT'); setIsPrinting(true); }}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-sm font-bold transition-all"
          >
            <Printer size={16} />
            พิมพ์รายงานสรุป
          </button>
          <button 
            onClick={() => { setPrintType('APPOINTMENT'); setIsPrinting(true); }}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-sm font-bold transition-all"
          >
            <Calendar size={16} />
            พิมพ์ใบนัดพบ
          </button>
        </div>
      </div>

      <div className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Content Area */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="flex border-b border-slate-100">
              <button 
                onClick={() => setActiveTab('info')}
                className={`px-8 py-4 text-sm font-bold transition-all ${activeTab === 'info' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                รายละเอียด
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`px-8 py-4 text-sm font-bold transition-all ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                ประวัติการดำเนินการ
              </button>
            </div>

            <div className="p-8">
              {activeTab === 'info' ? (
                <div className="space-y-6">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <p className="text-slate-700 leading-relaxed text-lg">
                      {ticket.description}
                    </p>
                  </div>
                  
                  {ticket.resolutionNote && (
                    <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                      <h4 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-2">
                        <CheckCircle size={16} />
                        บันทึกการแก้ไขปัญหา
                      </h4>
                      <p className="text-emerald-900">{ticket.resolutionNote}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-xs font-bold text-slate-400 uppercase mb-1">สถานะปัจจุบัน</p>
                      <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${
                            ticket.status === TicketStatus.PENDING ? 'bg-amber-500' :
                            ticket.status === TicketStatus.RESOLVED ? 'bg-emerald-500' :
                            ticket.status === TicketStatus.CLOSED ? 'bg-slate-500' :
                            'bg-indigo-500'
                          }`} />
                         <p className="font-bold text-slate-800">{ticket.status}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl">
                      <p className="text-xs font-bold text-slate-400 uppercase mb-1">แผนกที่รับผิดชอบ</p>
                      <p className="font-bold text-slate-800">{assignedDeptName}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {ticket.logs.map((log, idx) => (
                    <div key={log.id} className="relative pl-8 pb-6 last:pb-0">
                      {idx !== ticket.logs.length - 1 && (
                        <div className="absolute left-3 top-6 bottom-0 w-0.5 bg-slate-100" />
                      )}
                      <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center border-2 border-white shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-bold text-slate-800">{log.action}</span>
                          <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase">{new Date(log.timestamp).toLocaleString('th-TH')}</span>
                        </div>
                        <p className="text-sm text-slate-500 font-medium italic">โดย: {log.operator}</p>
                        {log.note && (
                          <div className="mt-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-600">
                            {log.note}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Pad */}
          {(currentUser.role === UserRole.ADMIN || currentUser.role === ticket.assignedDept || currentUser.role === UserRole.CUSTOMER_SERVICE) && ticket.status !== TicketStatus.CLOSED && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-6">
              <h3 className="text-lg font-bold">ดำเนินการจัดการงาน</h3>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500">หมายเหตุ/ผลการดำเนินการ</label>
                <textarea 
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none"
                  rows={3}
                  placeholder="ใส่รายละเอียดการตรวจสอบหรือสิ่งที่ดำเนินการไป..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-400 uppercase">เปลี่ยนสถานะงาน</p>
                  <div className="flex flex-wrap gap-2">
                    {ticket.status !== TicketStatus.IN_PROGRESS && (
                      <button 
                        onClick={() => updateStatus(TicketStatus.IN_PROGRESS, 'เริ่มดำเนินการ')}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-sm hover:bg-indigo-700 transition-colors"
                      >
                        เริ่มดำเนินการ
                      </button>
                    )}
                    {ticket.status !== TicketStatus.RESOLVED && (
                      <button 
                        onClick={() => updateStatus(TicketStatus.RESOLVED, 'แก้ไขปัญหาเรียบร้อย')}
                        className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-sm hover:bg-emerald-700 transition-colors"
                      >
                        แก้ไขเรียบร้อย
                      </button>
                    )}
                    {ticket.status === TicketStatus.RESOLVED && (
                      <button 
                        onClick={() => updateStatus(TicketStatus.CLOSED, 'ปิดเรื่องถาวร')}
                        className="px-4 py-2 bg-slate-800 text-white rounded-xl font-bold text-sm shadow-sm hover:bg-slate-900 transition-colors flex items-center gap-2"
                      >
                        <Archive size={14} />
                        ปิดเรื่องถาวร
                      </button>
                    )}
                  </div>
                </div>

                {(currentUser.role === UserRole.ADMIN || currentUser.role === UserRole.CUSTOMER_SERVICE) && (
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-slate-400 uppercase">ส่งต่อแผนกที่เกี่ยวข้อง</p>
                    <div className="flex flex-wrap gap-2">
                      {/* Highlight Metering Dept as requested */}
                      <button 
                        onClick={() => dispatchTo(UserRole.METERING)} 
                        className="px-4 py-2 bg-orange-50 hover:bg-orange-100 rounded-xl text-sm font-bold text-orange-700 border border-orange-200 flex items-center gap-2 transition-all shadow-sm"
                      >
                        <Send size={14} />
                        ส่งแผนกมิเตอร์และหม้อแปลง
                      </button>
                      
                      {DEPARTMENTS.filter(d => d.id !== UserRole.METERING).map(dept => (
                        <button 
                          key={dept.id}
                          onClick={() => dispatchTo(dept.id)} 
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-600 border border-slate-200"
                        >
                          ส่ง{dept.name.replace('แผนก', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {ticket.status === TicketStatus.CLOSED && (
            <div className="bg-slate-100 rounded-3xl p-8 border border-slate-200 text-center space-y-2">
               <Archive className="mx-auto text-slate-400" size={32} />
               <h3 className="text-lg font-bold text-slate-600">รายการนี้ถูกปิดเรื่องเรียบร้อยแล้ว</h3>
               <p className="text-sm text-slate-500">ไม่สามารถดำเนินการแก้ไขเพิ่มเติมได้ หากต้องการดำเนินการใหม่กรุณาเปิดคำร้องฉบับใหม่</p>
            </div>
          )}
        </div>

        {/* User Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">ผู้ใช้ไฟฟ้า</h3>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center text-2xl font-bold">
                {user.firstName[0]}
              </div>
              <div>
                <h4 className="text-lg font-bold">{user.firstName} {user.lastName}</h4>
                <p className="text-slate-500 text-xs">ID: {user.id}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="text-slate-600 mt-1 shrink-0" size={18} />
                <p className="text-sm text-slate-400">{user.address}</p>
              </div>
              <div className="flex items-center gap-3">
                <History className="text-slate-600 shrink-0" size={18} />
                <p className="text-sm text-slate-400">มิเตอร์เลขที่: {user.meterId}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">ข้อมูลด่วน</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <span className="text-sm text-slate-500">ลำดับความสำคัญ</span>
                <span className={`text-xs font-bold uppercase ${ticket.priority === 'CRITICAL' ? 'text-red-600' : 'text-blue-600'}`}>
                  {ticket.priority}
                </span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <span className="text-sm text-slate-500">หมวดหมู่</span>
                <span className="text-sm font-bold text-slate-800">{ticket.category}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">อัปเดตล่าสุด</span>
                <span className="text-xs font-medium text-slate-800">{new Date(ticket.updatedAt).toLocaleDateString('th-TH')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
