import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (storedUser && token) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        if (res.data.success) {
            const userData = res.data.user;
            if (userData.role === 'admin' || userData.role === 'staff') {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', JSON.stringify(userData));
                setUser(userData);
                return { success: true };
            } else {
                return { success: false, message: 'Unauthorized: Corporate Credentials Required' };
            }
        }
        return { success: false, message: 'Authentication Failed' };
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const updateProfile = async (updatedData) => {
        const res = await api.put('/auth/profile', updatedData);
        if (res.data.success) {
            const newUser = res.data.user;
            localStorage.setItem('user', JSON.stringify(newUser));
            setUser(newUser);
            return { success: true };
        }
        return { success: false, message: res.data.message };
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, updateProfile, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
