<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    /** Where a review was left; shown as a badge on the card. */
    public const SOURCES = ['google' => 'Google', 'facebook' => 'Facebook', 'trustpilot' => 'Trustpilot', 'clutch' => 'Clutch'];

    protected $fillable = ['name', 'role', 'quote', 'rating', 'source', 'reviewed_at', 'is_active', 'sort_order'];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
        'rating' => 'integer',
        'reviewed_at' => 'date:Y-m-d',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }
}
