<?php

namespace App\Infrastructure\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Laravel\Sanctum\Sanctum;

// Machine identity. Only the OMR middleware accepts tokens for this model.
class OmrClient extends Model
{
    public const APPLICATION = 'exam-omr';
    public const READ = 'integration.omr.read';

    public $timestamps = false;

    protected $fillable = ['institution'];

    public function tokens(): MorphMany
    {
        return $this->morphMany(Sanctum::$personalAccessTokenModel, 'tokenable');
    }
}
