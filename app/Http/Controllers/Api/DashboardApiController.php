<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DashboardApiController extends Controller
{
    public function departmentDistribution()
    {
        try {
            if (!Schema::hasTable('rooms') || !Schema::hasTable('medical_devices')) {
                return response()->json([
                    'success' => false,
                    'message' => 'Struktur tabel database belum siap.',
                    'data' => []
                ], 200);
            }

            // Melakukan LEFT JOIN antara tabel rooms dan medical_devices berdasarkan room_id
            $distribution = DB::table('rooms')
                ->leftJoin('medical_devices', 'rooms.id', '=', 'medical_devices.room_id')
                ->select('rooms.id', 'rooms.room_name', DB::raw('COUNT(medical_devices.id) as total_units'))
                ->groupBy('rooms.id', 'rooms.room_name')
                ->get();

            $formattedData = $distribution->map(function ($item) {
                return [
                    'id' => (int) $item->id,
                    'room_name' => $item->room_name,
                    'total_units' => (int) $item->total_units
                ];
            });

            return response()->json([
                'success' => true,
                'message' => 'Data distribusi ruangan berhasil dimuat.',
                'data' => $formattedData
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memuat analitik: ' . $e->getMessage(),
                'data' => []
            ], 200);
        }
    }
}