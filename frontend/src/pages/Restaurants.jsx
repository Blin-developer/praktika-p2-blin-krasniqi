import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Store,
  Star,
  Clock,
  Bike,
  Plus,
  Minus,
  Check,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  ShoppingBag,
  UtensilsCrossed
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useLocationContext } from '../contexts/LocationContext';
import './Restaurants.css';

export default function Restorantet() {
  const [searchParams, setSearchParams] = useSearchParams();
  const kategoriaNgaUrl = searchParams.get('kategoria') || searchParams.get('category') || 'all';
  const adresaNgaUrl = searchParams.get('adresa') || '';
  const ofertaNgaUrl = searchParams.get('oferta') || '';
  const { selectedCity, deliveryAddress } = useLocationContext();

  const [kategoriaAktive, setKategoriaAktive] = useState(kategoriaNgaUrl);
  const [kerkoTekst, setKerkoTekst] = useState('');
  const [sortBy, setSortBy] = useState('recommended'); // recommended | price_asc | price_desc | rating_desc
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [artikujShtuar, setArtikujShtuar] = useState({});
  const [restorantetApi, setRestorantetApi] = useState([]);
  const [produktetApi, setProduktetApi] = useState([]);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(false);

  // Modal i Detajeve të Produktit
  const [modalProduct, setModalProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalNote, setModalNote] = useState('');
  const [modalChoices, setModalChoices] = useState({});

  const { addItem } = useCart();

  // Sinkronizo me ndryshimet në URL
  useEffect(() => {
    const param = searchParams.get('kategoria') || searchParams.get('category') || 'all';
    setKategoriaAktive(param);
  }, [searchParams]);

  // Ngarko restorantet dhe produktet nga API sipas qytetit të zgjedhur
  useEffect(() => {
    let mounted = true;
    async function ngarkoTeDhenat() {
      try {
        setDukeNgarkuar(true);
        const [restRes, prodRes] = await Promise.all([
          api.get('/public/restaurants', { params: { city: selectedCity } }),
          api.get('/public/products', { params: { city: selectedCity } }),
        ]);
        if (mounted) {
          setRestorantetApi(Array.isArray(restRes.data?.data) ? restRes.data.data : []);
          setProduktetApi(Array.isArray(prodRes.data?.data) ? prodRes.data.data : []);
        }
      } catch (err) {
        if (mounted) {
          setRestorantetApi([]);
          setProduktetApi([]);
        }
      } finally {
        if (mounted) setDukeNgarkuar(false);
      }
    }
    ngarkoTeDhenat();
    return () => { mounted = false; };
  }, [selectedCity]);

  // Lista e plotë e Tabs të Kategorive (Wolt Style me foto reale)
  const tabsKategorite = [
    { id: 'all', emri: 'Të Gjitha', foto: null },
    { id: 'pizza', emri: 'Pica', foto: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=160&auto=format&fit=crop&q=80' },
    { id: 'burger', emri: 'Burger', foto: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=160&auto=format&fit=crop&q=80' },
    { id: 'sushi', emri: 'Sushi', foto: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=160&auto=format&fit=crop&q=80' },
    { id: 'pasta', emri: 'Pasta', foto: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=160&auto=format&fit=crop&q=80' },
    { id: 'grill', emri: 'Zgarë', foto: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=160&auto=format&fit=crop&q=80' },
    { id: 'fast-food', emri: 'Fast Food', foto: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=160&auto=format&fit=crop&q=80' },
    { id: 'embelsira', emri: 'Ëmbëlsira', foto: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=160&auto=format&fit=crop&q=80' },
    { id: 'pije', emri: 'Pije & Kafe', foto: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=160&auto=format&fit=crop&q=80' },
  ];

  // ==========================================================================
  // Katalogu i Ushqimeve & Produkteve Reale nga API (MySQL)
  // ==========================================================================
  const teGjithaProduktet = useMemo(() => {
    const deriveCategory = (prod) => {
      const cat = (prod.menu_category_name || '').toLowerCase();
      const name = (prod.name || '').toLowerCase();
      const text = `${cat} ${name}`;
      if (text.includes('pica') || text.includes('pizza')) return 'pizza';
      if (text.includes('burger')) return 'burger';
      if (text.includes('sushi')) return 'sushi';
      if (text.includes('pasta') || text.includes('tagliatelle') || text.includes('spaghetti') || text.includes('lasagna')) return 'pasta';
      if (text.includes('skar') || text.includes('zgar') || text.includes('qebap') || text.includes('pleskavic')) return 'grill';
      if (text.includes('fast food') || text.includes('tenders') || text.includes('fries') || text.includes('patate')) return 'fast-food';
      if (text.includes('ëmbëlsir') || text.includes('embelsir') || text.includes('cheesecake') || text.includes('tiramisu')) return 'embelsira';
      if (text.includes('kafe') || text.includes('pije') || text.includes('lëng') || text.includes('limonad') || text.includes('macchiato')) return 'pije';
      if (text.includes('sallat') || text.includes('burrata') || text.includes('sanduiç')) return 'pasta';
      return 'all';
    };

    return produktetApi.map((p, idx) => {
      const kategoria = deriveCategory(p);
      const hasOptions = Array.isArray(p.option_groups) && p.option_groups.length > 0;
      return {
        id: p.id,
        emri: p.name,
        kategoria,
        pershkrimi: p.description || '',
        cmimi: parseFloat(p.base_price) || 0,
        koha: p.estimated_prep_minutes ? `${p.estimated_prep_minutes}-${p.estimated_prep_minutes + 10} min` : '20-30 min',
        vleresimi: 4.8,
        bejxhi: idx < 4 ? 'Më e Porositura' : (hasOptions ? 'Me opsione' : (p.menu_category_name || '')),
        restoranti: p.restaurant?.name || 'Restorant Partner',
        restorantiSlug: p.restaurant?.slug || '',
        branchId: p.branch_id,
        foto: p.image_url || 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=600&auto=format&fit=crop&q=80',
        is_available: p.is_available !== false && !p.is_out_of_stock,
        option_groups: p.option_groups || [],
      };
    });
  }, [produktetApi]);

  // Lista e Restoranteve Partnere
  const restorantetLokale = useMemo(() => [
    {
      id: 1,
      slug: 'proper-pizza-prishtine',
      name: 'Proper Pizza Prishtinë',
      kategori: 'pizza',
      cuisine: 'Pica Napolitane • Italiane • Furrë me Dru',
      description: 'Pica tradicionale napolitane me brumë të thartë natyral të fermentuar 48 orë dhe përbërës të importuar nga Italia.',
      rating: '4.9',
      reviews: '540+',
      time: '20–30 min',
      fee: 'Dërgesa Falas',
      banner: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 2,
      slug: 'smash-burger-bar',
      name: 'Smash Burger Bar',
      kategori: 'burger',
      cuisine: 'Smash Burger • Fast Food • Patate me Tartuf',
      description: 'Smash burger premium me mish viçi vendor të freskët, cheddar origjinal dhe bukë brioche të butë me gjalpë.',
      rating: '4.8',
      reviews: '380+',
      time: '15–25 min',
      fee: 'Dërgesa 0.99 €',
      banner: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 3,
      slug: 'sushico-tirana',
      name: 'Sushico Tirana & Prishtinë',
      kategori: 'sushi',
      cuisine: 'Sushi • Aziatike • Poke Bowl • Ramen',
      description: 'Rolls të freskëta sushi me salmon norvegjez, karkaleca tempura dhe specialitete autentike japoneze.',
      rating: '4.9',
      reviews: '290+',
      time: '30–40 min',
      fee: 'Dërgesa Falas',
      banner: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 4,
      slug: 'tartine-artisan-deli',
      name: 'Tartine Artisan Deli & Pasta',
      kategori: 'pasta',
      cuisine: 'Pasta e Freskët • Sanduiçë Sourdough • Sallata',
      description: 'Pasta italiane me vezë të punuara në çast, salca tartufi, sanduiçë me bukë fshati dhe pije organike.',
      rating: '4.7',
      reviews: '210+',
      time: '25–35 min',
      fee: 'Dërgesa 0.99 €',
      banner: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 5,
      slug: 'pasticeri-reka',
      name: 'Pasticeri Reka & Desserts',
      kategori: 'embelsira',
      cuisine: 'Ëmbëlsira • Cheesecakes • Torta Ditëlindjesh',
      description: 'Cheesecake San Sebastian, tiramisu me mascarpone italiane dhe ëmbëlsira artizanale të përgatitura çdo ditë.',
      rating: '4.9',
      reviews: '410+',
      time: '20–30 min',
      fee: 'Dërgesa Falas',
      banner: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=200&auto=format&fit=crop&q=80'
    },
    {
      id: 6,
      slug: 'taverna-tirona-grill',
      name: 'Taverna Tradicionale & Grill',
      kategori: 'grill',
      cuisine: 'Mish në Zgarë • Qebapa • Specialitete Furre',
      description: 'Mish viçi vendor i pjekur në prush druri, samun të ngrohtë, tava dheu dhe pjata tradicionale shqiptare.',
      rating: '4.8',
      reviews: '350+',
      time: '30–45 min',
      fee: 'Dërgesa 1.20 €',
      banner: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200&auto=format&fit=crop&q=80'
    },
  ], []);

  // Ndërro kategorinë dhe azhurno URL
  const trajtoZgjedhjenKategorise = (katId) => {
    setKategoriaAktive(katId);
    if (katId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ kategoria: katId });
    }
  };

  // Filtro dhe rendit produktet sipas kategorisë, kërkimit, disponueshmërisë dhe renditjes
  const produktetFiltruar = useMemo(() => {
    const filtered = teGjithaProduktet.filter((prod) => {
      const perputhetKategoria =
        kategoriaAktive === 'all' ||
        prod.kategoria === kategoriaAktive ||
        (kategoriaAktive === 'pica' && prod.kategoria === 'pizza') ||
        (kategoriaAktive === 'pizza' && prod.kategoria === 'pizza') ||
        (kategoriaAktive === 'zgare' && prod.kategoria === 'grill');

      const perputhetKerko =
        !kerkoTekst.trim() ||
        prod.emri.toLowerCase().includes(kerkoTekst.toLowerCase()) ||
        prod.pershkrimi.toLowerCase().includes(kerkoTekst.toLowerCase()) ||
        prod.restoranti.toLowerCase().includes(kerkoTekst.toLowerCase());

      const isAvailable = prod.is_available !== false;
      const perputhetDisponueshmeria = !onlyAvailable || isAvailable;

      const hasRealDiscount = Boolean(
        (prod.discount_price && parseFloat(prod.discount_price) < prod.cmimi) ||
        (prod.discount_percent && parseFloat(prod.discount_percent) > 0)
      );
      const perputhetOferta = ofertaNgaUrl !== 'zbritje' || hasRealDiscount;

      return perputhetKategoria && perputhetKerko && perputhetDisponueshmeria && perputhetOferta;
    });

    if (sortBy === 'price_asc') {
      return [...filtered].sort((a, b) => a.cmimi - b.cmimi);
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort((a, b) => b.cmimi - a.cmimi);
    }
    if (sortBy === 'rating_desc') {
      return [...filtered].sort((a, b) => (b.vleresimi || 0) - (a.vleresimi || 0));
    }
    return filtered;
  }, [teGjithaProduktet, kategoriaAktive, kerkoTekst, onlyAvailable, sortBy, ofertaNgaUrl]);

  // Seksioni i pjatave më të njohura (kur shfaqet katalogu i plotë pa kërkim)
  const produktetPopullore = useMemo(() => {
    return teGjithaProduktet
      .filter((p) => ['Më e Porositura', 'Preferuara', 'Ekskluzive', 'Bestseller', 'Top'].includes(p.bejxhi))
      .slice(0, 4);
  }, [teGjithaProduktet]);

  const hapDetajetEProduktit = (prod) => {
    setModalProduct(prod);
    setModalQty(1);
    setModalNote('');
    const initialChoices = {};
    (prod.option_groups || []).forEach((group) => {
      if ((group.is_required || group.min_selection >= 1) && group.choices?.length > 0) {
        initialChoices[group.id] = [group.choices[0]];
      }
    });
    setModalChoices(initialChoices);
  };

  const toggleModalChoice = (group, choice) => {
    setModalChoices((prev) => {
      const current = prev[group.id] || [];
      const isSingle = group.max_selection === 1;
      if (isSingle) {
        return { ...prev, [group.id]: [choice] };
      }
      const exists = current.some((c) => c.id === choice.id);
      if (exists) {
        return { ...prev, [group.id]: current.filter((c) => c.id !== choice.id) };
      }
      if (group.max_selection && current.length >= group.max_selection) {
        return prev;
      }
      return { ...prev, [group.id]: [...current, choice] };
    });
  };

  const modalExtraPrice = useMemo(() => {
    return Object.values(modalChoices)
      .flat()
      .reduce((sum, ch) => sum + (parseFloat(ch.additional_price) || 0), 0);
  }, [modalChoices]);

  const shtoNgaModali = () => {
    if (!modalProduct) return;
    const finalUnitPrice = modalProduct.cmimi + modalExtraPrice;

    addItem({
      product: {
        id: modalProduct.id,
        name: modalProduct.emri,
        base_price: modalProduct.cmimi,
        image_url: modalProduct.foto,
      },
      branchId: modalProduct.branchId || 3,
      restaurant: {
        name: modalProduct.restoranti,
        slug: modalProduct.restorantiSlug,
      },
      quantity: modalQty,
      finalPrice: finalUnitPrice,
      selectedChoices: modalChoices,
      specialInstructions: modalNote.trim() || undefined,
    });

    setArtikujShtuar((prev) => ({ ...prev, [modalProduct.id]: true }));
    setTimeout(() => {
      setArtikujShtuar((prev) => ({ ...prev, [modalProduct.id]: false }));
    }, 1800);
    setModalProduct(null);
  };

  // Filtro restorantet përkatëse sipas qytetit real nga API + kategorisë
  const restorantetFiltruar = useMemo(() => {
    const mapped = restorantetApi.map((r) => {
      const branch = r.branches?.[0];
      const zone = branch?.delivery_zones?.[0];
      const fallbackMatch = restorantetLokale.find((l) => l.slug === r.slug);
      const rawText = `${r.name || ''} ${r.description || ''} ${(r.business_categories || []).map((c) => `${c.slug} ${c.name}`).join(' ')}`.toLowerCase();
      const derivedTags = new Set((r.business_categories || []).map((c) => c.slug));
      if (fallbackMatch?.kategori) derivedTags.add(fallbackMatch.kategori);
      if (rawText.includes('pica') || rawText.includes('pizza')) derivedTags.add('pizza');
      if (rawText.includes('burger')) derivedTags.add('burger');
      if (rawText.includes('sushi')) derivedTags.add('sushi');
      if (rawText.includes('pasta') || rawText.includes('deli')) derivedTags.add('pasta');
      if (rawText.includes('zgar') || rawText.includes('grill') || rawText.includes('tradicional')) derivedTags.add('grill');
      if (rawText.includes('fast food') || rawText.includes('ushqim i shpejt')) derivedTags.add('fast-food');
      if (rawText.includes('embelsir') || rawText.includes('ëmbëlsir') || rawText.includes('pasticer') || rawText.includes('dessert')) derivedTags.add('embelsira');
      const catSlugs = Array.from(derivedTags);
      return {
        id: r.id,
        slug: r.slug,
        name: r.name,
        kategori: catSlugs[0] || fallbackMatch?.kategori || 'all',
        catSlugs,
        description: r.description || fallbackMatch?.description || '',
        rating: fallbackMatch?.rating || '4.8',
        time: zone ? `${zone.estimated_delivery_minutes} min` : (fallbackMatch?.time || `${branch?.default_prep_time_minutes || 25} min`),
        fee: zone ? `Dërgesa ${parseFloat(zone.delivery_fee).toFixed(2)} €` : (fallbackMatch?.fee || 'Dërgesa 1.50 €'),
        banner: r.banner_url || fallbackMatch?.banner,
        logo: r.logo_url || fallbackMatch?.logo || r.banner_url,
        branchName: branch?.name || selectedCity,
      };
    });

    if (kategoriaAktive === 'all') return mapped;
    return mapped.filter((r) => {
      return (
        r.catSlugs.includes(kategoriaAktive) ||
        r.kategori === kategoriaAktive ||
        (kategoriaAktive === 'pica' && (r.catSlugs.includes('pizza') || r.kategori === 'pizza')) ||
        (kategoriaAktive === 'zgare' && (r.catSlugs.includes('grill') || r.kategori === 'grill'))
      );
    });
  }, [restorantetApi, restorantetLokale, kategoriaAktive, selectedCity]);

  // Shto në shportë me feedback visual dhe lidhje të saktë me degën
  const shtoNeShporte = (e, prod) => {
    e.preventDefault();
    e.stopPropagation();

    const hasRequiredOptions = (prod.option_groups || []).some(
      (g) => g.is_required || g.min_selection >= 1
    );
    if (hasRequiredOptions) {
      hapDetajetEProduktit(prod);
      return;
    }

    addItem({
      product: {
        id: prod.id,
        name: prod.emri,
        base_price: prod.cmimi,
        image_url: prod.foto,
      },
      branchId: prod.branchId || 3,
      restaurant: {
        name: prod.restoranti,
        slug: prod.restorantiSlug,
      },
      quantity: 1,
      finalPrice: prod.cmimi,
      selectedChoices: {},
    });

    setArtikujShtuar((prev) => ({ ...prev, [prod.id]: true }));
    setTimeout(() => {
      setArtikujShtuar((prev) => ({ ...prev, [prod.id]: false }));
    }, 1800);
  };

  // Titulli dinamik sipas kategorisë
  const merrTitullinKategorise = () => {
    switch (kategoriaAktive) {
      case 'pizza':
      case 'pica':
        return 'Llojet e Picave & Restorantet';
      case 'burger':
        return 'Llojet e Burgerave & Restorantet';
      case 'sushi':
        return 'Llojet e Sushit & Restorantet Japoneze';
      case 'pasta':
        return 'Llojet e Pastave Italiane & Restorantet';
      case 'grill':
      case 'zgare':
        return 'Specialitetet e Zgarës & Restorantet Tradicionale';
      case 'fast-food':
        return 'Ushqimet e Shpejta & Tenders Krokante';
      case 'embelsira':
        return 'Ëmbëlsirat Artizanale & Cheesecakes';
      case 'pije':
        return 'Kafe Speciale & Pije Freskuese';
      default:
        return 'Të Gjitha Produktet & Restorantet Partnere';
    }
  };

  const merrPershkriminKategorise = () => {
    switch (kategoriaAktive) {
      case 'pizza':
      case 'pica':
        return 'Zbuloni picat më të shijshme napolitane, brumin artizanal me fermentim të ngadaltë dhe piceritë më të mira pranë teje.';
      case 'burger':
        return 'Smash burger premium me mish viçi cilësor, djathë cheddar të shkrirë dhe patate krokante nga restorantet më të vlerësuara.';
      case 'sushi':
        return 'Rolls të freskëta me salmon, ton sashimi, karkaleca tempura dhe pjata aziatike me cilësi maksimale.';
      case 'pasta':
        return 'Receta autentike italiane: tagliatelle me tartuf, spaghetti carbonara, lasagna të sapo pjekura dhe ravioli të bëra me dorë.';
      case 'grill':
      case 'zgare':
        return 'Qebapa tradicionalë, pleskavicë sharri, mish i pjekur në prush druri dhe shije autentike vendore.';
      case 'fast-food':
        return 'Fileto pule krokante, hot dog gurmet, patate të mbushura dhe porosi të shpejta që vijnë direkt te dera jote.';
      case 'embelsira':
        return 'San Sebastian cheesecake me çokollatë të nxehtë, tiramisu italiane me mascarpone dhe ëmbëlsira të freskëta artizanale.';
      case 'pije':
        return 'Kafe të përzgjedhura 100% Arabica, lëngje frutash të sapo shtrydhura dhe pije freskuese për çdo moment.';
      default:
        return 'Eksploroni menynë e plotë me të gjitha llojet e ushqimeve, ëmbëlsirave dhe pijeve nga restorantet më të mira partnere.';
    }
  };

  return (
    <div className="tastio-products-page">
      <div className="tastio-products-container">
        
        {/* ==========================================================
            1. HEADER I GJERË DHE I PASTER I KATALOGUT
            ========================================================== */}
        <div className="tastio-products-header">
          <div className="tastio-products-title-row">
            <div className="tastio-products-heading-col">
              <span className="tastio-products-eyebrow">
                {kategoriaAktive === 'all' ? 'Katalogu i Plotë Tastio' : `Kategoria • ${kategoriaAktive.toUpperCase()}`}
              </span>
              <h1 className="tastio-products-title">{merrTitullinKategorise()}</h1>
              <p className="tastio-products-subtitle">{merrPershkriminKategorise()}</p>
            </div>

            {/* Kërkimi i shpejtë me input të pastër */}
            <div className="tastio-filter-search-box">
              <Search size={18} className="tastio-filter-search-icon" />
              <input
                type="text"
                className="tastio-filter-search-input"
                placeholder="Kërko ushqim ose restorant..."
                value={kerkoTekst}
                onChange={(e) => setKerkoTekst(e.target.value)}
                aria-label="Kërko në katalog"
              />
              {kerkoTekst && (
                <button
                  type="button"
                  onClick={() => setKerkoTekst('')}
                  className="tastio-search-clear-btn"
                  title="Pastro kërkimin"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ==========================================================
            2. TABS TË KATEGORIVE (Wolt Style Scrollable Navigation)
            ========================================================== */}
        <div className="tastio-categories-tabs-wrap">
          <div className="tastio-categories-tabs" role="tablist" aria-label="Kategoritë e ushqimit">
            {tabsKategorite.map((tab) => {
              const eshteAktive =
                kategoriaAktive === tab.id ||
                (tab.id === 'pizza' && kategoriaAktive === 'pica') ||
                (tab.id === 'grill' && kategoriaAktive === 'zgare');

              const nrArtikuj = tab.id === 'all'
                ? teGjithaProduktet.length
                : teGjithaProduktet.filter((p) => p.kategoria === tab.id).length;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={eshteAktive}
                  onClick={() => trajtoZgjedhjenKategorise(tab.id)}
                  className={`tastio-tab-btn ${!tab.foto ? 'no-thumb' : ''} ${eshteAktive ? 'active' : ''}`}
                >
                  {tab.foto && (
                    <img src={tab.foto} alt="" className="tastio-tab-thumb" loading="lazy" />
                  )}
                  <span>{tab.emri}</span>
                  <span className="tastio-tab-count">{nrArtikuj}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ==========================================================
            TOOLBAR: REZULTATET, DISPONUESHMËRIA & RENDITJA
            ========================================================== */}
        <div className="tastio-catalog-toolbar">
          <div className="tastio-catalog-results-info">
            {ofertaNgaUrl === 'zbritje' && (
              <span style={{ marginRight: '10px', color: '#0066ff', fontWeight: 600 }}>
                Filtri: Produkte me zbritje •
              </span>
            )}
            {ofertaNgaUrl === 'dergesa' && (
              <span style={{ marginRight: '10px', color: '#0066ff', fontWeight: 600 }}>
                Marrje vetë (Pickup): 0.00 € • Dërgesa në {selectedCity} •
              </span>
            )}
            {adresaNgaUrl && (
              <span style={{ marginRight: '10px', color: '#0066ff' }}>
                Adresa: <strong>{adresaNgaUrl}</strong> •
              </span>
            )}
            <strong>{produktetFiltruar.length}</strong>{' '}
            {produktetFiltruar.length === 1 ? 'produkt i gjetur' : 'produkte të gjetura'}
          </div>

          <div className="tastio-catalog-controls">
            <button
              type="button"
              className={`tastio-avail-toggle ${onlyAvailable ? 'active' : ''}`}
              onClick={() => setOnlyAvailable((v) => !v)}
            >
              <SlidersHorizontal size={14} />
              <span>Vetëm të disponueshëm</span>
            </button>

            <div className="tastio-sort-select-wrap">
              <ArrowUpDown size={14} />
              <select
                className="tastio-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Rendit produktet"
              >
                <option value="recommended">Rekomanduar</option>
                <option value="price_asc">Çmimi: Nga më i ulëti</option>
                <option value="price_desc">Çmimi: Nga më i larti</option>
                <option value="rating_desc">Vlerësimi më i lartë</option>
              </select>
            </div>
          </div>
        </div>

        {/* Seksioni: Pjata të Njohura (vetëm kur shfaqet katalogu i plotë) */}
        {kategoriaAktive === 'all' && !kerkoTekst.trim() && sortBy === 'recommended' && produktetPopullore.length > 0 && (
          <section className="tastio-catalog-section" aria-label="Pjata të njohura">
            <div className="tastio-catalog-section-head">
              <h2>Pjata të njohura &amp; më të porositurat</h2>
              <span>Zgjedhjet kryesore të klientëve</span>
            </div>
            <div className="tastio-products-grid">
              {produktetPopullore.map((prod) => (
                <div
                  key={`pop-${prod.id}`}
                  className="tastio-product-card"
                  onClick={() => hapDetajetEProduktit(prod)}
                >
                  <div className="tastio-product-media">
                    <img
                      src={prod.foto}
                      alt={prod.emri}
                      className="tastio-product-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                    {prod.bejxhi && (
                      <span className="tastio-product-tag-badge">{prod.bejxhi}</span>
                    )}
                  </div>

                  <div className="tastio-product-body">
                    <h3 className="tastio-product-name">{prod.emri}</h3>
                    <p className="tastio-product-desc">{prod.pershkrimi}</p>
                    <div className="tastio-product-meta-row">
                      <Link
                        to={`/restorante/${prod.restorantiSlug}`}
                        className="tastio-product-restaurant-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Store size={13} />
                        <span>{prod.restoranti}</span>
                      </Link>
                      <span className="tastio-product-avail-pill">I disponueshëm</span>
                    </div>
                    <div className="tastio-product-footer">
                      <div className="tastio-product-price-wrap">
                        <span className="tastio-product-price">{prod.cmimi.toFixed(2)} €</span>
                      </div>
                      <button
                        type="button"
                        className={`tastio-btn-add-cart ${artikujShtuar[prod.id] ? 'added' : ''}`}
                        onClick={(e) => shtoNeShporte(e, prod)}
                        aria-label={`Shto ${prod.emri} në shportë`}
                      >
                        {artikujShtuar[prod.id] ? (
                          <>
                            <Check size={14} strokeWidth={2.5} />
                            <span>U shtua</span>
                          </>
                        ) : (
                          <>
                            <Plus size={14} strokeWidth={2.5} />
                            <span>Shto</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ==========================================================
            3. GRID-I I PRODUKTEVE TË ZGJEDHURA
            ========================================================== */}
        <section className="tastio-catalog-section">
          <div className="tastio-catalog-section-head">
            <h2>
              {kategoriaAktive === 'all'
                ? 'Katalogu i plotë i ushqimeve'
                : `${tabsKategorite.find((t) => t.id === kategoriaAktive)?.emri || 'Produktet'}`}
            </h2>
            <span>{produktetFiltruar.length} artikuj</span>
          </div>

          {produktetFiltruar.length === 0 ? (
            <div className="tastio-empty-catalog">
              <UtensilsCrossed size={32} color="#71717a" />
              <h3>
                {ofertaNgaUrl === 'zbritje'
                  ? 'Aktualisht nuk ka produkte me zbritje aktive'
                  : 'Nuk u gjet asnjë produkt për këtë kërkim'}
              </h3>
              <p>
                {ofertaNgaUrl === 'zbritje'
                  ? 'Zbritjet shfaqen automatikisht sapo restorantet partnere të aktivizojnë çmime promocionale. Ndërkohë, mund të shfletoni të gjithë katalogun ose të zgjidhni marrjen vetë me 0 € tarifë.'
                  : 'Provoni të zgjidhni një kategori tjetër ose pastroni tekstin e kërkimit.'}
              </p>
              <button
                type="button"
                onClick={() => { setKategoriaAktive('all'); setKerkoTekst(''); setSortBy('recommended'); setSearchParams({}); }}
                className="tastio-reset-btn"
              >
                <span>Shfaq të gjitha produktet</span>
              </button>
            </div>
          ) : (
            <div className="tastio-products-grid">
              {produktetFiltruar.map((prod) => (
                <div
                  key={prod.id}
                  className="tastio-product-card"
                  onClick={() => hapDetajetEProduktit(prod)}
                >
                  <div className="tastio-product-media">
                    <img
                      src={prod.foto}
                      alt={prod.emri}
                      className="tastio-product-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                    {prod.bejxhi && (
                      <span className="tastio-product-tag-badge">{prod.bejxhi}</span>
                    )}
                  </div>

                  <div className="tastio-product-body">
                    <h3 className="tastio-product-name">{prod.emri}</h3>
                    <p className="tastio-product-desc">{prod.pershkrimi}</p>

                    <div className="tastio-product-meta-row">
                      <Link
                        to={`/restorante/${prod.restorantiSlug}`}
                        className="tastio-product-restaurant-link"
                        title={`Shiko menynë e ${prod.restoranti}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Store size={13} />
                        <span>{prod.restoranti}</span>
                      </Link>
                      <span className="tastio-product-avail-pill">I disponueshëm</span>
                    </div>

                    <div className="tastio-product-footer">
                      <div className="tastio-product-price-wrap">
                        <span className="tastio-product-price">{prod.cmimi.toFixed(2)} €</span>
                      </div>

                      <button
                        type="button"
                        className={`tastio-btn-add-cart ${artikujShtuar[prod.id] ? 'added' : ''}`}
                        onClick={(e) => shtoNeShporte(e, prod)}
                        aria-label={`Shto ${prod.emri} në shportë`}
                      >
                        {artikujShtuar[prod.id] ? (
                          <>
                            <Check size={14} strokeWidth={2.5} />
                            <span>U shtua</span>
                          </>
                        ) : (
                          <>
                            <Plus size={14} strokeWidth={2.5} />
                            <span>Shto</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Modali i Detajeve të Produktit në Katalog */}
        {modalProduct && (
          <div
            className="tastio-modal-backdrop"
            onClick={() => setModalProduct(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tastio-catalog-modal-title"
          >
            <div className="tastio-product-modal" onClick={(e) => e.stopPropagation()}>
              <div className="tastio-modal-media">
                <img src={modalProduct.foto} alt={modalProduct.emri} />
                <button
                  type="button"
                  className="tastio-modal-close"
                  onClick={() => setModalProduct(null)}
                  aria-label="Mbyll dritaren"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="tastio-modal-content">
                <h3 id="tastio-catalog-modal-title" className="tastio-modal-title">
                  {modalProduct.emri}
                </h3>
                <p className="tastio-modal-desc">{modalProduct.pershkrimi}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div className="tastio-modal-base-price" style={{ marginBottom: 0 }}>
                    {modalProduct.cmimi.toFixed(2)} €
                  </div>
                  <Link
                    to={`/restorante/${modalProduct.restorantiSlug}`}
                    style={{ fontSize: '13px', fontWeight: 700, color: '#0066ff', textDecoration: 'none' }}
                  >
                    {modalProduct.restoranti} →
                  </Link>
                </div>

                {(modalProduct.option_groups || []).map((group) => (
                  <div key={group.id} className="tastio-modal-option-group" style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="tastio-modal-note-label" style={{ marginBottom: 0 }}>
                        {group.name}
                      </span>
                      <span style={{ fontSize: '12px', color: '#71717a', fontWeight: 600 }}>
                        {group.is_required || group.min_selection >= 1 ? 'E detyrueshme' : 'Opsionale'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {(group.choices || []).map((choice) => {
                        const selected = (modalChoices[group.id] || []).some((c) => c.id === choice.id);
                        const addPrice = parseFloat(choice.additional_price) || 0;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => toggleModalChoice(group, choice)}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '9px 12px',
                              borderRadius: '10px',
                              border: selected ? '1.5px solid #0066ff' : '1px solid #e5e7eb',
                              background: selected ? '#f0f6ff' : '#ffffff',
                              color: '#18181b',
                              fontSize: '13px',
                              fontWeight: selected ? 600 : 500,
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <span>{choice.name}</span>
                            <span style={{ color: addPrice > 0 ? '#0066ff' : '#71717a', fontWeight: 600 }}>
                              {addPrice > 0 ? `+${addPrice.toFixed(2)} €` : 'Falas'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="tastio-modal-option-group">
                  <label htmlFor="tastio-catalog-note" className="tastio-modal-note-label">
                    Udhëzime të veçanta (opsionale)
                  </label>
                  <textarea
                    id="tastio-catalog-note"
                    className="tastio-modal-note-input"
                    placeholder="P.sh. Pa qepë, salca anash..."
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    maxLength={250}
                  />
                </div>

                <div className="tastio-modal-footer">
                  <div className="tastio-qty-stepper" aria-label="Sasia">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="Ul sasinë"
                    >
                      <Minus size={16} />
                    </button>
                    <span>{modalQty}</span>
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.min(20, q + 1))}
                      aria-label="Rrit sasinë"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={shtoNgaModali}
                    className="tastio-modal-submit-btn"
                  >
                    <ShoppingBag size={17} />
                    <span>Shto në shportë • {((modalProduct.cmimi + modalExtraPrice) * modalQty).toFixed(2)} €</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================================
            4. SEKSIONI I RESTORANTEVE PARTNERE PËRKATËSE
            ========================================================== */}
        <div className="tastio-partner-restaurants-wrap">
          <div className="tastio-partner-restaurants-header">
            <h2>
              {kategoriaAktive === 'all'
                ? `Restorantet Partnere në ${selectedCity}`
                : `Restorantet në ${selectedCity} për ${tabsKategorite.find((t) => t.id === kategoriaAktive)?.emri || 'këtë kategori'}`}
            </h2>
            <p>
              {deliveryAddress?.formatted
                ? `Dërgesa për: ${deliveryAddress.formatted}`
                : 'Porositni direkt nga kuzhinat më të mira me përgatitje të shpejtë dhe dërgesë të sigurt'}
            </p>
          </div>

          {!dukeNgarkuar && restorantetFiltruar.length === 0 ? (
            <div className="tastio-empty-catalog">
              <UtensilsCrossed size={28} color="#71717a" />
              <h3>Nuk ka restorante me dërgesë aktive në {selectedCity}</h3>
              <p>Aktualisht mbulimi aktiv është i disponueshëm në Prishtinë, Tiranë dhe Prizren.</p>
            </div>
          ) : (
          <div className="tastio-restaurants-grid-wide">
            {restorantetFiltruar.map((rest) => (
              <Link
                key={rest.id}
                to={`/restorante/${rest.slug}`}
                className="tastio-rest-card-wide"
              >
                <div className="tastio-rest-cover-wide">
                  <img
                    src={rest.banner}
                    alt={rest.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="tastio-rest-logo-badge">
                    <img
                      src={rest.logo}
                      alt={rest.name}
                      onError={(e) => {
                        e.currentTarget.src = rest.banner;
                      }}
                    />
                  </div>
                  <div className="tastio-rest-rating-pill">
                    <Star size={13} fill="#eab308" color="#eab308" />
                    <span>{rest.rating}</span>
                  </div>
                </div>

                <div className="tastio-rest-info-wide">
                  <h3>{rest.name}</h3>
                  <p>{rest.description}</p>
                  
                  <div className="tastio-rest-meta-wide">
                    <span>
                      <Clock size={14} color="#0865F5" />
                      {rest.time}
                    </span>
                    <span>
                      <Bike size={14} color="#10b981" />
                      {rest.fee}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          )}
        </div>

      </div>
    </div>
  );
}
