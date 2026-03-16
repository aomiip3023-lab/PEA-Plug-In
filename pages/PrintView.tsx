
import React, { useEffect } from 'react';
import { Ticket, ElectricityUser } from '../types';
import { ArrowLeft, Printer } from 'lucide-react';

const PrintView: React.FC<{ 
  ticket: Ticket; 
  user: ElectricityUser; 
  type: 'REPORT' | 'APPOINTMENT';
  onBack: () => void;
}> = ({ ticket, user, type, onBack }) => {

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-200 p-8 font-['Sarabun']">
      {/* Print Controls */}
      <div className="max-w-4xl mx-auto mb-6 flex justify-between no-print">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 font-bold hover:text-slate-900">
          <ArrowLeft size={20} /> ย้อนกลับ
        </button>
        <button 
          onClick={handlePrint}
          className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg"
        >
          <Printer size={20} /> พิมพ์เอกสาร
        </button>
      </div>

      {/* Actual Document Content */}
      <div className="max-w-4xl mx-auto bg-white shadow-2xl p-16 print:p-0 print:shadow-none min-h-[11in]">
        <div className="border-b-4 border-purple-800 pb-8 mb-8 flex justify-between items-start">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-purple-800 rounded-full flex items-center justify-center">
               <span className="text-white text-3xl font-bold">PEA</span>
            </div>
            <div>
               <h1 className="text-3xl font-bold uppercase tracking-tighter text-purple-900">การไฟฟ้าส่วนภูมิภาค</h1>
               <p className="text-slate-500 font-medium">Provincial Electricity Authority</p>
               <p className="text-slate-500 text-sm mt-1">ใบรับแจ้งและติดตามสถานะงานร้องเรียน (PEA Ticket System)</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">No. {ticket.id}</p>
            <p className="text-slate-500 text-sm">วันที่ออกเอกสาร: {new Date().toLocaleDateString('th-TH')}</p>
          </div>
        </div>

        {type === 'REPORT' ? (
          <div className="space-y-10">
            <h2 className="text-2xl font-bold text-center underline mb-8">รายงานสรุปผลการดำเนินการ (PEA)</h2>
            
            <section className="grid grid-cols-2 gap-8">
               <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 tracking-widest">ข้อมูลผู้ใช้ไฟฟ้า</h3>
                  <div className="space-y-2">
                    <p><span className="font-bold">ชื่อ-นามสกุล:</span> {user.firstName} {user.lastName}</p>
                    <p><span className="font-bold">รหัสผู้ใช้:</span> {user.id}</p>
                    <p><span className="font-bold">หมายเลขมิเตอร์:</span> {user.meterId}</p>
                    <p><span className="font-bold">ที่อยู่:</span> {user.address}</p>
                    <p><span className="font-bold">โทรศัพท์:</span> {user.phoneNumber}</p>
                  </div>
               </div>
               <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase mb-3 tracking-widest">รายละเอียดคำร้อง</h3>
                  <div className="space-y-2">
                    <p><span className="font-bold">หัวข้อ:</span> {ticket.subject}</p>
                    <p><span className="font-bold">สถานะล่าสุด:</span> {ticket.status}</p>
                    <p><span className="font-bold">แผนกที่ดำเนินการ:</span> {ticket.assignedDept}</p>
                    <p><span className="font-bold">วันที่แจ้ง:</span> {new Date(ticket.createdAt).toLocaleDateString('th-TH')}</p>
                  </div>
               </div>
            </section>

            <section className="bg-slate-50 p-8 rounded-xl border border-slate-200">
               <h3 className="font-bold mb-4">รายละเอียดปัญหา:</h3>
               <p className="text-slate-800 leading-relaxed mb-8">{ticket.description}</p>
               
               <h3 className="font-bold mb-4 text-purple-800">สรุปการแก้ไข/ผลการดำเนินการจากเจ้าหน้าที่ PEA:</h3>
               <p className="text-slate-800 border-b-2 border-dotted border-slate-400 pb-4">
                 {ticket.resolutionNote || "- อยู่ระหว่างดำเนินการ -"}
               </p>
            </section>

            <section>
              <h3 className="font-bold mb-4">ประวัติการดำเนินการย้อนหลัง:</h3>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-purple-900 text-white text-sm">
                    <th className="p-3 border text-left">วัน/เวลา</th>
                    <th className="p-3 border text-left">กิจกรรม</th>
                    <th className="p-3 border text-left">ผู้ดำเนินการ</th>
                  </tr>
                </thead>
                <tbody>
                  {ticket.logs.map(log => (
                    <tr key={log.id} className="text-sm">
                      <td className="p-3 border">{new Date(log.timestamp).toLocaleString('th-TH')}</td>
                      <td className="p-3 border font-bold">{log.action}</td>
                      <td className="p-3 border">{log.operator}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className="mt-20 flex justify-between">
               <div className="text-center w-64 pt-8 border-t border-slate-300">
                  <p className="text-sm font-bold">ลงชื่อ.........................................</p>
                  <p className="text-sm mt-2">เจ้าหน้าที่ผู้ปฏิบัติงาน PEA</p>
               </div>
               <div className="text-center w-64 pt-8 border-t border-slate-300">
                  <p className="text-sm font-bold">ลงชื่อ.........................................</p>
                  <p className="text-sm mt-2">ผู้จัดการแผนก/ผู้รับรอง</p>
               </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12 py-10">
            <div className="border-4 border-purple-800 p-10 text-center space-y-6">
              <h2 className="text-4xl font-black uppercase text-purple-900">ใบนัดพบผู้ใช้ไฟฟ้า</h2>
              <div className="h-1 bg-purple-800 w-1/4 mx-auto" />
              <p className="text-xl">เรื่อง: <span className="font-bold">{ticket.subject}</span></p>
              <div className="bg-purple-50 p-8 inline-block rounded-2xl border-2 border-purple-800">
                 <p className="text-purple-500 mb-1 font-bold">เลขที่คำร้อง</p>
                 <p className="text-5xl font-black text-purple-900">{ticket.id.split('-').pop()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-10">
               <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b border-purple-100 pb-2 text-purple-900">ผู้เข้าพบ</h3>
                  <p className="text-xl font-bold">{user.firstName} {user.lastName}</p>
                  <p className="text-slate-600">ID: {user.id}</p>
                  <p className="text-slate-600">เบอร์ติดต่อ: {user.phoneNumber}</p>
               </div>
               <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b border-purple-100 pb-2 text-purple-900">เวลานัดหมายโดยประมาณ</h3>
                  <p className="text-2xl font-black text-purple-700">โปรดรอการติดต่อกลับ</p>
                  <p className="text-slate-600">ภายใน 24-48 ชั่วโมงทำการ ของ PEA ในพื้นที่</p>
               </div>
            </div>

            <div className="bg-slate-100 p-8 rounded-2xl text-center space-y-4 border-l-8 border-purple-500">
               <p className="font-bold text-purple-900">ข้อความสำคัญจาก PEA:</p>
               <p className="text-sm italic">"กรุณาจัดเตรียมเอกสารที่เกี่ยวข้อง (หากมี) และเปิดโทรศัพท์เพื่อรอรับการติดต่อจากแผนกที่เกี่ยวข้อง หากท่านไม่ได้รับสายภายในวันนัดหมาย งานร้องเรียนจะถูกเลื่อนออกไปอัตโนมัติ"</p>
            </div>

            <div className="flex justify-center gap-10 opacity-30">
               <div className="h-20 w-20 border-4 border-slate-400 rounded-full flex items-center justify-center font-bold text-xs">PEA OFFICIAL SEAL</div>
               <div className="h-20 w-20 border-4 border-slate-400 rounded-full flex items-center justify-center font-bold text-xs">APPROVED</div>
            </div>
          </div>
        )}

        <div className="mt-auto pt-10 text-center text-slate-400 text-xs border-t border-slate-100">
           <p>PEA Contact Center: 1129 | Website: www.pea.or.th</p>
           <p>© 2024 Provincial Electricity Authority - สว่างทั่วทิศ สร้างคุณภาพชีวิตทั่วไทย</p>
        </div>
      </div>
    </div>
  );
};

export default PrintView;
