import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const footerRef = useRef(null);
  const [revealEnabled, setRevealEnabled] = useState(false);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluateReveal = () => {
      if (motionQuery.matches) {
        setRevealEnabled(false);
        return;
      }
      // Aktivizo sticky reveal vetëm kur footer-i përshtatet rehat brenda viewport-it
      const fitsViewport = el.offsetHeight > 0 && el.offsetHeight <= window.innerHeight * 0.85;
      setRevealEnabled(fitsViewport);
    };

    evaluateReveal();

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(evaluateReveal)
      : null;

    if (resizeObserver) {
      resizeObserver.observe(el);
    }

    window.addEventListener('resize', evaluateReveal, { passive: true });
    motionQuery.addEventListener?.('change', evaluateReveal);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', evaluateReveal);
      motionQuery.removeEventListener?.('change', evaluateReveal);
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className={`tastio-footer ${revealEnabled ? 'tastio-footer--reveal' : ''}`}
    >
      <div className="tastio-footer-container">
        <div className="tastio-footer-grid">
          {/* Kolona e Brendit Tastio */}
          <div className="tastio-footer-brand">
            <Link to="/" className="tastio-footer-logo" aria-label="Tastio">
              Tastio
            </Link>
            <p className="tastio-footer-tagline">
              Platforma moderne për porositjen e ushqimit cilësor direkt te dera jote. Zgjidh nga restorantet vendore dhe ndiq porosinë në kohë reale.
            </p>
          </div>

          {/* Kolona 1: Eksploro */}
          <div className="tastio-footer-col">
            <h4>Eksploro</h4>
            <ul>
              <li><Link to="/restorante">Restorantet</Link></li>
              <li><Link to="/karriera">Mundësitë e Punës</Link></li>
              <li><Link to="/porosite">Statusi i Porosisë</Link></li>
              <li><Link to="/njoftimet">Njoftimet</Link></li>
            </ul>
          </div>

          {/* Kolona 2: Partnerët */}
          <div className="tastio-footer-col">
            <h4>Partnerët</h4>
            <ul>
              <li><Link to="/partner-restoranti">Bëhu Restorant Partner</Link></li>
              <li><Link to="/behu-korrier">Bashkohu si Korrier</Link></li>
              <li><Link to="/tastio-per-biznese">Tastio për Biznese</Link></li>
            </ul>
          </div>

          {/* Kolona 3: Operacionet */}
          <div className="tastio-footer-col">
            <h4>Sistemet</h4>
            <ul>
              <li><Link to="/admin">Portali i Menaxherit</Link></li>
              <li><Link to="/kds">Ekrani i Kuzhinës (KDS)</Link></li>
              <li><Link to="/korrieri">Paneli i Korrierit</Link></li>
            </ul>
          </div>

          {/* Kolona 4: Llogaria */}
          <div className="tastio-footer-col">
            <h4>Llogaria</h4>
            <ul>
              <li><Link to="/kyqja">Kyçu në Tastio</Link></li>
              <li><Link to="/regjistrim">Krijo Llogari</Link></li>
              <li><Link to="/cilesimet">Cilësimet e Profilit</Link></li>
            </ul>
          </div>
        </div>

        <div className="tastio-footer-divider"></div>

        <div className="tastio-footer-bottom">
          <p>© 2026 Tastio Technologies. Të gjitha të drejtat e rezervuara. Praktika Profesionale — Projekti 02.</p>
          <div className="tastio-footer-meta">
            <span>Kosovë &amp; Shqipëri (EUR €)</span>
            <span>•</span>
            <span>Zhvilluesi: <strong>Blin Krasniqi</strong></span>
          </div>
        </div>
      </div>
    </footer>
  );
}
