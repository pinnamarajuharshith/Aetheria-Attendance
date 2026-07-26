export enum AttendanceStatus {
  CheckedIn = 'Checked In',
  CheckedOut = 'Checked Out',
  Absent = 'Absent',
  Leave = 'Leave',
  Pending = 'Pending Approval'
}

export interface Location {
  lat: number;
  lng: number;
  label: string;
  radius?: number;
  salary?: number;
  office?: string;
  team?: string;
  face_descriptor?: number[];
  avatar_url?: string; // Phase 2: Profile Picture
  tax_percentage?: number; // Phase 2: Payroll
  bank_account_no?: string; // Phase 2: Payroll
  ifsc_code?: string; // Phase 2: Payroll
  pan_card_no?: string; // Phase 2: Payroll
  weekly_offs?: any; // Weekly holidays
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  manager: string;
  shift: string;
  status: AttendanceStatus;
  checkInTime?: string;
  location?: Location;
  avatar: string;
}

export interface Task {
  id: string;
  title: string;
  assigned_to: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Rejected';
  due_date: string;
  priority: 'Low' | 'Medium' | 'High';
  completion_location?: { lat: number; lng: number; address?: string };
}

export interface LeaveRequest {
  id: string;
  employee_name: string;
  type: 'Sick' | 'Casual' | 'Earned';
  start_date: string;
  end_date: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export interface Shift {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
}

export interface Integration {
  id: string;
  name: string;
  status: 'Connected' | 'Disconnected' | 'Active' | 'Not Compatible';
  last_sync: string;
}

export interface TravelClaim {
  id: string;
  employee_name: string;
  amount: string;
  purpose: string;
  status: 'Pending' | 'Paid';
}

export interface DashboardStats {
  checkedIn: number;
  checkedOut: number;
  absent: number;
  leave: number;
  pending: number;
  total: number;
}

export interface FilterState {
  status: AttendanceStatus;
  checkInTime?: string;
  location?: Location;
  avatar: string;
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string | 'Super Admin' | 'Master Admin' | 'Admin' | 'Company Admin' | 'Accountant' | 'HR' | 'Manager' | 'CEO' | 'Employee';
  team?: string;
  phone: string;
  company: string;
  avatar: string;
  salary?: number;
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected';
  face_descriptor?: number[];
  office_location?: string; // For Managers
  avatar_url?: string; // Phase 2: Profile Picture
  tax_percentage?: number; // Phase 2: Payroll
  bank_account_no?: string; // Phase 2: Payroll
  ifsc_code?: string; // Phase 2: Payroll
  pan_card_no?: string; // Phase 2: Payroll
  company_key_id?: string; // SaaS Tenant Key Link
  weekly_offs?: string | string[]; // Added for HR weekly holiday config
}

export interface JioNotification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info'; // 'info' is default
}

export interface AttendanceSession {
  id: string;
  user_id: string;
  date: string;
  check_in_time: string;
  check_out_time?: string;
  check_in_location?: Location;
  check_out_location?: Location;
  status: string;
  is_half_day?: number | boolean;
  break_start_time?: string;
  break_end_time?: string;
}