<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Menampilkan halaman utama Dashboard dengan data metrik terintegrasi.
     */
    public function index()
    {
        // Menyimpan seluruh query metrik di dalam cache selama 5 menit (300 detik)
        // Cache akan otomatis dibuat ulang jika sudah kedaluwarsa atau dihapus manual
        $dashboardData = Cache::remember('dashboard_metrics_data', 300, function () {
            
            // ==========================================
            // 1. METRIK KARTU 1: EQUIPMENT UPTIME & TREND
            // ==========================================
            $totalAssets = DB::table('medical_devices')->count();

            $operationalDevices = DB::table('medical_devices')
                ->whereIn('status', ['tersedia', 'digunakan'])
                ->count();
            
            $equipmentUptime = $totalAssets > 0 
                ? round(($operationalDevices / $totalAssets) * 100, 1) 
                : 100;

            // Hitung Uptime Bulan Lalu untuk menentukan tren ketersediaan alat
            $totalAssetsLastMonth = DB::table('medical_devices')
                ->where('created_at', '<', Carbon::now()->startOfMonth())
                ->count();

            if ($totalAssetsLastMonth === 0) {
                $totalAssetsLastMonth = $totalAssets;
            }

            $brokenLastMonth = DB::table('maintenance_logs')
                ->where('created_at', '<', Carbon::now()->startOfMonth())
                ->where('status', '!=', 'completed')
                ->distinct('device_id')
                ->count();

            $operationalLastMonth = max(0, $totalAssetsLastMonth - $brokenLastMonth);
            
            $equipmentUptimeLastMonth = $totalAssetsLastMonth > 0 
                ? round(($operationalLastMonth / $totalAssetsLastMonth) * 100, 1) 
                : 100;

            $uptimeTrend = round($equipmentUptime - $equipmentUptimeLastMonth, 1);


            // ==========================================
            // 2. METRIK KARTU 2: MAINTENANCE BACKLOGS & HIGH PRIORITY
            // ==========================================
            $maintenanceBacklog = DB::table('maintenance_logs')
                ->where('status', '!=', 'completed')
                ->count();

            $highPriorityCount = DB::table('maintenance_logs')
                ->where('status', '=', 'pending')
                ->count();


            // ==========================================
            // 3. METRIK KARTU 3: TOTAL ASSETS & ACTIVE WARDS
            // ==========================================
            $activeWardsCount = DB::table('medical_devices')
                ->whereNotNull('room_id')
                ->distinct('room_id')
                ->count('room_id');


            // ==========================================
            // 4. METRIK KEPATUHAN: SERVICE COMPLIANCE
            // ==========================================
            $calibrationPercentage = $totalAssets > 0 
                ? round(($operationalDevices / $totalAssets) * 100) 
                : 100;


            // ==========================================
            // 5. MANAJEMEN TIM: ON-CALL SPECIALISTS (TEKNISI)
            // ==========================================
            $onCallSpecialists = DB::table('users')
                ->where('role', '=', 'teknisi')
                ->select('id', 'name', 'role', 'status')
                ->get()
                ->map(function($tech) {
                    $specialty = 'Biomedical Engineer';
                    if (str_contains(strtolower($tech->name), 'setiawan')) $specialty = 'Imaging Specialist';
                    if (str_contains(strtolower($tech->name), 'aminah')) $specialty = 'Life Support Tech';

                    $nameParts = explode(' ', $tech->name);
                    $formattedName = count($nameParts) > 1 
                        ? substr($nameParts[0], 0, 1) . '. ' . $nameParts[1]
                        : $tech->name;

                    return [
                        'id' => $tech->id,
                        'full_name' => $tech->name,
                        'display_name' => $formattedName,
                        'specialty' => $specialty,
                        'status_kerja' => $tech->status ?? 'available',
                    ];
                })->toArray();


            // ==========================================
            // 6. AKTIVITAS TERBARU (RECENT ACTIVITIES)
            // ==========================================
            $recentActivities = DB::table('maintenance_logs')
                ->join('medical_devices', 'maintenance_logs.device_id', '=', 'medical_devices.id')
                ->select(
                    'maintenance_logs.created_at', 
                    'medical_devices.device_code', 
                    'maintenance_logs.status', 
                    'maintenance_logs.description'
                )
                ->orderBy('maintenance_logs.created_at', 'desc')
                ->limit(2) 
                ->get()
                ->map(function ($log) {
                    $isError = in_array($log->status, ['pending', 'failed']); 

                    return [
                        'time' => \Carbon\Carbon::parse($log->created_at)->format('h:i A'),
                        'title' => ($isError ? 'Maintenance Issue: #' : 'Maintenance Event: #') . $log->device_code,
                        'description' => $log->description ?? "Routine check completed for asset #{$log->device_code}.",
                        'is_error' => $isError
                    ];
                })->toArray();

            // Mengembalikan semua variabel terkumpul dalam satu array untuk di-cache
            return compact(
                'totalAssets', 'maintenanceBacklog', 'equipmentUptime', 
                'uptimeTrend', 'highPriorityCount', 'activeWardsCount', 
                'calibrationPercentage', 'onCallSpecialists', 'recentActivities'
            );
        });

        // Send data ke Frontend View React menggunakan Inertia pipeline
        return Inertia::render('Dashboard', $dashboardData);
    }

    /**
     * Memperbarui status ketersediaan kerja internal dari personil teknisi (Self-Service).
     */
    public function updateTechnicianStatus(Request $request, $id)
    {
        // 1. Validasi masukan opsi status
        $request->validate([
            'status' => ['required', 'in:available,on_duty,off,on_leave,in_progress']
        ]);

        // 2. Keamanan Lapisan Aplikasi: Hanya boleh mengubah akunnya sendiri
        if (Auth::id() != $id) {
            return redirect()->back()->with('error', 'Akses ditolak! Anda hanya dapat memperbarui status Anda sendiri.');
        }

        // 3. Eksekusi pembaruan status ke tabel users
        DB::table('users')
            ->where('id', $id)
            ->where('role', 'teknisi')
            ->update([
                'status' => $request->status,
                'updated_at' => now()
            ]);

        // 4. CACHE BUSTING: Hapus cache dashboard agar perubahan status teknisi langsung tampil tanpa delay 5 menit
        Cache::forget('dashboard_metrics_data');

        // 5. Kembalikan respons sukses ke halaman dashboard tanpa memicu hard reload halaman
        return redirect()->back();
    }
}