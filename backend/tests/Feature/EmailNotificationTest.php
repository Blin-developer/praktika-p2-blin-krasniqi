<?php

namespace Tests\Feature;

use App\Mail\CustomerOrderStatusMail;
use App\Mail\RestaurantNewOrderMail;
use App\Models\Branch;
use App\Models\Courier;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Order;
use App\Models\User;
use App\Services\NotificationService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class EmailNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_restaurant_receives_email_and_in_app_notification_on_new_order(): void
    {
        Mail::fake();

        $customer = User::where('role', 'customer')->firstOrFail();
        $branch = Branch::with('restaurant.owner')->firstOrFail();

        $order = Order::create([
            'order_number' => 'TST-MAIL-001',
            'customer_id' => $customer->id,
            'branch_id' => $branch->id,
            'order_type' => 'delivery',
            'customer_name' => $customer->name,
            'customer_email' => $customer->email,
            'customer_phone' => '+38344111222',
            'delivery_address' => 'Prishtinë Qendër',
            'status' => 'pending',
            'subtotal' => 10.00,
            'delivery_fee' => 1.50,
            'tax_amount' => 0.00,
            'total_price' => 11.50,
            'payment_status' => 'pending',
            'payment_method' => 'cash_on_delivery',
        ]);

        app(NotificationService::class)->notifyOrderCreated($order);

        Mail::assertSent(RestaurantNewOrderMail::class, function (RestaurantNewOrderMail $mail) use ($branch, $order) {
            $ownerEmail = $branch->restaurant?->owner?->email;
            return $mail->order->id === $order->id
                && ($ownerEmail ? $mail->hasTo($ownerEmail) : true);
        });

        // In-app notification for customer still created
        $this->assertDatabaseHas('notifications', [
            'user_id' => $customer->id,
            'event_key' => "order:{$order->id}:created:customer",
        ]);
    }

    public function test_customer_receives_emails_for_all_five_status_events_without_duplicates(): void
    {
        Mail::fake();

        $customer = User::where('role', 'customer')->firstOrFail();
        $branch = Branch::firstOrFail();
        $courier = Courier::firstOrFail();

        $order = Order::create([
            'order_number' => 'TST-MAIL-002',
            'customer_id' => $customer->id,
            'branch_id' => $branch->id,
            'order_type' => 'delivery',
            'customer_name' => $customer->name,
            'customer_email' => $customer->email,
            'customer_phone' => '+38344111222',
            'delivery_address' => 'Prishtinë Qendër',
            'status' => 'pending',
            'subtotal' => 12.00,
            'delivery_fee' => 1.50,
            'tax_amount' => 0.00,
            'total_price' => 13.50,
            'payment_status' => 'pending',
            'payment_method' => 'cash_on_delivery',
        ]);

        $delivery = Delivery::create([
            'order_id' => $order->id,
            'branch_id' => $branch->id,
            'courier_id' => $courier->id,
            'status' => 'assigned',
            'delivery_address' => 'Prishtinë Qendër',
            'delivery_fee' => 1.50,
        ]);

        $service = app(NotificationService::class);

        // 1. Accepted (confirmed) + duplicate call
        $service->notifyOrderStatusChanged($order, 'pending', 'confirmed');
        $service->notifyOrderStatusChanged($order, 'pending', 'confirmed');

        // 2. Preparing (in_preparation)
        $service->notifyOrderStatusChanged($order, 'confirmed', 'in_preparation');

        // 3. Handed to courier (picked_up)
        $service->notifyDeliveryStatusChanged($delivery, 'arrived_at_restaurant', 'picked_up');

        // 4. Delivered (both delivery 'delivered' and order 'completed' -> deduplicated to 1 email)
        $service->notifyDeliveryStatusChanged($delivery, 'heading_to_customer', 'delivered');
        $service->notifyOrderStatusChanged($order, 'ready_for_pickup', 'completed');

        // 5. Cancelled
        $service->notifyOrderStatusChanged($order, 'confirmed', 'cancelled', null, 'Kërkesë e klientit');

        Mail::assertSent(CustomerOrderStatusMail::class, 5);
        Mail::assertSent(CustomerOrderStatusMail::class, fn ($m) => $m->hasTo($customer->email) && $m->statusKey === 'confirmed');
        Mail::assertSent(CustomerOrderStatusMail::class, fn ($m) => $m->hasTo($customer->email) && $m->statusKey === 'in_preparation');
        Mail::assertSent(CustomerOrderStatusMail::class, fn ($m) => $m->hasTo($customer->email) && $m->statusKey === 'picked_up');
        Mail::assertSent(CustomerOrderStatusMail::class, fn ($m) => $m->hasTo($customer->email) && $m->statusKey === 'delivered');
        Mail::assertSent(CustomerOrderStatusMail::class, fn ($m) => $m->hasTo($customer->email) && $m->statusKey === 'cancelled');

        // Verify template renders cleanly with TASTIO branding and order number
        $mail = new CustomerOrderStatusMail(
            order: $order,
            statusKey: 'confirmed',
            headline: 'Porosia u pranua nga restoranti',
            statusMessage: 'Porosia juaj u konfirmua.',
            trackingUrl: 'http://localhost:5173/porosite',
        );
        $rendered = $mail->render();
        $this->assertStringContainsString('TASTIO', $rendered);
        $this->assertStringContainsString('TST-MAIL-002', $rendered);
    }

    public function test_email_dispatch_failure_does_not_block_order_or_in_app_notifications(): void
    {
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('SMTP connection failed'));

        $customer = User::where('role', 'customer')->firstOrFail();
        $branch = Branch::firstOrFail();

        $order = Order::create([
            'order_number' => 'TST-MAIL-003',
            'customer_id' => $customer->id,
            'branch_id' => $branch->id,
            'order_type' => 'pickup',
            'customer_name' => $customer->name,
            'customer_email' => $customer->email,
            'customer_phone' => '+38344111222',
            'status' => 'pending',
            'subtotal' => 8.00,
            'delivery_fee' => 0.00,
            'tax_amount' => 0.00,
            'total_price' => 8.00,
            'payment_status' => 'pending',
            'payment_method' => 'cash_on_delivery',
        ]);

        app(NotificationService::class)->notifyOrderStatusChanged($order, 'pending', 'confirmed');

        $this->assertTrue(
            Notification::where('user_id', $customer->id)
                ->where('event_key', "order:{$order->id}:status:confirmed:customer")
                ->exists()
        );
    }
}
