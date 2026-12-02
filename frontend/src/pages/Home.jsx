import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  MapPin,
  Navigation,
  ArrowRight,
  Star,
  Clock,
  Bike,
  UtensilsCrossed,
  ChevronRight,
  Sparkles,
  Store,
  Heart,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Percent,
  Truck,
  Award,
  Smartphone,
  Flame,
  QrCode,
  Search
} from 'lucide-react';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const [adresa, setAdresa] = useState('');
  const [lokacioniAktiv, setLokacioniAktiv] = useState(false);
  const [shfaqSugjerimet, setShfaqSugjerimet] = useState(false);
  const [kategoriaAktive, setKategoriaAktive] = useState('te-gjitha');
  const [tePreferuarat, setTePreferuarat] = useState({});

  const searchBoxRef = useRef(null);

  // Mbyll sugjerimet e lokacioneve kur klikohet jashtë kutisë së kërkimit
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setShfaqSugjerimet(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fjalët dinamike me animacion rotacioni
  const fjaleDinamike = ['KËRKON', 'DËSHIRON', 'SHIJON'];
  const [indeksiFjales, setIndeksiFjales] = useState(0);
  const [animon, setAnimon] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimon(true);
      setTimeout(() => {
        setIndeksiFjales((prev) => (prev + 1) % fjaleDinamike.length);
        setAnimon(false);
      }, 320);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const sugjerimet = [
    'Prishtinë, Bulevardi Nënë Tereza',
    'Tiranë, Sheshi Skënderbej',
    'Prishtinë, Bregu i Diellit',
    'Tiranë, Ish-Blloku',
    'Durrës, Shëtitorja Taulantia',
    'Prishtinë, Dardania'
  ];

  const trajtoKerko = (e) => {
    e.preventDefault();
    setShfaqSugjerimet(false);
    if (adresa.trim()) {
      navigate(`/restorante?adresa=${encodeURIComponent(adresa)}`);
    } else {
      navigate('/restorante');
    }
  };

  const zgjidhSugjerim = (sugjerim) => {
    setAdresa(sugjerim);
    setShfaqSugjerimet(false);
  };

  const merrLokacioninAktual = () => {
    setLokacioniAktiv(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setAdresa('Prishtinë, Qendër (Lokacioni yt)');
          setLokacioniAktiv(false);
        },
        () => {
          setAdresa('Prishtinë, Bulevardi Nënë Tereza');
          setLokacioniAktiv(false);
        }
      );
    } else {
      setAdresa('Tiranë, Blloku');
      setLokacioniAktiv(false);
    }
  };

  const toggleFavorite = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setTePreferuarat(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // 8 Kategoritë Kryesore të Ushqimit
  const kategoriteFillestare = [
    {
      id: 'pizza',
      slug: 'pizza',
      emri: 'Pica',
      pershkrimi: 'Napolitane & Italiane',
      restoranteCount: 18,
      foto: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'burger',
      slug: 'burger',
      emri: 'Burger',
      pershkrimi: 'Smash & Gurmet',
      restoranteCount: 24,
      foto: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'sushi',
      slug: 'sushi',
      emri: 'Sushi',
      pershkrimi: 'Japoneze & Aziatike',
      restoranteCount: 9,
      foto: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'pasta',
      slug: 'pasta',
      emri: 'Pasta',
      pershkrimi: 'Traditë Italiane',
      restoranteCount: 15,
      foto: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'grill',
      slug: 'grill',
      emri: 'Zgarë',
      pershkrimi: 'Mish & Tradicionale',
      restoranteCount: 21,
      foto: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'fast-food',
      slug: 'fast-food',
      emri: 'Fast Food',
      pershkrimi: 'Tenders & Krokante',
      restoranteCount: 26,
      foto: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'embelsira',
      slug: 'embelsira',
      emri: 'Ëmbëlsira',
      pershkrimi: 'Torta & Cheesecake',
      restoranteCount: 14,
      foto: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'pije',
      slug: 'pije',
      emri: 'Pije & Kafe',
      pershkrimi: 'Kafe & Pije të Ftohta',
      restoranteCount: 16,
      foto: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const [kategorite, setKategorite] = useState(kategoriteFillestare);

  // Ngarko numrin dinamik të restoranteve nga API
  useEffect(() => {
    let montuar = true;
    async function ngarkoKategoriteDinamike() {
      try {
        const res = await api.get('/public/categories');
        const teDhenat = res.data?.data;
        if (montuar && Array.isArray(teDhenat) && teDhenat.length > 0) {
          setKategorite((prev) =>
            prev.map((kat) => {
              const gjetur = teDhenat.find((k) => k.slug === kat.slug || k.slug === kat.id);
              if (gjetur && typeof gjetur.restaurants_count === 'number' && gjetur.restaurants_count > 0) {
                return { ...kat, restoranteCount: gjetur.restaurants_count };
              }
              return kat;
            })
          );
        }
      } catch {
        // Ruaj fallback-un pa ndërprerë eksperiencën vizuale
      }
    }
    ngarkoKategoriteDinamike();
    return () => { montuar = false; };
  }, []);

  // Restorantet e rekomanduara
  const restorantetKryesore = [
    {
      id: 1,
      slug: 'proper-pizza-prishtine',
      emri: 'Proper Pizza Prishtinë',
      kategoriTag: 'pizza',
      kategoria: 'Pica • Italiane • Brumosura',
      vleresimi: '4.9',
      rishikime: '540+',
      koha: '20–30 min',
      tarifa: 'Dërgesa Falas',
      falas: true,
      bejxhi: 'Më i porosituri',
      foto: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 2,
      slug: 'smash-burger-bar',
      emri: 'Smash Burger Bar',
      kategoriTag: 'burger',
      kategoria: 'Burger • Fast Food • Qepë Karamelizuar',
      vleresimi: '4.8',
      rishikime: '380+',
      koha: '15–25 min',
      tarifa: 'Dërgesa 0.99 €',
      falas: false,
      bejxhi: 'Oferta speciale',
      foto: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 3,
      slug: 'sushico-tirana',
      emri: 'Sushico Tirana',
      kategoriTag: 'sushi',
      kategoria: 'Sushi • Aziatike • Poke Bowl',
      vleresimi: '4.9',
      rishikime: '290+',
      koha: '30–40 min',
      tarifa: 'Dërgesa Falas',
      falas: true,
      bejxhi: 'Top Cilësi',
      foto: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 4,
      slug: 'tartine-deli-pasta',
      emri: 'Tartine Artisan Deli',
      kategoriTag: 'pasta',
      kategoria: 'Pasta e Freskët • Sallata • Sanduiçë',
      vleresimi: '4.7',
      rishikime: '210+',
      koha: '25–35 min',
      tarifa: 'Dërgesa 0.99 €',
      falas: false,
      bejxhi: 'Ushqim i Shëndetshëm',
      foto: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 5,
      slug: 'pasticeri-reka',
      emri: 'Pasticeri Reka',
      kategoriTag: 'embelsira',
      kategoria: 'Ëmbëlsira • Torta • Cheesecakes',
      vleresimi: '4.9',
      rishikime: '410+',
      koha: '20–30 min',
      tarifa: 'Dërgesa Falas',
      falas: true,
      bejxhi: 'Zgjedhja e Javës',
      foto: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 6,
      slug: 'taverna-tirona-grill',
      emri: 'Taverna Tradicionale',
      kategoriTag: 'grill',
      kategoria: 'Mish në Zgarë • Tavë Dheu • Qebapa',
      vleresimi: '4.8',
      rishikime: '350+',
      koha: '30–45 min',
      tarifa: 'Dërgesa 1.20 €',
      falas: false,
      bejxhi: 'Shije Autentike',
      foto: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const filterPills = [
    { id: 'te-gjitha', label: 'Të gjitha' },
    { id: 'pizza', label: 'Pica' },
    { id: 'burger', label: 'Burger' },
    { id: 'sushi', label: 'Sushi' },
    { id: 'pasta', label: 'Pasta' },
    { id: 'grill', label: 'Zgarë' },
    { id: 'embelsira', label: 'Ëmbëlsira' },
  ];

  const restorantetFiltruar = kategoriaAktive === 'te-gjitha'
    ? restorantetKryesore
    : restorantetKryesore.filter(r => r.kategoriTag === kategoriaAktive);

  // Ushqimet Reale për Marquee Showcase
  const ushqimetShowcaseRreshti1 = [
    { emri: 'Pica Napolitane', foto: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=pizza' },
    { emri: 'Smash Burger', foto: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=burger' },
    { emri: 'Sushi Roll', foto: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=sushi' },
    { emri: 'Krahë Pule Kërcitës', foto: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=fast-food' },
    { emri: 'Pasta Carbonara', foto: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=pasta' },
    { emri: 'Qebapa & Zgarë', foto: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=grill' },
    { emri: 'Taco Meksikane', foto: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=fast-food' },
    { emri: 'Cheesecake Luleshtrydhe', foto: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=embelsira' },
    { emri: 'Patate të Skuqura', foto: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=fast-food' },
    { emri: 'Kafe & Latte Art', foto: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=pije' },
    { emri: 'Sanduiç Artizanal', foto: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=fast-food' },
    { emri: 'Poke Bowl me Salmon', foto: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=sushi' },
  ];

  const ushqimetShowcaseRreshti2 = [
    { emri: 'Doner Kebab Special', foto: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=fast-food' },
    { emri: 'Biftek në Zgarë', foto: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=grill' },
    { emri: 'Sufle Çokollate', foto: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=embelsira' },
    { emri: 'Brioshë & Furrë', foto: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=embelsira' },
    { emri: 'Kalcone Italiane', foto: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=pizza' },
    { emri: 'Fruta Deti & Kallamar', foto: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=tradicionale' },
    { emri: 'Ramen Japonez', foto: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=sushi' },
    { emri: 'Smuthi me Fruta', foto: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=pije' },
    { emri: 'Sallatë Mediterane', foto: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=tradicionale' },
    { emri: 'Pite Tradicionale', foto: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=tradicionale' },
    { emri: 'Hot Dog Gurmet', foto: 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=fast-food' },
    { emri: 'Akullore Artizanale', foto: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=260&auto=format&fit=crop&q=80', link: '/restorante?kategoria=embelsira' },
  ];

  // Ofertat (ruan përmbajtjen dhe logjikën ekzistuese me dizajn premium)
  const ofertat = [
    {
      id: 'weekly',
      tag: 'Ofertat e Javës',
      icon: Flame,
      title: 'Zbritje deri në 30%',
      desc: 'Shijo zbritje të menjëhershme në mbi 40 restorante partnere këtë javë.',
      cta: 'Zbulo ofertat',
      variant: 'primary',
      to: '/restorante',
    },
    {
      id: 'free-delivery',
      tag: 'Dërgesa Falas',
      icon: Truck,
      title: '0 € Tarifa e Dërgesës',
      desc: 'Për të gjitha porositë e para mbi 10 € në restorantet e shënuara.',
      cta: 'Porosit tani',
      variant: 'charcoal',
      to: '/restorante',
    },
    {
      id: 'tastio-plus',
      tag: 'Tastio Plus',
      icon: Sparkles,
      title: 'Kurse me çdo porosi',
      desc: 'Përfito kuponë promocionalë dhe pikë shpërblyese me çdo blerje.',
      cta: 'Mëso më shumë',
      variant: 'light',
      to: '/restorante',
    },
  ];

  // Hapat e porositjes
  const hapat = [
    {
      numri: '01',
      icon: MapPin,
      titulli: 'Zgjedh lokacionin',
      pershkrimi: 'Vendos adresën tënde në Prishtinë, Tiranë apo kudo që ndodhesh për të parë restorantet më të afërta.',
    },
    {
      numri: '02',
      icon: UtensilsCrossed,
      titulli: 'Zgjedh ushqimin',
      pershkrimi: 'Eksploro menytë e detajuara, zgjidh opsionet e tua të personalizuara dhe vendos porosinë në shportë.',
    },
    {
      numri: '03',
      icon: Bike,
      titulli: 'Prano porosinë',
      pershkrimi: 'Ushqimi përgatitet menjëherë nga kuzhina dhe korrieri ta sjell të ngrohtë dhe të freskët te dera jote.',
    },
  ];

  // Përfitimet "Pse të zgjidhni Tastio?" (5 karta të balancuara me ikona profesionale)
  const perfitimet = [
    {
      icon: Zap,
      titulli: 'Porositje e lehtë dhe e shpejtë',
      pershkrimi: 'Porosit në më pak se 60 sekonda falë ndërfaqes intuitive dhe të optimizuar.',
    },
    {
      icon: UtensilsCrossed,
      titulli: 'Larmishmëri Restorantesh',
      pershkrimi: 'Qindra restorante vendore dhe brende ndërkombëtare në një platformë të vetme.',
    },
    {
      icon: QrCode,
      titulli: 'Ndjekje në Kohë Reale',
      pershkrimi: 'Shiko statusin e përgatitjes në kuzhinë dhe arritjen e korrierit me pass digjital me kod QR.',
    },
    {
      icon: ShieldCheck,
      titulli: 'Pagesë e Sigurt',
      pershkrimi: 'Paguaj me para në dorë gjatë marrjes, me kartelë bankare apo POS terminal.',
    },
    {
      icon: Award,
      titulli: 'Përvojë Premium',
      pershkrimi: 'Kujdes i vazhdueshëm për klientin dhe mbështetje e shpejtë në çdo hap.',
    },
  ];

  return (
    <div className="tastio-home">
      {/* ==========================================================
          1. HERO SECTION — TASTIO Electric Blue & Deep Charcoal
          ========================================================== */}
      <section className="tastio-hero">
        <div className="tastio-hero-bg-layer" aria-hidden="true">
          <div className="tastio-hero-grid-pattern"></div>
          <div className="tastio-hero-glow-1"></div>
          <div className="tastio-hero-glow-2"></div>
        </div>

        <div className="tastio-hero-inner">
          {/* Pill i sipërm klikabil */}
          <button
            type="button"
            className="tastio-hero-badge"
            onClick={() => navigate('/restorante')}
          >
            <span className="tastio-hero-badge-dot"></span>
            <span>Dërgesa të shpejta në Prishtinë, Tiranë &amp; rrethinë</span>
            <ChevronRight size={15} />
          </button>

          {/* Titulli Kryesor me Tipografi të Pastër */}
          <h1 className="tastio-hero-headline">
            <span className="tastio-headline-line">
              GJITHÇKA QË{' '}
              <span className={`tastio-rotating-word ${animon ? 'fade-out' : 'fade-in'}`}>
                {fjaleDinamike[indeksiFjales]}.
              </span>
            </span>
            <br />
            <span className="tastio-headline-line">DIREKT TE DERA JOTE.</span>
          </h1>

          {/* Nëntitulli sqarues */}
          <p className="tastio-hero-subtitle">
            Ushqimi yt i preferuar, restorantet më të mira lokale dhe porositja e shpejtë — gjithçka në një platformë të vetme, vetëm disa klikime larg.
          </p>

          {/* Shiriti i Kërkimit të Adresës + Zgjedhja e Lokacionit */}
          <div className="tastio-search-box-wrapper" ref={searchBoxRef}>
            <form className="tastio-hero-search" onSubmit={trajtoKerko}>
              <div className="tastio-search-input-group">
                <MapPin size={20} className="tastio-search-pin" />
                <input
                  type="text"
                  className="tastio-search-input"
                  placeholder="Vendos adresën e dërgesës (p.sh. Prishtinë, Bulevardi Nënë Tereza)..."
                  value={adresa}
                  onChange={(e) => setAdresa(e.target.value)}
                  onFocus={() => setShfaqSugjerimet(true)}
                  aria-label="Adresa e dërgesës"
                />
              </div>

              <div className="tastio-search-actions">
                <button
                  type="button"
                  className="tastio-search-locate-btn"
                  onClick={merrLokacioninAktual}
                  title="Përdor lokacionin tim aktual"
                  aria-label="Përdor lokacionin aktual"
                >
                  <Navigation size={18} className={lokacioniAktiv ? 'spin' : ''} />
                  <span className="tastio-locate-label">Lokacioni im</span>
                </button>
                <button type="submit" className="tastio-search-cta-btn">
                  <Search size={18} />
                  <span>Gjej ushqimin</span>
                </button>
              </div>
            </form>

            {/* Dropdown i sugjerimeve interaktive */}
            {shfaqSugjerimet && (
              <div className="tastio-search-suggestions" role="listbox" aria-label="Lokacione të shpeshta">
                <div className="tastio-suggestion-header">
                  Lokacione të shpeshta
                </div>
                {sugjerimet.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="tastio-suggestion-item"
                    onClick={() => zgjidhSugjerim(s)}
                  >
                    <MapPin size={16} className="tastio-suggestion-icon" />
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Veprime të shpejta poshtë kërkimit */}
          <div className="tastio-hero-footer-actions">
            <Link to="/restorante" className="tastio-hero-explore-link">
              <span>Shfleto të gjitha restorantet</span>
              <ArrowRight size={15} />
            </Link>
            <span className="tastio-hero-divider-dot" aria-hidden="true"></span>
            <Link to="/kyqja" className="tastio-hero-saved-link">
              <span>Kyçu për adresat e ruajtura</span>
              <ChevronRight size={15} />
            </Link>
          </div>

          {/* Shiriti i besueshmërisë */}
          <div className="tastio-hero-trust-strip">
            <div className="tastio-trust-item">
              <CheckCircle2 size={16} />
              <span>Ndjekje Live me QR</span>
            </div>
            <div className="tastio-trust-item">
              <Clock size={16} />
              <span>Dërgesë mesatare 20–30 min</span>
            </div>
            <div className="tastio-trust-item">
              <ShieldCheck size={16} />
              <span>Pagesë me kartelë ose në dorë</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================
          2. FOOD SHOWCASE MARQUEE (Gjithmonë e lëvizshme, pa zbrazëtira)
          ========================================================== */}
      <section className="tastio-brands-showcase" aria-label="Shijet dhe ushqimet partnere">
        <div className="tastio-marquee-track">
          {[...ushqimetShowcaseRreshti1, ...ushqimetShowcaseRreshti1, ...ushqimetShowcaseRreshti1, ...ushqimetShowcaseRreshti1].map((u, idx) => (
            <Link key={`r1-${idx}`} to={u.link} className="tastio-real-brand-card">
              <img
                src={u.foto}
                alt={u.emri}
                className="tastio-food-bg-img"
                loading="lazy"
                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=300&auto=format&fit=crop&q=80'; }}
              />
              <div className="tastio-food-gradient-overlay"></div>
              <span className="tastio-food-title">{u.emri}</span>
            </Link>
          ))}
        </div>

        <div className="tastio-marquee-track reverse">
          {[...ushqimetShowcaseRreshti2, ...ushqimetShowcaseRreshti2, ...ushqimetShowcaseRreshti2, ...ushqimetShowcaseRreshti2].map((u, idx) => (
            <Link key={`r2-${idx}`} to={u.link} className="tastio-real-brand-card">
              <img
                src={u.foto}
                alt={u.emri}
                className="tastio-food-bg-img"
                loading="lazy"
                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=300&auto=format&fit=crop&q=80'; }}
              />
              <div className="tastio-food-gradient-overlay"></div>
              <span className="tastio-food-title">{u.emri}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ==========================================================
          3. KATEGORITË E USHQIMIT
          ========================================================== */}
      <section className="tastio-categories-section" aria-labelledby="tastio-categories-heading">
        <div className="tastio-container">
          <div className="tastio-section-header">
            <div className="tastio-section-header-text">
              <span className="tastio-section-eyebrow">Zgjedhje &amp; Shije</span>
              <h2 id="tastio-categories-heading" className="tastio-section-title">
                Çfarë ke dëshirë të hash sot?
              </h2>
              <p className="tastio-section-subtitle">
                Eksploro kuzhinat më të pëlqyera dhe porosit menjëherë nga restorantet më të mira
              </p>
            </div>
            <Link to="/restorante" className="tastio-btn-view-all" aria-label="Shiko të gjitha kategoritë dhe restorantet">
              <span>Shiko të gjitha</span>
              <ArrowRight size={16} className="tastio-view-all-arrow" />
            </Link>
          </div>

          <div className="tastio-categories-grid">
            {kategorite.map((kat) => (
              <Link
                key={kat.id}
                to={`/restorante?kategoria=${kat.slug || kat.id}`}
                className="tastio-category-card"
                aria-label={`Eksploro ${kat.emri}, ${kat.restoranteCount} restorante`}
              >
                <div className="tastio-category-media">
                  <img
                    src={kat.foto}
                    alt={kat.emri}
                    className="tastio-category-img"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=600&auto=format&fit=crop&q=80';
                    }}
                  />
                  <div className="tastio-category-img-overlay"></div>
                  <span className="tastio-category-badge">
                    {kat.restoranteCount} {kat.restoranteCount === 1 ? 'Restorant' : 'Restorante'}
                  </span>
                </div>
                <div className="tastio-category-info">
                  <div className="tastio-category-title-row">
                    <h3 className="tastio-category-title">{kat.emri}</h3>
                    <ChevronRight size={16} className="tastio-category-arrow" />
                  </div>
                  <span className="tastio-category-desc">{kat.pershkrimi}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          4. RESTORANTET MË TË PËLQYERA
          ========================================================== */}
      <section className="tastio-restaurants-section" aria-labelledby="tastio-restaurants-heading">
        <div className="tastio-container">
          <div className="tastio-section-header">
            <div className="tastio-section-header-text">
              <span className="tastio-section-eyebrow">Të Rekomanduara</span>
              <h2 id="tastio-restaurants-heading" className="tastio-section-title">Restorantet më të pëlqyera</h2>
              <p className="tastio-section-subtitle">
                Vlerësuar me notat më të larta nga mijëra klientë të kënaqur
              </p>
            </div>
            <Link to="/restorante" className="tastio-btn-view-all">
              <span>Eksploro të gjitha</span>
              <ArrowRight size={16} className="tastio-view-all-arrow" />
            </Link>
          </div>

          {/* Filtra të shpejtë interaktivë */}
          <div className="tastio-rest-filter-pills" role="tablist" aria-label="Filtro restorantet sipas kategorisë">
            {filterPills.map((pill) => (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={kategoriaAktive === pill.id}
                className={`tastio-filter-pill ${kategoriaAktive === pill.id ? 'active' : ''}`}
                onClick={() => setKategoriaAktive(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="tastio-restaurants-grid">
            {restorantetFiltruar.map((rest) => (
              <Link
                key={rest.id}
                to={`/restorante/${rest.slug}`}
                className="tastio-restaurant-card"
              >
                <div className="tastio-rest-cover-wrap">
                  <img src={rest.foto} alt={rest.emri} className="tastio-rest-cover" loading="lazy" />
                  <div className="tastio-rest-cover-overlay"></div>

                  <button
                    type="button"
                    className={`tastio-fav-btn ${tePreferuarat[rest.id] ? 'active' : ''}`}
                    onClick={(e) => toggleFavorite(e, rest.id)}
                    aria-label="Shto tek të preferuarat"
                  >
                    <Heart size={16} fill={tePreferuarat[rest.id] ? '#ef4444' : 'none'} />
                  </button>

                  <span className={`tastio-rest-badge ${rest.bejxhi === 'Oferta speciale' ? 'accent' : ''}`}>
                    {rest.bejxhi}
                  </span>

                  <div className="tastio-rest-delivery-time">
                    <Clock size={12} />
                    <span>{rest.koha}</span>
                  </div>
                </div>

                <div className="tastio-rest-content">
                  <div className="tastio-rest-top">
                    <h3 className="tastio-rest-title">{rest.emri}</h3>
                    <div className="tastio-rest-rating">
                      <Star size={13} fill="#eab308" color="#eab308" />
                      <span>{rest.vleresimi}</span>
                    </div>
                  </div>
                  <p className="tastio-rest-cuisine">{rest.kategoria}</p>
                  <div className="tastio-rest-footer">
                    <span className={`tastio-rest-fee ${rest.falas ? 'free' : ''}`}>
                      <Bike size={14} />
                      <span>{rest.tarifa}</span>
                    </span>
                    <span className="tastio-rest-reviews">{rest.rishikime} vlerësime</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          5. OFERTA DHE KURSIME EKSKLUZIVE (Premium SaaS/Marketplace Cards)
          ========================================================== */}
      <section className="tastio-offers-section" aria-labelledby="tastio-offers-heading">
        <div className="tastio-container">
          <div className="tastio-section-header">
            <div className="tastio-section-header-text">
              <span className="tastio-section-eyebrow">Kursime &amp; Benefite</span>
              <h2 id="tastio-offers-heading" className="tastio-section-title">Oferta dhe Kursime Ekskluzive</h2>
              <p className="tastio-section-subtitle">Zbulo zbritjet e ditës dhe shijo pjatat më të mira me çmime speciale</p>
            </div>
          </div>

          <div className="tastio-offers-grid">
            {ofertat.map((oferta) => {
              const IconComp = oferta.icon;
              return (
                <div key={oferta.id} className={`tastio-offer-card variant-${oferta.variant}`}>
                  <div className="tastio-offer-glow" aria-hidden="true"></div>
                  <div className="tastio-offer-top">
                    <div className="tastio-offer-header-row">
                      <span className="tastio-offer-tag">
                        <Percent size={13} />
                        <span>{oferta.tag}</span>
                      </span>
                      <div className="tastio-offer-icon-badge" aria-hidden="true">
                        <IconComp size={22} />
                      </div>
                    </div>
                    <h3 className="tastio-offer-title">{oferta.title}</h3>
                    <p className="tastio-offer-desc">{oferta.desc}</p>
                  </div>

                  <Link to={oferta.to} className="tastio-offer-btn">
                    <span>{oferta.cta}</span>
                    <ArrowRight size={16} className="tastio-offer-btn-arrow" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==========================================================
          6. POROSIT NË VETËM 3 HAPA (Me lidhje vizuale & nr dekorativë)
          ========================================================== */}
      <section className="tastio-how-section" aria-labelledby="tastio-how-heading">
        <div className="tastio-container">
          <div className="tastio-section-header centered">
            <span className="tastio-section-eyebrow">Si Funksionon</span>
            <h2 id="tastio-how-heading" className="tastio-section-title">Porosit në vetëm 3 hapa</h2>
            <p className="tastio-section-subtitle">
              Procesi më i thjeshtë, më i shpejtë dhe më i sigurt për të shijuar ushqimin tënd të preferuar
            </p>
          </div>

          <div className="tastio-steps-wrapper">
            <div className="tastio-steps-connector" aria-hidden="true"></div>
            <div className="tastio-steps-grid">
              {hapat.map((hapi) => {
                const IconComp = hapi.icon;
                return (
                  <div key={hapi.numri} className="tastio-step-card">
                    <div className="tastio-step-top">
                      <div className="tastio-step-icon-wrap">
                        <IconComp size={26} />
                      </div>
                      <span className="tastio-step-number" aria-hidden="true">{hapi.numri}</span>
                    </div>
                    <div className="tastio-step-body">
                      <span className="tastio-step-label">Hapi {hapi.numri}</span>
                      <h3 className="tastio-step-title">{hapi.titulli}</h3>
                      <p className="tastio-step-desc">{hapi.pershkrimi}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================
          7. PSE TË ZGJIDHNI TASTIO? (Grid simetrik dhe ikona profesionale)
          ========================================================== */}
      <section className="tastio-why-section" aria-labelledby="tastio-why-heading">
        <div className="tastio-container">
          <div className="tastio-section-header centered">
            <span className="tastio-section-eyebrow">Standardi TASTIO</span>
            <h2 id="tastio-why-heading" className="tastio-section-title">Pse të zgjidhni Tastio?</h2>
            <p className="tastio-section-subtitle">
              Standardi më i lartë i shërbimit, shpejtësisë dhe besueshmërisë në treg
            </p>
          </div>

          <div className="tastio-why-grid">
            {perfitimet.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div key={idx} className="tastio-why-card">
                  <div className="tastio-why-icon-box">
                    <IconComp size={22} />
                  </div>
                  <h3 className="tastio-why-title">{item.titulli}</h3>
                  <p className="tastio-why-desc">{item.pershkrimi}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==========================================================
          8. BËHU PJESË E TASTIO (PARTNER SECTION)
          ========================================================== */}
      <section className="tastio-partner-section" aria-labelledby="tastio-partner-heading">
        <div className="tastio-container">
          <div className="tastio-partner-banner">
            <div className="tastio-partner-content">
              <span className="tastio-partner-badge">
                <Store size={14} />
                <span>Mundësi Bashkëpunimi</span>
              </span>
              <h2 id="tastio-partner-heading" className="tastio-partner-headline">Bëhu pjesë e Tastio!</h2>
              <p className="tastio-partner-desc">
                A keni një restorant apo biznes ushqimor? Rritni shitjet tuaja dhe arrini mijëra klientë të rinj me teknologjinë moderne dhe sistemin inteligjent të menaxhimit të Tastio.
              </p>
              <div className="tastio-partner-actions">
                <Link to="/partner-restoranti" className="tastio-btn-partner-primary">
                  <Store size={18} />
                  <span>Bashkohu si partner</span>
                </Link>
                <Link to="/behu-korrier" className="tastio-btn-partner-secondary">
                  <Bike size={18} />
                  <span>Bëhu Korrier</span>
                </Link>
              </div>
            </div>

            <div className="tastio-partner-highlights" aria-hidden="true">
              <div className="tastio-partner-stat-card">
                <span className="tastio-partner-stat-value">KDS</span>
                <span className="tastio-partner-stat-label">Ekran Kuzhine në Kohë Reale</span>
              </div>
              <div className="tastio-partner-stat-card">
                <span className="tastio-partner-stat-value">GPS</span>
                <span className="tastio-partner-stat-label">Dispeçim Automatik i Korrierëve</span>
              </div>
              <div className="tastio-partner-stat-card">
                <span className="tastio-partner-stat-value">0-24</span>
                <span className="tastio-partner-stat-label">Raporte &amp; Transparencë Financiare</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================
          9. APLIKACIONI CELULAR TASTIO (COMING SOON MOCKUP)
          ========================================================== */}
      <section className="tastio-app-section" aria-labelledby="tastio-app-heading">
        <div className="tastio-container">
          <div className="tastio-app-container">
            <div className="tastio-app-content">
              <span className="tastio-app-eyebrow">
                <Smartphone size={14} />
                <span>Përvojë Celulare</span>
              </span>
              <h2 id="tastio-app-heading" className="tastio-app-title">Merre Tastio me vete kudo që shkon</h2>
              <p className="tastio-app-desc">
                Së shpejti do të mund të shkarkoni aplikacionin zyrtar të Tastio në iOS dhe Android për njoftime të menjëhershme, kuponë ekskluzivë celularë dhe porositje me një prekje.
              </p>

              <div className="tastio-app-badges">
                <div className="tastio-store-badge" aria-label="Së shpejti në App Store">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.85c.67-.82 1.13-1.96 1-3.1-.98.04-2.16.66-2.85 1.48-.6.7-1.13 1.83-.99 2.95 1.09.08 2.21-.56 2.84-1.33z"/></svg>
                  <div className="tastio-store-text">
                    <span className="tastio-store-small">Së shpejti në</span>
                    <span className="tastio-store-name">App Store</span>
                  </div>
                </div>

                <div className="tastio-store-badge" aria-label="Së shpejti në Google Play">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.609 1.814L13.792 12 3.61 22.186a1.996 1.996 0 0 1-.61-.918V2.732c.162-.353.376-.666.609-.918zm11.39 11.39l2.766 2.766-12.012 6.837 9.246-9.603zm0-2.408L5.753.193 17.765 7.03 15 9.796zm1.204 1.204l3.198-1.819c.966-.549.966-1.443 0-1.992l-3.198-1.819-2.002 2.815 2.002 2.815z"/></svg>
                  <div className="tastio-store-text">
                    <span className="tastio-store-small">Së shpejti në</span>
                    <span className="tastio-store-name">Google Play</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Smartphone Mockup */}
            <div className="tastio-phone-mockup" aria-hidden="true">
              <div className="tastio-phone-frame">
                <div className="tastio-phone-notch"></div>
                <div className="tastio-phone-screen">
                  <div className="tastio-screen-header">
                    <div className="tastio-screen-brand">Tastio</div>
                    <div className="tastio-screen-loc">
                      <MapPin size={12} />
                      <span>Prishtinë • Dërgesa 20–25 min</span>
                    </div>
                  </div>
                  <div className="tastio-screen-content">
                    <div className="tastio-screen-promo">
                      <div className="tastio-screen-promo-title">Oferta e Ditës</div>
                      <div className="tastio-screen-promo-sub">20% Zbritje në Smash Burgers</div>
                    </div>
                    <div className="tastio-screen-card">
                      <div className="tastio-screen-card-title">Proper Pizza Prishtinë</div>
                      <div className="tastio-screen-card-meta">
                        <Star size={11} fill="#eab308" color="#eab308" />
                        <span>4.9 • 20–30 min • Falas</span>
                      </div>
                    </div>
                    <div className="tastio-screen-card">
                      <div className="tastio-screen-card-title">Smash Burger Bar</div>
                      <div className="tastio-screen-card-meta">
                        <Star size={11} fill="#eab308" color="#eab308" />
                        <span>4.8 • 15–25 min • 0.99 €</span>
                      </div>
                    </div>
                    <div className="tastio-screen-card">
                      <div className="tastio-screen-card-title">Sushico Tirana</div>
                      <div className="tastio-screen-card-meta">
                        <Star size={11} fill="#eab308" color="#eab308" />
                        <span>4.9 • 30–40 min • Falas</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
