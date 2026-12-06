<?php

namespace Database\Seeders;

use App\Models\JobOpening;
use Illuminate\Database\Seeder;

class JobOpeningSeeder extends Seeder
{
    /**
     * Migron pozitat fillestare demonstrative të karrierës në databazë (is_demo = true).
     */
    public function run(): void
    {
        $jobs = [
            [
                'slug' => 'dev-fullstack',
                'title' => 'Zhvillues Softueri Full-Stack (React & Laravel)',
                'department' => 'Inxhinieri & Teknologji',
                'location' => 'Prishtinë (Hibrid)',
                'employment_type' => 'Orar i plotë',
                'description' => 'Dizajnoni, zhvilloni dhe optimizoni komponentët kryesorë të platformës Tastio, nga frontend-i interaktiv deri te shërbimet e shpejta të backend-it.',
                'requirements' => [
                    'Përvojë 2+ vjet me React, JavaScript modern dhe Laravel / PHP',
                    'Njohuri të thella në REST API, caching dhe arkitekturë modulare',
                    'Fokus i lartë në performancë, UI të pastër dhe përvojë të përdoruesit',
                    'Njohuri të mira të Git dhe metodologjive Agile',
                ],
                'is_active' => true,
                'is_demo' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'ops-manager',
                'title' => 'Menaxher i Operacioneve të Shpërndarjes',
                'department' => 'Operacione & Logjistikë',
                'location' => 'Prishtinë',
                'employment_type' => 'Orar i plotë',
                'description' => 'Mbikëqyrja dhe optimizimi i operacioneve ditore të rrjetit të korrierëve për të garantuar kohë rekord të dërgesave dhe cilësi maksimale të shërbimit.',
                'requirements' => [
                    'Përvojë e dëshmuar në menaxhim operacionesh ose logjistikë',
                    'Aftësi analitike për interpretimin e të dhënave operative',
                    'Aftësi të shkëlqyera të zgjidhjes së krizave dhe komunikim me njerëzit',
                    'Patentë shoferi kategoria B',
                ],
                'is_active' => true,
                'is_demo' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'partner-manager',
                'title' => 'Menaxher i Marrëdhënieve me Restorantet (Account Manager)',
                'department' => 'Partneritete & Shitje',
                'location' => 'Prishtinë / Terren',
                'employment_type' => 'Orar i plotë',
                'description' => 'Zgjerimi i rrjetit të restoranteve partnere, trajnimi i stafit të restoranteve dhe këshillimi për rritjen e performancës së tyre në Tastio.',
                'requirements' => [
                    'Përvojë në shitje B2B ose menaxhim llogarish biznesi',
                    'Njohuri të shkëlqyera të sektorit të gastronomisë në Kosovë',
                    'Aftësi të spikatura negociuese dhe prezantuese',
                    'Qasje proaktive dhe orientim drejt rezultateve',
                ],
                'is_active' => true,
                'is_demo' => true,
                'sort_order' => 3,
            ],
            [
                'slug' => 'customer-support',
                'title' => 'Specialist i Mbështetjes së Klientit & Operacioneve',
                'department' => 'Kujdesi ndaj Klientit',
                'location' => 'Prishtinë',
                'employment_type' => 'Turne fleksibël',
                'description' => 'Ofroni ndihmë të menjëhershme dhe të sjellshme për konsumatorët, korrierët dhe restorantet gjatë rrjedhës së porosive ditore.',
                'requirements' => [
                    'Aftësi të shkëlqyera komunikimi me shkrim dhe me gojë në gjuhën shqipe',
                    'Qetësi dhe empati në trajtimin e kërkesave të klientëve',
                    'Shkathtësi në përdorimin e mjeteve digjitale dhe chat-it mbështetës',
                    'Gatishmëri për punë në orare të ndryshme (përfshirë fundjavat)',
                ],
                'is_active' => true,
                'is_demo' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($jobs as $job) {
            JobOpening::firstOrCreate(['slug' => $job['slug']], $job);
        }
    }
}
