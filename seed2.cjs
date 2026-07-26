const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database(path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db'));

const seedUsersAndLeaves = async () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Seed Profiles
            const users = [
                { id: crypto.randomUUID(), name: 'Alice Smith', email: 'alice@aetheriatechnologies.com', role: 'Employee', team: 'Engineering' },
                { id: crypto.randomUUID(), name: 'Bob Johnson', email: 'bob@aetheriatechnologies.com', role: 'Manager', team: 'Sales' },
                { id: crypto.randomUUID(), name: 'Charlie Brown', email: 'charlie@aetheriatechnologies.com', role: 'HR', team: 'Human Resources' },
                { id: crypto.randomUUID(), name: 'Diana Prince', email: 'diana@aetheriatechnologies.com', role: 'Employee', team: 'Marketing' }
            ];
            
            const defaultPassword = bcrypt.hashSync('password123', 10);
            const stmtProfiles = db.prepare("INSERT INTO profiles (id, name, email, role, team, company, approval_status, password, created_at) VALUES (?, ?, ?, ?, ?, 'Aetheria Technologies', 'Approved', ?, ?)");
            
            users.forEach(u => stmtProfiles.run(u.id, u.name, u.email, u.role, u.team, defaultPassword, new Date().toISOString()));
            stmtProfiles.finalize();

            // Seed Leaves
            const leaves = [
                { employee_name: 'Alice Smith', type: 'Sick Leave', start_date: '2026-07-05', end_date: '2026-07-06', status: 'Pending' },
                { employee_name: 'Diana Prince', type: 'Annual Leave', start_date: '2026-07-10', end_date: '2026-07-15', status: 'Pending' },
                { employee_name: 'Bob Johnson', type: 'Casual Leave', start_date: '2026-07-03', end_date: '2026-07-03', status: 'Approved' }
            ];
            const stmtLeaves = db.prepare("INSERT INTO leaves (id, employee_name, type, start_date, end_date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
            leaves.forEach(l => stmtLeaves.run(crypto.randomUUID(), l.employee_name, l.type, l.start_date, l.end_date, l.status, new Date().toISOString()));
            stmtLeaves.finalize();

            // Seed Leave Requests
            const stmtLeaveReqs = db.prepare("INSERT INTO leave_requests (id, user_id, type, start_date, end_date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
            // Map the leave requests to the user IDs
            stmtLeaveReqs.run(crypto.randomUUID(), users[0].id, 'Sick Leave', '2026-07-05', '2026-07-06', 'Pending', new Date().toISOString());
            stmtLeaveReqs.run(crypto.randomUUID(), users[3].id, 'Annual Leave', '2026-07-10', '2026-07-15', 'Pending', new Date().toISOString());
            stmtLeaveReqs.run(crypto.randomUUID(), users[1].id, 'Casual Leave', '2026-07-03', '2026-07-03', 'Approved', new Date().toISOString());
            stmtLeaveReqs.finalize();

            console.log('Successfully seeded Users and Leave Requests!');
            resolve();
        });
    });
};

seedUsersAndLeaves().then(() => db.close());
