<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        // 1. Hitung metrics berdasarkan seluruh data riil di database
        $metrics = [
            'total'          => DB::table('medical_devices')->count(),
            'operational'    => DB::table('medical_devices')->where('status', 'digunakan')->count(),
            'maintenance'    => DB::table('medical_devices')->where('status', 'kalibrasi')->count(),
            'tersedia'       => DB::table('medical_devices')->where('status', 'tersedia')->count(),
            'rusak'          => DB::table('medical_devices')->where('status', 'rusak')->count(),
        ];

        // 2. Inisialisasi Query Utama (Join dengan tabel rooms)
        $query = DB::table('medical_devices')
            ->leftJoin('rooms', 'medical_devices.room_id', '=', 'rooms.id')
            ->select([
                'medical_devices.id',
                'medical_devices.device_code as asset_code',
                'medical_devices.name',
                'medical_devices.category',
                'medical_devices.brand',
                'medical_devices.model_type',
                'medical_devices.serial_number',
                DB::raw("IFNULL(rooms.room_name, 'Tanpa Ruangan') as location"),
                DB::raw("UPPER(medical_devices.status) as status"),
                'medical_devices.purchase_date as last_service',
            ]);

        // 3. LOGIKA FILTER SINKRON

        // Filter Berdasarkan Pencarian Teks (Global Search)
        if ($request->filled('search')) {
            $searchTerm = $request->search;
            $query->where(function($q) use ($searchTerm) {
                $q->where('medical_devices.name', 'like', '%' . $searchTerm . '%')
                  ->orWhere('medical_devices.device_code', 'like', '%' . $searchTerm . '%')
                  ->orWhere('medical_devices.brand', 'like', '%' . $searchTerm . '%');
            });
        }

        // Filter Berdasarkan Ruangan
        if ($request->filled('room') && $request->room !== 'All Rooms') {
            $query->where('rooms.room_name', $request->room);
        }

        // Filter Berdasarkan Status (Konversi uppercase React ke lowercase DB)
        if ($request->filled('status') && $request->status !== 'All Statuses') {
            $statusTerm = strtolower($request->status);
            $query->where('medical_devices.status', $statusTerm);
        }

        // 4. Eksekusi Pagination & Kunci Query String agar filter awet saat pindah halaman
        $paginatedAssets = $query->paginate(10)->withQueryString();

        // 5. Transformasi data di dalam paginator untuk ikon medis dinamis
        $paginatedAssets->through(function ($asset) {
            $name = strtolower(trim($asset->name));
            
            if (str_contains($name, 'monitor')) {
                $asset->icon = 'monitor_heart';
            } elseif (str_contains($name, 'defibrillator')) {
                $asset->icon = 'emergency';
            } elseif (str_contains($name, 'pump')) {
                $asset->icon = 'vaccines'; 
            } else {
                $asset->icon = 'medical_services'; 
            }
            
            return $asset;
        });

        // Ambil daftar ruangan untuk komponen dropdown
        $rooms = DB::table('rooms')->select('id', 'room_name')->get();

        // 6. Lempar data bersih + data filter aktif kembali ke React
        return Inertia::render('Inventory', [
            'metrics' => $metrics,
            'assets'  => $paginatedAssets, 
            'rooms'   => $rooms,
            'filters' => $request->only(['search', 'room', 'status']) 
        ]);
    }
}