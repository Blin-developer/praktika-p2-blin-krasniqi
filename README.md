# TASTIO — Platformë Full-Stack për Porositjen dhe Menaxhimin e Ushqimit

[![Laravel 11](https://img.shields.io/badge/Backend-Laravel%2011-FF2D20.svg)](#2-technology-stack)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB.svg)](#2-technology-stack)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1.svg)](#2-technology-stack)
[![Release](https://img.shields.io/badge/Release-4de417c%20(main)-263A32.svg)](#9-github--project-status)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Main Features](#3-main-features)
4. [Roles & Permissions](#4-roles--permissions)
5. [Installation & Setup](#5-installation--setup)
6. [Email Configuration (Gmail SMTP)](#6-email-configuration-gmail-smtp)
7. [Testing & Build](#7-testing--build)
8. [Security](#8-security)
9. [GitHub & Project Status](#9-github--project-status)
10. [Known Limitations](#10-known-limitations)

---

## 1. Project Overview

**TASTIO** është një platformë **Full-Stack** për porositjen e ushqimit dhe menaxhimin operativ të restoranteve me shumë degë. Aplikacioni lidh klientët, stafin e kuzhinës (KDS), korrierët, menaxherët/pronarët e restoranteve dhe Super Administratorin në një sistem të unifikuar me komunikim përmes **REST API**, autentifikim **Sanctum**, llogaritje të sigurta në server dhe njoftime me email përmes **Gmail SMTP**.

---

## 2. Technology Stack

| Shtresa | Teknologjia | Përdorimi |
|---|---|---|
| **Backend** | Laravel 11 (PHP 8.2+) | REST API, logjika e biznesit, validimi, RBAC, Mailables |
| **Frontend** | React 19, Vite, React Router | Single Page Application (SPA) me dizajn *Warm Premium – Natural* |
| **Database** | MySQL (porti `3307` në konfigurimin lokal) | Ruajtje relacionale me 50 migrime dhe çelësa të huaj |
| **Authentication** | Laravel Sanctum | Token-based authentication (`Bearer Token`) |
| **API Architecture** | REST API (`/api/v1/...`) | Pika komunikimi publike dhe të mbrojtura sipas roleve |
| **Email Delivery** | Gmail SMTP (`smtp.gmail.com:587`) | Njoftime transaksionale për porosi dhe aplikime |
| **Version Control** | Git & GitHub | Degët `main` (release) dhe `development` |

---

## 3. Main Features

- **Customer Experience & Restaurant Catalog:** Shfletimi i restoranteve dhe produkteve sipas kategorive të kuzhinës, kërkimi dhe filtrimi sipas disponueshmërisë.
- **City Selector, Address Management & Delivery Coverage:** Përzgjedhja e qytetit (`Prishtinë`, `Tiranë`, `Prizren`, `Pejë`, `Ferizaj`, `Durrës`), ruajtja e adresave të klientit dhe kontrolli i zonave/tarifave të dërgesës.
- **Product Customization & Options:** Grupe opsionesh (`OptionGroup` / `OptionChoice`) me zgjedhje të detyrueshme dhe shtesa opsionale, me llogaritje të çmimit në backend.
- **Shopping Cart & Checkout:** Cart Drawer global me kontroll sasie, ruajtje në kontekst, zgjedhje midis *Delivery* dhe *Pickup* (`0.00 €` tarifë marrjeje), dhe pagesë COD ose me kartelë të simuluar.
- **Order Management & Order Tracking:** Ndjekja e statusit të porosisë në kohë reale (`pending` → `confirmed` → `in_preparation` → `ready_for_pickup` → `completed` / `cancelled`) dhe verifikimi me kod QR.
- **Merchant Dashboard & Operations:** Menaxhimi i porosive të ardhura, orareve javore dhe speciale, mbylljeve të përkohshme, kohës së përgatitjes dhe disponueshmërisë së produkteve.
- **Pickup & Delivery Scheduling:** Dritare kohore (`PickupSlot`) dhe menaxhim kapaciteti për degë.
- **Kitchen Display System (KDS):** Panel i dedikuar i kuzhinës me prioritizim, stacione përgatitjeje, bump/recall dhe sinkronizim të shpejtë.
- **Courier Management & Delivery Tracking:** Statusi Online/Offline i korrierit, caktimi automatik/manual i dërgesave, pranimi/refuzimi, cikli i plotë i dorëzimit dhe historiku i fitimeve.
- **Finance, Commissions, Refunds & Payouts:** Pasqyra financiare e restoranteve dhe platformës, llogaritja e komisioneve, menaxhimi i rimbursimeve dhe pagesat ndaj partnerëve.
- **Notifications & Email Notifications:** Njoftime brenda aplikacionit + shabllone HTML me identitetin TASTIO dhe deduplikim për porositë dhe aplikimet.
- **Partner Restaurant Applications, Courier Applications, Business Inquiries & Careers:** Formularë publikë me ruajtje në MySQL, njoftime me email dhe shqyrtim nga Super Admin (përfshirë krijimin e llogarisë `courier` pas aprovimit).
- **Super Admin Dashboard:** Kontroll qendror mbi metrikat, porositë, përdoruesit, financat, dërgesat, pozitat e punës (`job_openings`) dhe të gjitha aplikimet.

---

## 4. Roles & Permissions

| Roli | Përgjegjësitë dhe Qasja |
|---|---|
| **`customer`** | Shfleton katalogun, menaxhon adresat dhe shportën, kryen porosi, ndjek statusin (`/porosite`), merr njoftime (`/njoftimet`) dhe menaxhon profilin (`/cilesimet`). |
| **`kitchen_staff`** | Qasje në Kitchen Display System (`/kds`) për shikimin e biletave, prioritizimin dhe kalimin e porosive në përgatitje/gati. |
| **`courier`** | Qasje në Panelin e Korrierit (`/korrieri`) për statusin Online/Offline, pranimin dhe dorëzimin e dërgesave, arkëtimin COD dhe shikimin e fitimeve. |
| **`branch_manager`** | Menaxhon porositë, KDS-në, oraret, kapacitetin, produktet dhe raportet operative të degëve ku është caktuar (`/admin`, `/admin/operacionet`). |
| **`owner`** | Menaxhon restorantet në pronësi të tij, degët, porositë, operacionet dhe pasqyrën financiare të restorantit. |
| **`super_admin`** | Qasje globale në të gjitha modulet (Admin, Financa Qendrore, Komisione/Rimbursime/Payouts, Aplikimet & Karriera, KDS, Operacionet, Korrieri dhe Porositë). |

---

## 5. Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/Blin-developer/praktika-p2-blin-krasniqi.git
cd praktika-p2-blin-krasniqi
```

### 2. Backend Setup (Laravel 11 & MySQL)
```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
```

Konfiguroni lidhjen me MySQL në `backend/.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3307
DB_DATABASE=praktika_p2_food_ordering
DB_USERNAME=root
DB_PASSWORD=
```

Ekzekutoni migrimet dhe seeder-at:
```bash
php artisan migrate --seed
php artisan db:seed --class=DeliveryCoverageSeeder --force
php artisan db:seed --class=RestaurantAndProductCompletionSeeder --force
php artisan db:seed --class=JobOpeningSeeder --force
php artisan serve
```

### 3. Frontend Setup (React 19 + Vite)
```bash
cd ../frontend
npm install
npm run dev
```
Aplikacioni hapet lokalisht në `http://localhost:5173`.

---

## 6. Email Configuration (Gmail SMTP)

TASTIO përdor **Laravel Mail** me **Gmail SMTP** dhe **STARTTLS** për dërgimin e email-eve të statusit të porosive dhe aplikimeve. Konfiguroni variablat e mëposhtme në `backend/.env` (kurrë në Git):

```env
MAIL_MAILER=smtp
MAIL_SCHEME=smtp
MAIL_ENCRYPTION=tls
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=emaili-juaj@gmail.com
MAIL_PASSWORD=app-password-16-karaktere
MAIL_FROM_ADDRESS="emaili-juaj@gmail.com"
MAIL_FROM_NAME="TASTIO"
```

**Gjenerimi i Gmail App Password:**
1. Aktivizoni **2-Step Verification** në Google Account.
2. Hapni seksionin **App passwords**, krijoni një çelës për `TASTIO` dhe vendosni kodin 16-shifror te `MAIL_PASSWORD` (pa hapësira).
3. Ekzekutoni `php artisan config:clear` pas ruajtjes së `.env`.

> Domenet demonstruese (`@tastio.com`, `@tastio.local`) anashkalohen automatikisht në SMTP të jashtëm për të shmangur bounce email-et, ndërsa testet me `Mail::fake()` i verifikojnë të gjitha ngjarjet.

---

## 7. Testing & Build

### Komandat
```bash
# Backend tests (nga drejtoria backend/)
php artisan test

# Frontend production build (nga drejtoria frontend/)
npm.cmd run build
```

### Rezultatet e Verifikuara të Release-it Aktual (`4de417c`)
- **Laravel Test Suite (`php artisan test`):** `180 passed`, `0 failed` (**775 assertions**).
- **Database Migrations:** `50 migrations` të ekzekutuara me sukses.
- **Frontend Production Build (`npm.cmd run build`):** U ndërtua me sukses (`✓ built in 2.49s`).

---

## 8. Security

- **Sanctum Authentication:** Të gjitha rrugët e mbrojtura kërkojnë token valid Sanctum (`auth:sanctum`).
- **Role-Based Access Control (RBAC):** Middleware `EnsureUserHasRole` izolon rrugët sipas roleve dhe lejon qasje globale vetëm për `super_admin`.
- **Ownership Validation:** Klientët mund të lexojnë dhe anulojnë vetëm porositë, adresat dhe njoftimet e veta; pronarët/menaxherët kufizohen në restorantet dhe degët e tyre.
- **Rate Limiting:** Kufizim i kërkesave (`throttle`) në rrugët e autentifikimit, pagesave dhe formularëve publikë të aplikimit.
- **Server-Side Validation & Pricing:** Të gjitha input-et, statuset dhe çmimet (përfshirë modifikuesit dhe tarifat e dërgesës) llogariten dhe validohen në server.
- **Environment Secrets Protection:** `.env` është i përjashtuar në `.gitignore` dhe asnjë kredencial SMTP apo sekret nuk ruhet në Git.

---

## 9. GitHub & Project Status

- **Main Branch:** `main`
- **Development Branch:** `development`
- **Latest Verified Release Commit:** `4de417c`
- **Release Status:** Final release published në `origin/main` dhe `origin/development`.
- **Working Tree:** E pastër në momentin e publikimit të release-it.

---

## 10. Known Limitations

- **Pagesat me kartelë janë të simuluara:** Nuk ekziston integrim me procesor real bankar; përdoret endpoint-i i simulimit `/api/v1/payments/simulate`.
- **Pagesat COD mbështeten:** Pagesa me para në dorë (*Cash on Delivery*) funksionon plotësisht me arkëtim nga korrieri.
- **Mbulimi gjeografik:** Degët dhe zonat aktive të dërgesës janë të populluara kryesisht në **Prishtinë**, **Tiranë** dhe **Prizren**.
- **Të dhëna demonstruese:** Disa restorante, produkte dhe 4 pozitat fillestare të punës (`is_demo = true`) janë të dhëna demonstruese në MySQL.
- **Email Notifications:** Përdoret **Gmail SMTP** me kredencialet lokale të `.env`.
- **Qëllimi akademik/prezantues:** Ky projekt është një sistem i përfunduar për prezantim dhe testim; nuk ka pretendime se platforma është publikuar si shërbim komercial online.
