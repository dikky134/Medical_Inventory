<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardApiController;

Route::get('/analytics/department-distribution', [DashboardApiController::class, 'departmentDistribution']);