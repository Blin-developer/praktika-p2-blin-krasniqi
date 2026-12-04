<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\Courier;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SuperAdminAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_super_admin_has_global_access_across_all_modules(): void
    {
        $superAdmin = User::where('role', 'super_admin')->firstOrFail();
        $branch = Branch::firstOrFail();

        $this->actingAs($superAdmin, 'sanctum');

        // 1. Kuzhina (KDS)
        $this->getJson('/api/v1/kds/tickets')->assertOk();
        $this->getJson('/api/v1/kds/stats')->assertOk();
        $this->getJson('/api/v1/kds/stations')->assertOk();

        // 2. Paneli Admin & Financa
        $this->getJson('/api/v1/admin/metrics')->assertOk();
        $this->getJson('/api/v1/admin/orders')->assertOk();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertOk();

        // 3. Operacionet & Orari
        $this->getJson("/api/v1/operations/branches/{$branch->id}")->assertOk();
        $this->getJson("/api/v1/operations/branches/{$branch->id}/products")->assertOk();

        // 4. Porositë & Njoftimet
        $this->getJson('/api/v1/orders/my-orders')->assertOk();
        $this->getJson('/api/v1/notifications')->assertOk();

        // 5. Paneli i Korrierit
        $this->getJson('/api/v1/courier/dashboard')->assertOk();
        $this->getJson('/api/v1/courier/sync')->assertOk();
        $this->getJson('/api/v1/courier/earnings')->assertOk();
        $this->getJson('/api/v1/courier/deliveries/history')->assertOk();

        // 6. Cilësimet e Llogarisë
        $this->getJson('/api/v1/auth/me')->assertOk();
        $this->putJson('/api/v1/auth/profile', [
            'name' => 'Super Admin Test',
            'phone' => '+38344111222',
        ])->assertOk();
    }

    public function test_other_roles_do_not_gain_unauthorized_privileges(): void
    {
        $branch = Branch::firstOrFail();

        $customer = User::where('role', 'customer')->firstOrFail();
        $this->actingAs($customer, 'sanctum');
        $this->getJson('/api/v1/kds/tickets')->assertForbidden();
        $this->getJson('/api/v1/admin/metrics')->assertForbidden();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertForbidden();
        $this->getJson("/api/v1/operations/branches/{$branch->id}")->assertForbidden();
        $this->getJson('/api/v1/courier/dashboard')->assertForbidden();

        $kitchen = User::where('role', 'kitchen_staff')->firstOrFail();
        $this->actingAs($kitchen, 'sanctum');
        $this->getJson('/api/v1/kds/tickets')->assertOk();
        $this->getJson('/api/v1/admin/metrics')->assertForbidden();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertForbidden();
        $this->getJson("/api/v1/operations/branches/{$branch->id}")->assertForbidden();
        $this->getJson('/api/v1/courier/dashboard')->assertForbidden();

        $courierUser = Courier::with('user')->firstOrFail()->user;
        $this->actingAs($courierUser, 'sanctum');
        $this->getJson('/api/v1/courier/dashboard')->assertOk();
        $this->getJson('/api/v1/kds/tickets')->assertForbidden();
        $this->getJson('/api/v1/admin/metrics')->assertForbidden();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertForbidden();
        $this->getJson("/api/v1/operations/branches/{$branch->id}")->assertForbidden();

        $manager = User::where('role', 'branch_manager')->firstOrFail();
        $this->actingAs($manager, 'sanctum');
        $this->getJson('/api/v1/admin/metrics')->assertOk();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertForbidden();
        $this->getJson('/api/v1/courier/dashboard')->assertForbidden();
    }
}
