<?php

namespace Tests\Feature;

use App\Mail\ApplicationNotificationMail;
use App\Models\Courier;
use App\Models\CourierApplication;
use App\Models\JobOpening;
use App\Models\PartnerApplication;
use App\Models\Restaurant;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\JobOpeningSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ApplicationsAndCareersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->seed(JobOpeningSeeder::class);
    }

    public function test_partner_application_flow_validation_duplicate_and_admin_approval(): void
    {
        Mail::fake();

        // Validation failure
        $this->postJson('/api/v1/public/partner-applications', [
            'restaurant_name' => '',
            'email' => 'not-an-email',
        ])->assertStatus(422);

        $payload = [
            'restaurant_name' => 'Test Trattoria QA',
            'owner_name' => 'Arben Hoxha',
            'email' => 'arben.qa@example.com',
            'phone' => '+38344123456',
            'city' => 'Prishtinë',
            'cuisine' => 'Pica',
            'address' => 'Rruga B, Nr. 10',
            'notes' => 'Test notes',
        ];

        $this->postJson('/api/v1/public/partner-applications', $payload)
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('partner_applications', [
            'restaurant_name' => 'Test Trattoria QA',
            'email' => 'arben.qa@example.com',
            'status' => 'pending',
        ]);

        // Duplicate blocked
        $this->postJson('/api/v1/public/partner-applications', $payload)->assertStatus(409);

        Mail::assertSent(ApplicationNotificationMail::class, fn ($m) => $m->hasTo('arben.qa@example.com'));

        $app = PartnerApplication::where('email', 'arben.qa@example.com')->firstOrFail();
        $restaurantsBefore = Restaurant::count();

        $superAdmin = User::where('role', 'super_admin')->firstOrFail();
        $this->actingAs($superAdmin, 'sanctum');

        $this->patchJson("/api/v1/admin/applications/partner/{$app->id}", [
            'status' => 'approved',
            'admin_notes' => 'Dokumentacioni i plotë.',
        ])->assertOk();

        $this->assertDatabaseHas('partner_applications', [
            'id' => $app->id,
            'status' => 'approved',
        ]);
        // Approving partner application must NOT auto-create a restaurant
        $this->assertEquals($restaurantsBefore, Restaurant::count());
    }

    public function test_courier_application_approval_creates_courier_account_without_duplicates(): void
    {
        Mail::fake();

        $payload = [
            'full_name' => 'Valon Berisha',
            'email' => 'valon.courier.qa@example.com',
            'phone' => '+38349123123',
            'city' => 'Prishtinë',
            'vehicle' => 'Motoçikletë',
            'has_experience' => 'Po',
            'availability' => 'Orar i Plotë',
        ];

        $this->postJson('/api/v1/public/courier-applications', $payload)->assertCreated();
        $this->postJson('/api/v1/public/courier-applications', $payload)->assertStatus(409);

        // Before approval, no courier user exists
        $this->assertDatabaseMissing('users', ['email' => 'valon.courier.qa@example.com']);

        $app = CourierApplication::where('email', 'valon.courier.qa@example.com')->firstOrFail();
        $superAdmin = User::where('role', 'super_admin')->firstOrFail();
        $this->actingAs($superAdmin, 'sanctum');

        $this->patchJson("/api/v1/admin/applications/courier/{$app->id}", [
            'status' => 'approved',
        ])->assertOk();

        $createdUser = User::where('email', 'valon.courier.qa@example.com')->firstOrFail();
        $this->assertEquals('courier', $createdUser->role);
        $this->assertDatabaseHas('couriers', [
            'user_id' => $createdUser->id,
            'vehicle_type' => 'scooter',
        ]);

        // Re-approving does NOT duplicate user or courier
        $courierCount = Courier::where('user_id', $createdUser->id)->count();
        $this->patchJson("/api/v1/admin/applications/courier/{$app->id}", [
            'status' => 'approved',
        ])->assertOk();
        $this->assertEquals($courierCount, Courier::where('user_id', $createdUser->id)->count());
    }

    public function test_business_inquiry_and_careers_flows_and_strict_rbac(): void
    {
        Mail::fake();

        // Business inquiry
        $bizPayload = [
            'company_name' => 'Tech Kosova SHPK',
            'contact_name' => 'Driton Kastrati',
            'work_email' => 'driton@techkosova.example.com',
            'phone' => '+38344999888',
            'employee_count' => '11-50',
            'service_type' => 'Dreka Ditore për Ekipin',
            'city' => 'Prishtinë',
        ];

        $this->postJson('/api/v1/public/business-inquiries', $bizPayload)->assertCreated();
        $this->postJson('/api/v1/public/business-inquiries', $bizPayload)->assertStatus(409);

        // Public careers list
        $careersRes = $this->getJson('/api/v1/public/careers')->assertOk();
        $this->assertNotEmpty($careersRes->json('data'));
        $firstJob = JobOpening::firstOrFail();

        $jobPayload = [
            'job_opening_id' => $firstJob->id,
            'position_title' => $firstJob->title,
            'full_name' => 'Lira Gashi',
            'email' => 'lira.gashi@example.com',
            'phone' => '+38349777666',
            'city' => 'Prishtinë',
            'linkedin_or_cv_url' => 'https://www.linkedin.com/in/lira-gashi',
            'message' => 'Kam përvojë 3 vjeçare.',
        ];

        $this->postJson('/api/v1/public/careers/apply', $jobPayload)->assertCreated();
        $this->postJson('/api/v1/public/careers/apply', $jobPayload)->assertStatus(409);

        // RBAC: non-super_admin roles must get 403
        foreach (['customer', 'owner', 'branch_manager', 'kitchen_staff'] as $role) {
            $user = User::where('role', $role)->first();
            if ($user) {
                $this->actingAs($user, 'sanctum');
                $this->getJson('/api/v1/admin/applications')->assertForbidden();
                $this->postJson('/api/v1/admin/careers', ['title' => 'Unauthorized'])->assertForbidden();
            }
        }

        $courierUser = Courier::with('user')->first()?->user;
        if ($courierUser) {
            $this->actingAs($courierUser, 'sanctum');
            $this->getJson('/api/v1/admin/applications')->assertForbidden();
        }

        // Super Admin can view & manage everything
        $superAdmin = User::where('role', 'super_admin')->firstOrFail();
        $this->actingAs($superAdmin, 'sanctum');

        $adminIndex = $this->getJson('/api/v1/admin/applications')->assertOk();
        $this->assertNotEmpty($adminIndex->json('data.business_inquiries'));
        $this->assertNotEmpty($adminIndex->json('data.job_applications'));

        $bizId = $adminIndex->json('data.business_inquiries.0.id');
        $jobAppId = $adminIndex->json('data.job_applications.0.id');

        $this->patchJson("/api/v1/admin/applications/business/{$bizId}", ['status' => 'contacted'])->assertOk();
        $this->patchJson("/api/v1/admin/applications/job/{$jobAppId}", ['status' => 'shortlisted'])->assertOk();

        // Super Admin creates & deletes a job opening
        $newJobRes = $this->postJson('/api/v1/admin/careers', [
            'title' => 'QA Engineer',
            'department' => 'Engineering',
            'location' => 'Prishtinë',
            'employment_type' => 'Orar i plotë',
            'description' => 'Testim automatik dhe manual i platformës Tastio.',
            'requirements' => ['PHPUnit', 'React'],
        ])->assertCreated();

        $newJobId = $newJobRes->json('data.id');
        $this->putJson("/api/v1/admin/careers/{$newJobId}", ['is_active' => false])->assertOk();
        $this->deleteJson("/api/v1/admin/careers/{$newJobId}")->assertOk();
    }
}
