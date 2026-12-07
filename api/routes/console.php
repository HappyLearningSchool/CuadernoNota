<?php

use App\Infrastructure\Models\OmrClient;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('omr:token:issue {--days=90}', function () {
    $institution = config('omr.institution');
    $days = filter_var($this->option('days'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 365]]);

    if (! is_string($institution) || ! preg_match('/\A[a-z][a-z0-9_-]{0,79}\z/', $institution) || $days === false) {
        $this->error('Configure a valid OMR_INSTITUTION_ID and use an expiry of 1 to 365 days.');

        return 1;
    }

    $client = OmrClient::firstOrCreate(['institution' => $institution]);
    $secret = bin2hex(random_bytes(32));
    $token = $client->tokens()->create([
        'name' => OmrClient::APPLICATION,
        'token' => hash('sha256', $secret),
        'abilities' => [OmrClient::READ],
        'expires_at' => now()->addDays($days),
    ]);

    $this->line($token->getKey().'|'.$secret);

    return 0;
})->purpose('Issue an exam-omr integration token');

Artisan::command('omr:token:revoke {id}', function () {
    $id = filter_var($this->argument('id'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if ($id === false) {
        $this->error('Provide the numeric credential ID.');

        return 1;
    }

    $tokenModel = \Laravel\Sanctum\Sanctum::$personalAccessTokenModel;
    $deleted = $tokenModel::where('tokenable_type', (new OmrClient)->getMorphClass())
        ->whereKey($id)
        ->delete();

    if (! $deleted) {
        $this->error('OMR credential not found.');

        return 1;
    }

    $this->info('OMR credential revoked.');

    return 0;
})->purpose('Revoke an exam-omr integration token by ID');
