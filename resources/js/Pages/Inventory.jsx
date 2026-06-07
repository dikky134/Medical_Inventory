import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Sidebar from '../Components/Sidebar';

export default function Inventory({ 
    auth, 
    assets, 
    metrics = {}, 
    rooms = [],
    filters = {} 
}) {
    // State Filter Bawaan Sistem
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedRoom, setSelectedRoom] = useState(filters.room || 'All Rooms');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'All Statuses');
    const [selectedService, setSelectedService] = useState(filters.service || 'All');

    const [activeDropdownId, setActiveDropdownId] = useState(null);
    const tableBodyRef = useRef(null); 
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

    // Debounce Search System
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
        return () => clearTimeout(handler);
    }, [searchTerm]);

    // Sinkronisasi URL Backend System
    useEffect(() => {
        router.get('/inventory', 
            { search: debouncedSearchTerm, room: selectedRoom, status: selectedStatus, service: selectedService, page: 1 },
            { preserveState: true, replace: true }
        );
    }, [debouncedSearchTerm, selectedRoom, selectedStatus, selectedService]);

    const toggleDropdown = (id, e) => {
        e.stopPropagation();
        setActiveDropdownId(activeDropdownId === id ? null : id);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (tableBodyRef.current && !tableBodyRef.current.contains(event.target)) {
                setActiveDropdownId(null);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [activeDropdownId]);

    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedRoom('All Rooms');
        setSelectedStatus('All Statuses');
        setSelectedService('All');
    };

    const displayAssets = assets?.data || [];

    return (
        <>
            <Head title="Inventory Master List | MedInventory" />

            {/* Layout Utama Menggunakan Token Warna Template */}
            <div className="md:ml-[280px] min-h-screen flex flex-col bg-background text-on-surface">
                <Sidebar />

                {/* TopNavBar Sesuai Template */}
                <header className="flex justify-between items-center w-full px-margin-desktop h-[64px] z-50 bg-surface-container-lowest border-b border-outline-variant sticky top-0">
                    <div className="flex items-center gap-stack-lg grow max-w-2xl">
                        <div className="relative w-full max-w-md hidden md:block">
                            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
                            <input 
                                className="w-full h-10 pl-10 pr-4 bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary text-body-md placeholder:text-outline-variant focus:outline-none" 
                                placeholder="Global asset search..." 
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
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

                {/* Content Area */}
                <div className="p-margin-desktop space-y-stack-lg max-w-[1440px] mx-auto w-full">
                    
                    {/* Page Header Actions */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-stack-md">
                        <div>
                            <nav className="flex items-center gap-2 text-label-xs text-on-surface-variant mb-2">
                                <span>Assets</span>
                                <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                                <span className="text-primary font-bold">Master Inventory</span>
                            </nav>
                            <h2 className="font-headline-lg text-headline-lg text-on-surface">Inventory Master List</h2>
                            <p className="text-body-md text-on-surface-variant">
                                Manage and monitor {metrics.total?.toLocaleString('id-ID') || 0} medical assets across all departments.
                            </p>
                        </div>
                        <div className="flex gap-stack-sm">
                            <button className="h-[48px] px-stack-lg flex items-center gap-stack-sm border border-outline text-on-surface font-label-sm rounded-lg hover:bg-surface-container-high transition-colors">
                                <span className="material-symbols-outlined">download</span>
                                Export to CSV
                            </button>
                            <button className="h-[48px] px-stack-lg flex items-center gap-stack-sm bg-primary text-on-primary font-label-sm rounded-lg hover:opacity-90 transition-opacity">
                                <span className="material-symbols-outlined">add</span>
                                Register Asset
                            </button>
                        </div>
                    </div>

                    {/* Dashboard Style Metrics Cards - 1 Baris Utama */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                        
                        {/* CARD 1: TOTAL ASSETS */}
                        <div className="p-4 bg-white border border-[#e2e8f0] rounded-xl flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 rounded-lg bg-[#003f87]/10 text-[#003f87] flex items-center justify-center">
                                <span className="material-symbols-outlined text-2xl">inventory_2</span>
                            </div>
                            <div>
                                <p className="text-[11px] text-[#424752] uppercase font-bold tracking-wider">Total Assets</p>
                                <p className="text-xl font-extrabold text-[#191c21] mt-0.5">{metrics.total?.toLocaleString('id-ID') || 0}</p>
                            </div>
                        </div>

                        {/* CARD 2: OPERATIONAL */}
                        <div className="p-4 bg-white border border-[#e2e8f0] rounded-xl flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 rounded-lg bg-teal-50 text-[#008080] flex items-center justify-center">
                                <span className="material-symbols-outlined text-2xl">precision_manufacturing</span>
                            </div>
                            <div>
                                <p className="text-[11px] text-[#424752] uppercase font-bold tracking-wider">Operational</p>
                                <p className="text-xl font-extrabold text-[#191c21] mt-0.5">{metrics.operational?.toLocaleString('id-ID') || 0}</p>
                            </div>
                        </div>

                        {/* CARD 3: MAINTENANCE */}
                        <div className="p-4 bg-white border border-[#e2e8f0] rounded-xl flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 rounded-lg bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
                                <span className="material-symbols-outlined text-2xl">error</span>
                            </div>
                            <div>
                                <p className="text-[11px] text-[#424752] uppercase font-bold tracking-wider">Maintenance</p>
                                <p className="text-xl font-extrabold text-[#191c21] mt-0.5">{metrics.maintenance?.toLocaleString('id-ID') || 0}</p>
                            </div>
                        </div>

                        {/* CARD 4: AVAILABLE DEVICES */}
                        <div className="p-4 bg-white border border-[#e2e8f0] rounded-xl flex items-center gap-4 shadow-sm">
                            <div className="w-12 h-12 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
                                <span className="material-symbols-outlined text-2xl">check_circle</span>
                            </div>
                            <div>
                                <p className="text-[11px] text-[#424752] uppercase font-bold tracking-wider">Available Devices</p>
                                <p className="text-xl font-extrabold text-[#191c21] mt-0.5">{metrics.tersedia?.toLocaleString('id-ID') || 0}</p>
                            </div>
                        </div>

                        {/* CARD 5: RUSAK / OUT OF SERVICE */}
                        <div className="p-4 bg-white border border-[#e2e8f0] rounded-xl flex items-center gap-4 shadow-sm">
                            {/* Mengubah warna latar belakang ke merah pastel dan ikon menjadi warning untuk aset rusak */}
                            <div className="w-12 h-12 rounded-lg bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
                                <span className="material-symbols-outlined text-2xl">warning</span>
                            </div>
                            <div>
                                <p className="text-[11px] text-[#424752] uppercase font-bold tracking-wider">Rusak</p>
                                <p className="text-xl font-extrabold text-[#191c21] mt-0.5">{metrics.rusak?.toLocaleString('id-ID') || 0}</p>
                            </div>
                        </div>

                    </div>

                    {/* Table Section */}
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col shadow-sm">
                        
                        {/* Filters Bar Sesuai Template */}
                        <div className="p-4 border-b border-outline-variant bg-surface-container-low flex flex-wrap gap-stack-md items-center">
                            <div className="flex items-center gap-stack-sm grow max-w-md bg-surface-container-lowest border border-outline rounded-lg px-3 py-1">
                                <span className="material-symbols-outlined text-outline">filter_alt</span>
                                <select 
                                    className="border-none bg-transparent text-label-sm text-on-surface focus:ring-0 grow outline-none py-1.5"
                                    value={selectedRoom}
                                    onChange={(e) => setSelectedRoom(e.target.value)}
                                >
                                    <option value="All Rooms">All Departments</option>
                                    {rooms.map(room => (
                                        <option key={room.id} value={room.room_name}>{room.room_name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center gap-stack-sm bg-surface-container-lowest border border-outline rounded-lg px-3 py-1">
                                <span className="material-symbols-outlined text-outline">verified</span>
                                <select 
                                    className="border-none bg-transparent text-label-sm text-on-surface focus:ring-0 outline-none py-1.5"
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                >
                                    <option value="All Statuses">All Statuses</option>
                                    <option value="TERSEDIA">Tersedia</option>
                                    <option value="DIGUNAKAN">Operational</option>
                                    <option value="KALIBRASI">In Maintenance</option>
                                    <option value="RUSAK">Repair Required</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-stack-sm bg-surface-container-lowest border border-outline rounded-lg px-3 py-2">
                                <span className="material-symbols-outlined text-outline">calendar_month</span>
                                <select 
                                    className="border-none bg-transparent text-label-sm text-on-surface focus:ring-0 outline-none p-0 cursor-pointer"
                                    value={selectedService}
                                    onChange={(e) => setSelectedService(e.target.value)}
                                >
                                    <option value="All">Service: All Days</option>
                                    <option value="30">Service: Last 30 Days</option>
                                    <option value="60">Service: Last 60 Days</option>
                                </select>
                            </div>

                            {(searchTerm || selectedRoom !== 'All Rooms' || selectedStatus !== 'All Statuses' || selectedService !== 'All') && (
                                <div className="ml-auto">
                                    <button onClick={handleClearFilters} className="text-primary font-label-sm hover:underline cursor-pointer">
                                        Clear all filters
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Table Content */}
                        <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-surface-container-low/50">
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">
                                            <div className="flex items-center gap-1">Asset ID</div>
                                        </th>
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">Category</th>
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">Location</th>
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider">Last Service</th>
                                        <th className="px-6 py-4 border-b border-outline-variant text-label-xs font-bold text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody ref={tableBodyRef} className="divide-y divide-outline-variant">
                                    {displayAssets.map((asset) => (
                                        <tr key={asset.id} className="table-row-hover transition-colors">
                                            <td className="px-6 py-4 text-label-sm font-mono text-on-surface-variant">{asset.asset_code}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-stack-sm">
                                                    <div className="w-8 h-8 rounded bg-surface-variant flex items-center justify-center shrink-0">
                                                        <span className="material-symbols-outlined text-[20px] text-primary">{asset.icon || 'imagesearch_roller'}</span>
                                                    </div>
                                                    <span className="font-label-sm text-on-surface">{asset.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-body-md text-on-surface-variant">{asset.category}</td>
                                            <td className="px-6 py-4 text-body-md text-on-surface-variant">{asset.location}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                                                    asset.status === 'DIGUNAKAN' ? 'bg-green-100 text-green-700' :
                                                    asset.status === 'KALIBRASI' ? 'bg-error-container text-error' :
                                                    asset.status == 'RUSAK' ? 'bg-error-container text-error' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {asset.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-body-md text-on-surface-variant">{asset.last_service || 'Oct 12, 2023'}</td>
                                            <td className="px-6 py-4 text-right relative">
                                                <button onClick={(e) => toggleDropdown(asset.id, e)} className="w-8 h-8 rounded-full hover:bg-surface-variant text-outline transition-colors">
                                                    <span className="material-symbols-outlined">more_vert</span>
                                                </button>
                                                
                                                {/* Dropdown Menu Aksi */}
                                                {activeDropdownId === asset.id && (
                                                    <div className="absolute right-6 top-12 w-44 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg py-1 z-50 text-left">
                                                        <Link href={`/inventory/${asset.id}`} className="flex items-center gap-2 px-4 py-2 text-label-sm text-on-surface hover:bg-surface-variant/50">
                                                            <span className="material-symbols-outlined text-sm">visibility</span> View Details
                                                        </Link>
                                                        <Link href={`/inventory/${asset.id}/edit`} className="flex items-center gap-2 px-4 py-2 text-label-sm text-on-surface hover:bg-surface-variant/50">
                                                            <span className="material-symbols-outlined text-sm">edit</span> Edit Asset
                                                        </Link>
                                                        <Link href={`#`} className="flex items-center gap-2 px-4 py-2 text-label-sm text-on-surface hover:bg-surface-variant/50">
                                                            <span className="material-symbols-outlined text-sm">assignment_add</span> Assign Ticket
                                                        </Link>
                                                        <Link href={`#`} className="flex items-center gap-2 px-4 py-2 text-label-sm text-on-surface hover:bg-surface-variant/50">
                                                            <span className="material-symbols-outlined text-sm">history</span> Maintenance History
                                                        </Link>
                                                        <Link 
                                                            href={route('medical-device.show', { id: asset.id })} 
                                                            className="inline-flex items-center gap-1 px-3 h-8 bg-[#d0e1fb] text-[#003f87] rounded-lg text-xs font-semibold hover:bg-[#0056b3] hover:text-white transition-all"
                                                        >
                                                            <span className="material-symbols-outlined text-sm">visibility</span>
                                                            Lihat QR & Detail
                                                        </Link>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {displayAssets.length === 0 && (
                                        <tr>
                                            <td colSpan="7" className="text-center py-12 text-body-md text-on-surface-variant">
                                                No medical assets found matching the selected filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer Sesuai Template */}
                        {assets && assets.links && (
                            <div className="p-stack-md border-t border-outline-variant bg-surface-container-low flex flex-col sm:flex-row justify-between items-center gap-stack-md">
                                <p className="text-label-sm text-on-surface-variant">
                                    Showing <span className="font-bold text-on-surface">{assets.from || 0}-{assets.to || 0}</span> of <span className="font-bold text-on-surface">{assets.total?.toLocaleString('id-ID') || 0}</span> assets
                                </p>
                                <div className="flex items-center gap-1">
                                    {assets.links.map((link, index) => {
                                        const isPrev = link.label.includes('Previous');
                                        const isNext = link.label.includes('Next');
                                        let targetPage = link.url ? new URL(link.url, window.location.origin).searchParams.get('page') : null;

                                        return (
                                            <button
                                                key={index}
                                                disabled={!link.url || link.active}
                                                onClick={() => {
                                                    if (link.url && !link.active) {
                                                        router.get('/inventory', {
                                                            page: targetPage,
                                                            search: searchTerm,
                                                            room: selectedRoom,
                                                            status: selectedStatus,
                                                            service: selectedService
                                                        }, { preserveState: true, replace: true });
                                                    }
                                                }}
                                                className={`w-10 h-10 flex items-center justify-center rounded transition-colors border ${
                                                    link.active 
                                                        ? 'bg-primary text-on-primary font-bold shadow-sm border-primary' 
                                                        : 'border-outline-variant hover:bg-surface-container text-on-surface-variant'
                                                } ${!link.url ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                                            >
                                                {isPrev ? <span className="material-symbols-outlined">chevron_left</span> :
                                                 isNext ? <span className="material-symbols-outlined">chevron_right</span> :
                                                 <span dangerouslySetInnerHTML={{ __html: link.label }} />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Bento Detail/Activity Grid (High-end UI Pattern Sesuai Template) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-stack-md">
                        <div className="md:col-span-2 p-stack-lg bg-surface-container-lowest border border-outline-variant rounded-xl">
                            <h3 className="font-label-sm text-label-sm text-on-surface mb-stack-md uppercase tracking-widest font-bold">Recent Maintenance Activity</h3>
                            <div className="space-y-stack-md">
                                <div className="flex gap-stack-md p-stack-sm rounded-lg hover:bg-surface-container transition-colors border-l-4 border-error">
                                    <div className="text-on-surface-variant shrink-0 font-mono text-xs">09:12 AM</div>
                                    <div>
                                        <p className="text-label-sm font-bold">Critical Error Flagged: #CR-920-1120</p>
                                        <p className="text-body-md text-on-surface-variant">Power supply failure detected during ICU routine check. Automated ticket generated.</p>
                                    </div>
                                </div>
                                <div className="flex gap-stack-md p-stack-sm rounded-lg hover:bg-surface-container transition-colors border-l-4 border-green-500">
                                    <div className="text-on-surface-variant shrink-0 font-mono text-xs">08:45 AM</div>
                                    <div>
                                        <p className="text-label-sm font-bold">Maintenance Completed: #DX-500-8842</p>
                                        <p className="text-body-md text-on-surface-variant">Software patch v4.2 applied successfully to Lumina Ultrasound. System ready.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-stack-lg bg-primary text-on-primary rounded-xl relative overflow-hidden group">
                            <div className="absolute inset-0 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                                <span className="material-symbols-outlined text-[120px] absolute -right-4 -bottom-4">hub</span>
                            </div>
                            <h3 className="font-headline-md text-headline-md mb-2">Network Health</h3>
                            <p className="text-body-md text-primary-fixed mb-stack-lg">98.4% of IoT-enabled assets are currently reporting real-time telemetry.</p>
                            <div className="flex items-center gap-2">
                                <div className="h-2 grow bg-primary-container rounded-full overflow-hidden">
                                    <div className="h-full bg-on-primary-fixed-variant w-[98.4%]"></div>
                                </div>
                                <span className="font-bold">98.4%</span>
                            </div>
                            <button className="mt-stack-lg w-full py-2 bg-on-primary text-primary font-bold rounded hover:bg-primary-fixed transition-colors">
                                System Diagnostics
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}