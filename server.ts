import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import QuickChart from 'quickchart-js';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Retry function with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (attempt < maxRetries && (error.status === 503 || error.status === 429 || error.message?.includes('503') || error.message?.includes('429') || error.message?.includes('high demand'))) {
        const delay = baseDelay * Math.pow(2, attempt);
        console.log(`AI service error, retrying in ${delay}ms... (attempt ${attempt + 1}/${maxRetries + 1})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
  throw lastError;
}

const db = new Database("wellnex.db");

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role TEXT CHECK(role IN ('employee', 'manager'))
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    date TEXT,
    checkIn TEXT,
    checkOut TEXT,
    isPaused INTEGER DEFAULT 0,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS moods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    date TEXT,
    score INTEGER,
    note TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    title TEXT,
    description TEXT,
    status TEXT CHECK(status IN ('todo', 'in-progress', 'pending-approval', 'completed')),
    priority TEXT CHECK(priority IN ('low', 'medium', 'high')),
    dueDate TEXT,
    dueTime TEXT,
    submissionNote TEXT,
    rejectionReason TEXT,
    submittedAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS leaves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    type TEXT CHECK(type IN ('holiday', 'sickness', 'other')),
    duration TEXT CHECK(duration IN ('full', 'half', 'hourly')),
    startDate TEXT,
    endDate TEXT,
    startTime TEXT,
    endTime TEXT,
    status TEXT CHECK(status IN ('pending', 'approved', 'rejected')),
    reason TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS shifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    date TEXT,
    startTime TEXT,
    endTime TEXT,
    location TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    url TEXT,
    dateAdded TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    title TEXT,
    message TEXT,
    type TEXT,
    isRead INTEGER DEFAULT 0,
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    action TEXT,
    details TEXT,
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );
`);

const logActivity = (userId: number, action: string, details: string) => {
  db.prepare("INSERT INTO activity (userId, action, details, createdAt) VALUES (?, ?, ?, ?)").run(
    userId, action, details, new Date().toISOString()
  );
};

// Migration for attendance table
try {
  db.prepare("ALTER TABLE attendance ADD COLUMN isPaused INTEGER DEFAULT 0").run();
} catch (e) {}

// Migration for leaves table
try {
  db.prepare("ALTER TABLE leaves ADD COLUMN duration TEXT CHECK(duration IN ('full', 'half', 'hourly'))").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE tasks ADD COLUMN submittedAt TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE leaves ADD COLUMN startTime TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE leaves ADD COLUMN endTime TEXT").run();
} catch (e) {}

// Migration for tasks table
try {
  db.prepare("ALTER TABLE tasks ADD COLUMN dueTime TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE tasks ADD COLUMN submissionNote TEXT").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE tasks ADD COLUMN rejectionReason TEXT").run();
} catch (e) {}

async function startServer() {
  const app = express();
  const PORT = 3001;

  app.use(express.json());

  // CORS configuration
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // --- API Routes ---

  // Auth (Simplified for demo, no hashing for brevity but in real app use bcrypt)
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    console.log(`Login attempt for: ${email}`);
    const user = db.prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(?) AND password = ?").get(email, password);
    if (user) {
      console.log(`Login successful for: ${email}`);
      res.json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } else {
      console.log(`Login failed for: ${email}`);
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.post("/api/auth/register", (req, res) => {
    const { email, password, name, role } = req.body;
    console.log(`Registration attempt for: ${email} as ${role}`);
    try {
      const info = db.prepare("INSERT INTO users (email, password, name, role) VALUES (LOWER(?), ?, ?, ?)").run(email, password, name, role);
      console.log(`Registration successful for: ${email}`);
      res.json({ success: true, userId: info.lastInsertRowid });
    } catch (e) {
      console.error(`Registration failed for: ${email}`, e);
      res.status(400).json({ success: false, message: "Email already exists or invalid data" });
    }
  });

  app.post("/api/auth/reset-password", (req, res) => {
    const { email, newPassword } = req.body;
    console.log(`Password reset attempt for: ${email}`);
    const result = db.prepare("UPDATE users SET password = ? WHERE LOWER(email) = LOWER(?)").run(newPassword, email);
    if (result.changes > 0) {
      console.log(`Password reset successful for: ${email}`);
      res.json({ success: true });
    } else {
      console.log(`Password reset failed for: ${email} (User not found)`);
      res.status(404).json({ success: false, message: "User not found" });
    }
  });

  app.delete("/api/auth/user/:id", (req, res) => {
    const userId = req.params.id;
    console.log(`Deleting user: ${userId}`);
    try {
      // Delete related records first due to foreign key constraints
      db.prepare("DELETE FROM attendance WHERE userId = ?").run(userId);
      db.prepare("DELETE FROM moods WHERE userId = ?").run(userId);
      db.prepare("DELETE FROM tasks WHERE userId = ?").run(userId);
      db.prepare("DELETE FROM leaves WHERE userId = ?").run(userId);
      db.prepare("DELETE FROM shifts WHERE userId = ?").run(userId);
      db.prepare("DELETE FROM notifications WHERE userId = ?").run(userId);
      db.prepare("DELETE FROM activity WHERE userId = ?").run(userId);
      
      // Finally delete the user
      const result = db.prepare("DELETE FROM users WHERE id = ?").run(userId);
      if (result.changes > 0) {
        console.log(`User ${userId} deleted successfully`);
        res.json({ success: true });
      } else {
        console.log(`User ${userId} not found`);
        res.status(404).json({ success: false, message: "User not found" });
      }
    } catch (err) {
      console.error(`Failed to delete user ${userId}:`, err);
      res.status(500).json({ success: false, message: "Failed to delete user" });
    }
  });

  app.post("/api/auth/demo", (req, res) => {
    console.log("Demo login attempt");
    const demoEmail = "demo@wellnex.com";
    const demoPass = "demo123";
    
    // Ensure demo user exists
    let user = db.prepare("SELECT * FROM users WHERE email = ?").get(demoEmail);
    if (!user) {
      db.prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)").run(demoEmail, demoPass, "Demo Manager", "manager");
      user = db.prepare("SELECT * FROM users WHERE email = ?").get(demoEmail);
    }
    
    res.json({ success: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  });

  // Attendance
  app.get("/api/attendance/:userId", (req, res) => {
    console.log(`Fetching attendance for user: ${req.params.userId}`);
    const records = db.prepare("SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC").all(req.params.userId);
    res.json(records);
  });

  app.post("/api/attendance/checkin", (req, res) => {
    const { userId, date, time } = req.body;
    console.log(`Check-in: User ${userId} on ${date} at ${time}`);
    try {
      db.prepare("INSERT INTO attendance (userId, date, checkIn) VALUES (?, ?, ?)").run(userId, date, time);
      logActivity(userId, 'Check-in', `Checked in at ${time}`);
      res.json({ success: true });
    } catch (err) {
      console.error("Check-in failed:", err);
      res.status(500).json({ success: false });
    }
  });

  app.post("/api/attendance/checkout", (req, res) => {
    const { userId, date, time } = req.body;
    console.log(`Check-out: User ${userId} on ${date} at ${time}`);
    try {
      const result = db.prepare("UPDATE attendance SET checkOut = ? WHERE userId = ? AND date = ? AND checkOut IS NULL").run(time, userId, date);
      if (result.changes === 0) {
        console.warn(`No open attendance record found for user ${userId} on ${date}`);
      } else {
        logActivity(userId, 'Check-out', `Checked out at ${time}`);
      }
      res.json({ success: true });
    } catch (err) {
      console.error("Check-out failed:", err);
      res.status(500).json({ success: false });
    }
  });

  app.post("/api/attendance/pause", (req, res) => {
    const { userId, date, isPaused } = req.body;
    try {
      db.prepare("UPDATE attendance SET isPaused = ? WHERE userId = ? AND date = ? AND checkOut IS NULL")
        .run(isPaused ? 1 : 0, userId, date);
      logActivity(userId, isPaused ? 'Pause' : 'Resume', isPaused ? 'Started permission break' : 'Resumed work');
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  });

  // Moods
  app.post("/api/moods", (req, res) => {
    const { userId, date, score, note } = req.body;
    console.log(`Mood log: User ${userId}, Score ${score}, Note: ${note}`);
    try {
      db.prepare("INSERT INTO moods (userId, date, score, note) VALUES (?, ?, ?, ?)").run(userId, date, score, note);
      res.json({ success: true });
    } catch (err) {
      console.error("Mood log failed:", err);
      res.status(500).json({ success: false });
    }
  });

  app.get("/api/moods/:userId", (req, res) => {
    const records = db.prepare("SELECT * FROM moods WHERE userId = ? ORDER BY date DESC").all(req.params.userId);
    res.json(records);
  });

  // Tasks
  app.get("/api/tasks/:userId", (req, res) => {
    const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ?").all(req.params.userId);
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const { userId, title, description, priority, dueDate, dueTime } = req.body;
    db.prepare("INSERT INTO tasks (userId, title, description, status, priority, dueDate, dueTime) VALUES (?, ?, ?, 'todo', ?, ?, ?)").run(userId, title, description, priority, dueDate, dueTime);
    res.json({ success: true });
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const { status, submissionNote } = req.body;
    console.log(`Updating task ${req.params.id} to status ${status}`);
    const now = new Date().toISOString().split('T')[0]; // Store as YYYY-MM-DD for easier matching
    if (submissionNote !== undefined) {
      db.prepare("UPDATE tasks SET status = ?, submissionNote = ?, submittedAt = ? WHERE id = ?").run(status, submissionNote, now, req.params.id);
    } else {
      db.prepare("UPDATE tasks SET status = ? WHERE id = ?").run(status, req.params.id);
    }
    res.json({ success: true });
  });

  app.post("/api/tasks/:id/approve", (req, res) => {
    console.log(`Approving task ${req.params.id}`);
    db.prepare("UPDATE tasks SET status = 'completed' WHERE id = ?").run(req.params.id);
    const task = db.prepare("SELECT userId, title FROM tasks WHERE id = ?").get(req.params.id) as any;
    if (task) logActivity(task.userId, 'Task Completed', `Task "${task.title}" was approved`);
    res.json({ success: true });
  });

  app.post("/api/tasks/:id/reject", (req, res) => {
    const { reason } = req.body;
    console.log(`Rejecting task ${req.params.id}: ${reason}`);
    db.prepare("UPDATE tasks SET status = 'in-progress', rejectionReason = ? WHERE id = ?").run(reason, req.params.id);
    res.json({ success: true });
  });

  // Leaves
  app.get("/api/leaves/:userId", (req, res) => {
    const leaves = db.prepare("SELECT * FROM leaves WHERE userId = ? ORDER BY startDate DESC").all(req.params.userId);
    res.json(leaves);
  });

  app.post("/api/leaves", (req, res) => {
    const { userId, type, duration, startDate, endDate, startTime, endTime, reason } = req.body;
    db.prepare("INSERT INTO leaves (userId, type, duration, startDate, endDate, startTime, endTime, status, reason) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)").run(userId, type, duration, startDate, endDate, startTime, endTime, reason);
    res.json({ success: true });
  });

  app.patch("/api/leaves/:id", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE leaves SET status = ? WHERE id = ?").run(status, req.params.id);
    
    // Create notification for the employee
    const leave = db.prepare("SELECT userId, type, startDate FROM leaves WHERE id = ?").get(req.params.id);
    if (leave) {
      const title = `Leave Request ${status.charAt(0).toUpperCase() + status.slice(1)}`;
      const message = `Your ${leave.type} leave request for ${leave.startDate} has been ${status}.`;
      const createdAt = new Date().toISOString();
      db.prepare("INSERT INTO notifications (userId, title, message, type, createdAt) VALUES (?, ?, ?, 'leave', ?)").run(leave.userId, title, message, createdAt);
    }
    
    res.json({ success: true });
  });

  // Notifications
  app.get("/api/notifications/:userId", (req, res) => {
    const notifications = db.prepare("SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 20").all(req.params.userId);
    res.json(notifications);
  });

  app.post("/api/notifications/:id/read", (req, res) => {
    db.prepare("UPDATE notifications SET isRead = 1 WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/notifications/read-all", (req, res) => {
    const { userId } = req.body;
    db.prepare("UPDATE notifications SET isRead = 1 WHERE userId = ?").run(userId);
    res.json({ success: true });
  });

  // Shifts
  app.get("/api/shifts/:userId", (req, res) => {
    const shifts = db.prepare("SELECT * FROM shifts WHERE userId = ? ORDER BY date ASC").all(req.params.userId);
    res.json(shifts);
  });

  app.post("/api/shifts", (req, res) => {
    const { userId, date, startTime, endTime, location } = req.body;
    db.prepare("INSERT INTO shifts (userId, date, startTime, endTime, location) VALUES (?, ?, ?, ?, ?)").run(userId, date, startTime, endTime, location);
    res.json({ success: true });
  });

  // Documents
  app.get("/api/documents", (req, res) => {
    const docs = db.prepare("SELECT * FROM documents ORDER BY dateAdded DESC").all();
    res.json(docs);
  });

  app.post("/api/documents", (req, res) => {
    const { title, category, url, base64, fileName } = req.body;
    let documentUrl = url;

    if (base64 && fileName) {
      const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const savedFileName = `${Date.now()}_${sanitizedFileName}`;
      const filePath = path.join(uploadDir, savedFileName);
      fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
      documentUrl = `/uploads/${savedFileName}`;
    }

    if (!documentUrl) {
      return res.status(400).json({ success: false, message: 'Document file or URL is required.' });
    }

    const dateAdded = new Date().toISOString().split('T')[0];
    db.prepare("INSERT INTO documents (title, category, url, dateAdded) VALUES (?, ?, ?, ?)").run(title, category, documentUrl, dateAdded);
    res.json({ success: true });
  });

  // Delete document
  app.delete("/api/documents/:id", (req, res) => {
    const { id } = req.params;
    const doc = db.prepare("SELECT * FROM documents WHERE id = ?").get(id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found." });
    }

    if (doc.url && doc.url.startsWith('/uploads/')) {
      const filePath = path.join(uploadDir, doc.url.replace('/uploads/', ''));
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    }

    db.prepare("DELETE FROM documents WHERE id = ?").run(id);
    res.json({ success: true });
  });

  // Serve uploaded document files
  app.use('/uploads', express.static(uploadDir));

  // Manager Dashboard Data
  app.get("/api/manager/stats", (req, res) => {
    const totalEmployees = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'employee'").get().count;
    const avgMood = db.prepare("SELECT AVG(score) as avg FROM moods").get().avg || 0;
    const taskCompletion = db.prepare("SELECT status, COUNT(*) as count FROM tasks GROUP BY status").all();
    
    const pendingTasks = db.prepare(`
      SELECT t.*, u.name as employeeName 
      FROM tasks t 
      JOIN users u ON t.userId = u.id 
      WHERE t.status = 'pending-approval'
    `).all();

    const engagementData = db.prepare(`
      SELECT u.name, 
             (SELECT COUNT(*) FROM attendance a WHERE a.userId = u.id) as attendanceCount,
             (SELECT COUNT(*) FROM moods m WHERE m.userId = u.id) as moodCount
      FROM users u
      WHERE u.role = 'employee'
    `).all();

    const burnoutRisks = db.prepare(`
      SELECT u.name, AVG(m.score) as avg_mood
      FROM users u
      JOIN moods m ON u.id = m.userId
      GROUP BY u.id
      HAVING avg_mood < 2.5
    `).all();

    const pendingLeaves = db.prepare(`
      SELECT l.*, u.name as employeeName 
      FROM leaves l 
      JOIN users u ON l.userId = u.id 
      WHERE l.status = 'pending'
    `).all();

    res.json({
      totalEmployees,
      avgMood: parseFloat(avgMood.toFixed(1)),
      taskCompletion,
      burnoutRisks,
      pendingTasks,
      engagementData,
      pendingLeaves
    });
  });

  app.get("/api/manager/absences/weekly", (req, res) => {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: "Start and end dates are required" });
    }
    
    const absences = db.prepare(`
      SELECT l.*, u.name as employeeName 
      FROM leaves l 
      JOIN users u ON l.userId = u.id 
      WHERE l.status = 'approved' 
      AND (
        (l.startDate <= ? AND l.endDate >= ?) OR
        (l.startDate BETWEEN ? AND ?) OR
        (l.endDate BETWEEN ? AND ?)
      )
    `).all(end, start, start, end, start, end);
    
    res.json(absences);
  });

  app.get("/api/manager/schedule/weekly", (req, res) => {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: "Start and end dates are required" });
    }

    const employees = db.prepare("SELECT id, name FROM users WHERE role = 'employee'").all();
    const schedule = employees.map((emp: any) => {
      const attendance = db.prepare(`
        SELECT date, checkIn, checkOut 
        FROM attendance 
        WHERE userId = ? AND date BETWEEN ? AND ?
      `).all(emp.id, start, end);

      const tasks = db.prepare(`
        SELECT title, submittedAt 
        FROM tasks 
        WHERE userId = ? AND submittedAt BETWEEN ? AND ?
      `).all(emp.id, start, end);

      return {
        id: emp.id,
        name: emp.name,
        attendance,
        tasks
      };
    });

    res.json(schedule);
  });

  app.get("/api/manager/employees", (req, res) => {
    const employees = db.prepare(`
      SELECT u.id, u.name, u.email,
             (SELECT COUNT(*) FROM tasks t WHERE t.userId = u.id AND t.status = 'completed') as completedTasks,
             (SELECT COUNT(*) FROM tasks t WHERE t.userId = u.id) as totalTasks,
             (SELECT AVG(score) FROM moods m WHERE m.userId = u.id) as avgMood
      FROM users u 
      WHERE u.role = 'employee'
    `).all();
    res.json(employees);
  });

  app.get("/api/manager/activity", (req, res) => {
    const activities = db.prepare(`
      SELECT a.*, u.name as userName 
      FROM activity a 
      JOIN users u ON a.userId = u.id 
      ORDER BY a.createdAt DESC 
      LIMIT 20
    `).all();
    res.json(activities);
  });

  app.get("/api/manager/employee-data/:employeeId", (req, res) => {
    const employeeId = req.params.employeeId;
    
    // Get employee info
    const employee = db.prepare("SELECT * FROM users WHERE id = ?").get(employeeId);
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    // Get all data for the employee
    const attendance = db.prepare("SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC").all(employeeId);
    const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ? ORDER BY dueDate DESC").all(employeeId);
    const moods = db.prepare("SELECT * FROM moods WHERE userId = ? ORDER BY date DESC").all(employeeId);
    const leaves = db.prepare("SELECT * FROM leaves WHERE userId = ? ORDER BY startDate DESC").all(employeeId);
    const activities = db.prepare("SELECT * FROM activity WHERE userId = ? ORDER BY createdAt DESC").all(employeeId);

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Employee Summary Sheet
    const summaryData = [
      ['Employee Information'],
      ['Name', employee.name],
      ['Email', employee.email],
      ['Role', employee.role],
      [''],
      ['Summary Statistics'],
      ['Total Attendance Records', attendance.length],
      ['Total Tasks', tasks.length],
      ['Completed Tasks', tasks.filter(t => t.status === 'completed').length],
      ['Total Leaves', leaves.length],
      ['Approved Leaves', leaves.filter(l => l.status === 'approved').length],
      ['Average Mood', moods.length > 0 ? (moods.reduce((sum, m) => sum + m.score, 0) / moods.length).toFixed(1) : 'N/A'],
      ['Total Activity Logs', activities.length]
    ];
    const summaryWS = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWS, 'Summary');

    // Attendance Sheet
    const attendanceData = [
      ['Date', 'Check In', 'Check Out', 'Is Paused', 'Duration (hours)']
    ];
    attendance.forEach(record => {
      let duration = '';
      if (record.checkIn && record.checkOut) {
        const [inH, inM] = record.checkIn.split(':').map(Number);
        const [outH, outM] = record.checkOut.split(':').map(Number);
        const diff = (outH * 60 + outM) - (inH * 60 + inM);
        duration = (diff / 60).toFixed(2);
      }
      attendanceData.push([
        record.date,
        record.checkIn || '',
        record.checkOut || '',
        record.isPaused ? 'Yes' : 'No',
        duration
      ]);
    });
    const attendanceWS = XLSX.utils.aoa_to_sheet(attendanceData);
    XLSX.utils.book_append_sheet(wb, attendanceWS, 'Attendance');

    // Tasks Sheet
    const tasksData = [
      ['Title', 'Description', 'Status', 'Priority', 'Due Date', 'Due Time', 'Submitted At', 'Submission Note', 'Rejection Reason']
    ];
    tasks.forEach(task => {
      tasksData.push([
        task.title,
        task.description,
        task.status,
        task.priority,
        task.dueDate,
        task.dueTime,
        task.submittedAt || '',
        task.submissionNote || '',
        task.rejectionReason || ''
      ]);
    });
    const tasksWS = XLSX.utils.aoa_to_sheet(tasksData);
    XLSX.utils.book_append_sheet(wb, tasksWS, 'Tasks');

    // Moods Sheet
    const moodsData = [
      ['Date', 'Score', 'Note']
    ];
    moods.forEach(mood => {
      moodsData.push([
        mood.date,
        mood.score,
        mood.note || ''
      ]);
    });
    const moodsWS = XLSX.utils.aoa_to_sheet(moodsData);
    XLSX.utils.book_append_sheet(wb, moodsWS, 'Moods');

    // Leaves Sheet
    const leavesData = [
      ['Type', 'Duration', 'Start Date', 'End Date', 'Start Time', 'End Time', 'Status', 'Reason']
    ];
    leaves.forEach(leave => {
      leavesData.push([
        leave.type,
        leave.duration,
        leave.startDate,
        leave.endDate,
        leave.startTime || '',
        leave.endTime || '',
        leave.status,
        leave.reason
      ]);
    });
    const leavesWS = XLSX.utils.aoa_to_sheet(leavesData);
    XLSX.utils.book_append_sheet(wb, leavesWS, 'Leaves');

    // Activity Sheet
    const activityData = [
      ['Action', 'Details', 'Created At']
    ];
    activities.forEach(activity => {
      activityData.push([
        activity.action,
        activity.details,
        activity.createdAt
      ]);
    });
    const activityWS = XLSX.utils.aoa_to_sheet(activityData);
    XLSX.utils.book_append_sheet(wb, activityWS, 'Activity');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    
    // Set headers for file download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${employee.name.replace(/\s+/g, '_')}_performance_data.xlsx`);
    res.send(buffer);
  });

  app.post("/api/manager/ai-insights", async (req, res) => {
    try {
      const { stats } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ success: false, message: "Gemini API key is not configured on the server." });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        As an HR Consultant for WellNex, analyze the following team data and provide 5 actionable insights for management.
        Team Stats:
        - Total Employees: ${stats?.totalEmployees}
        - Average Mood: ${stats?.avgMood}/5
        - Task Completion: ${stats?.taskCompletion?.find((t: any) => t.status === 'completed')?.count || 0} tasks completed
        - Burnout Risks: ${stats?.burnoutRisks?.length || 0} employees with low mood.
        - Active Tasks: ${stats?.taskCompletion?.find((t: any) => t.status === 'in-progress')?.count || 0} tasks in progress
        - Pending Tasks: ${stats?.taskCompletion?.find((t: any) => t.status === 'pending-approval')?.count || 0} tasks pending approval
        
        Format the response as clear, professional bullet points with specific recommendations.
      `;
      
      const response = await retryWithBackoff(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      }));
      
      const insightsText = response.text || "Unable to generate insights at this time.";

      // Create Excel workbook with ExcelJS for charts support
      const workbook = new ExcelJS.Workbook();

      // AI Insights Sheet
      const insightsSheet = workbook.addWorksheet('AI Insights');
      insightsSheet.getCell('A1').value = 'WellNex Team AI Insights Report';
      insightsSheet.getCell('A1').font = { size: 18, bold: true, color: { argb: 'FF000080' } };
      insightsSheet.getCell('A1').alignment = { horizontal: 'center' };
      insightsSheet.mergeCells('A1:D1');
      
      insightsSheet.getCell('A3').value = 'Generated by Gemini AI Analysis';
      insightsSheet.getCell('A3').font = { size: 12, italic: true };
      insightsSheet.getCell('A3').alignment = { horizontal: 'center' };
      insightsSheet.mergeCells('A3:D3');
      
      insightsSheet.getCell('A5').value = 'Management Insights:';
      insightsSheet.getCell('A5').font = { size: 14, bold: true };
      
      // Split the insights text into bullet points and format
      const insights = insightsText.split('\n').filter(line => line.trim());
      let row = 7;
      insights.forEach((insight, index) => {
        if (insight.trim()) {
          insightsSheet.getCell(`A${row}`).value = insight.trim();
          insightsSheet.getCell(`A${row}`).alignment = { wrapText: true };
          insightsSheet.mergeCells(`A${row}:D${row}`);
          row += 2;
        }
      });
      insightsSheet.getColumn('A').width = 80;

      // Team Statistics Sheet
      const statsSheet = workbook.addWorksheet('Team Statistics');
      statsSheet.getCell('A1').value = 'Team Performance Dashboard';
      statsSheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF000080' } };
      statsSheet.getCell('A1').alignment = { horizontal: 'center' };
      statsSheet.mergeCells('A1:F1');

      // Key Metrics
      statsSheet.getCell('A3').value = 'Key Performance Indicators';
      statsSheet.getCell('A3').font = { bold: true };
      
      statsSheet.getCell('A4').value = 'Total Employees';
      statsSheet.getCell('B4').value = stats?.totalEmployees || 0;
      
      statsSheet.getCell('A5').value = 'Average Mood Score';
      statsSheet.getCell('B5').value = `${stats?.avgMood || 0}/5`;
      
      statsSheet.getCell('A6').value = 'Completed Tasks';
      statsSheet.getCell('B6').value = stats?.taskCompletion?.find((t: any) => t.status === 'completed')?.count || 0;
      
      statsSheet.getCell('A7').value = 'Active Tasks';
      statsSheet.getCell('B7').value = stats?.taskCompletion?.find((t: any) => t.status === 'in-progress')?.count || 0;
      
      statsSheet.getCell('A8').value = 'Pending Approval Tasks';
      statsSheet.getCell('B8').value = stats?.taskCompletion?.find((t: any) => t.status === 'pending-approval')?.count || 0;
      
      statsSheet.getCell('A9').value = 'Burnout Risk Employees';
      statsSheet.getCell('B9').value = stats?.burnoutRisks?.length || 0;

      // Format the metrics table
      for (let i = 4; i <= 9; i++) {
        statsSheet.getCell(`A${i}`).font = { bold: true };
        statsSheet.getCell(`B${i}`).alignment = { horizontal: 'right' };
      }

      // Task Status Distribution Sheet
      const taskStatusSheet = workbook.addWorksheet('Task Status Distribution');
      taskStatusSheet.getCell('A1').value = 'Task Status Breakdown';
      taskStatusSheet.getCell('A1').font = { size: 14, bold: true };
      
      taskStatusSheet.getCell('A3').value = 'Status';
      taskStatusSheet.getCell('B3').value = 'Count';
      taskStatusSheet.getCell('A3').font = { bold: true };
      taskStatusSheet.getCell('B3').font = { bold: true };
      
      const taskStatuses = stats?.taskCompletion || [];
      let taskRow = 4;
      taskStatuses.forEach((status: any) => {
        taskStatusSheet.getCell(`A${taskRow}`).value = status.status;
        taskStatusSheet.getCell(`B${taskRow}`).value = status.count;
        taskRow++;
      });

      // Add Pie Chart for Task Status
      const taskChartSheet = workbook.addWorksheet('Task Status Chart');
      const taskPieChart = {
        title: { text: 'Task Status Distribution' },
        type: 'pie',
        data: [{
          name: 'Tasks',
          labels: { formula: "'Task Status Distribution'!$A$4:$A$" + (taskRow - 1) },
          values: { formula: "'Task Status Distribution'!$B$4:$B$" + (taskRow - 1) }
        }]
      };
      taskChartSheet.getCell('A3').value = 'Create a pie chart in Excel using the Task Status Distribution data.';
      taskChartSheet.getCell('A3').alignment = { wrapText: true };
      taskChartSheet.mergeCells('A3:F5');

      // Mood Distribution Sheet (if available)
      if (stats?.moodDistribution) {
        const moodDistSheet = workbook.addWorksheet('Mood Distribution');
        moodDistSheet.getCell('A1').value = 'Team Mood Distribution';
        moodDistSheet.getCell('A1').font = { size: 14, bold: true };
        
        moodDistSheet.getCell('A3').value = 'Mood Score';
        moodDistSheet.getCell('B3').value = 'Count';
        moodDistSheet.getCell('A3').font = { bold: true };
        moodDistSheet.getCell('B3').font = { bold: true };
        
        let moodRow = 4;
        stats.moodDistribution.forEach((mood: any) => {
          moodDistSheet.getCell(`A${moodRow}`).value = mood.score;
          moodDistSheet.getCell(`B${moodRow}`).value = mood.count;
          moodRow++;
        });

        // Add Pie Chart for Mood Distribution
        const moodChartSheet = workbook.addWorksheet('Mood Distribution Chart');
        moodChartSheet.getCell('A1').value = 'Team Mood Score Distribution';
        moodChartSheet.getCell('A1').font = { size: 16, bold: true };
        moodChartSheet.getCell('A3').value = 'Create a pie chart in Excel using the Mood Distribution data sheet.';
        moodChartSheet.getCell('A3').alignment = { wrapText: true };
        moodChartSheet.mergeCells('A3:F5');
      }

      // Performance Summary Sheet
      const summarySheet = workbook.addWorksheet('Performance Summary');
      summarySheet.getCell('A1').value = 'Team Performance Summary';
      summarySheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF000080' } };
      summarySheet.getCell('A1').alignment = { horizontal: 'center' };
      summarySheet.mergeCells('A1:F1');

      summarySheet.getCell('A3').value = 'Summary Report';
      summarySheet.getCell('A3').font = { size: 14, bold: true };
      
      const summaryText = `
Team Overview:
- Total Team Members: ${stats?.totalEmployees || 0}
- Overall Mood Health: ${stats?.avgMood || 0}/5 average score
- Task Productivity: ${stats?.taskCompletion?.find((t: any) => t.status === 'completed')?.count || 0} completed tasks
- Active Workload: ${stats?.taskCompletion?.find((t: any) => t.status === 'in-progress')?.count || 0} tasks in progress
- Quality Control: ${stats?.taskCompletion?.find((t: any) => t.status === 'pending-approval')?.count || 0} tasks awaiting approval
- Wellness Concerns: ${stats?.burnoutRisks?.length || 0} employees showing burnout risk indicators

Key Recommendations from AI Analysis:
${insightsText}
      `;

      const summaryLines = summaryText.split('\n');
      let summaryRow = 5;
      summaryLines.forEach((line) => {
        if (line.trim()) {
          summarySheet.getCell(`A${summaryRow}`).value = line.trim();
          summarySheet.getCell(`A${summaryRow}`).alignment = { wrapText: true };
          summarySheet.mergeCells(`A${summaryRow}:F${summaryRow}`);
          summaryRow += 1;
        }
      });
      summarySheet.getColumn('A').width = 80;

      const buffer = await workbook.xlsx.writeBuffer();
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="team_ai_insights.xlsx"');
      res.send(buffer);
    } catch (err) {
      console.error("AI Insight error:", err);
      let errorMessage = "Error connecting to AI service.";
      
      if (err.status === 503 || err.message?.includes('503') || err.message?.includes('high demand')) {
        errorMessage = "AI service is currently experiencing high demand. Please try again in a few minutes.";
      } else if (err.status === 429 || err.message?.includes('429')) {
        errorMessage = "AI service rate limit exceeded. Please try again later.";
      }
      
      res.status(500).json({ success: false, message: errorMessage });
    }
  });

  app.post("/api/manager/analyze-excel", async (req, res) => {
    try {
      const { excelData } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ success: false, message: "Gemini API key is not configured on the server." });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        As an HR Consultant, analyze this employee's performance data from WellNex and provide a comprehensive appraisal report.
        
        Data Summary:
        ${JSON.stringify(excelData.Summary || [], null, 2)}
        
        Attendance Records (last 10):
        ${JSON.stringify((excelData.Attendance || []).slice(0, 10), null, 2)}
        
        Task Records (last 10):
        ${JSON.stringify((excelData.Tasks || []).slice(0, 10), null, 2)}
        
        Mood Records (last 10):
        ${JSON.stringify((excelData.Moods || []).slice(0, 10), null, 2)}
        
        Leave Records:
        ${JSON.stringify(excelData.Leaves || [], null, 2)}
        
        Please provide:
        1. Overall performance rating (1-5 scale)
        2. Key strengths identified
        3. Areas for improvement
        4. Attendance and punctuality assessment
        5. Task completion and quality assessment
        6. Work-life balance indicators
        7. Specific recommendations for future development
        8. Promotion/readiness assessment
        
        Format as a professional appraisal report with clear sections.
      `;
      
      const response = await retryWithBackoff(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      }));
      
      const analysisText = response.text || "Unable to generate analysis at this time.";

      // Data Summary for Charts
      const tasks = excelData.Tasks || [];
      const moods = excelData.Moods || [];
      const attendance = excelData.Attendance || [];

      // Create Excel workbook with ExcelJS
      const workbook = new ExcelJS.Workbook();

      // Executive Summary Sheet (First sheet)
      const summarySheet = workbook.addWorksheet('Executive Summary');
      summarySheet.getCell('A1').value = 'Employee Performance Executive Summary';
      summarySheet.getCell('A1').font = { size: 18, bold: true, color: { argb: 'FF000080' } };
      summarySheet.getCell('A1').alignment = { horizontal: 'center' };
      summarySheet.mergeCells('A1:F1');
      
      summarySheet.getCell('A3').value = 'Generated by WellNex AI Analysis';
      summarySheet.getCell('A3').font = { size: 12, italic: true };
      summarySheet.getCell('A3').alignment = { horizontal: 'center' };
      summarySheet.mergeCells('A3:F3');

      // Key Metrics Overview
      summarySheet.getCell('A5').value = 'Key Performance Metrics';
      summarySheet.getCell('A5').font = { size: 14, bold: true };
      
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t: any) => t.status === 'completed').length;
      const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
      
      const totalAttendance = attendance.length;
      const presentDays = attendance.filter((a: any) => a.checkIn && a.checkOut).length;
      const attendanceRate = totalAttendance > 0 ? (presentDays / totalAttendance) * 100 : 0;
      
      const avgMood = moods.length > 0 ? moods.reduce((sum: number, m: any) => sum + m.score, 0) / moods.length : 0;
      
      const taskStatusCount = tasks.reduce((acc: any, task: any) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, {});
      
      summarySheet.getCell('A7').value = 'Total Tasks';
      summarySheet.getCell('B7').value = totalTasks;
      summarySheet.getCell('A8').value = 'Completed Tasks';
      summarySheet.getCell('B8').value = completedTasks;
      summarySheet.getCell('A9').value = 'Completion Rate';
      summarySheet.getCell('B9').value = `${completionRate}%`;
      summarySheet.getCell('A10').value = 'Total Attendance Records';
      summarySheet.getCell('B10').value = totalAttendance;
      summarySheet.getCell('A11').value = 'Present Days';
      summarySheet.getCell('B11').value = presentDays;
      summarySheet.getCell('A12').value = 'Attendance Rate';
      summarySheet.getCell('B12').value = `${attendanceRate}%`;
      summarySheet.getCell('A13').value = 'Average Mood Score';
      summarySheet.getCell('B13').value = `${avgMood}/5`;

      // Format metrics
      for (let i = 7; i <= 13; i++) {
        summarySheet.getCell(`A${i}`).font = { bold: true };
        summarySheet.getCell(`B${i}`).alignment = { horizontal: 'right' };
      }

      // Quick Insights
      summarySheet.getCell('D7').value = 'Performance Insights';
      summarySheet.getCell('D7').font = { size: 14, bold: true };
      
      summarySheet.getCell('D8').value = `• Task completion rate: ${completionRate}%`;
      summarySheet.getCell('D9').value = `• Attendance rate: ${attendanceRate}%`;
      summarySheet.getCell('D10').value = `• Average mood: ${avgMood}/5`;
      summarySheet.getCell('D11').value = `• Total tasks managed: ${totalTasks}`;
      
      summarySheet.getColumn('A').width = 25;
      summarySheet.getColumn('B').width = 15;
      summarySheet.getColumn('D').width = 40;

      // Appraisal Report Sheet
      const reportSheet = workbook.addWorksheet('Appraisal Report');
      reportSheet.getCell('A1').value = 'Employee Performance Appraisal Report';
      reportSheet.getCell('A1').font = { size: 18, bold: true, color: { argb: 'FF000080' } };
      reportSheet.getCell('A1').alignment = { horizontal: 'center' };
      reportSheet.mergeCells('A1:F1');
      
      reportSheet.getCell('A3').value = 'Generated by WellNex AI Analysis';
      reportSheet.getCell('A3').font = { size: 12, italic: true };
      reportSheet.getCell('A3').alignment = { horizontal: 'center' };
      reportSheet.mergeCells('A3:F3');
      
      reportSheet.getCell('A5').value = 'AI Analysis Report:';
      reportSheet.getCell('A5').font = { size: 14, bold: true };
      
      // Split the analysis text into paragraphs and format neatly
      const paragraphs = analysisText.split('\n\n');
      let row = 7;
      paragraphs.forEach((para, index) => {
        if (para.trim()) {
          // Clean up the paragraph
          const cleanPara = para.trim().replace(/\n/g, ' ');
          
          reportSheet.getCell(`A${row}`).value = cleanPara;
          reportSheet.getCell(`A${row}`).alignment = { wrapText: true, vertical: 'top' };
          reportSheet.mergeCells(`A${row}:F${row}`);
          
          // Add some spacing
          row += 2;
        }
      });
      
      // Set column width for better readability
      reportSheet.getColumn('A').width = 80;

      // Dashboard Sheet with Summary Metrics
      const dashboardSheet = workbook.addWorksheet('Performance Dashboard');
      dashboardSheet.getCell('A1').value = 'Employee Performance Dashboard';
      dashboardSheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF000080' } };
      dashboardSheet.getCell('A1').alignment = { horizontal: 'center' };
      dashboardSheet.mergeCells('A1:F1');

      // Summary metrics
      dashboardSheet.getCell('A3').value = 'Performance Metrics Overview';
      dashboardSheet.getCell('A3').font = { size: 14, bold: true };
      
      dashboardSheet.getCell('A5').value = 'Metric';
      dashboardSheet.getCell('B5').value = 'Value';
      dashboardSheet.getCell('C5').value = 'Status';
      dashboardSheet.getCell('A5').font = { bold: true };
      dashboardSheet.getCell('B5').font = { bold: true };
      dashboardSheet.getCell('C5').font = { bold: true };
      
      dashboardSheet.getCell('A6').value = 'Total Tasks';
      dashboardSheet.getCell('B6').value = totalTasks;
      dashboardSheet.getCell('C6').value = totalTasks > 0 ? 'Active' : 'No Tasks';
      
      dashboardSheet.getCell('A7').value = 'Completed Tasks';
      dashboardSheet.getCell('B7').value = completedTasks;
      dashboardSheet.getCell('C7').value = completedTasks > 0 ? 'Good' : 'Needs Attention';
      
      dashboardSheet.getCell('A8').value = 'Completion Rate';
      dashboardSheet.getCell('B8').value = `${completionRate}%`;
      dashboardSheet.getCell('C8').value = completionRate >= 75 ? 'Excellent' : completionRate >= 50 ? 'Good' : 'Needs Improvement';
      
      dashboardSheet.getCell('A9').value = 'Total Attendance Records';
      dashboardSheet.getCell('B9').value = totalAttendance;
      dashboardSheet.getCell('C9').value = totalAttendance > 0 ? 'Active' : 'No Records';
      
      dashboardSheet.getCell('A10').value = 'Present Days';
      dashboardSheet.getCell('B10').value = presentDays;
      dashboardSheet.getCell('C10').value = presentDays > 0 ? 'Regular' : 'Irregular';
      
      dashboardSheet.getCell('A11').value = 'Attendance Rate';
      dashboardSheet.getCell('B11').value = `${attendanceRate}%`;
      dashboardSheet.getCell('C11').value = attendanceRate >= 85 ? 'Excellent' : attendanceRate >= 70 ? 'Good' : 'Needs Attention';
      
      dashboardSheet.getCell('A12').value = 'Average Mood Score';
      dashboardSheet.getCell('B12').value = `${avgMood}/5`;
      dashboardSheet.getCell('C12').value = avgMood >= 4 ? 'Excellent' : avgMood >= 3 ? 'Good' : 'Needs Support';

      // Format the metrics table
      for (let i = 6; i <= 12; i++) {
        dashboardSheet.getCell(`A${i}`).font = { bold: true };
        dashboardSheet.getCell(`B${i}`).alignment = { horizontal: 'right' };
        dashboardSheet.getCell(`C${i}`).alignment = { horizontal: 'center' };
        dashboardSheet.getCell(`C${i}`).font = { 
          color: { argb: dashboardSheet.getCell(`C${i}`).value === 'Excellent' ? 'FF008000' : 
                         dashboardSheet.getCell(`C${i}`).value === 'Good' ? 'FF0000FF' : 'FFFF0000' }
        };
      }

      dashboardSheet.getColumn('A').width = 25;
      dashboardSheet.getColumn('B').width = 15;
      dashboardSheet.getColumn('C').width = 20;

      // Trends Analysis Sheet
      const trendsSheet = workbook.addWorksheet('Trends Analysis');
      trendsSheet.getCell('A1').value = 'Performance Trends Over Time';
      trendsSheet.getCell('A1').font = { size: 14, bold: true };
      
      // Mood trends by date
      trendsSheet.getCell('A3').value = 'Date';
      trendsSheet.getCell('B3').value = 'Mood Score';
      trendsSheet.getCell('A3').font = { bold: true };
      trendsSheet.getCell('B3').font = { bold: true };
      
      moods.slice(0, 20).forEach((mood: any, index: number) => {
        trendsSheet.getCell(`A${index + 4}`).value = mood.date;
        trendsSheet.getCell(`B${index + 4}`).value = mood.score;
      });

      // Task completion trends
      trendsSheet.getCell('D3').value = 'Task Status Trends';
      trendsSheet.getCell('D3').font = { bold: true };
      trendsSheet.getCell('D4').value = 'Status';
      trendsSheet.getCell('E4').value = 'Count';
      trendsSheet.getCell('D4').font = { bold: true };
      trendsSheet.getCell('E4').font = { bold: true };
      
      let trendRow = 5;
      Object.entries(taskStatusCount).forEach(([status, count]) => {
        trendsSheet.getCell(`D${trendRow}`).value = status;
        trendsSheet.getCell(`E${trendRow}`).value = count as number;
        trendRow++;
      });

      // Chart objects are not supported by the current ExcelJS version, so we keep the trend data sheets only.
      trendsSheet.getCell('G3').value = 'Create Task Status and Mood Trend charts manually from the data.';
      trendsSheet.getCell('G3').font = { italic: true };
      trendsSheet.mergeCells('G3:L3');

      // Add information note for mood and task trend chart creation
      trendsSheet.getCell('G5').value = 'Use the Status and Mood data above to create charts inside Excel.';
      trendsSheet.getCell('G5').alignment = { wrapText: true };
      trendsSheet.mergeCells('G5:L7');

      // Performance Comparison Sheet
      const comparisonSheet = workbook.addWorksheet('Performance Comparison');
      comparisonSheet.getCell('A1').value = 'Performance Benchmarks & Comparison';
      comparisonSheet.getCell('A1').font = { size: 14, bold: true };
      
      comparisonSheet.getCell('A3').value = 'Metric';
      comparisonSheet.getCell('B3').value = 'Employee Score';
      comparisonSheet.getCell('C3').value = 'Team Average';
      comparisonSheet.getCell('D3').value = 'Benchmark';
      comparisonSheet.getCell('A3').font = { bold: true };
      comparisonSheet.getCell('B3').font = { bold: true };
      comparisonSheet.getCell('C3').font = { bold: true };
      comparisonSheet.getCell('D3').font = { bold: true };
      
      comparisonSheet.getCell('A4').value = 'Task Completion Rate (%)';
      comparisonSheet.getCell('B4').value = completionRate.toFixed(1);
      comparisonSheet.getCell('C4').value = '75.0'; // Assuming team average
      comparisonSheet.getCell('D4').value = '80.0';
      
      comparisonSheet.getCell('A5').value = 'Attendance Rate (%)';
      comparisonSheet.getCell('B5').value = attendanceRate.toFixed(1);
      comparisonSheet.getCell('C5').value = '85.0';
      comparisonSheet.getCell('D5').value = '90.0';
      
      comparisonSheet.getCell('A6').value = 'Average Mood Score';
      comparisonSheet.getCell('B6').value = avgMood.toFixed(1);
      comparisonSheet.getCell('C6').value = '3.5';
      comparisonSheet.getCell('D6').value = '4.0';
      
      // Chart objects are not supported by ExcelJS, so we leave the comparison data ready for Excel charting.
      comparisonSheet.getCell('F3').value = 'Use this data to create a comparison chart in Excel.';
      comparisonSheet.getCell('F3').font = { italic: true };
      comparisonSheet.mergeCells('F3:K3');

      // Ensure we have data for the chart
      const taskStatuses = Object.keys(taskStatusCount);
      if (taskStatuses.length > 0) {
        const taskSheet = workbook.addWorksheet('Task Status Data');
        taskSheet.getCell('A1').value = 'Task Status Distribution';
        taskSheet.getCell('A1').font = { size: 14, bold: true };
        
        taskSheet.getCell('A3').value = 'Status';
        taskSheet.getCell('B3').value = 'Count';
        taskSheet.getCell('A3').font = { bold: true };
        taskSheet.getCell('B3').font = { bold: true };
        
        let taskDataRow = 4;
        Object.entries(taskStatusCount).forEach(([status, count]) => {
          taskSheet.getCell(`A${taskDataRow}`).value = status;
          taskSheet.getCell(`B${taskDataRow}`).value = count as number;
          taskDataRow++;
        });

        const taskChartSheet = workbook.addWorksheet('Task Status Chart');
        taskChartSheet.getCell('A1').value = 'Task Status Distribution';
        taskChartSheet.getCell('A1').font = { size: 16, bold: true };
        taskChartSheet.getCell('A3').value = 'Create a pie chart in Excel using the Task Status Data sheet.';
        taskChartSheet.getCell('A3').alignment = { wrapText: true };
        taskChartSheet.mergeCells('A3:F5');
      }

      // Mood Score Distribution
      const moodCount = moods.reduce((acc: any, mood: any) => {
        acc[mood.score] = (acc[mood.score] || 0) + 1;
        return acc;
      }, {});
      
      // Ensure we have mood data for the chart
      const moodScores = Object.keys(moodCount);
      if (moodScores.length > 0) {
        const moodSheet = workbook.addWorksheet('Mood Distribution Data');
        moodSheet.getCell('A1').value = 'Mood Score Distribution';
        moodSheet.getCell('A1').font = { size: 14, bold: true };
        
        moodSheet.getCell('A3').value = 'Score';
        moodSheet.getCell('B3').value = 'Count';
        moodSheet.getCell('A3').font = { bold: true };
        moodSheet.getCell('B3').font = { bold: true };
        
        let moodDataRow = 4;
        Object.entries(moodCount).forEach(([score, count]) => {
          moodSheet.getCell(`A${moodDataRow}`).value = parseInt(score);
          moodSheet.getCell(`B${moodDataRow}`).value = count as number;
          moodDataRow++;
        });

        const moodChartSheet = workbook.addWorksheet('Mood Distribution Chart');
        moodChartSheet.getCell('A1').value = 'Mood Score Distribution';
        moodChartSheet.getCell('A1').font = { size: 16, bold: true };
        moodChartSheet.getCell('A3').value = 'Create a pie chart in Excel using the Mood Distribution data sheet.';
        moodChartSheet.getCell('A3').alignment = { wrapText: true };
        moodChartSheet.mergeCells('A3:F5');
      }

      // Attendance Summary with Pie Chart
      const totalDays = attendance.length;
      const absentDays = totalDays - presentDays;
      
      if (totalDays > 0) {
        const attendanceSheet = workbook.addWorksheet('Attendance Summary Data');
        attendanceSheet.getCell('A1').value = 'Attendance Summary';
        attendanceSheet.getCell('A1').font = { size: 14, bold: true };
        
        attendanceSheet.getCell('A3').value = 'Category';
        attendanceSheet.getCell('B3').value = 'Count';
        attendanceSheet.getCell('A3').font = { bold: true };
        attendanceSheet.getCell('B3').font = { bold: true };
        
        attendanceSheet.getCell('A4').value = 'Present Days';
        attendanceSheet.getCell('B4').value = presentDays;
        attendanceSheet.getCell('A5').value = 'Absent Days';
        attendanceSheet.getCell('B5').value = absentDays;

        // Add Pie Chart for Attendance
        const attendanceChartSheet = workbook.addWorksheet('Attendance Chart');
        attendanceChartSheet.getCell('A1').value = 'Attendance Overview';
        attendanceChartSheet.getCell('A1').font = { size: 16, bold: true };
        
        attendanceChartSheet.getCell('A3').value = 'Create a pie chart in Excel using the Attendance Summary Data sheet.';
        attendanceChartSheet.getCell('A3').alignment = { wrapText: true };
        attendanceChartSheet.mergeCells('A3:F5');
      }

      const buffer = await workbook.xlsx.writeBuffer();
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="employee_appraisal_report.xlsx"');
      res.send(buffer);
    } catch (err) {
      console.error("Excel Analysis error:", err);
      let errorMessage = "Error analyzing the Excel file. Please ensure it's a valid employee data export.";
      
      if (err.status === 503 || err.message?.includes('503') || err.message?.includes('high demand')) {
        errorMessage = "AI service is currently experiencing high demand. Please try again in a few minutes.";
      } else if (err.status === 429 || err.message?.includes('429')) {
        errorMessage = "AI service rate limit exceeded. Please try again later.";
      }
      
      res.status(500).json({ success: false, message: errorMessage });
    }
  });

  // Export all employees data in a single Excel file
  app.get("/api/manager/export-all-employees", (req, res) => {
    try {
      const employees = db.prepare("SELECT id, name, email FROM users WHERE role = 'employee' ORDER BY name").all();
      
      const workbook = XLSX.utils.book_new();
      
      // Create a Summary sheet with all employees
      const summaryData = employees.map((emp: any) => ({
        Name: emp.name,
        Email: emp.email,
        EmployeeID: emp.id,
      }));
      
      const summarySheet = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");
      
      // Create individual sheets for each employee
      employees.forEach((emp: any) => {
        const attendance = db.prepare("SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC LIMIT 50").all(emp.id);
        const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ? ORDER BY id DESC LIMIT 50").all(emp.id);
        const moods = db.prepare("SELECT * FROM moods WHERE userId = ? ORDER BY date DESC LIMIT 50").all(emp.id);
        const leaves = db.prepare("SELECT * FROM leaves WHERE userId = ? ORDER BY startDate DESC").all(emp.id);
        
        const attendanceSheet = XLSX.utils.json_to_sheet(attendance);
        const tasksSheet = XLSX.utils.json_to_sheet(tasks);
        const moodsSheet = XLSX.utils.json_to_sheet(moods);
        const leavesSheet = XLSX.utils.json_to_sheet(leaves);
        
        // Sanitize sheet name (max 31 chars, no special chars)
        const safeName = emp.email.substring(0, 20).replace(/[@.]/g, '_');
        
        XLSX.utils.book_append_sheet(workbook, attendanceSheet, `${safeName}_Att`);
        XLSX.utils.book_append_sheet(workbook, tasksSheet, `${safeName}_Tasks`);
        XLSX.utils.book_append_sheet(workbook, moodsSheet, `${safeName}_Moods`);
        XLSX.utils.book_append_sheet(workbook, leavesSheet, `${safeName}_Leaves`);
      });
      
      const buffer = XLSX.write(workbook, { type: 'buffer' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="all_employees_data.xlsx"');
      res.send(buffer);
    } catch (err) {
      console.error("Export error:", err);
      res.status(500).json({ success: false, message: "Failed to export employee data" });
    }
  });

  // Get list of all employees for search
  app.get("/api/manager/employees-list", (req, res) => {
    try {
      const employees = db.prepare("SELECT id, name, email FROM users WHERE role = 'employee' ORDER BY name").all();
      res.json(employees);
    } catch (err) {
      console.error("Error fetching employees list:", err);
      res.status(500).json({ success: false, message: "Failed to fetch employees" });
    }
  });

  // Get specific employee's data for analysis
  app.get("/api/manager/employee-analysis-data/:id", (req, res) => {
    try {
      const { id } = req.params;
      const employee = db.prepare("SELECT id, name, email FROM users WHERE id = ? AND role = 'employee'").get(id);
      
      if (!employee) {
        return res.status(404).json({ success: false, message: "Employee not found" });
      }

      const attendance = db.prepare("SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC LIMIT 50").all(id);
      const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ? ORDER BY id DESC LIMIT 50").all(id);
      const moods = db.prepare("SELECT * FROM moods WHERE userId = ? ORDER BY date DESC LIMIT 50").all(id);
      const leaves = db.prepare("SELECT * FROM leaves WHERE userId = ? ORDER BY startDate DESC").all(id);

      res.json({
        Summary: [{ Name: employee.name, Email: employee.email }],
        Attendance: attendance,
        Tasks: tasks,
        Moods: moods,
        Leaves: leaves
      });
    } catch (err) {
      console.error("Error fetching employee data:", err);
      res.status(500).json({ success: false, message: "Failed to fetch employee data" });
    }
  });

  app.get("/api/manager/employee-appraisal/:id", async (req, res) => {
    try {
      const employeeId = req.params.id;
      const employee = db.prepare("SELECT id, name, email FROM users WHERE id = ? AND role = 'employee'").get(employeeId);
      if (!employee) {
        return res.status(404).json({ success: false, message: "Employee not found" });
      }

      const attendance = db.prepare("SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC LIMIT 50").all(employeeId);
      const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ? ORDER BY id DESC LIMIT 50").all(employeeId);
      const moods = db.prepare("SELECT * FROM moods WHERE userId = ? ORDER BY date DESC LIMIT 50").all(employeeId);
      const leaves = db.prepare("SELECT * FROM leaves WHERE userId = ? ORDER BY startDate DESC").all(employeeId);

      const excelData = {
        Summary: [{ Name: employee.name, Email: employee.email }],
        Attendance: attendance,
        Tasks: tasks,
        Moods: moods,
        Leaves: leaves
      };

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ success: false, message: "Gemini API key is not configured on the server." });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        As an HR Consultant, analyze ${employee.name}'s performance data from WellNex and provide a comprehensive appraisal report.

        Employee Info:
        ${JSON.stringify(excelData.Summary || [], null, 2)}

        Attendance Records (last 10):
        ${JSON.stringify((excelData.Attendance || []).slice(0, 10), null, 2)}

        Task Records (last 10):
        ${JSON.stringify((excelData.Tasks || []).slice(0, 10), null, 2)}

        Mood Records (last 10):
        ${JSON.stringify((excelData.Moods || []).slice(0, 10), null, 2)}

        Leave Records:
        ${JSON.stringify(excelData.Leaves || [], null, 2)}

        Please provide:
        1. Overall performance rating (1-5 scale)
        2. Key strengths identified
        3. Areas for improvement
        4. Attendance and punctuality assessment
        5. Task completion and quality assessment
        6. Work-life balance indicators
        7. Specific recommendations for future development
        8. Promotion/readiness assessment

        Format as a professional appraisal report with clear sections.
      `;

      const response = await retryWithBackoff(() => ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      }));

      const analysisText = response.text || "Unable to generate analysis at this time.";

      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t: any) => t.status === 'completed').length;
      const completionRate = totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(1) : '0';
      const totalAttendance = attendance.length;
      const presentDays = attendance.filter((a: any) => a.checkIn && a.checkOut).length;
      const attendanceRate = totalAttendance > 0 ? ((presentDays / totalAttendance) * 100).toFixed(1) : '0';
      const avgMood = moods.length > 0 ? (moods.reduce((sum: number, m: any) => sum + m.score, 0) / moods.length).toFixed(1) : 'N/A';

      const taskStatusCount = tasks.reduce((acc: any, task: any) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, {});
      const attendanceBreakdown = [
        { label: 'Present', value: presentDays },
        { label: 'Absent', value: totalAttendance - presentDays }
      ];

      const taskChart = new QuickChart();
      taskChart.setConfig({
        type: 'pie',
        data: {
          labels: Object.keys(taskStatusCount),
          datasets: [{
            data: Object.values(taskStatusCount),
            backgroundColor: ['#4CAF50', '#2196F3', '#FFC107', '#F44336', '#9C27B0']
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom' },
            title: { display: true, text: 'Task Status Distribution' }
          }
        }
      });
      taskChart.setWidth(600).setHeight(400).setBackgroundColor('white');
      const taskChartDataUrl = await taskChart.toDataUrl();
      const taskChartBuffer = Buffer.from(taskChartDataUrl.split(',')[1], 'base64');

      const attendanceChart = new QuickChart();
      attendanceChart.setConfig({
        type: 'pie',
        data: {
          labels: attendanceBreakdown.map(item => item.label),
          datasets: [{
            data: attendanceBreakdown.map(item => item.value),
            backgroundColor: ['#4CAF50', '#F44336']
          }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom' },
            title: { display: true, text: 'Attendance Summary' }
          }
        }
      });
      attendanceChart.setWidth(600).setHeight(400).setBackgroundColor('white');
      const attendanceChartDataUrl = await attendanceChart.toDataUrl();
      const attendanceChartBuffer = Buffer.from(attendanceChartDataUrl.split(',')[1], 'base64');

      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const pdfChunks: Buffer[] = [];
      doc.on('data', chunk => pdfChunks.push(chunk));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(pdfChunks);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${employee.name.replace(/\s+/g, '_')}_appraisal_report.pdf"`);
        res.send(pdfBuffer);
      });

      doc.fontSize(22).font('Helvetica-Bold').text('Employee Appraisal Report', { align: 'center' });
      doc.moveDown(1);
      doc.fontSize(12).font('Helvetica').text(`Generated for: ${employee.name}`, { continued: false });
      doc.text(`Email: ${employee.email}`);
      doc.text(`Report generated: ${new Date().toLocaleDateString()}`);
      doc.moveDown();

      doc.fontSize(16).font('Helvetica-Bold').text('Key Metrics');
      doc.moveDown(0.5);
      doc.fontSize(12).font('Helvetica');
      doc.text(`Total Tasks: ${totalTasks}`);
      doc.text(`Completed Tasks: ${completedTasks}`);
      doc.text(`Completion Rate: ${completionRate}%`);
      doc.text(`Total Attendance Records: ${totalAttendance}`);
      doc.text(`Present Days: ${presentDays}`);
      doc.text(`Attendance Rate: ${attendanceRate}%`);
      doc.text(`Average Mood: ${avgMood}/5`);
      doc.moveDown();

      if (Object.keys(taskStatusCount).length) {
        doc.fontSize(16).font('Helvetica-Bold').text('Task Status Distribution');
        doc.moveDown(0.5);
        doc.image(taskChartBuffer, { fit: [450, 300], align: 'center' });
        doc.moveDown();
      }

      if (attendanceBreakdown.some(item => item.value > 0)) {
        doc.fontSize(16).font('Helvetica-Bold').text('Attendance Summary');
        doc.moveDown(0.5);
        doc.image(attendanceChartBuffer, { fit: [450, 300], align: 'center' });
        doc.moveDown();
      }

      doc.addPage();
      doc.fontSize(16).font('Helvetica-Bold').text('AI Analysis Summary');
      doc.moveDown(0.5);
      doc.fontSize(12).font('Helvetica');
      const paragraphs = analysisText.split('\n\n');
      paragraphs.forEach(para => {
        if (para.trim()) {
          doc.text(para.trim(), { paragraphGap: 8, lineGap: 4 });
          doc.moveDown(0.5);
        }
      });

      doc.end();
    } catch (err) {
      console.error("Employee appraisal error:", err);
      let errorMessage = "Error generating employee appraisal report.";
      if (err.status === 503 || err.message?.includes('503') || err.message?.includes('high demand')) {
        errorMessage = "AI service is currently experiencing high demand. Please try again in a few minutes.";
      } else if (err.status === 429 || err.message?.includes('429')) {
        errorMessage = "AI service rate limit exceeded. Please try again later.";
      }
      res.status(500).json({ success: false, message: errorMessage });
    }
  });

  // Analyze all employees and generate appraisal reports
  app.get("/api/manager/analyze-all-employees", async (req, res) => {
    try {
      const employees = db.prepare("SELECT id, name, email FROM users WHERE role = 'employee' ORDER BY name").all();
      const apiKey = process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        return res.status(500).json({ success: false, message: "Gemini API key is not configured on the server." });
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });

      const workbook = new ExcelJS.Workbook();

      for (const emp of employees) {
        const attendance = db.prepare("SELECT * FROM attendance WHERE userId = ? ORDER BY date DESC LIMIT 50").all(emp.id);
        const tasks = db.prepare("SELECT * FROM tasks WHERE userId = ? ORDER BY id DESC LIMIT 50").all(emp.id);
        const moods = db.prepare("SELECT * FROM moods WHERE userId = ? ORDER BY date DESC LIMIT 50").all(emp.id);
        const leaves = db.prepare("SELECT * FROM leaves WHERE userId = ? ORDER BY startDate DESC").all(emp.id);

        const excelData = {
          Summary: [{ Name: emp.name, Email: emp.email }],
          Attendance: attendance,
          Tasks: tasks,
          Moods: moods,
          Leaves: leaves
        };

        const prompt = `
          As an HR Consultant, analyze this employee's performance data from WellNex and provide a comprehensive appraisal report.
          
          Data Summary:
          ${JSON.stringify(excelData.Summary || [], null, 2)}
          
          Attendance Records (last 10):
          ${JSON.stringify((excelData.Attendance || []).slice(0, 10), null, 2)}
          
          Task Records (last 10):
          ${JSON.stringify((excelData.Tasks || []).slice(0, 10), null, 2)}
          
          Mood Records (last 10):
          ${JSON.stringify((excelData.Moods || []).slice(0, 10), null, 2)}
          
          Leave Records:
          ${JSON.stringify(excelData.Leaves || [], null, 2)}
          
          Please provide:
          1. Overall performance rating (1-5 scale)
          2. Key strengths identified
          3. Areas for improvement
          4. Attendance and punctuality assessment
          5. Task completion and quality assessment
          6. Work-life balance indicators
          7. Specific recommendations for future development
          8. Promotion/readiness assessment
          
          Format as a professional appraisal report with clear sections.
        `;
        
        const response = await retryWithBackoff(() => ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
        }));
        
        const analysisText = response.text || "Unable to generate analysis at this time.";

        // Add sheet for this employee
        const safeName = emp.email.substring(0, 20).replace(/[@.]/g, '_');
        const reportSheet = workbook.addWorksheet(`${safeName}_Report`);
        reportSheet.getCell('A1').value = `Performance Appraisal Report - ${emp.name}`;
        reportSheet.getCell('A1').font = { size: 18, bold: true, color: { argb: 'FF000080' } };
        reportSheet.getCell('A1').alignment = { horizontal: 'center' };
        reportSheet.mergeCells('A1:D1');
        
        reportSheet.getCell('A3').value = 'Generated by WellNex AI Analysis';
        reportSheet.getCell('A3').font = { size: 12, italic: true };
        reportSheet.getCell('A3').alignment = { horizontal: 'center' };
        reportSheet.mergeCells('A3:D3');
        
        reportSheet.getCell('A5').value = 'Analysis Report:';
        reportSheet.getCell('A5').font = { size: 14, bold: true };
        
        const paragraphs = analysisText.split('\n\n');
        let row = 7;
        paragraphs.forEach((para) => {
          if (para.trim()) {
            reportSheet.getCell(`A${row}`).value = para.trim();
            reportSheet.getCell(`A${row}`).alignment = { wrapText: true };
            reportSheet.mergeCells(`A${row}:D${row}`);
            row += 2;
          }
        });
        reportSheet.getColumn('A').width = 80;
      }

      const buffer = await workbook.xlsx.writeBuffer();
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="all_employees_appraisal_reports.xlsx"');
      res.send(buffer);
    } catch (err) {
      console.error("Error analyzing all employees:", err);
      res.status(500).json({ success: false, message: "Failed to generate reports" });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { port: 24679 } },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
