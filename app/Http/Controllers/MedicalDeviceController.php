<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Inertia\Inertia;

class MedicalDeviceController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validasi input biasa
        $request->validate([
            'device_code' => 'required|unique:medical_devices,device_code',
            'name' => 'required',
            'brand' => 'required',
            // validasi lainnya...
        ]);

        // 2. Tentukan nama file dan konten QR Code
        $deviceCode = $request->device_code;
        $fileName = 'qrcode_' . $deviceCode . '.svg';
        $folderPath = 'public/qrcodes/';

        // Buat folder jika belum ada
        if (!Storage::exists($folderPath)) {
            Storage::makeDirectory($folderPath);
        }

        // 3. Generate QR Code berbentuk PNG dengan isi teks: Device Code alat tersebut
        // Hasil generate langsung disimpan ke folder storage menggunakan format string binary
        $imageFormat = QrCode::size(300)
        ->margin(2)
        ->errorCorrection('H')
        ->generate($deviceCode);

        Storage::put($folderPath . $fileName, $imageFormat);

        // 4. Simpan path URL-nya ke dalam database
        $qrCodeUrl = '/storage/qrcodes/' . $fileName;

        DB::table('medical_devices')->insert([
            'device_code' => $deviceCode,
            'name' => $request->name,
            'category' => $request->category,
            'brand' => $request->brand,
            'model_type' => $request->model_type,
            'serial_number' => $request->serial_number,
            'room_id' => $request->room_id,
            'status' => 'tersedia',
            'purchase_date' => $request->purchase_date,
            'qr_code_url' => $qrCodeUrl, // <--- Path gambar QR Code tersimpan di sini
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Alat medis dan QR Code berhasil dibuat otomatis!');
    }

    public function show($id)
    {
        // Cari data alat medis berdasarkan ID
        $device = DB::table('medical_devices')->where('id', $id)->first();

        // Jika data tidak ditemukan, kembalikan ke dashboard dengan pesan error
        if (!$device) {
            return redirect()->route('dashboard')->with('error', 'Alat medis tidak ditemukan.');
        }

        // Render halaman React 'MedicalDevice/Show' dan kirimkan data device-nya
        return Inertia::render('Activity/Show', [
            'device' => $device
        ]);
    }
}