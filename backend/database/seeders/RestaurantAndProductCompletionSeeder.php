<?php

namespace Database\Seeders;

use App\Models\BusinessCategory;
use App\Models\MenuCategory;
use App\Models\OptionChoice;
use App\Models\OptionGroup;
use App\Models\Product;
use App\Models\Restaurant;
use Illuminate\Database\Seeder;

class RestaurantAndProductCompletionSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Siguro kategoritë e biznesit (kuzhinat)
        $sushiCategory = BusinessCategory::firstOrCreate(
            ['slug' => 'sushi-kuzhine-aziatike'],
            ['name' => 'Sushi & Kuzhinë Aziatike', 'icon_url' => '/icons/sushi.svg']
        );

        $dessertCategory = BusinessCategory::firstOrCreate(
            ['slug' => 'embelsira-kafe'],
            ['name' => 'Ëmbëlsira & Kafe', 'icon_url' => '/icons/dessert.svg']
        );

        $categoriesBySlug = BusinessCategory::all()->keyBy('slug');

        $restaurantCategoryMap = [
            'tartine-deli-furre-artizanale' => ['furre-artizanale-sanduice', 'sallata-ushqim-i-shendetshem'],
            'babalup-craft-burger-grill' => ['burger-ushqim-i-shpejte'],
            'proper-pizza-prishtine' => ['pica-kuzhine-italiane'],
            'tartine-artisan-deli' => ['pica-kuzhine-italiane', 'furre-artizanale-sanduice'],
            'smash-burger-bar' => ['burger-ushqim-i-shpejte'],
            'sushico-tirana' => [$sushiCategory->slug],
            'taverna-tirona-grill' => ['ushqim-tradicional-shqiptar'],
            'pasticeri-reka' => [$dessertCategory->slug],
        ];

        foreach ($restaurantCategoryMap as $slug => $catSlugs) {
            $restaurant = Restaurant::where('slug', $slug)->first();
            if (!$restaurant) {
                continue;
            }
            $ids = collect($catSlugs)
                ->map(fn ($cSlug) => $categoriesBySlug->get($cSlug)?->id)
                ->filter()
                ->values()
                ->all();
            if (!empty($ids)) {
                $restaurant->businessCategories()->syncWithoutDetaching($ids);
            }
        }

        // 2. Popullo menynë e Babalup Craft Burger & Grill nëse është bosh
        $babalup = Restaurant::where('slug', 'babalup-craft-burger-grill')->first();
        if ($babalup) {
            $catBurgers = MenuCategory::firstOrCreate(
                ['restaurant_id' => $babalup->id, 'name' => 'Burger Artizanalë & Smash'],
                [
                    'description' => 'Burger të përgatitur me mish viçi vendor të freskët dhe bukë brioche.',
                    'sort_order' => 1,
                    'is_active' => true,
                ]
            );

            $catSides = MenuCategory::firstOrCreate(
                ['restaurant_id' => $babalup->id, 'name' => 'Anësore & Pije'],
                [
                    'description' => 'Patate të skuqura krokante dhe pije të freskëta shtëpie.',
                    'sort_order' => 2,
                    'is_active' => true,
                ]
            );

            $babalupProducts = [
                [
                    'menu_category_id' => $catBurgers->id,
                    'slug' => 'babalup-signature-smash-burger',
                    'name' => 'Babalup Signature Smash Burger',
                    'description' => 'Dopio mish viçi i pjekur në skarë, djathë cheddar i shkrirë, qepë e karamelizuar, turshi krokante dhe salcë shtëpie në brioche.',
                    'base_price' => 6.90,
                    'image_url' => 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
                    'estimated_prep_minutes' => 18,
                    'sort_order' => 1,
                ],
                [
                    'menu_category_id' => $catBurgers->id,
                    'slug' => 'babalup-smoky-bbq-bacon-burger',
                    'name' => 'Smoky BBQ Bacon Burger',
                    'description' => 'Mish viçi 180g, proshutë viçi e tymosur krokante, unaza qepe të skuqura, djathë cheddar dhe salcë BBQ.',
                    'base_price' => 7.60,
                    'image_url' => 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80',
                    'estimated_prep_minutes' => 20,
                    'sort_order' => 2,
                ],
                [
                    'menu_category_id' => $catBurgers->id,
                    'slug' => 'babalup-spicy-jalapeno-crunch',
                    'name' => 'Spicy Jalapeño Crunch Burger',
                    'description' => 'Mish viçi smash, djathë pepper jack, speca jalapeño të freskët dhe salcë chipotle pikante.',
                    'base_price' => 7.20,
                    'image_url' => 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80',
                    'estimated_prep_minutes' => 18,
                    'sort_order' => 3,
                ],
                [
                    'menu_category_id' => $catSides->id,
                    'slug' => 'babalup-truffle-parmesan-fries',
                    'name' => 'Patate me Djathë Parmezan & Tartuf',
                    'description' => 'Patate të skuqura krokante me vaj tartufi të zi, parmezan të grirë dhe majdanoz të freskët.',
                    'base_price' => 3.90,
                    'image_url' => 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=600&auto=format&fit=crop&q=80',
                    'estimated_prep_minutes' => 12,
                    'sort_order' => 1,
                ],
                [
                    'menu_category_id' => $catSides->id,
                    'slug' => 'babalup-limonade-nenexhik',
                    'name' => 'Limonadë Shtëpie me Nenexhik',
                    'description' => 'Limonadë e freskët e shtrydhur me gjethe nenexhiku dhe akull.',
                    'base_price' => 2.50,
                    'image_url' => 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80',
                    'estimated_prep_minutes' => 5,
                    'sort_order' => 2,
                ],
            ];

            foreach ($babalupProducts as $item) {
                Product::firstOrCreate(
                    ['slug' => $item['slug']],
                    array_merge($item, ['is_available' => true, 'is_out_of_stock' => false])
                );
            }
        }

        // 3. Përditëso imazhin e lëngut të portokallit (P#28) nëse përdor imazhin e kafesë
        $orangeJuice = Product::where('name', 'like', '%Lëng Portokalli%')->first();
        if ($orangeJuice && str_contains((string) $orangeJuice->image_url, '1514432324607')) {
            $orangeJuice->update([
                'image_url' => 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&auto=format&fit=crop&q=80',
            ]);
        }

        // 4. Shto grupe opsionesh (OptionGroup + OptionChoice) për produktet që nuk kanë ende
        $pizzaSizeChoices = [
            ['name' => 'E Mesme (32cm)', 'additional_price' => 0.00, 'sort_order' => 1],
            ['name' => 'E Madhe (40cm)', 'additional_price' => 2.50, 'sort_order' => 2],
            ['name' => 'Familjare (50cm)', 'additional_price' => 5.00, 'sort_order' => 3],
        ];
        $pizzaExtrasChoices = [
            ['name' => 'Djathë Mozzarella Ekstra', 'additional_price' => 1.20, 'sort_order' => 1],
            ['name' => 'Kërpudha të Freskëta', 'additional_price' => 0.80, 'sort_order' => 2],
            ['name' => 'Salcë Hudhre / Djegëse', 'additional_price' => 0.50, 'sort_order' => 3],
        ];
        $burgerExtrasChoices = [
            ['name' => 'Patate të Skuqura', 'additional_price' => 1.80, 'sort_order' => 1],
            ['name' => 'Djathë Cheddar Ekstra', 'additional_price' => 0.90, 'sort_order' => 2],
            ['name' => 'Bacon Krokant', 'additional_price' => 1.30, 'sort_order' => 3],
            ['name' => 'Salcë Tartufi', 'additional_price' => 0.80, 'sort_order' => 4],
        ];
        $pastaExtrasChoices = [
            ['name' => 'Parmezan i Grirë Ekstra', 'additional_price' => 0.90, 'sort_order' => 1],
            ['name' => 'Vaj Tartufi i Zi', 'additional_price' => 1.20, 'sort_order' => 2],
        ];
        $sushiExtrasChoices = [
            ['name' => 'Salcë Soje Ekstra', 'additional_price' => 0.40, 'sort_order' => 1],
            ['name' => 'Xhenxhefil & Wasabi', 'additional_price' => 0.50, 'sort_order' => 2],
            ['name' => 'Shkopinj Bambuje (2 palë)', 'additional_price' => 0.00, 'sort_order' => 3],
        ];
        $grillExtrasChoices = [
            ['name' => 'Samun i Ngrohtë Ekstra', 'additional_price' => 0.60, 'sort_order' => 1],
            ['name' => 'Kajmak Shtëpie', 'additional_price' => 1.00, 'sort_order' => 2],
            ['name' => 'Speca të Pjekur', 'additional_price' => 1.20, 'sort_order' => 3],
        ];
        $dessertExtrasChoices = [
            ['name' => 'Salcë Çokollate Belge', 'additional_price' => 0.80, 'sort_order' => 1],
            ['name' => 'Fëstëk i Grirë', 'additional_price' => 0.90, 'sort_order' => 2],
        ];
        $saladExtrasChoices = [
            ['name' => 'Fileto Pule në Skarë', 'additional_price' => 2.20, 'sort_order' => 1],
            ['name' => 'Fara Kungulli & Susami', 'additional_price' => 0.60, 'sort_order' => 2],
        ];

        $products = Product::with(['menuCategory', 'optionGroups'])->get();
        foreach ($products as $product) {
            if ($product->optionGroups->count() > 0) {
                continue;
            }

            $catName = mb_strtolower((string) $product->menuCategory?->name);
            $prodName = mb_strtolower((string) $product->name);

            if (str_contains($catName, 'pica') || str_contains($prodName, 'pica')) {
                $this->attachOptionGroup($product, 'Madhësia e Picës', 1, 1, true, 1, $pizzaSizeChoices);
                $this->attachOptionGroup($product, 'Shtesa në Picë', 0, 3, false, 2, $pizzaExtrasChoices);
            } elseif (str_contains($catName, 'burger') || str_contains($prodName, 'burger')) {
                $this->attachOptionGroup($product, 'Përzgjedhja e Shtesave', 0, 4, false, 1, $burgerExtrasChoices);
            } elseif (str_contains($catName, 'pasta')) {
                $this->attachOptionGroup($product, 'Shtesa Italiane', 0, 2, false, 1, $pastaExtrasChoices);
            } elseif (str_contains($catName, 'sushi')) {
                $this->attachOptionGroup($product, 'Shërbimi & Salcat', 0, 3, false, 1, $sushiExtrasChoices);
            } elseif (str_contains($catName, 'skar') || str_contains($prodName, 'qebap') || str_contains($prodName, 'pleskavic')) {
                $this->attachOptionGroup($product, 'Shoqërimi me Samun & Salca', 0, 3, false, 1, $grillExtrasChoices);
            } elseif (str_contains($catName, 'ëmbëlsira') || str_contains($catName, 'embelsira')) {
                $this->attachOptionGroup($product, 'Topping & Dekorim', 0, 2, false, 1, $dessertExtrasChoices);
            } elseif (str_contains($catName, 'sallat') || str_contains($prodName, 'burrata')) {
                $this->attachOptionGroup($product, 'Shtesa Proteine & Dressing', 0, 2, false, 1, $saladExtrasChoices);
            }
        }
    }

    private function attachOptionGroup(
        Product $product,
        string $name,
        int $min,
        int $max,
        bool $isRequired,
        int $sortOrder,
        array $choices
    ): void {
        $group = OptionGroup::firstOrCreate(
            ['product_id' => $product->id, 'name' => $name],
            [
                'min_selection' => $min,
                'max_selection' => $max,
                'is_required' => $isRequired,
                'sort_order' => $sortOrder,
            ]
        );

        foreach ($choices as $choice) {
            OptionChoice::firstOrCreate(
                ['option_group_id' => $group->id, 'name' => $choice['name']],
                [
                    'additional_price' => $choice['additional_price'],
                    'is_available' => true,
                    'sort_order' => $choice['sort_order'],
                ]
            );
        }
    }
}
