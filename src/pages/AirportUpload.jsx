import React, { useState } from 'react';
import { 
    Plus, X, Package, MapPin, Building2, Plane, Camera, Upload, 
    ArrowRight, Sparkles, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';

const AirportUpload = () => {
    const [loading, setLoading] = useState(false);
    const [foundItem, setFoundItem] = useState({
        category: 'Electronics',
        locationLost: '',
        description: '',
        type: 'Airport',
        airlineName: '',
        foundBy: ''
    });
    const [foundItemImage, setFoundItemImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFoundItemImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData();
        Object.keys(foundItem).forEach(key => formData.append(key, foundItem[key]));
        if (foundItemImage) formData.append('image', foundItemImage);

        try {
            const res = await api.post('/upload-found-item', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.data.success) {
                toast.success('Item uploaded to gallery successfully');
                setFoundItem({ category: 'Electronics', locationLost: '', description: '', type: 'Airport', airlineName: '', foundBy: '' });
                setFoundItemImage(null);
                setPreviewUrl(null);
            }
        } catch (err) {
            toast.error('Failed to upload item to gallery');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-20">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-primary-900 rounded-[3rem] p-12 text-white shadow-2xl shadow-primary-900/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 rounded-full blur-[100px] -mr-32 -mt-32 opacity-20" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 bg-white/10 w-fit px-4 py-2 rounded-xl backdrop-blur-md border border-white/10">
                            <Sparkles size={16} className="text-primary-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Gallery Control</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none">
                            Airport Found <br />
                            <span className="text-primary-500">Item Upload</span>
                        </h1>
                        <p className="text-primary-200 font-medium max-w-md">
                            Upload items found at the airport terminal or in-flight directly to the public "Found Gallery" for user viewing.
                        </p>
                    </div>
                    <div className="w-24 h-24 bg-white/10 rounded-[2rem] flex items-center justify-center backdrop-blur-md border border-white/10 rotate-12">
                        <Upload size={40} className="text-white" />
                    </div>
                </div>
            </div>

            {/* Form Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <form onSubmit={handleUpload} className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-sm space-y-8">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-3">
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
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Source Type</label>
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

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Found Location</label>
                            <div className="relative group">
                                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-400 group-focus-within:text-primary-900 transition-colors" size={20} />
                                <input 
                                    type="text" required 
                                    value={foundItem.locationLost}
                                    onChange={(e) => setFoundItem({...foundItem, locationLost: e.target.value})}
                                    placeholder="e.g. Gate 5, Terminal 1 or Flight PK-301"
                                    className="w-full px-14 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                />
                            </div>
                        </div>

                        {foundItem.type === 'Airline' && (
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Airline Carrier</label>
                                <div className="relative group">
                                    <Plane className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-400 group-focus-within:text-primary-900 transition-colors" size={20} />
                                    <input 
                                        type="text" 
                                        value={foundItem.airlineName}
                                        onChange={(e) => setFoundItem({...foundItem, airlineName: e.target.value})}
                                        placeholder="e.g. Emirates, PIA, Qatar Airways..."
                                        className="w-full px-14 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Artifact Custodian (Found By)</label>
                            <input 
                                type="text" required 
                                value={foundItem.foundBy}
                                onChange={(e) => setFoundItem({...foundItem, foundBy: e.target.value})}
                                placeholder="Staff member name who secured the item"
                                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all"
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Detailed Description (This will be the title in Gallery)</label>
                            <textarea 
                                required 
                                value={foundItem.description}
                                onChange={(e) => setFoundItem({...foundItem, description: e.target.value})}
                                placeholder="Provide a clear, detailed description of the item..."
                                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-primary-900 outline-none focus:ring-4 focus:ring-primary-900/5 transition-all min-h-[120px] resize-none"
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-5 bg-primary-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <CheckCircle2 size={18} />
                                    <span>Deploy to Public Gallery</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="space-y-8">
                    <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm space-y-6">
                        <label className="text-[10px] font-black text-primary-600 uppercase tracking-widest pl-2">Item Visual</label>
                        <div 
                            onClick={() => document.getElementById('image-upload').click()}
                            className="relative aspect-square rounded-[2rem] border-2 border-dashed border-gray-100 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100/50 transition-all overflow-hidden group"
                        >
                            {previewUrl ? (
                                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                        <Camera size={32} className="text-primary-300" />
                                    </div>
                                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Click to Upload</p>
                                </>
                            )}
                            <input 
                                id="image-upload"
                                type="file" 
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                        </div>
                        <p className="text-[9px] font-medium text-gray-400 text-center px-4">
                            Upload a high-quality image of the found artifact for better identification.
                        </p>
                    </div>

                    <div className="bg-primary-50 rounded-[2.5rem] p-8 space-y-4">
                        <div className="flex items-center gap-3">
                            <AlertCircle size={18} className="text-primary-600" />
                            <h4 className="font-black text-primary-900 uppercase tracking-tight text-sm">Upload Protocol</h4>
                        </div>
                        <ul className="space-y-3">
                            {[
                                'Ensure description is accurate',
                                'Verify location found',
                                'Check image clarity',
                                'Tag appropriate category'
                            ].map((item, idx) => (
                                <li key={idx} className="flex items-center gap-3 text-xs font-bold text-primary-700">
                                    <div className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AirportUpload;
