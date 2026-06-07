<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Room extends Model {
    protected $fillable = ['room_name', 'floor'];

    public function medicalDevices() {
        return $this->hasMany(MedicalDevice::class, 'room_id');
    }
}