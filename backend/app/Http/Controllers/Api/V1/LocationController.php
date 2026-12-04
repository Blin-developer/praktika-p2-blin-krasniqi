<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\DeliveryZone;
use App\Services\DeliveryZoneService;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function __construct(protected DeliveryZoneService $zoneService) {}

    /**
     * Kthen qytetet e mbështetura me numrin real të degëve aktive dhe zonave nga databaza.
     */
    public function cities()
    {
        $supportedCities = [
            ['name' => 'Prishtinë', 'lat' => 42.6629, 'lng' => 21.1655, 'country' => 'Kosovë'],
            ['name' => 'Tiranë', 'lat' => 41.3275, 'lng' => 19.8187, 'country' => 'Shqipëri'],
            ['name' => 'Prizren', 'lat' => 42.2139, 'lng' => 20.7397, 'country' => 'Kosovë'],
            ['name' => 'Pejë', 'lat' => 42.6591, 'lng' => 20.2883, 'country' => 'Kosovë'],
            ['name' => 'Ferizaj', 'lat' => 42.3706, 'lng' => 21.1553, 'country' => 'Kosovë'],
            ['name' => 'Durrës', 'lat' => 41.3246, 'lng' => 19.4565, 'country' => 'Shqipëri'],
        ];

        $branches = Branch::with('restaurant:id,status')
            ->where('is_active', true)
            ->whereHas('restaurant', fn ($q) => $q->where('status', 'active'))
            ->get(['id', 'restaurant_id', 'city', 'name']);

        $zonesByBranch = DeliveryZone::where('is_active', true)
            ->get(['id', 'branch_id'])
            ->groupBy('branch_id');

        $result = array_map(function ($cityInfo) use ($branches, $zonesByBranch) {
            $cityBranches = $branches->filter(
                fn ($b) => mb_strtolower($this->zoneService->normalizeCityName($b->city ?? '')) === mb_strtolower($cityInfo['name'])
            );
            $restaurantCount = $cityBranches->pluck('restaurant_id')->unique()->count();
            $zoneCount = $cityBranches->sum(fn ($b) => ($zonesByBranch->get($b->id)?->count() ?? 0));

            return [
                'name' => $cityInfo['name'],
                'country' => $cityInfo['country'],
                'latitude' => $cityInfo['lat'],
                'longitude' => $cityInfo['lng'],
                'branches_count' => $cityBranches->count(),
                'restaurants_count' => $restaurantCount,
                'zones_count' => $zoneCount,
                'has_coverage' => $cityBranches->isNotEmpty(),
            ];
        }, $supportedCities);

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    }

    /**
     * Kontrollon nëse një adresë / koordinatë mbulohet nga zonat aktive të dërgesës.
     */
    public function checkCoverage(Request $request)
    {
        $validated = $request->validate([
            'city' => 'required|string|max:100',
            'address' => 'nullable|string|max:500',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'branch_id' => 'nullable|integer|exists:branches,id',
        ]);

        $lat = isset($validated['latitude']) ? (float) $validated['latitude'] : null;
        $lng = isset($validated['longitude']) ? (float) $validated['longitude'] : null;
        $branchId = isset($validated['branch_id']) ? (int) $validated['branch_id'] : null;

        $coverage = $this->zoneService->checkCoverage(
            $validated['city'],
            $lat,
            $lng,
            $branchId
        );

        return response()->json([
            'success' => true,
            'data' => $coverage,
        ]);
    }
}
