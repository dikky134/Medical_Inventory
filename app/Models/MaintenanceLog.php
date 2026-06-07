<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaintenanceLog extends Model
{
    // Mendaftarkan kolom yang diizinkan untuk diisi (Mass Assignment)
    protected $fillable = [
        'device_id', 
        'technician_id', 
        'activity_type', 
        'description', 
        'cost', 
        'execution_date', 
        'next_schedule', 
        'status'
    ];

    // Mengubah format kolom tanggal otomatis menjadi objek Carbon/Date agar bisa dibaca .diffForHumans()
    protected $casts = [
        'next_schedule' => 'date',
        'execution_date' => 'date',
    ];

    /**
     * Relasi balik ke model MedicalDevice (Satu log memiliki satu alat medis)
     */
    public function device(): BelongsTo
    {
        return $this->belongsTo(MedicalDevice::class, 'device_id');
    }

    /**
     * Relasi balik ke model User/Teknisi (Satu log ditangani oleh satu teknisi)
     */
    public function technician(): BelongsTo
    {
        return $this->belongsTo(User::class, 'technician_id');
    }
}