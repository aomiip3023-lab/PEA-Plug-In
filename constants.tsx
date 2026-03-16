
import { ElectricityUser, Ticket, TicketStatus, UserRole } from './types';

export const MOCK_USERS: ElectricityUser[] = [
  {
    id: '5012345678',
    meterId: 'MET-9901',
    firstName: 'สมชาย',
    lastName: 'สายฟ้า',
    address: '123/4 หมู่ 5 ต.ในเมือง อ.เมือง จ.เชียงใหม่ 50000',
    phoneNumber: '081-234-5678',
    email: 'somchai.s@example.com'
  },
  {
    id: '5023456789',
    meterId: 'MET-9902',
    firstName: 'สมศรี',
    lastName: 'มีแสง',
    address: '45/1 ถนนห้วยแก้ว ต.ช้างเผือก อ.เมือง จ.เชียงใหม่ 50300',
    phoneNumber: '089-876-5432',
    email: 'somsri.m@example.com'
  },
  {
    id: '5034567890',
    meterId: 'MET-9903',
    firstName: 'วิชัย',
    lastName: 'รุ่งเรือง',
    address: '888 อาคารพาณิชย์ ถนนนิมมานเหมินท์ ต.สุเทพ อ.เมือง จ.เชียงใหม่ 50200',
    phoneNumber: '082-333-4444',
    email: 'wichai.r@example.com'
  },
  {
    id: '5045678901',
    meterId: 'MET-9904',
    firstName: 'นภา',
    lastName: 'สดใส',
    address: '12 หมู่บ้านกรีนวิลล์ ต.สันผีเสื้อ อ.เมือง จ.เชียงใหม่ 50300',
    phoneNumber: '085-555-6666',
    email: 'napa.s@example.com'
  },
  {
    id: '5056789012',
    meterId: 'MET-9905',
    firstName: 'กิตติ',
    lastName: 'ขยันยิ่ง',
    address: '9/9 ต.แม่เหียะ อ.เมือง จ.เชียงใหม่ 50100',
    phoneNumber: '086-777-8888',
    email: 'kitti.k@example.com'
  }
];

export const MOCK_TICKETS: Ticket[] = [
  {
    id: 'TKT-20240301-001',
    userId: '5012345678',
    subject: 'ไฟตกบ่อยในช่วงกลางคืน',
    description: 'ช่วงเวลา 19.00 - 21.00 น. ไฟฟ้าที่บ้านตกบ่อยมาก เครื่องใช้ไฟฟ้าทำงานผิดปกติ',
    category: 'ระบบไฟฟ้า',
    status: TicketStatus.IN_PROGRESS,
    assignedDept: UserRole.ENGINEERING,
    priority: 'HIGH',
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-01T14:30:00Z',
    logs: [
      {
        id: 'L1',
        timestamp: '2024-03-01T10:00:00Z',
        action: 'สร้างคำร้อง',
        operator: 'Admin สมร',
        note: 'รับเรื่องผ่านโทรศัพท์'
      },
      {
        id: 'L2',
        timestamp: '2024-03-01T14:30:00Z',
        action: 'มอบหมายงาน',
        operator: 'Admin สมร',
        note: 'ส่งเรื่องให้แผนกปฏิบัติการตรวจสอบหม้อแปลง'
      }
    ]
  },
  {
    id: 'TKT-20240302-002',
    userId: '5023456789',
    subject: 'ค่าไฟสูงผิดปกติ',
    description: 'บิลค่าไฟเดือนนี้สูงกว่าปกติเกือบเท่าตัว ทั้งที่ใช้งานเท่าเดิม ขอให้ตรวจสอบมิเตอร์',
    category: 'บิลและค่าไฟ',
    status: TicketStatus.PENDING,
    assignedDept: UserRole.BILLING,
    priority: 'MEDIUM',
    createdAt: '2024-03-02T09:15:00Z',
    updatedAt: '2024-03-02T09:15:00Z',
    logs: [
      {
        id: 'L3',
        timestamp: '2024-03-02T09:15:00Z',
        action: 'สร้างคำร้อง',
        operator: 'Admin สมร',
        note: 'แจ้งผ่านหน้าเคาน์เตอร์'
      }
    ]
  },
  {
    id: 'TKT-20240303-003',
    userId: '5034567890',
    subject: 'มิเตอร์หน้าบ้านมีเสียงดัง',
    description: 'มิเตอร์ไฟฟ้ามีเสียงครางดังผิดปกติ และมีกลิ่นไหม้เล็กน้อย',
    category: 'มิเตอร์',
    status: TicketStatus.RESOLVED,
    assignedDept: UserRole.METERING,
    priority: 'CRITICAL',
    createdAt: '2024-03-03T11:20:00Z',
    updatedAt: '2024-03-03T16:00:00Z',
    logs: [
      {
        id: 'L4',
        timestamp: '2024-03-03T11:20:00Z',
        action: 'สร้างคำร้อง',
        operator: 'Admin สมร',
        note: 'แจ้งเหตุเร่งด่วน'
      },
      {
        id: 'L5',
        timestamp: '2024-03-03T16:00:00Z',
        action: 'แก้ไขเสร็จสิ้น',
        operator: 'ช่างวิรัช',
        note: 'เปลี่ยนมิเตอร์ใหม่ให้เรียบร้อยแล้ว'
      }
    ]
  }
];

export const DEPARTMENTS = [
  { id: UserRole.ENGINEERING, name: 'แผนกปฏิบัติการระบบไฟฟ้า', color: 'bg-blue-500' },
  { id: UserRole.BILLING, name: 'แผนกบริหารรายได้ค่าไฟฟ้า', color: 'bg-green-500' },
  { id: UserRole.METERING, name: 'แผนกมิเตอร์และหม้อแปลง', color: 'bg-orange-500' },
  { id: UserRole.CUSTOMER_SERVICE, name: 'แผนกบริการลูกค้าสัมพันธ์', color: 'bg-purple-500' }
];
