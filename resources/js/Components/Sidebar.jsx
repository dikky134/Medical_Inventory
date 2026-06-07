import React from 'react';
import { Link } from '@inertiajs/react';

export default function Sidebar() {
    // Fungsi bantuan untuk mengecek halaman aktif tanpa Ziggy
    const isPageActive = (path) => window.location.pathname === path;

    return (
        <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-slate-50 border-r border-slate-200 w-[280px] hidden md:flex">
            {/* Logo / Brand */}
            <div className="flex flex-col gap-1 mb-6">
                <div className="flex items-center gap-2 px-2 py-4">
                    <div className="w-10 h-10 bg-[#003f87] flex items-center justify-center rounded shrink-0">
                        <span className="material-symbols-outlined text-white">medical_services</span>
                    </div>
                    <div>
                        <h1 className="text-xl font-extrabold text-[#003f87] leading-none">MedInventory</h1>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">Hospital Asset Suite</p>
                    </div>
                </div>
            </div>

            {/* Menu Navigasi Utama */}
            <nav className="flex flex-col gap-1 grow">
                <Link 
                    href="/dashboard" 
                    className={`flex items-center gap-4 px-4 h-[48px] rounded-full transition-all scale-95 active:scale-90 duration-150 ${
                        isPageActive('/dashboard') 
                            ? 'bg-blue-100/70 text-[#003f87] font-semibold' 
                            : 'text-slate-600 hover:bg-slate-200/50'
                    }`}
                >
                    <span className="material-symbols-outlined">dashboard</span>
                    <span className="text-sm">Dashboard</span>
                </Link>

                <Link 
                    href="/inventory" 
                    className={`flex items-center gap-4 px-4 h-[48px] rounded-full transition-all scale-95 active:scale-90 duration-150 ${
                        isPageActive('/inventory') 
                            ? 'bg-blue-100/70 text-[#003f87] font-semibold' 
                            : 'text-slate-600 hover:bg-slate-200/50'
                    }`}
                >
                    <span className="material-symbols-outlined">inventory_2</span>
                    <span className="text-sm">Inventory</span>
                </Link>

                <Link 
                    href="#" 
                    className="flex items-center gap-4 px-4 h-[48px] text-slate-600 hover:bg-slate-200/50 transition-all scale-95 active:scale-90 duration-150 rounded-full"
                >
                    <span className="material-symbols-outlined">analytics</span>
                    <span className="text-sm">Analytics</span>
                </Link>

                <Link 
                    href="/rooms" 
                    className={`flex items-center gap-4 px-4 h-[48px] rounded-full transition-all scale-95 active:scale-90 duration-150 ${
                        isPageActive('/rooms') 
                            ? 'bg-blue-100/70 text-[#003f87] font-semibold' 
                            : 'text-slate-600 hover:bg-slate-200/50'
                    }`}
                >
                    <span className="material-symbols-outlined">meeting_room</span>
                    <span className="text-sm">Manajemen Ruangan</span>
                </Link>

                <Link 
                    href="#" 
                    className="flex items-center gap-4 px-4 h-[48px] text-slate-600 hover:bg-slate-200/50 transition-all scale-95 active:scale-90 duration-150 rounded-full"
                >
                    <span className="material-symbols-outlined">settings</span>
                    <span className="text-sm">Settings</span>
                </Link>
            </nav>

            {/* Menu Bawah / Sign Out */}
            <div className="mt-auto border-t border-slate-200 pt-4">
                <Link 
                    href="#" 
                    className="flex items-center gap-4 px-4 h-[48px] text-slate-600 hover:bg-slate-200/50 transition-all scale-95 active:scale-90 duration-150 rounded-full mb-1"
                >
                    <span className="material-symbols-outlined">support_agent</span>
                    <span className="text-sm">Support</span>
                </Link>
                <Link 
                    method="post" 
                    as="button" 
                    href="/logout" 
                    className="w-full flex items-center gap-4 px-4 h-[48px] text-rose-600 hover:bg-rose-50 transition-all scale-95 active:scale-90 duration-150 rounded-full text-left"
                >
                    <span className="material-symbols-outlined">logout</span>
                    <span className="text-sm font-medium">Sign Out</span>
                </Link>
            </div>
        </aside>
    );
}