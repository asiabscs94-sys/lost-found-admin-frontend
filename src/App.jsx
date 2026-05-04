import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
    LayoutDashboard, Package, ShieldCheck, Search, Users, User,
    BarChart3, Settings, LogOut, Bell, Menu, X, 
    Clock, Landmark, CheckCircle2, AlertCircle, FileText, Sparkles,
    Activity, Shield, Globe, HardDrive, Cpu, Zap, Upload,
    Image as ImageIcon, MessageSquareText, Users as UsersIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import api from './api/axios';
import { io as socketIO } from 'socket.io-client';
import DashboardOverview from './pages/DashboardOverview';
import ItemManagement from './pages/ItemManagement';
import AirportUpload from './pages/AirportUpload';
import GalleryArchive from './pages/GalleryArchive';
import ClaimRequests from './pages/ClaimRequests';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';
import Login from './pages/Login';
import FeedbackManagement from './pages/FeedbackManagement';
import UserManagement from './pages/UserManagement';
import { AuthProvider, useAuth } from './context/AuthContext';

const SidebarLink = ({ to, icon: Icon, label, sidebarOpen }) => {
    const location = useLocation();
    const active = location.pathname === to;

    return (
        <Link 
            to={to} 
            className={`sidebar-link ${active ? 'active' : ''}`}
        >
            <Icon size={22} className={`${active ? 'text-white' : 'text-primary-300'}`} />
            {sidebarOpen && (
                <span className="text-[12px] tracking-tight leading-none whitespace-nowrap">
                    {label}
                </span>
            )}
        </Link>
    );
};

const NotificationDrawer = ({ isOpen, onClose, notifications, unreadCount, onMarkAllRead, onMarkOneRead }) => {
    const navigate = useNavigate();
    const items = notifications || [];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-primary-950/20 backdrop-blur-sm z-[100]"
                    />
                    <motion.div 
                        initial={{ x: '100%' }} 
                        animate={{ x: 0 }} 
                        exit={{ x: '100%' }}
                        className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-2xl z-[101] p-8 border-l border-gray-100"
                    >
                        <div className="flex items-start justify-between mb-8 gap-4">
                            <div>
                                <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Activity Feed</h3>
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-2">
                                    {unreadCount ? `${unreadCount} unread` : 'All caught up'}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={onMarkAllRead}
                                    className="px-4 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-[10px] font-black uppercase tracking-widest text-primary-900 border border-gray-100 transition-colors"
                                >
                                    Mark all read
                                </button>
                                <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                        <div className="space-y-6">
                            {items.length === 0 ? (
                                <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                        No notifications yet
                                    </p>
                                </div>
                            ) : (
                                items.map((n) => {
                                    const when = n?.createdAt ? new Date(n.createdAt).toLocaleString() : '';
                                    const unread = !n?.isRead;
                                    return (
                                        <button
                                            key={n._id}
                                            type="button"
                                            onClick={async () => {
                                                if (unread) await onMarkOneRead?.(n._id, true);
                                                onClose();
                                                navigate('/items');
                                            }}
                                            className={`w-full text-left p-6 rounded-3xl border transition-all group ${
                                                unread
                                                    ? 'bg-primary-50 border-primary-100 hover:border-primary-200'
                                                    : 'bg-gray-50 border-gray-100 hover:border-primary-200'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start mb-2 gap-4">
                                                <div className="flex items-center gap-2">
                                                    {unread && <span className="w-2 h-2 rounded-full bg-primary-500 mt-1" />}
                                                    <p className="font-black text-primary-900 text-sm uppercase tracking-tight">
                                                        {n.title}
                                                    </p>
                                                </div>
                                                <span className="text-[10px] font-bold text-primary-500 uppercase tracking-widest whitespace-nowrap">
                                                    {when}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500 font-medium leading-relaxed">
                                                {n.message}
                                            </p>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                        <button 
                            onClick={() => {
                                onClose();
                                navigate('/items');
                            }}
                            className="w-full mt-10 py-4 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all"
                        >View All Cases</button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

const MainLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    if (!user) return <Navigate to="/login" />;

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/admin/notifications', { params: { limit: 40 } });
            setNotifications(res.data.notifications || []);
            setUnreadCount(res.data.unreadCount || 0);
        } catch (err) {
            // keep UX quiet; admin panel should not spam errors for notifications
        }
    };

    const markAllRead = async () => {
        try {
            await api.patch('/admin/notifications/mark-all-read');
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() })));
            setUnreadCount(0);
        } catch {
            toast.error('Failed to mark all as read');
        }
    };

    const markOneRead = async (id, isRead) => {
        try {
            const res = await api.patch(`/admin/notifications/${id}`, { isRead });
            setNotifications((prev) => prev.map((n) => (n._id === id ? res.data.notification : n)));
            setUnreadCount((prev) => {
                const next = isRead ? prev - 1 : prev + 1;
                return Math.max(0, next);
            });
        } catch {
            // ignore
        }
    };

    useEffect(() => {
        fetchNotifications();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const base = api?.defaults?.baseURL || 'http://localhost:5000/api';
        const socketUrl = String(base).replace(/\/api\/?$/, '');
        const socket = socketIO(socketUrl, { withCredentials: true });

        socket.on('connect', () => {
            socket.emit('join', { role: user?.role });
        });

        socket.on('notification:new', (payload) => {
            setNotifications((prev) => [payload, ...prev].slice(0, 60));
            setUnreadCount((prev) => prev + 1);
            toast.success(payload?.title || 'New notification');
        });

        return () => {
            socket.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.role]);

    return (
        <div className="flex h-screen bg-[#f8fafc] overflow-hidden font-['Inter']">
            {/* Sidebar */}
            <motion.aside 
                initial={false}
                animate={{ width: sidebarOpen ? 280 : 96 }}
                className="bg-primary-900 text-white flex-shrink-0 z-20 shadow-[20px_0_50px_rgba(0,45,86,0.1)] border-r border-white/5 flex flex-col"
            >
                <div className="p-8 flex items-center justify-between">
                    <AnimatePresence mode="wait">
                        {sidebarOpen ? (
                            <motion.div 
                                key="logo-full"
                                initial={{ opacity: 0, x: -10 }} 
                                animate={{ opacity: 1, x: 0 }} 
                                exit={{ opacity: 0, x: -10 }}
                                className="flex items-center space-x-3"
                            >
                                <button 
                                    onClick={() => window.location.href = '/'}
                                    className="flex items-center space-x-3 group" 
                                    aria-label="Go to command center"
                                >
                                    <div className="bg-gradient-to-br from-primary-900 to-primary-700 p-3 rounded-2xl group-hover:scale-110 transition-all duration-300 shadow-lg shadow-primary-900/30">
                                        <Sparkles size={26} className="text-white" />
                                    </div>
                                    <div className="leading-tight">
                                        <p className="text-2xl font-extrabold tracking-tighter text-white">
                                            RECLAIM<span className="text-primary-300">HUB</span>
                                        </p>
                                    </div>
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="logo-small"
                                initial={{ opacity: 0, scale: 0.8 }} 
                                animate={{ opacity: 1, scale: 1 }} 
                                className="mx-auto"
                            >
                                <button 
                                    onClick={() => window.location.href = '/'}
                                    className="bg-gradient-to-br from-primary-900 to-primary-700 p-3 rounded-2xl block shadow-lg shadow-primary-900/30 hover:scale-110 transition-all duration-300" 
                                    aria-label="Go to command center"
                                >
                                    <Sparkles size={26} className="text-white" />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <nav className="mt-8 px-5 space-y-3 flex-1 overflow-y-auto pb-8">
                    <SidebarLink to="/" icon={LayoutDashboard} label="Command Center" sidebarOpen={sidebarOpen} />
                    <SidebarLink to="/airport-upload" icon={Upload} label="Airport Found Upload" sidebarOpen={sidebarOpen} />
                    <SidebarLink to="/gallery-archive" icon={ImageIcon} label="Gallery Archive" sidebarOpen={sidebarOpen} />
                    <SidebarLink to="/items" icon={Package} label="Case Management" sidebarOpen={sidebarOpen} />
                    <SidebarLink to="/claims" icon={ShieldCheck} label="Claim Verification" sidebarOpen={sidebarOpen} />
                    {user?.role === 'admin' && (
                        <SidebarLink to="/user-management" icon={UsersIcon} label="Admin & Staff Management" sidebarOpen={sidebarOpen} />
                    )}
                    <SidebarLink to="/feedback" icon={MessageSquareText} label="Feedback Management" sidebarOpen={sidebarOpen} />
                </nav>

                {/* Sidebar toggle removed as requested */}
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
                <header className="h-24 bg-white/80 backdrop-blur-2xl border-b border-gray-100 flex items-center justify-between px-10 relative z-10">
                    <div className="flex items-center space-x-6">
                        {/* Status removed */}
                    </div>

                    <div className="flex items-center space-x-8">
                        <button 
                            onClick={() => navigate('/profile')}
                            className="flex items-center space-x-4 pr-8 border-r border-gray-100 group cursor-pointer"
                        >
                            <div className="text-right hidden sm:block">
                                <p className="text-primary-900 font-black text-xs uppercase tracking-tight group-hover:text-primary-500 transition-colors">{user?.fullName}</p>
                                <p className="text-primary-600 text-[10px] font-black uppercase tracking-widest opacity-100">{user?.role}</p>
                            </div>
                            <div className="w-12 h-12 bg-primary-900 text-primary-500 rounded-2xl flex items-center justify-center font-black shadow-lg shadow-primary-900/20 group-hover:scale-110 transition-transform">
                                {user?.fullName?.charAt(0)}
                            </div>
                        </button>

                        <button onClick={() => setNotifOpen(true)} className="relative p-3 bg-white hover:bg-gray-50 rounded-xl transition-all group border border-gray-100 shadow-sm">
                            <Bell size={20} className="text-primary-400 group-hover:text-primary-900" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-primary-500 border-2 border-white rounded-full text-[9px] font-black text-white flex items-center justify-center">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </button>

                        <button 
                            onClick={logout}
                            className="p-3 bg-white hover:bg-red-50 rounded-xl transition-all group border border-gray-100 shadow-sm"
                        >
                            <LogOut size={20} className="text-primary-400 group-hover:text-red-600" />
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar relative z-0">
                    <Routes>
                        <Route path="/" element={<DashboardOverview />} />
                        <Route path="/items" element={<ItemManagement />} />
                            <Route path="/airport-upload" element={<AirportUpload />} />
                            <Route path="/gallery-archive" element={<GalleryArchive />} />
                            <Route path="/claims" element={<ClaimRequests />} />
                        <Route path="/user-management" element={<UserManagement />} />
                        <Route path="/feedback" element={<FeedbackManagement />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/change-password" element={<ChangePassword />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </div>

                <NotificationDrawer
                    isOpen={notifOpen}
                    onClose={() => setNotifOpen(false)}
                    notifications={notifications}
                    unreadCount={unreadCount}
                    onMarkAllRead={markAllRead}
                    onMarkOneRead={markOneRead}
                />
            </main>
        </div>
    );
};

const AppContent = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-primary-950 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
            <Route path="/*" element={<MainLayout />} />
        </Routes>
    );
};

const App = () => {
    return (
        <Router>
            <AuthProvider>
                <AppContent />
                <Toaster position="top-right" />
            </AuthProvider>
        </Router>
    );
};

export default App;
