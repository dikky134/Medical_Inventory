<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;

class ActivityLogController extends Controller
{
    /**
     * Menampilkan Form Scan & Log Activity
     */
    public function create(Request $request)
    {
        $deviceCode = $request->query('code');
        $device = null;

        // Jika ada parameter code dari hasil ketikan/scanner desktop, cari data alatnya
        if ($deviceCode) {
            $device = DB::table('medical_devices')
                ->where('device_code', $deviceCode)
                ->first();
        }

        return Inertia::render('Activity/ScanLog', [
            'scannedDevice' => $device,
            'queriedCode' => $deviceCode,
            'currentUser' => Auth::user() ?? [
                'name' => 'Marcus Thorne', 
                'role' => 'Chief Technology Officer'
            ]
        ]);
    }

    /**
     * Menyimpan log aktivitas ke dalam tabel maintenance_logs
     */
    public function store(Request $request)
    {
        $request->validate([
            'device_id' => 'required|exists:medical_devices,id',
            'status' => 'required|string|in:completed,failed',
            'description' => 'required|string|min:5',
        ]);

        // 1. Ambil data alat untuk mendapatkan device_code (dipakai untuk deskripsi default jika kosong)
        $device = DB::table('medical_devices')->where('id', $request->device_id)->first();

        // 2. Simpan data sesuai dengan struktur tabel maintenance_logs kamu
        DB::table('maintenance_logs')->insert([
            'device_id' => $request->device_id,
            'status' => $request->status, 
            'description' => $request->description,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 3. Update status di tabel master medical_devices agar ikut berubah secara sinkron
        $deviceStatus = ($request->status === 'completed') ? 'tersedia' : 'rusak';
        
        DB::table('medical_devices')
            ->where('id', $request->device_id)
            ->update([
                'status' => $deviceStatus, 
                'updated_at' => now()
            ]);

        // 4. CACHE BUSTING: Hapus cache dashboard agar data Recent Activity langsung diperbarui instan
        Cache::forget('dashboard_metrics_data');

        return redirect()->route('dashboard')->with('success', 'Aktivitas pemeliharaan berhasil dicatat!');
    }
}