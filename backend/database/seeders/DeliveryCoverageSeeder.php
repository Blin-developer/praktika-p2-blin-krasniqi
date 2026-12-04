<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\DeliveryZone;
use App\Models\OpeningHour;
use App\Models\Restaurant;
use Illuminate\Database\Seeder;

/**
 * Shton zonat reale të dërgesës për degët e Prishtinës dhe degë demonstruese
 * të shënuara qartë për Tiranë dhe Prizren. Pejë, Ferizaj dhe Durrës lihen
 * pa degë për të reflektuar gjendjen reale kur një qytet nuk ka mbulim ende.
 */
class DeliveryCoverageSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Zonat e dërgesës për të gjitha degët aktive në Prishtinë
        $prishtinaBranches = Branch::where('city', 'Prishtinë')->get();
        foreach ($prishtinaBranches as $branch) {
            $zones = [
                [
                    'name' => 'Qendër & Pejton',
                    'city' => 'Prishtinë',
                    'description' => 'Bulevardi Nënë Tereza, Qafa, Pejton dhe Tophane',
                    'delivery_fee' => 0.99,
                    'min_order_amount' => 5.00,
                    'estimated_delivery_minutes' => 22,
                    'max_distance_km' => 3.00,
                    'center_latitude' => $branch->latitude ?: 42.6629140,
                    'center_longitude' => $branch->longitude ?: 21.1655030,
                    'is_active' => true,
                    'sort_order' => 1,
                ],
                [
                    'name' => 'Dardani, Ulpianë & Lakrishtë',
                    'city' => 'Prishtinë',
                    'description' => 'Lagjet Dardani, Ulpianë, Lakrishtë dhe Kalabria',
                    'delivery_fee' => 1.20,
                    'min_order_amount' => 6.00,
                    'estimated_delivery_minutes' => 28,
                    'max_distance_km' => 5.00,
                    'center_latitude' => 42.6545000,
                    'center_longitude' => 21.1538000,
                    'is_active' => true,
                    'sort_order' => 2,
                ],
                [
                    'name' => 'Bregu i Diellit, Aktash & Mati 1',
                    'city' => 'Prishtinë',
                    'description' => 'Bregu i Diellit, Aktash, Rruga B dhe Mati 1',
                    'delivery_fee' => 1.50,
                    'min_order_amount' => 8.00,
                    'estimated_delivery_minutes' => 34,
                    'max_distance_km' => 6.50,
                    'center_latitude' => 42.6512000,
                    'center_longitude' => 21.1765000,
                    'is_active' => true,
                    'sort_order' => 3,
                ],
                [
                    'name' => 'Veternik & Zonat e Gjera',
                    'city' => 'Prishtinë',
                    'description' => 'Veternik, Arbëri dhe periferia e afërt e Prishtinës',
                    'delivery_fee' => 2.00,
                    'min_order_amount' => 10.00,
                    'estimated_delivery_minutes' => 42,
                    'max_distance_km' => 9.50,
                    'center_latitude' => 42.6420000,
                    'center_longitude' => 21.1580000,
                    'is_active' => true,
                    'sort_order' => 4,
                ],
            ];

            foreach ($zones as $z) {
                DeliveryZone::updateOrCreate(
                    ['branch_id' => $branch->id, 'name' => $z['name']],
                    $z
                );
            }
        }

        // 2. Degë demonstruese në Tiranë (për restorantin Sushico)
        $sushiRest = Restaurant::where('slug', 'sushico-tirana')->first();
        if ($sushiRest) {
            $tiranaBranch = Branch::firstOrCreate(
                ['restaurant_id' => $sushiRest->id, 'city' => 'Tiranë'],
                [
                    'name' => 'Sushico Tiranë — Ish-Blloku',
                    'phone' => '+355 4 222 1000',
                    'address' => 'Rruga Ismail Qemali, Ish-Blloku, Tiranë',
                    'latitude' => 41.3189000,
                    'longitude' => 19.8142000,
                    'timezone' => 'Europe/Tirane',
                    'default_prep_time_minutes' => 25,
                    'is_active' => true,
                ]
            );

            $this->ensureOpeningHours($tiranaBranch->id);

            DeliveryZone::updateOrCreate(
                ['branch_id' => $tiranaBranch->id, 'name' => 'Ish-Blloku & Qendër'],
                [
                    'city' => 'Tiranë',
                    'description' => 'Sheshi Skënderbej, Ish-Blloku, Komuna e Parisit',
                    'delivery_fee' => 1.50,
                    'min_order_amount' => 7.00,
                    'estimated_delivery_minutes' => 28,
                    'max_distance_km' => 6.00,
                    'center_latitude' => 41.3235000,
                    'center_longitude' => 19.8180000,
                    'is_active' => true,
                    'sort_order' => 1,
                ]
            );
        }

        // 3. Degë demonstruese në Prizren (për restorantin Taverna Tradicionale)
        $tavernaRest = Restaurant::where('slug', 'taverna-tirona-grill')->first();
        if ($tavernaRest) {
            $prizrenBranch = Branch::firstOrCreate(
                ['restaurant_id' => $tavernaRest->id, 'city' => 'Prizren'],
                [
                    'name' => 'Taverna Tradicionale — Shadërvan',
                    'phone' => '+383 29 222 333',
                    'address' => 'Sheshi Shadërvan, Prizren',
                    'latitude' => 42.2089000,
                    'longitude' => 20.7408000,
                    'timezone' => 'Europe/Belgrade',
                    'default_prep_time_minutes' => 25,
                    'is_active' => true,
                ]
            );

            $this->ensureOpeningHours($prizrenBranch->id);

            DeliveryZone::updateOrCreate(
                ['branch_id' => $prizrenBranch->id, 'name' => 'Shadërvan & Qendër'],
                [
                    'city' => 'Prizren',
                    'description' => 'Shadërvan, Bazhdarhane, Ortakoll',
                    'delivery_fee' => 1.00,
                    'min_order_amount' => 6.00,
                    'estimated_delivery_minutes' => 25,
                    'max_distance_km' => 5.50,
                    'center_latitude' => 42.2120000,
                    'center_longitude' => 20.7390000,
                    'is_active' => true,
                    'sort_order' => 1,
                ]
            );
        }
    }

    private function ensureOpeningHours(int $branchId): void
    {
        for ($day = 0; $day <= 6; $day++) {
            OpeningHour::firstOrCreate(
                ['branch_id' => $branchId, 'day_of_week' => $day],
                [
                    'open_time' => '08:00:00',
                    'close_time' => '23:30:00',
                    'is_closed' => false,
                ]
            );
        }
    }
}
