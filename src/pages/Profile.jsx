import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Shield, Save, Edit2, Lock, History, Zap, ShieldCheck, Globe, X, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../api/axios';

const Profile = () => {
    const { user, updateProfile, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        phoneNumber: user?.phoneNumber || ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) {
            navigate('/login');
        }
    }, [user, authLoading, navigate]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await updateProfile(formData);
            if (res.success) {
                toast.success('Corporate Identity Updated');
                setIsEditing(false);
            } else {
                toast.error(res.message || 'Identity update failed');
            }
        } catch (error) {
            toast.error('Identity authentication error');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !user) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="w-16 h-16 border-4 border-primary-900 border-t-primary-500 rounded-full animate-spin mb-4" />
                <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Accessing Secure Node...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-12 fade-in pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform duration-700">
                    <User size={120} />
                </div>
                <div className="relative z-10">
                    <h1 className="text-5xl font-black text-primary-900 uppercase tracking-tighter">Command Profile</h1>
                    <div className="text-primary-600 font-bold uppercase text-[10px] tracking-[0.4em] mt-3 flex items-center gap-3">
                        <div className="w-8 h-[2px] bg-primary-500" />
                        Administrative Identity & Access Control
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Profile Card */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-white rounded-[3rem] shadow-xl border border-gray-100 p-10 text-center relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-2 bg-primary-900" />
                        <div className="w-32 h-32 bg-primary-900 text-primary-500 rounded-[2.5rem] flex items-center justify-center text-5xl font-black mx-auto mb-8 shadow-2xl shadow-primary-900/30 border-8 border-gray-50 group-hover:scale-105 transition-transform duration-500">
                            {user?.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-2xl font-black text-primary-900 uppercase tracking-tight">{user?.fullName}</h2>
                        <p className="text-primary-400 font-bold text-xs uppercase tracking-widest mt-2 mb-8">{user?.email}</p>
                        
                        <div className="inline-flex items-center gap-2 bg-emerald-50 px-6 py-3 rounded-full border border-emerald-100 shadow-sm">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em]">{user?.role} ACCESS</span>
                        </div>

                        <div className="mt-10 pt-10 border-t border-gray-50 grid grid-cols-2 gap-4">
                            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-[8px] font-black text-primary-400 uppercase tracking-widest mb-1">Clearance</p>
                                <p className="text-sm font-black text-primary-900 uppercase tracking-tighter">LEVEL 5</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <p className="text-[8px] font-black text-primary-400 uppercase tracking-widest mb-1">Status</p>
                                <p className="text-sm font-black text-emerald-600 uppercase tracking-tighter">ACTIVE</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Form */}
                <div className="lg:col-span-8 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-[3rem] shadow-xl border border-gray-100 p-12"
                    >
                        <div className="flex justify-between items-center mb-12">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary-50 rounded-2xl text-primary-900">
                                    <Shield size={24} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Personnel Credentials</h3>
                                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Official Identification Data</p>
                                </div>
                            </div>
                            {!isEditing && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center gap-3 px-8 py-4 bg-gray-50 text-primary-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary-900 hover:text-white transition-all shadow-sm border border-gray-100"
                                >
                                    <Edit2 size={16} />
                                    Modify Identity
                                </button>
                            )}
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-2">Official Name</label>
                                    <div className="relative">
                                        <User className="absolute left-6 top-1/2 -translate-y-1/2 text-primary-300" size={18} />
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className={`w-full pl-16 pr-6 py-5 rounded-2xl font-bold text-primary-900 border ${isEditing ? 'border-primary-900 ring-4 ring-primary-900/5 bg-white' : 'border-gray-50 bg-gray-50'} transition-all outline-none shadow-inner`}
                                            placeholder="Full Name"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-2">System Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-primary-300" size={18} />
                                        <input
                                            type="email"
                                            disabled={true}
                                            value={formData.email}
                                            className="w-full pl-16 pr-6 py-5 rounded-2xl font-bold text-primary-400 border border-gray-50 bg-gray-50 outline-none cursor-not-allowed opacity-70 shadow-inner"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-2">Secure Contact</label>
                                    <div className="relative">
                                        <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-primary-300" size={18} />
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={formData.phoneNumber}
                                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                            className={`w-full pl-16 pr-6 py-5 rounded-2xl font-bold text-primary-900 border ${isEditing ? 'border-primary-900 ring-4 ring-primary-900/5 bg-white' : 'border-gray-50 bg-gray-50'} transition-all outline-none shadow-inner`}
                                            placeholder="+92 XXX XXXXXXX"
                                        />
                                    </div>
                                </div>
                            </div>

                            {isEditing && (
                                <div className="flex gap-4 pt-6">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-grow bg-primary-900 text-white py-6 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-primary-900/30 hover:bg-black transition-all flex items-center justify-center gap-3 active:scale-95"
                                    >
                                        {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>
                                            <Zap size={18} fill="currentColor" />
                                            <span>Commit Identity Updates</span>
                                        </>}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsEditing(false);
                                            setFormData({ fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber || '' });
                                        }}
                                        className="px-10 py-6 rounded-[1.5rem] border-2 border-gray-100 font-black text-[10px] uppercase tracking-[0.2em] text-primary-400 hover:bg-gray-50 transition-all active:scale-95"
                                    >
                                        Abort
                                    </button>
                                </div>
                            )}
                        </form>
                    </motion.div>

                    {/* Security Section */}
                    <div className="bg-primary-900 rounded-[3rem] p-12 text-white relative overflow-hidden group shadow-2xl shadow-primary-900/40 border border-white/5">
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
                            <div>
                                <h4 className="text-3xl font-black uppercase tracking-tight mb-4 flex items-center gap-4">
                                    <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 shadow-inner">
                                        <Lock className="text-primary-500" size={28} />
                                    </div>
                                    <span>Access Security</span>
                                </h4>
                                <p className="text-primary-100 font-bold text-xs uppercase tracking-[0.2em] opacity-60 ml-1">Manage your encrypted command credentials</p>
                            </div>
                            <button 
                                onClick={() => navigate('/change-password')}
                                className="px-10 py-6 bg-white text-primary-900 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary-500 hover:text-white transition-all shadow-xl active:scale-95"
                            >
                                Re-Authorize Password
                            </button>
                        </div>
                        <ShieldCheck size={250} className="absolute -right-20 -bottom-20 text-white/5 group-hover:scale-110 transition-transform duration-1000" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
