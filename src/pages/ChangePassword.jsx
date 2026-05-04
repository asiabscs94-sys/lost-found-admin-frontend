import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, Shield, ArrowLeft, CheckCircle2, Key, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast, { Toaster } from 'react-hot-toast';
import api from '../api/axios';
import { motion } from 'framer-motion';

const ChangePassword = () => {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [user, authLoading, navigate]);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error('Passwords do not match');
        }
        setLoading(true);
        try {
            const res = await api.put('/auth/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            if (res.data.success) {
                toast.success('Security credentials updated!');
                navigate('/profile');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Security update failed');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="min-h-screen bg-primary-950 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-12 px-4">
            <Toaster position="top-right" />
            <div className="mb-8">
                <button
                    onClick={() => navigate('/profile')}
                    className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-100 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-400 hover:text-primary-900 hover:border-primary-200 transition-all"
                >
                    <ArrowLeft size={16} />
                    Back to Profile
                </button>
            </div>

            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-[3rem] shadow-xl border border-gray-100 p-12"
            >
                <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-50 rounded-2xl text-primary-900">
                            <Key size={24} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Security Update</h3>
                            <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.2em]">Password Re-Authorization</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-8">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">Current Password</label>
                            <input 
                                type="password" required
                                value={passwordData.currentPassword}
                                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">New Command Password</label>
                            <input 
                                type="password" required
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-1">Confirm Identity Key</label>
                            <input 
                                type="password" required
                                value={passwordData.confirmPassword}
                                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all shadow-inner"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-6 bg-primary-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] hover:bg-black transition-all shadow-2xl shadow-primary-900/30 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>
                            <Shield size={18} />
                            Update Credentials
                        </>}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default ChangePassword;
