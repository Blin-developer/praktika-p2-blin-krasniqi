<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\DeliveryZone;
use App\Models\Product;
use App\Models\User;
use App\Models\UserAddress;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DeliveryCoverageSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocationAndCoverageTest extends TestCase
{
    use RefreshDatabase;

    protected User $customer;
    protected User $otherCustomer;
    protected Branch $prishtinaBranch;
    protected Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->seed(DeliveryCoverageSeeder::class);

        $this->customer        = User::where('role', 'customer')->first();
        $this->otherCustomer   = User::factory()->create(['role' => 'customer']);
        $this->prishtinaBranch = Branch::where('city', 'Prishtinë')->where('is_active', true)->first();
        $this->product         = Product::where('is_available', true)->first();
    }

    public function test_public_cities_returns_all_six_cities_with_real_counts(): void
    {
        $response = $this->getJson('/api/v1/public/cities');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $cities = collect($response->json('data'))->keyBy('name');

        $this->assertTrue($cities->has('Prishtinë'));
        $this->assertTrue($cities->has('Tiranë'));
        $this->assertTrue($cities->has('Prizren'));
        $this->assertTrue($cities->has('Pejë'));
        $this->assertTrue($cities->has('Ferizaj'));
        $this->assertTrue($cities->has('Durrës'));

        $this->assertTrue($cities['Prishtinë']['has_coverage']);
        $this->assertFalse($cities['Pejë']['has_coverage']);
        $this->assertEquals(0, $cities['Pejë']['restaurants_count']);
    }

    public function test_public_restaurants_filters_by_city(): void
    {
        $prishtina = $this->getJson('/api/v1/public/restaurants?city=Prishtin%C3%AB');
        $prishtina->assertStatus(200);
        $this->assertNotEmpty($prishtina->json('data'));

        $peje = $this->getJson('/api/v1/public/restaurants?city=Pej%C3%AB');
        $peje->assertStatus(200);
        $this->assertCount(0, $peje->json('data'));
    }

    public function test_coverage_check_returns_covered_for_valid_prishtina_coordinates(): void
    {
        $response = $this->postJson('/api/v1/public/delivery/check-coverage', [
            'city'      => 'Prishtinë',
            'address'   => 'Bulevardi Nënë Tereza',
            'latitude'  => 42.6629,
            'longitude' => 21.1655,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.covered', true)
            ->assertJsonStructure([
                'data' => [
                    'covered',
                    'city',
                    'matching_branches_count',
                    'recommended_zone' => ['id', 'name', 'delivery_fee'],
                    'distance_km',
                    'message',
                ],
            ]);
    }

    public function test_coverage_check_rejects_out_of_zone_coordinates(): void
    {
        $response = $this->postJson('/api/v1/public/delivery/check-coverage', [
            'city'      => 'Prishtinë',
            'address'   => 'Jashtë zonës',
            'latitude'  => 43.5000,
            'longitude' => 22.5000,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.covered', false);
    }

    public function test_coverage_check_rejects_city_without_coverage(): void
    {
        $response = $this->postJson('/api/v1/public/delivery/check-coverage', [
            'city'    => 'Pejë',
            'address' => 'Qendra, Pejë',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.covered', false)
            ->assertJsonPath('data.matching_branches_count', 0);
    }

    public function test_saved_addresses_crud_and_ownership(): void
    {
        $create = $this->actingAs($this->customer)
            ->postJson('/api/v1/auth/user/addresses', [
                'title'      => 'Shtëpia',
                'city'       => 'Prishtinë',
                'street'     => 'Bulevardi Nënë Tereza 12',
                'latitude'   => 42.6629,
                'longitude'  => 21.1655,
                'is_default' => true,
            ]);

        $create->assertStatus(201)
            ->assertJsonPath('data.city', 'Prishtinë');

        $addrId = $create->json('data.id');

        // Another user cannot edit or delete this address
        $this->actingAs($this->otherCustomer)
            ->putJson("/api/v1/auth/user/addresses/{$addrId}", ['street' => 'Hacked'])
            ->assertStatus(403);

        $this->actingAs($this->otherCustomer)
            ->deleteJson("/api/v1/auth/user/addresses/{$addrId}")
            ->assertStatus(403);

        // Owner can update and delete
        $this->actingAs($this->customer)
            ->putJson("/api/v1/auth/user/addresses/{$addrId}", ['street' => 'Rruga B 45'])
            ->assertStatus(200)
            ->assertJsonPath('data.street', 'Rruga B 45');

        $this->actingAs($this->customer)
            ->deleteJson("/api/v1/auth/user/addresses/{$addrId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('user_addresses', ['id' => $addrId]);
    }

    public function test_checkout_rejects_out_of_zone_coordinates_and_accepts_valid_coordinates(): void
    {
        // Out of zone
        $badOrder = $this->actingAs($this->customer)
            ->postJson('/api/v1/orders', [
                'branch_id'          => $this->prishtinaBranch->id,
                'order_type'         => 'delivery',
                'customer_name'      => $this->customer->name,
                'customer_email'     => $this->customer->email,
                'customer_phone'     => '044111222',
                'payment_method'     => 'cash_on_delivery',
                'delivery_address'   => ['city' => 'Prishtinë', 'street' => 'Jashtë zonës'],
                'delivery_latitude'  => 43.5000,
                'delivery_longitude' => 22.5000,
                'items'              => [['product_id' => $this->product->id, 'quantity' => 2]],
            ]);

        $badOrder->assertStatus(422);

        // Valid coordinates inside Prishtina zone
        $goodOrder = $this->actingAs($this->customer)
            ->postJson('/api/v1/orders', [
                'branch_id'          => $this->prishtinaBranch->id,
                'order_type'         => 'delivery',
                'customer_name'      => $this->customer->name,
                'customer_email'     => $this->customer->email,
                'customer_phone'     => '044111222',
                'payment_method'     => 'cash_on_delivery',
                'delivery_address'   => ['city' => 'Prishtinë', 'street' => 'Bulevardi Nënë Tereza'],
                'delivery_latitude'  => 42.6629,
                'delivery_longitude' => 21.1655,
                'items'              => [['product_id' => $this->product->id, 'quantity' => 2]],
            ]);

        $goodOrder->assertStatus(201)
            ->assertJsonPath('success', true);
    }
}
