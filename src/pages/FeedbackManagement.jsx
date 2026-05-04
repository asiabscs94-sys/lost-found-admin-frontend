import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Filter, MessageSquareText, Star, X, CheckCircle2, Send, Eye, EyeOff, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const FEEDBACK_TYPES = ['Bug Report', 'Suggestion', 'Complaint', 'General Feedback'];

const StatusBadge = ({ status }) => {
  const cfg =
    status === 'resolved'
      ? { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' }
      : { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' };
  return (
    <span className={`status-badge ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      {status || 'pending'}
    </span>
  );
};

const VisibilityBadge = ({ isPublic }) => {
  const cfg = isPublic
    ? { bg: 'bg-primary-50', text: 'text-primary-900', border: 'border-primary-100', label: 'public' }
    : { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-100', label: 'private' };

  return (
    <span className={`status-badge ${cfg.bg} ${cfg.text} ${cfg.border}`}>
      {cfg.label}
    </span>
  );
};

const Stars = ({ rating }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((n) => {
      const active = n <= (rating || 0);
      return (
        <Star
          key={n}
          size={14}
          className={active ? 'text-amber-400' : 'text-gray-200'}
          fill={active ? 'currentColor' : 'none'}
        />
      );
    })}
  </div>
);

const FeedbackDetailModal = ({ feedback, onClose, onUpdated }) => {
  const [reply, setReply] = useState(feedback?.adminReply || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => setReply(feedback?.adminReply || ''), [feedback]);

  const sendReply = async () => {
    if (!reply.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }
    setSaving(true);
    try {
      const res = await api.patch(`/admin/feedback/${feedback._id}`, {
        adminReply: reply.trim(),
      });
      toast.success('Reply saved (marked as resolved)');
      onUpdated?.(res.data.feedback);
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send reply');
    } finally {
      setSaving(false);
    }
  };

  const markResolved = async () => {
    setSaving(true);
    try {
      const res = await api.patch(`/admin/feedback/${feedback._id}`, {
        status: 'resolved',
      });
      toast.success('Marked as resolved');
      onUpdated?.(res.data.feedback);
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const togglePublic = async () => {
    setSaving(true);
    try {
      const res = await api.patch(`/admin/feedback/${feedback._id}`, {
        isPublic: !feedback.isPublic,
      });
      toast.success(res.data.feedback.isPublic ? 'Made public' : 'Hidden from public');
      onUpdated?.(res.data.feedback);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update visibility');
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async () => {
    const ok = window.confirm('Delete this feedback permanently?');
    if (!ok) return;
    setSaving(true);
    try {
      await api.delete(`/admin/feedback/${feedback._id}`);
      toast.success('Feedback deleted');
      onUpdated?.({ _id: feedback._id, __deleted: true });
      onClose?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete feedback');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {!!feedback && (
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
            <div className="admin-card p-0 overflow-hidden">
              <div className="p-8 border-b border-gray-100 flex items-start justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary-900 text-primary-500 flex items-center justify-center shadow-lg shadow-primary-900/20">
                    <MessageSquareText size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-primary-900">
                      Feedback Detail
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <StatusBadge status={feedback.status} />
                      <VisibilityBadge isPublic={!!feedback.isPublic} />
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        <span>{feedback.type}</span>
                        <span className="opacity-40">•</span>
                        <span>{new Date(feedback.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <button onClick={onClose} className="p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="p-6 rounded-[2rem] bg-gray-50 border border-gray-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">From</p>
                    <p className="font-black text-primary-900">{feedback.name || 'Anonymous'}</p>
                    <p className="text-sm font-bold text-gray-500 mt-1">{feedback.email || 'No email provided'}</p>
                    <div className="mt-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Rating</p>
                      <Stars rating={feedback.rating || 0} />
                    </div>
                  </div>

                  <div className="p-6 rounded-[2rem] bg-white border border-gray-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Message</p>
                    <p className="text-sm text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">
                      {feedback.message}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-6 rounded-[2rem] bg-white border border-gray-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
                      Admin Reply
                    </p>
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      className="w-full min-h-[180px] bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5"
                      placeholder="Write a professional reply..."
                      disabled={saving}
                    />
                    <div className="flex flex-col sm:flex-row gap-3 mt-4">
                      <button
                        onClick={sendReply}
                        disabled={saving}
                        className="flex-1 bg-primary-900 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-xl shadow-primary-900/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <Send size={16} />
                        Send Reply
                      </button>
                      <button
                        onClick={markResolved}
                        disabled={saving}
                        className="flex-1 bg-emerald-600 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={16} />
                        Mark as Resolved
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 mt-3">
                      <button
                        onClick={togglePublic}
                        disabled={saving}
                        className="flex-1 bg-white border border-gray-100 text-primary-900 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-gray-50 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {feedback.isPublic ? <EyeOff size={16} /> : <Eye size={16} />}
                        {feedback.isPublic ? 'Hide' : 'Make Public'}
                      </button>
                      <button
                        onClick={deleteItem}
                        disabled={saving}
                        className="flex-1 bg-red-600 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                    {!!feedback.adminReply && (
                      <p className="mt-3 text-xs text-gray-400 font-bold">
                        This feedback already has a reply saved.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const FeedbackManagement = () => {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter !== 'all') params.type = typeFilter;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await api.get('/admin/feedback', { params });
      setItems(res.data.feedback || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, statusFilter]);

  const summary = useMemo(() => {
    const pending = items.filter((f) => f.status === 'pending').length;
    const resolved = items.filter((f) => f.status === 'resolved').length;
    return { pending, resolved, total: items.length };
  }, [items]);

  const onUpdated = (updated) => {
    if (updated?.__deleted) {
      setItems((prev) => prev.filter((x) => x._id !== updated._id));
      return;
    }
    setItems((prev) => prev.map((x) => (x._id === updated._id ? updated : x)));
  };

  return (
    <div className="space-y-10 fade-in pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-primary-900 uppercase tracking-tighter">
            Feedback Management
          </h1>
          <p className="text-primary-600 font-bold uppercase text-[10px] tracking-[0.3em] mt-2 flex items-center gap-2">
            <MessageSquareText size={12} />
            Review user feedback and close the loop
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-6 py-4 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Total</p>
            <p className="text-2xl font-black text-primary-900">{summary.total}</p>
          </div>
          <div className="px-6 py-4 rounded-[2rem] bg-amber-50 border border-amber-100 shadow-sm">
            <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest">Pending</p>
            <p className="text-2xl font-black text-amber-900">{summary.pending}</p>
          </div>
          <div className="px-6 py-4 rounded-[2rem] bg-emerald-50 border border-emerald-100 shadow-sm">
            <p className="text-[9px] font-black text-emerald-700 uppercase tracking-widest">Resolved</p>
            <p className="text-2xl font-black text-emerald-900">{summary.resolved}</p>
          </div>
        </div>
      </div>

      <div className="admin-card p-8 bg-white">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-primary-50 text-primary-900">
              <Filter size={18} />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-primary-900">
              Filters
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
            >
              <option value="all">All Types</option>
              {FEEDBACK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>

            <button
              onClick={fetchFeedback}
              className="bg-primary-900 text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-xl shadow-primary-900/20"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="admin-card bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Name / Email
                </th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Type
                </th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Message
                </th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Rating
                </th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Visibility
                </th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Status
                </th>
                <th className="text-left p-5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-10">
                    <div className="flex items-center justify-center gap-3 text-primary-600">
                      <span className="w-5 h-5 border-2 border-primary-900 border-t-transparent rounded-full animate-spin" />
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        Loading feedback...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      No feedback found for selected filters
                    </p>
                  </td>
                </tr>
              ) : (
                items.map((f) => (
                  <tr
                    key={f._id}
                    onClick={() => setSelected(f)}
                    className="border-b border-gray-100 hover:bg-gray-50/50 cursor-pointer transition-colors"
                  >
                    <td className="p-5">
                      <p className="font-black text-primary-900 text-sm">
                        {f.name || 'Anonymous'}
                      </p>
                      <p className="text-xs font-bold text-gray-400 mt-1">
                        {f.email || '—'}
                      </p>
                    </td>
                    <td className="p-5">
                      <span className="px-3 py-1.5 rounded-full bg-primary-50 text-primary-900 border border-primary-100 text-[10px] font-black uppercase tracking-widest">
                        {f.type}
                      </span>
                    </td>
                    <td className="p-5 max-w-[520px]">
                      <p className="text-sm text-gray-600 font-medium leading-relaxed">
                        {String(f.message || '').length > 140
                          ? `${String(f.message).slice(0, 140)}…`
                          : f.message}
                      </p>
                    </td>
                    <td className="p-5">
                      <Stars rating={f.rating || 0} />
                    </td>
                    <td className="p-5">
                      <VisibilityBadge isPublic={!!f.isPublic} />
                    </td>
                    <td className="p-5">
                      <StatusBadge status={f.status} />
                    </td>
                    <td className="p-5">
                      <p className="text-xs font-bold text-gray-500">
                        {new Date(f.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">
                        {new Date(f.createdAt).toLocaleTimeString()}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FeedbackDetailModal
        feedback={selected}
        onClose={() => setSelected(null)}
        onUpdated={onUpdated}
      />
    </div>
  );
};

export default FeedbackManagement;

