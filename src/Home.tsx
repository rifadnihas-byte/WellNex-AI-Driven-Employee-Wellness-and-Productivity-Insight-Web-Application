import React from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  CheckCircle2, 
  BarChart3, 
  Users, 
  Zap,
  Heart,
  TrendingUp,
  Shield,
  Clock,
  Smile,
  Award,
  Lightbulb,
  Target
} from 'lucide-react';

interface HomeProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

// SVG Illustrations - Professional & Realistic

const AttendanceIllustration = () => (
  <svg viewBox="0 0 240 200" className="w-32 h-24">
    {/* Desk */}
    <rect x="20" y="120" width="200" height="60" fill="#A0826D" rx="2"/>
    <rect x="15" y="125" width="20" height="55" fill="#8B6F47" rx="2"/>
    <rect x="205" y="125" width="20" height="55" fill="#8B6F47" rx="2"/>
    
    {/* Computer Monitor */}
    <rect x="60" y="40" width="120" height="80" fill="#E8E8E8" rx="4"/>
    <rect x="65" y="45" width="110" height="65" fill="#2D3E50"/>
    {/* Screen content - bar chart */}
    <rect x="75" y="60" width="12" height="35" fill="#3B82F6"/>
    <rect x="95" y="50" width="12" height="45" fill="#8B5CF6"/>
    <rect x="115" y="65" width="12" height="30" fill="#EC4899"/>
    {/* Stand */}
    <rect x="115" y="125" width="10" height="25" fill="#2D3E50"/>
    
    {/* Keyboard */}
    <rect x="85" y="135" width="70" height="12" fill="#333" rx="2"/>
    
    {/* Person - Head */}
    <circle cx="40" cy="50" r="12" fill="#D4A574"/>
    {/* Person - Body */}
    <ellipse cx="40" cy="75" rx="10" ry="15" fill="#4B5563"/>
    {/* Person - Arms */}
    <line x1="30" y1="70" x2="15" y2="80" stroke="#D4A574" strokeWidth="4"/>
    <line x1="50" y1="70" x2="65" y2="75" stroke="#D4A574" strokeWidth="4"/>
    
    {/* Checkmark */}
    <circle cx="180" cy="35" r="25" fill="#22C55E" opacity="0.3"/>
    <path d="M 172 35 L 177 42 L 190 28" stroke="#22C55E" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const WellnessIllustration = () => (
  <svg viewBox="0 0 240 200" className="w-32 h-24">
    {/* Ground */}
    <ellipse cx="120" cy="185" rx="80" ry="12" fill="#E5E7EB" opacity="0.5"/>
    
    {/* Person - sitting/meditating */}
    <circle cx="120" cy="60" r="14" fill="#D4A574"/>
    
    {/* Body - crossed legs sitting position */}
    <path d="M 120 75 Q 110 95 95 105 L 130 120 Q 125 95 120 75" fill="#8B5CF6" opacity="0.8"/>
    <path d="M 120 75 Q 130 95 145 105 L 110 120 Q 115 95 120 75" fill="#8B5CF6" opacity="0.6"/>
    
    {/* Arms up in peace/wellness pose */}
    <path d="M 106 78 Q 90 70 75 65" stroke="#D4A574" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <path d="M 134 78 Q 150 70 165 65" stroke="#D4A574" strokeWidth="3" fill="none" strokeLinecap="round"/>
    
    {/* Aura circles */}
    <circle cx="120" cy="90" r="60" fill="none" stroke="#EC4899" strokeWidth="2" opacity="0.2" strokeDasharray="5,5"/>
    <circle cx="120" cy="90" r="75" fill="none" stroke="#F59E0B" strokeWidth="1" opacity="0.15"/>
    
    {/* Heart symbols floating */}
    <text x="60" y="50" fontSize="20" fill="#EC4899" opacity="0.4">♥</text>
    <text x="180" y="70" fontSize="16" fill="#22C55E" opacity="0.4">♥</text>
  </svg>
);

const AnalyticsIllustration = () => (
  <svg viewBox="0 0 240 200" className="w-32 h-24">
    {/* Desk/Table */}
    <rect x="10" y="130" width="220" height="50" fill="#A0826D" rx="2"/>
    <rect x="5" y="135" width="15" height="45" fill="#8B6F47"/>
    <rect x="220" y="135" width="15" height="45" fill="#8B6F47"/>
    
    {/* Monitor 1 - left */}
    <rect x="20" y="30" width="80" height="100" fill="#E8E8E8" rx="3"/>
    <rect x="25" y="35" width="70" height="70" fill="#1F2937"/>
    {/* Charts on screen 1 */}
    <rect x="32" y="60" width="10" height="30" fill="#3B82F6"/>
    <rect x="50" y="50" width="10" height="40" fill="#8B5CF6"/>
    <rect x="58" y="65" width="10" height="25" fill="#EC4899"/>
    <rect x="25" y="110" width="70" height="4" fill="#666"/>
    
    {/* Monitor 2 - right */}
    <rect x="140" y="40" width="80" height="100" fill="#E8E8E8" rx="3"/>
    <rect x="145" y="45" width="70" height="70" fill="#1F2937"/>
    {/* Line chart on screen 2 */}
    <polyline points="155,95 170,75 185,85 200,65" stroke="#10B981" strokeWidth="3" fill="none"/>
    <circle cx="155" cy="95" r="2" fill="#10B981"/>
    <circle cx="170" cy="75" r="2" fill="#10B981"/>
    <circle cx="185" cy="85" r="2" fill="#10B981"/>
    <circle cx="200" cy="65" r="2" fill="#10B981"/>
    <rect x="145" y="110" width="70" height="4" fill="#666"/>
    
    {/* Person behind desks */}
    <circle cx="85" cy="35" r="12" fill="#D4A574"/>
    <ellipse cx="85" cy="55" rx="8" ry="12" fill="#4B5563"/>
    <line x1="77" y1="52" x2="65" y2="62" stroke="#D4A574" strokeWidth="3"/>
    <line x1="93" y1="52" x2="105" y2="62" stroke="#D4A574" strokeWidth="3"/>
    
    {/* Growth arrow */}
    <path d="M 170 120 L 200 80 M 200 80 L 185 85 M 200 80 L 195 100" stroke="#22C55E" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TeamIllustration = () => (
  <svg viewBox="0 0 240 200" className="w-32 h-24">
    {/* Meeting table */}
    <ellipse cx="120" cy="140" rx="70" ry="20" fill="#A0826D" opacity="0.6"/>
    
    {/* Person 1 - left */}
    <circle cx="60" cy="50" r="12" fill="#D4A574"/>
    <ellipse cx="60" cy="70" rx="9" ry="13" fill="#5B7C99"/>
    <line x1="51" y1="68" x2="35" y2="80" stroke="#D4A574" strokeWidth="3"/>
    <line x1="69" y1="68" x2="85" y2="80" stroke="#D4A574" strokeWidth="3"/>
    
    {/* Person 2 - center (standing) */}
    <circle cx="120" cy="35" r="14" fill="#D4A574"/>
    <ellipse cx="120" cy="58" rx="10" ry="15" fill="#8B5CF6"/>
    <line x1="110" y1="55" x2="90" y2="70" stroke="#D4A574" strokeWidth="3"/>
    <line x1="130" y1="55" x2="150" y2="70" stroke="#D4A574" strokeWidth="3"/>
    {/* Presenting hand */}
    <circle cx="155" cy="65" r="3" fill="#D4A574"/>
    
    {/* Person 3 - right */}
    <circle cx="180" cy="50" r="12" fill="#D4A574"/>
    <ellipse cx="180" cy="70" rx="9" ry="13" fill="#EC4899" opacity="0.8"/>
    <line x1="171" y1="68" x2="155" y2="80" stroke="#D4A574" strokeWidth="3"/>
    <line x1="189" y1="68" x2="205" y2="80" stroke="#D4A574" strokeWidth="3"/>
    
    {/* Speech bubbles */}
    <circle cx="60" cy="110" r="18" fill="#3B82F6" opacity="0.2"/>
    <circle cx="120" cy="105" r="20" fill="#8B5CF6" opacity="0.2"/>
    <circle cx="180" cy="110" r="18" fill="#EC4899" opacity="0.2"/>
    
    {/* Connection lines */}
    <line x1="70" y1="82" x2="110" y2="90" stroke="#3B82F6" strokeWidth="1.5" opacity="0.3" strokeDasharray="2,2"/>
    <line x1="170" y1="82" x2="130" y2="90" stroke="#EC4899" strokeWidth="1.5" opacity="0.3" strokeDasharray="2,2"/>
  </svg>
);

const heroImageUrl = "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80";
const featurePhotoCards = [
  {
    title: "Modern HR collaboration",
    subtitle: "Teams working with real-time insights",
    src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "On-demand employee analytics",
    subtitle: "Visual dashboards for every leader",
    src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "Empowered workplace wellness",
    subtitle: "People-first culture in every office",
    src: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80"
  }
];

const TaskManagementIllustration = () => (
  <svg viewBox="0 0 240 200" className="w-32 h-24">
    {/* Clipboard */}
    <rect x="40" y="20" width="80" height="140" fill="#E8D5C4" rx="4"/>
    <rect x="45" y="25" width="70" height="20" fill="#8B6F47"/>
    <circle cx="55" cy="35" r="3" fill="#E8D5C4"/>
    <circle cx="105" cy="35" r="3" fill="#E8D5C4"/>
    
    {/* Checklist items */}
    {/* Item 1 - completed */}
    <circle cx="55" cy="60" r="5" fill="#22C55E"/>
    <path d="M 51 60 L 54 63 L 59 57" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="70" y="57" width="40" height="4" fill="#D1D5DB"/>
    
    {/* Item 2 - in progress */}
    <circle cx="55" cy="85" r="5" fill="#F59E0B" opacity="0.7"/>
    <line x1="55" y1="80" x2="55" y2="90" stroke="#F59E0B" strokeWidth="2"/>
    <line x1="50" y1="85" x2="60" y2="85" stroke="#F59E0B" strokeWidth="2"/>
    <rect x="70" y="82" width="40" height="4" fill="#FED7AA"/>
    
    {/* Item 3 - pending */}
    <circle cx="55" cy="110" r="5" fill="#94A3B8" opacity="0.6"/>
    <circle cx="55" cy="110" r="3" fill="none" stroke="#94A3B8" strokeWidth="1"/>
    <rect x="70" y="107" width="40" height="4" fill="#CBD5E1"/>
    
    {/* Priority indicators */}
    <rect x="115" y="57" width="3" height="3" fill="#EF4444"/>
    <rect x="115" y="82" width="3" height="3" fill="#F59E0B"/>
    <rect x="115" y="107" width="3" height="3" fill="#3B82F6"/>
    
    {/* Progress bar */}
    <rect x="45" y="135" width="70" height="6" fill="#E5E7EB" rx="3"/>
    <rect x="45" y="135" width="42" height="6" fill="#10B981" rx="3"/>
    
    {/* Person checking off */}
    <circle cx="170" cy="60" r="10" fill="#D4A574"/>
    <ellipse cx="170" cy="75" rx="7" ry="10" fill="#8B5CF6" opacity="0.7"/>
    <line x1="163" y1="73" x2="155" y2="82" stroke="#D4A574" strokeWidth="2"/>
  </svg>
);

const PerformanceIllustration = () => (
  <svg viewBox="0 0 240 200" className="w-32 h-24">
    {/* Document/Report */}
    <rect x="30" y="30" width="90" height="120" fill="#fff" stroke="#E5E7EB" strokeWidth="2" rx="4"/>
    
    {/* Header */}
    <rect x="30" y="30" width="90" height="20" fill="#3B82F6" opacity="0.1"/>
    <text x="75" y="45" fontSize="10" fontWeight="bold" fill="#333" textAnchor="middle">Performance</text>
    
    {/* Content lines */}
    <line x1="40" y1="58" x2="110" y2="58" stroke="#D1D5DB" strokeWidth="1"/>
    <line x1="40" y1="68" x2="110" y2="68" stroke="#D1D5DB" strokeWidth="1"/>
    <line x1="40" y1="78" x2="80" y2="78" stroke="#D1D5DB" strokeWidth="1"/>
    
    {/* Rating stars */}
    <text x="50" y="105" fontSize="14" fill="#F59E0B">★★★★★</text>
    
    {/* Score badge */}
    <circle cx="110" cy="120" r="15" fill="#22C55E" opacity="0.2" />
    <text x="110" y="125" fontSize="12" fontWeight="bold" fill="#22C55E" textAnchor="middle">A+</text>
    
    {/* Person reviewing */}
    <circle cx="170" cy="50" r="13" fill="#D4A574"/>
    <ellipse cx="170" cy="70" rx="9" ry="13" fill="#5B7C99"/>
    <line x1="161" y1="68" x2="140" y2="85" stroke="#D4A574" strokeWidth="3"/>
    <line x1="179" y1="68" x2="165" y2="90" stroke="#D4A574" strokeWidth="3"/>
    
    {/* Thumbs up */}
    <path d="M 195 140 L 195 115 L 205 115 Q 210 115 210 125 L 210 145" fill="#22C55E" opacity="0.6"/>
  </svg>
);

export const Home: React.FC<HomeProps> = ({ onLoginClick, onSignupClick }) => {
  const features = [
    {
      icon: Clock,
      title: "Smart Attendance",
      description: "Track attendance with precision, manage schedules efficiently, reduce manual work and save time.",
      gradient: "from-blue-400 to-blue-600",
      illustration: AttendanceIllustration
    },
    {
      icon: Smile,
      title: "Mood & Wellness",
      description: "Monitor team wellness, identify burnout risks early, and take proactive steps for better culture.",
      gradient: "from-pink-400 to-orange-400",
      illustration: WellnessIllustration
    },
    {
      icon: CheckCircle2,
      title: "Task Management",
      description: "Organize tasks with priorities, track real-time progress, and celebrate team wins together.",
      gradient: "from-green-400 to-cyan-400",
      illustration: TaskManagementIllustration
    },
    {
      icon: TrendingUp,
      title: "Performance Analytics",
      description: "AI-powered insights on employee performance with detailed appraisal and benchmarking reports.",
      gradient: "from-purple-400 to-pink-400",
      illustration: PerformanceIllustration
    },
    {
      icon: Heart,
      title: "Work-Life Balance",
      description: "Smart leave management, flexible schedules, and tools that promote a healthier work environment.",
      gradient: "from-orange-400 to-red-400",
      illustration: WellnessIllustration
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Build stronger teams with better insights, real-time communication, and unified dashboards.",
      gradient: "from-cyan-400 to-blue-400",
      illustration: TeamIllustration
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "HR Manager",
      company: "TechCorp",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
      text: "WellNex transformed how we manage our team. The insights are invaluable and the interface is intuitive."
    },
    {
      name: "Michael Chen",
      role: "CEO",
      company: "StartupXYZ",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      text: "Employee satisfaction increased by 40% since we implemented WellNex. Highly recommended!"
    },
    {
      name: "Emma Wilson",
      role: "Team Lead",
      company: "Global Solutions",
      avatarUrl: "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
      text: "The AI analytics help us make better decisions about team composition and development."
    }
  ];

  return (
    <div className="min-h-screen bg-white overflow-hidden font-sans">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-100 rounded-full blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-purple-100 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">W</span>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">WellNex</span>
          </motion.div>
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLoginClick}
              className="px-6 py-2.5 text-sm font-semibold text-gray-700 hover:text-blue-600 transition-colors"
            >
              Sign In
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onSignupClick}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all"
            >
              Get Started
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="inline-block mb-4 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full"
              >
                <span className="text-sm font-semibold text-blue-600">✨ Trusted by 500+ Companies Worldwide</span>
              </motion.div>

              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-6xl sm:text-7xl font-bold mb-6 leading-tight text-gray-900"
              >
                Transform Your <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Employee Experience</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg"
              >
                All-in-one platform for managing attendance, tracking wellness, monitoring performance, and gaining actionable insights about your team.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(59, 130, 246, 0.4)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onSignupClick}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-full flex items-center justify-center gap-2 shadow-lg shadow-blue-500/40 hover:shadow-blue-500/60 transition-all"
                >
                  Start Free Trial <ArrowRight size={20} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onLoginClick}
                  className="px-8 py-4 border-2 border-blue-500 text-blue-600 font-bold rounded-full hover:bg-blue-50 transition-all"
                >
                  Sign In
                </motion.button>
              </motion.div>

              {/* Support Images */}
              {/* Quick Stats */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-12 grid grid-cols-3 gap-6"
              >
                <div>
                  <p className="text-3xl font-bold text-blue-600">500+</p>
                  <p className="text-sm text-gray-600">Companies</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-purple-600">50K+</p>
                  <p className="text-sm text-gray-600">Users</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-pink-600">99.9%</p>
                  <p className="text-sm text-gray-600">Uptime</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Visual - Professional image with standard styling */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative h-96 lg:h-[560px] rounded-[2rem] shadow-2xl overflow-hidden bg-slate-100">
                <img
                  src={heroImageUrl}
                  alt="Professionals collaborating in a polished campus-style workspace"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-slate-950/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {featurePhotoCards.map((photo, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -8 }}
                className="relative overflow-hidden rounded-[2rem] h-72 shadow-2xl"
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 text-white">
                  <p className="text-sm uppercase tracking-[0.2em] opacity-90">Real world</p>
                  <p className="mt-2 text-xl font-semibold leading-tight">{photo.title}</p>
                  <p className="mt-1 text-sm text-slate-200 max-w-xs">{photo.subtitle}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section - Enhanced */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-blue-50/30 to-transparent">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl sm:text-6xl font-bold mb-4 text-gray-900">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to manage, measure, and improve your team's performance, wellness, and growth.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              const Illustration = feature.illustration;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                  whileHover={{ y: -15, boxShadow: "0 30px 60px rgba(0, 0, 0, 0.15)" }}
                  className="group relative overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg hover:shadow-2xl transition-all duration-300"
                >
                  {/* Gradient background on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

                  <div className="relative p-8">
                    {/* Icon Container */}
                    <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:shadow-xl transition-all`}>
                      <Icon size={32} className="text-white" />
                    </div>

                    {/* Illustration */}
                    <div className="mb-6 opacity-60 group-hover:opacity-100 transition-opacity">
                      <Illustration />
                    </div>

                    {/* Content */}
                    <h3 className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text transition-all">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed mb-4">{feature.description}</p>

                    {/* Learn More Link */}
                    <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all">
                      <span>Learn more</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">Loved by Teams Worldwide</h2>
            <p className="text-xl text-gray-600">See what our customers have to say</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15 }}
                className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-xl transition-all"
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 shadow-lg">
                    <img
                      src={testimonial.avatarUrl}
                      alt={`${testimonial.name} profile`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                    <p className="text-xs text-blue-600 font-semibold">{testimonial.company}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-yellow-400">★</span>
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed italic">"{testimonial.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-4xl p-12 sm:p-16 text-center text-white overflow-hidden relative shadow-2xl"
          >
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
            </div>
            <div className="relative z-10">
              <motion.h2 
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                className="text-4xl sm:text-5xl font-bold mb-6"
              >
                Ready to Transform Your Workplace?
              </motion.h2>
              <p className="text-lg opacity-95 mb-8 max-w-2xl mx-auto">
                Join thousands of companies already using WellNex to create a healthier, more productive, and happier workplace.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onSignupClick}
                className="px-10 py-4 bg-white text-blue-600 font-bold rounded-full flex items-center justify-center gap-2 mx-auto shadow-xl hover:shadow-2xl transition-all"
              >
                Get Started Free <ArrowRight size={20} />
              </motion.button>
              <p className="text-sm opacity-90 mt-6">No credit card required • 14-day free trial • Cancel anytime</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className="font-bold text-white mb-4">Product</h3>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition">Features</a></li>
                <li><a href="#" className="hover:text-white transition">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
                <li><a href="#" className="hover:text-white transition">Updates</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4">Company</h3>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
                <li><a href="#" className="hover:text-white transition">Press</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4">Resources</h3>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition">Support</a></li>
                <li><a href="#" className="hover:text-white transition">Community</a></li>
                <li><a href="#" className="hover:text-white transition">API</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-4">Legal</h3>
              <ul className="space-y-3 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">Compliance</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center text-gray-400 text-sm">
            <div className="flex items-center gap-3 mb-4 sm:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">W</span>
              </div>
              <p>&copy; 2024 WellNex. All rights reserved.</p>
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition">Twitter</a>
              <a href="#" className="hover:text-white transition">LinkedIn</a>
              <a href="#" className="hover:text-white transition">GitHub</a>
              <a href="#" className="hover:text-white transition">Discord</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};