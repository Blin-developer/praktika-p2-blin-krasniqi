<?php

namespace Tests\Feature;

use App\Models\Restaurant;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\RestaurantAndProductCompletionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicCatalogCompletenessTest extends TestCase
{
    use RefreshDatabase;

    public function test_completion_seeder_populates_babalup_and_categories_and_options(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(RestaurantAndProductCompletionSeeder::class);

        $babalup = Restaurant::with(['menuCategories.products.optionGroups.choices', 'businessCategories'])
            ->where('slug', 'babalup-craft-burger-grill')
            ->firstOrFail();

        $this->assertGreaterThanOrEqual(2, $babalup->menuCategories->count());
        $this->assertGreaterThanOrEqual(5, $babalup->menuCategories->flatMap->products->count());
        $this->assertGreaterThanOrEqual(1, $babalup->businessCategories->count());

        $response = $this->getJson('/api/v1/public/restaurants/babalup-craft-burger-grill');
        $response->assertOk();
        $response->assertJsonPath('data.slug', 'babalup-craft-burger-grill');
        $this->assertNotEmpty($response->json('data.menu_categories'));
    }

    public function test_public_products_endpoint_supports_city_category_and_search_and_checkout(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(RestaurantAndProductCompletionSeeder::class);

        $all = $this->getJson('/api/v1/public/products?city=Prishtinë');
        $all->assertOk();
        $products = $all->json('data');
        $this->assertNotEmpty($products);

        $burger = $this->getJson('/api/v1/public/products?city=Prishtinë&category=burger');
        $burger->assertOk();
        $this->assertNotEmpty($burger->json('data'));

        $firstBurger = $burger->json('data.0');
        $this->assertNotNull($firstBurger['branch_id']);
        $this->assertNotEmpty($firstBurger['option_groups']);

        $customer = User::where('role', 'customer')->firstOrFail();
        $this->actingAs($customer, 'sanctum');

        $choiceId = $firstBurger['option_groups'][0]['choices'][0]['id'] ?? null;

        $orderRes = $this->postJson('/api/v1/orders', [
            'branch_id' => $firstBurger['branch_id'],
            'order_type' => 'pickup',
            'customer_name' => $customer->name,
            'customer_email' => $customer->email,
            'customer_phone' => $customer->phone ?? '+38344111222',
            'payment_method' => 'cash_on_delivery',
            'items' => [
                [
                    'product_id' => $firstBurger['id'],
                    'quantity' => 1,
                    'selected_options' => $choiceId ? [$choiceId] : [],
                ],
            ],
        ]);

        $orderRes->assertCreated();
        $this->assertDatabaseHas('orders', [
            'branch_id' => $firstBurger['branch_id'],
            'customer_email' => $customer->email,
        ]);
    }
}
