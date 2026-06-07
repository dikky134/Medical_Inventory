<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Api\DashboardApiController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\MedicalDeviceController;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;  
use SimpleSoftwareIO\QrCode\Facades\QrCode;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// 1. RUTE UNTUK TAMU (Belum Login)
Route::middleware('guest')->group(function () {
    // Tampilan Halaman Login
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    // Proses Submit Data Login
    Route::post('/login', [LoginController::class, 'store']);
});

// 2. RUTE UNTUK PENGGUNA TERAUTENTIKASI (Sudah Login)
Route::middleware(['auth', 'verified'])->group(function () {
    
    // Halaman Utama Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Halaman Activity Log
    Route::get('/activity-log/scan', [ActivityLogController::class, 'create'])->name('activity-log.scan');
    Route::post('/activity-log/store', [ActivityLogController::class, 'store'])->name('activity-log.store');
    Route::get('/medical-device/{id}', [MedicalDeviceController::class, 'show'])->name('medical-device.show');

    // Rute untuk Halaman Inventory
    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory');
    
    // Proses Pembaruan Status Kerja Teknisi (SOLUSI DISINI)
    Route::post('/technicians/{id}/status', [DashboardController::class, 'updateTechnicianStatus'])->name('technicians.update-status');
    
    // API internal untuk grafik Analytic Dashboard
    Route::get('/api/analytics/department-distribution', [DashboardApiController::class, 'departmentDistribution']);
    
    // Proses Keluar Aplikasi (Logout)
    Route::post('/logout', [LoginController::class, 'destroy'])->name('logout');

    // RUTE BARU UNTUK RUANGAN (ROOMS)
    Route::get('/rooms', [RoomController::class, 'index'])->name('rooms.index');
    Route::post('/rooms', [RoomController::class, 'store'])->name('rooms.store');
    Route::delete('/rooms/{id}', [RoomController::class, 'destroy'])->name('rooms.destroy');
    Route::put('/rooms/{id}', [RoomController::class, 'update'])->name('rooms.update');
});

// Redirect otomatis ke halaman login jika user mengakses URL akar "/"
Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/generate-legacy-qrcodes', function() {
    $devices = DB::table('medical_devices')->get();
    $count = 0;

    // Menembak langsung ke folder disk publik utama
    $folderPath = storage_path('app/public/qrcodes/');

    if (!file_exists($folderPath)) {
        mkdir($folderPath, 0755, true);
    }

    foreach ($devices as $device) {
        $fileName = 'qrcode_' . $device->device_code . '.svg';
        $fullPath = $folderPath . $fileName;

        $imageBinary = QrCode::size(300)
            ->margin(2)
            ->errorCorrection('H')
            ->generate($device->device_code);

        // Menyimpan menggunakan fungsi file_put_contents bawaan PHP agar mutlak di jalur ini
        file_put_contents($fullPath, $imageBinary);

        DB::table('medical_devices')
            ->where('id', $device->id)
            ->update([
                'qr_code_url' => '/storage/qrcodes/' . $fileName,
                'updated_at' => now()
            ]);
        
        $count++;
    }

    return "Sukses! Berhasil membuat " . $count . " QR Code SVG.";
});