<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Field extends Model
{
    protected $fillable = [
        'name', 
        'crop_type', 
        'planting_date', 
        'status', 
        'area_size', 
        'user_id'
    ];
}
