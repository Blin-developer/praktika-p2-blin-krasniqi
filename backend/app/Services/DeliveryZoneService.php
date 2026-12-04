<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\DeliveryZone;
use Illuminate\Validation\ValidationException;

class DeliveryZoneService
{
    /**
     * Llogarit distancën në kilometra mes dy pikave gjeografike (Haversine formula).
     */
    public function haversineKm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $earthRadius = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLon = deg2rad($lon2 - $lon1);

        $a = sin($dLat / 2) * sin($dLat / 2)
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) * sin($dLon / 2);
        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        return round($earthRadius * $c, 2);
    }

    /**
     * Merr zonat e dërgesës për një degë specifike.
     */
    public function getZonesForBranch(int $branchId, bool $activeOnly = true)
    {
        $query = DeliveryZone::where('branch_id', $branchId)
            ->orderBy('sort_order', 'asc')
            ->orderBy('name', 'asc');

        if ($activeOnly) {
            $query->where('is_active', true);
        }

        return $query->get();
    }

    /**
     * Kontrollon mbulimin e dërgesës për një qytet / koordinatë (për Home, Search & Checkout).
     */
    public function checkCoverage(
        string $city,
        ?float $latitude = null,
        ?float $longitude = null,
        ?int $branchId = null
    ): array {
        $normalizedCity = $this->normalizeCityName($city);

        $branchesQuery = Branch::with(['restaurant:id,name,slug,status'])
            ->where('is_active', true)
            ->whereHas('restaurant', fn ($q) => $q->where('status', 'active'));

        if ($branchId) {
            $branchesQuery->where('id', $branchId);
        } else {
            $branchesQuery->whereRaw('LOWER(city) = ?', [mb_strtolower($normalizedCity)]);
        }

        $branches = $branchesQuery->get();

        if ($branches->isEmpty()) {
            return [
                'covered' => false,
                'city' => $normalizedCity,
                'matching_branches_count' => 0,
                'recommended_zone' => null,
                'distance_km' => null,
                'message' => "Aktualisht nuk ka restorante me dërgesë aktive në {$normalizedCity}.",
            ];
        }

        $branchIds = $branches->pluck('id')->all();
        $zones = DeliveryZone::whereIn('branch_id', $branchIds)
            ->where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->orderBy('delivery_fee', 'asc')
            ->get();

        // Nëse nuk ka koordinata (kërkim tekstual i lirë në qytet të mbështetur)
        if ($latitude === null || $longitude === null) {
            $defaultZone = $zones->first();
            return [
                'covered' => true,
                'city' => $normalizedCity,
                'matching_branches_count' => $branches->count(),
                'recommended_zone' => $defaultZone ? [
                    'id' => $defaultZone->id,
                    'branch_id' => $defaultZone->branch_id,
                    'name' => $defaultZone->name,
                    'delivery_fee' => (float) $defaultZone->delivery_fee,
                    'min_order_amount' => (float) $defaultZone->min_order_amount,
                    'estimated_delivery_minutes' => (int) $defaultZone->estimated_delivery_minutes,
                ] : null,
                'distance_km' => null,
                'message' => "Dërgesa është e disponueshme në {$normalizedCity} ({$branches->count()} restorante aktive).",
            ];
        }

        // Kur ka koordinata reale, gjejmë zonën më të afërt brenda max_distance_km
        $bestMatch = null;
        $minDistanceFound = null;

        foreach ($zones as $zone) {
            $centerLat = $zone->center_latitude ?? $branches->firstWhere('id', $zone->branch_id)?->latitude;
            $centerLng = $zone->center_longitude ?? $branches->firstWhere('id', $zone->branch_id)?->longitude;

            if ($centerLat === null || $centerLng === null) {
                continue;
            }

            $distKm = $this->haversineKm($latitude, $longitude, (float) $centerLat, (float) $centerLng);
            if ($minDistanceFound === null || $distKm < $minDistanceFound) {
                $minDistanceFound = $distKm;
            }

            $maxDist = (float) ($zone->max_distance_km ?: 10.0);
            if ($distKm <= $maxDist) {
                if ($bestMatch === null || $distKm < $bestMatch['distance_km']) {
                    $bestMatch = [
                        'zone' => $zone,
                        'distance_km' => $distKm,
                    ];
                }
            }
        }

        // Nëse nuk ka zona të konfiguruara, kontrollo rrezen standarde 12 km nga dega
        if ($zones->isEmpty()) {
            foreach ($branches as $branch) {
                if ($branch->latitude === null || $branch->longitude === null) {
                    continue;
                }
                $distKm = $this->haversineKm($latitude, $longitude, (float) $branch->latitude, (float) $branch->longitude);
                if ($minDistanceFound === null || $distKm < $minDistanceFound) {
                    $minDistanceFound = $distKm;
                }
                if ($distKm <= 12.0) {
                    return [
                        'covered' => true,
                        'city' => $normalizedCity,
                        'matching_branches_count' => $branches->count(),
                        'recommended_zone' => null,
                        'distance_km' => $distKm,
                        'message' => "Adresa është brenda zonës së dërgesës (~{$distKm} km).",
                    ];
                }
            }
        }

        if ($bestMatch) {
            $z = $bestMatch['zone'];
            return [
                'covered' => true,
                'city' => $normalizedCity,
                'matching_branches_count' => $branches->count(),
                'recommended_zone' => [
                    'id' => $z->id,
                    'branch_id' => $z->branch_id,
                    'name' => $z->name,
                    'delivery_fee' => (float) $z->delivery_fee,
                    'min_order_amount' => (float) $z->min_order_amount,
                    'estimated_delivery_minutes' => (int) $z->estimated_delivery_minutes,
                ],
                'distance_km' => $bestMatch['distance_km'],
                'message' => "Dërgesa mbulohet nga zona \"{$z->name}\" (~{$bestMatch['distance_km']} km).",
            ];
        }

        $distText = $minDistanceFound !== null ? " ({$minDistanceFound} km larg pikës më të afërt)" : '';
        return [
            'covered' => false,
            'city' => $normalizedCity,
            'matching_branches_count' => $branches->count(),
            'recommended_zone' => null,
            'distance_km' => $minDistanceFound,
            'message' => "Ky lokacion është jashtë zonës së dërgesës{$distText}. Ju lutem zgjidhni një adresë brenda qytetit.",
        ];
    }

    /**
     * Llogarit tarifën e dërgesës, kohën e parashikuar dhe validon shumën minimale të porosisë.
     * Ky shërbim është burimi i vetëm i së vërtetës për çmimet e dërgesës.
     */
    public function calculateFeeAndValidate(
        Branch $branch,
        ?int $zoneId,
        float $subtotal,
        string $orderType,
        ?float $deliveryLatitude = null,
        ?float $deliveryLongitude = null
    ): array {
        if ($orderType !== 'delivery') {
            return [
                'delivery_fee' => 0.00,
                'zone' => null,
                'estimated_delivery_minutes' => 0,
            ];
        }

        // Nëse dërgohen koordinata, verifikojmë që adresa nuk është jashtë rrezes së mbulimit
        if ($deliveryLatitude !== null && $deliveryLongitude !== null) {
            $coverage = $this->checkCoverage($branch->city ?? 'Prishtinë', $deliveryLatitude, $deliveryLongitude, $branch->id);
            if (!$coverage['covered']) {
                throw ValidationException::withMessages([
                    'delivery_address' => [$coverage['message']],
                ]);
            }
            if ($zoneId === null && !empty($coverage['recommended_zone']['id'])) {
                $zoneId = (int) $coverage['recommended_zone']['id'];
            }
        }

        if ($zoneId !== null) {
            $zone = DeliveryZone::where('id', $zoneId)
                ->where('branch_id', $branch->id)
                ->first();

            if (!$zone || !$zone->is_active) {
                throw ValidationException::withMessages([
                    'delivery_zone_id' => ['Zona e zgjedhur e dërgesës nuk është aktive ose nuk i përket kësaj dege.'],
                ]);
            }

            if ((float) $zone->min_order_amount > 0 && $subtotal < (float) $zone->min_order_amount) {
                $minFormatted = number_format((float) $zone->min_order_amount, 2);
                throw ValidationException::withMessages([
                    'items' => ["Shuma minimale e porosisë për zonën '{$zone->name}' është €{$minFormatted}."],
                ]);
            }

            return [
                'delivery_fee' => round((float) $zone->delivery_fee, 2),
                'zone' => $zone,
                'estimated_delivery_minutes' => (int) $zone->estimated_delivery_minutes,
            ];
        }

        // Kur nuk zgjidhet zonë specifike (përputhshmëri me checkout klasik), përdorim tarifën standarde 1.50
        return [
            'delivery_fee' => 1.50,
            'zone' => null,
            'estimated_delivery_minutes' => 30,
        ];
    }

    public function normalizeCityName(string $city): string
    {
        $trimmed = trim($city);
        $map = [
            'prishtina' => 'Prishtinë',
            'prishtine' => 'Prishtinë',
            'prishtinë' => 'Prishtinë',
            'tirana' => 'Tiranë',
            'tirane' => 'Tiranë',
            'tiranë' => 'Tiranë',
            'prizren' => 'Prizren',
            'prizreni' => 'Prizren',
            'peja' => 'Pejë',
            'peje' => 'Pejë',
            'pejë' => 'Pejë',
            'ferizaj' => 'Ferizaj',
            'ferizaji' => 'Ferizaj',
            'durres' => 'Durrës',
            'durrës' => 'Durrës',
            'durresi' => 'Durrës',
        ];
        $lower = mb_strtolower($trimmed);
        return $map[$lower] ?? $trimmed;
    }
}
