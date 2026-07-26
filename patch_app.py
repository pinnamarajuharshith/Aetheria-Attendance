import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

imports = """import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import LoginScreen from './components/LoginScreen';
import AccountView from './components/AccountView';
import GenericView, { FieldSchema } from './components/GenericView';
import FaceAttendance from './components/FaceAttendance';

const employeeSchema: FieldSchema[] = [{ name: 'name', label: 'Name', type: 'text' }, { name: 'email', label: 'Email', type: 'text' }, { name: 'role', label: 'Role', type: 'select', options: ['Admin', 'User'] }];
const teamSchema: FieldSchema[] = [{ name: 'name', label: 'Team Name', type: 'text' }];
const taskSchema: FieldSchema[] = [{ name: 'title', label: 'Task Title', type: 'text' }, { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Completed'] }];
const leaveSchema: FieldSchema[] = [{ name: 'reason', label: 'Reason', type: 'text' }, { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'] }];
const locationSchema: FieldSchema[] = [{ name: 'name', label: 'Location Name', type: 'text' }, { name: 'address', label: 'Address', type: 'text' }];
const integrationSchema: FieldSchema[] = [{ name: 'name', label: 'Integration Name', type: 'text' }, { name: 'apiKey', label: 'API Key', type: 'text' }];
const claimSchema: FieldSchema[] = [{ name: 'amount', label: 'Amount', type: 'number' }, { name: 'status', label: 'Status', type: 'text' }];
const ticketSchema: FieldSchema[] = [{ name: 'title', label: 'Ticket Title', type: 'text' }, { name: 'status', label: 'Status', type: 'text' }];
"""

handlers = """
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const createHandler = (setFunc: any) => ({
    save: (item: any) => setFunc((prev: any[]) => {
      if (item.id) return prev.map(i => i.id === item.id ? item : i);
      return [...prev, { ...item, id: Date.now().toString() }];
    }),
    delete: (id: string) => setFunc((prev: any[]) => prev.filter(i => i.id !== id))
  });

  const employeeHandler = createHandler(setEmployees);
  const taskHandler = createHandler(setTasks);
  const leaveHandler = createHandler(setLeaves);
  const locationHandler = createHandler(setLocations);
  const integrationHandler = createHandler(setIntegrations);
  const claimHandler = createHandler(setClaims);
  const ticketHandler = createHandler(setTickets);
  const roleHandler = createHandler(setRoles);

  const handleCreateUser = (u: any) => employeeHandler.save(u);
  const handleUpdateUser = (u: any) => employeeHandler.save(u);
  const handleDeleteUser = (id: string) => employeeHandler.delete(id);
  const handleApproveUser = (id: string) => setEmployees((prev: any[]) => prev.map(e => e.id === id ? { ...e, approval_status: 'Approved' } : e));
"""

content = imports + "\n" + content
content = content.replace("const App: React.FC = () => {", "const App: React.FC = () => {\n" + handlers)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("Patch applied successfully!")
