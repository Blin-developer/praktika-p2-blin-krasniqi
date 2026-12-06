<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('company_name', 160);
            $table->string('contact_name', 160);
            $table->string('work_email', 160);
            $table->string('phone', 60);
            $table->string('employee_count', 60)->default('11-50');
            $table->string('service_type', 120);
            $table->string('city', 80);
            $table->text('message')->nullable();
            $table->string('status', 30)->default('pending'); // pending, contacted, approved, rejected
            $table->text('admin_notes')->nullable();
            $table->foreignId('reviewed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('work_email');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_inquiries');
    }
};
