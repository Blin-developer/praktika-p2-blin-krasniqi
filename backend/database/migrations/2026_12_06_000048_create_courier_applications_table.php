<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courier_applications', function (Blueprint $table) {
            $table->id();
            $table->string('full_name', 160);
            $table->string('email', 160);
            $table->string('phone', 60);
            $table->string('city', 80);
            $table->string('vehicle', 80);
            $table->string('has_experience', 30)->default('Po');
            $table->string('availability', 80)->default('Orar i Plotë');
            $table->string('status', 30)->default('pending'); // pending, approved, rejected
            $table->text('admin_notes')->nullable();
            $table->foreignId('created_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_courier_id')->nullable()->constrained('couriers')->nullOnDelete();
            $table->foreignId('reviewed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('email');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courier_applications');
    }
};
