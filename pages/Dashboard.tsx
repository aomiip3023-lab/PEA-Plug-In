
import React, { useMemo, useState, useEffect } from 'react';
import { AppState, TicketStatus, UserRole } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Activity, Clock, CheckCircle, AlertTriangle, FileText, Sparkles, PieChart as PieChartIcon } from 'lucide-react';
import { gemini } from '../services/geminiService';

const Dashboard: React.FC<{ state: AppState; onTicketClick: (id: string) => void }> = ({ state, onTicketClick }) => {
  const [aiSummary, setAiSummary] = useState<string>("กำลังประมวลผลสรุปโดย AI...");

  useEffect(() => {
    const fetchSummary = async () => {
      const summary = await gemini.generateSummaryReport(state.tickets);
      setAiSummary(summary);
    };
    fetchSummary();
  }, [state.tickets]);

  const stats = useMemo(() => {
    return {
      total: state.tickets.length,
      pending: state.tickets.filter(t => t.status === TicketStatus.PENDING).length,
      inProgress: state.tickets.filter(t => t.status === TicketStatus.IN_PROGRESS || t.status === TicketStatus.DISPATCHED).length,
      resolved: state.tickets.filter(t => t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED).length,
    };
  }, [state.tickets]);

  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    state.tickets.forEach(t => {
      const dept = t.assignedDept || 'Unassigned';
      counts[dept] = (counts[dept] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [state.tickets]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">แดชบอร์ดสรุปภาพรวม</h2>
          <p className="text-slate-500">ติดตามสถานะการจัดการปัญหาผู้ใช้ไฟฟ้าแบบ Real-time</p>
        </div>
        <div className="text-sm text-slate-400">
          ข้อมูล ณ วันที่ {new Date().toLocaleDateString('th-TH')}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="เคสทั้งหมด" value={stats.total} icon={<FileText className="text-blue-600" />} color="border-blue-500" />
        <StatCard title="รอดำเนินการ" value={stats.pending} icon={<Clock className="text-amber-600" />} color="border-amber-500" />
        <StatCard title="กำลังดำเนินการ" value={stats.inProgress} icon={<Activity className="text-indigo-600" />} color="border-indigo-500" />
        <StatCard title="แก้ไขแล้ว" value={stats.resolved} icon={<CheckCircle className="text-emerald-600" />} color="border-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[400px]">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <PieChartIcon size={20} className="text-slate-400" />
            สัดส่วนงานตามแผนก
          </h3>
          <div className="h-full">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={deptData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {deptData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[400px]">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Sparkles size={20} className="text-indigo-500" />
            บทสรุปอัจฉริยะ (AI Insight)
          </h3>
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-[280px] overflow-y-auto prose prose-slate max-w-none text-sm leading-relaxed">
            {aiSummary}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-6">รายการล่าสุด</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-sm">
                <th className="pb-3 px-4">เลขที่ใบแจ้ง</th>
                <th className="pb-3 px-4">หัวข้อ</th>
                <th className="pb-3 px-4">ความเร่งด่วน</th>
                <th className="pb-3 px-4">สถานะ</th>
                <th className="pb-3 px-4">วันที่แจ้ง</th>
              </tr>
            </thead>
            <tbody>
              {state.tickets.slice(0, 5).map(ticket => (
                <tr 
                  key={ticket.id} 
                  className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => onTicketClick(ticket.id)}
                >
                  <td className="py-4 px-4 font-medium text-blue-600">{ticket.id}</td>
                  <td className="py-4 px-4">{ticket.subject}</td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                      ticket.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                      ticket.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                      ticket.priority === 'MEDIUM' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        ticket.status === TicketStatus.PENDING ? 'bg-amber-500' :
                        ticket.status === TicketStatus.IN_PROGRESS ? 'bg-indigo-500' :
                        'bg-emerald-500'
                      }`} />
                      <span className="text-sm">{ticket.status}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-500 text-sm">
                    {new Date(ticket.createdAt).toLocaleDateString('th-TH')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className={`bg-white p-6 rounded-2xl shadow-sm border-l-4 ${color}`}>
    <div className="flex justify-between items-center mb-4">
      <span className="text-slate-500 text-sm font-medium">{title}</span>
      <div className="bg-slate-50 p-2 rounded-lg">{icon}</div>
    </div>
    <div className="text-3xl font-bold text-slate-800">{value}</div>
  </div>
);

export default Dashboard;
