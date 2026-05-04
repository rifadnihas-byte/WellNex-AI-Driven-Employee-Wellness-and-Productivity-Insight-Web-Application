export interface User {
  id: number;
  email: string;
  name: string;
  role: 'employee' | 'manager';
}

export interface AttendanceRecord {
  id: number;
  userId: number;
  date: string;
  checkIn: string;
  checkOut: string | null;
}

export interface MoodRecord {
  id: number;
  userId: number;
  date: string;
  score: number;
  note: string;
}

export interface Task {
  id: number;
  userId: number;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'pending-approval' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  dueTime?: string;
  submissionNote?: string;
  rejectionReason?: string;
  employeeName?: string;
}
