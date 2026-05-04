import React, { useState, useEffect } from 'react';
import { 
    Search, ExternalLink, ShieldCheck, CheckCircle2, 
    XCircle, FileText, User, Calendar, ArrowUpRight,
    Eye, MoreVertical, Filter, Clock, X, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useLocation } from 'react-router-dom';

const normalizeText = (text) =>
    (text || '')
        .toString()
        .toLowerCase()
        .replace(/[\r\n]+/g, ' ')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

const computeTextMatchScore = (a, b) => {
    const na = normalizeText(a);
    const nb = normalizeText(b);
    if (!na || !nb) return 0;

    const ta = new Set(na.split(' ').filter((w) => w.length >= 3));
    const tb = new Set(nb.split(' ').filter((w) => w.length >= 3));
    if (ta.size === 0 || tb.size === 0) return 0;

    let intersection = 0;
    for (const w of ta) {
        if (tb.has(w)) intersection += 1;
    }
    const union = ta.size + tb.size - intersection;
    const jaccard = union === 0 ? 0 : intersection / union;

    return Math.max(0, Math.min(100, Math.round(jaccard * 100)));
};

const ClaimRequests = () => {
    const location = useLocation();
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(location.state?.searchTerm || '');
    const [statusFilter, setStatusFilter] = useState(location.state?.statusFilter || 'all');
    const [terminalFilter, setTerminalFilter] = useState('all');
    const [dateFilter, setDateFilter] = useState(location.state?.date || '');
    const [selectedClaim, setSelectedClaim] = useState(null);
    const [ownershipConfirmed, setOwnershipConfirmed] = useState(false);
    const [caseDetails, setCaseDetails] = useState(null);
    const [matchScore, setMatchScore] = useState(null);
    const [matching, setMatching] = useState(false);

    useEffect(() => {
        fetchClaims();
    }, []);

    useEffect(() => {
        const loadCaseDetails = async () => {
            if (!selectedClaim?.trackingId) {
                setCaseDetails(null);
                setMatchScore(null);
                setOwnershipConfirmed(false);
                return;
            }

            setMatching(true);
            try {
                // Uses public tracking endpoint to retrieve stored case description (admin/item side).
                const res = await api.get(`/track-item/${selectedClaim.trackingId}`);
                const item = res.data?.item;
                setCaseDetails(item || null);

                const userDesc = selectedClaim.matchingDescription || '';
                const adminDesc = item?.description || '';
                setMatchScore(computeTextMatchScore(userDesc, adminDesc));
            } catch (e) {
                setCaseDetails(null);
                setMatchScore(null);
            } finally {
                setMatching(false);
            }
        };

        loadCaseDetails();
    }, [selectedClaim]);

    const fetchClaims = async () => {
        try {
            const res = await api.get('/claims');
            if (res.data.success) {
                setClaims(res.data.claims || []);
            }
        } catch (err) {
            toast.error('Failed to load claim intelligence');
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        if (action === 'approved' && !ownershipConfirmed) {
            toast.error('Please confirm ownership verification first');
            return;
        }

        if (action === 'approved') {
            const score = matchScore ?? 0;
            const isOkMatch = score >= 55;
            if (!isOkMatch) {
                toast.error(`Description match is low (${score}%). Please review evidence before approving.`);
                return;
            }
            toast.success(`Description match OK (${score}%). You can approve.`);
        }

        try {
            const res = await api.put(`/claims/${id}`, { status: action });
            if (res.data.success) {
                toast.success(`Claim ${action} successfully`);
                fetchClaims();
                setSelectedClaim(null);
                setOwnershipConfirmed(false);
                setCaseDetails(null);
                setMatchScore(null);
            }
        } catch (error) {
            toast.error('Operation failed');
        }
    };

    const handleDeleteCase = async (claimId, trackingId) => {
        if (!claimId) return;
        if (!window.confirm('Are you sure you want to delete this case?')) return;

        try {
            const res = await api.delete(`/claims/${claimId}/case`);
            if (res.data.success) {
                toast.success('Case deleted successfully');
                fetchClaims();
                setSelectedClaim(null);
                setOwnershipConfirmed(false);
                setCaseDetails(null);
                setMatchScore(null);
            }
        } catch (error) {
            toast.error('Failed to delete case');
        }
    };

    const scoreBadge = (score) => {
        if (score === null || score === undefined) return { label: '—', cls: 'bg-gray-100 text-gray-500 border-gray-200' };
        if (score >= 75) return { label: `${score}% Strong Match`, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
        if (score >= 55) return { label: `${score}% Possible Match`, cls: 'bg-amber-50 text-amber-700 border-amber-200' };
        return { label: `${score}% Low Match`, cls: 'bg-red-50 text-red-700 border-red-200' };
    };

    const filteredClaims = claims.filter(claim => {
        const matchesSearch = (claim.trackingId?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                            (claim.matchingDescription?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
        
        let matchesDate = true;
        if (dateFilter && claim.createdAt) {
            try {
                const claimDate = new Date(claim.createdAt).toISOString().split('T')[0];
                matchesDate = claimDate === dateFilter;
            } catch (err) {
                matchesDate = false;
            }
        }

        return matchesSearch && matchesStatus && matchesDate;
    });

    const totalClaims = claims.length;
    const pendingCount = claims.filter((c) => c.status === 'pending').length;
    const approvedCount = claims.filter((c) => c.status === 'approved').length;
    const rejectedCount = claims.filter((c) => c.status === 'rejected').length;

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="w-16 h-16 border-4 border-primary-900 border-t-primary-500 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Accessing Secure Vault...</p>
        </div>
    );

    return (
        <div className="space-y-10 fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-primary-900 uppercase tracking-tighter">Verification Queue</h1>
                    <p className="text-primary-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-2 flex items-center gap-2">
                        <ShieldCheck size={12} />
                        Property Claim Authentication Protocols
                    </p>
                </div>
            </div>

            {/* Advanced Filters */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-400 group-focus-within:text-primary-900 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search Tracking ID or Description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-primary-900 placeholder:text-primary-600/50 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3 shadow-inner group">
                            <Calendar size={16} className="text-primary-600" />
                            <div className="flex flex-col">
                                <span className="text-[8px] font-black text-primary-400 uppercase tracking-widest leading-none mb-1">Filter Date</span>
                                <input 
                                    type="date" 
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                    className="bg-transparent text-[10px] font-black uppercase outline-none text-primary-900 cursor-pointer"
                                />
                            </div>
                            {dateFilter && (
                                <button onClick={() => setDateFilter('')} className="p-1 hover:bg-gray-200 rounded-full transition-colors"><X size={12}/></button>
                            )}
                        </div>
                        <select 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending Review</option>
                            <option value="approved">Verified</option>
                            <option value="rejected">Rejected</option>
                        </select>
                        <select 
                            value={terminalFilter}
                            onChange={(e) => setTerminalFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
                        >
                            <option value="all">All Terminals</option>
                            <option value="T1">Terminal 1</option>
                            <option value="T2">Terminal 2</option>
                        </select>
                        <button className="bg-white border border-gray-100 p-4 rounded-2xl text-primary-400 hover:text-primary-900 transition-all shadow-sm">
                            <Filter size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Stats Summary */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <SummaryCard label="Pending" value={pendingCount} color="text-amber-600" bg="bg-amber-50" icon={Clock} />
                    <SummaryCard label="Verified" value={approvedCount} color="text-emerald-600" bg="bg-emerald-50" icon={CheckCircle2} />
                    <SummaryCard label="Rejected" value={rejectedCount} color="text-red-600" bg="bg-red-50" icon={XCircle} />
                </div>

                {/* Table Area */}
                <div className="lg:col-span-3 admin-card bg-white overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-primary-600 uppercase tracking-[0.3em]">
                                <tr>
                                    <th className="px-10 py-8">Case Reference</th>
                                    <th className="px-10 py-8">Claimant Evidence</th>
                                    <th className="px-10 py-8">Submission Data</th>
                                    <th className="px-10 py-8">Authentication</th>
                                    <th className="px-10 py-8 text-right">Strategic Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredClaims.map((claim) => (
                                    <tr key={claim._id} className="group hover:bg-primary-50/20 transition-all duration-300">
                                        <td className="px-10 py-10">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-primary-900 text-white rounded-xl shadow-lg shadow-primary-900/20">
                                                    <FileText size={16} />
                                                </div>
                                                <div>
                                                    <span className="font-mono text-xs font-black text-primary-900 tracking-widest uppercase block mb-1">
                                                        {claim.trackingId}
                                                    </span>
                                                    <span className="text-[10px] text-primary-400 font-bold uppercase tracking-widest">ID Verified</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-10">
                                            <div className="max-w-xs">
                                                <p className="text-sm font-bold text-primary-900 leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all duration-500">
                                                    {claim.matchingDescription}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-10 py-10">
                                            <div className="flex items-center gap-3 text-primary-400">
                                                <Calendar size={14} />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">
                                                    {new Date(claim.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-10">
                                            <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm flex items-center gap-2 w-fit ${
                                                claim.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                claim.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                'bg-red-50 text-red-600 border-red-100'
                                            }`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${claim.status === 'pending' ? 'bg-amber-500 animate-pulse' : claim.status === 'approved' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                                                {claim.status}
                                            </span>
                                        </td>
                                        <td className="px-10 py-10 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <button 
                                                    onClick={() => setSelectedClaim(claim)}
                                                    className="inline-flex items-center gap-2 bg-white border border-gray-100 text-primary-900 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all shadow-sm"
                                                >
                                                    <Eye size={14} />
                                                    <span>Details</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCase(claim._id, claim.trackingId)}
                                                    className="p-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all shadow-lg shadow-gray-900/20"
                                                    title="Delete Case"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                                {claim.status === 'pending' && (
                                                    <div className="flex items-center gap-2">
                                                        <button 
                                                            onClick={() => handleAction(claim._id, 'approved')}
                                                            className="p-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                                                        >
                                                            <CheckCircle2 size={18} />
                                                        </button>
                                                        <button 
                                                            onClick={() => handleAction(claim._id, 'rejected')}
                                                            className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
                                                        >
                                                            <XCircle size={18} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Detailed View Modal */}
            <AnimatePresence>
                {selectedClaim && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedClaim(null)}
                            className="fixed inset-0 bg-primary-900/20 backdrop-blur-sm z-[100]"
                        />
                        <motion.div 
                            initial={{ x: '100%' }} 
                            animate={{ x: 0 }} 
                            exit={{ x: '100%' }}
                            className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl z-[101] overflow-y-auto border-l border-gray-100"
                        >
                            <div className="p-12 space-y-10">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-3xl font-black text-primary-900 uppercase tracking-tighter">Claim Intelligence</h3>
                                    <button onClick={() => setSelectedClaim(null)} className="p-3 hover:bg-gray-50 rounded-2xl text-gray-400 transition-colors"><X size={24} /></button>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Tracking Reference</p>
                                        <p className="text-lg font-black text-primary-900 font-mono uppercase tracking-widest">{selectedClaim.trackingId}</p>
                                    </div>
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Current Status</p>
                                        <span className="px-3 py-1 bg-primary-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">{selectedClaim.status}</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest flex items-center gap-2">
                                        <FileText size={14} className="text-primary-500" />
                                        Evidence Description
                                    </h4>
                                    <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100 text-gray-600 font-medium leading-relaxed">
                                        {selectedClaim.matchingDescription}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest flex items-center gap-2">
                                        <ShieldCheck size={14} className="text-primary-500" />
                                        Description Match Check
                                    </h4>
                                    <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest">
                                                User vs Admin Case Description
                                            </p>
                                            <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${scoreBadge(matchScore).cls}`}>
                                                {matching ? 'Checking…' : scoreBadge(matchScore).label}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4">
                                            <div className="p-5 bg-white rounded-2xl border border-gray-100">
                                                <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Admin / Stored Case Description</p>
                                                <p className="text-sm font-bold text-primary-900 leading-relaxed">
                                                    {caseDetails?.description || (matching ? 'Loading…' : 'Not available')}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest flex items-center gap-2">
                                        <ShieldCheck size={14} className="text-primary-500" />
                                        Identity Proof (Encrypted)
                                    </h4>
                                    <div className="relative group rounded-[2rem] overflow-hidden border border-gray-100 aspect-video bg-gray-900">
                                        <img 
                                            src={`http://127.0.0.1:5000/${selectedClaim.identityProof}`} 
                                            alt="ID Proof" 
                                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                        />
                                        <a 
                                            href={`http://127.0.0.1:5000/${selectedClaim.identityProof}`} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="absolute inset-0 flex items-center justify-center bg-primary-900/40 opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
                                        >
                                            <span className="bg-white text-primary-900 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                                                <ExternalLink size={14} />
                                                Open High-Res File
                                            </span>
                                        </a>
                                    </div>
                                </div>

                                {selectedClaim.status === 'pending' && (
                                    <div className="space-y-4 pt-10">
                                        <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={ownershipConfirmed}
                                                onChange={(e) => setOwnershipConfirmed(e.target.checked)}
                                                className="w-4 h-4"
                                            />
                                            <span className="text-[11px] font-black uppercase tracking-wider text-primary-900">
                                                I confirm this is genuinely the user's product
                                            </span>
                                        </label>
                                        <div className="flex gap-4">
                                        <button 
                                            onClick={() => handleAction(selectedClaim._id, 'approved')}
                                            disabled={!ownershipConfirmed}
                                            className="flex-1 bg-emerald-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all flex items-center justify-center gap-3"
                                        >
                                            <CheckCircle2 size={18} />
                                            Verify Claim
                                        </button>
                                        <button 
                                            onClick={() => handleAction(selectedClaim._id, 'rejected')}
                                            className="flex-1 bg-red-500 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-red-500/20 hover:bg-red-600 transition-all flex items-center justify-center gap-3"
                                        >
                                            <XCircle size={18} />
                                            Reject Case
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCase(selectedClaim._id, selectedClaim.trackingId)}
                                            className="flex-1 bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-gray-900/20 hover:bg-black transition-all flex items-center justify-center gap-3"
                                        >
                                            <Trash2 size={18} />
                                            Delete Case
                                        </button>
                                        </div>
                                    </div>
                                )}

                                {selectedClaim && (
                                    <div className="pt-4">
                                        <button
                                            onClick={() => handleDeleteCase(selectedClaim._id, selectedClaim.trackingId)}
                                            className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-gray-900/20 hover:bg-black transition-all flex items-center justify-center gap-3"
                                        >
                                            <Trash2 size={18} />
                                            Delete Case
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

const SummaryCard = ({ label, value, color, bg, icon: Icon }) => (
    <div className="admin-card p-8 bg-white flex items-center justify-between border-l-4 border-l-primary-900">
        <div>
            <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-3xl font-black ${color} tracking-tighter`}>{value}</p>
        </div>
        <div className={`p-4 rounded-2xl ${bg} ${color}`}>
            <Icon size={24} />
        </div>
    </div>
);

export default ClaimRequests;
