import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '', // Laravel Breeze default menggunakan email (Bisa diganti jika sistem NIP sudah siap)
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="bg-[#f8fafc] min-h-screen flex flex-col antialiased">
            <Head title="Login | MedInventory" />

            {/* Custom Google Fonts & Material Symbols via Head */}
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
            <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

            {/* Top Navigation Bar */}
            <header className="fixed top-0 w-full bg-white border-b border-slate-200 px-8 h-12 flex items-center justify-center z-50">
                <div className="w-full max-w-[1440px] flex justify-between items-center">
                    <div className="text-xl font-bold text-[#003f87]">MedInventory</div>
                    <div className="flex gap-4 text-slate-500">
                        <span className="material-symbols-outlined cursor-pointer hover:text-[#003f87] transition-colors">help</span>
                        <span className="material-symbols-outlined cursor-pointer hover:text-[#003f87] transition-colors">language</span>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-grow flex items-center justify-center px-4 py-24">
                <div className="w-full max-w-[480px] bg-white border border-[#e2e8f0] shadow-sm rounded-lg overflow-hidden transition-all duration-300">
                    
                    {/* Branding Header */}
                    <div className="p-6 border-b border-slate-200 bg-slate-50 text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
                            <span className="material-symbols-outlined text-[#003f87]" style={{ fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
                        </div>
                        <h1 className="text-xl font-semibold text-slate-800">Staff Login</h1>
                        <p className="text-sm text-slate-500 mt-1">Authorized Medical Personnel Only</p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={submit} className="p-6 space-y-4">
                        {status && <div className="mb-4 font-medium text-sm text-green-600">{status}</div>}

                        {/* Email / Employee ID */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-slate-600 block" htmlFor="email">Email / Employee ID</label>
                            <div className="relative group transition-transform duration-150">
                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#003f87] transition-colors">badge</span>
                                <input 
                                    className="w-full h-12 pl-10 pr-4 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#003f87] focus:border-[#003f87] outline-none transition-all placeholder:text-slate-300 text-slate-800 text-sm" 
                                    id="email" 
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="e.g. staff@hospital.com" 
                                    required 
                                />
                            </div>
                            {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email}</p>}
                        </div>

                        {/* Password */}
                        <div className="space-y-1">
                            <div className="flex justify-between items-end">
                                <label className="text-sm font-medium text-slate-600" htmlFor="password">Password</label>
                                {canResetPassword && (
                                    <Link href={route('password.request')} className="text-sm text-[#003f87] hover:underline transition-all">
                                        Forgot Password?
                                    </Link>
                                )}
                            </div>
                            <div className="relative group transition-transform duration-150">
                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#003f87] transition-colors">lock</span>
                                <input 
                                    className="w-full h-12 pl-10 pr-12 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#003f87] focus:border-[#003f87] outline-none transition-all placeholder:text-slate-300 text-slate-800 text-sm" 
                                    id="password" 
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••" 
                                    required 
                                />
                                <button 
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors" 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                                </button>
                            </div>
                            {errors.password && <p className="text-rose-500 text-xs mt-1">{errors.password}</p>}
                        </div>

                        {/* Remember Me Checkbox */}
                        <div className="flex items-center mt-2">
                            <input
                                id="remember"
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded border-slate-300 text-[#003f87] shadow-sm focus:ring-[#003f87]"
                            />
                            <label htmlFor="remember" className="ml-2 text-sm text-slate-600 cursor-pointer select-none">
                                Ingat perangkat ini
                            </label>
                        </div>

                        {/* Primary Login Button */}
                        <button 
                            className="w-full h-12 bg-[#003f87] text-white font-medium text-sm rounded-lg hover:bg-[#002d61] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-50" 
                            type="submit"
                            disabled={processing}
                        >
                            <span>{processing ? 'Logging in...' : 'Login to Inventory'}</span>
                            <span className="material-symbols-outlined text-[20px]">login</span>
                        </button>
                    </form>

                    {/* Secure Enterprise Access Section */}
                    <div className="p-6 bg-slate-100 border-t border-slate-200">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-slate-500 text-[18px]">verified_user</span>
                            <h3 className="text-sm text-slate-800 font-bold">Secure Enterprise Access</h3>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            This system is protected by high-level security protocols. Your access is monitored and logged in compliance with institutional policies.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <span className="px-2 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">shield</span> HIPAA COMPLIANT
                            </span>
                            <span className="px-2 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">lock</span> 256-BIT AES
                            </span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full bg-transparent border-t border-transparent px-8 py-4 mt-auto">
                <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-sm font-bold text-slate-800">MedInventory</div>
                    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
                        <a className="hover:text-[#003f87] transition-colors" href="#">Security Policy</a>
                        <a className="hover:text-[#003f87] transition-colors" href="#">Technical Support</a>
                        <a className="hover:text-[#003f87] transition-colors" href="#">Privacy Statement</a>
                    </div>
                    <div className="text-xs text-slate-400 text-center md:text-right">
                        © 2026 MedInventory. HIPAA Compliant. 256-bit AES Encrypted.
                    </div>
                </div>
            </footer>
        </div>
    );
}