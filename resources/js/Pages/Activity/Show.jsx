import React from 'react';
import { Link } from '@inertiajs/react';

export default function ShowDevice({ device, currentUser }) {
    // Fungsi untuk mencetak QR Code saja secara instan
    const handlePrintQRCode = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
            <head>
                <title>Cetak QR Code - ${device.device_code}</title>
                <style>
                    body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; margin: 0; }
                    img { width: 250px; height: 250px; }
                    h2 { margin-top: 10px; font-size: 20px; font-weight: bold; letter-spacing: 1px; }
                    p { margin: 2px 0; color: #555; font-size: 14px; }
                </style>
            </head>
            <body>
                <img src="${device.qr_code_url}" />
                <h2>${device.device_code}</h2>
                <p>${device.name}</p>
                <script>
                    window.onload = function() { window.print(); window.close(); }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <div className="bg-[#f9f9ff] text-[#191c21] min-h-screen flex font-['Inter']">
            {/* Main Content */}
            <main className="flex-1 p-8">
                <div className="mb-6">
                    <Link href={route('dashboard')} className="text-sm text-[#003f87] hover:underline flex items-center gap-1 mb-2">
                        <span className="material-symbols-outlined text-sm">arrow_back</span> Kembali ke Dashboard
                    </Link>
                    <h2 className="text-3xl font-bold text-[#191c21]">Detail Alat Medis</h2>
                </div>

                {/* Grid Bento Layout */}
                <div className="grid grid-cols-12 gap-6 items-start">
                    
                    {/* KARTU 1: TEMPAT MENAMPILKAN QR CODE (Sisi Kiri/Kanan) */}
                    <div className="col-span-12 md:col-span-4 bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm flex flex-col items-center text-center gap-4">
                        <span className="bg-[#d0e1fb] text-[#003f87] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                            Label QR Asset
                        </span>

                        {/* Wadah Gambar QR Code */}
                        <div className="p-4 bg-[#f8fafc] border-2 border-dashed border-[#c2c6d4] rounded-xl flex items-center justify-center w-full aspect-square max-w-[200px]">
                            {device.qr_code_url ? (
                                <img 
                                    src={device.qr_code_url} 
                                    alt={`QR Code ${device.device_code}`} 
                                    className="w-full h-full object-contain select-none"
                                />
                            ) : (
                                <div className="text-gray-400 text-xs flex flex-col items-center gap-2">
                                    <span className="material-symbols-outlined text-3xl">qr_code_2</span>
                                    Belum ada QR Code
                                </div>
                            )}
                        </div>

                        {/* Teks Kode Unik */}
                        <div>
                            <h3 className="text-xl font-mono font-bold text-[#191c21] tracking-wide">{device.device_code}</h3>
                            <p className="text-xs text-[#424752] mt-0.5">Scan kode di atas untuk log activity otomatis</p>
                        </div>

                        {/* Tombol Cetak Stiker */}
                        <button 
                            onClick={handlePrintQRCode}
                            disabled={!device.qr_code_url}
                            className="w-full h-11 bg-[#003f87] text-white rounded-xl text-sm font-semibold shadow-md hover:bg-[#0056b3] transition-all flex items-center justify-center gap-2 disabled:opacity-40"
                        >
                            <span className="material-symbols-outlined text-sm">print</span>
                            Cetak Stiker QR
                        </button>
                    </div>

                    {/* KARTU 2: DETAIL DATA ALAT (Sisi Lainnya) */}
                    <div className="col-span-12 md:col-span-8 bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm space-y-6">
                        <div className="border-b pb-4">
                            <h4 className="text-lg font-bold text-[#191c21]">{device.name}</h4>
                            <p className="text-sm text-[#424752]">{device.category} — {device.brand}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                <p className="text-[10px] text-[#424752] uppercase font-bold tracking-wider">Model Type</p>
                                <p className="text-sm font-semibold text-[#191c21]">{device.model_type}</p>
                            </div>
                            <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                <p className="text-[10px] text-[#424752] uppercase font-bold tracking-wider">Serial Number</p>
                                <p className="text-sm font-semibold text-[#191c21]">{device.serial_number}</p>
                            </div>
                            <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                <p className="text-[10px] text-[#424752] uppercase font-bold tracking-wider">Lokasi Ruangan</p>
                                <p className="text-sm font-semibold text-[#191c21]">Ruang {device.room_id}</p>
                            </div>
                            <div className="bg-[#f1f5f9] p-3 rounded-xl">
                                <p className="text-[10px] text-[#424752] uppercase font-bold tracking-wider">Status Operasional</p>
                                <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded mt-1 uppercase ${
                                    device.status === 'tersedia' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                    {device.status}
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}