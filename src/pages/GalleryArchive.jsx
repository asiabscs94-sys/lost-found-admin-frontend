import React, { useState, useEffect } from 'react';
import { 
    Search, Trash2, Edit3, Package, User, MapPin, 
    Building2, Plane, Calendar, Eye, Image as ImageIcon, Sparkles, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';

const GalleryArchive = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [editData, setEditData] = useState({
        description: '',
        category: '',
        locationLost: '',
        type: ''
    });

    useEffect(() => {
        fetchGalleryItems();
    }, []);

    const fetchGalleryItems = async () => {
        try {
            // Fetching from /public-items to match exactly what is shown on the user side gallery
            // This is more reliable for syncing the two galleries
            const res = await api.get('/public-items');
            if (res.data.success) {
                setItems(res.data.items || []);
            }
        } catch (err) {
            toast.error('Failed to load gallery archive');
            console.error('Gallery fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this item from the gallery?')) {
            try {
                const res = await api.delete(`/items/${id}`);
                if (res.data.success) {
                    toast.success('Item removed from gallery');
                    fetchGalleryItems();
                }
            } catch (err) {
                toast.error('Failed to delete item');
            }
        }
    };

    const handleEditClick = (item) => {
        setSelectedItem(item);
        setEditData({
            description: item.description,
            category: item.category,
            locationLost: item.locationLost,
            type: item.type
        });
        setIsEditModalOpen(true);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put(`/items/${selectedItem.trackingId}`, editData);
            if (res.data.success) {
                toast.success('Item details updated successfully');
                setIsEditModalOpen(false);
                fetchGalleryItems();
            }
        } catch (err) {
            toast.error('Failed to update item details');
        }
    };

    const filteredItems = items.filter(item => {
        return (item.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
               (item.category?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
               (item.locationLost?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
               (item.trackingId?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    });

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="w-16 h-16 border-4 border-primary-900 border-t-primary-500 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.3em]">Loading Gallery Archive...</p>
        </div>
    );

    return (
        <div className="space-y-10 fade-in">
            {/* Header */}
            <div className="relative overflow-hidden bg-primary-900 rounded-[3rem] p-12 text-white shadow-2xl shadow-primary-900/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 rounded-full blur-[100px] -mr-32 -mt-32 opacity-20" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 bg-white/10 w-fit px-4 py-2 rounded-xl backdrop-blur-md border border-white/10">
                            <Sparkles size={16} className="text-primary-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Public Display Archive</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none">
                            Found Gallery <br />
                            <span className="text-primary-500">Inventory</span>
                        </h1>
                        <p className="text-primary-200 font-medium max-w-md">
                            View and manage all items currently displayed on the public Found Gallery page.
                        </p>
                    </div>
                    <div className="bg-white/10 p-8 rounded-[2.5rem] backdrop-blur-md border border-white/10 text-center">
                        <p className="text-4xl font-black text-white">{items.length}</p>
                        <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mt-1">Total Items</p>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-primary-400 group-focus-within:text-primary-900 transition-colors" size={20} />
                <input
                    type="text"
                    placeholder="Search gallery by description, category, or tracking ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-gray-100 rounded-[2rem] py-6 pl-16 pr-8 text-sm font-bold text-primary-900 placeholder:text-gray-400 outline-none focus:ring-4 focus:ring-primary-900/5 shadow-sm transition-all"
                />
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence>
                    {filteredItems.map((item, index) => (
                        <motion.div 
                            key={item._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="group bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-primary-900/10 transition-all duration-500"
                        >
                            <div className="relative aspect-video overflow-hidden">
                                {item.image ? (
                                    <img 
                                        src={item.image.startsWith('http') ? item.image : `http://127.0.0.1:5000/${item.image}`} 
                                        alt={item.category}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-50 flex items-center justify-center text-primary-100">
                                        <ImageIcon size={48} />
                                    </div>
                                )}
                                <div className="absolute top-4 left-4 flex flex-col gap-2">
                                    <span className="px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-lg text-[10px] font-black text-primary-900 uppercase tracking-widest shadow-sm">
                                        {item.category}
                                    </span>
                                </div>
                                <div className="absolute bottom-4 left-4">
                                    <span className="px-3 py-1.5 bg-primary-900/90 backdrop-blur-md rounded-lg text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                                        {item.type === 'Airport' ? <Building2 size={10} /> : <Plane size={10} />}
                                        {item.type}
                                    </span>
                                </div>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="space-y-3">
                                    <h3 className="text-lg font-black text-primary-900 leading-tight">
                                        {item.description}
                                    </h3>
                                    <div className="flex items-center gap-2 text-primary-500">
                                        <MapPin size={12} />
                                        <span className="text-[10px] font-black uppercase tracking-widest truncate">{item.locationLost}</span>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                                    <div className="space-y-1">
                                        <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest">Tracking ID</p>
                                        <p className="text-xs font-mono font-black text-primary-900">{item.trackingId}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => handleEditClick(item)}
                                            className="p-3 bg-primary-50 text-primary-900 rounded-xl hover:bg-primary-900 hover:text-white transition-all"
                                            title="Edit Item"
                                        >
                                            <Edit3 size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(item.trackingId)}
                                            className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                                            title="Delete Item"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {isEditModalOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            onClick={() => setIsEditModalOpen(false)}
                            className="fixed inset-0 bg-primary-950/20 backdrop-blur-sm z-[100]"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }} 
                            animate={{ opacity: 1, scale: 1, y: 0 }} 
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl z-[101] p-10"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-primary-900 uppercase tracking-tighter">Edit Gallery Item</h3>
                                <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-gray-400"><X size={20} /></button>
                            </div>

                            <form onSubmit={handleUpdate} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Category</label>
                                    <select 
                                        value={editData.category}
                                        onChange={(e) => setEditData({...editData, category: e.target.value})}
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
                                        value={editData.type}
                                        onChange={(e) => setEditData({...editData, type: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    >
                                        <option>Airport</option>
                                        <option>Airline</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Location Found</label>
                                    <input 
                                        type="text" required value={editData.locationLost}
                                        onChange={(e) => setEditData({...editData, locationLost: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Description</label>
                                    <textarea 
                                        required value={editData.description}
                                        onChange={(e) => setEditData({...editData, description: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all min-h-[120px] resize-none"
                                    />
                                </div>

                                <button type="submit" className="w-full py-5 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all mt-4 shadow-lg shadow-primary-900/20">
                                    Update Item Details
                                </button>
                            </form>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {filteredItems.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
                    <Package size={48} className="text-gray-200 mx-auto mb-4" />
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No matching items found in archive</p>
                </div>
            )}
        </div>
    );
};

export default GalleryArchive;
