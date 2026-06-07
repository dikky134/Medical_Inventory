<?php

use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use App\Mail\MaintenanceAlertMail;

Schedule::call(function() {
    $upcomingMaintenance = DB::table('maintenance_logs')
        ->join('medial_devices', 'maintenance_logs.device_id', '=', 'medical_devices.id')
        ->join('users', 'maintenance_logs.technician_id', '=', 'user.id')
        ->select('maintenance_logs.id as log_id', 'medical_devices.name as device_name', 'user.id as user_id', 'maintenance_logs.next_schedule')
        ->where('maintenance_logs.next_schedule', '=', now()->addDays(7)->toDateString())
        ->where('maintenance_logs.status', '=', 'scheduled')
        ->get();
        
    foreach($upcomingMaintenance as $item) {
        $alreadyNotified = DB::table('notifications')
            ->where('maintenance_log_id', $item->log_id)
            ->where('user_id', $item->user_id)
            ->exists();

        if (!$alreadyNotified) {
            Mail::to($item->email)->send(new MaintenanceAlertMail($item));

            DB::table('notifications')->insert([
                'maintenance_log_id' => $item->log_id,
                'user_id' => $item->user_id,
                'type' => 'email',
                'sent_at' => now()
            ]);
        }
    }
}) ->dailyAt('07.00');