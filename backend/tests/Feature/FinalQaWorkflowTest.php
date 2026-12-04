<?php

namespace Tests\Feature;

use App\Models\Courier;
use App\Models\Delivery;
use App\Models\DeliveryZone;
use App\Models\Order;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DeliveryCoverageSeeder;
use Database\Seeders\RestaurantAndProductCompletionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinalQaWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->seed(DeliveryCoverageSeeder::class);
        $this->seed(RestaurantAndProductCompletionSeeder::class);
    }

    public function test_full_customer_merchant_kds_courier_and_super_admin_workflows(): void
    {
        // ============================================================
        // 1. CUSTOMER WORKFLOW
        // ============================================================
        $citiesRes = $this->getJson('/api/v1/public/cities');
        $citiesRes->assertOk();
        $this->assertNotEmpty($citiesRes->json('data'));

        $coverageRes = $this->postJson('/api/v1/public/delivery/check-coverage', [
            'city' => 'Prishtinë',
            'latitude' => 42.6629,
            'longitude' => 21.1655,
        ]);
        $coverageRes->assertOk();

        $restaurantsRes = $this->getJson('/api/v1/public/restaurants?city=Prishtinë');
        $restaurantsRes->assertOk();
        $this->assertNotEmpty($restaurantsRes->json('data'));

        $productsRes = $this->getJson('/api/v1/public/products?city=Prishtinë&category=burger');
        $productsRes->assertOk();
        $burger = $productsRes->json('data.0');
        $this->assertNotNull($burger);

        $branchId = $burger['branch_id'];
        $zone = DeliveryZone::where('branch_id', $branchId)->where('is_active', true)->first();
        $choice = $burger['option_groups'][0]['choices'][0] ?? null;

        $customer = User::where('role', 'customer')->firstOrFail();
        $this->actingAs($customer, 'sanctum');

        $orderPayload = [
            'branch_id' => $branchId,
            'order_type' => 'delivery',
            'customer_name' => $customer->name,
            'customer_email' => $customer->email,
            'customer_phone' => $customer->phone ?? '+38344111222',
            'delivery_address' => 'Bulevardi Nënë Tereza Nr. 10, Prishtinë',
            'delivery_city' => 'Prishtinë',
            'delivery_zone_id' => $zone?->id,
            'payment_method' => 'cash_on_delivery',
            'items' => [
                [
                    'product_id' => $burger['id'],
                    'quantity' => 2,
                    'selected_choices' => $choice ? [$choice['id']] : [],
                ],
            ],
        ];

        $orderRes = $this->postJson('/api/v1/orders', $orderPayload);
        $orderRes->assertCreated();

        $order = Order::where('customer_email', $customer->email)->latest('id')->firstOrFail();
        $expectedUnit = (float) $burger['base_price'] + ($choice ? (float) $choice['additional_price'] : 0.0);
        $expectedSubtotal = round($expectedUnit * 2, 2);
        $this->assertEquals($expectedSubtotal, round((float) $order->subtotal, 2));
        $this->assertEquals(
            round((float) $order->subtotal + (float) $order->delivery_fee + (float) $order->tax_amount, 2),
            round((float) $order->total_price, 2)
        );

        $trackingRes = $this->getJson("/api/v1/orders/{$order->order_number}/tracking");
        $trackingRes->assertOk();

        $myOrdersRes = $this->getJson('/api/v1/orders/my-orders');
        $myOrdersRes->assertOk();

        $notifRes = $this->getJson('/api/v1/notifications');
        $notifRes->assertOk();

        // Customer RBAC guard checks
        $this->getJson('/api/v1/admin/metrics')->assertForbidden();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertForbidden();
        $this->getJson('/api/v1/kds/tickets')->assertForbidden();
        $this->getJson('/api/v1/courier/dashboard')->assertForbidden();

        // ============================================================
        // 2. MERCHANT & KDS WORKFLOW
        // ============================================================
        $manager = User::where('role', 'branch_manager')->first()
            ?? User::where('role', 'owner')->firstOrFail();
        $this->actingAs($manager, 'sanctum');

        $this->getJson('/api/v1/admin/orders')->assertOk();
        $this->getJson("/api/v1/operations/branches/{$branchId}/products")->assertOk();
        $this->getJson('/api/v1/admin/finance/restaurant-dashboard')->assertOk();

        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'confirmed'])->assertOk();
        $this->patchJson("/api/v1/admin/orders/{$order->id}/status", ['status' => 'in_preparation'])->assertOk();

        // KDS views & ready transition
        $this->getJson('/api/v1/kds/tickets')->assertOk();
        $this->getJson('/api/v1/kds/stats')->assertOk();
        $this->patchJson("/api/v1/kds/tickets/{$order->id}/status", ['status' => 'ready_for_pickup'])->assertOk();

        // ============================================================
        // 3. COURIER WORKFLOW
        // ============================================================
        $courierRecord = Courier::with('user')->first();
        if ($courierRecord && $courierRecord->user) {
            $this->actingAs($courierRecord->user, 'sanctum');
            $this->patchJson('/api/v1/courier/availability', ['availability_status' => 'available'])->assertOk();
            $this->getJson('/api/v1/courier/dashboard')->assertOk();

            $delivery = Delivery::where('order_id', $order->id)->first();
            if ($delivery) {
                if (!$delivery->courier_id) {
                    $this->actingAs($manager, 'sanctum');
                    $this->postJson("/api/v1/admin/deliveries/{$delivery->id}/assign", ['courier_id' => $courierRecord->id])->assertOk();
                    $delivery->refresh();
                }

                $assignedUser = Courier::with('user')->find($delivery->courier_id)?->user ?? $courierRecord->user;
                $this->actingAs($assignedUser, 'sanctum');
                $this->postJson("/api/v1/courier/deliveries/{$delivery->id}/accept")->assertOk();
                $this->patchJson("/api/v1/courier/deliveries/{$delivery->id}/status", ['status' => 'picked_up'])->assertOk();
                $this->patchJson("/api/v1/courier/deliveries/{$delivery->id}/status", ['status' => 'heading_to_customer'])->assertOk();
                $this->patchJson("/api/v1/courier/deliveries/{$delivery->id}/status", ['status' => 'delivered'])->assertOk();
            }

            $this->getJson('/api/v1/courier/earnings')->assertOk();
            $this->getJson('/api/v1/courier/deliveries/history')->assertOk();
        }

        // ============================================================
        // 4. SUPER ADMIN WORKFLOW
        // ============================================================
        $superAdmin = User::where('role', 'super_admin')->firstOrFail();
        $this->actingAs($superAdmin, 'sanctum');

        $this->getJson('/api/v1/admin/metrics')->assertOk();
        $this->getJson('/api/v1/admin/finance/dashboard')->assertOk();
        $this->getJson('/api/v1/admin/finance/transactions')->assertOk();
        $this->getJson('/api/v1/admin/finance/commissions')->assertOk();
        $this->getJson('/api/v1/admin/finance/refunds')->assertOk();
        $this->getJson('/api/v1/admin/finance/payouts')->assertOk();
    }
}
