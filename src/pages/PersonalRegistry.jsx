import React, { useState, useEffect } from 'react';
import { 
    Users, UserPlus, Shield, Mail, Phone, 
    MoreVertical, Zap, CheckCircle2, ShieldCheck,
    Lock, Key, Activity, Clock, X, Trash2, Package, Plane, Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';

const PersonalRegistry = () => {
    const [staff, setStaff] = useState([]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStaff, setNewStaff] = useState({ fullName: '', email: '', password: 'password123', role: 'staff' });
    const [selectedStaffItems, setSelectedStaffItems] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, itemsRes] = await Promise.all([
                api.get('/auth/users'),
                api.get('/items')
            ]);
            
            if (usersRes.data.success && itemsRes.data.success) {
                setStaff(usersRes.data.users || []);
                setItems(itemsRes.data.items || []);
            }
        } catch (error) {
            toast.error('Failed to fetch registry data');
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to revoke system access?')) {
            try {
                const res = await api.delete(`/auth/users/${id}`);
                if (res.data.success) {
                    toast.success('Access revoked');
                    fetchData();
                }
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to remove user');
            }
        }
    };

    const handleAddStaff = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/add-user', newStaff);
            if (res.data.success) {
                toast.success('New personnel onboarded');
                setIsModalOpen(false);
                setNewStaff({ fullName: '', email: '', password: 'password123', role: 'staff' });
                fetchData();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to onboard personnel');
        }
    };

    // Correlate items with staff
    const getStaffStats = (name) => {
        const staffItems = items.filter(item => item.foundBy?.toLowerCase() === name?.toLowerCase());
        const airplaneCount = staffItems.filter(i => i.type === 'Airline').length;
        const terminalCount = staffItems.filter(i => i.type === 'Airport').length;
        return { total: staffItems.length, airplane: airplaneCount, terminal: terminalCount, items: staffItems };
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="w-20 h-20 border-4 border-primary-900 border-t-primary-500 rounded-full animate-spin mb-6 shadow-2xl shadow-primary-900/20" />
            <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.4em] animate-pulse">Accessing Personal Registry...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-12 fade-in pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform duration-700">
                    <Users size={120} />
                </div>
                <div className="relative z-10">
                    <h1 className="text-5xl font-black text-primary-900 uppercase tracking-tighter">Personal Registry</h1>
                    <p className="text-primary-600 font-bold uppercase text-[10px] tracking-[0.4em] mt-3 flex items-center gap-3">
                        <div className="w-8 h-[2px] bg-primary-500" />
                        Staff Finding History & Node Operations
                    </p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="relative z-10 flex items-center gap-4 px-10 py-6 bg-primary-900 text-white rounded-[2rem] text-[11px] font-black uppercase tracking-[0.2em] hover:bg-black transition-all shadow-2xl shadow-primary-900/30 active:scale-95 group/btn"
                >
                    <div className="p-2 bg-white/10 rounded-lg group-hover/btn:bg-primary-500 transition-colors">
                        <UserPlus size={18} />
                    </div>
                    <span>Onboard Personnel</span>
                </button>
            </div>

            {/* Personnel Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {staff.map((person, i) => {
                    const stats = getStaffStats(person.fullName);
                    return (
                        <motion.div 
                            key={person._id} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="admin-card bg-white p-10 group relative overflow-hidden border border-gray-100"
                        >
                            <div className="flex items-start justify-between mb-10">
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 bg-primary-900 text-primary-500 shadow-xl rounded-[2rem] flex items-center justify-center text-3xl font-black group-hover:scale-110 transition-all duration-500 border-4 border-gray-50">
                                        {person.fullName?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <h3 className="font-black text-primary-900 uppercase text-xl tracking-tight">{person.fullName}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className={`w-1.5 h-1.5 rounded-full ${person.role === 'admin' ? 'bg-primary-500' : 'bg-emerald-500'}`} />
                                            <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.2em]">{person.role}</p>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleDelete(person._id)}
                                    className="p-3 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all shadow-sm border border-red-100"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            {/* Finding History Summary */}
                            <div className="grid grid-cols-3 gap-4 mb-8">
                                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                                    <p className="text-2xl font-black text-primary-900">{stats.total}</p>
                                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mt-1">Total Found</p>
                                </div>
                                <div className="p-5 bg-primary-50 rounded-2xl border border-primary-100 text-center">
                                    <p className="text-2xl font-black text-primary-600">{stats.airplane}</p>
                                    <div className="flex items-center justify-center gap-1 mt-1 text-primary-400">
                                        <Plane size={10} />
                                        <p className="text-[8px] font-black uppercase tracking-widest">Airplane</p>
                                    </div>
                                </div>
                                <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
                                    <p className="text-2xl font-black text-emerald-600">{stats.terminal}</p>
                                    <div className="flex items-center justify-center gap-1 mt-1 text-emerald-400">
                                        <Building2 size={10} />
                                        <p className="text-[8px] font-black uppercase tracking-widest">Terminal</p>
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={() => setSelectedStaffItems(stats.items)}
                                className="w-full py-4 border-2 border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-primary-900 hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
                            >
                                <Package size={16} />
                                View Found Item Artifacts
                            </button>
                        </motion.div>
                    );
                })}
            </div>

            {/* Finding History Modal */}
            <AnimatePresence>
                {selectedStaffItems && (
                    <div className="fixed inset-0 flex items-center justify-center z-[110] p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedStaffItems(null)}
                            className="absolute inset-0 bg-primary-950/40 backdrop-blur-md"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }} 
                            animate={{ opacity: 1, scale: 1 }} 
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl relative z-[111] overflow-hidden border border-gray-100 flex flex-col max-h-[80vh]"
                        >
                            <div className="p-10 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Staff Findings Archive</h3>
                                <button onClick={() => setSelectedStaffItems(null)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors"><X size={24} /></button>
                            </div>
                            <div className="p-10 overflow-y-auto flex-1 space-y-6">
                                {selectedStaffItems.length === 0 ? (
                                    <div className="text-center py-20 text-gray-400">
                                        <Package size={48} className="mx-auto mb-4 opacity-20" />
                                        <p className="font-black uppercase tracking-widest text-xs">No items reported by this personnel yet</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {selectedStaffItems.map(item => (
                                            <div key={item._id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-center gap-6">
                                                <div className="w-16 h-16 bg-white rounded-2xl overflow-hidden border-2 border-gray-100 flex-shrink-0">
                                                    {item.image ? (
                                                        <img src={item.image.startsWith('http') ? item.image : `http://127.0.0.1:5000/${item.image}`} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-primary-100"><Package size={24} /></div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-black text-primary-900 uppercase text-xs tracking-tight">{item.category}</p>
                                                    <p className="text-[10px] font-mono text-primary-500 font-black mt-1">{item.trackingId}</p>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        {item.type === 'Airline' ? <Plane size={12} className="text-primary-400" /> : <Building2 size={12} className="text-emerald-400" />}
                                                        <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">{item.locationLost}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Onboard Modal (from previous StaffManagement) */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-primary-950/40 backdrop-blur-md"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }} 
                            animate={{ opacity: 1, scale: 1 }} 
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="w-full max-w-lg bg-white rounded-[3rem] shadow-2xl relative z-[101] p-12 overflow-hidden border border-gray-100"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary-50 rounded-2xl text-primary-900 shadow-inner">
                                        <ShieldCheck size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">New Personnel</h3>
                                        <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.2em]">System Authorization</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400 hover:text-red-500"><X size={24} /></button>
                            </div>
                            <form onSubmit={handleAddStaff} className="space-y-8">
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">Full Name</label>
                                        <input 
                                            type="text" required value={newStaff.fullName}
                                            onChange={(e) => setNewStaff({...newStaff, fullName: e.target.value})}
                                            placeholder="Official Name" 
                                            className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">Corporate Email</label>
                                        <input 
                                            type="email" required value={newStaff.email}
                                            onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                                            placeholder="personnel@reunitedly.com" 
                                            className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">Security Key</label>
                                            <input 
                                                type="password" required value={newStaff.password}
                                                onChange={(e) => setNewStaff({...newStaff, password: e.target.value})}
                                                placeholder="••••••••"
                                                className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">System Role</label>
                                            <select 
                                                value={newStaff.role}
                                                onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                                                className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner appearance-none cursor-pointer"
                                            >
                                                <option value="staff">Staff Officer</option>
                                                <option value="admin">Administrator</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <button type="submit" className="w-full py-6 bg-primary-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] hover:bg-black transition-all shadow-2xl shadow-primary-900/30 flex items-center justify-center gap-3 active:scale-95">
                                    <Zap size={18} fill="currentColor" />
                                    Authorize Access
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PersonalRegistry;
