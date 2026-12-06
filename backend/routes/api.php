<?php

use App\Http\Controllers\Api\V1\AdminApplicationsController;
use App\Http\Controllers\Api\V1\AdminDeliveryController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BranchController;
use App\Http\Controllers\Api\V1\BusinessCategoryController;
use App\Http\Controllers\Api\V1\CourierController;
use App\Http\Controllers\Api\V1\FinanceController;
use App\Http\Controllers\Api\V1\KdsController;
use App\Http\Controllers\Api\V1\LocationController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PublicApplicationController;
use App\Http\Controllers\Api\V1\RestaurantController;
use App\Http\Controllers\Api\V1\RestaurantOperationsController;
use App\Models\Branch;
use App\Models\BusinessCategory;
use App\Models\Order;
use App\Models\Product;
use App\Models\Restaurant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rrugët API — Tastio (Versioni 1)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    // Kontrolli i Shëndetit & Statusi i Sistemit
    Route::get('/health', function () {
        return response()->json([
            'status' => 'ok',
            'app' => 'Tastio API',
            'version' => '1.0.0',
            'environment' => config('app.env'),
            'timestamp' => now()->toIso8601String()
        ]);
    });

    // Rrugët Publike të Dyqanit
    Route::prefix('public')->group(function () {
        Route::get('/cities', [LocationController::class, 'cities']);
        Route::post('/delivery/check-coverage', [LocationController::class, 'checkCoverage']);

        Route::get('/categories', function () {
            $categories = BusinessCategory::where('is_active', true)->get();
            return response()->json(['data' => $categories]);
        });

        Route::get('/restaurants', function (Request $request) {
            $zoneService = app(\App\Services\DeliveryZoneService::class);
            $cityFilter = $request->filled('city')
                ? $zoneService->normalizeCityName((string) $request->query('city'))
                : null;

            $query = Restaurant::with(['branches' => function ($q) use ($cityFilter) {
                $q->where('is_active', true)
                  ->with(['deliveryZones' => fn ($zq) => $zq->where('is_active', true)->orderBy('sort_order')]);
                if ($cityFilter) {
                    $q->whereRaw('LOWER(city) = ?', [mb_strtolower($cityFilter)]);
                }
            }, 'businessCategories'])->where('status', 'active');

            if ($cityFilter) {
                $query->whereHas('branches', function ($q) use ($cityFilter) {
                    $q->where('is_active', true)
                      ->whereRaw('LOWER(city) = ?', [mb_strtolower($cityFilter)]);
                });
            }

            if ($request->filled('category')) {
                $categorySlug = $request->query('category');
                $query->whereHas('businessCategories', function ($q) use ($categorySlug) {
                    $q->where('slug', $categorySlug);
                });
            }

            $restaurants = $query->get();
            $availService = app(\App\Services\RestaurantAvailabilityService::class);
            foreach ($restaurants as $rest) {
                foreach ($rest->branches as $branch) {
                    $branch->availability = $availService->getBranchAvailability($branch);
                }
            }

            return response()->json(['data' => $restaurants]);
        });

        Route::get('/products', function (Request $request) {
            $zoneService = app(\App\Services\DeliveryZoneService::class);
            $cityFilter = $request->filled('city')
                ? $zoneService->normalizeCityName((string) $request->query('city'))
                : null;
            $search = trim((string) $request->query('search', ''));
            $category = mb_strtolower(trim((string) $request->query('category', '')));
            $availableOnly = filter_var($request->query('available_only', false), FILTER_VALIDATE_BOOLEAN);

            $query = Product::with([
                'menuCategory.restaurant.businessCategories',
                'menuCategory.restaurant.branches' => function ($q) use ($cityFilter) {
                    $q->where('is_active', true);
                    if ($cityFilter) {
                        $q->whereRaw('LOWER(city) = ?', [mb_strtolower($cityFilter)]);
                    }
                },
                'optionGroups.choices' => function ($q) {
                    $q->where('is_available', true)->orderBy('sort_order');
                },
            ])->whereHas('menuCategory', function ($q) use ($cityFilter) {
                $q->where('is_active', true)
                  ->whereHas('restaurant', function ($rq) use ($cityFilter) {
                      $rq->where('status', 'active')
                         ->whereHas('branches', function ($bq) use ($cityFilter) {
                             $bq->where('is_active', true);
                             if ($cityFilter) {
                                 $bq->whereRaw('LOWER(city) = ?', [mb_strtolower($cityFilter)]);
                             }
                         });
                  });
            });

            if ($availableOnly) {
                $query->where('is_available', true)->where('is_out_of_stock', false);
            }

            if ($search !== '') {
                $like = '%' . $search . '%';
                $query->where(function ($q) use ($like) {
                    $q->where('name', 'like', $like)
                      ->orWhere('description', 'like', $like)
                      ->orWhereHas('menuCategory.restaurant', fn ($rq) => $rq->where('name', 'like', $like));
                });
            }

            $products = $query->orderBy('sort_order')->orderBy('id')->get();

            if ($category !== '' && $category !== 'të gjitha' && $category !== 'te gjitha') {
                $products = $products->filter(function ($product) use ($category) {
                    $menuCat = mb_strtolower((string) $product->menuCategory?->name);
                    $prodName = mb_strtolower((string) $product->name);
                    $bizCats = $product->menuCategory?->restaurant?->businessCategories
                        ?->map(fn ($bc) => mb_strtolower($bc->name . ' ' . $bc->slug))
                        ->implode(' ') ?? '';
                    return str_contains($menuCat, $category)
                        || str_contains($prodName, $category)
                        || str_contains($bizCats, $category);
                })->values();
            }

            $mapped = $products->map(function ($product) {
                $restaurant = $product->menuCategory?->restaurant;
                $branch = $restaurant?->branches?->first();

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'base_price' => (float) $product->base_price,
                    'image_url' => $product->image_url,
                    'estimated_prep_minutes' => $product->estimated_prep_minutes,
                    'is_available' => (bool) $product->is_available,
                    'is_out_of_stock' => (bool) $product->is_out_of_stock,
                    'menu_category_id' => $product->menu_category_id,
                    'menu_category_name' => $product->menuCategory?->name,
                    'branch_id' => $branch?->id,
                    'city' => $branch?->city,
                    'restaurant' => $restaurant ? [
                        'id' => $restaurant->id,
                        'name' => $restaurant->name,
                        'slug' => $restaurant->slug,
                        'logo_url' => $restaurant->logo_url,
                        'business_categories' => $restaurant->businessCategories->map(fn ($bc) => [
                            'id' => $bc->id,
                            'name' => $bc->name,
                            'slug' => $bc->slug,
                        ])->values(),
                    ] : null,
                    'option_groups' => $product->optionGroups->sortBy('sort_order')->values(),
                ];
            })->values();

            return response()->json(['data' => $mapped]);
        });

        Route::get('/restaurants/{slug}', function ($slug) {
            $restaurant = Restaurant::with([
                'branches.stations',
                'branches.openingHours',
                'branches.specialOpeningHours',
                'menuCategories.products.optionGroups.choices' => function ($q) {
                    $q->where('is_available', true);
                },
                'businessCategories'
            ])->where('slug', $slug)->where('status', 'active')->firstOrFail();

            // Bashkëngjisim disponueshmërinë dinamike për secilën degë
            $availService = app(\App\Services\RestaurantAvailabilityService::class);
            foreach ($restaurant->branches as $branch) {
                $branch->availability = $availService->getBranchAvailability($branch);
            }

            return response()->json(['data' => $restaurant]);
        });

        Route::get('/branches/{id}/availability', [RestaurantOperationsController::class, 'getBranchAvailability']);

        Route::get('/branches/{id}/menu', function ($id) {
            $branch = Branch::with([
                'restaurant.menuCategories.products.optionGroups.choices' => function ($q) {
                    $q->where('is_available', true);
                },
                'openingHours',
                'specialOpeningHours',
                'stations'
            ])->findOrFail($id);

            $branch->availability = app(\App\Services\RestaurantAvailabilityService::class)->getBranchAvailability($branch);

            return response()->json(['data' => $branch]);
        });

        // Aplikimet publike (Partner Restoranti, Korrier, Biznese, Karriera)
        Route::middleware('throttle:10,1')->group(function () {
            Route::post('/partner-applications', [PublicApplicationController::class, 'storePartnerApplication']);
            Route::post('/courier-applications', [PublicApplicationController::class, 'storeCourierApplication']);
            Route::post('/business-inquiries', [PublicApplicationController::class, 'storeBusinessInquiry']);
            Route::post('/careers/apply', [PublicApplicationController::class, 'storeJobApplication']);
        });
        Route::get('/careers', [PublicApplicationController::class, 'listCareers']);
    });

    // Qasje publike dhe e shpejtë për statusin e degës dhe oraret e disponueshme
    Route::get('/branches/{id}/availability', [RestaurantOperationsController::class, 'getBranchAvailability']);
    Route::get('/branches/{id}/time-slots', [RestaurantOperationsController::class, 'getTimeSlots']);
    Route::get('/branches/{id}/dynamic-wait-time', [RestaurantOperationsController::class, 'getDynamicWaitTime']);
    Route::get('/branches/{id}/delivery-zones', [AdminDeliveryController::class, 'publicBranchZones']);

    // Rrugët e Autentifikimit
    // SECURITY: Rate-limit auth endpoints to prevent brute-force attacks.
    Route::prefix('auth')->group(function () {
        Route::middleware('throttle:10,1')->post('/register', [AuthController::class, 'register']);
        Route::middleware('throttle:10,1')->post('/login', [AuthController::class, 'login']);
        Route::middleware('throttle:5,1')->post('/forgot-password', [AuthController::class, 'forgotPassword']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::put('/profile', [AuthController::class, 'updateProfile']);
            Route::post('/logout', [AuthController::class, 'logout']);

            // Menaxhimi i Adresave të Përdoruesit
            Route::get('/user/addresses', [OrderController::class, 'getAddresses']);
            Route::post('/user/addresses', [OrderController::class, 'saveAddress']);
            Route::put('/user/addresses/{id}', [OrderController::class, 'updateAddress']);
            Route::delete('/user/addresses/{id}', [OrderController::class, 'deleteAddress']);
        });
    });

    // Rrugët e Porosive & Checkout (Krijimi dhe Detajet Publike/Klient)
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{orderNumber}/details', [OrderController::class, 'show']);
    Route::get('/orders/{orderIdentifier}/verify', [OrderController::class, 'verifyOrder']);

    // Faza 8: Pagesat e Simuluara & Statusi i Pagesës
    // SECURITY: Payment simulation requires auth to enforce ownership. Rate-limited to prevent abuse.
    Route::middleware(['auth:sanctum', 'throttle:30,1'])->post('/payments/simulate', [PaymentController::class, 'simulateOnlinePayment']);
    Route::get('/payments/orders/{orderNumber}', [PaymentController::class, 'orderPaymentStatus']);

    // Menaxhimi i Adresave të Përdoruesit & Njoftimet (Faza 7)
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/user/addresses', [OrderController::class, 'getAddresses']);
        Route::post('/user/addresses', [OrderController::class, 'saveAddress']);
        Route::put('/user/addresses/{id}', [OrderController::class, 'updateAddress']);
        Route::delete('/user/addresses/{id}', [OrderController::class, 'deleteAddress']);
        Route::patch('/orders/{idOrOrderNumber}/status', [OrderController::class, 'updateStatus']);
        Route::post('/orders/{orderNumber}/cancel', [OrderController::class, 'cancelOrder']);

        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
        Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
    });

    // Rrugët e Mbrojtura të Klientit
    Route::middleware(['auth:sanctum', 'role:customer,owner,super_admin,branch_manager,kitchen_staff,cashier'])->group(function () {
        Route::get('/orders/my-orders', [OrderController::class, 'myOrders']);

        Route::get('/orders/{orderNumber}/tracking', function ($orderNumber, Request $request) {
            $order = Order::with([
                'branch.restaurant',
                'items.options',
                'statusHistory.changedBy',
                'readyTimeHistory',
                'pickupToken',
                'payment',
                'delivery.courier.user',
                'delivery.deliveryZone',
                'delivery.statusHistory',
            ])
                ->where('order_number', $orderNumber)
                ->firstOrFail();

            if ($request->user()->role === 'customer' && $order->customer_id !== $request->user()->id) {
                return response()->json(['mesazh' => 'Nuk keni autorizim për këtë porosi.', 'message' => 'Unauthorized.'], 403);
            }

            if ($order->delivery) {
                $order->delivery->eta_minutes = app(\App\Services\DeliveryLifecycleService::class)->calculateEtaMinutes($order->delivery);
            }

            return response()->json(['data' => $order]);
        });
    });

    // Rrugët e Mbrojtura të Stafit të Kuzhinës (KDS - Sistemi i Avancuar)
    Route::middleware(['auth:sanctum', 'role:kitchen_staff,branch_manager,super_admin'])->prefix('kds')->group(function () {
        Route::get('/tickets', [KdsController::class, 'index']);
        Route::get('/bumped', [KdsController::class, 'bumped']);
        Route::get('/stats', [KdsController::class, 'stats']);
        Route::get('/sync', [KdsController::class, 'sync']);
        Route::get('/stations', [KdsController::class, 'stations']);
        Route::patch('/items/{itemId}/status', [KdsController::class, 'updateItemStatus']);
        Route::post('/tickets/{orderId}/bump', [KdsController::class, 'bump']);
        Route::post('/tickets/{orderId}/recall', [KdsController::class, 'recall']);
        Route::patch('/tickets/{orderId}/priority', [KdsController::class, 'updatePriority']);
        Route::patch('/tickets/{id}/status', [OrderController::class, 'updateKdsStatus']);
    });

    // Rrugët e Sportelit & Arkëtarit (Verifikimi i Kodit QR)
    Route::middleware(['auth:sanctum', 'role:cashier,branch_manager,super_admin'])->prefix('counter')->group(function () {
        Route::post('/verify-qr', function (Request $request) {
            $request->validate(['token' => 'required|string']);

            $token = \App\Models\PickupToken::with(['order.customer', 'order.items.options', 'order.payment', 'order.branch'])
                ->where('token_hash', hash('sha256', $request->input('token')))
                ->first();

            if (!$token) {
                return response()->json(['mesazh' => 'Kodi QR është i pavlefshëm.', 'message' => 'Invalid QR token.'], 404);
            }

            if ($token->is_redeemed) {
                return response()->json([
                    'mesazh' => 'Ky kod është shfrytëzuar tashmë më herët.',
                    'message' => 'This token has already been redeemed.',
                    'shfrytezuar_ne' => $token->redeemed_at
                ], 409);
            }

            return response()->json([
                'vlefshem' => true,
                'valid' => true,
                'order' => $token->order,
                'short_code' => $token->short_code,
            ]);
        });
    });

    // Rrugët Administrative
    Route::middleware(['auth:sanctum', 'role:super_admin,owner,branch_manager'])->prefix('admin')->group(function () {
        Route::get('/metrics', function () {
            return response()->json([
                'total_users' => \App\Models\User::count(),
                'total_restaurants' => Restaurant::count(),
                'total_branches' => Branch::count(),
                'total_orders' => Order::count(),
                'total_revenue' => Order::where('payment_status', 'paid')->sum('total_price'),
            ]);
        });

        Route::get('/orders', [OrderController::class, 'indexAdmin']);
        Route::get('/orders/{id}', [OrderController::class, 'showAdmin']);
        Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);

        // Faza 6: Menaxhimi i Korrierëve, Dërgesave dhe Zonave të Dërgesës
        Route::get('/couriers', [AdminDeliveryController::class, 'couriersIndex']);
        Route::post('/couriers', [AdminDeliveryController::class, 'courierStore']);
        Route::patch('/couriers/{id}', [AdminDeliveryController::class, 'courierUpdate']);

        Route::get('/deliveries', [AdminDeliveryController::class, 'deliveriesIndex']);
        Route::get('/deliveries/sync', [AdminDeliveryController::class, 'deliveriesSync']);
        Route::get('/deliveries/{id}', [AdminDeliveryController::class, 'deliveryShow']);
        Route::post('/deliveries/{id}/assign', [AdminDeliveryController::class, 'assignManual']);
        Route::post('/deliveries/{id}/auto-assign', [AdminDeliveryController::class, 'assignAuto']);
        Route::patch('/deliveries/{id}/status', [AdminDeliveryController::class, 'updateStatus']);

        Route::get('/delivery-zones', [AdminDeliveryController::class, 'zonesIndex']);
        Route::post('/delivery-zones', [AdminDeliveryController::class, 'zoneStore']);
        Route::put('/delivery-zones/{id}', [AdminDeliveryController::class, 'zoneUpdate']);
        Route::delete('/delivery-zones/{id}', [AdminDeliveryController::class, 'zoneDestroy']);

        // Faza 8: Financa e Restorantit & Transaksionet (Super Admin, Admin, Owner, Branch Manager)
        Route::get('/finance/transactions', [FinanceController::class, 'transactions']);
        Route::get('/finance/restaurant-dashboard', [FinanceController::class, 'restaurantDashboard']);
        Route::get('/finance/commissions', [FinanceController::class, 'commissionsIndex']);
        Route::get('/finance/refunds', [FinanceController::class, 'refundsIndex']);
        Route::post('/finance/refunds', [FinanceController::class, 'storeRefund']);
        Route::get('/finance/payouts', [FinanceController::class, 'payoutsIndex']);
    });

    // Faza 8: Super Admin Financial Control Center
    // SECURITY: 'admin' is not a valid role in TASTIO — only 'super_admin' should access this.
    Route::middleware(['auth:sanctum', 'role:super_admin'])->prefix('admin/finance')->group(function () {
        Route::get('/dashboard', [FinanceController::class, 'adminDashboard']);
        Route::patch('/commissions/settings', [FinanceController::class, 'updateCommissionSettings']);
        Route::post('/refunds/{id}/decision', [FinanceController::class, 'refundDecision']);
        Route::post('/payouts', [FinanceController::class, 'storePayout']);
        Route::post('/payouts/{id}/complete', [FinanceController::class, 'completePayout']);
        Route::post('/payouts/{id}/cancel', [FinanceController::class, 'cancelPayout']);
        Route::post('/adjustments', [FinanceController::class, 'storeAdjustment']);
    });

    // Menaxhimi i Aplikimeve & Karrierës (Vetëm Super Admin)
    Route::middleware(['auth:sanctum', 'role:super_admin'])->prefix('admin')->group(function () {
        Route::get('/applications', [AdminApplicationsController::class, 'index']);
        Route::patch('/applications/partner/{id}', [AdminApplicationsController::class, 'updatePartnerStatus']);
        Route::patch('/applications/courier/{id}', [AdminApplicationsController::class, 'updateCourierStatus']);
        Route::patch('/applications/business/{id}', [AdminApplicationsController::class, 'updateBusinessStatus']);
        Route::patch('/applications/job/{id}', [AdminApplicationsController::class, 'updateJobApplicationStatus']);

        Route::post('/careers', [AdminApplicationsController::class, 'storeCareer']);
        Route::put('/careers/{id}', [AdminApplicationsController::class, 'updateCareer']);
        Route::delete('/careers/{id}', [AdminApplicationsController::class, 'destroyCareer']);
    });

    // Faza 6 & 8: Rrugët e Mbrojtura të Korrierit
    Route::middleware(['auth:sanctum', 'role:courier,super_admin'])->prefix('courier')->group(function () {
        Route::get('/dashboard', [CourierController::class, 'dashboard']);
        Route::get('/sync', [CourierController::class, 'sync']);
        Route::patch('/availability', [CourierController::class, 'updateAvailability']);
        Route::post('/location', [CourierController::class, 'updateLocation']);
        Route::post('/deliveries/{id}/accept', [CourierController::class, 'acceptDelivery']);
        Route::post('/deliveries/{id}/reject', [CourierController::class, 'rejectDelivery']);
        Route::post('/deliveries/{id}/collect-cod', [PaymentController::class, 'collectCod']);
        Route::patch('/deliveries/{id}/status', [CourierController::class, 'updateDeliveryStatus']);
        Route::post('/deliveries/{id}/status', [CourierController::class, 'updateDeliveryStatus']);
        Route::get('/deliveries/history', [CourierController::class, 'history']);
        Route::get('/earnings', [FinanceController::class, 'courierEarnings']);
    });

    // Faza 3 & 4: Menaxhimi i Operacioneve, Disponueshmërisë, Orareve, Stokut dhe Kapacitetit
    Route::middleware(['auth:sanctum', 'role:super_admin,owner,branch_manager'])->prefix('operations')->group(function () {
        Route::get('/branches/{id}', [RestaurantOperationsController::class, 'getBranchOperations']);
        Route::put('/branches/{id}/opening-hours', [RestaurantOperationsController::class, 'updateOpeningHours']);
        Route::post('/branches/{id}/temporary-closure', [RestaurantOperationsController::class, 'updateTemporaryClosure']);
        Route::post('/branches/{id}/prep-time', [RestaurantOperationsController::class, 'updatePrepTime']);
        Route::get('/branches/{id}/special-hours', [RestaurantOperationsController::class, 'getSpecialHours']);
        Route::post('/branches/{id}/special-hours', [RestaurantOperationsController::class, 'saveSpecialHour']);
        Route::delete('/branches/{id}/special-hours/{specialHourId}', [RestaurantOperationsController::class, 'deleteSpecialHour']);
        Route::get('/branches/{id}/products', [RestaurantOperationsController::class, 'getBranchProducts']);
        Route::patch('/products/{id}/availability', [RestaurantOperationsController::class, 'updateProductAvailability']);

        // Faza 4: Kapaciteti & Slotet
        Route::get('/branches/{id}/capacity', [RestaurantOperationsController::class, 'getCapacityOverview']);
        Route::put('/branches/{id}/capacity', [RestaurantOperationsController::class, 'updateCapacitySettings']);
        Route::post('/branches/{id}/capacity-overrides', [RestaurantOperationsController::class, 'saveCapacityOverride']);
        Route::delete('/branches/{id}/capacity-overrides/{overrideId}', [RestaurantOperationsController::class, 'deleteCapacityOverride']);
        Route::get('/branches/{id}/scheduled-orders', [RestaurantOperationsController::class, 'getScheduledOrders']);
    });

    // Alias për thirrje brenda admin-it
    Route::middleware(['auth:sanctum', 'role:super_admin,owner,branch_manager'])->prefix('admin/operations')->group(function () {
        Route::get('/branches/{id}', [RestaurantOperationsController::class, 'getBranchOperations']);
        Route::put('/branches/{id}/opening-hours', [RestaurantOperationsController::class, 'updateOpeningHours']);
        Route::post('/branches/{id}/temporary-closure', [RestaurantOperationsController::class, 'updateTemporaryClosure']);
        Route::post('/branches/{id}/prep-time', [RestaurantOperationsController::class, 'updatePrepTime']);
        Route::get('/branches/{id}/special-hours', [RestaurantOperationsController::class, 'getSpecialHours']);
        Route::post('/branches/{id}/special-hours', [RestaurantOperationsController::class, 'saveSpecialHour']);
        Route::delete('/branches/{id}/special-hours/{specialHourId}', [RestaurantOperationsController::class, 'deleteSpecialHour']);
        Route::get('/branches/{id}/products', [RestaurantOperationsController::class, 'getBranchProducts']);
        Route::patch('/products/{id}/availability', [RestaurantOperationsController::class, 'updateProductAvailability']);

        // Faza 4: Kapaciteti & Slotet
        Route::get('/branches/{id}/capacity', [RestaurantOperationsController::class, 'getCapacityOverview']);
        Route::put('/branches/{id}/capacity', [RestaurantOperationsController::class, 'updateCapacitySettings']);
        Route::post('/branches/{id}/capacity-overrides', [RestaurantOperationsController::class, 'saveCapacityOverride']);
        Route::delete('/branches/{id}/capacity-overrides/{overrideId}', [RestaurantOperationsController::class, 'deleteCapacityOverride']);
        Route::get('/branches/{id}/scheduled-orders', [RestaurantOperationsController::class, 'getScheduledOrders']);
    });
});
