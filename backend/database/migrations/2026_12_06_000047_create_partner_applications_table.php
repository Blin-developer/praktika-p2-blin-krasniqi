<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('partner_applications', function (Blueprint $table) {
            $table->id();
            $table->string('restaurant_name', 160);
            $table->string('owner_name', 160);
            $table->string('email', 160);
            $table->string('phone', 60);
            $table->string('city', 80);
            $table->string('cuisine', 80);
            $table->string('address', 255);
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('pending'); // pending, approved, rejected
            $table->text('admin_notes')->nullable();
            $table->foreignId('reviewed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('email');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('partner_applications');
    }
};
