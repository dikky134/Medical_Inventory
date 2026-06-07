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
        Schema::create('maintenance_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('device_id')->constrained('medical_devices')->onDelete('cascade'); // Relasi ke Alat
            $table->foreignId('technician_id')->nullable()->constrained('users')->onDelete('set null'); // Relasi ke Teknisi
            $table->enum('activity_type', ['rutin', 'perbaikan', 'kalibrasi']);
            $table->text('description');
            $table->decimal('cost', 15, 2)->default(0);
            $table->date('execution_date')->nullable();
            $table->date('next_schedule'); // Dipakai untuk Cron Job H-7
            $table->enum('status', ['scheduled', 'in_progress', 'completed'])->default('scheduled');
            $table->timestamps();
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('maintenance_logs');
    }
};
