import React, { useEffect, useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import { route } from 'ziggy-js';

export default function Dashboard({ 
    totalAssets = 0, 
    maintenanceBacklog = 0, 
    equipmentUptime = 0,
    uptimeTrend = 0, 
    highPriorityCount = 0,
    activeWardsCount = 0,
    calibrationPercentage = 88,
    recentActivities = [],    // Default array kosong mencegah error undefined
    onCallSpecialists = [],   // Default array kosong mencegah error undefined
    auth 
}) {
    const [distributionData, setDistributionData] = useState([]);

    // Logika pembantu untuk menentukan arah tren, warna, tanda plus/minus, dan nama ikon
    const isTrendingUp = uptimeTrend >= 0;
    const trendText = isTrendingUp ? `+${uptimeTrend}%` : `${uptimeTrend}%`;
    const trendColorClass = isTrendingUp ? 'text-[#059669]' : 'text-[#ba1a1a]';
    const trendIcon = isTrendingUp ? 'trending_up' : 'trending_down';

    const handleStatusChange = (technicianId, newStatus) => {
        router.post(`/technicians/${technicianId}/status`, {
            status: newStatus
        }, {
            preserveScroll: true, // Menjaga posisi scroll halaman Anda
            onSuccess: () => {
                // Memaksa komponen Inertia untuk mengambil ulang seluruh data props terbaru
                router.reload({ only: ['recentActivities', 'onCallSpecialists'] });
                console.log('Seluruh komponen dashboard berhasil disinkronkan!');
            },
            onError: (errors) => {
                console.error('Gagal memperbarui status:', errors);
            }
        });
    };

    const [tick, setTick] = useState(0);

    useEffect(() => {
        // Jalankan timer interval untuk memperbarui waktu relatif setiap 1 menit
        const timer = setInterval(() => {
            setTick((prev) => prev + 1);
        }, 60000); // 60000 ms = 1 menit

        return () => clearInterval(timer);
    }, []);

    // Mengambil data analitik ruangan secara asinkronus dari API
    useEffect(() => {
        fetch('/api/analytics/department-distribution')
            .then(res => {
                if (!res.ok) throw new Error('Network response was not ok');
                return res.json();
            })
            .then(res => {
                if (res.success && Array.isArray(res.data)) {
                    setDistributionData(res.data);
                } else {
                    setDistributionData([]);
                }
            })
            .catch(err => {
                console.error("Gagal memuat data distribusi:", err);
                setDistributionData([]); // Fallback aman jika terjadi gangguan jaringan
            });
    }, []);

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-surface">
            <Head title="Executive Dashboard" />
            
            {/* SideNavBar */}
            <Sidebar />

            {/* TopNavBar */}
            <header className="fixed top-0 right-0 left-[280px] h-[64px] bg-surface-container-lowest border-b border-outline-variant z-50 flex justify-between items-center px-8">
                <div className="flex items-center flex-grow max-w-xl">
                    <div className="relative w-full">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                        <input className="w-full pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary text-body-md outline-none" placeholder="Search assets, maintenance logs..." type="text"/>
                    </div>
                </div>
                
                {/* SEKTOR KANAN ATAS: INFORMASI SESI LOGIN */}
                <div className="flex items-center gap-3">
                    <div className="text-right hidden xl:block">
                        {/* Menampilkan Nama User dari Database, dengan Fallback jika data kosong */}
                        <p className="text-label-sm text-on-surface font-bold">
                            {auth?.user ? auth.user.name : 'Guest'}
                        </p>
                        {/* Menampilkan Role/Jabatan User dengan format uppercase */}
                        <p className="text-label-xs text-on-surface-variant uppercase tracking-wider">
                            {auth?.user ? auth.user.role : 'Staff'}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant bg-surface-container flex items-center justify-center">
                        {/* Menggunakan inisial huruf pertama jika user login ada, atau icon default */}
                        {auth?.user ? (
                            <span className="text-label-sm font-bold text-primary uppercase">
                                {auth.user.name.substring(0, 2)}
                            </span>
                        ) : (
                            <span className="material-symbols-outlined text-secondary">account_circle</span>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content Body */}
            <main className="pl-[280px] pt-[64px] min-h-screen">
                <div className="max-w-[1440px] mx-auto p-8">
                    
                    {/* Header Section */}
                    <section className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h2 className="text-headline-lg text-on-surface tracking-tight">Executive Dashboard</h2>
                            <p className="text-body-md text-on-surface-variant">Real-time oversight of hospital clinical assets and operational health.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="flex items-center gap-2 px-6 py-3 border border-outline text-on-surface rounded-lg font-label-sm hover:bg-surface-container-low transition-colors min-h-[48px]">
                                <span className="material-symbols-outlined">file_download</span> Export Report
                            </button>
                            <Link href={window.route('activity-log.scan')} className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-lg font-label-sm hover:opacity-90 transition-opacity shadow-sm min-h-[48px]">
                                <span className="material-symbols-outlined">add</span> Add Activity / Scan
                            </Link>
                        </div>
                    </section>

                    {/* KPI Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        {/* Equipment Up Time */}
                        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between w-full">
                                <div>
                                    <p className="text-label-xs text-on-surface-variant uppercase tracking-widest mb-1">Equipment Uptime</p>
                                    <h3 className="text-headline-lg text-primary">{equipmentUptime}%</h3>
                                </div>
                                <div className="p-3 bg-primary/10 rounded-lg text-primary">
                                    <span className="material-symbols-outlined">check_circle</span>
                                </div>
                            </div>
                            
                            {/* Bagian Tren Dinamis */}
                            <div className="mt-4 flex items-center gap-2">
                                <span className={`text-label-xs font-bold ${trendColorClass}`}>
                                    {trendText} from last month
                                </span>
                                <span className={`material-symbols-outlined text-[16px] ${trendColorClass}`}>
                                    {trendIcon}
                                </span>
                            </div>
                        </div>

                        {/* Maintenance Back Log */}
                        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between w-full">
                                <div>
                                    <p className="text-label-xs text-on-surface-variant uppercase tracking-widest mb-1">Maintenance Backlogs</p>
                                    <h3 className="text-headline-lg text-error">
                                        {maintenanceBacklog} <span className="text-body-md text-on-surface-variant font-normal">Pending</span>
                                    </h3>
                                </div>
                                <div className="p-3 bg-error/10 rounded-lg text-error">
                                    <span className="material-symbols-outlined">build_circle</span>
                                </div>
                            </div>

                            {/* Sub-indikator High Priority Dinamis */}
                            <div className="mt-4 flex items-center gap-2">
                                {highPriorityCount > 0 ? (
                                    <>
                                        <span className="text-label-xs font-bold text-error">
                                            +{highPriorityCount} high priority
                                        </span>
                                        <span className="material-symbols-outlined text-error text-[16px]">
                                            priority_high
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-label-xs font-bold text-[#059669]">
                                            All critical issues resolved
                                        </span>
                                        <span className="material-symbols-outlined text-[#059669] text-[16px]">
                                            task_alt
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* KARTU 3: TOTAL ASSETS DENGAN INDIKATOR RUANGAN DINAMIS */}
                        <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl flex flex-col justify-between">
                            <div className="flex items-center justify-between w-full">
                                <div>
                                    <p className="text-label-xs text-on-surface-variant uppercase tracking-widest mb-1">Total Assets</p>
                                    <h3 className="text-headline-lg text-on-surface">{totalAssets}</h3>
                                </div>
                                <div className="p-3 bg-secondary-container rounded-lg text-on-secondary-container">
                                    <span className="material-symbols-outlined">inventory_2</span>
                                </div>
                            </div>
                            
                            {/* Bagian Tracked Wards Dinamis */}
                            <div className="mt-4 flex items-center gap-2">
                                <span className="text-label-xs font-bold text-on-surface-variant">
                                    Tracked across {activeWardsCount} {activeWardsCount > 1 ? 'wards' : 'ward'}
                                </span>
                                <span className="material-symbols-outlined text-on-surface-variant text-[16px]">
                                    location_on
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Grid Konten Utama */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Department Distribution (Donut Chart Representation) */}
                        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col">
                            <h4 className="text-headline-md text-on-surface font-bold mb-1">Department Distribution</h4>
                            <p className="text-label-xs text-on-surface-variant uppercase mb-6">Asset Allocation Overview</p>
                            
                            <div className="flex-grow flex flex-col items-center justify-center gap-6">
                                {/* Representasi Visual Cincin Donat */}
                                <div className="relative w-40 h-40 rounded-full border-[16px] border-primary flex items-center justify-center border-t-secondary border-r-outline">
                                    <div className="text-center">
                                        <span className="text-headline-md font-bold text-on-surface block">{totalAssets}</span>
                                        <span className="text-[10px] text-on-surface-variant uppercase font-semibold">Total</span>
                                    </div>
                                </div>

                                {/* Daftar Detail Ruangan */}
                                <div className="w-full grid grid-cols-2 gap-3">
                                    {distributionData && distributionData.length > 0 ? (
                                        distributionData.map((item, index) => (
                                            <div key={item.id ? `room-${item.id}` : `room-idx-${index}`} className="flex flex-col p-3 bg-surface-container-low rounded-lg border border-outline-variant/30">
                                                <span className="text-label-xs text-on-surface-variant font-medium truncate">{item.room_name}</span>
                                                <span className="text-body-md font-bold text-on-surface">{item.total_units} Units</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-label-xs text-on-surface-variant text-center col-span-2 py-4">Tidak ada data distribusi.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col">
                            <div className="mb-4 flex justify-between items-center">
                                <div>
                                    <h4 className="text-headline-md text-on-surface font-bold">Recent Activity</h4>
                                    <p className="text-label-xs text-on-surface-variant uppercase">Real-time Maintenance Feed</p>
                                </div>
                                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Live System
                                </span>
                            </div>
                            
                            <div className="flex-grow space-y-3 overflow-y-auto max-h-[400px] pr-1">
                                {recentActivities && recentActivities.length > 0 ? (
                                    recentActivities.map((log, index) => {
                                        const uniqueKey = log.id ? `activity-${log.id}` : `activity-${index}`;
                                        
                                        // Logika Penentuan Warna Badge Berdasarkan Status Perbaikan
                                        let statusColorClass = "";
                                        switch (log.status?.toLowerCase()) {
                                            case 'completed':
                                                statusColorClass = "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20";
                                                break;
                                            case 'in progress':
                                            case 'in_progress':
                                                statusColorClass = "bg-blue-500/10 text-blue-600 border border-blue-500/20";
                                                break;
                                            case 'pending':
                                                statusColorClass = "bg-rose-500/10 text-rose-600 border border-rose-500/20";
                                                break;
                                            case 'scheduled':
                                                statusColorClass = "bg-amber-500/10 text-amber-600 border border-amber-500/20";
                                                break;
                                            default:
                                                statusColorClass = "bg-slate-500/10 text-slate-600 border border-slate-500/20";
                                        }

                                        return (
                                            <div key={uniqueKey} className="p-4 bg-surface-container-low rounded-lg border border-outline-variant/40 flex items-center justify-between hover:bg-surface-container transition-colors gap-4">
                                                {/* Sisi Kiri: Icon & Informasi Alat */}
                                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                                    <div className="w-10 h-10 rounded-lg bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-primary shrink-0">
                                                        <span className="material-symbols-outlined text-xl">build</span>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h5 className="text-label-sm font-bold text-on-surface truncate">
                                                            {log.device?.name || 'Patient Monitor Goldway'}
                                                        </h5>
                                                        <p className="text-label-xs text-on-surface-variant line-clamp-1">
                                                            {log.description || 'Routine checkup completed.'}
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                {/* Sisi Kanan: Status Badge & Waktu Real-time */}
                                                <div className="flex items-center gap-4 shrink-0">
                                                    {/* Badge Status dengan Warna Dinamis */}
                                                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wide ${statusColorClass}`}>
                                                        {log.status}
                                                    </span>

                                                    {/* Blok Waktu & Kondisi Operasional */}
                                                    <div className="text-right min-w-[80px]">
                                                        <div className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded uppercase mb-1 inline-block">
                                                            Operational
                                                        </div>
                                                        {/* Waktu relatif terformat otomatis dari controller (e.g., "2 mins ago") */}
                                                        <p className="text-label-xs text-on-surface-variant block" key={tick}>
                                                            {log.time || 'Just now'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-label-xs text-on-surface-variant text-center py-8">Belum ada aktivitas.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Secondary Detail Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-lg mt-stack-lg">
                        {/* Asset Health Trends / Service Compliance */}
                        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg relative overflow-hidden">
                            <div className="absolute inset-0 opacity-10 pointer-events-none">
                                {/* Abstract medical blue wave pattern using CSS */}
                                <div className="w-full h-full bg-[radial-gradient(circle_at_20%_30%,#003f87_0%,transparent_50%),radial-gradient(circle_at_80%_70%,#0056b3_0%,transparent_50%)]"></div>
                            </div>
                            
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h4 className="font-headline-md text-headline-md text-on-surface">Service Compliance</h4>
                                        <p className="text-body-md text-on-surface-variant">Monthly regulatory standard adherence</p>
                                    </div>
                                    <span className="text-headline-md font-headline-md text-[#059669]">100%</span>
                                </div>
                                
                                <div className="space-y-4">
                                    {/* Parameter FDA */}
                                    <div>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-label-xs font-bold text-on-surface-variant">FDA COMPLIANCE</span>
                                            <span className="text-label-xs font-bold text-primary">Verified</span>
                                        </div>
                                        <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                                            <div className="h-full bg-primary w-full"></div>
                                        </div>
                                    </div>
                                    
                                    {/* Parameter Re-Kalibrasi Dinamis */}
                                    <div>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-label-xs font-bold text-on-surface-variant">ANNUAL RE-CALIBRATION</span>
                                            <span className="text-label-xs font-bold text-secondary">{calibrationPercentage}% Complete</span>
                                        </div>
                                        <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-secondary transition-all duration-500" 
                                                style={{ width: `${calibrationPercentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CARD KANAN: On-Call Specialists */}
                        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between h-full">
                            <div>
                                <h4 className="font-headline-md text-headline-md text-on-surface mb-5">On-Call Specialists</h4>
                                
                                {/* Mengubah flex-wrap menjadi CSS Grid agar susunan card seimbang dan rapi */}
                                <div className="grid grid-cols-1 gap-4">
                                    {onCallSpecialists.map((tech) => {
                                        const isMe = auth?.user?.id === tech.id;

                                        return (
                                            <div 
                                                key={tech.id} 
                                                className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 ${
                                                    isMe 
                                                        ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20 shadow-sm' 
                                                        : 'bg-surface-container-low border-outline-variant/30'
                                                }`}
                                            >
                                                {/* Avatar Lingkaran */}
                                                <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-label-md uppercase border border-primary/20 shrink-0">
                                                    {tech.full_name.substring(0, 2)}
                                                </div>
                                                
                                                {/* Detail Info Utama Staf */}
                                                <div className="flex-grow min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <p className="text-label-md font-bold text-on-surface truncate max-w-[120px]" title={tech.full_name}>
                                                            {tech.display_name}
                                                        </p>
                                                        {isMe && (
                                                            <span className="text-[10px] bg-primary text-white font-medium px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                                                                Anda
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-body-sm text-on-surface-variant truncate mt-0.5" title={tech.specialty}>
                                                        {tech.specialty}
                                                    </p>
                                                </div>
                                                
                                                {/* Dropdown Menu Opsi Status */}
                                                <div className="shrink-0 ml-2">
                                                    <select
                                                        value={tech.status_kerja || 'available'}
                                                        disabled={!isMe}
                                                        onChange={(e) => handleStatusChange(tech.id, e.target.value)}
                                                        className={`text-label-xs font-bold rounded-lg px-3 py-1.5 border outline-none shadow-sm transition-all duration-200 ${
                                                            !isMe 
                                                                ? 'cursor-not-allowed bg-surface-container-high/50 text-on-surface-variant/80 border-outline-variant/40' 
                                                                : 'cursor-pointer hover:bg-surface-container-highest focus:ring-2 focus:ring-primary/20'
                                                        } ${
                                                            tech.status_kerja === 'available' && isMe ? 'bg-[#059669]/10 text-[#059669] border-[#059669]/30' :
                                                            tech.status_kerja === 'on_duty' && isMe ? 'bg-primary/10 text-primary border-primary/30' :
                                                            tech.status_kerja === 'on_leave' && isMe ? 'bg-amber-600/10 text-amber-600 border-amber-600/30' :
                                                            !isMe ? '' : 'bg-outline-variant/20 text-on-surface-variant border-outline-variant'
                                                        }`}
                                                    >
                                                        <option value="available">🟢 Available</option>
                                                        <option value="on_duty">🔵 On Duty</option>
                                                        <option value="on_leave">🟡 On Leave</option>
                                                        <option value="off">⚪ Off Duty</option>
                                                    </select>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Action Button */}
                            <button className="w-full mt-6 py-2.5 border border-primary text-primary rounded-xl font-label-md text-label-md hover:bg-primary/5 active:bg-primary/10 transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer font-bold">
                                <span className="material-symbols-outlined text-[18px]">add_task</span>
                                Assign New Ticket
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}