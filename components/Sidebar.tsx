'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from './AppContext';

export default function Sidebar() {
  const { t, locale, setLocale } = useApp();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { href: '/', label: t.nav.dashboard, icon: '📊' },
    { href: '/crear', label: t.nav.create, icon: '✨' },
    { href: '/biblioteca', label: t.nav.library, icon: '📚' },
    { href: '/calendario', label: t.nav.calendar, icon: '📅' },
    { href: '/analiticas', label: locale === 'es' ? 'Analíticas' : 'Analytics', icon: '📈' },
    { href: '/inspiracion', label: t.nav.inspiration, icon: '💡' },
    { href: '/configuracion', label: t.nav.settings, icon: '⚙️' },
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      <button className="mobile-toggle" onClick={toggleSidebar} aria-label="Toggle menu">
        {isOpen ? '✕' : '☰'}
      </button>

      <div className={`sidebar-overlay ${isOpen ? 'visible' : ''}`} onClick={closeSidebar} />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">SP</div>
          <div className="sidebar-brand">
            <h1>{t.nav.appName}</h1>
            <span>{t.nav.appTagline}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">
            {locale === 'es' ? 'Menú Principal' : 'Main Menu'}
          </div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${pathname === item.href ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="lang-toggle">
            <button
              className={`lang-btn ${locale === 'es' ? 'active' : ''}`}
              onClick={() => setLocale('es')}
            >
              {t.common.spanish}
            </button>
            <button
              className={`lang-btn ${locale === 'en' ? 'active' : ''}`}
              onClick={() => setLocale('en')}
            >
              {t.common.english}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
