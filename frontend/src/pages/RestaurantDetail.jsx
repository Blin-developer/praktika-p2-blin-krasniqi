import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle2,
  PauseCircle,
  XCircle,
  X,
  Plus,
  Minus,
  ShoppingBag
} from 'lucide-react';
import api from '../services/api';
import { useCart } from '../contexts/CartContext';
import './Restaurants.css';

export default function DetajetRestorantit() {
  const { slug } = useParams();
  const [restoranti, setRestoranti] = useState(null);
  const [dukeNgarkuar, setDukeNgarkuar] = useState(true);
  const [artikulliAktiv, setArtikulliAktiv] = useState(null);
  const [zgjedhjetOpsioneve, setZgjedhjetOpsioneve] = useState({});
  const [sasia, setSasia] = useState(1);
  const [shenimSpecial, setShenimSpecial] = useState('');
  const [kategoriaAktiveId, setKategoriaAktiveId] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    async function merreRestorantin() {
      try {
        setDukeNgarkuar(true);
        const res = await api.get(`/public/restaurants/${slug}`);
        const data = res.data.data;
        setRestoranti(data);
        if (data?.menu_categories?.length > 0) {
          setKategoriaAktiveId(data.menu_categories[0].id);
        }
      } catch (err) {
        console.error('Dështoi ngarkimi i detajeve të restorantit', err);
      } finally {
        setDukeNgarkuar(false);
      }
    }
    merreRestorantin();
  }, [slug]);

  const handleHapModifikuesin = (produkti) => {
    setArtikulliAktiv(produkti);
    setSasia(1);
    setShenimSpecial('');
    const zgjedhjetFillestare = {};
    produkti.option_groups?.forEach((grupi) => {
      if (grupi.is_required && grupi.choices?.length > 0) {
        if (grupi.max_selection === 1) {
          zgjedhjetFillestare[grupi.id] = [grupi.choices[0].id];
        } else {
          zgjedhjetFillestare[grupi.id] = [];
        }
      } else {
        zgjedhjetFillestare[grupi.id] = [];
      }
    });
    setZgjedhjetOpsioneve(zgjedhjetFillestare);
  };

  const handleNdryshoZgjedhjen = (grupiId, zgjedhjaId, maxZgjedhje) => {
    setZgjedhjetOpsioneve((prev) => {
      const aktualet = prev[grupiId] || [];
      if (maxZgjedhje === 1) {
        return { ...prev, [grupiId]: [zgjedhjaId] };
      } else {
        const ekziston = aktualet.includes(zgjedhjaId);
        if (ekziston) {
          return { ...prev, [grupiId]: aktualet.filter((id) => id !== zgjedhjaId) };
        } else {
          if (aktualet.length < maxZgjedhje) {
            return { ...prev, [grupiId]: [...aktualet, zgjedhjaId] };
          }
          return prev;
        }
      }
    });
  };

  const llogaritCmiminNjesia = () => {
    if (!artikulliAktiv) return 0;
    let totali = parseFloat(artikulliAktiv.base_price);
    artikulliAktiv.option_groups?.forEach((grupi) => {
      const zgjedhjet = zgjedhjetOpsioneve[grupi.id] || [];
      grupi.choices?.forEach((opsioni) => {
        if (zgjedhjet.includes(opsioni.id)) {
          totali += parseFloat(opsioni.additional_price || 0);
        }
      });
    });
    return totali;
  };

  const llogaritCmiminTotal = () => llogaritCmiminNjesia() * sasia;

  const handleShtoNeShporte = () => {
    if (!artikulliAktiv) return;
    const cmimiPerNjesi = llogaritCmiminNjesia();
    addItem({
      product: artikulliAktiv,
      selectedChoices: zgjedhjetOpsioneve,
      finalPrice: cmimiPerNjesi,
      quantity: sasia,
      specialInstructions: shenimSpecial.trim() || undefined,
      branchId: restoranti.branches?.[0]?.id,
      restaurant: {
        id: restoranti.id,
        name: restoranti.name,
        slug: restoranti.slug,
        banner_url: restoranti.banner_url,
      },
    });
    setArtikulliAktiv(null);
  };

  const shkoTeKategoria = (catId) => {
    setKategoriaAktiveId(catId);
    const el = document.getElementById(`menu-cat-${catId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (dukeNgarkuar) {
    return (
      <div className="tastio-menu-page" style={{ textAlign: 'center', padding: '72px 16px', color: '#52525b' }}>
        Duke ngarkuar menynë e restorantit...
      </div>
    );
  }

  if (!restoranti) {
    return (
      <div className="tastio-menu-page" style={{ padding: '48px 16px', textAlign: 'center' }}>
        <div className="tastio-empty-catalog" style={{ maxWidth: '520px', margin: '0 auto' }}>
          <h3>Restoranti nuk u gjet</h3>
          <p>Ky restorant nuk është aktualisht aktiv ose lidhja nuk ekziston.</p>
          <Link to="/restorante" className="tastio-reset-btn" style={{ textDecoration: 'none' }}>
            Kthehu te Katalogu
          </Link>
        </div>
      </div>
    );
  }

  const branch = restoranti?.branches?.[0];
  const availability = branch?.availability;

  const merrBadgeStatusi = () => {
    if (!availability) {
      return (
        <span className="badge badge-success" style={{ fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircle2 size={13} /> Hapur
        </span>
      );
    }
    switch (availability.status) {
      case 'open':
        return (
          <span className="badge badge-success" style={{ fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle2 size={13} /> Hapur
          </span>
        );
      case 'temporarily_closed':
        return (
          <span className="badge badge-warning" style={{ fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <PauseCircle size={13} /> Përkohësisht i Mbyllur
          </span>
        );
      case 'scheduled_opening':
        return (
          <span className="badge badge-primary" style={{ fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={13} /> Hapet së Shpejti
          </span>
        );
      default:
        return (
          <span className="badge badge-danger" style={{ fontSize: '12.5px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <XCircle size={13} /> Mbyllur
          </span>
        );
    }
  };

  const merrTekstinEOraritSot = () => {
    if (availability?.today_schedule && availability.today_schedule.length > 0) {
      return availability.today_schedule
        .map((int) => `${int.open} - ${int.close}${int.label ? ` (${int.label})` : ''}`)
        .join(', ');
    }
    return '08:00 - 22:30';
  };

  return (
    <div className="tastio-menu-page">
      {/* Njoftim nëse Restoranti është i Mbyllur ose i Pauzuar */}
      {availability && !availability.can_accept_orders && (
        <div
          style={{
            padding: '14px 18px',
            borderRadius: '10px',
            backgroundColor: availability.status === 'temporarily_closed' ? '#fffbeb' : '#fef2f2',
            border: `1px solid ${availability.status === 'temporarily_closed' ? '#fde68a' : '#fecaca'}`,
            marginBottom: '20px',
            color: availability.status === 'temporarily_closed' ? '#92400e' : '#991b1b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>{availability.status_label}:</strong>{' '}
              {availability.rejection_reason || 'Porositë janë të çaktivizuara për momentin.'}
              {availability.next_opening && (
                <div style={{ marginTop: '4px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={13} />
                  <span>{availability.next_opening.label}</span>
                </div>
              )}
            </div>
          </div>
          <span style={{ fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.85)' }}>
            Shfletimi i menysë i hapur
          </span>
        </div>
      )}

      {/* Baneri Kryesor i Restorantit */}
      <div className="tastio-menu-banner-card">
        <div className="tastio-menu-hero">
          <img
            src={restoranti.banner_url}
            alt={restoranti.name}
          />
          <div className="tastio-menu-hero-overlay">
            <div style={{ color: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800, margin: 0 }}>{restoranti.name}</h1>
                {merrBadgeStatusi()}
                {availability?.is_special_day && (
                  <span className="badge badge-outline" style={{ fontSize: '12px', color: '#fff', borderColor: 'rgba(255,255,255,0.6)' }}>
                    {availability.special_day_reason}
                  </span>
                )}
              </div>
              <p style={{ maxWidth: '620px', fontSize: '14.5px', opacity: 0.92, margin: 0 }}>
                {restoranti.description}
              </p>
            </div>
          </div>
        </div>

        <div className="tastio-menu-info-bar">
          <div className="tastio-menu-info-item">
            <MapPin size={15} color="#0066ff" />
            <span><strong>Dega:</strong> {branch?.name || 'Prishtinë'}</span>
          </div>
          <div className="tastio-menu-info-item">
            <Clock size={15} color="#0066ff" />
            <span><strong>Orari sot:</strong> {merrTekstinEOraritSot()}</span>
          </div>
          <div className="tastio-menu-info-item">
            <Zap size={15} color="#0066ff" />
            <span>
              <strong>Përgatitja:</strong> ~{branch?.current_prep_time_minutes || branch?.default_prep_time_minutes || 20} min
            </span>
            {branch?.busy_mode && (
              <span className="badge badge-warning" style={{ marginLeft: '6px', fontSize: '10.5px' }}>
                Fluks i Lartë
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navigimi Sticky i Kategorive të Menysë */}
      {restoranti.menu_categories?.length > 1 && (
        <nav className="tastio-menu-cat-nav" aria-label="Kategoritë e menusë">
          {restoranti.menu_categories.map((kat) => (
            <button
              key={kat.id}
              type="button"
              onClick={() => shkoTeKategoria(kat.id)}
              className={`tastio-menu-cat-pill ${kategoriaAktiveId === kat.id ? 'active' : ''}`}
            >
              {kat.name}
            </button>
          ))}
        </nav>
      )}

      {/* Kategoritë e Menysë dhe Produktet */}
      <div>
        {restoranti.menu_categories?.map((kat) => (
          <section key={kat.id} id={`menu-cat-${kat.id}`} style={{ marginBottom: '36px', scrollMarginTop: '132px' }}>
            <div style={{ marginBottom: '14px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#18181b', margin: '0 0 4px' }}>{kat.name}</h2>
              {kat.description && (
                <p style={{ color: '#52525b', fontSize: '13.5px', margin: 0 }}>{kat.description}</p>
              )}
            </div>

            <div className="tastio-menu-items-grid">
              {kat.products?.map((prod) => {
                const isOutOfStock = prod.is_out_of_stock || (prod.track_stock && prod.stock_quantity !== null && prod.stock_quantity <= 0);
                const isUnavailable = !prod.is_available || isOutOfStock;

                return (
                  <div
                    key={prod.id}
                    onClick={() => {
                      if (!isUnavailable) {
                        handleHapModifikuesin(prod);
                      }
                    }}
                    className="tastio-menu-item-card"
                    style={{
                      cursor: isUnavailable ? 'not-allowed' : 'pointer',
                      opacity: isUnavailable ? 0.6 : 1,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#18181b', margin: 0 }}>{prod.name}</h3>
                          {isUnavailable && (
                            <span className="badge badge-danger" style={{ fontSize: '10px', textTransform: 'uppercase' }}>
                              {isOutOfStock ? 'I Shitur' : 'Jo Aktiv'}
                            </span>
                          )}
                        </div>

                        <p
                          style={{
                            color: '#52525b',
                            fontSize: '13px',
                            lineHeight: 1.45,
                            margin: '0 0 12px',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {prod.description}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ fontSize: '15.5px', fontWeight: 800, color: '#18181b' }}>
                          {parseFloat(prod.base_price).toFixed(2)} €
                        </span>
                        <button
                          type="button"
                          disabled={isUnavailable}
                          className="tastio-btn-add-cart"
                          style={{ height: '30px', fontSize: '12px', padding: '0 10px' }}
                        >
                          {isUnavailable ? 'I Shitur' : (prod.option_groups?.length > 0 ? 'Personalizo' : 'Shto')}
                        </button>
                      </div>
                    </div>

                    {prod.image_url && (
                      <div className="tastio-menu-item-thumb">
                        <img src={prod.image_url} alt={prod.name} loading="lazy" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Modali i Detajeve & Personalizimit të Produktit */}
      {artikulliAktiv && (
        <div
          className="tastio-modal-backdrop"
          onClick={() => setArtikulliAktiv(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tastio-modal-product-title"
        >
          <div className="tastio-product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tastio-modal-media">
              <img
                src={artikulliAktiv.image_url || restoranti.banner_url}
                alt={artikulliAktiv.name}
              />
              <button
                type="button"
                className="tastio-modal-close"
                onClick={() => setArtikulliAktiv(null)}
                aria-label="Mbyll dritaren"
              >
                <X size={18} />
              </button>
            </div>

            <div className="tastio-modal-content">
              <h3 id="tastio-modal-product-title" className="tastio-modal-title">
                {artikulliAktiv.name}
              </h3>
              {artikulliAktiv.description && (
                <p className="tastio-modal-desc">{artikulliAktiv.description}</p>
              )}
              <div className="tastio-modal-base-price">
                {parseFloat(artikulliAktiv.base_price).toFixed(2)} €
              </div>

              {/* Grupet e Modifikuesve */}
              {artikulliAktiv.option_groups?.map((grupi) => (
                <div key={grupi.id} className="tastio-modal-option-group">
                  <div className="tastio-modal-option-head">
                    <h4>{grupi.name}</h4>
                    <span className={`tastio-modal-option-badge ${grupi.is_required ? 'required' : ''}`}>
                      {grupi.is_required ? 'E Detyrueshme' : `Opsionale (Maks. ${grupi.max_selection})`}
                    </span>
                  </div>

                  <div>
                    {grupi.choices?.map((opsioni) => {
                      const eshteZgjedhur = (zgjedhjetOpsioneve[grupi.id] || []).includes(opsioni.id);
                      return (
                        <div
                          key={opsioni.id}
                          onClick={() => handleNdryshoZgjedhjen(grupi.id, opsioni.id, grupi.max_selection)}
                          className={`tastio-modal-choice ${eshteZgjedhur ? 'selected' : ''}`}
                        >
                          <span style={{ fontSize: '14px', fontWeight: eshteZgjedhur ? 700 : 500 }}>
                            {opsioni.name}
                          </span>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: '#52525b' }}>
                            {parseFloat(opsioni.additional_price) > 0
                              ? `+${parseFloat(opsioni.additional_price).toFixed(2)} €`
                              : 'Përfshirë'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Udhëzime speciale */}
              <div className="tastio-modal-option-group">
                <label htmlFor="tastio-special-note" className="tastio-modal-note-label">
                  Udhëzime të veçanta (opsionale)
                </label>
                <textarea
                  id="tastio-special-note"
                  className="tastio-modal-note-input"
                  placeholder="P.sh. Pa qepë, salca anash..."
                  value={shenimSpecial}
                  onChange={(e) => setShenimSpecial(e.target.value)}
                  maxLength={250}
                />
              </div>

              {/* Zgjedhësi i sasisë dhe butoni Shto në shportë */}
              <div className="tastio-modal-footer">
                <div className="tastio-qty-stepper" aria-label="Sasia">
                  <button
                    type="button"
                    onClick={() => setSasia((q) => Math.max(1, q - 1))}
                    aria-label="Ul sasinë"
                  >
                    <Minus size={16} />
                  </button>
                  <span>{sasia}</span>
                  <button
                    type="button"
                    onClick={() => setSasia((q) => Math.min(20, q + 1))}
                    aria-label="Rrit sasinë"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleShtoNeShporte}
                  className="tastio-modal-submit-btn"
                >
                  <ShoppingBag size={17} />
                  <span>Shto në shportë • {llogaritCmiminTotal().toFixed(2)} €</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
