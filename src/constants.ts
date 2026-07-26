import { AttendanceStatus, Employee, Task, LeaveRequest, Shift, Integration, TravelClaim } from './types';

export const DEPARTMENTS = ['All Departments', 'Engineering', 'HR', 'Sales', 'Operations'];
export const ROLES = ['All Roles', 'Developer', 'Manager', 'Sales Exec', 'HR BP'];
export const MANAGERS = ['All Managers', 'Aetheria Technologies', 'John Doe', 'Jane Smith'];
export const SHIFTS = ['All Shifts', 'Morning (9-6)', 'Evening (2-11)', 'Night (10-7)'];

export const INITIAL_USERS = [
  { email: 'admin@aetheriatechnologies.com', password: '$2b$10$g1z2Y7OXD0tmwZZwXH5Un.3XCJaFt0s/g4hlbwXbXUFBgYqH.gg5K', name: 'Aetheria Admin', role: 'Super Admin', company: 'Aetheria Technologies', avatar: 'https://picsum.photos/id/64/120/120', approvalStatus: 'Approved' },
  { email: '123@gmail.com', password: '$2b$10$g1z2Y7OXD0tmwZZwXH5Un.3XCJaFt0s/g4hlbwXbXUFBgYqH.gg5K', name: 'Test Employee', role: 'Employee', company: 'Aetheria Technologies', avatar: 'https://picsum.photos/seed/123/120/120', approvalStatus: 'Approved' },
  { email: '456@gmail.com', password: '$2b$10$g1z2Y7OXD0tmwZZwXH5Un.3XCJaFt0s/g4hlbwXbXUFBgYqH.gg5K', name: 'Test Manager', role: 'Manager', company: 'Aetheria Technologies', avatar: 'https://picsum.photos/seed/456/120/120', approvalStatus: 'Approved' },
  { email: '789@gmail.com', password: '$2b$10$g1z2Y7OXD0tmwZZwXH5Un.3XCJaFt0s/g4hlbwXbXUFBgYqH.gg5K', name: 'Test HR', role: 'HR BP', company: 'Aetheria Technologies', avatar: 'https://picsum.photos/seed/789/120/120', approvalStatus: 'Approved' },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'E001',
    name: 'Aarav Patel',
    email: 'aarav@aetheriatechnologies.com',
    role: 'Developer',
    department: 'Engineering',
    manager: 'Aetheria Technologies',
    shift: 'Morning (9-6)',
    status: AttendanceStatus.Absent,
    avatar: 'https://picsum.photos/seed/e1/32/32',
    location: { lat: 28.7041, lng: 77.1025, label: 'Delhi' }
  },
  {
    id: 'E002',
    name: 'Vihaan Kumar',
    email: 'vihaan@aetheriatechnologies.com',
    role: 'Sales Exec',
    department: 'Sales',
    manager: 'John Doe',
    shift: 'Morning (9-6)',
    status: AttendanceStatus.Absent,
    avatar: 'https://picsum.photos/seed/e2/32/32',
    location: { lat: 19.0760, lng: 72.8777, label: 'Mumbai' }
  },
  {
    id: 'E003',
    name: 'Aditya Singh',
    email: 'aditya@aetheriatechnologies.com',
    role: 'Operations',
    department: 'Operations',
    manager: 'Aetheria Technologies',
    shift: 'Evening (2-11)',
    status: AttendanceStatus.Absent,
    avatar: 'https://picsum.photos/seed/e3/32/32',
    location: { lat: 12.9716, lng: 77.5946, label: 'Bangalore' }
  },
  {
    id: 'E004',
    name: 'Diya Sharma',
    email: 'diya@aetheriatechnologies.com',
    role: 'HR BP',
    department: 'HR',
    manager: 'Jane Smith',
    shift: 'Morning (9-6)',
    status: AttendanceStatus.Absent,
    avatar: 'https://picsum.photos/seed/e4/32/32',
    location: { lat: 22.5726, lng: 88.3639, label: 'Kolkata' }
  },
  {
    id: 'E005',
    name: 'Ananya Gupta',
    email: 'ananya@aetheriatechnologies.com',
    role: 'Developer',
    department: 'Engineering',
    manager: 'Aetheria Technologies',
    shift: 'Morning (9-6)',
    status: AttendanceStatus.Absent,
    avatar: 'https://picsum.photos/seed/e5/32/32',
    location: { lat: 17.3850, lng: 78.4867, label: 'Hyderabad' }
  },
  {
    id: 'E006',
    name: 'Rohan Mehta',
    email: 'rohan@aetheriatechnologies.com',
    role: 'Developer',
    department: 'Engineering',
    manager: 'Aetheria Technologies',
    shift: 'Morning (9-6)',
    status: AttendanceStatus.CheckedIn,
    checkInTime: '09:05 AM',
    avatar: 'https://picsum.photos/seed/e6/32/32',
    location: { lat: 28.5355, lng: 77.3910, label: 'Noida' }
  },
  {
    id: 'E007',
    name: 'Ishaan Reddy',
    email: 'ishaan@aetheriatechnologies.com',
    role: 'Manager',
    department: 'Engineering',
    manager: 'Aetheria Technologies',
    shift: 'Morning (9-6)',
    status: AttendanceStatus.Leave,
    avatar: 'https://picsum.photos/seed/e7/32/32'
  }
];

export const INITIAL_TASKS: Task[] = [
  { id: 'T1', title: 'Update Q1 Report', assigned_to: 'Aarav Patel', status: 'In Progress', due_date: '2023-10-15', priority: 'High' },
  { id: 'T2', title: 'Client Meeting Prep', assigned_to: 'Vihaan Kumar', status: 'Pending', due_date: '2023-10-16', priority: 'Medium' },
  { id: 'T3', title: 'Server Maintenance', assigned_to: 'Rohan Mehta', status: 'Completed', due_date: '2023-10-10', priority: 'High' },
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  { id: 'L1', employee_name: 'Ishaan Reddy', type: 'Sick', start_date: '2023-10-12', end_date: '2023-10-14', status: 'Approved' },
  { id: 'L2', employee_name: 'Diya Sharma', type: 'Casual', start_date: '2023-10-20', end_date: '2023-10-21', status: 'Pending' },
  { id: 'L3', employee_name: 'Test Employee', type: 'Earned', start_date: '2023-11-01', end_date: '2023-11-05', status: 'Pending' },
];

export const INITIAL_SHIFTS: Shift[] = [
  { id: 'S1', name: 'Morning', start_time: '09:00 AM', end_time: '06:00 PM' },
  { id: 'S2', name: 'Evening', start_time: '02:00 PM', end_time: '11:00 PM' },
  { id: 'S3', name: 'Night', start_time: '10:00 PM', end_time: '07:00 AM' },
];

export const INITIAL_INTEGRATIONS: Integration[] = [
  { id: 'I1', name: 'Slack', status: 'Connected', last_sync: '5 mins ago' },
  { id: 'I2', name: 'Google Workspace', status: 'Connected', last_sync: '1 hour ago' },
  { id: 'I3', name: 'Jira', status: 'Disconnected', last_sync: 'Never' },
  { id: 'I4', name: 'Aetheria SaaS', status: 'Active', last_sync: 'Just now' },
];

export const INITIAL_CLAIMS: TravelClaim[] = [
  { id: 'C1', employee_name: 'Vihaan Kumar', amount: '$450', purpose: 'Client Visit Mumbai', status: 'Pending' },
  { id: 'C2', employee_name: 'Rohan Mehta', amount: '$120', purpose: 'Team Lunch', status: 'Paid' },
];
