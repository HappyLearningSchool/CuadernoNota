<?php

use App\Infrastructure\Models\OmrClient;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('omr_clients', function (Blueprint $table) {
            $table->id();
            $table->string('institution', 80)->unique();
        });
    }

    public function down(): void
    {
        DB::table('personal_access_tokens')->where('tokenable_type', OmrClient::class)->delete();
        Schema::dropIfExists('omr_clients');
    }
};
