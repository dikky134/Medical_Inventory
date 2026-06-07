import React, { useState, useEffect, useRef } from 'react';
import { useForm, Head } from '@inertiajs/react';
import Sidebar from '../../Components/Sidebar';

export default function ScanLog({ auth, recentActivities = [] }) {
    // State untuk menyimpan data alat medis yang berhasil di-scan
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [searchError, setSearchError] = useState(false);

    // Fungsi pencarian data alat medis (Bisa dikembangkan menggunakan Axios/Inertia router jika ke backend)
    const handleSearchDevice = (code) => {
        setSearchError(false);
        
        // MOCK DATA: Simulasi data dari database berdasarkan kode yang dimasukkan
        // Jika nanti menggunakan database riil, kamu bisa menggantinya dengan fetch/axios ke Laravel Controller
        const mockDatabase = {
            'MED-7742-US': {
                name: 'Lumina Ultrasound 500',
                category: 'Imaging Diagnostics',
                location: 'Floor 4, Suite 402',
                manufacturer: 'Lumina Health',
                next_service: 'Oct 24, 2026',
                status: 'OPERATIONAL',
                last_activity: 'Maintenance Check by Dr. Aris (3 days ago)'
            },
            'MED-2026-0001': {
                name: 'Defibrillator Lifepak 15',
                category: 'Emergency Resuscitation',
                location: 'Floor 1, ER Room 2',
                manufacturer: 'Physio-Control',
                next_service: 'Aug 12, 2026',
                status: 'DEGRADED',
                last_activity: 'Battery Replacement (1 week ago)'
            }
        };

        const foundDevice = mockDatabase[code.trim()];

        if (foundDevice) {
            setSelectedDevice(foundDevice);
        } else {
            setSelectedDevice(null);
            setSearchError(true);
        }
    };
    // 1. Menggunakan Helper Form bawaan Inertia.js
    const { data, setData, post, processing, reset, errors } = useForm({
        device_code: 'MED-7742-US', // Nilai default bawaan template mockup
        activity_type: 'Regular Maintenance',
        status: 'OPERATIONAL',
        notes: '',
    });

    const inputRef = useRef(null);
    const [isScannedFlash, setIsScannedFlash] = useState(false);

    // Auto-focus ke kolom Input agar handheld scanner bisa langsung menembak barcode/QR
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    // Simulasi micro-interaction flash saat tombol scanner ikon diklik
    const handleTriggerScanFlash = () => {
        setIsScannedFlash(true);
        if (inputRef.current) inputRef.current.focus();
        setTimeout(() => setIsScannedFlash(false), 300);
    };

    // Fungsi Pengiriman Form Dokumentasi Aktivitas ke Backend
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!data.device_code.trim()) return;

        post(route('activities.store'), {
            onSuccess: () => {
                // Reset form notes dan kembalikan fokus scanner setelah log berhasil dicatat
                reset('notes');
                if (inputRef.current) inputRef.current.focus();
            },
            onError: (err) => {
                console.error("Gagal mencatat log aktivitas:", err);
            }
        });
    };

    return (
        <div className="bg-[#f9f9ff] text-[#191c21] min-h-screen flex font-['Inter'] selection:bg-[#003f87]/10">
            <Head title="Scan & Log Activity | MedInventory" />

            {/* --- SIDENAVBAR ANCHOR --- */}
            <Sidebar />

            {/* --- MAIN CONTENT WRAPPER --- */}
            <main className="ml-[280px] min-h-screen flex flex-col flex-1">
                
                {/* --- TOPNAVBAR ANCHOR --- */}
                <header className="flex justify-between items-center w-full px-8 h-[64px] z-30 bg-white border-b border-[#c2c6d4]">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative w-full max-w-md">
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#424752] text-xl">search</span>
                            <input 
                                className="w-full h-10 pl-10 pr-4 bg-[#f2f3fc] border border-[#c2c6d4] rounded-lg focus:ring-2 focus:ring-[#003f87] focus:border-[#003f87] transition-all text-sm outline-none" 
                                placeholder="Search assets, locations, or IDs..." 
                                type="text"
                            />
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#ededf6] transition-colors text-[#424752]">
                            <span className="material-symbols-outlined">notifications</span>
                        </button>
                        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#ededf6] transition-colors text-[#424752]">
                            <span className="material-symbols-outlined">help</span>
                        </button>
                        <div className="h-8 w-px bg-[#c2c6d4] mx-2"></div>
                        
                        <div className="flex items-center gap-3 cursor-pointer hover:bg-[#ededf6] p-1 rounded-lg transition-colors">
                            <div className="text-right">
                                <p className="text-sm font-semibold text-[#191c21] leading-none">{auth?.user?.name || 'Marcus Thorne'}</p>
                                <p className="text-[10px] text-[#424752] uppercase tracking-wider mt-1">Chief Technology Officer</p>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-[#003f87] text-white flex items-center justify-center text-xs font-bold font-mono">
                                MT
                            </div>
                        </div>
                    </div>
                </header>

                {/* --- CONTENT CANVAS --- */}
                <section className="p-8 flex flex-col gap-6 flex-1">
                    
                    {/* Page Header */}
                    <div className="flex flex-col gap-1">
                        <h2 className="text-3xl font-bold tracking-tight text-[#191c21]">Scan & Log Activity</h2>
                        <p className="text-sm text-[#424752]">Enter or scan an Asset ID to update operational logs.</p>
                    </div>

                    {/* --- MAIN INTERACTION AREA (BENTO LAYOUT) --- */}
                    <div className="grid grid-cols-12 gap-6 items-start">
                        
                        {/* LEFT COLUMN: SEARCH & QUICK INFO */}
                        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                            
                            {/* Asset ID Search Card */}
                            <div className="bg-white border border-[#e2e8f0] p-4 rounded-xl shadow-sm flex flex-col gap-4">
                                <label className="text-xs font-bold text-[#424752] uppercase tracking-wider">ASSET SEARCH / SCAN ID</label>
                                <div className="relative">
                                    <input 
                                        ref={inputRef}
                                        id="asset-id-input"
                                        type="text" 
                                        value={data.device_code}
                                        onChange={(e) => setData('device_code', e.target.value)}
                                        
                                        // --- TAMBAHKAN LOGIKA INI ---
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault(); // Mencegah form utama submit secara tidak sengaja
                                                handleTriggerScanFlash(); // Jalankan efek lampu kilat biru
                                                
                                                // Panggil fungsi pencarian data atau submit di sini, contoh:
                                                // handleFetchDeviceDetails(data.device_code);
                                                handleSearchDevice(data.device_code);
                                            }
                                        }}
                                        // ----------------------------

                                        className={`w-full h-12 px-4 border-2 border-[#003f87] rounded-lg font-bold text-xl font-mono focus:outline-none focus:ring-0 transition-colors duration-200 ${
                                            isScannedFlash ? 'bg-[#d7e2ff]' : 'bg-white'
                                        }`} 
                                        placeholder="Enter Serial or Asset ID..."
                                    />
                                    <button 
                                        type="button"
                                        onClick={handleTriggerScanFlash}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#e7e8f0] p-2 rounded-md hover:bg-[#e1e2ea] transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-[#003f87] text-md block">barcode_scanner</span>
                                    </button>
                                </div>
                                {errors.device_code && (
                                    <p className="text-[#ba1a1a] text-xs font-semibold mt-1">{errors.device_code}</p>
                                )}
                                <p className="text-xs text-[#424752] flex items-center gap-1">
                                    <span className="material-symbols-outlined text-sm">info</span>
                                    Compatible with USB and Bluetooth peripheral scanners.
                                </p>
                            </div>

                            {/* Asset Quick Details (Conditional Preview) */}
                            <div className="bg-white border border-[#e2e8f0] rounded-xl overflow-hidden shadow-sm transition-all duration-300" id="asset-preview">
                                
                                {/* KONDISI 1: JIKA BELUM ADA DATA YANG DI-SCAN */}
                                {!selectedDevice && !searchError && (
                                    <div className="p-8 text-center flex flex-col items-center justify-center text-[#424752] min-h-[300px]">
                                        <span className="material-symbols-outlined text-5xl text-[#c2c6d4] animate-pulse">qr_code_scanner</span>
                                        <p className="text-sm font-semibold mt-4 text-[#191c21]">Menunggu Pemindaian...</p>
                                        <p className="text-xs text-[#424752] mt-1 px-4">Silakan tembak barcode alat medis atau ketik ID lalu tekan Enter untuk melihat informasi.</p>
                                    </div>
                                )}

                                {/* KONDISI 2: JIKA KODE ALAT TIDAK TERDAFTAR */}
                                {searchError && (
                                    <div className="p-8 text-center flex flex-col items-center justify-center text-[#ba1a1a] min-h-[300px] bg-[#ffdad6]/20">
                                        <span className="material-symbols-outlined text-5xl">warning</span>
                                        <p className="text-sm font-bold mt-4">Aset Tidak Ditemukan</p>
                                        <p className="text-xs text-[#424752] mt-1 px-4">Kode <span className="font-mono font-bold">{data.device_code}</span> tidak terdaftar di sistem MedInventory.</p>
                                    </div>
                                )}

                                {/* KONDISI 3: DATA BERHASIL DITEMUKAN (TAMPILKAN DETAIL KILAT) */}
                                {selectedDevice && (
                                    <>
                                        <div className="aspect-video w-full bg-[#e7e8f0] relative flex items-center justify-center text-[#424752]">
                                            <span className="material-symbols-outlined text-5xl">image_not_supported</span>
                                            
                                            {/* Status Badge Dinamis */}
                                            <div className="absolute top-4 right-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase text-white shadow-sm ${
                                                    selectedDevice.status === 'OPERATIONAL' ? 'bg-[#003f87]' :
                                                    selectedDevice.status === 'OUT OF SERVICE' ? 'bg-[#ba1a1a]' : 'bg-[#505f76]'
                                                }`}>
                                                    {selectedDevice.status}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-4 space-y-4 animate-[fadeIn_0.2s_ease-in-out]">
                                            <div>
                                                <h3 className="text-xl font-bold text-[#191c21] tracking-tight">{selectedDevice.name}</h3>
                                                <p className="text-xs text-[#424752] mt-1">{selectedDevice.category} • {selectedDevice.location}</p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="bg-[#f1f5f9] p-3 rounded-lg">
                                                    <p className="text-[10px] text-[#424752] uppercase font-bold">Manufacturer</p>
                                                    <p className="text-xs font-semibold text-[#191c21] flex justify-between items-center mt-1">
                                                        {selectedDevice.manufacturer} <span className="material-symbols-outlined text-[14px] text-[#424752]/60">lock</span>
                                                    </p>
                                                </div>
                                                <div className="bg-[#f1f5f9] p-3 rounded-lg">
                                                    <p className="text-[10px] text-[#424752] uppercase font-bold">Next Service</p>
                                                    <p className="text-xs font-semibold text-[#191c21] flex justify-between items-center mt-1">
                                                        {selectedDevice.next_service} <span className="material-symbols-outlined text-[14px] text-[#424752]/60">lock</span>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 p-3 border border-[#c2c6d4] rounded-lg bg-[#f9f9ff]">
                                                <div className="w-10 h-10 rounded-full bg-[#d0e1fb] flex items-center justify-center text-[#003f87]">
                                                    <span className="material-symbols-outlined text-md">history</span>
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs font-bold text-[#191c21] leading-tight">Last activity logged</p>
                                                    <p className="text-[11px] text-[#424752] mt-0.5">{selectedDevice.last_activity}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                            </div>

                        </div>

                        {/* RIGHT COLUMN: LOG ACTIVITY FORM */}
                        <div className="col-span-12 lg:col-span-8">
                            <div className="bg-white border border-[#e2e8f0] p-6 rounded-xl shadow-sm flex flex-col gap-6">
                                
                                <div className="flex items-center justify-between border-b border-[#c2c6d4] pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-[#0056b3] text-white rounded-lg flex items-center justify-center">
                                            <span className="material-symbols-outlined text-2xl">edit_document</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-[#191c21]">Activity Documentation</h3>
                                    </div>
                                    <span className="text-xs font-mono bg-[#f2f3fc] px-2 py-1 border rounded text-[#424752]">Session ID: #LOG-88219-X</span>
                                </div>

                                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
                                    
                                    {/* Activity Type */}
                                    <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
                                        <label className="text-xs font-bold text-[#191c21]">Activity Type</label>
                                        <select 
                                            value={data.activity_type}
                                            onChange={(e) => setData('activity_type', e.target.value)}
                                            className="h-12 border border-[#c2c6d4] rounded-lg bg-white px-4 text-sm focus:ring-2 focus:ring-[#003f87] focus:border-[#003f87]"
                                        >
                                            <option value="Regular Maintenance">Regular Maintenance</option>
                                            <option value="Emergency Repair">Emergency Repair</option>
                                            <option value="Software Update">Software Update</option>
                                            <option value="Sterilization Cycle">Sterilization Cycle</option>
                                            <option value="Relocation / Transfer">Relocation / Transfer</option>
                                            <option value="End of Service Life">End of Service Life</option>
                                        </select>
                                    </div>

                                    {/* Reported By */}
                                    <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
                                        <label className="text-xs font-bold text-[#191c21]">Technician / Reporter</label>
                                        <div className="bg-[#f1f5f9] h-12 px-4 rounded-lg flex items-center justify-between text-sm text-[#424752] font-medium">
                                            <span>{auth?.user?.name || 'Marcus Thorne'} (Current User)</span>
                                            <span className="material-symbols-outlined text-sm">lock</span>
                                        </div>
                                    </div>

                                    {/* Operational Status Toggle Radio Buttons */}
                                    <div className="col-span-2 flex flex-col gap-3">
                                        <label className="text-xs font-bold text-[#191c21]">Post-Activity Operational Status</label>
                                        <div className="flex gap-4">
                                            
                                            <label className="flex-1 cursor-pointer">
                                                <input 
                                                    type="radio" 
                                                    name="status" 
                                                    value="OPERATIONAL"
                                                    checked={data.status === 'OPERATIONAL'}
                                                    onChange={(e) => setData('status', e.target.value)}
                                                    className="hidden peer"
                                                />
                                                <div className="flex items-center justify-center gap-2 h-12 border border-[#c2c6d4] rounded-lg peer-checked:border-[#003f87] peer-checked:bg-[#d7e2ff] peer-checked:text-[#001a40] transition-all font-semibold text-xs text-[#424752]">
                                                    <span className="material-symbols-outlined text-md">check_circle</span>
                                                    OPERATIONAL
                                                </div>
                                            </label>

                                            <label className="flex-1 cursor-pointer">
                                                <input 
                                                    type="radio" 
                                                    name="status" 
                                                    value="OUT OF SERVICE"
                                                    checked={data.status === 'OUT OF SERVICE'}
                                                    onChange={(e) => setData('status', e.target.value)}
                                                    className="hidden peer"
                                                />
                                                <div className="flex items-center justify-center gap-2 h-12 border border-[#c2c6d4] rounded-lg peer-checked:border-[#ba1a1a] peer-checked:bg-[#ffdad6] peer-checked:text-[#93000a] transition-all font-semibold text-xs text-[#424752]">
                                                    <span className="material-symbols-outlined text-md">warning</span>
                                                    OUT OF SERVICE
                                                </div>
                                            </label>

                                            <label className="flex-1 cursor-pointer">
                                                <input 
                                                    type="radio" 
                                                    name="status" 
                                                    value="DEGRADED"
                                                    checked={data.status === 'DEGRADED'}
                                                    onChange={(e) => setData('status', e.target.value)}
                                                    className="hidden peer"
                                                />
                                                <div className="flex items-center justify-center gap-2 h-12 border border-[#c2c6d4] rounded-lg peer-checked:border-[#505f76] peer-checked:bg-[#d0e1fb] peer-checked:text-[#54647a] transition-all font-semibold text-xs text-[#424752]">
                                                    <span className="material-symbols-outlined text-md">build</span>
                                                    DEGRADED
                                                </div>
                                            </label>

                                        </div>
                                    </div>

                                    {/* Notes Area */}
                                    <div className="col-span-2 flex flex-col gap-2">
                                        <label className="text-xs font-bold text-[#191c21]">Activity Notes & Observations</label>
                                        <textarea 
                                            value={data.notes}
                                            onChange={(e) => setData('notes', e.target.value)}
                                            className="w-full p-4 border border-[#c2c6d4] rounded-lg focus:ring-2 focus:ring-[#003f87] focus:border-[#003f87] text-sm" 
                                            placeholder="Describe the work performed, any parts replaced, or specific anomalies observed..." 
                                            rows="4"
                                        />
                                    </div>

                                    {/* Attachments (Mock Interface) */}
                                    <div className="col-span-2 border-2 border-dashed border-[#c2c6d4] rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-[#424752] hover:bg-[#ededf6] transition-colors cursor-pointer">
                                        <span className="material-symbols-outlined text-4xl">upload_file</span>
                                        <p className="text-xs font-bold">Drag and drop diagnostic reports or photos</p>
                                        <p className="text-[10px] text-[#424752]/70">Supports JPG, PNG, PDF (Max 10MB)</p>
                                    </div>

                                    {/* Form Actions */}
                                    <div className="col-span-2 flex justify-end gap-3 pt-4 border-t border-[#c2c6d4] mt-2">
                                        <button 
                                            type="button"
                                            onClick={() => reset()}
                                            className="px-6 h-12 border border-[#727784] text-[#424752] rounded-lg text-xs font-bold hover:bg-[#e7e8f0] transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type="submit"
                                            disabled={processing || !data.device_code.trim()}
                                            className="px-8 h-12 bg-[#003f87] text-white rounded-lg text-xs font-bold shadow-md hover:bg-[#0056b3] hover:shadow-lg transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            {processing ? 'Saving...' : 'Confirm & Log Activity'}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>

                    </div>
                </section>

                {/* --- FOOTER STATUS BAR --- */}
                <footer className="h-10 bg-[#e7e8f0] px-8 flex items-center justify-between text-[11px] text-[#424752] border-t border-[#c2c6d4]">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> 
                            System Online
                        </span>
                        <span>Peripheral Scanner: Connected (HID-042)</span>
                    </div>
                    <div>
                        <span>V 2.4.12-PRO | © 2026 MedInventory Systems Inc.</span>
                    </div>
                </footer>

            </main>
        </div>
    );
}