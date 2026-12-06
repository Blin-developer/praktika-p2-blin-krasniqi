# Tastio — Platformë Profesionale për Porositjen dhe Dërgesën e Ushqimit

[![Projekti Akademik](https://img.shields.io/badge/Projekti%20Akademik-Praktika%20Profesionale%202026%2F27-blue.svg)](#)
[![Teknologjitë](https://img.shields.io/badge/Stack-React%2019%20%7C%20Laravel%2011%20%7C%20MySQL%20%7C%20Sanctum-green.svg)](#)
[![Dega](https://img.shields.io/badge/Dega%20Aktive-development-orange.svg)](#)

Platformë e plotë komerciale për porositjen dhe dërgesën e ushqimit me shumë restorante dhe shumë degë, e ndërtuar me **React 19 (Vite)**, **Laravel 11 RESTful API** dhe bazë të dhënash relacionale **MySQL**.

---

## Informacione mbi Projektin

- **Projekti:** Praktika Profesionale 2026/27 — Projekti 02
- **Zhvilluesi:** Blin Krasniqi
- **Repozitoriumi:** `praktika-p2-blin-krasniqi`
- **Dega Aktive:** `development`

---

## Funksionalitetet Kryesore

1. **Katalogu & Kërkimi Publik:** Shfletimi i restoranteve dhe produkteve sipas qytetit (`Prishtinë`, `Tiranë`, `Prizren`, `Pejë`, `Ferizaj`, `Durrës`), kategorive të kuzhinës dhe disponueshmërisë në kohë reale.
2. **Modifikuesit & Çmimet në Server:** Grupe opsionesh (`OptionGroup` / `OptionChoice`) me zgjedhje të detyrueshme dhe shtesa opsionale, me llogaritje të sigurt të çmimeve dhe tarifave të dërgesës në backend.
3. **Shporta & Checkout:** Përditësim i sasive, heqje artikujsh, zgjedhje e mënyrës së pranimit (`delivery` / `pickup`), dritare kohore (`PickupSlot`), pagesë me para në dorë (`cash_on_delivery`) ose simulim pagese online (`online_card`).
4. **Ndjekja e Porosive & Njoftimet:** Makina e gjendjes së porosisë (`pending` → `confirmed` → `in_preparation` → `ready_for_pickup` → `completed` / `cancelled`), kod QR për marrje në sportel dhe njoftime në aplikacion.
5. **KDS (Kitchen Display System):** Panel kuzhine për stacionet e përgatitjes me prioritizim, bump/recall dhe përditësim statusi.
6. **Moduli i Korrierëve:** Statusi Online/Offline, caktimi automatik/manual i dërgesave, pranimi/refuzimi, cikli i plotë i dorëzimit (`picked_up` → `heading_to_customer` → `delivered`), arkëtimi COD dhe pasqyra e fitimeve.
7. **Paneli Financiar & Super Admin:** Transaksione, komisione, rimbursime (`refunds`), pagesa partnerësh (`payouts`), menaxhimi i zonave të dërgesës, orareve dhe kapacitetit.

---

## Rolet e Sistemit (RBAC)

| Roli | Qasja Kryesore |
|---|---|
| `customer` | Ballina (`/`), Katalogu (`/restorante`), Checkout (`/checkout`), Porositë (`/porosite`), Njoftimet (`/njoftimet`), Profili (`/cilesimet`) |
| `kitchen_staff` | Ekrani i Kuzhinës (`/kds`) |
| `branch_manager` / `owner` | Paneli i Menaxhimit (`/admin`), Operacionet e Degës (`/admin/operacionet`), KDS (`/kds`) |
| `courier` | Paneli i Korrierit (`/korrieri`) |
| `cashier` | Verifikimi i porosive me kod QR në sportel (`/api/v1/counter/verify-qr`) |
| `super_admin` | Kontrolli i plotë i platformës, financat qendrore, komisionet, rimbursimet dhe pagesat (`/admin`) |

---

## Teknologjitë e Përdorura

- **Frontend:** React 19, Vite, React Router DOM, Axios, Lucide Icons, CSS modular me sistemin e dizajnit Tastio (`#FFFFFF`, `#18181B`, `#0066FF`, `#F5F5F5`, `#E5E7EB`).
- **Backend:** Laravel 11 (PHP 8.2+), Laravel Sanctum, PHPUnit.
- **Database:** MySQL 8.0 / MariaDB (porti lokal `3307` në konfigurimin e projektit).

---

## Udhëzuesi i Nisjes Lokale

### 1. Parakushtet
- PHP 8.2+ dhe Composer 2.x
- Node.js 18+ dhe `npm`
- MySQL i nisur (p.sh. XAMPP në portin `3307`)

### 2. Backend (Laravel)
```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan db:seed --class=DeliveryCoverageSeeder --force
php artisan db:seed --class=RestaurantAndProductCompletionSeeder --force
php artisan db:seed --class=JobOpeningSeeder --force
php artisan serve
```

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Aplikacioni hapet në `http://localhost:5173`.

### 4. Konfigurimi i Njoftimeve me Email (Gmail SMTP)
Për dërgim real të njoftimeve me email (pa ruajtur kredenciale në Git), konfiguroni në `backend/.env`:
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_ENCRYPTION=tls
MAIL_SCHEME=smtp
MAIL_USERNAME=emaili-juaj@gmail.com
MAIL_PASSWORD=app-password-16-karaktere
MAIL_FROM_ADDRESS=emaili-juaj@gmail.com
MAIL_FROM_NAME="TASTIO"
```
> Përdorni një **Gmail App Password** (jo fjalëkalimin normal të llogarisë). Nëse SMTP nuk është konfiguruar, sistemi vazhdon funksionimin normal të porosive dhe njoftimeve brenda platformës.

### 5. Testimi & Ndërtimi për Prodhim
```bash
cd backend
php artisan test

cd ../frontend
npm run build
```

---

## Kufizimet & Shënimet e Prezantimit

- **Pagesat Online:** Moduli i pagesave me kartelë përdor endpoint të simuluar (`/api/v1/payments/simulate`) për qëllime demonstruese pa procesor real bankar.
- **Mbulimi Gjeografik:** Degët dhe zonat aktive të dërgesës janë të populluara kryesisht në **Prishtinë**, **Tiranë** dhe **Prizren**; qytetet e tjera në përzgjedhës shfaqin mesazhin përkatës kur nuk kanë degë aktive.
- **Të Dhënat e Katalogut & Karrierës:** Produktet, restorantet dhe pozitat fillestare të punës (`is_demo = true`) janë të dhëna demonstruese të ruajtura në MySQL përmes seeder-ave zyrtarë.
