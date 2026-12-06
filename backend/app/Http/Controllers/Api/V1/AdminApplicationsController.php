<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\BusinessInquiry;
use App\Models\Courier;
use App\Models\CourierApplication;
use App\Models\JobApplication;
use App\Models\JobOpening;
use App\Models\PartnerApplication;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminApplicationsController extends Controller
{
    public function __construct(protected NotificationService $notifications)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));

        $partnerQuery = PartnerApplication::with('reviewedBy')->orderByDesc('created_at');
        $courierQuery = CourierApplication::with(['reviewedBy', 'createdUser', 'createdCourier'])->orderByDesc('created_at');
        $businessQuery = BusinessInquiry::with('reviewedBy')->orderByDesc('created_at');
        $jobAppQuery = JobApplication::with(['reviewedBy', 'jobOpening'])->orderByDesc('created_at');

        if ($status !== '' && $status !== 'all') {
            $partnerQuery->where('status', $status);
            $courierQuery->where('status', $status);
            $businessQuery->where('status', $status);
            $jobAppQuery->where('status', $status);
        }

        if ($search !== '') {
            $like = '%' . $search . '%';
            $partnerQuery->where(function ($q) use ($like) {
                $q->where('restaurant_name', 'like', $like)
                  ->orWhere('owner_name', 'like', $like)
                  ->orWhere('email', 'like', $like)
                  ->orWhere('city', 'like', $like);
            });
            $courierQuery->where(function ($q) use ($like) {
                $q->where('full_name', 'like', $like)
                  ->orWhere('email', 'like', $like)
                  ->orWhere('city', 'like', $like);
            });
            $businessQuery->where(function ($q) use ($like) {
                $q->where('company_name', 'like', $like)
                  ->orWhere('contact_name', 'like', $like)
                  ->orWhere('work_email', 'like', $like);
            });
            $jobAppQuery->where(function ($q) use ($like) {
                $q->where('full_name', 'like', $like)
                  ->orWhere('email', 'like', $like)
                  ->orWhere('position_title', 'like', $like);
            });
        }

        return response()->json([
            'success' => true,
            'data' => [
                'partner_applications' => $partnerQuery->get(),
                'courier_applications' => $courierQuery->get(),
                'business_inquiries' => $businessQuery->get(),
                'job_applications' => $jobAppQuery->get(),
                'job_openings' => JobOpening::orderBy('sort_order')->orderBy('id')->get(),
            ],
        ]);
    }

    public function updatePartnerStatus(int $id, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,approved,rejected',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $application = PartnerApplication::findOrFail($id);
        $application->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $application->admin_notes,
            'reviewed_by_user_id' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        if (in_array($validated['status'], ['approved', 'rejected'], true)) {
            $isApproved = $validated['status'] === 'approved';
            $this->notifications->notifyApplicationDecision(
                badgeLabel: 'Partner Restoranti',
                applicantEmail: $application->email,
                headline: $isApproved ? 'Aplikimi juaj u aprovua' : 'Përditësim mbi aplikimin tuaj',
                bodyMessage: $isApproved
                    ? "Urime {$application->owner_name}! Aplikimi për restorantin {$application->restaurant_name} u aprovua nga ekipi i Tastio. Së shpejti do të merrni hapat e konfigurimit."
                    : "Përshëndetje {$application->owner_name}, pas shqyrtimit aplikimi për {$application->restaurant_name} nuk u aprovua në këtë fazë." . ($application->admin_notes ? " Shënim: {$application->admin_notes}" : ''),
                details: [
                    'Restoranti' => $application->restaurant_name,
                    'Statusi' => $isApproved ? 'Aprovuar' : 'Refuzuar',
                ],
                dedupKey: "partner_app:{$application->id}:decision:{$validated['status']}",
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Statusi i aplikimit të partnerit u përditësua.',
            'data' => $application->fresh('reviewedBy'),
        ]);
    }

    public function updateCourierStatus(int $id, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,approved,rejected',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $application = CourierApplication::findOrFail($id);

        if ($validated['status'] === 'approved') {
            $result = DB::transaction(function () use ($application, $validated, $request) {
                $existingUser = User::where('email', $application->email)->first();

                if ($existingUser && $existingUser->role !== 'courier') {
                    return [
                        'conflict' => true,
                        'message' => 'Ekziston tashmë një llogari përdoruesi me këtë email dhe rol tjetër. Nuk mund të krijohet llogari e dyfishtë.',
                    ];
                }

                if (!$existingUser) {
                    $existingUser = User::create([
                        'name' => $application->full_name,
                        'email' => $application->email,
                        'phone' => $application->phone,
                        'password' => Hash::make(Str::random(32)),
                        'role' => 'courier',
                        'is_active' => true,
                        'email_verified_at' => now(),
                    ]);
                }

                $vehicleMap = match (mb_strtolower($application->vehicle)) {
                    'biçikletë', 'biciklete' => 'bicycle',
                    'veturë', 'veture', 'makinë' => 'car',
                    default => 'scooter',
                };

                $courier = Courier::firstOrCreate(
                    ['user_id' => $existingUser->id],
                    [
                        'vehicle_type' => $vehicleMap,
                        'availability_status' => 'offline',
                        'is_active' => true,
                    ]
                );

                $application->update([
                    'status' => 'approved',
                    'admin_notes' => $validated['admin_notes'] ?? $application->admin_notes,
                    'created_user_id' => $existingUser->id,
                    'created_courier_id' => $courier->id,
                    'reviewed_by_user_id' => $request->user()->id,
                    'reviewed_at' => now(),
                ]);

                return ['conflict' => false, 'application' => $application];
            });

            if (!empty($result['conflict'])) {
                return response()->json(['success' => false, 'message' => $result['message']], 422);
            }
        } else {
            $application->update([
                'status' => $validated['status'],
                'admin_notes' => $validated['admin_notes'] ?? $application->admin_notes,
                'reviewed_by_user_id' => $request->user()->id,
                'reviewed_at' => now(),
            ]);
        }

        if (in_array($validated['status'], ['approved', 'rejected'], true)) {
            $isApproved = $validated['status'] === 'approved';
            $this->notifications->notifyApplicationDecision(
                badgeLabel: 'Aplikim Korrieri',
                applicantEmail: $application->email,
                headline: $isApproved ? 'Aplikimi juaj si korrier u aprovua' : 'Përditësim mbi aplikimin si korrier',
                bodyMessage: $isApproved
                    ? "Urime {$application->full_name}! Llogaria juaj e korrierit në Tastio u krijua. Përdorni opsionin 'Harruat fjalëkalimin?' në faqen e kyçjes për të vendosur fjalëkalimin tuaj personal."
                    : "Përshëndetje {$application->full_name}, aplikimi juaj si korrier nuk u aprovua në këtë fazë." . ($application->admin_notes ? " Shënim: {$application->admin_notes}" : ''),
                details: [
                    'Kandidati' => $application->full_name,
                    'Qyteti' => $application->city,
                    'Statusi' => $isApproved ? 'Aprovuar (Llogaria u krijua)' : 'Refuzuar',
                ],
                dedupKey: "courier_app:{$application->id}:decision:{$validated['status']}",
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Statusi i aplikimit të korrierit u përditësua.',
            'data' => $application->fresh(['reviewedBy', 'createdUser', 'createdCourier']),
        ]);
    }

    public function updateBusinessStatus(int $id, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,contacted,approved,rejected',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $inquiry = BusinessInquiry::findOrFail($id);
        $inquiry->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $inquiry->admin_notes,
            'reviewed_by_user_id' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        if (in_array($validated['status'], ['contacted', 'approved', 'rejected'], true)) {
            $headline = match ($validated['status']) {
                'approved' => 'Kërkesa juaj korporative u aprovua',
                'contacted' => 'Ekipi ynë po shqyrton kërkesën tuaj',
                default => 'Përditësim mbi kërkesën korporative',
            };
            $statusLabel = match ($validated['status']) {
                'approved' => 'Aprovuar',
                'contacted' => 'Kontaktuar',
                default => 'Refuzuar',
            };
            $this->notifications->notifyApplicationDecision(
                badgeLabel: 'Tastio për Biznese',
                applicantEmail: $inquiry->work_email,
                headline: $headline,
                bodyMessage: "Përshëndetje {$inquiry->contact_name}, statusi i kërkesës për {$inquiry->company_name} u përditësua në: {$statusLabel}." . ($inquiry->admin_notes ? " {$inquiry->admin_notes}" : ''),
                details: [
                    'Kompania' => $inquiry->company_name,
                    'Statusi' => $statusLabel,
                ],
                dedupKey: "biz_inquiry:{$inquiry->id}:decision:{$validated['status']}",
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Statusi i kërkesës korporative u përditësua.',
            'data' => $inquiry->fresh('reviewedBy'),
        ]);
    }

    public function updateJobApplicationStatus(int $id, Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,reviewing,shortlisted,rejected,hired',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $application = JobApplication::findOrFail($id);
        $application->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $application->admin_notes,
            'reviewed_by_user_id' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        if (in_array($validated['status'], ['shortlisted', 'rejected', 'hired'], true)) {
            $statusLabel = match ($validated['status']) {
                'hired' => 'Punësuar / Aprovuar',
                'shortlisted' => 'Në listën e ngushtë',
                default => 'Refuzuar',
            };
            $this->notifications->notifyApplicationDecision(
                badgeLabel: 'Karriera Tastio',
                applicantEmail: $application->email,
                headline: "Përditësim për aplikimin: {$application->position_title}",
                bodyMessage: "Përshëndetje {$application->full_name}, statusi i aplikimit tuaj për pozitën \"{$application->position_title}\" është tani: {$statusLabel}." . ($application->admin_notes ? " {$application->admin_notes}" : ''),
                details: [
                    'Pozita' => $application->position_title,
                    'Statusi' => $statusLabel,
                ],
                dedupKey: "job_app:{$application->id}:decision:{$validated['status']}",
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Statusi i aplikimit për punë u përditësua.',
            'data' => $application->fresh(['reviewedBy', 'jobOpening']),
        ]);
    }

    public function storeCareer(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|min:2|max:200',
            'department' => 'required|string|min:2|max:120',
            'location' => 'required|string|min:2|max:120',
            'employment_type' => 'required|string|max:80',
            'description' => 'required|string|min:10|max:3000',
            'requirements' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($validated['title']) . '-' . Str::random(5);
        $opening = JobOpening::create([
            'slug' => $slug,
            'title' => $validated['title'],
            'department' => $validated['department'],
            'location' => $validated['location'],
            'employment_type' => $validated['employment_type'],
            'description' => $validated['description'],
            'requirements' => $validated['requirements'] ?? [],
            'is_active' => $validated['is_active'] ?? true,
            'is_demo' => false,
            'sort_order' => JobOpening::max('sort_order') + 1,
        ]);

        return response()->json(['success' => true, 'data' => $opening], 201);
    }

    public function updateCareer(int $id, Request $request): JsonResponse
    {
        $opening = JobOpening::findOrFail($id);
        $validated = $request->validate([
            'title' => 'sometimes|string|min:2|max:200',
            'department' => 'sometimes|string|min:2|max:120',
            'location' => 'sometimes|string|min:2|max:120',
            'employment_type' => 'sometimes|string|max:80',
            'description' => 'sometimes|string|min:10|max:3000',
            'requirements' => 'nullable|array',
            'is_active' => 'sometimes|boolean',
        ]);

        $opening->update($validated);
        return response()->json(['success' => true, 'data' => $opening->fresh()]);
    }

    public function destroyCareer(int $id): JsonResponse
    {
        $opening = JobOpening::findOrFail($id);
        $opening->delete();
        return response()->json(['success' => true, 'message' => 'Pozita u fshi.']);
    }
}
