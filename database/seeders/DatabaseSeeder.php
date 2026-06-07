<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Room;
use App\Models\MedicalDevice;
use App\Models\MaintenanceLog;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Buat User Teknisi Elektromedik
        $tech1 = User::create([
            'name' => 'Hendra Setiawan, A.T.',
            'email' => 'hendra@hospital.com',
            'password' => Hash::make('password'),
            'role' => 'teknisi' // Jika Anda mengimplementasikan kolom role
        ]);

        $tech2 = User::create([
            'name' => 'Rian Agung, A.T.',
            'email' => 'rian@hospital.com',
            'password' => Hash::make('password'),
            'role' => 'teknisi'
        ]);

        // 2. Buat Ruangan Rumah Sakit
        $icu = Room::create(['room_name' => 'ICU Sentral', 'floor' => 'Lantai 2']);
        $radiology = Room::create(['room_name' => 'Radiologi Utama', 'floor' => 'Lantai 1']);

        // 3. Buat Alat Medis
        $device1 = MedicalDevice::create([
            'device_code' => 'MED-2026-0001',
            'name' => 'Patient Monitor Goldway',
            'brand' => 'Philips',
            'model_type' => 'G30E',
            'serial_number' => 'SN-PH-9821A',
            'room_id' => $icu->id,
            'status' => 'tersedia',
            'purchase_date' => '2025-01-15'
        ]);

        $device2 = MedicalDevice::create([
            'device_code' => 'MED-2026-0002',
            'name' => 'Defibrillator Efficia',
            'brand' => 'Philips',
            'model_type' => 'DFG-200',
            'serial_number' => 'SN-PH-4412B',
            'room_id' => $icu->id,
            'status' => 'digunakan',
            'purchase_date' => '2025-03-20'
        ]);

        // 4. Buat Log Pemeliharaan (Untuk menghidupkan KPI & Feed Aktivitas)
        MaintenanceLog::create([
            'device_id' => $device1->id,
            'technician_id' => $tech1->id,
            'activity_type' => 'kalibrasi',
            'description' => 'Kalibrasi tahunan akurasi pembacaan detak jantung.',
            'cost' => 1200000,
            'execution_date' => now()->subDays(2),
            'next_schedule' => now()->addMonths(12),
            'status' => 'completed'
        ]);

        MaintenanceLog::create([
            'device_id' => $device2->id,
            'technician_id' => $tech2->id,
            'activity_type' => 'perbaikan',
            'description' => 'Penggantian modul baterai cadangan yang melemah.',
            'cost' => 4500000,
            'execution_date' => null,
            'next_schedule' => now()->addDays(7), // Tepat H-7 untuk memicu uji coba cron job!
            'status' => 'scheduled'
        ]);
    }
}