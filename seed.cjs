const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const db = new sqlite3.Database(path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db'));

const seedData = async () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Seed Teams
            const teams = ['Engineering', 'Human Resources', 'Sales', 'Marketing', 'Product Management'];
            const stmtTeams = db.prepare("INSERT INTO teams (id, name) VALUES (?, ?)");
            teams.forEach(team => stmtTeams.run(crypto.randomUUID(), team));
            stmtTeams.finalize();

            // Seed Shifts
            const shifts = [
                { name: 'Morning Shift', start_time: '08:00', end_time: '16:00' },
                { name: 'Evening Shift', start_time: '16:00', end_time: '00:00' },
                { name: 'Night Shift', start_time: '00:00', end_time: '08:00' }
            ];
            const stmtShifts = db.prepare("INSERT INTO shifts (id, name, start_time, end_time, created_at) VALUES (?, ?, ?, ?, ?)");
            shifts.forEach(shift => stmtShifts.run(crypto.randomUUID(), shift.name, shift.start_time, shift.end_time, new Date().toISOString()));
            stmtShifts.finalize();

            // Seed Tasks
            const tasks = [
                { title: 'Update Onboarding Docs', description: 'Review and update the employee onboarding handbook for Q3.', assigned_to: 'admin@aetheriatechnologies.com', priority: 'High', status: 'In Progress', due_date: '2026-07-15' },
                { title: 'Server Maintenance', description: 'Perform routine updates on the main database cluster.', assigned_to: 'admin@aetheriatechnologies.com', priority: 'Critical', status: 'Pending', due_date: '2026-07-05' },
                { title: 'Quarterly Review Prep', description: 'Prepare performance metrics for the upcoming quarterly reviews.', assigned_to: null, priority: 'Medium', status: 'Pending', due_date: '2026-07-20' },
                { title: 'Client Presentation', description: 'Finalize slides for the enterprise client pitch.', assigned_to: null, priority: 'High', status: 'Completed', due_date: '2026-07-01' }
            ];
            const stmtTasks = db.prepare("INSERT INTO tasks (id, title, description, assigned_to, priority, status, due_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            tasks.forEach(task => stmtTasks.run(crypto.randomUUID(), task.title, task.description, task.assigned_to, task.priority, task.status, task.due_date, new Date().toISOString()));
            stmtTasks.finalize();

            console.log('Successfully seeded Teams, Shifts, and Tasks!');
            resolve();
        });
    });
};

seedData().then(() => db.close());
