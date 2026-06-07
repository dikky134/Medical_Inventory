<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\AlatMedis;
use App\Models\RiwayatPerawatan;
use Illuminate\Support\Facades\Auth;

class ApiController extends Controller
{
    // 1. Ambil data alat berdasarkan hasil scan barcode
    public function getAlat($id)
    {
        $alat = AlatMedis::find($id);

        if (!$alat) {
            return response()->json(['message' => 'Alat medis tidak ditemukan'], 404);
        }

        return response()->json($alat, 200);
    }

    // 2. Simpan form perawatan dari aplikasi
    public function simpanPerawatan(Request $request)
    {
        $request->validate([
            'id_alat' => 'required|exists:alat_medis,id_alat',
            'id_petugas' => 'required',
            'nama_petugas' => 'required',
            'tanggal' => 'required|date',
            'deskripsi' => 'required|string',
            'status_baru' => 'required|in:Bisa Digunakan,Rusak,Perawatan'
        ]);

        // Simpan riwayat perawatan
        $perawatan = RiwayatPerawatan::create([
            'id_alat' => $request->id_alat,
            'id_petugas' => $request->id_petugas,
            'nama_petugas' => $request->nama_petugas,
            'tanggal' => $request->tanggal,
            'deskripsi' => $request->deskripsi,
        ]);

        // Update status alat medis terbaru
        $alat = AlatMedis::find($request->id_alat);
        $alat->status = $request->status_baru;
        $alat->save();

        return response()->json(['message' => 'Data perawatan berhasil disimpan!', 'data' => $perawatan], 200);
    }
}