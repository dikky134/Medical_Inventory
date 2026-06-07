<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RoomController extends Controller
{
    // Tampilkan halaman daftar ruangan
    public function index()
    {
        return Inertia::render('Rooms/Index', [
            'rooms' => Room::withCount('medicalDevices')->get() // Membawa data ruangan + jumlah alat di dalamnya
        ]);
    }

    // Proses Tambah Ruangan
    public function store(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string|max:255|unique:rooms,room_name',
            'floor' => 'required|string|max:50',
        ]);

        Room::create([
            'room_name' => $request->room_name,
            'floor' => $request->floor,
        ]);

        return redirect()->back()->with('success', 'Ruangan berhasil ditambahkan!');
    }

    // Proses Hapus Ruangan
    public function destroy($id)
    {
        $room = Room::findOrFail($id);
        $room->delete();

        return redirect()->back()->with('success', 'Ruangan berhasil dihapus!');
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            // Validasi unik kecuali untuk ID yang sedang diedit
            'room_name' => 'required|string|max:255|unique:rooms,room_name,' . $id,
            'floor' => 'required|string|max:50',
        ]);

        $room = Room::findOrFail($id);
        $room->update([
            'room_name' => $request->room_name,
            'floor' => $request->floor,
        ]);

        return redirect()->back()->with('success', 'Ruangan berhasil diperbarui!');
    }
}