import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
    Package, ShieldCheck, Search, Users, BarChart3, 
    PieChart as PieIcon, TrendingUp, Landmark, Plane, 
    Building2, Activity, Zap, Clock, Globe, Shield,
    Cpu, HardDrive, Database, Plus, FileText, Layout,
    ArrowRight, Calendar, X
} from 'lucide-react';
import api from '../api/axios';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
    Chart as ChartJS, CategoryScale, LinearScale, BarElement, 
    Title, Tooltip, Legend, ArcElement, PointElement, LineElement 
} from 'chart.js';

ChartJS.register(
    CategoryScale, LinearScale, BarElement, Title, 
    Tooltip, Legend, ArcElement, PointElement, LineElement
);

const DashboardOverview = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [globalSearch, setGlobalSearch] = useState('');
    const [timeframe, setTimeframe] = useState('24h');
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleGlobalSearch = (e) => {
        if (e.key === 'Enter' || e.type === 'click') {
            if (!globalSearch.trim()) return;
            
            const term = globalSearch.toLowerCase();
            // If search is a status or common claim word, go to claims
            if (term.includes('claim') || term.includes('pending') || term.includes('verified')) {
                navigate('/claims', { state: { searchTerm: globalSearch } });
            } else {
                navigate('/items', { state: { searchTerm: globalSearch } });
            }
            toast.success(`Searching for: ${globalSearch}`);
        }
    };

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await api.get(`/analytics?timeframe=${timeframe}`);
                setAnalytics(res.data);
            } catch (err) { 
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, [timeframe]);

    if (loading && !analytics) return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="w-16 h-16 border-4 border-primary-900 border-t-primary-500 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Establishing HQ Connection...</p>
        </div>
    );

    const barData = {
        labels: ['Reported', 'Found', 'Returned'],
        datasets: [{
            label: 'Operational Status',
            data: [analytics?.stats?.pending || 0, analytics?.stats?.found || 0, analytics?.stats?.returned || 0],
            backgroundColor: ['#002D56', '#00B5E2', '#10b981'],
            borderRadius: 12,
            barThickness: 40
        }]
    };

    const pieData = {
        labels: analytics?.categories?.map(c => c._id) || [],
        datasets: [{
            data: analytics?.categories?.map(c => c.count) || [],
            backgroundColor: ['#002D56', '#00B5E2', '#10b981', '#f59e0b', '#ef4444'],
            borderWidth: 0,
            hoverOffset: 20
        }]
    };

    const getLineData = () => {
        const timeSeries = analytics?.timeSeries || [];
        
        let labels = timeSeries?.map(item => {
            if (timeframe === '24h') return `${item._id}:00`;
            return item._id;
        }) || [];
        
        let data = timeSeries?.map(item => item.count) || [];

        if (timeSeries.length === 0) {
            labels = ['No Data'];
            data = [0];
        }

        return {
            labels,
            datasets: [{
                label: 'Incident Flow',
                data,
                borderColor: '#00B5E2',
                backgroundColor: 'rgba(0, 181, 226, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 4,
                pointRadius: 6,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#00B5E2',
                pointBorderWidth: 2
            }]
        };
    };

    const lineData = getLineData();

    return (
        <div className="space-y-10 fade-in pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-primary-900 uppercase tracking-tighter">Strategic Overview</h1>
                    <p className="text-primary-600 font-bold uppercase text-[10px] tracking-[0.3em] mt-2 flex items-center gap-2">
                        <Activity size={12} />
                        Real-time Infrastructure Monitoring
                    </p>
                </div>
            </div>

            {/* Quick Strategic Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button onClick={() => navigate('/items')} className="bg-primary-900 p-6 rounded-[2rem] text-white flex items-center justify-between group hover:scale-[1.02] transition-all shadow-xl shadow-primary-900/20">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/10 rounded-xl group-hover:bg-primary-500 transition-colors"><Plus size={20} /></div>
                        <span className="text-xs font-black uppercase tracking-widest text-left">New Case Artifact</span>
                    </div>
                    <ArrowRight size={20} className="opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
                <button onClick={() => navigate('/claims')} className="bg-white p-6 rounded-[2rem] border border-gray-100 flex items-center justify-between group hover:scale-[1.02] transition-all shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-50 text-primary-900 rounded-xl group-hover:bg-primary-900 group-hover:text-white transition-colors"><ShieldCheck size={20} /></div>
                        <span className="text-xs font-black uppercase tracking-widest text-primary-900 text-left">Verify Identity</span>
                    </div>
                    <ArrowRight size={20} className="text-primary-900 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
                <button onClick={() => navigate('/registry')} className="bg-white p-6 rounded-[2rem] border border-gray-100 flex items-center justify-between group hover:scale-[1.02] transition-all shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-50 text-primary-900 rounded-xl group-hover:bg-primary-900 group-hover:text-white transition-colors"><Users size={20} /></div>
                        <span className="text-xs font-black uppercase tracking-widest text-primary-900 text-left">Manage Registry</span>
                    </div>
                    <ArrowRight size={20} className="text-primary-900 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
            </div>

            {/* Advanced Global Search & Filter Bar */}
            <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col lg:flex-row gap-6 items-center">
                <div className="relative flex-1 w-full group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-400 group-focus-within:text-primary-900 transition-colors" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search for Case IDs (e.g. TR-8821), IMEIs, or Names..." 
                        value={globalSearch}
                        onChange={(e) => setGlobalSearch(e.target.value)}
                        onKeyDown={handleGlobalSearch}
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-primary-900 placeholder:text-primary-400/50 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                    />
                </div>
                <div className="flex items-center gap-4 w-full lg:w-auto">
                    <select className="flex-1 lg:flex-none bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5">
                        <option>All Terminals</option>
                        <option>Jinnah Intl (KHI)</option>
                        <option>Iqbal Intl (LHE)</option>
                        <option>Islamabad Intl (ISB)</option>
                    </select>
                    <button 
                        onClick={handleGlobalSearch}
                        className="bg-primary-900 text-white p-4 rounded-2xl shadow-lg shadow-primary-900/20 hover:scale-105 active:scale-95 transition-all"
                    >
                        <Zap size={20} fill="currentColor" />
                    </button>
                </div>
            </div>

            {/* Periodic Activity Reports */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Daily Report */}
                <div className="admin-card p-10 bg-white border border-gray-100 relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-sm font-black text-primary-900 uppercase tracking-[0.2em]">Daily Activity Report</h3>
                            <p className="text-[10px] text-primary-600 font-bold uppercase mt-1">Operational summary for today</p>
                        </div>
                        <div className="p-3 bg-primary-50 text-primary-900 rounded-xl">
                            <Calendar size={20} />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                        <div className="space-y-1">
                            <p className="text-3xl font-black text-primary-900">{analytics?.stats?.today?.reported || 0}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Items Reported</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-3xl font-black text-primary-500">{analytics?.stats?.today?.found || 0}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Items Found</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-3xl font-black text-emerald-500">{analytics?.stats?.today?.returned || 0}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Items Returned</p>
                        </div>
                    </div>
                    <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-700">
                        <Activity size={120} />
                    </div>
                </div>

                {/* Weekly Report */}
                <div className="admin-card p-10 bg-white border border-gray-100 relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-sm font-black text-primary-900 uppercase tracking-[0.2em]">Weekly Activity Report</h3>
                            <p className="text-[10px] text-primary-600 font-bold uppercase mt-1">Summary for the last 7 days</p>
                        </div>
                        <div className="p-3 bg-primary-50 text-primary-900 rounded-xl">
                            <BarChart3 size={20} />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                        <div className="space-y-1">
                            <p className="text-3xl font-black text-primary-900">{analytics?.stats?.weekly?.reported || 0}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Items Reported</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-3xl font-black text-primary-500">{analytics?.stats?.weekly?.found || 0}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Items Found</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-3xl font-black text-emerald-500">{analytics?.stats?.weekly?.returned || 0}</p>
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Items Returned</p>
                        </div>
                    </div>
                    <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-700">
                        <TrendingUp size={120} />
                    </div>
                </div>
            </div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                <StatCard 
                    label="Total Cases" 
                    value={analytics?.stats?.total} 
                    icon={Package} trend="+12%" 
                    color="text-primary-900" bg="bg-primary-50" 
                    onClick={() => navigate('/items', { state: { typeFilter: 'all' } })} 
                />
                <StatCard 
                    label="Terminal Flow" 
                    value={analytics?.stats?.airport} 
                    icon={Building2} trend="Stable" 
                    color="text-primary-500" bg="bg-primary-50" 
                    onClick={() => navigate('/items', { state: { typeFilter: 'Airport' } })} 
                />
                <StatCard 
                    label="Airline Ops" 
                    value={analytics?.stats?.airline} 
                    icon={Plane} trend="+5%" 
                    color="text-primary-900" bg="bg-primary-50" 
                    onClick={() => navigate('/items', { state: { typeFilter: 'Airline' } })} 
                />
                <StatCard 
                    label="Pending Cases" 
                    value={analytics?.stats?.pending} 
                    icon={Clock} trend="New" 
                    color="text-amber-600" bg="bg-amber-50" 
                    onClick={() => navigate('/items', { state: { statusFilter: 'Reported' } })} 
                />
                <StatCard 
                    label="Claim Requests" 
                    value={analytics?.stats?.pendingClaims} 
                    icon={ShieldCheck} trend="Action" 
                    color="text-emerald-600" bg="bg-emerald-50" 
                    onClick={() => navigate('/claims', { state: { statusFilter: 'pending' } })} 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Analytics Chart */}
                <div className="lg:col-span-2 admin-card p-10 bg-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <BarChart3 size={120} className="text-primary-900" />
                    </div>
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-sm font-black text-primary-900 uppercase tracking-[0.2em]">Operational Performance</h3>
                            <p className="text-[10px] text-primary-600 font-bold uppercase mt-1">Cross-terminal incident reporting trends</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <select 
                                value={timeframe}
                                onChange={(e) => setTimeframe(e.target.value)}
                                className="bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                            >
                                <option value="24h">Last 24 Hours (Hourly)</option>
                                <option value="7d">Last 7 Days</option>
                                <option value="30d">Last 30 Days</option>
                            </select>
                        </div>
                    </div>
                    <div className="h-80">
                        <Line data={lineData} options={{ 
                            maintainAspectRatio: false, 
                            plugins: { legend: { display: false } },
                            scales: {
                                y: { grid: { display: false }, ticks: { color: '#64748b', font: { weight: 'bold' } } },
                                x: { grid: { display: false }, ticks: { color: '#64748b', font: { weight: 'bold' } } }
                            }
                        }} />
                    </div>
                </div>

                {/* Side Status Panel */}
                <div className="admin-card p-10 bg-primary-900 text-white dashboard-gradient relative overflow-hidden group">
                    <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-10 relative z-10">Live Node Status</h3>
                    <div className="space-y-8 relative z-10">
                        <StatusNode label="Terminal 1 (Jinnah)" status="Active" icon={Globe} />
                        <StatusNode label="Terminal 2 (Iqbal)" status="Active" icon={Globe} />
                        <StatusNode label="Cargo HQ" status="Restricted" icon={Shield} />
                        <StatusNode label="Lost & Found Vault" status="Secure" icon={Landmark} />
                    </div>
                    <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary-400">
                            <span>Security Level</span>
                            <span className="text-white">Alpha-1</span>
                        </div>
                        <div className="w-full h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
                            <div className="w-[92%] h-full bg-primary-500 shadow-[0_0_10px_#00B5E2]" />
                        </div>
                    </div>
                    <Shield size={200} className="absolute -right-20 -bottom-20 text-white/5 group-hover:scale-110 transition-transform duration-700" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:flex lg:items-start gap-8">
                <div className="admin-card p-10 bg-white flex-1">
                    <h3 className="text-sm font-black text-primary-900 uppercase tracking-[0.2em] mb-10">Case Lifecycle</h3>
                    <div className="h-80">
                        <Bar data={barData} options={{ 
                            maintainAspectRatio: false, 
                            plugins: { legend: { display: false } },
                            scales: {
                                y: { grid: { display: false }, ticks: { color: '#64748b' } },
                                x: { grid: { display: false }, ticks: { color: '#64748b' } }
                            }
                        }} />
                    </div>
                </div>
                <div className="admin-card p-10 bg-white lg:w-96">
                    <h3 className="text-sm font-black text-primary-900 uppercase tracking-[0.2em] mb-10">Asset Distribution</h3>
                    <div className="h-80 flex justify-center">
                        <Pie data={pieData} options={{ 
                            maintainAspectRatio: false,
                            plugins: { 
                                legend: { 
                                    position: 'bottom', 
                                    labels: { color: '#64748b', font: { weight: 'bold', size: 10 }, usePointStyle: true, padding: 20 } 
                                } 
                            }
                        }} />
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ label, value, icon: Icon, trend, color, bg, onClick }) => (
    <motion.div 
        whileHover={{ scale: 1.02 }} 
        onClick={onClick}
        className={`admin-card p-8 group bg-white ${onClick ? 'cursor-pointer' : ''}`}
    >
        <div className="flex items-start justify-between mb-6">
            <div className={`p-4 rounded-[1.5rem] ${bg} ${color} border border-white shadow-inner group-hover:bg-primary-900 group-hover:text-white transition-all duration-500`}>
                <Icon size={28} />
            </div>
            <span className={`text-[10px] font-black px-3 py-1 rounded-full ${trend.includes('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-primary-50 text-primary-400'}`}>
                {trend}
            </span>
        </div>
        <div>
            <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-4xl font-black text-primary-900 tracking-tighter">{value || 0}</p>
        </div>
    </motion.div>
);

const HealthCard = ({ label, value, icon: Icon, color, bg }) => (
    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-6">
        <div className={`p-4 rounded-2xl ${bg} ${color}`}>
            <Icon size={24} />
        </div>
        <div>
            <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-black text-primary-900">{value}</p>
        </div>
    </div>
);

const StatusNode = ({ label, status, icon: Icon }) => (
    <div className="flex items-center justify-between group cursor-pointer">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-primary-400 group-hover:bg-white group-hover:text-primary-500 transition-all">
                <Icon size={18} />
            </div>
            <div>
                <p className="text-xs font-black tracking-tight">{label}</p>
                <p className="text-[10px] text-primary-400 font-bold uppercase tracking-widest">{status}</p>
            </div>
        </div>
        <div className={`w-2 h-2 rounded-full ${status === 'Active' || status === 'Secure' ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'}`} />
    </div>
);

export default DashboardOverview;
