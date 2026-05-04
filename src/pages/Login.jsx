import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, Landmark, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await login(email, password);
            if (result.success) {
                toast.success('Access Granted. Welcome to Control Center.');
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Authentication Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-primary-950 flex items-center justify-center p-4">
            <div className="absolute inset-0 opacity-20 bg-carbon-pattern" />
            
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10"
            >
                <div className="bg-primary-900 p-10 text-center text-white relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 bg-carbon-pattern" />
                    <div className="w-16 h-16 bg-primary-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-primary-500/30 relative z-10">
                        <Landmark size={32} className="text-primary-500" />
                    </div>
                    <h1 className="text-3xl font-black tracking-tighter uppercase mb-2 relative z-10">Operation Control</h1>
                    <p className="text-primary-100/60 font-bold text-xs uppercase tracking-[0.2em] relative z-10">Internal Access Only</p>
                </div>

                <form className="p-10 space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-4">
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none font-bold text-primary-900 transition-all shadow-inner"
                                placeholder="Corporate Email"
                            />
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" size={18} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-100 bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none font-bold text-primary-900 transition-all shadow-inner"
                                placeholder="Secure Password"
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-2 text-[10px] font-black text-primary-600 bg-primary-50 p-3 rounded-lg border border-primary-100">
                        <ShieldAlert size={14} />
                        <span className="uppercase tracking-widest leading-none">Activity is monitored under corporate security protocols</span>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary-900 text-white py-4 rounded-xl font-black uppercase tracking-widest hover:bg-primary-800 transition-all flex items-center justify-center space-x-3 shadow-xl shadow-primary-900/20 active:scale-[0.98]"
                    >
                        {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (
                            <>
                                <span>Sign In</span>
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default Login;
