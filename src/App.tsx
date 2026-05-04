import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CheckCircle2, 
  Clock, 
  Smile, 
  Plus, 
  LogOut, 
  AlertCircle,
  TrendingUp,
  Calendar,
  CheckSquare,
  Plane,
  FileText,
  ShieldCheck,
  Briefcase,
  ChevronRight,
  Bell,
  Search,
  Menu,
  X,
  Heart,
  Coffee,
  Sun,
  Play,
  Pause
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { cn } from './lib/utils';
import { User, AttendanceRecord, MoodRecord, Task } from './types';
import { Home } from './Home';

const USER_STORAGE_KEY = 'wellnex_user';

const loadStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error('Failed to load stored user:', err);
    return null;
  }
};

const persistUser = (user: User | null) => {
  if (typeof window === 'undefined') return;
  if (user) {
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    sessionStorage.removeItem(USER_STORAGE_KEY);
  }
};

// --- Types ---
interface LeaveRequest {
  id: number;
  userId: number;
  type: 'holiday' | 'sickness' | 'other';
  duration: 'full' | 'half' | 'hourly';
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  employeeName?: string;
}

interface Shift {
  id: number;
  userId: number;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
}

interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
  isRead: number;
  createdAt: string;
}

interface Document {
  id: number;
  title: string;
  category: string;
  url: string;
  dateAdded: string;
}

// --- Components ---

const Card = ({ children, className, delay = 0, ...props }: { children: React.ReactNode; className?: string; delay?: number; [key: string]: any }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className={cn("bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-black/[0.02] p-6", className)}
    {...props}
  >
    {children}
  </motion.div>
);

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className,
  disabled,
  type = 'button'
}: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'bright-blue' | 'bright-pink' | 'bright-green' | 'bright-orange' | 'bright-purple';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}) => {
  const variants = {
    primary: 'bg-black text-white hover:bg-black/90',
    secondary: 'bg-white border border-black/10 text-black hover:bg-black/5',
    danger: 'bg-red-500 text-white hover:bg-red-600',
    ghost: 'hover:bg-black/5 text-black/60 hover:text-black',
    'bright-blue': 'bg-bright-blue text-white hover:opacity-90 shadow-lg shadow-bright-blue/20',
    'bright-pink': 'bg-bright-pink text-white hover:opacity-90 shadow-lg shadow-bright-pink/20',
    'bright-green': 'bg-bright-green text-white hover:opacity-90 shadow-lg shadow-bright-green/20'
  };
  return (
    <motion.button 
      whileTap={{ scale: 0.95 }}
      type={type}
      onClick={onClick} 
      disabled={disabled}
      className={cn(
        "px-5 py-2.5 rounded-2xl font-semibold transition-all disabled:opacity-50", 
        variants[variant], 
        className
      )}
    >
      {children}
    </motion.button>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(loadStoredUser());
  const [view, setView] = useState<'home' | 'login' | 'register' | 'dashboard'>(() => loadStoredUser() ? 'dashboard' : 'home');
  const [loading, setLoading] = useState(false);

  // Auth State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'employee' | 'manager'>('employee');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        persistUser(data.user);
        setView('dashboard');
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role })
      });
      const data = await res.json();
      if (data.success) {
        alert("Registration successful! Please login.");
        setView('login');
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    persistUser(null);
    setView('home');
  };

  if (view === 'home') {
    return <Home onLoginClick={() => setView('login')} onSignupClick={() => setView('register')} />;
  }

  if (view === 'login' || view === 'register') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bright-blue/10 via-white to-bright-pink/10 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <Card className="p-8 shadow-2xl border-none relative">
            <button
              onClick={() => setView('home')}
              className="absolute top-6 left-6 text-black/40 hover:text-black transition-colors"
            >
              <X size={20} />
            </button>
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-tr from-bright-blue to-bright-purple rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-bright-blue/20">
                <LayoutDashboard className="text-white w-8 h-8" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-bright-blue to-bright-pink bg-clip-text text-transparent">WellNex</h1>
              <p className="text-black/40 text-sm font-medium">Your Modern HR & Wellness Companion</p>
            </div>

            <form onSubmit={view === 'login' ? handleLogin : handleRegister} className="space-y-5">
              {view === 'register' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-black/70 ml-1">Full Name</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20 focus:bg-white transition-all"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-black/70 ml-1">Role</label>
                    <select 
                      className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20 focus:bg-white transition-all"
                      value={role}
                      onChange={(e) => setRole(e.target.value as 'employee' | 'manager')}
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                </>
              )}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-black/70 ml-1">Email Address</label>
                <input 
                  type="email" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20 focus:bg-white transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-semibold text-black/70 ml-1">Password</label>
                  {view === 'login' && (
                    <button 
                      type="button"
                      onClick={() => {
                        const newPass = prompt("Enter new password for " + email);
                        if (newPass) {
                          fetch('/api/auth/reset-password', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email, newPassword: newPass })
                          }).then(res => res.json()).then(data => {
                            if (data.success) alert("Password reset successfully!");
                            else alert(data.message);
                          });
                        }
                      }}
                      className="text-[10px] font-bold text-bright-blue hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <input 
                  type="password" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20 focus:bg-white transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <Button type="submit" variant="bright-blue" className="w-full py-4 text-lg" disabled={loading}>
                {loading ? "Processing..." : view === 'login' ? "Sign In" : "Create Account"}
              </Button>
            </form>

            <div className="mt-8 text-center space-y-3">
              <button 
                onClick={() => setView(view === 'login' ? 'register' : 'login')}
                className="text-sm text-black/60 hover:text-bright-blue font-semibold block w-full transition-colors"
              >
                {view === 'login' ? "New here? Create an account" : "Already have an account? Sign in"}
              </button>
              {view === 'login' && (
                <button 
                  onClick={async () => {
                    setLoading(true);
                    try {
                      const res = await fetch('/api/auth/demo', { method: 'POST' });
                      const data = await res.json();
                      if (data.success) {
                        setUser(data.user);
                        persistUser(data.user);
                        setView('dashboard');
                      }
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="text-xs font-bold text-black/30 hover:text-bright-pink transition-colors"
                >
                  Try Demo Experience
                </button>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (!user) return null;

  return user.role === 'manager' ? (
    <ManagerDashboard user={user} onLogout={handleLogout} />
  ) : (
    <EmployeeDashboard user={user} onLogout={handleLogout} />
  );
}

// --- Employee Dashboard ---

function EmployeeDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [moods, setMoods] = useState<MoodRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [checkedIn, setCheckedIn] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submittingTaskId, setSubmittingTaskId] = useState<number | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');
  const [activities, setActivities] = useState<any[]>([]);
  const [isPaused, setIsOnPause] = useState(false);
  const [breakCountdown, setBreakCountdown] = useState<number | null>(null);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [breakType, setBreakType] = useState<'rest' | 'lunch' | null>(null);
  const [leaveType, setLeaveType] = useState<'holiday' | 'sickness' | 'other'>('holiday');
  const [leaveDuration, setLeaveDuration] = useState<'full' | 'half' | 'hourly'>('full');
  const [leaveStartDate, setLeaveStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [leaveEndDate, setLeaveEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [leaveStartTime, setLeaveStartTime] = useState('09:00');
  const [leaveEndTime, setLeaveEndTime] = useState('17:00');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveBalance, setLeaveBalance] = useState(22);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'leaves' | 'shifts'>('overview');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 10000); // Update every 10s
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (breakCountdown !== null && breakCountdown > 0) {
      const timer = setTimeout(() => {
        setBreakCountdown(breakCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (breakCountdown === 0) {
      // Break finished, but don't auto-resume
      setBreakCountdown(null);
    }
  }, [breakCountdown]);

  const calculateEffectiveWorkTime = () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const checkInRecord = attendance.find(r => r.date === today && r.checkIn);
    if (!checkInRecord) return 0;

    const [inH, inM] = checkInRecord.checkIn.split(':').map(Number);
    const checkInDate = new Date();
    checkInDate.setHours(inH, inM, 0, 0);

    let totalElapsedMinutes = Math.floor((currentTime.getTime() - checkInDate.getTime()) / 60000);
    if (totalElapsedMinutes < 0) totalElapsedMinutes = 0;

    // Subtract approved hourly permissions for today
    let permissionMinutes = 0;
    leaves.forEach(leave => {
      if (leave.status === 'approved' && leave.duration === 'hourly' && leave.startDate === today) {
        const [startH, startM] = leave.startTime!.split(':').map(Number);
        const [endH, endM] = leave.endTime!.split(':').map(Number);
        const start = new Date();
        start.setHours(startH, startM, 0, 0);
        const end = new Date();
        end.setHours(endH, endM, 0, 0);

        // Calculate how much of this permission has passed or is ongoing
        if (currentTime > start) {
          const effectiveEnd = currentTime > end ? end : currentTime;
          permissionMinutes += Math.floor((effectiveEnd.getTime() - start.getTime()) / 60000);
        }
      }
    });

    return Math.max(0, Math.min(480, totalElapsedMinutes - permissionMinutes));
  };

  const calculateLeaveBalance = (leaveData: LeaveRequest[]) => {
    if (!Array.isArray(leaveData)) return 22;
    const totalUsedDays = leaveData.reduce((sum, leave) => {
      if (leave.status !== 'approved') return sum;
      if (leave.duration === 'full') return sum + 1;
      if (leave.duration === 'half') return sum + 0.5;
      if (leave.duration === 'hourly' && leave.startTime && leave.endTime) {
        const [startH, startM] = leave.startTime.split(':').map(Number);
        const [endH, endM] = leave.endTime.split(':').map(Number);
        const hours = Math.max(0, (endH + endM / 60) - (startH + startM / 60));
        return sum + hours / 8;
      }
      return sum;
    }, 0);

    return Math.max(0, 22 - totalUsedDays);
  };

  const effectiveWorkMinutes = calculateEffectiveWorkTime();
  const workProgress = Math.min(100, (effectiveWorkMinutes / 480) * 100);
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const canClockOut = true;

  const fetchData = async () => {
    try {
      const endpoints = [
        `/api/attendance/${user.id}`,
        `/api/tasks/${user.id}`,
        `/api/moods/${user.id}`,
        `/api/leaves/${user.id}`,
        `/api/shifts/${user.id}`,
        `/api/notifications/${user.id}`,
        `/api/manager/activity`
      ];
      
      const responses = await Promise.all(endpoints.map(url => fetch(url)));
      
      for (const res of responses) {
        if (!res.ok) {
          const text = await res.text();
          console.error(`API Error: ${res.url} returned ${res.status}`, text.substring(0, 100));
          return;
        }
      }

      const [attData, taskData, moodData, leaveData, shiftData, notifData, activityData] = await Promise.all(responses.map(res => res.json()));
      
      setAttendance(attData);
      setTasks(taskData);
      setMoods(moodData);
      setLeaves(leaveData);
      setLeaveBalance(calculateLeaveBalance(leaveData));
      setShifts(shiftData);
      setNotifications(notifData);
      setActivities(activityData.filter((a: any) => a.userId === user.id));

      const today = format(new Date(), 'yyyy-MM-dd');
      const todayRecord = attData.find((r: any) => r.date === today && !r.checkOut);
      setCheckedIn(!!todayRecord);
      setIsOnPause(!!todayRecord?.isPaused);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckInOut = async () => {
    const now = new Date();
    const date = format(now, 'yyyy-MM-dd');
    const time = format(now, 'HH:mm');

    try {
      if (checkedIn && isPaused) {
        alert("Please resume work before clocking out.");
        return;
      }

      const endpoint = checkedIn ? '/api/attendance/checkout' : '/api/attendance/checkin';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, date, time })
      });
      if (res.ok) await fetchData();
    } catch (err) {
      alert("Failed to update attendance.");
    }
  };

  const handlePauseResume = async () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    try {
      const res = await fetch('/api/attendance/pause', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, date: today, isPaused: !isPaused })
      });
      if (res.ok) {
        setIsOnPause(!isPaused);
        fetchData();
      }
    } catch (err) {
      alert("Failed to toggle pause state.");
    }
  };

  const startBreak = (type: 'rest' | 'lunch') => {
    if (!checkedIn || isPaused || isOnBreak) return;
    const duration = type === 'rest' ? 30 * 60 : 60 * 60; // seconds
    setIsOnBreak(true);
    setBreakType(type);
    setBreakCountdown(duration);
    setIsOnPause(true);
  };

  const resumeFromBreak = () => {
    setIsOnBreak(false);
    setBreakType(null);
    setBreakCountdown(null);
    setIsOnPause(false);
  };

  const submitMood = async (score: number) => {
    const note = prompt("How are you feeling today?");
    try {
      const res = await fetch('/api/moods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.id, 
          date: format(new Date(), 'yyyy-MM-dd'), 
          score, 
          note: note || '' 
        })
      });
      if (res.ok) await fetchData();
    } catch (err) {
      alert("Failed to submit mood.");
    }
  };

  const handleRequestLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.id, 
          type: leaveType, 
          duration: leaveDuration,
          startDate: leaveStartDate, 
          endDate: leaveDuration === 'hourly' ? leaveStartDate : leaveEndDate, 
          startTime: leaveDuration === 'hourly' ? leaveStartTime : null,
          endTime: leaveDuration === 'hourly' ? leaveEndTime : null,
          reason: leaveReason 
        })
      });
      if (res.ok) {
        setShowLeaveModal(false);
        setLeaveReason('');
        fetchData();
      }
    } catch (err) {
      alert("Failed to request leave.");
    }
  };

  const updateTaskStatus = async (taskId: number, currentStatus: string) => {
    const nextStatus = currentStatus === 'todo' ? 'in-progress' : 'in-progress';
    if (currentStatus === 'in-progress') {
      setSubmittingTaskId(taskId);
      setShowSubmitModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) await fetchData();
    } catch (err) {
      console.error('Error updating task:', err);
    }
  };

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingTaskId) return;
    try {
      const res = await fetch(`/api/tasks/${submittingTaskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'pending-approval', submissionNote })
      });
      if (res.ok) {
        setShowSubmitModal(false);
        setSubmissionNote('');
        await fetchData();
      }
    } catch (err) {
      console.error('Error submitting work:', err);
    }
  };

  const markAllAsRead = async () => {
    await fetch('/api/notifications/read-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id })
    });
    fetchData();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#F4F7FE] flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-black/5 p-8 flex flex-col sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-bright-blue rounded-2xl flex items-center justify-center shadow-lg shadow-bright-blue/20">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">WellNex</h1>
        </div>

        <nav className="space-y-2 flex-1">
          {[
            { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
            { id: 'leaves', label: 'Absence', icon: Plane },
            { id: 'shifts', label: 'Rotas', icon: Clock },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition-all",
                activeTab === item.id ? "bg-bright-blue text-white shadow-lg shadow-bright-blue/20" : "text-black/40 hover:bg-black/5 hover:text-black"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-black/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-bright-pink/10 rounded-full flex items-center justify-center">
              <Smile className="text-bright-pink w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold">{user.name}</p>
              <p className="text-xs text-black/40">Employee</p>
              <div className="flex gap-1 mt-1">
                {tasks.filter(t => t.status === 'completed').length >= 5 && (
                  <span className="px-1.5 py-0.5 bg-bright-green/10 text-bright-green text-[8px] font-bold rounded-full border border-bright-green/20">Task Master</span>
                )}
                {moods.length > 0 && (moods.reduce((acc, m) => acc + m.score, 0) / moods.length) >= 4 && (
                  <span className="px-1.5 py-0.5 bg-bright-orange/10 text-bright-orange text-[8px] font-bold rounded-full border border-bright-orange/20">Positive Vibes</span>
                )}
              </div>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-1">
              {activeTab === 'overview' && `Good ${new Date().getHours() < 12 ? 'Morning' : 'Afternoon'}, ${user.name.split(' ')[0]}!`}
              {activeTab === 'tasks' && 'My Tasks'}
              {activeTab === 'leaves' && 'Absence Management'}
              {activeTab === 'shifts' && 'My Rotas'}
            </h2>
            <p className="text-black/40 font-medium">
              {format(new Date(), 'EEEE, MMMM do yyyy')}
            </p>
          </div>
          <div className="flex items-center gap-4 relative">
            <button 
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications && unreadCount > 0) markAllAsRead();
              }}
              className="p-3 bg-white rounded-2xl border border-black/5 text-black/40 hover:text-black transition-all relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-3 h-3 bg-bright-pink border-2 border-white rounded-full" />
              )}
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-16 right-0 w-80 bg-white rounded-3xl shadow-2xl border border-black/5 z-50 overflow-hidden"
                >
                  <div className="p-6 border-b border-black/5 flex items-center justify-between">
                    <h4 className="font-bold">Notifications</h4>
                    <span className="text-[10px] font-bold bg-bright-blue/10 text-bright-blue px-2 py-1 rounded-full">{unreadCount} New</span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map(n => (
                        <div key={n.id} className={cn("p-4 border-b border-black/5 last:border-none hover:bg-black/[0.01] transition-all", !n.isRead && "bg-bright-blue/[0.02]")}>
                          <p className="text-sm font-bold mb-1">{n.title}</p>
                          <p className="text-xs text-black/60 mb-2">{n.message}</p>
                          <p className="text-[10px] text-black/30 font-medium">{format(new Date(n.createdAt), 'MMM d, h:mm a')}</p>
                        </div>
                      ))
                    ) : (
                      <div className="p-12 text-center">
                        <p className="text-sm text-black/20 italic">No notifications yet</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button className="p-3 bg-white rounded-2xl border border-black/5 text-black/40 hover:text-black transition-all">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Quick Actions Bento */}
              <Card className="lg:col-span-2 bg-gradient-to-br from-bright-blue to-bright-purple p-8 text-white border-none relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-2">Ready for your shift?</h3>
                  <p className="text-white/70 mb-8 max-w-md">Track your time and let us know how you're feeling to maintain a healthy work-life balance.</p>
                  <div className="flex flex-wrap gap-4">
                    <Button 
                      variant="secondary" 
                      className={cn(
                        "bg-white text-bright-blue border-none px-8 py-4 text-lg transition-all",
                        checkedIn && !canClockOut && "opacity-50 cursor-not-allowed"
                      )}
                      onClick={handleCheckInOut}
                    >
                      {checkedIn ? 'Clock Out' : 'Clock In Now'}
                    </Button>

                    {checkedIn && !isOnBreak && !isPaused && (
                      <div className="flex items-center gap-2">
                        <select
                          className="px-4 py-2 bg-white/10 text-white border border-white/20 rounded-2xl text-sm"
                          onChange={(e) => {
                            if (e.target.value) {
                              startBreak(e.target.value as 'rest' | 'lunch');
                              e.target.value = '';
                            }
                          }}
                          defaultValue=""
                        >
                          <option value="" disabled>Take a break...</option>
                          <option value="rest">Rest Break (30 mins)</option>
                          <option value="lunch">Lunch Break (1 hour)</option>
                        </select>
                      </div>
                    )}

                    {isOnBreak && breakCountdown !== null && breakCountdown > 0 && (
                      <div className="flex items-center gap-4">
                        <div className="px-4 py-2 bg-bright-orange/20 border border-bright-orange/30 rounded-2xl text-white">
                          <div className="flex items-center gap-2">
                            <Pause className="w-4 h-4" />
                            <span className="text-sm font-medium">
                              {breakType === 'rest' ? 'Rest Break' : 'Lunch Break'} - {Math.floor(breakCountdown / 60)}:{(breakCountdown % 60).toString().padStart(2, '0')} remaining
                            </span>
                          </div>
                        </div>
                        <Button 
                          variant="secondary" 
                          className="px-4 py-2 bg-bright-green text-white border-none text-sm"
                          onClick={resumeFromBreak}
                        >
                          <div className="flex items-center gap-2">
                            <Play className="w-4 h-4" />
                            Resume Work
                          </div>
                        </Button>
                      </div>
                    )}

                    {isOnBreak && breakCountdown === 0 && (
                      <Button 
                        variant="secondary" 
                        className="px-6 py-2 bg-bright-green text-white border-none"
                        onClick={resumeFromBreak}
                      >
                        <div className="flex items-center gap-2">
                          <Play className="w-4 h-4" />
                          Resume Work
                        </div>
                      </Button>
                    )}

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/20">
                        <Clock className="w-5 h-5" />
                        <span className="font-bold">
                          {checkedIn 
                            ? `Work Time: ${Math.floor(effectiveWorkMinutes / 60)}h ${effectiveWorkMinutes % 60}m` 
                            : 'Not clocked in'}
                        </span>
                      </div>
                      {checkedIn && (
                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mt-1">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${workProgress}%` }}
                            className={cn(
                              "h-full transition-all duration-500",
                              workProgress === 100 ? "bg-bright-green" : "bg-white"
                            )}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-bright-pink/20 rounded-full -ml-10 -mb-10 blur-2xl" />
              </Card>

              {/* Mood Bento */}
              <Card className="flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                    <Smile className="text-bright-pink w-6 h-6" />
                    Daily Mood
                  </h3>
                  <p className="text-black/40 text-sm mb-6">How's your energy level today?</p>
                  <div className="grid grid-cols-5 gap-3">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button 
                        key={s}
                        onClick={() => submitMood(s)}
                        className="aspect-square rounded-2xl bg-black/[0.02] border border-black/5 flex items-center justify-center text-2xl hover:bg-bright-pink hover:text-white transition-all hover:scale-110"
                      >
                        {s === 1 ? '😫' : s === 2 ? '😕' : s === 3 ? '😐' : s === 4 ? '🙂' : '😊'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-6 p-4 bg-bright-pink/5 rounded-2xl border border-bright-pink/10">
                  <p className="text-xs text-bright-pink font-bold uppercase tracking-wider mb-1">Pro Tip</p>
                  <p className="text-xs text-black/60">Regular check-ins help managers support your wellbeing!</p>
                </div>
              </Card>

              {/* Tasks Preview */}
              <Card className="lg:col-span-2">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <CheckSquare className="text-bright-green w-6 h-6" />
                    Today's Priority
                  </h3>
                  <button onClick={() => setActiveTab('tasks')} className="text-sm font-bold text-bright-blue flex items-center gap-1 hover:underline">
                    View all <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  {tasks.slice(0, 3).map(task => (
                    <div key={task.id} className="flex items-center gap-4 p-4 rounded-2xl border border-black/5 hover:bg-black/[0.01] transition-all">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        task.priority === 'high' ? "bg-red-50 text-red-500" : "bg-bright-blue/5 text-bright-blue"
                      )}>
                        <Briefcase className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm">{task.title}</h4>
                        <p className="text-xs text-black/40">{task.dueDate} {task.dueTime}</p>
                      </div>
                      <span className={cn(
                        "text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest",
                        task.status === 'completed' ? "bg-bright-green/10 text-bright-green" : "bg-amber-50 text-amber-600"
                      )}>
                        {task.status}
                      </span>
                    </div>
                  ))}
                  {tasks.length === 0 && <p className="text-center py-8 text-black/20 italic">No tasks assigned for today.</p>}
                </div>
              </Card>

              {/* Absence Bento */}
              <Card className="bg-bright-orange/5 border-bright-orange/10">
                <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                  <Plane className="text-bright-orange w-6 h-6" />
                  Absence
                </h3>
                <p className="text-black/40 text-sm mb-6">Manage your holidays and sick leave.</p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-black/5">
                    <div>
                      <p className="text-xs text-black/40 font-bold uppercase">Remaining</p>
                      <p className="text-2xl font-bold">
                        {Number.isInteger(leaveBalance)
                          ? `${leaveBalance} Days`
                          : `${leaveBalance.toFixed(1)} Days`}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-bright-orange/10 rounded-full flex items-center justify-center">
                      <Sun className="text-bright-orange w-6 h-6" />
                    </div>
                  </div>
                  <Button variant="bright-orange" className="w-full py-4 bg-bright-orange" onClick={() => setShowLeaveModal(true)}>
                    Request Absence
                  </Button>
                </div>
              </Card>

              {/* Personal Activity Feed */}
              <Card className="lg:col-span-3">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Clock className="text-bright-purple w-6 h-6" />
                  My Recent Activity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {activities.map((act: any) => (
                    <div key={act.id} className="p-4 rounded-2xl border border-black/5 bg-black/[0.01] flex items-center gap-3">
                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm border border-black/5">
                        {act.action === 'Check-in' ? <Clock className="w-4 h-4 text-bright-blue" /> :
                         act.action === 'Check-out' ? <LogOut className="w-4 h-4 text-bright-orange" /> :
                         <CheckCircle2 className="w-4 h-4 text-bright-green" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[11px] truncate">{act.action}</p>
                        <p className="text-[10px] text-black/40 truncate">{act.details}</p>
                      </div>
                      <p className="text-[9px] font-bold text-black/20 uppercase">{format(new Date(act.createdAt), 'HH:mm')}</p>
                    </div>
                  ))}
                  {activities.length === 0 && <p className="col-span-full text-center py-8 text-black/20 italic">No recent activity recorded.</p>}
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'tasks' && (
            <motion.div 
              key="tasks"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <Card>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold">Task Management</h3>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="text-sm">Filter</Button>
                    <Button variant="bright-blue" className="text-sm">New Task</Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tasks.map(task => (
                    <div key={task.id} className="p-6 rounded-3xl border border-black/5 hover:shadow-lg transition-all bg-white group">
                      <div className="flex items-start justify-between mb-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          task.priority === 'high' ? "bg-red-50 text-red-500" : "bg-bright-blue/5 text-bright-blue"
                        )}>
                          <CheckSquare className="w-5 h-5" />
                        </div>
                        <span className={cn(
                          "text-[10px] font-bold px-2 py-1 rounded-lg uppercase",
                          task.priority === 'high' ? "bg-red-50 text-red-500" : "bg-black/5 text-black/40"
                        )}>
                          {task.priority}
                        </span>
                      </div>
                      <h4 className="font-bold text-lg mb-2">{task.title}</h4>
                      <p className="text-sm text-black/50 mb-4 line-clamp-2">{task.description}</p>
                      {task.rejectionReason && (
                        <div className="mb-4 p-3 bg-red-50 rounded-xl border border-red-100">
                          <p className="text-[10px] font-bold text-red-500 uppercase mb-1">Manager's Feedback</p>
                          <p className="text-xs text-red-600 italic">"{task.rejectionReason}"</p>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-4 border-t border-black/5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-xs text-black/40">
                            <Calendar className="w-4 h-4" />
                            {task.dueDate}
                          </div>
                          {task.dueTime && (
                            <div className="flex items-center gap-2 text-xs text-black/40">
                              <Clock className="w-4 h-4" />
                              {task.dueTime}
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => updateTaskStatus(task.id, task.status)}
                          disabled={task.status === 'pending-approval' || task.status === 'completed'}
                          className={cn(
                            "text-xs font-bold px-3 py-1 rounded-full transition-all",
                            task.status === 'completed' ? "bg-bright-green text-white" : 
                            task.status === 'pending-approval' ? "bg-amber-50 text-amber-600" :
                            task.status === 'in-progress' ? "bg-bright-blue text-white" :
                            "text-bright-blue hover:bg-bright-blue/5"
                          )}
                        >
                          {task.status === 'completed' ? 'Completed' : 
                           task.status === 'pending-approval' ? 'Awaiting Approval' :
                           task.status === 'in-progress' ? 'Submit Work' : 'Start Task'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'leaves' && (
            <motion.div 
              key="leaves"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <Card className="lg:col-span-2">
                <h3 className="text-xl font-bold mb-8">My Absence History</h3>
                <div className="space-y-4">
                  {leaves.map(leave => (
                    <div key={leave.id} className="flex items-center justify-between p-6 rounded-3xl border border-black/5">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center",
                          leave.type === 'holiday' ? "bg-bright-blue/10 text-bright-blue" : "bg-bright-pink/10 text-bright-pink"
                        )}>
                          {leave.type === 'holiday' ? <Sun className="w-6 h-6" /> : <Heart className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="font-bold capitalize">{leave.type} Leave ({leave.duration})</p>
                          <p className="text-xs text-black/40">
                            {leave.duration === 'hourly' 
                              ? `${leave.startDate} (${leave.startTime} - ${leave.endTime})`
                              : `${leave.startDate} to ${leave.endDate}`
                            }
                          </p>
                        </div>
                      </div>
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest",
                        leave.status === 'approved' ? "bg-bright-green/10 text-bright-green" :
                        leave.status === 'pending' ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                      )}>
                        {leave.status}
                      </span>
                    </div>
                  ))}
                  {leaves.length === 0 && <p className="text-center py-12 text-black/20 italic">No absence requests found.</p>}
                </div>
              </Card>
              <Card className="bg-bright-blue text-white border-none">
                <h3 className="text-xl font-bold mb-4">Holiday Allowance</h3>
                <div className="space-y-6">
                  <div className="p-6 bg-white/10 rounded-3xl border border-white/20">
                    <p className="text-sm font-medium text-white/70 mb-1">Total Entitlement</p>
                    <p className="text-3xl font-bold">28 Days</p>
                  </div>
                  <div className="p-6 bg-white/10 rounded-3xl border border-white/20">
                    <p className="text-sm font-medium text-white/70 mb-1">Used to Date</p>
                    <p className="text-3xl font-bold">6 Days</p>
                  </div>
                  <Button variant="secondary" className="w-full py-4 bg-white text-bright-blue border-none" onClick={() => setShowLeaveModal(true)}>
                    Book Time Off
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'shifts' && (
            <motion.div 
              key="shifts"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <Card>
                <h3 className="text-xl font-bold mb-8">Upcoming Rotas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {shifts.map(shift => (
                    <div key={shift.id} className="p-6 rounded-3xl border border-black/5 bg-white shadow-sm">
                      <div className="w-10 h-10 bg-bright-purple/10 rounded-xl flex items-center justify-center mb-4">
                        <Clock className="text-bright-purple w-5 h-5" />
                      </div>
                      <p className="text-xs text-black/40 font-bold uppercase mb-1">{format(new Date(shift.date), 'EEEE')}</p>
                      <p className="font-bold text-lg mb-4">{shift.date}</p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-black/60">
                          <Clock className="w-4 h-4" />
                          {shift.startTime} - {shift.endTime}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-black/60">
                          <Briefcase className="w-4 h-4" />
                          {shift.location}
                        </div>
                      </div>
                    </div>
                  ))}
                  {shifts.length === 0 && <p className="col-span-full text-center py-12 text-black/20 italic">No shifts scheduled for this week.</p>}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit Work Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Submit Work</h3>
                <button onClick={() => setShowSubmitModal(false)} className="text-black/40 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmitWork} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-black/40 uppercase mb-1">Submission Note</label>
                  <textarea 
                    required
                    className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02] min-h-[120px]"
                    value={submissionNote}
                    onChange={(e) => setSubmissionNote(e.target.value)}
                    placeholder="Describe the work you've completed..."
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowSubmitModal(false)}>Cancel</Button>
                  <Button type="submit" variant="bright-blue" className="flex-1">Submit to Manager</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Leave Request Modal */}
        {showLeaveModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Request Absence</h3>
                <button onClick={() => setShowLeaveModal(false)} className="text-black/40 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleRequestLeave} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-black/40 uppercase mb-1">Type</label>
                    <select 
                      className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02]"
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value as any)}
                    >
                      <option value="holiday">Holiday</option>
                      <option value="sickness">Sickness</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-black/40 uppercase mb-1">Duration</label>
                    <select 
                      className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02]"
                      value={leaveDuration}
                      onChange={(e) => setLeaveDuration(e.target.value as any)}
                    >
                      <option value="full">Full Day</option>
                      <option value="half">Half Day</option>
                      <option value="hourly">Hourly Permission</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-black/40 uppercase mb-1">
                      {leaveDuration === 'hourly' ? 'Date' : 'Start Date'}
                    </label>
                    <input 
                      type="date" 
                      required 
                      className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02]"
                      value={leaveStartDate}
                      onChange={(e) => setLeaveStartDate(e.target.value)}
                    />
                  </div>
                  {leaveDuration !== 'hourly' && (
                    <div>
                      <label className="block text-xs font-bold text-black/40 uppercase mb-1">End Date</label>
                      <input 
                        type="date" 
                        required 
                        className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02]"
                        value={leaveEndDate}
                        onChange={(e) => setLeaveEndDate(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {leaveDuration === 'hourly' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-black/40 uppercase mb-1">From</label>
                      <input 
                        type="time" 
                        required 
                        className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02]"
                        value={leaveStartTime}
                        onChange={(e) => setLeaveStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-black/40 uppercase mb-1">To</label>
                      <input 
                        type="time" 
                        required 
                        className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02]"
                        value={leaveEndTime}
                        onChange={(e) => setLeaveEndTime(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-black/40 uppercase mb-1">Reason</label>
                  <textarea 
                    required
                    className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02] min-h-[80px]"
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Briefly explain your request..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowLeaveModal(false)}>Cancel</Button>
                  <Button type="submit" variant="bright-blue" className="flex-1">Submit Request</Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

// --- Manager Dashboard ---

function ManagerDashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [stats, setStats] = useState<any>(null);
  const [employees, setEmployees] = useState<User[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'employees' | 'absence' | 'rotas' | 'documents' | 'schedule'>('overview');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  
  // Form States
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskUserId, setTaskUserId] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskDueTime, setTaskDueTime] = useState('17:00');

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submittingTaskId, setSubmittingTaskId] = useState<number | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');

  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [rejectingTaskId, setRejectingTaskId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const [shiftDate, setShiftDate] = useState('');
  const [shiftStart, setShiftStart] = useState('09:00');
  const [shiftEnd, setShiftEnd] = useState('17:00');
  const [shiftLocation, setShiftLocation] = useState('Office');

  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Policy');
  const [docFileName, setDocFileName] = useState('');
  const [docFileData, setDocFileData] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [weeklyAbsences, setWeeklyAbsences] = useState<LeaveRequest[]>([]);
  const [weeklySchedule, setWeeklySchedule] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [showAiAnalysisModal, setShowAiAnalysisModal] = useState(false);
  const [selectedExcelFile, setSelectedExcelFile] = useState<File | null>(null);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState('');
  const [employeesList, setEmployeesList] = useState<any[]>([]);
  const [selectedEmployeeForAnalysis, setSelectedEmployeeForAnalysis] = useState<any>(null);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/manager/stats');
      if (res.ok) {
        setStats(await res.json());
      } else {
        console.error("Failed to fetch stats:", res.status);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/manager/employees');
      if (res.ok) {
        setEmployees(await res.json());
      }
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  const fetchDocs = async () => {
    try {
      const res = await fetch('/api/documents');
      if (res.ok) {
        setDocuments(await res.json());
      }
    } catch (err) {
      console.error("Error fetching documents:", err);
    }
  };

  const fetchWeeklyAbsences = async () => {
    try {
      const start = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const end = format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const res = await fetch(`/api/manager/absences/weekly?start=${start}&end=${end}`);
      if (res.ok) {
        setWeeklyAbsences(await res.json());
      }
    } catch (err) {
      console.error("Error fetching weekly absences:", err);
    }
  };

  const fetchWeeklySchedule = async () => {
    try {
      const start = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const end = format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
      const res = await fetch(`/api/manager/schedule/weekly?start=${start}&end=${end}`);
      if (res.ok) {
        setWeeklySchedule(await res.json());
      }
    } catch (err) {
      console.error("Error fetching weekly schedule:", err);
    }
  };

  const calculateHours = (checkIn: string, checkOut: string) => {
    if (!checkIn || !checkOut) return 0;
    const [inH, inM] = checkIn.split(':').map(Number);
    const [outH, outM] = checkOut.split(':').map(Number);
    const diff = (outH * 60 + outM) - (inH * 60 + inM);
    return Math.max(0, diff / 60);
  };

  const fetchActivity = async () => {
    try {
      const res = await fetch('/api/manager/activity');
      if (res.ok) {
        setActivities(await res.json());
      }
    } catch (err) {
      console.error("Error fetching activity:", err);
    }
  };

  const fetchEmployeesForAnalysis = async () => {
    try {
      const res = await fetch('/api/manager/employees-list');
      if (res.ok) {
        setEmployeesList(await res.json());
      }
    } catch (err) {
      console.error("Error fetching employees list:", err);
    }
  };

  const getFilteredEmployees = () => {
    if (!employeeSearchQuery.trim()) return [];
    return employeesList.filter(emp => 
      emp.email.toLowerCase().includes(employeeSearchQuery.toLowerCase()) ||
      emp.name.toLowerCase().includes(employeeSearchQuery.toLowerCase())
    );
  };

  const generateAIInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      if (!stats) {
        setAiInsights("AI insights are not available yet. Please refresh or try again.");
        return;
      }

      const teamSize = stats.totalEmployees ?? 0;
      const avgMood = stats.avgMood ? Number(stats.avgMood).toFixed(1) : 'N/A';
      const pendingTasks = Array.isArray(stats.pendingTasks) ? stats.pendingTasks.length : 0;
      const highPriority = Array.isArray(stats.pendingTasks)
        ? stats.pendingTasks.filter((task: any) => task.priority === 'high').length
        : 0;
      const pendingLeaves = Array.isArray(stats.pendingLeaves) ? stats.pendingLeaves.length : 0;

      const insights = [
        `Team overview:\n- ${teamSize} employees are currently active.`,
        `Mood indicator:\n- Average employee mood is ${avgMood}/5.`,
        `Task status:\n- ${pendingTasks} tasks are still pending, including ${highPriority} high-priority items.`,
        `Leave activity:\n- ${pendingLeaves} absence requests are awaiting review.`,
        `Recommendation:\n- Prioritize pending leave approvals and high-priority tasks to keep the team balanced and supported.`
      ].join('\n\n');

      setAiInsights(insights);
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const analyzeExcelWithAI = async () => {
    setIsAnalyzing(true);
    try {
      if (selectedEmployeeForAnalysis) {
        // Generate appraisal report directly from app data
        const res = await fetch(`/api/manager/employee-appraisal/${selectedEmployeeForAnalysis.id}`);
        if (res.ok) {
          const blob = await res.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${selectedEmployeeForAnalysis.name}_appraisal_report.pdf`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          setAiAnalysisResult("Employee appraisal PDF report with pie chart visuals downloaded successfully!");
        } else {
          try {
            const errorData = await res.json();
            setAiAnalysisResult(errorData.message || "Error generating appraisal report. Please try again.");
          } catch {
            setAiAnalysisResult("Error generating appraisal report. Please try again.");
          }
        }
      } else if (selectedExcelFile) {
        // Analyze uploaded Excel file
        const XLSX = await import('xlsx');
        const data = await selectedExcelFile.arrayBuffer();
        const workbook = XLSX.read(data);
        const sheetData: any = {};
        workbook.SheetNames.forEach(sheetName => {
          const worksheet = workbook.Sheets[sheetName];
          sheetData[sheetName] = XLSX.utils.sheet_to_json(worksheet);
        });

        const res = await fetch('/api/manager/analyze-excel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ excelData: sheetData }),
        });

        if (res.ok) {
          const blob = await res.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'employee_appraisal_report.xlsx';
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          setAiAnalysisResult("Employee appraisal Excel report downloaded successfully!");
        } else {
          try {
            const errorData = await res.json();
            setAiAnalysisResult(errorData.message || "Error analyzing the data. Please try again.");
          } catch {
            setAiAnalysisResult("Error analyzing the data. Please try again.");
          }
        }
      } else {
        setAiAnalysisResult("Please select an employee to analyze, or upload an external Excel file.");
      }
    } catch (err) {
      console.error("AI Analysis error:", err);
      setAiAnalysisResult("Error analyzing the data. Please ensure valid data is selected.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchEmployees();
    fetchDocs();
    fetchWeeklyAbsences();
    fetchWeeklySchedule();
    fetchActivity();
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: parseInt(taskUserId),
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        dueDate: taskDueDate,
        dueTime: taskDueTime
      })
    });
    if (res.ok) {
      setShowTaskModal(false);
      fetchStats();
      fetchEmployees();
    }
  };

  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/shifts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: parseInt(taskUserId),
        date: shiftDate,
        startTime: shiftStart,
        endTime: shiftEnd,
        location: shiftLocation
      })
    });
    if (res.ok) setShowShiftModal(false);
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!docFile && !docFileData) {
      alert('Please choose a file to upload.');
      return;
    }

    const readFileAsBase64 = (file: File) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1] || '');
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    let base64 = docFileData;
    if (docFile && !docFileData) {
      base64 = await readFileAsBase64(docFile);
      setDocFileData(base64);
    }

    const payload: any = { title: docTitle, category: docCategory };
    if (base64 && docFileName) {
      payload.fileName = docFileName;
      payload.base64 = base64;
    }

    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      setShowDocModal(false);
      setDocFileName('');
      setDocFileData('');
      setDocFile(null);
      setDocTitle('');
      setDocCategory('Policy');
      fetchDocs();
    } else {
      const err = await res.json().catch(() => null);
      alert(err?.message || 'Unable to upload document.');
    }
  };

  const handleApproveLeave = async (leaveId: number, status: 'approved' | 'rejected') => {
    await fetch(`/api/leaves/${leaveId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchStats();
    fetchEmployees();
    fetchWeeklyAbsences();
  };

  const handleApproveTask = async (taskId: number) => {
    await fetch(`/api/tasks/${taskId}/approve`, { method: 'POST' });
    fetchStats();
    fetchEmployees();
  };

  if (!stats) return <div className="p-12 text-center font-bold text-bright-blue">Loading WellNex Manager...</div>;

  const taskData = stats.taskCompletion.map((t: any) => ({
    name: t.status.toUpperCase(),
    value: t.count
  }));

  const COLORS = ['#000000', '#666666', '#CCCCCC'];

  return (
    <div className="min-h-screen bg-[#F4F7FE] flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-black/5 p-8 flex flex-col sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-gradient-to-tr from-bright-blue to-bright-purple rounded-2xl flex items-center justify-center shadow-lg shadow-bright-blue/20">
            <Users className="text-white w-5 h-5" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">WellNex</h1>
        </div>

        <nav className="space-y-2 flex-1">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'employees', label: 'Employees', icon: Users },
            { id: 'absence', label: 'Absence Requests', icon: Plane },
            { id: 'schedule', label: 'Schedule', icon: Calendar },
            { id: 'rotas', label: 'Shift Planning', icon: Clock },
            { id: 'documents', label: 'Library', icon: FileText },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition-all",
                activeTab === item.id ? "bg-bright-blue text-white shadow-lg shadow-bright-blue/20" : "text-black/40 hover:bg-black/5 hover:text-black"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-black/5">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-1">Manager Command Center</h2>
            <p className="text-black/40 font-medium">Manage your team's productivity and wellbeing</p>
          </div>
          <div className="flex gap-4">
            <Button variant="bright-blue" onClick={() => setShowTaskModal(true)} className="flex items-center gap-2">
              <Plus className="w-5 h-5" /> Assign Task
            </Button>
            <Button variant="bright-purple" className="bg-bright-purple text-white" onClick={() => setShowShiftModal(true)}>
              Plan Shift
            </Button>
          </div>
        </header>

        <AnimatePresence mode="wait">
        {/* Task Modal */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Assign New Task</h2>
                <Button variant="ghost" onClick={() => setShowTaskModal(false)} className="p-1">
                  <LogOut className="w-5 h-5 rotate-180" />
                </Button>
              </div>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Assign To</label>
                  <select 
                    required
                    className="w-full px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5"
                    value={taskUserId}
                    onChange={(e) => setTaskUserId(e.target.value)}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.email})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Task Title</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g. Q1 Report Analysis"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea 
                    className="w-full px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 min-h-[100px]"
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="Provide details about the task..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Priority</label>
                    <select 
                      className="w-full px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5"
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as any)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Due Date</label>
                    <input 
                      type="date" 
                      required
                      className="w-full px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Due Time</label>
                    <input 
                      type="time" 
                      required
                      className="w-full px-4 py-2 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5"
                      value={taskDueTime}
                      onChange={(e) => setTaskDueTime(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowTaskModal(false)}>Cancel</Button>
                  <Button type="submit" className="flex-1">Assign Task</Button>
                </div>
              </form>
            </Card>
          </div>
        )}
          {activeTab === 'overview' && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Team Size', value: stats.totalEmployees, icon: Users, color: 'bg-bright-blue' },
                  { label: 'Avg Mood', value: `${stats.avgMood}/5`, icon: Smile, color: 'bg-bright-pink' },
                  { label: 'Pending Tasks', value: stats.pendingTasks.length, icon: CheckSquare, color: 'bg-bright-green' },
                  { label: 'Absence Requests', value: stats.pendingLeaves.length, icon: Plane, color: 'bg-bright-orange' },
                ].map((stat, i) => (
                  <Card key={i} className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg", stat.color)}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-black/30 uppercase tracking-widest">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pending Tasks */}
                <Card>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <CheckCircle2 className="text-bright-green w-6 h-6" />
                    Task Approvals
                  </h3>
                  <div className="space-y-4">
                    {stats.pendingTasks.map((task: any) => (
                      <div key={task.id} className="p-6 rounded-3xl border border-black/5 bg-white shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <p className="font-bold text-lg">{task.title}</p>
                            <p className="text-sm text-black/40">Employee: {task.employeeName}</p>
                          </div>
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-1 rounded-lg uppercase",
                            task.priority === 'high' ? "bg-red-50 text-red-500" : "bg-black/5 text-black/40"
                          )}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="mb-4 p-4 bg-bright-blue/[0.02] rounded-2xl border border-bright-blue/5">
                          <p className="text-[10px] font-bold text-bright-blue uppercase mb-1">Employee Submission Note</p>
                          <p className="text-sm text-black/60 italic">"{task.submissionNote || 'No note provided.'}"</p>
                        </div>
                        <div className="flex gap-3">
                          <Button variant="secondary" className="flex-1 text-red-500 border-red-100 hover:bg-red-50" onClick={() => {
                            setRejectingTaskId(task.id);
                            setShowRejectionModal(true);
                          }}>Reject with Feedback</Button>
                          <Button variant="bright-green" className="flex-1" onClick={() => handleApproveTask(task.id)}>Confirm Completion</Button>
                        </div>
                      </div>
                    ))}
                    {stats.pendingTasks.length === 0 && <p className="text-center py-8 text-black/20 italic">No tasks pending approval.</p>}
                  </div>
                </Card>

                {/* Engagement Chart */}
                <Card>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <TrendingUp className="text-bright-blue w-6 h-6" />
                    Engagement Trends
                  </h3>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats.engagementData}>
                        <defs>
                          <linearGradient id="colorEngage" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0076FF" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#0076FF" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000005" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
                        <Area type="monotone" dataKey="attendanceCount" stroke="#0076FF" fillOpacity={1} fill="url(#colorEngage)" strokeWidth={3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                {/* AI Insights */}
                <Card className="lg:col-span-2 bg-gradient-to-br from-bright-blue to-bright-purple text-white border-none overflow-hidden relative group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-all duration-700">
                    <ShieldCheck className="w-32 h-32" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold">Gemini AI Management Insights</h3>
                          <p className="text-white/60 text-sm">AI-powered analysis of team performance</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button 
                          variant="secondary" 
                          className="bg-white text-bright-blue border-none hover:bg-white/90"
                          onClick={generateAIInsights}
                          disabled={isGeneratingInsights}
                        >
                          {isGeneratingInsights ? 'Analyzing...' : 'Generate New Insights'}
                        </Button>
                        <Button 
                          variant="bright-purple" 
                          className="bg-bright-purple text-white border-none hover:bg-bright-purple/90"
                          onClick={() => setShowAiAnalysisModal(true)}
                        >
                          Analyze Employee
                        </Button>
                      </div>
                    </div>

                    {aiInsights ? (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 bg-white/10 rounded-3xl border border-white/20 backdrop-blur-md"
                      >
                        <div className="prose prose-invert max-w-none">
                          <p className="whitespace-pre-wrap text-lg leading-relaxed">{aiInsights}</p>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="p-12 text-center border-2 border-dashed border-white/20 rounded-3xl">
                        <p className="text-white/60 italic">Click the button above to analyze your team's data with Gemini AI.</p>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Activity Feed */}
                <Card className="lg:col-span-2">
                  <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
                    <Clock className="text-bright-purple w-6 h-6" />
                    Recent Activity Feed
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activities.map((act: any) => (
                      <div key={act.id} className="p-4 rounded-2xl border border-black/5 bg-black/[0.01] flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-black/5">
                          {act.action === 'Check-in' ? <Clock className="w-5 h-5 text-bright-blue" /> :
                           act.action === 'Check-out' ? <LogOut className="w-5 h-5 text-bright-orange" /> :
                           <CheckCircle2 className="w-5 h-5 text-bright-green" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{act.userName}</p>
                          <p className="text-xs text-black/60 truncate">{act.details}</p>
                        </div>
                        <p className="text-[10px] font-bold text-black/20 uppercase">{format(new Date(act.createdAt), 'HH:mm')}</p>
                      </div>
                    ))}
                    {activities.length === 0 && <p className="col-span-full text-center py-8 text-black/20 italic">No recent activity.</p>}
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'absence' && (
            <motion.div 
              key="absence"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              {/* Weekly Overview */}
              <Card>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-bold">Weekly Absence Overview</h3>
                    <p className="text-sm text-black/40">Current week: {format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'MMM d')} - {format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'MMM d')}</p>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-bright-orange" />
                      <span className="text-xs font-bold text-black/40 uppercase">Full Day</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-bright-blue" />
                      <span className="text-xs font-bold text-black/40 uppercase">Half Day</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-bright-purple" />
                      <span className="text-xs font-bold text-black/40 uppercase">Hourly</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-4">
                  {eachDayOfInterval({
                    start: startOfWeek(new Date(), { weekStartsOn: 1 }),
                    end: endOfWeek(new Date(), { weekStartsOn: 1 })
                  }).map((day, i) => {
                    const dayStr = format(day, 'yyyy-MM-dd');
                    const dayAbsences = weeklyAbsences.filter(l => {
                      const start = l.startDate;
                      const end = l.endDate;
                      return dayStr >= start && dayStr <= end;
                    });

                    return (
                      <div key={i} className={cn(
                        "min-h-[160px] rounded-2xl p-3 border transition-all",
                        format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') 
                          ? "bg-bright-blue/[0.02] border-bright-blue/20 shadow-sm" 
                          : "bg-black/[0.01] border-black/5"
                      )}>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-bold text-black/40 uppercase">{format(day, 'EEE')}</p>
                          <p className={cn(
                            "text-sm font-bold",
                            format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') ? "text-bright-blue" : "text-black/60"
                          )}>{format(day, 'd')}</p>
                        </div>

                        <div className="space-y-2">
                          {dayAbsences.map(abs => (
                            <div 
                              key={abs.id} 
                              className={cn(
                                "p-2 rounded-lg text-[10px] font-bold border leading-tight",
                                abs.duration === 'full' ? "bg-bright-orange/10 border-bright-orange/20 text-bright-orange" :
                                abs.duration === 'half' ? "bg-bright-blue/10 border-bright-blue/20 text-bright-blue" :
                                "bg-bright-purple/10 border-bright-purple/20 text-bright-purple"
                              )}
                              title={`${abs.employeeName}: ${abs.reason}`}
                            >
                              <p className="truncate">{abs.employeeName}</p>
                              <p className="opacity-60 truncate font-medium">{abs.reason}</p>
                            </div>
                          ))}
                          {dayAbsences.length === 0 && (
                            <div className="h-full flex items-center justify-center opacity-10">
                              <CheckCircle2 className="w-8 h-8" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-bold mb-8">Pending Absence Requests</h3>
                <div className="space-y-4">
                  {stats.pendingLeaves.map((leave: any) => (
                    <div key={leave.id} className="p-6 rounded-3xl border border-black/5 flex items-center justify-between bg-white hover:shadow-md transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-bright-orange/10 rounded-2xl flex items-center justify-center">
                          <Plane className="text-bright-orange w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">{leave.employeeName}</p>
                          <p className="text-sm text-black/40 capitalize">
                            {leave.type} Leave ({leave.duration}) • 
                            {leave.duration === 'hourly' 
                              ? `${leave.startDate} (${leave.startTime} - ${leave.endTime})`
                              : `${leave.startDate} to ${leave.endDate}`
                            }
                          </p>
                          <p className="text-xs text-black/60 mt-1 italic">"{leave.reason}"</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button variant="secondary" className="text-red-500 border-red-100 hover:bg-red-50" onClick={() => handleApproveLeave(leave.id, 'rejected')}>Reject</Button>
                        <Button variant="bright-green" onClick={() => handleApproveLeave(leave.id, 'approved')}>Approve</Button>
                      </div>
                    </div>
                  ))}
                  {stats.pendingLeaves.length === 0 && <p className="text-center py-12 text-black/20 italic">No pending requests.</p>}
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'schedule' && (
            <motion.div 
              key="schedule"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <Card>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-bold">Weekly Work Schedule</h3>
                    <p className="text-sm text-black/40">Current week: {format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'MMM d')} - {format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'MMM d')}</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-black/5">
                        <th className="text-left py-4 px-4 text-xs font-bold text-black/40 uppercase tracking-widest">Employee</th>
                        {eachDayOfInterval({
                          start: startOfWeek(new Date(), { weekStartsOn: 1 }),
                          end: endOfWeek(new Date(), { weekStartsOn: 1 })
                        }).map((day, i) => (
                          <th key={i} className="text-center py-4 px-4 text-xs font-bold text-black/40 uppercase tracking-widest">
                            {format(day, 'EEE')}<br/>{format(day, 'd')}
                          </th>
                        ))}
                        <th className="text-right py-4 px-4 text-xs font-bold text-black/40 uppercase tracking-widest">Total Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {weeklySchedule.map((emp: any) => {
                        let totalWeeklyHours = 0;
                        return (
                          <tr key={emp.id} className="border-b border-black/5 hover:bg-black/[0.01] transition-all">
                            <td className="py-4 px-4">
                              <p className="font-bold text-sm">{emp.name}</p>
                            </td>
                            {eachDayOfInterval({
                              start: startOfWeek(new Date(), { weekStartsOn: 1 }),
                              end: endOfWeek(new Date(), { weekStartsOn: 1 })
                            }).map((day, i) => {
                              const dayStr = format(day, 'yyyy-MM-dd');
                              const att = emp.attendance.find((a: any) => a.date === dayStr);
                              const dayTasks = emp.tasks.filter((t: any) => t.submittedAt === dayStr);
                              const hours = att ? calculateHours(att.checkIn, att.checkOut) : 0;
                              totalWeeklyHours += hours;

                              return (
                                <td key={i} className="py-4 px-4 text-center align-top">
                                  <div className="space-y-2">
                                    <div className={cn(
                                      "text-xs font-bold px-2 py-1 rounded-lg inline-block",
                                      hours > 0 ? "bg-bright-blue/10 text-bright-blue" : "bg-black/5 text-black/20"
                                    )}>
                                      {hours.toFixed(1)}h
                                    </div>
                                    <div className="space-y-1">
                                      {dayTasks.map((t: any, ti: number) => (
                                        <div key={ti} className="text-[9px] bg-bright-green/10 text-bright-green px-1.5 py-0.5 rounded border border-bright-green/20 truncate max-w-[80px] mx-auto" title={t.title}>
                                          {t.title}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                              );
                            })}
                            <td className="py-4 px-4 text-right">
                              <span className="text-lg font-bold text-bright-blue">{totalWeeklyHours.toFixed(1)}h</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'employees' && (
            <motion.div 
              key="employees"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Team Directory</h3>
                <div className="flex gap-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20" />
                    <input 
                      type="text" 
                      placeholder="Search employees..." 
                      className="pl-11 pr-6 py-3 bg-white rounded-2xl border border-black/5 focus:outline-none focus:ring-2 focus:ring-bright-blue/10 w-64"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {employees.map((emp: any) => (
                  <Card key={emp.id} className="group hover:shadow-xl transition-all duration-500">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-bright-blue/10 rounded-3xl flex items-center justify-center text-bright-blue font-bold text-xl group-hover:bg-bright-blue group-hover:text-white transition-all">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">{emp.name}</h4>
                        <p className="text-sm text-black/40">{emp.email}</p>
                        <div className="flex gap-1 mt-2">
                          {emp.completedTasks >= 5 && (
                            <div className="px-2 py-0.5 bg-bright-green/10 text-bright-green text-[9px] font-bold rounded-full border border-bright-green/20" title="Completed 5+ tasks">
                              Task Master
                            </div>
                          )}
                          {emp.avgMood >= 4 && (
                            <div className="px-2 py-0.5 bg-bright-orange/10 text-bright-orange text-[9px] font-bold rounded-full border border-bright-orange/20" title="Consistently positive mood">
                              Positive Vibes
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-bold text-black/40 uppercase tracking-widest">Task Progress</p>
                          <p className="text-xs font-bold text-bright-blue">{Math.round((emp.completedTasks / (emp.totalTasks || 1)) * 100)}%</p>
                        </div>
                        <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-bright-blue transition-all duration-1000" 
                            style={{ width: `${(emp.completedTasks / (emp.totalTasks || 1)) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-black/[0.02] rounded-2xl border border-black/5">
                          <p className="text-[10px] font-bold text-black/30 uppercase mb-1">Completed</p>
                          <p className="text-xl font-bold">{emp.completedTasks}</p>
                        </div>
                        <div className="p-4 bg-black/[0.02] rounded-2xl border border-black/5">
                          <p className="text-[10px] font-bold text-black/30 uppercase mb-1">Avg Mood</p>
                          <p className="text-xl font-bold">{emp.avgMood ? emp.avgMood.toFixed(1) : 'N/A'}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          variant="secondary" 
                          className="flex-1 py-3 text-sm font-bold group-hover:bg-bright-blue group-hover:text-white group-hover:border-transparent transition-all"
                          onClick={() => {
                            setTaskUserId(emp.id.toString());
                            setShowTaskModal(true);
                          }}
                        >
                          Assign Task
                        </Button>
                        <Button 
                          variant="danger" 
                          className="px-4 py-3 text-sm font-bold"
                          onClick={async () => {
                            if (confirm(`Are you sure you want to delete ${emp.name}'s account? This action cannot be undone.`)) {
                              try {
                                const res = await fetch(`/api/auth/user/${emp.id}`, { method: 'DELETE' });
                                if (res.ok) {
                                  fetchEmployees();
                                  fetchStats();
                                } else {
                                  alert('Failed to delete employee');
                                }
                              } catch (err) {
                                alert('Failed to delete employee');
                              }
                            }
                          }}
                        >
                          <AlertCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'documents' && (
            <motion.div 
              key="documents"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Document Library</h3>
                <Button variant="bright-blue" onClick={() => setShowDocModal(true)}>Upload Document</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {documents.map(doc => (
                  <Card key={doc.id} className="group">
                    <div className="w-12 h-12 bg-bright-blue/5 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-bright-blue group-hover:text-white transition-all">
                      <FileText className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-lg mb-1">{doc.title}</h4>
                    <p className="text-xs text-black/40 font-bold uppercase mb-4">{doc.category}</p>
                    <div className="flex items-center justify-between pt-4 border-t border-black/5 gap-2">
                      <span className="text-xs text-black/30">{doc.dateAdded}</span>
                      <div className="flex gap-2">
                        {doc.url ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setPreviewDocument(doc)}
                              className="text-bright-blue font-bold text-sm hover:underline"
                            >
                              Quick View
                            </button>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noreferrer"
                              download
                              className="text-bright-blue font-bold text-sm hover:underline"
                            >
                              Download
                            </a>
                            <button
                              type="button"
                              onClick={async () => {
                                if (confirm(`Delete "${doc.title}"?`)) {
                                  const res = await fetch(`/api/documents/${doc.id}`, { method: 'DELETE' });
                                  if (res.ok) {
                                    fetchDocs();
                                  }
                                }
                              }}
                              className="text-red-500 font-bold text-sm hover:underline"
                            >
                              Delete
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-black/40">No view/download available yet</span>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modals */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg">
              <h3 className="text-2xl font-bold mb-6">Assign New Task</h3>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <select 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20"
                  value={taskUserId}
                  onChange={(e) => setTaskUserId(e.target.value)}
                >
                  <option value="">Select Employee</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <input 
                  type="text" 
                  placeholder="Task Title" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                />
                <textarea 
                  placeholder="Description" 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20 min-h-[100px]"
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <select 
                    className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <input 
                    type="date" 
                    required 
                    className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowTaskModal(false)}>Cancel</Button>
                  <Button type="submit" variant="bright-blue" className="flex-1">Assign Task</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {showDocModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg">
              <h3 className="text-2xl font-bold mb-6">Upload Document</h3>
              <form onSubmit={handleCreateDoc} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Document Title" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                />
                <select 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                >
                  <option value="Policy">Policy</option>
                  <option value="Contract">Contract</option>
                  <option value="Training">Training</option>
                  <option value="Other">Other</option>
                </select>
                <label className="block text-sm font-medium text-black/70">
                  Choose file from your computer
                </label>
                <input
                  type="file"
                  required
                  accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                  className="w-full text-sm text-black/70 file:mr-4 file:px-4 file:py-2 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setDocFile(file);
                    if (!file) {
                      setDocFileName('');
                      setDocFileData('');
                      return;
                    }
                    setDocFileName(file.name);
                    setDocFileData('');
                  }}
                />
                {docFileName && (
                  <p className="text-sm text-black/70">Selected file: {docFileName}</p>
                )}
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowDocModal(false)}>Cancel</Button>
                  <Button type="submit" variant="bright-blue" className="flex-1">Upload</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {previewDocument && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-4xl overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold">Preview Document</h3>
                  <p className="text-sm text-black/50">{previewDocument.title} — {previewDocument.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDocument(null)}
                  className="text-black/50 hover:text-black"
                >
                  Close
                </button>
              </div>
              <div className="space-y-4">
                {previewDocument.url.endsWith('.pdf') ? (
                  <iframe
                    src={previewDocument.url}
                    className="w-full h-[600px] rounded-3xl border border-black/5"
                  />
                ) : previewDocument.url.match(/\.(png|jpe?g|gif)$/i) ? (
                  <img src={previewDocument.url} alt={previewDocument.title} className="w-full rounded-3xl border border-black/5" />
                ) : previewDocument.url.match(/\.(xlsx?|csv)$/i) ? (
                  <div className="rounded-3xl border border-black/5 bg-black/[0.03] p-8 text-center">
                    <p className="text-base font-semibold mb-2">Excel/CSV Preview</p>
                    <p className="text-sm text-black/50 mb-4">Preview not available in browser. Download to view in spreadsheet application.</p>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-black/5 bg-black/[0.03] p-8 text-center">
                    <p className="text-base font-semibold mb-2">Preview unavailable for this file type.</p>
                    <p className="text-sm text-black/50">You can download it to view it on your computer.</p>
                  </div>
                )}
                <div className="flex justify-end gap-3">
                  <a
                    href={previewDocument.url}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="rounded-full bg-bright-blue px-5 py-3 text-white font-semibold hover:bg-bright-blue/90 transition"
                  >
                    Download to Device
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDocument(null)}
                    className="rounded-full border border-black/10 px-5 py-3 text-black font-semibold hover:bg-black/5 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {showShiftModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg">
              <h3 className="text-2xl font-bold mb-6">Plan New Shift</h3>
              <form onSubmit={handleCreateShift} className="space-y-4">
                <select 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                  value={taskUserId}
                  onChange={(e) => setTaskUserId(e.target.value)}
                >
                  <option value="">Select Employee</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <input 
                  type="date" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                  value={shiftDate}
                  onChange={(e) => setShiftDate(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="time" 
                    required 
                    className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                    value={shiftStart}
                    onChange={(e) => setShiftStart(e.target.value)}
                  />
                  <input 
                    type="time" 
                    required 
                    className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                    value={shiftEnd}
                    onChange={(e) => setShiftEnd(e.target.value)}
                  />
                </div>
                <input 
                  type="text" 
                  placeholder="Location" 
                  required 
                  className="w-full px-5 py-3 rounded-2xl border border-black/5 bg-black/[0.02]"
                  value={shiftLocation}
                  onChange={(e) => setShiftLocation(e.target.value)}
                />
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowShiftModal(false)}>Cancel</Button>
                  <Button type="submit" variant="bright-blue" className="flex-1">Plan Shift</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {showAiAnalysisModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">AI Performance Analysis - All Employees</h3>
                <button onClick={() => {
                  setShowAiAnalysisModal(false);
                  setEmployeeSearchQuery('');
                  setSelectedEmployeeForAnalysis(null);
                  setSelectedExcelFile(null);
                  setAiAnalysisResult('');
                }} className="text-black/40 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <p className="text-sm text-black/60 mb-4">Select an employee to generate an AI-powered appraisal report with graphs and charts using data from the app. Uploading an Excel file is optional for external data analysis.</p>
              <div className="space-y-6">
                <div className="p-4 bg-bright-blue/10 rounded-2xl border border-bright-blue/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold mb-1">Export All Employees Data</h4>
                      <p className="text-xs text-black/60">Download a consolidated Excel file with all employee data</p>
                    </div>
                    <Button 
                      variant="bright-blue"
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/manager/export-all-employees');
                          if (res.ok) {
                            const blob = await res.blob();
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = 'all_employees_data.xlsx';
                            document.body.appendChild(a);
                            a.click();
                            window.URL.revokeObjectURL(url);
                            document.body.removeChild(a);
                          }
                        } catch (err) {
                          alert('Failed to export data');
                        }
                      }}
                    >
                      Download All Data
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-2">Search Employee by Email or Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g., samha@gmail.com or Samha"
                      className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-bright-blue/20"
                      value={employeeSearchQuery}
                      onChange={(e) => {
                        setEmployeeSearchQuery(e.target.value);
                        if (e.target.value && employeesList.length === 0) {
                          fetchEmployeesForAnalysis();
                        }
                      }}
                    />
                  </div>

                  {employeeSearchQuery && getFilteredEmployees().length > 0 && (
                    <div className="border border-black/5 rounded-xl p-3 bg-black/[0.02] max-h-48 overflow-y-auto">
                      <p className="text-xs font-medium text-black/60 mb-2">Matching Employees:</p>
                      <div className="space-y-1">
                        {getFilteredEmployees().map(emp => (
                          <button
                            key={emp.id}
                            onClick={() => {
                              setSelectedEmployeeForAnalysis(emp);
                              setEmployeeSearchQuery('');
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg transition ${
                              selectedEmployeeForAnalysis?.id === emp.id 
                                ? 'bg-bright-blue text-white' 
                                : 'hover:bg-black/5'
                            }`}
                          >
                            <div className="font-medium text-sm">{emp.name}</div>
                            <div className="text-xs opacity-75">{emp.email}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedEmployeeForAnalysis && (
                    <div className="p-4 bg-bright-green/10 rounded-2xl border border-bright-green/20">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Selected Employee:</p>
                          <p className="text-sm text-black/60">{selectedEmployeeForAnalysis.name} ({selectedEmployeeForAnalysis.email})</p>
                        </div>
                        <Button 
                          variant="secondary"
                          className="text-xs"
                          onClick={() => setSelectedEmployeeForAnalysis(null)}
                        >
                          Clear
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3 p-4 bg-black/[0.02] rounded-2xl border border-black/5">
                  <h4 className="font-medium text-sm">Optional: upload external Excel data</h4>
                  <p className="text-xs text-black/50 mb-2">Select an employee first to analyze performance from app data. Upload only when you want to analyze a separate file.</p>
                  <input 
                    type="file" 
                    accept=".xlsx,.xls"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setSelectedExcelFile(file);
                      if (file) {
                        setSelectedEmployeeForAnalysis(null);
                        setEmployeeSearchQuery('');
                      }
                    }}
                    className="w-full px-4 py-2 rounded-xl border border-black/5 bg-white focus:outline-none focus:ring-2 focus:ring-bright-blue/20"
                  />
                  {selectedExcelFile && (
                    <p className="text-xs text-bright-blue font-medium">📄 {selectedExcelFile.name}</p>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="secondary" 
                    onClick={() => {
                      setShowAiAnalysisModal(false);
                      setEmployeeSearchQuery('');
                      setSelectedEmployeeForAnalysis(null);
                      setSelectedExcelFile(null);
                      setAiAnalysisResult('');
                    }}
                    disabled={isAnalyzing}
                  >
                    Close
                  </Button>
                  <Button 
                    variant="bright-blue" 
                    onClick={analyzeExcelWithAI}
                    disabled={isAnalyzing || (!selectedEmployeeForAnalysis && !selectedExcelFile)}
                    className="flex-1"
                  >
                    {isAnalyzing ? 'Generating...' : 'Generate Appraisal Report'}
                  </Button>
                </div>

                {aiAnalysisResult && (
                  <div className="mt-6">
                    <h4 className="text-lg font-bold mb-4">AI Analysis Report</h4>
                    <div className="p-6 bg-black/[0.02] rounded-2xl border border-black/5 max-h-96 overflow-y-auto">
                      <div className="prose prose-sm max-w-none">
                        <pre className="whitespace-pre-wrap text-sm leading-relaxed">{aiAnalysisResult}</pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {showRejectionModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">Reject Task</h3>
                <button onClick={() => setShowRejectionModal(false)} className="text-black/40 hover:text-black">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!rejectingTaskId) return;
                await fetch(`/api/tasks/${rejectingTaskId}/reject`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ reason: rejectionReason })
                });
                setShowRejectionModal(false);
                setRejectionReason('');
                fetchStats();
                fetchEmployees();
              }} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-black/40 uppercase mb-1">Feedback / Reason for Rejection</label>
                  <textarea 
                    required
                    className="w-full px-4 py-2 rounded-xl border border-black/5 bg-black/[0.02] min-h-[120px]"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Explain what needs to be changed..."
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button variant="secondary" className="flex-1" onClick={() => setShowRejectionModal(false)}>Cancel</Button>
                  <Button type="submit" variant="bright-pink" className="flex-1 bg-bright-pink text-white">Send Feedback</Button>
                </div>
              </form>
            </Card>
          </div>
        )}

      </main>
    </div>
  );
}
