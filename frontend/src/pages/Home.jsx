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
  ChevronRight,
  Store,
  Heart,
  Tag,
  Truck,
  Sparkles,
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

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setShfaqSugjerimet(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sugjerimet = [
    'Prishtinë, Bulevardi Nënë Tereza',
    'Tiranë, Sheshi Skënderbej',
    'Prishtinë, Bregu i Diellit',
    'Tiranë, Ish-Blloku',
    'Durrës, Shëtitorja Taulantia',
    'Prishtinë, Dardania',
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
    setTePreferuarat((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Kategoritë ekzistuese të ushqimit me imazhet reale të projektit
  const kategoriteFillestare = [
    {
      id: 'pizza',
      slug: 'pizza',
      emri: 'Pica',
      restoranteCount: 18,
      foto: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'burger',
      slug: 'burger',
      emri: 'Burger',
      restoranteCount: 24,
      foto: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'sushi',
      slug: 'sushi',
      emri: 'Sushi',
      restoranteCount: 9,
      foto: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'pasta',
      slug: 'pasta',
      emri: 'Pasta',
      restoranteCount: 15,
      foto: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'grill',
      slug: 'grill',
      emri: 'Zgarë',
      restoranteCount: 21,
      foto: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'fast-food',
      slug: 'fast-food',
      emri: 'Fast Food',
      restoranteCount: 26,
      foto: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'embelsira',
      slug: 'embelsira',
      emri: 'Ëmbëlsira',
      restoranteCount: 14,
      foto: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
    },
    {
      id: 'pije',
      slug: 'pije',
      emri: 'Pije & Kafe',
      restoranteCount: 16,
      foto: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const [kategorite, setKategorite] = useState(kategoriteFillestare);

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
        // Ruaj fallback-un pa ndërprerë UI-në
      }
    }
    ngarkoKategoriteDinamike();
    return () => { montuar = false; };
  }, []);

  // Restorantet e projektit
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
    : restorantetKryesore.filter((r) => r.kategoriTag === kategoriaAktive);

  // Pjatat e njohura nga katalogu real i projektit
  const pjataTeNjohura = [
    {
      id: 'p1',
      emri: 'Pica Margherita Napolitane',
      restoranti: 'Proper Pizza Prishtinë',
      cmimi: '5.50 €',
      koha: '20–25 min',
      foto: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=pizza',
    },
    {
      id: 'p2',
      emri: 'Pica Pepperoni Diavola',
      restoranti: 'Proper Pizza Prishtinë',
      cmimi: '6.80 €',
      koha: '20–25 min',
      foto: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=pizza',
    },
    {
      id: 'p4',
      emri: 'Pica Quattro Formaggi',
      restoranti: 'Tartine Artisan Deli',
      cmimi: '7.20 €',
      koha: '20–25 min',
      foto: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=pizza',
    },
    {
      id: 'b1',
      emri: 'Smash Burger Klasik',
      restoranti: 'Smash Burger Bar',
      cmimi: '5.90 €',
      koha: '15–25 min',
      foto: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=burger',
    },
    {
      id: 's1',
      emri: 'Sushi Roll Mix',
      restoranti: 'Sushico Tirana',
      cmimi: '9.50 €',
      koha: '30–40 min',
      foto: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=sushi',
    },
    {
      id: 'pa1',
      emri: 'Pasta Carbonara e Freskët',
      restoranti: 'Tartine Artisan Deli',
      cmimi: '6.50 €',
      koha: '25–35 min',
      foto: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=pasta',
    },
    {
      id: 'g1',
      emri: 'Biftek & Mish në Zgarë',
      restoranti: 'Taverna Tradicionale',
      cmimi: '11.50 €',
      koha: '30–45 min',
      foto: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=grill',
    },
    {
      id: 'e1',
      emri: 'Cheesecake me Fruta Pylli',
      restoranti: 'Pasticeri Reka',
      cmimi: '3.80 €',
      koha: '20–30 min',
      foto: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
      link: '/restorante?kategoria=embelsira',
    },
  ];

  // Ofertat ekzistuese (pa shpikur zbritje të reja)
  const ofertat = [
    {
      id: 'weekly',
      tag: 'Ofertat e Javës',
      icon: Tag,
      title: 'Zbritje deri në 30%',
      desc: 'Shijo zbritje të menjëhershme në mbi 40 restorante partnere këtë javë.',
      cta: 'Zbulo ofertat',
      to: '/restorante',
    },
    {
      id: 'free-delivery',
      tag: 'Dërgesa Falas',
      icon: Truck,
      title: '0 € Tarifa e Dërgesës',
      desc: 'Për të gjitha porositë e para mbi 10 € në restorantet e shënuara.',
      cta: 'Porosit tani',
      to: '/restorante',
    },
    {
      id: 'tastio-plus',
      tag: 'Tastio Plus',
      icon: Sparkles,
      title: 'Kurse me çdo porosi',
      desc: 'Përfito kuponë promocionalë dhe pikë shpërblyese me çdo blerje.',
      cta: 'Mëso më shumë',
      to: '/restorante',
    },
  ];

  return (
    <div className="tastio-home">
      {/* ==========================================================
          1. MAIN DISCOVERY SECTION (Practical Wolt-style Header + Address)
          ========================================================== */}
      <section className="tastio-discovery">
        <div className="tastio-container">
          <div className="tastio-discovery-grid">
            <div className="tastio-discovery-main">
              <h1 className="tastio-discovery-title">
                Zbulo dhe porosit ushqim nga restorantet pranë teje
              </h1>
              <p className="tastio-discovery-subtitle">
                Vendos adresën e dërgesës për të parë menytë, kohën e përgatitjes dhe restorantet e hapura tani.
              </p>

              <div className="tastio-search-box-wrapper" ref={searchBoxRef}>
                <form className="tastio-search-form" onSubmit={trajtoKerko}>
                  <div className="tastio-search-input-wrap">
                    <MapPin size={18} className="tastio-search-pin" />
                    <input
                      type="text"
                      className="tastio-search-input"
                      placeholder="Vendos adresën e dërgesës..."
                      value={adresa}
                      onChange={(e) => setAdresa(e.target.value)}
                      onFocus={() => setShfaqSugjerimet(true)}
                      aria-label="Adresa e dërgesës"
                    />
                  </div>

                  <div className="tastio-search-controls">
                    <button
                      type="button"
                      className="tastio-locate-btn"
                      onClick={merrLokacioninAktual}
                      title="Përdor lokacionin tim aktual"
                      aria-label="Përdor lokacionin aktual"
                    >
                      <Navigation size={16} className={lokacioniAktiv ? 'spin' : ''} />
                      <span>Lokacioni</span>
                    </button>
                    <button type="submit" className="tastio-search-submit-btn">
                      <Search size={16} />
                      <span>Kërko</span>
                    </button>
                  </div>
                </form>

                {shfaqSugjerimet && (
                  <div className="tastio-search-suggestions" role="listbox" aria-label="Lokacione të shpeshta">
                    <div className="tastio-suggestion-header">Lokacione të shpeshta</div>
                    {sugjerimet.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="tastio-suggestion-item"
                        onClick={() => zgjidhSugjerim(s)}
                      >
                        <MapPin size={15} className="tastio-suggestion-icon" />
                        <span>{s}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="tastio-discovery-links">
                <Link to="/restorante" className="tastio-link-primary">
                  <span>Shfleto të gjitha restorantet</span>
                  <ArrowRight size={15} />
                </Link>
                <span className="tastio-link-sep" aria-hidden="true">•</span>
                <Link to="/kyqja" className="tastio-link-secondary">
                  Kyçu për adresat e ruajtura
                </Link>
              </div>
            </div>

            <div className="tastio-discovery-media">
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&auto=format&fit=crop&q=85"
                alt="Ushqim i freskët i përgatitur nga restorantet partnere të Tastio"
                className="tastio-discovery-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================================
          2. FOOD CATEGORY NAVIGATION (Horizontal Strip)
          ========================================================== */}
      <section className="tastio-section tastio-categories-section" aria-labelledby="tastio-categories-heading">
        <div className="tastio-container">
          <div className="tastio-section-head">
            <h2 id="tastio-categories-heading" className="tastio-section-title">Kategoritë</h2>
            <Link to="/restorante" className="tastio-section-link">
              <span>Shiko të gjitha</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="tastio-categories-strip">
            {kategorite.map((kat) => (
              <Link
                key={kat.id}
                to={`/restorante?kategoria=${kat.slug || kat.id}`}
                className="tastio-category-tile"
                aria-label={`Eksploro ${kat.emri}, ${kat.restoranteCount} restorante`}
              >
                <div className="tastio-category-thumb-wrap">
                  <img
                    src={kat.foto}
                    alt={kat.emri}
                    className="tastio-category-thumb"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=600&auto=format&fit=crop&q=80';
                    }}
                  />
                </div>
                <div className="tastio-category-meta">
                  <span className="tastio-category-name">{kat.emri}</span>
                  <span className="tastio-category-count">{kat.restoranteCount} vende</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          3. PROMOTIONAL OFFERS (Restrained Marketplace Banners)
          ========================================================== */}
      <section className="tastio-section tastio-offers-section" aria-labelledby="tastio-offers-heading">
        <div className="tastio-container">
          <div className="tastio-section-head">
            <h2 id="tastio-offers-heading" className="tastio-section-title">Oferta dhe kursime</h2>
          </div>

          <div className="tastio-offers-grid">
            {ofertat.map((oferta) => {
              const IconComp = oferta.icon;
              return (
                <Link key={oferta.id} to={oferta.to} className="tastio-offer-banner">
                  <div className="tastio-offer-banner-top">
                    <span className="tastio-offer-kicker">
                      <IconComp size={14} />
                      <span>{oferta.tag}</span>
                    </span>
                    <h3 className="tastio-offer-heading">{oferta.title}</h3>
                    <p className="tastio-offer-text">{oferta.desc}</p>
                  </div>
                  <span className="tastio-offer-action">
                    <span>{oferta.cta}</span>
                    <ArrowRight size={15} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==========================================================
          4. RESTAURANT DISCOVERY (Primary Marketplace Grid)
          ========================================================== */}
      <section className="tastio-section tastio-restaurants-section" aria-labelledby="tastio-restaurants-heading">
        <div className="tastio-container">
          <div className="tastio-section-head">
            <div>
              <h2 id="tastio-restaurants-heading" className="tastio-section-title">Restorantet e rekomanduara</h2>
              <p className="tastio-section-sub">Zgjedhjet më të vlerësuara nga klientët për dërgesë të shpejtë</p>
            </div>
            <Link to="/restorante" className="tastio-section-link">
              <span>Të gjitha restorantet</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="tastio-filter-row" role="tablist" aria-label="Filtro restorantet">
            {filterPills.map((pill) => (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={kategoriaAktive === pill.id}
                className={`tastio-filter-btn ${kategoriaAktive === pill.id ? 'active' : ''}`}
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
                className="tastio-venue-card"
              >
                <div className="tastio-venue-media">
                  <img src={rest.foto} alt={rest.emri} className="tastio-venue-img" loading="lazy" />
                  <button
                    type="button"
                    className={`tastio-venue-fav ${tePreferuarat[rest.id] ? 'active' : ''}`}
                    onClick={(e) => toggleFavorite(e, rest.id)}
                    aria-label="Shto tek të preferuarat"
                  >
                    <Heart size={16} fill={tePreferuarat[rest.id] ? '#ef4444' : 'none'} />
                  </button>
                  {rest.bejxhi && (
                    <span className="tastio-venue-promo">{rest.bejxhi}</span>
                  )}
                </div>

                <div className="tastio-venue-body">
                  <div className="tastio-venue-row">
                    <h3 className="tastio-venue-name">{rest.emri}</h3>
                    <span className="tastio-venue-rating">
                      <Star size={13} fill="#eab308" color="#eab308" />
                      <span>{rest.vleresimi}</span>
                    </span>
                  </div>
                  <p className="tastio-venue-cuisine">{rest.kategoria}</p>
                  <div className="tastio-venue-footer">
                    <span className="tastio-venue-meta-item">
                      <Clock size={13} />
                      <span>{rest.koha}</span>
                    </span>
                    <span className="tastio-venue-dot" aria-hidden="true">•</span>
                    <span className={`tastio-venue-meta-item ${rest.falas ? 'free' : ''}`}>
                      <Bike size={13} />
                      <span>{rest.tarifa}</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          5. POPULAR DISHES (Real Catalog Items)
          ========================================================== */}
      <section className="tastio-section tastio-dishes-section" aria-labelledby="tastio-dishes-heading">
        <div className="tastio-container">
          <div className="tastio-section-head">
            <div>
              <h2 id="tastio-dishes-heading" className="tastio-section-title">Pjata të njohura</h2>
              <p className="tastio-section-sub">Produktet më të kërkuara nga menytë e restoranteve</p>
            </div>
            <Link to="/restorante" className="tastio-section-link">
              <span>Shiko menytë</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="tastio-dishes-grid">
            {pjataTeNjohura.map((dish) => (
              <Link key={dish.id} to={dish.link} className="tastio-dish-card">
                <div className="tastio-dish-img-wrap">
                  <img src={dish.foto} alt={dish.emri} className="tastio-dish-img" loading="lazy" />
                </div>
                <div className="tastio-dish-info">
                  <h3 className="tastio-dish-name">{dish.emri}</h3>
                  <p className="tastio-dish-venue">{dish.restoranti}</p>
                  <div className="tastio-dish-bottom">
                    <span className="tastio-dish-price">{dish.cmimi}</span>
                    <span className="tastio-dish-time">{dish.koha}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==========================================================
          6. PARTNER CTA STRIP (Clean, Practical)
          ========================================================== */}
      <section className="tastio-section tastio-partner-strip-section" aria-label="Bashkëpunimi me Tastio">
        <div className="tastio-container">
          <div className="tastio-partner-grid">
            <div className="tastio-partner-card">
              <div className="tastio-partner-icon">
                <Store size={20} />
              </div>
              <div className="tastio-partner-info">
                <h3>Partner për restorante</h3>
                <p>Menaxho porositë me KDS në kohë reale dhe rrit shitjet me Tastio.</p>
              </div>
              <Link to="/partner-restoranti" className="tastio-partner-link">
                <span>Bashkohu</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="tastio-partner-card">
              <div className="tastio-partner-icon">
                <Bike size={20} />
              </div>
              <div className="tastio-partner-info">
                <h3>Korrier me Tastio</h3>
                <p>Orar fleksibël, gjurmim i qartë i dërgesave dhe fitime transparente.</p>
              </div>
              <Link to="/behu-korrier" className="tastio-partner-link">
                <span>Apliko tani</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
