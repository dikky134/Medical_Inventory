<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    public function getReport(): JsonResponse
    {
        // Di sini Anda bisa mengambil data asli dari Database nantinya
        $failurePoints = [
            ['name' => 'Power Supply', 'percentage' => 42, 'color' => 'bg-primary'],
            ['name' => 'Calibration Drift', 'percentage' => 28, 'color' => 'bg-secondary'],
            ['name' => 'Mechanical Wear', 'percentage' => 18, 'color' => 'bg-tertiary'],
            ['name' => 'Software Error', 'percentage' => 12, 'color' => 'bg-outline'],
        ];

        $queueItems = [
            ['id' => '#VNT-00892', 'type' => 'Ventilator Pro X1', 'lastService' => '12 Jun 2023', 'risk' => 88, 'riskText' => 'High', 'location' => 'ICU - Bay 4', 'action' => 'Schedule'],
            ['id' => '#MRI-99210', 'type' => 'Magnetom 3T', 'lastService' => '04 May 2024', 'risk' => 12, 'riskText' => 'Low', 'location' => 'Radiology', 'action' => 'View Log'],
            ['id' => '#INF-44011', 'type' => 'Alaris Pump v8', 'lastService' => '28 Jul 2023', 'risk' => 45, 'riskText' => 'Med', 'location' => 'ER - Triage', 'action' => 'Schedule'],
        ];

        return response()->json([
            'status' => 'success',
            'meta' => [
                'fleet_health' => '94.2%',
                'active_tickets' => '12 Assets',
                'avg_downtime' => '4.2 Hours',
                'maintenance_spend' => '$14.2k'
            ],
            'failure_points' => $failurePoints,
            'queue_items' => $queueItems
        ], 200);
    }
}