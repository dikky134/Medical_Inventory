<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('medical_devices', function (Blueprint $table) {
            $table->id();
            $table->string('device_code', 50)->unique(); // Kode unik e.g., MED-2026-0001
            $table->string('name', 100);
            $table->string('brand', 100);
            $table->string('model_type', 100);
            $table->string('serial_number', 100)->unique(); // Serial pabrik terverifikasi
            $table->foreignId('room_id')->nullable()->constrained('rooms')->onDelete('set null');
            $table->enum('status', ['tersedia', 'digunakan', 'perbaikan', 'kalibrasi'])->default('tersedia');
            $table->date('purchase_date');
            $table->string('qr_code_url')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('medical_devices');
    }
};
