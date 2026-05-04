import React, { useState, useEffect } from 'react';
import { 
    Search, Filter, Trash2, Edit3, ExternalLink, 
    Package, User, MapPin, MoreVertical, ChevronDown,
    ArrowUpRight, Download, Plus, CheckCircle2, AlertCircle, X, Building2, Plane, Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useLocation } from 'react-router-dom';

const ItemManagement = () => {
    const location = useLocation();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(location.state?.searchTerm || '');
    const [selectedItems, setSelectedItems] = useState([]);
    const [typeFilter, setTypeFilter] = useState(location.state?.typeFilter || 'all');
    const [statusFilter, setStatusFilter] = useState(location.state?.statusFilter || 'all');
    const [dateFilter, setDateFilter] = useState(location.state?.date || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [newItem, setNewItem] = useState({
        fullName: '',
        email: '',
        category: 'Electronics',
        locationLost: '',
        description: '',
        type: 'Airport',
        foundBy: ''
    });

    const [foundItem, setFoundItem] = useState({
        category: 'Electronics',
        locationLost: '',
        description: '',
        type: 'Airport',
        airlineName: '',
        foundBy: ''
    });
    const [foundItemImage, setFoundItemImage] = useState(null);

    const exportToCSV = () => {
        const headers = ['Tracking ID', 'Full Name', 'Email', 'Category', 'Location', 'Type', 'Found By', 'Status', 'Date'];
        const data = filteredItems.map(item => [
            item.trackingId,
            item.fullName,
            item.email,
            item.category,
            item.locationLost,
            item.type,
            item.foundBy || 'N/A',
            item.status,
            new Date(item.createdAt).toLocaleDateString()
        ]);
        
        let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + data.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `reunitedly_audit_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        toast.success('Audit report exported successfully');
    };

    const handleAddManualCase = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/report-item', newItem);
            if (res.data.success) {
                toast.success('Manual case logged successfully');
                setIsModalOpen(false);
                setNewItem({ fullName: '', email: '', category: 'Electronics', locationLost: '', description: '', type: 'Airport', foundBy: '' });
                fetchItems();
            }
        } catch (err) {
            toast.error('Failed to log manual case');
        }
    };

    const handleUploadFoundItem = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.keys(foundItem).forEach(key => formData.append(key, foundItem[key]));
        if (foundItemImage) formData.append('image', foundItemImage);

        try {
            const res = await api.post('/upload-found-item', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.data.success) {
                toast.success('Item uploaded to gallery successfully');
                setIsUploadModalOpen(false);
                setFoundItem({ category: 'Electronics', locationLost: '', description: '', type: 'Airport', airlineName: '', foundBy: '' });
                setFoundItemImage(null);
                fetchItems();
            }
        } catch (err) {
            toast.error('Failed to upload item to gallery');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this case record?')) {
            try {
                const res = await api.delete(`/items/${id}`);
                if (res.data.success) {
                    toast.success('Case record deleted');
                    fetchItems();
                }
            } catch (err) {
                toast.error('Failed to delete case');
            }
        }
    };

    const [selectedCase, setSelectedCase] = useState(null);
    const [editableStatus, setEditableStatus] = useState('');

    useEffect(() => {
        if (selectedCase?.status) {
            setEditableStatus(selectedCase.status);
        } else {
            setEditableStatus('');
        }
    }, [selectedCase]);

    const downloadCaseReport = (item) => {
        try {
            const payload = {
                trackingId: item?.trackingId,
                caseId: item?.caseId,
                category: item?.category,
                status: item?.status,
                type: item?.type,
                locationLost: item?.locationLost,
                description: item?.description,
                reporter: {
                    fullName: item?.fullName,
                    email: item?.email,
                    phoneNumber: item?.phoneNumber
                },
                foundBy: item?.foundBy,
                airlineName: item?.airlineName,
                createdAt: item?.createdAt,
                updatedAt: item?.updatedAt,
                timeline: item?.timeline || [],
                auditLogs: item?.auditLogs || []
            };

            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `case_${item?.trackingId || 'report'}_${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            toast.success('Case report downloaded');
        } catch (e) {
            toast.error('Failed to download report');
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const res = await api.get('/items');
            setItems(res.data.items || []);
        } catch (err) {
            toast.error('Failed to load corporate records');
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.put(`/items/${id}/status`, { status });
            toast.success(`Record updated: ${status}`);
            fetchItems();
        } catch (err) {
            toast.error('Authorization required for status changes');
        }
    };

    const handleModalStatusSave = async () => {
        if (!selectedCase || !editableStatus || editableStatus === selectedCase.status) {
            setSelectedCase(null);
            return;
        }

        try {
            await api.put(`/items/${selectedCase.trackingId}/status`, { status: editableStatus });
            toast.success(`Record updated: ${editableStatus}`);
            setSelectedCase({ ...selectedCase, status: editableStatus });
            fetchItems();
            setSelectedCase(null);
        } catch (err) {
            toast.error('Failed to update case status');
        }
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = (item.trackingId?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                            (item.fullName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                            (item.category?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        const matchesType = typeFilter === 'all' || item.type === typeFilter;
        const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
        
        let matchesDate = true;
        if (dateFilter && item.createdAt) {
            try {
                const itemDate = new Date(item.createdAt).toISOString().split('T')[0];
                matchesDate = itemDate === dateFilter;
            } catch (err) {
                matchesDate = false;
            }
        }
        
        return matchesSearch && matchesType && matchesStatus && matchesDate;
    });

    const toggleSelectAll = () => {
        if (selectedItems.length === filteredItems.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(filteredItems.map(i => i.trackingId));
        }
    };

    const toggleSelectItem = (id) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter(i => i !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="w-16 h-16 border-4 border-primary-900 border-t-primary-500 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Accessing Case Repository...</p>
        </div>
    );

    return (
        <div className="space-y-10 fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-primary-900 uppercase tracking-tighter">Case Repository</h1>
                    <p className="text-primary-600 font-bold uppercase text-[10px] tracking-[0.3em] mt-2 flex items-center gap-2">
                        <Package size={12} />
                        Centralized Property Management System
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={exportToCSV}
                        className="flex items-center gap-3 px-6 py-4 bg-white border border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-primary-900 hover:border-primary-200 transition-all shadow-sm"
                    >
                        <Download size={16} />
                        Export Audit
                    </button>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-4 bg-white border border-gray-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-primary-900 hover:border-primary-200 transition-all shadow-sm"
                    >
                        <Plus size={16} />
                        Log Manual Case
                    </button>
                    <button 
                        onClick={() => setIsUploadModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-4 bg-primary-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-primary-900/20"
                    >
                        <Plus size={16} />
                        Upload Found Item
                    </button>
                </div>
            </div>

            {/* Modal for adding manual case */}
            <AnimatePresence>
                {isModalOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="fixed inset-0 bg-primary-950/20 backdrop-blur-sm z-[100]"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }} 
                            animate={{ opacity: 1, scale: 1 }} 
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl z-[101] p-10 overflow-hidden"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Manual Case Entry</h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleAddManualCase} className="space-y-6 max-h-[70vh] overflow-y-auto px-2 custom-scrollbar">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Reporter Name</label>
                                        <input 
                                            type="text" required value={newItem.fullName}
                                            onChange={(e) => setNewItem({...newItem, fullName: e.target.value})}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Email Address</label>
                                        <input 
                                            type="email" required value={newItem.email}
                                            onChange={(e) => setNewItem({...newItem, email: e.target.value})}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Category</label>
                                        <select 
                                            value={newItem.category}
                                            onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        >
                                            <option>Electronics</option>
                                            <option>Baggage</option>
                                            <option>Documents</option>
                                            <option>Jewelry</option>
                                            <option>Clothing</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Entry Type</label>
                                        <select 
                                            value={newItem.type}
                                            onChange={(e) => setNewItem({...newItem, type: e.target.value})}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        >
                                            <option>Airport</option>
                                            <option>Airline</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Location Found/Lost (Terminal/Airplane)</label>
                                    <input 
                                        type="text" required value={newItem.locationLost}
                                        onChange={(e) => setNewItem({...newItem, locationLost: e.target.value})}
                                        placeholder="e.g. Gate 5, Terminal 1 or Flight PK-301"
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Found By (Staff/Admin Name)</label>
                                    <input 
                                        type="text" required value={newItem.foundBy}
                                        onChange={(e) => setNewItem({...newItem, foundBy: e.target.value})}
                                        placeholder="Name of personnel who found the item"
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Item Description</label>
                                    <textarea 
                                        required value={newItem.description}
                                        onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all min-h-[120px] resize-none"
                                    />
                                </div>
                                <button type="submit" className="w-full py-5 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all mt-4">
                                    Log Case Artifact
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Modal for Uploading Found Item to Gallery */}
            <AnimatePresence>
                {isUploadModalOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setIsUploadModalOpen(false)}
                            className="fixed inset-0 bg-primary-950/20 backdrop-blur-sm z-[100]"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }} 
                            animate={{ opacity: 1, scale: 1 }} 
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl z-[101] p-10 overflow-hidden"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Upload Found Item</h3>
                                <button onClick={() => setIsUploadModalOpen(false)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400"><X size={20} /></button>
                            </div>
                            <form onSubmit={handleUploadFoundItem} className="space-y-6 max-h-[70vh] overflow-y-auto px-2 custom-scrollbar">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Category</label>
                                        <select 
                                            value={foundItem.category}
                                            onChange={(e) => setFoundItem({...foundItem, category: e.target.value})}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        >
                                            <option>Electronics</option>
                                            <option>Baggage</option>
                                            <option>Documents</option>
                                            <option>Jewelry</option>
                                            <option>Clothing</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Found Location Type</label>
                                        <select 
                                            value={foundItem.type}
                                            onChange={(e) => setFoundItem({...foundItem, type: e.target.value})}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        >
                                            <option value="Airport">Airport Terminal</option>
                                            <option value="Airline">Airline / Airplane</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Location Found</label>
                                    <input 
                                        type="text" required value={foundItem.locationLost}
                                        onChange={(e) => setFoundItem({...foundItem, locationLost: e.target.value})}
                                        placeholder="e.g. Gate 5, Terminal 1 or Flight PK-301"
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>
                                {foundItem.type === 'Airline' && (
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Airline Name</label>
                                        <input 
                                            type="text" value={foundItem.airlineName}
                                            onChange={(e) => setFoundItem({...foundItem, airlineName: e.target.value})}
                                            placeholder="e.g. Emirates, PIA, etc."
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                        />
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Found By</label>
                                    <input 
                                        type="text" required value={foundItem.foundBy}
                                        onChange={(e) => setFoundItem({...foundItem, foundBy: e.target.value})}
                                        placeholder="Name of staff member"
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Item Description</label>
                                    <textarea 
                                        required value={foundItem.description}
                                        onChange={(e) => setFoundItem({...foundItem, description: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all min-h-[100px] resize-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Item Image</label>
                                    <input 
                                        type="file" accept="image/*"
                                        onChange={(e) => setFoundItemImage(e.target.files[0])}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>
                                <button type="submit" className="w-full py-5 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all mt-4">
                                    Upload to Public Gallery
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Advanced Filters */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-400 group-focus-within:text-primary-900 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Scan Case ID, Reporter Name, or Category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-5 pl-14 pr-6 text-sm font-bold text-primary-900 placeholder:text-primary-600/50 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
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
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-100 rounded-2xl py-5 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
                        >
                            <option value="all">All Nodes</option>
                            <option value="Airport">Airports Only</option>
                            <option value="Airline">Airlines Only</option>
                        </select>
                        <select 
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-100 rounded-2xl py-5 px-6 text-[10px] font-black text-primary-900 uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-900/5"
                        >
                            <option value="all">All Status</option>
                            <option value="Reported">Reported</option>
                            <option value="Under Review">Reviewing</option>
                            <option value="Found">Found</option>
                            <option value="Returned">Returned</option>
                        </select>
                        <button className="bg-white border border-gray-100 p-5 rounded-3xl text-primary-400 hover:text-primary-900 transition-all shadow-sm">
                            <Filter size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Table Area */}
            <div className="admin-card bg-white relative overflow-hidden">
                <AnimatePresence>
                    {selectedItems.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="absolute top-0 inset-x-0 h-20 bg-primary-900 z-10 flex items-center justify-between px-10 text-white"
                        >
                            <div className="flex items-center gap-6">
                                <span className="text-sm font-black uppercase tracking-widest">{selectedItems.length} Cases Selected</span>
                                <div className="h-6 w-px bg-white/20" />
                                <div className="flex gap-4">
                                    <button className="text-[10px] font-black uppercase tracking-widest hover:text-primary-400 transition-colors">Bulk Update</button>
                                    <button className="text-[10px] font-black uppercase tracking-widest hover:text-red-400 transition-colors">Archive All</button>
                                </div>
                            </div>
                            <button onClick={() => setSelectedItems([])} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><X size={20} /></button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-black text-primary-600 uppercase tracking-[0.3em]">
                            <tr>
                                <th className="px-10 py-6">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                                        onChange={toggleSelectAll}
                                        className="w-5 h-5 rounded-lg border-2 border-gray-200 text-primary-900 focus:ring-primary-900 transition-all cursor-pointer"
                                    />
                                </th>
                                <th className="px-10 py-6">Case Artifact</th>
                                <th className="px-10 py-6">Reporter Identity</th>
                                <th className="px-10 py-6">Operation Node</th>
                                <th className="px-10 py-6">Workflow Status</th>
                                <th className="px-10 py-6 text-right">Strategic Control</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredItems.map((item) => (
                                <tr
                                    key={item.trackingId}
                                    onClick={() => setSelectedCase(item)}
                                    className={`group hover:bg-primary-50/20 transition-all duration-300 cursor-pointer ${selectedItems.includes(item.trackingId) ? 'bg-primary-50/40' : ''}`}
                                >
                                    <td className="px-10 py-8">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedItems.includes(item.trackingId)}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={() => toggleSelectItem(item.trackingId)}
                                            className="w-5 h-5 rounded-lg border-2 border-gray-200 text-primary-900 focus:ring-primary-900 transition-all cursor-pointer"
                                        />
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center space-x-6">
                                            <div className="w-16 h-16 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0 border-2 border-white shadow-md group-hover:scale-110 transition-transform duration-500">
                                                {item.image ? (
                                                    <img 
                                                        src={item.image.startsWith('http') ? item.image : `http://127.0.0.1:5000/${item.image}`} 
                                                        className="w-full h-full object-cover" 
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-primary-200 bg-primary-50/30">
                                                        <Package size={24} />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-black text-primary-900 uppercase text-xs tracking-tight">{item.category}</p>
                                                <p className="text-[10px] font-mono text-primary-500 font-black tracking-widest mt-1 uppercase">{item.trackingId}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-3 mb-1">
                                            <User size={14} className="text-primary-600" />
                                            <p className="font-black text-primary-900 text-sm">{item.fullName}</p>
                                        </div>
                                        <p className="text-[10px] text-primary-600 font-bold uppercase tracking-widest pl-6">{item.email}</p>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-3 mb-1 text-primary-900">
                                            {item.type === 'Airport' ? <Building2 size={14} /> : <Plane size={14} />}
                                            <p className="text-xs font-black uppercase tracking-tight">{item.type}</p>
                                        </div>
                                        <div className="flex items-center gap-3 text-primary-600 pl-6">
                                            <MapPin size={12} />
                                            <p className="text-[10px] font-bold uppercase tracking-widest truncate max-w-[150px]">{item.locationLost}</p>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="relative inline-block group/select">
                                            <select
                                                value={item.status}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={(e) => handleStatusUpdate(item.trackingId, e.target.value)}
                                                className={`appearance-none bg-white border-2 border-gray-100 rounded-[1.25rem] pl-5 pr-12 py-3 text-[10px] font-black uppercase tracking-[0.2em] outline-none focus:ring-4 focus:ring-primary-900/5 cursor-pointer shadow-sm group-hover/select:border-primary-200 transition-all ${getStatusColor(item.status)}`}
                                            >
                                                <option value="Reported">Reported</option>
                                                <option value="Under Review">Under Review</option>
                                                <option value="Found">Found</option>
                                                <option value="Ready for Claim">Ready for Claim</option>
                                                <option value="Returned">Returned</option>
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none group-hover/select:text-primary-900 transition-colors" size={14} />
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end space-x-3">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); setSelectedCase(item); }}
                                                className="p-3 text-primary-400 hover:text-primary-900 hover:bg-primary-50 rounded-2xl transition-all border border-transparent hover:border-primary-100"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleDelete(item.trackingId); }}
                                                className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all border border-transparent hover:border-red-100"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Case Intel Modal */}
            <AnimatePresence>
                {selectedCase && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedCase(null)}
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
                                    <h3 className="text-3xl font-black text-primary-900 uppercase tracking-tighter">Case Intelligence</h3>
                                    <button onClick={() => setSelectedCase(null)} className="p-3 hover:bg-gray-50 rounded-2xl text-gray-400 transition-colors"><X size={24} /></button>
                                </div>

                                {/* Summary (match table row fields) */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Case Artifact</p>
                                        <p className="text-[10px] font-mono text-primary-500 font-black tracking-widest uppercase">
                                            {selectedCase.trackingId}
                                        </p>
                                        <p className="text-lg font-black text-primary-900 uppercase mt-2">{selectedCase.category}</p>
                                    </div>
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Workflow Status</p>
                                        <p className="text-lg font-black text-primary-900 uppercase">{selectedCase.status}</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-2">
                                            {selectedCase.createdAt ? new Date(selectedCase.createdAt).toLocaleString() : '—'}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Operation Node</p>
                                        <div className="flex items-center gap-2">
                                            {selectedCase.type === 'Airport' ? <Building2 size={16} className="text-primary-900" /> : <Plane size={16} className="text-primary-900" />}
                                            <p className="text-lg font-black text-primary-900 uppercase">{selectedCase.type}</p>
                                        </div>
                                        <div className="flex items-center gap-3 text-primary-600 mt-3">
                                            <MapPin size={12} />
                                            <p className="text-[10px] font-bold uppercase tracking-widest truncate">{selectedCase.locationLost}</p>
                                        </div>
                                    </div>
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-2">Report Item</p>
                                        <p className="text-lg font-black text-primary-900 uppercase">Reported</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-2">
                                            {selectedCase.caseId ? `Case ID: ${selectedCase.caseId}` : '—'}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest flex items-center gap-2">
                                        <Package size={14} className="text-primary-500" />
                                        Artifact Visuals
                                    </h4>
                                    <div className="relative group rounded-[2rem] overflow-hidden border border-gray-100 aspect-video bg-gray-50">
                                        {selectedCase.image ? (
                                            <img 
                                                src={selectedCase.image.startsWith('http') ? selectedCase.image : `http://127.0.0.1:5000/${selectedCase.image}`} 
                                                className="w-full h-full object-cover" 
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-primary-200">
                                                <Package size={48} />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest">Reporter Dossier</h4>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                            <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-1">Full Name</p>
                                            <input
                                                type="text"
                                                value={selectedCase.fullName || ''}
                                                readOnly
                                                className="w-full bg-transparent text-primary-900 font-bold outline-none cursor-not-allowed"
                                            />
                                        </div>
                                        <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                            <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-1">Email Address</p>
                                            <input
                                                type="text"
                                                value={selectedCase.email || ''}
                                                readOnly
                                                className="w-full bg-transparent text-primary-900 font-bold outline-none truncate cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest">Case Description</h4>
                                    <textarea
                                        value={selectedCase.description || ''}
                                        readOnly
                                        className="w-full p-8 bg-gray-50 rounded-[2rem] border border-gray-100 text-gray-600 font-medium leading-relaxed resize-none min-h-[140px] outline-none cursor-not-allowed"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-black text-primary-900 uppercase tracking-widest">Edit Case Status</h4>
                                    <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-3">
                                            Only status can be changed
                                        </p>
                                        <select
                                            value={editableStatus}
                                            onChange={(e) => setEditableStatus(e.target.value)}
                                            className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 text-[11px] font-black uppercase tracking-widest text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5"
                                        >
                                            <option value="Reported">Reported</option>
                                            <option value="Under Review">Under Review</option>
                                            <option value="Found">Found</option>
                                            <option value="Ready for Claim">Ready for Claim</option>
                                            <option value="Returned">Returned</option>
                                            <option value="Archived">Archived</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-10">
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => downloadCaseReport(selectedCase)}
                                            className="w-full bg-white border border-gray-200 text-primary-900 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:border-primary-300 transition-all"
                                        >
                                            Download Case Report
                                        </button>
                                        <button
                                            onClick={handleModalStatusSave}
                                            className="w-full bg-primary-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary-900/20 hover:bg-black transition-all"
                                        >
                                            Save Status
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'Reported': return 'text-primary-900';
        case 'Under Review': return 'text-purple-600';
        case 'Found': return 'text-emerald-600';
        case 'Ready for Claim': return 'text-blue-600';
        case 'Returned': return 'text-gray-400';
        default: return 'text-primary-900';
    }
};

export default ItemManagement;
