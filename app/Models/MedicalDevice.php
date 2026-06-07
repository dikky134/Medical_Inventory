<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MedicalDevice extends Model {
    protected $table = 'medical_devices';

    public function room() {
        return $this->belongsTo(Room::class, 'room_id');
    }
}