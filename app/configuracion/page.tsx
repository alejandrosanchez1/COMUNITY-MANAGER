'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/components/AppContext';

interface BusinessConfig {
  profileUrl: string;
  businessName: string;
  description: string;
  niche: string;
  targetAudience: string;
  communicationTone: string;
  keywords: string[];
  brandColors: { primary: string; secondary: string };
  activeSocialNetworks: string[];
  competitors: string[];
  updatedAt: string;
}

const SOCIAL_NETWORKS = [
  { id: 'instagram', name: 'Instagram', icon: '📷' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'twitter', name: 'Twitter/X', icon: '🐦' },
  { id: 'facebook', name: 'Facebook', icon: '👥' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼' },
  { id: 'youtube', name: 'YouTube', icon: '▶️' },
];

export default function ConfiguracionPage() {
  const { t, locale, showToast } = useApp();
  const [config, setConfig] = useState<BusinessConfig>({
    profileUrl: '',
    businessName: '',
    description: '',
    niche: '',
    targetAudience: '',
    communicationTone: 'professional',
    keywords: [],
    brandColors: { primary: '#e4c69a', secondary: '#1a1a2e' },
    activeSocialNetworks: [],
    competitors: [],
    updatedAt: '',
  });
  const [keywordsStr, setKeywordsStr] = useState('');
  const [competitorsStr, setCompetitorsStr] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/business')
      .then(r => r.json())
      .then(data => {
        setConfig(data);
        setKeywordsStr((data.keywords || []).join(', '));
        setCompetitorsStr((data.competitors || []).join(', '));
        setLoading(false);
      })
      .catch(() => setLoading(false));

    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const status = urlParams.get('meta_status');
      if (status === 'success') {
        setTimeout(() => showToast(locale === 'es' ? '¡Meta conectado y token guardado!' : 'Meta connected and token secured!'), 500);
      } else if (status) {
        setTimeout(() => showToast(`Error Meta: ${status}`), 500);
      }
    }
  }, []);

  const handleMetaLogin = () => {
    const appId = process.env.NEXT_PUBLIC_META_APP_ID;
    const redirectUri = process.env.NEXT_PUBLIC_META_REDIRECT_URI;
    if (!appId || !redirectUri) {
      showToast(locale === 'es' ? 'Configura tu NEXT_PUBLIC_META_APP_ID en .env' : 'Configure NEXT_PUBLIC_META_APP_ID in .env');
      return;
    }
    const scope = "instagram_basic,instagram_manage_insights,pages_read_engagement,pages_show_list";
    window.location.href = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`;
  };

  const handleChange = (field: keyof BusinessConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const toggleNetwork = (network: string) => {
    setConfig(prev => {
      const nets = prev.activeSocialNetworks.includes(network)
        ? prev.activeSocialNetworks.filter(n => n !== network)
        : [...prev.activeSocialNetworks, network];
      return { ...prev, activeSocialNetworks: nets };
    });
  };

  const handleColorChange = (field: 'primary' | 'secondary', value: string) => {
    setConfig(prev => ({
      ...prev,
      brandColors: { ...prev.brandColors, [field]: value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      ...config,
      keywords: keywordsStr.split(',').map(k => k.trim()).filter(Boolean),
      competitors: competitorsStr.split(',').map(c => c.trim()).filter(Boolean),
    };

    try {
      await fetch('/api/business', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      showToast(t.settings.saved);
    } catch {
      showToast('Error saving');
    }
    setSaving(false);
  };

  const toneOptions = [
    { id: 'professional', label: t.settings.tones.professional },
    { id: 'casual', label: t.settings.tones.casual },
    { id: 'fun', label: t.settings.tones.fun },
    { id: 'educational', label: t.settings.tones.educational },
    { id: 'inspirational', label: t.settings.tones.inspirational },
    { id: 'bold', label: t.settings.tones.bold },
  ];

  if (loading) {
    return <div className="empty-state"><div className="empty-icon">⏳</div><p>{t.common.loading}</p></div>;
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{t.settings.title}</h2>
        <p>{locale === 'es' ? 'Esta información se usa automáticamente al generar contenido' : 'This information is automatically used when generating content'}</p>
      </div>

      <div className="settings-grid">
        {/* Basic Info */}
        <div className="settings-section">
          <h3>{locale === 'es' ? '📋 Información Básica' : '📋 Basic Information'}</h3>

          <div className="form-group">
            <label className="form-label">{t.settings.profileUrl}</label>
            <input className="form-input" value={config.profileUrl} onChange={e => handleChange('profileUrl', e.target.value)} placeholder="https://instagram.com/tu-perfil" />
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.businessName}</label>
            <input className="form-input" value={config.businessName} onChange={e => handleChange('businessName', e.target.value)} placeholder={locale === 'es' ? 'Nombre de tu negocio' : 'Your business name'} />
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.description}</label>
            <textarea className="form-textarea" value={config.description} onChange={e => handleChange('description', e.target.value)} placeholder={locale === 'es' ? 'Describe tu negocio en unas líneas...' : 'Describe your business in a few lines...'} />
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.niche}</label>
            <select className="form-select" value={config.niche} onChange={e => handleChange('niche', e.target.value)}>
              <option value="">{locale === 'es' ? 'Seleccionar...' : 'Select...'}</option>
              {t.settings.niches.map((n, i) => (
                <option key={i} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.targetAudience}</label>
            <textarea className="form-textarea" value={config.targetAudience} onChange={e => handleChange('targetAudience', e.target.value)} placeholder={locale === 'es' ? 'Ej: Emprendedores de 25-40 años interesados en marketing digital' : 'e.g. Entrepreneurs aged 25-40 interested in digital marketing'} style={{ minHeight: 70 }} />
          </div>
        </div>

        {/* Tone & Keywords */}
        <div className="settings-section">
          <h3>{locale === 'es' ? '🎯 Tono y Palabras Clave' : '🎯 Tone & Keywords'}</h3>

          <div className="form-group">
            <label className="form-label">{t.settings.communicationTone}</label>
            <div className="checkbox-group">
              {toneOptions.map(tone => (
                <label
                  key={tone.id}
                  className={`checkbox-item ${config.communicationTone === tone.id ? 'checked' : ''}`}
                  onClick={() => handleChange('communicationTone', tone.id)}
                >
                  <input type="checkbox" checked={config.communicationTone === tone.id} readOnly />
                  {tone.label}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.keywords}</label>
            <input className="form-input" value={keywordsStr} onChange={e => setKeywordsStr(e.target.value)} placeholder={locale === 'es' ? 'marketing, contenido, redes sociales' : 'marketing, content, social media'} />
            {keywordsStr && (
              <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {keywordsStr.split(',').map(k => k.trim()).filter(Boolean).map((kw, i) => (
                  <span key={i} className="badge" style={{ background: 'var(--gold-subtle)', color: 'var(--gold)' }}>{kw}</span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.competitors}</label>
            <input className="form-input" value={competitorsStr} onChange={e => setCompetitorsStr(e.target.value)} placeholder={locale === 'es' ? '@competidor1, @competidor2' : '@competitor1, @competitor2'} />
          </div>
        </div>

        {/* Brand Colors */}
        <div className="settings-section">
          <h3>{locale === 'es' ? '🎨 Identidad Visual' : '🎨 Visual Identity'}</h3>

          <div className="form-group">
            <label className="form-label">{t.settings.primaryColor}</label>
            <div className="color-picker-row">
              <input type="color" value={config.brandColors.primary} onChange={e => handleColorChange('primary', e.target.value)} />
              <div className="color-swatch" style={{ background: config.brandColors.primary }} />
              <input className="form-input" value={config.brandColors.primary} onChange={e => handleColorChange('primary', e.target.value)} style={{ maxWidth: 120 }} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t.settings.secondaryColor}</label>
            <div className="color-picker-row">
              <input type="color" value={config.brandColors.secondary} onChange={e => handleColorChange('secondary', e.target.value)} />
              <div className="color-swatch" style={{ background: config.brandColors.secondary }} />
              <input className="form-input" value={config.brandColors.secondary} onChange={e => handleColorChange('secondary', e.target.value)} style={{ maxWidth: 120 }} />
            </div>
          </div>

          {/* Preview */}
          <div style={{
            marginTop: 16, padding: 20, borderRadius: 'var(--radius-md)',
            background: config.brandColors.secondary, border: `2px solid ${config.brandColors.primary}`,
            textAlign: 'center',
          }}>
            <div style={{ color: config.brandColors.primary, fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>
              {config.businessName || (locale === 'es' ? 'Tu Marca' : 'Your Brand')}
            </div>
            <div style={{ color: config.brandColors.primary, opacity: 0.7, fontSize: '0.78rem', marginTop: 4 }}>
              {locale === 'es' ? 'Vista previa de colores' : 'Color preview'}
            </div>
          </div>
        </div>

        {/* Social Networks */}
        <div className="settings-section">
          <h3>{locale === 'es' ? '📱 Redes Sociales' : '📱 Social Networks'}</h3>

          <div className="form-group">
            <label className="form-label">{t.settings.activeSocialNetworks}</label>
            <div className="checkbox-group">
              {SOCIAL_NETWORKS.map(net => (
                <label
                  key={net.id}
                  className={`checkbox-item ${config.activeSocialNetworks.includes(net.id) ? 'checked' : ''}`}
                  onClick={() => toggleNetwork(net.id)}
                >
                  <input type="checkbox" checked={config.activeSocialNetworks.includes(net.id)} readOnly />
                  {net.icon} {net.name}
                </label>
              ))}
            </div>
          </div>

          {config.activeSocialNetworks.length > 0 && (
            <div style={{ marginTop: 12, padding: 12, background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {locale === 'es' ? '✓ Redes activas: ' : '✓ Active networks: '}
              {config.activeSocialNetworks.map(n => {
                const info = SOCIAL_NETWORKS.find(sn => sn.id === n);
                return info ? `${info.icon} ${info.name}` : n;
              }).join(', ')}
            </div>
          )}
        </div>

        {/* Integrations */}
        <div className="settings-section">
          <h3>{locale === 'es' ? '🔌 Integraciones' : '🔌 Integrations'}</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            {locale === 'es' 
              ? 'Conecta tus cuentas directamente con Meta para obtener tus métricas y mejores momentos para publicar al instante sin copiar tokens.'
              : 'Connect directly with Meta to get real-time metrics and best times to post without copying tokens.'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <button className="btn btn-primary" onClick={handleMetaLogin} style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#1877F2', borderColor: '#1877F2', color: '#fff' }}>
              <span>👥</span> {locale === 'es' ? 'Conectar con Meta' : 'Connect with Meta'}
            </button>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {locale === 'es' ? '*Requiere configurar las credenciales OAuth de Meta en Vercel.' : '*Requires configuring Meta OAuth credentials in Vercel.'}
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ marginTop: 28, marginBottom: 40, display: 'flex', justifyContent: 'center' }}>
        <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={saving} style={{ minWidth: 220 }}>
          {saving ? '⏳...' : `💾 ${t.settings.save}`}
        </button>
      </div>

      {/* Last Updated */}
      {config.updatedAt && (
        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 20 }}>
          {locale === 'es' ? 'Última actualización' : 'Last updated'}: {new Date(config.updatedAt).toLocaleString()}
        </div>
      )}
    </div>
  );
}
