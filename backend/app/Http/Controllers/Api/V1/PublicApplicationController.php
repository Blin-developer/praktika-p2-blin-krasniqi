<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\BusinessInquiry;
use App\Models\CourierApplication;
use App\Models\JobApplication;
use App\Models\JobOpening;
use App\Models\PartnerApplication;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicApplicationController extends Controller
{
    public function __construct(protected NotificationService $notifications)
    {
    }

    public function storePartnerApplication(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'restaurant_name' => 'required|string|min:2|max:160',
            'owner_name' => 'required|string|min:2|max:160',
            'email' => 'required|email|max:160',
            'phone' => 'required|string|min:6|max:60',
            'city' => 'required|string|max:80',
            'cuisine' => 'required|string|max:80',
            'address' => 'required|string|min:4|max:255',
            'notes' => 'nullable|string|max:2000',
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $exists = PartnerApplication::whereRaw('LOWER(email) = ?', [$email])
            ->whereRaw('LOWER(restaurant_name) = ?', [mb_strtolower(trim($validated['restaurant_name']))])
            ->where('status', 'pending')
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Një aplikim aktiv për këtë restorant dhe email është tashmë në shqyrtim.',
            ], 409);
        }

        $application = PartnerApplication::create([
            'restaurant_name' => trim($validated['restaurant_name']),
            'owner_name' => trim($validated['owner_name']),
            'email' => $email,
            'phone' => trim($validated['phone']),
            'city' => trim($validated['city']),
            'cuisine' => trim($validated['cuisine']),
            'address' => trim($validated['address']),
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        $this->notifications->notifyApplicationReceived(
            badgeLabel: 'Partner Restoranti',
            applicantEmail: $application->email,
            applicantTitle: 'Aplikimi juaj u pranua',
            applicantBody: "Faleminderit {$application->owner_name}! Kërkesa juaj për bashkëpunim me {$application->restaurant_name} u regjistrua dhe po shqyrtohet nga ekipi i Tastio.",
            details: [
                'Restoranti' => $application->restaurant_name,
                'Qyteti' => $application->city,
                'Kuzhina' => $application->cuisine,
                'Statusi' => 'Në shqyrtim',
            ],
            adminTitle: 'Aplikim i ri: Partner Restoranti',
            adminMessage: "{$application->restaurant_name} ({$application->city}) dërgoi një aplikim të ri partneriteti.",
            dedupKey: "partner_app:{$application->id}:received",
        );

        return response()->json([
            'success' => true,
            'message' => 'Aplikimi u dërgua me sukses! Do t\'ju kontaktojmë së shpejti.',
            'data' => [
                'id' => $application->id,
                'status' => $application->status,
            ],
        ], 201);
    }

    public function storeCourierApplication(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name' => 'required|string|min:2|max:160',
            'email' => 'required|email|max:160',
            'phone' => 'required|string|min:6|max:60',
            'city' => 'required|string|max:80',
            'vehicle' => 'required|string|max:80',
            'has_experience' => 'required|string|max:30',
            'availability' => 'required|string|max:80',
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $exists = CourierApplication::whereRaw('LOWER(email) = ?', [$email])
            ->where('status', 'pending')
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Ekziston tashmë një aplikim aktiv korrieri me këtë email.',
            ], 409);
        }

        $application = CourierApplication::create([
            'full_name' => trim($validated['full_name']),
            'email' => $email,
            'phone' => trim($validated['phone']),
            'city' => trim($validated['city']),
            'vehicle' => trim($validated['vehicle']),
            'has_experience' => trim($validated['has_experience']),
            'availability' => trim($validated['availability']),
            'status' => 'pending',
        ]);

        $this->notifications->notifyApplicationReceived(
            badgeLabel: 'Aplikim Korrieri',
            applicantEmail: $application->email,
            applicantTitle: 'Aplikimi si korrier u pranua',
            applicantBody: "Faleminderit {$application->full_name}! Aplikimi juaj për t'u bashkuar si korrier në {$application->city} u regjistrua me sukses.",
            details: [
                'Kandidati' => $application->full_name,
                'Qyteti' => $application->city,
                'Mjeti' => $application->vehicle,
                'Statusi' => 'Në shqyrtim',
            ],
            adminTitle: 'Aplikim i ri: Bëhu Korrier',
            adminMessage: "{$application->full_name} ({$application->city}, {$application->vehicle}) aplikoi për korrier.",
            dedupKey: "courier_app:{$application->id}:received",
        );

        return response()->json([
            'success' => true,
            'message' => 'Aplikimi si korrier u dërgua me sukses!',
            'data' => [
                'id' => $application->id,
                'status' => $application->status,
            ],
        ], 201);
    }

    public function storeBusinessInquiry(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_name' => 'required|string|min:2|max:160',
            'contact_name' => 'required|string|min:2|max:160',
            'work_email' => 'required|email|max:160',
            'phone' => 'required|string|min:6|max:60',
            'employee_count' => 'required|string|max:60',
            'service_type' => 'required|string|max:120',
            'city' => 'required|string|max:80',
            'message' => 'nullable|string|max:2000',
        ]);

        $email = mb_strtolower(trim($validated['work_email']));
        $exists = BusinessInquiry::whereRaw('LOWER(work_email) = ?', [$email])
            ->whereRaw('LOWER(company_name) = ?', [mb_strtolower(trim($validated['company_name']))])
            ->where('status', 'pending')
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Një kërkesë aktive për këtë kompani është tashmë e regjistruar.',
            ], 409);
        }

        $inquiry = BusinessInquiry::create([
            'company_name' => trim($validated['company_name']),
            'contact_name' => trim($validated['contact_name']),
            'work_email' => $email,
            'phone' => trim($validated['phone']),
            'employee_count' => trim($validated['employee_count']),
            'service_type' => trim($validated['service_type']),
            'city' => trim($validated['city']),
            'message' => $validated['message'] ?? null,
            'status' => 'pending',
        ]);

        $this->notifications->notifyApplicationReceived(
            badgeLabel: 'Tastio për Biznese',
            applicantEmail: $inquiry->work_email,
            applicantTitle: 'Kërkesa juaj korporative u pranua',
            applicantBody: "Faleminderit {$inquiry->contact_name}! Kërkesa e kompanisë {$inquiry->company_name} u regjistrua dhe ekipi ynë B2B do t'ju kontaktojë brenda 24 orëve.",
            details: [
                'Kompania' => $inquiry->company_name,
                'Shërbimi' => $inquiry->service_type,
                'Punonjës' => $inquiry->employee_count,
                'Qyteti' => $inquiry->city,
            ],
            adminTitle: 'Kërkesë e re: Tastio për Biznese',
            adminMessage: "{$inquiry->company_name} ({$inquiry->city}) dërgoi një kërkesë B2B.",
            dedupKey: "biz_inquiry:{$inquiry->id}:received",
        );

        return response()->json([
            'success' => true,
            'message' => 'Kërkesa për ofertë korporative u dërgua me sukses!',
            'data' => [
                'id' => $inquiry->id,
                'status' => $inquiry->status,
            ],
        ], 201);
    }

    public function listCareers(): JsonResponse
    {
        $jobs = JobOpening::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => $jobs]);
    }

    public function storeJobApplication(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'job_opening_id' => 'nullable|exists:job_openings,id',
            'position_title' => 'required|string|min:2|max:200',
            'full_name' => 'required|string|min:2|max:160',
            'email' => 'required|email|max:160',
            'phone' => 'required|string|min:6|max:60',
            'city' => 'required|string|max:80',
            'linkedin_or_cv_url' => 'nullable|url|max:500',
            'message' => 'nullable|string|max:2000',
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $positionTitle = trim($validated['position_title']);
        if (!empty($validated['job_opening_id'])) {
            $opening = JobOpening::find($validated['job_opening_id']);
            if ($opening) {
                $positionTitle = $opening->title;
            }
        }

        $exists = JobApplication::whereRaw('LOWER(email) = ?', [$email])
            ->whereRaw('LOWER(position_title) = ?', [mb_strtolower($positionTitle)])
            ->whereIn('status', ['pending', 'reviewing', 'shortlisted'])
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Keni aplikuar tashmë për këtë pozitë me këtë email.',
            ], 409);
        }

        $application = JobApplication::create([
            'job_opening_id' => $validated['job_opening_id'] ?? null,
            'position_title' => $positionTitle,
            'full_name' => trim($validated['full_name']),
            'email' => $email,
            'phone' => trim($validated['phone']),
            'city' => trim($validated['city']),
            'linkedin_or_cv_url' => $validated['linkedin_or_cv_url'] ?? null,
            'message' => $validated['message'] ?? null,
            'status' => 'pending',
        ]);

        $this->notifications->notifyApplicationReceived(
            badgeLabel: 'Karriera Tastio',
            applicantEmail: $application->email,
            applicantTitle: 'Aplikimi juaj për punë u pranua',
            applicantBody: "Faleminderit {$application->full_name}! Aplikimi juaj për pozitën \"{$application->position_title}\" u regjistrua dhe po shqyrtohet nga ekipi i burimeve njerëzore.",
            details: [
                'Pozita' => $application->position_title,
                'Kandidati' => $application->full_name,
                'Qyteti' => $application->city,
                'Statusi' => 'Në shqyrtim',
            ],
            adminTitle: 'Aplikim i ri: Karriera',
            adminMessage: "{$application->full_name} aplikoi për pozitën {$application->position_title}.",
            dedupKey: "job_app:{$application->id}:received",
        );

        return response()->json([
            'success' => true,
            'message' => 'Aplikimi për pozitën u dërgua me sukses!',
            'data' => [
                'id' => $application->id,
                'status' => $application->status,
            ],
        ], 201);
    }
}
