
export enum UserRole {
  ADMIN = 'ADMIN',
  ENGINEERING = 'ENGINEERING',
  BILLING = 'BILLING',
  METERING = 'METERING',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE'
}

export enum TicketStatus {
  PENDING = 'รอดำเนินการ',
  DISPATCHED = 'ส่งต่องานแล้ว',
  IN_PROGRESS = 'กำลังดำเนินการ',
  RESOLVED = 'แก้ไขเรียบร้อย',
  CLOSED = 'ปิดเรื่องแล้ว'
}

export interface ElectricityUser {
  id: string;
  meterId: string;
  firstName: string;
  lastName: string;
  address: string;
  phoneNumber: string;
  email: string;
}

export interface TicketLog {
  id: string;
  timestamp: string;
  action: string;
  operator: string;
  note: string;
}

export interface Ticket {
  id: string;
  userId: string;
  subject: string;
  description: string;
  category: string;
  status: TicketStatus;
  assignedDept: UserRole | 'NONE';
  createdAt: string;
  updatedAt: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  logs: TicketLog[];
  appointmentDate?: string;
  resolutionNote?: string;
}

export interface AppState {
  currentUser: {
    name: string;
    role: UserRole;
  } | null;
  users: ElectricityUser[];
  tickets: Ticket[];
}
