import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatePresence } from 'framer-motion';
import { Pencil, Shield, Trash2, UserPlus, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const RoleBadge = ({ role }) => {
  const cfg =
    role === 'admin'
      ? { bg: 'bg-primary-50', text: 'text-primary-900', border: 'border-primary-100', label: 'admin' }
      : { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100', label: 'staff' };
  return (
    <span className={`status-badge ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      {cfg.label}
    </span>
  );
};

const EditUserModal = ({ open, item, onClose, onSaved, onDeleted }) => {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: item?.fullName || '',
    role: item?.role || 'staff',
    isVerified: !!item?.isVerified,
  });

  useEffect(() => {
    setForm({
      fullName: item?.fullName || '',
      role: item?.role || 'staff',
      isVerified: !!item?.isVerified,
    });
  }, [item]);

  const save = async () => {
    if (!item?._id) return;
    setSaving(true);
    try {
      const res = await api.patch(`/admin/users/${item._id}`, {
        fullName: form.fullName.trim(),
        role: form.role,
        isVerified: form.isVerified,
      });
      toast.success('User updated');
      onSaved?.(res.data.user);
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!item?._id) return;
    const ok = window.confirm('Delete this user permanently?');
    if (!ok) return;
    setSaving(true);
    try {
      await api.delete(`/admin/users/${item._id}`);
      toast.success('User deleted');
      onDeleted?.(item._id);
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && !!item && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-primary-950/25 backdrop-blur-sm z-[200]"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-4"
          >
            <div className="admin-card p-0 overflow-hidden w-full max-w-2xl">
              <div className="p-8 border-b border-gray-100 flex items-start justify-between gap-6 bg-white">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary-900 text-primary-500 flex items-center justify-center shadow-lg shadow-primary-900/20">
                    <Pencil size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-primary-900">
                      Edit Admin / Staff
                    </p>
                    <p className="text-sm font-bold text-gray-500 mt-1">{item.email}</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="p-8 bg-white space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-2">
                      Full name
                    </label>
                    <input
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="mt-2 w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5"
                      disabled={saving}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest ml-2">
                      Role
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                      className="mt-2 w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
                      disabled={saving}
                    >
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-3 select-none">
                  <input
                    type="checkbox"
                    checked={form.isVerified}
                    onChange={(e) => setForm((p) => ({ ...p, isVerified: e.target.checked }))}
                    disabled={saving}
                  />
                  <span className="text-xs font-bold text-gray-600">Verified / Active</span>
                </label>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={save}
                    disabled={saving}
                    className="flex-1 bg-primary-900 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-xl shadow-primary-900/20 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    Save changes
                  </button>
                  <button
                    onClick={del}
                    disabled={saving}
                    className="flex-1 bg-red-600 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const UserManagement = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'staff',
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setItems(res.data.users || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const stats = useMemo(() => {
    const admins = items.filter((x) => x.role === 'admin').length;
    const staff = items.filter((x) => x.role === 'staff').length;
    return { total: items.length, admins, staff };
  }, [items]);

  const onCreate = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.password.trim()) {
      toast.error('Please fill all required fields');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/admin/users', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      toast.success('User created');
      setForm({ fullName: '', email: '', password: '', role: 'staff' });
      setItems((prev) => [res.data.user, ...prev]);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create user');
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="admin-card p-10 bg-white">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
          Access denied
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10 fade-in pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-primary-900 uppercase tracking-tighter">
            Admin & Staff Management
          </h1>
          <p className="text-primary-600 font-bold uppercase text-[10px] tracking-[0.3em] mt-2 flex items-center gap-2">
            <Shield size={12} />
            Create and manage Admin / Staff access
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-6 py-4 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Total</p>
            <p className="text-2xl font-black text-primary-900">{stats.total}</p>
          </div>
          <div className="px-6 py-4 rounded-[2rem] bg-primary-50 border border-primary-100 shadow-sm">
            <p className="text-[9px] font-black text-primary-700 uppercase tracking-widest">Admins</p>
            <p className="text-2xl font-black text-primary-900">{stats.admins}</p>
          </div>
          <div className="px-6 py-4 rounded-[2rem] bg-gray-50 border border-gray-100 shadow-sm">
            <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Staff</p>
            <p className="text-2xl font-black text-gray-900">{stats.staff}</p>
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="admin-card p-8 bg-white">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 rounded-2xl bg-primary-50 text-primary-900">
            <UserPlus size={18} />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-primary-900">Create User</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">
              Admin only
            </p>
          </div>
        </div>

        <form onSubmit={onCreate} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4">
            <input
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5"
              placeholder="Full name"
              disabled={saving}
              required
            />
          </div>
          <div className="lg:col-span-3">
            <input
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5"
              placeholder="Email"
              disabled={saving}
              required
              type="email"
            />
          </div>
          <div className="lg:col-span-3">
            <input
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5"
              placeholder="Temporary password"
              disabled={saving}
              required
              type="password"
              minLength={8}
            />
          </div>
          <div className="lg:col-span-2">
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
              disabled={saving}
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="lg:col-span-12 flex items-center justify-between gap-4 mt-2">
            <button
              type="button"
              onClick={fetchUsers}
              className="px-6 py-4 rounded-2xl bg-white border border-gray-100 text-primary-900 font-black uppercase tracking-widest text-[10px] hover:bg-gray-50 transition-all"
              disabled={saving}
            >
              Refresh
            </button>
            <button
              type="submit"
              className="px-8 py-4 rounded-2xl bg-primary-900 text-white font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-xl shadow-primary-900/20 disabled:opacity-60"
              disabled={saving}
            >
              Create
            </button>
          </div>
        </form>
      </motion.div>

      <div className="admin-card bg-white overflow-hidden">
        <div className="p-8 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-gray-50 text-primary-900">
              <Users size={18} />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-primary-900">Admin / Staff</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Name</th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Email</th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Role</th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-10">
                    <div className="flex items-center justify-center gap-3 text-primary-600">
                      <span className="w-5 h-5 border-2 border-primary-900 border-t-transparent rounded-full animate-spin" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Loading users...</span>
                    </div>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-10 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      No users found
                    </p>
                  </td>
                </tr>
              ) : (
                items.map((u) => (
                  <tr
                    key={u._id || u.id}
                    className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer"
                    onClick={() => setSelected({ ...u, _id: u._id || u.id })}
                  >
                    <td className="p-5">
                      <p className="font-black text-primary-900 text-sm">{u.fullName}</p>
                    </td>
                    <td className="p-5">
                      <p className="text-sm font-bold text-gray-500">{u.email}</p>
                    </td>
                    <td className="p-5">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="p-5">
                      <p className="text-xs font-bold text-gray-500">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EditUserModal
        open={!!selected}
        item={selected}
        onClose={() => setSelected(null)}
        onSaved={(updated) => {
          setItems((prev) =>
            prev.map((x) => ((x._id || x.id) === (updated.id || updated._id) ? { ...x, ...updated, _id: x._id || x.id } : x))
          );
        }}
        onDeleted={(id) => {
          setItems((prev) => prev.filter((x) => (x._id || x.id) !== id));
        }}
      />
    </div>
  );
};

export default UserManagement;

