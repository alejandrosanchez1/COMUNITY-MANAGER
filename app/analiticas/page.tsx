'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/components/AppContext';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface MetricEntry {
  id: string;
  platform: string;
  date: string;
  followers: number;
  following: number;
  posts: number;
  reach: number;
  impressions: number;
  engagement: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  profileViews: number;
  linkClicks: number;
  bestTimeToPost?: string;
}

const PLATFORMS = [
  { id: 'instagram', name: 'Instagram', color: '#E4405F', icon: '📷' },
  { id: 'tiktok', name: 'TikTok', color: '#00f2ea', icon: '🎵' },
  { id: 'twitter', name: 'Twitter/X', color: '#1DA1F2', icon: '🐦' },
  { id: 'facebook', name: 'Facebook', color: '#1877F2', icon: '👥' },
  { id: 'linkedin', name: 'LinkedIn', color: '#0A66C2', icon: '💼' },
  { id: 'youtube', name: 'YouTube', color: '#FF0000', icon: '▶️' },
];

const METRIC_FIELDS = [
  { key: 'followers', label: { es: 'Seguidores', en: 'Followers' }, icon: '👥' },
  { key: 'following', label: { es: 'Siguiendo', en: 'Following' }, icon: '➡️' },
  { key: 'posts', label: { es: 'Publicaciones', en: 'Posts' }, icon: '📝' },
  { key: 'reach', label: { es: 'Alcance', en: 'Reach' }, icon: '📡' },
  { key: 'impressions', label: { es: 'Impresiones', en: 'Impressions' }, icon: '👁️' },
  { key: 'engagement', label: { es: 'Engagement %', en: 'Engagement %' }, icon: '💬' },
  { key: 'likes', label: { es: 'Likes', en: 'Likes' }, icon: '❤️' },
  { key: 'comments', label: { es: 'Comentarios', en: 'Comments' }, icon: '💭' },
  { key: 'shares', label: { es: 'Compartidos', en: 'Shares' }, icon: '🔄' },
  { key: 'saves', label: { es: 'Guardados', en: 'Saves' }, icon: '🔖' },
  { key: 'profileViews', label: { es: 'Visitas al perfil', en: 'Profile Views' }, icon: '👤' },
  { key: 'linkClicks', label: { es: 'Clicks en enlace', en: 'Link Clicks' }, icon: '🔗' },
];

const CHART_TOOLTIP_STYLE = {
  contentStyle: {
    background: '#1a1a2e',
    border: '1px solid rgba(228,198,154,0.2)',
    borderRadius: '8px',
    color: '#f0f0f5',
    fontSize: '0.82rem',
  },
};

export default function AnaliticasPage() {
  const { locale, showToast } = useApp();
  const [metrics, setMetrics] = useState<MetricEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlatform, setSelectedPlatform] = useState('instagram');
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeChart, setActiveChart] = useState('followers');
  const [syncing, setSyncing] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({
    platform: 'instagram',
    date: new Date().toISOString().split('T')[0],
    followers: '', following: '', posts: '',
    reach: '', impressions: '', engagement: '',
    likes: '', comments: '', shares: '',
    saves: '', profileViews: '', linkClicks: '',
  });

  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/metrics');
      const data = await res.json();
      setMetrics(Array.isArray(data) ? data : []);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => { fetchMetrics(); }, []);

  const filteredMetrics = useMemo(() => {
    return metrics
      .filter(m => m.platform === selectedPlatform)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [metrics, selectedPlatform]);

  const latestMetrics = useMemo(() => {
    if (filteredMetrics.length === 0) return null;
    return filteredMetrics[filteredMetrics.length - 1];
  }, [filteredMetrics]);

  const previousMetrics = useMemo(() => {
    if (filteredMetrics.length < 2) return null;
    return filteredMetrics[filteredMetrics.length - 2];
  }, [filteredMetrics]);

  const getGrowth = (current: number, previous: number): { value: number; isPositive: boolean } => {
    if (previous === 0) return { value: 0, isPositive: true };
    const growth = ((current - previous) / previous) * 100;
    return { value: Math.abs(growth), isPositive: growth >= 0 };
  };

  const chartData = useMemo(() => {
    return filteredMetrics.map(m => ({
      ...m,
      dateLabel: new Date(m.date + 'T12:00:00').toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric' }),
    }));
  }, [filteredMetrics, locale]);

  const handleSubmit = async () => {
    try {
      await fetch('/api/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      showToast(locale === 'es' ? 'Métricas guardadas' : 'Metrics saved');
      setShowAddModal(false);
      setForm(prev => ({
        ...prev,
        followers: '', following: '', posts: '',
        reach: '', impressions: '', engagement: '',
        likes: '', comments: '', shares: '',
        saves: '', profileViews: '', linkClicks: '',
      }));
      fetchMetrics();
    } catch {
      showToast('Error');
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/metrics?id=${id}`, { method: 'DELETE' });
    fetchMetrics();
    showToast(locale === 'es' ? 'Registro eliminado' : 'Entry deleted');
  };

  const handleSync = async () => {
    if (selectedPlatform !== 'instagram' && selectedPlatform !== 'facebook') {
      showToast(locale === 'es' ? 'Solo Instagram/Facebook soportados' : 'Only Instagram/Facebook supported');
      return;
    }
    setSyncing(true);
    try {
      const res = await fetch(`/api/meta-insights?platform=${selectedPlatform}`);
      const data = await res.json();
      if (res.ok) {
        const payload = {
          platform: selectedPlatform,
          date: new Date().toISOString().split('T')[0],
          followers: data.followers || 0,
          following: data.following || 0,
          posts: data.posts || 0,
          reach: data.reach || 0,
          impressions: data.impressions || 0,
          engagement: data.engagement || 0,
          likes: data.likes || 0,
          comments: data.comments || 0,
          shares: data.shares || 0,
          saves: data.saves || 0,
          profileViews: data.profileViews || 0,
          linkClicks: data.linkClicks || 0,
          bestTimeToPost: data.bestTimeToPost || null,
        };
        await fetch('/api/metrics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        showToast(locale === 'es' ? 'Métricas de Meta sincronizadas' : 'Meta metrics synced');
        fetchMetrics();
      } else {
        showToast(data.error || 'Error fetching data');
      }
    } catch {
      showToast('API Connection Error');
    }
    setSyncing(false);
  };

  const platformInfo = PLATFORMS.find(p => p.id === selectedPlatform);
  const platformColor = platformInfo?.color || '#e4c69a';

  if (loading) {
    return <div className="empty-state"><div className="empty-icon">⏳</div><p>{locale === 'es' ? 'Cargando...' : 'Loading...'}</p></div>;
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{locale === 'es' ? 'Analíticas' : 'Analytics'}</h2>
        <p>{locale === 'es' ? 'Registra y visualiza el crecimiento de tus redes sociales' : 'Track and visualize your social media growth'}</p>
      </div>

      {/* Actions bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + {locale === 'es' ? 'Registrar Métricas' : 'Log Metrics'}
        </button>
        {(selectedPlatform === 'instagram' || selectedPlatform === 'facebook') && (
          <button className="btn btn-secondary" onClick={handleSync} disabled={syncing} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {syncing ? '⏳' : '🔄'} {locale === 'es' ? 'Sincronizar Meta' : 'Sync Meta'}
          </button>
        )}
        <div style={{ flex: 1 }} />
        <div className="tabs" style={{ marginBottom: 0 }}>
          {PLATFORMS.map(p => (
            <button
              key={p.id}
              className={`tab ${selectedPlatform === p.id ? 'active' : ''}`}
              onClick={() => setSelectedPlatform(p.id)}
            >
              {p.icon} {p.name}
            </button>
          ))}
        </div>
      </div>

      {latestMetrics?.bestTimeToPost && (
        <div style={{ padding: '16px 20px', background: 'linear-gradient(90deg, rgba(228, 198, 154, 0.1), rgba(228, 198, 154, 0.05))', borderLeft: '4px solid var(--gold)', borderRadius: 'var(--radius-md)', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: '1.5rem' }}>🕒</div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              {locale === 'es' ? 'Mejor momento para publicar' : 'Best time to post'}
            </div>
            <div style={{ fontSize: '1.2rem', color: 'var(--gold)', fontWeight: 700 }}>
              {latestMetrics.bestTimeToPost}
            </div>
          </div>
        </div>
      )}

      {/* Metric Overview Cards */}
      {latestMetrics ? (
        <>
          <div className="metric-cards stagger-children">
            {[
              { key: 'followers', icon: '👥', label: locale === 'es' ? 'Seguidores' : 'Followers' },
              { key: 'reach', icon: '📡', label: locale === 'es' ? 'Alcance' : 'Reach' },
              { key: 'engagement', icon: '💬', label: 'Engagement %' },
              { key: 'impressions', icon: '👁️', label: locale === 'es' ? 'Impresiones' : 'Impressions' },
            ].map(metric => {
              const current = latestMetrics[metric.key as keyof MetricEntry] as number;
              const previous = previousMetrics ? previousMetrics[metric.key as keyof MetricEntry] as number : 0;
              const growth = getGrowth(current, previous);
              return (
                <div key={metric.key} className="metric-card">
                  <div className="metric-icon" style={{ background: `${platformColor}22`, color: platformColor }}>
                    {metric.icon}
                  </div>
                  <div className="metric-info">
                    <div className="metric-value">
                      {metric.key === 'engagement' ? `${current}%` : current.toLocaleString()}
                    </div>
                    <div className="metric-label">{metric.label}</div>
                  </div>
                  {previousMetrics && (
                    <div style={{
                      fontSize: '0.78rem', fontWeight: 600,
                      color: growth.isPositive ? 'var(--success)' : 'var(--danger)',
                    }}>
                      {growth.isPositive ? '▲' : '▼'} {growth.value.toFixed(1)}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Secondary metrics row */}
          <div className="metric-cards" style={{ marginBottom: 24 }}>
            {[
              { key: 'likes', icon: '❤️', label: 'Likes' },
              { key: 'comments', icon: '💭', label: locale === 'es' ? 'Comentarios' : 'Comments' },
              { key: 'shares', icon: '🔄', label: locale === 'es' ? 'Compartidos' : 'Shares' },
              { key: 'saves', icon: '🔖', label: locale === 'es' ? 'Guardados' : 'Saves' },
              { key: 'profileViews', icon: '👤', label: locale === 'es' ? 'Visitas perfil' : 'Profile Views' },
              { key: 'linkClicks', icon: '🔗', label: locale === 'es' ? 'Clicks enlace' : 'Link Clicks' },
            ].map(metric => {
              const current = latestMetrics[metric.key as keyof MetricEntry] as number;
              return (
                <div key={metric.key} className="metric-card" style={{ padding: '14px 18px' }}>
                  <span style={{ fontSize: '1.1rem' }}>{metric.icon}</span>
                  <div className="metric-info">
                    <div className="metric-value" style={{ fontSize: '1.2rem' }}>{current.toLocaleString()}</div>
                    <div className="metric-label">{metric.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chart selector */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header" style={{ flexWrap: 'wrap', gap: 8 }}>
              <span className="card-title">{locale === 'es' ? 'Evolución' : 'Growth'}</span>
              <div className="tabs" style={{ marginBottom: 0 }}>
                {['followers', 'reach', 'impressions', 'engagement', 'likes'].map(key => (
                  <button
                    key={key}
                    className={`tab ${activeChart === key ? 'active' : ''}`}
                    onClick={() => setActiveChart(key)}
                    style={{ fontSize: '0.72rem', padding: '5px 10px' }}
                  >
                    {METRIC_FIELDS.find(f => f.key === key)?.label[locale] || key}
                  </button>
                ))}
              </div>
            </div>

            {chartData.length >= 2 ? (
              <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={platformColor} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={platformColor} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(228,198,154,0.08)" />
                    <XAxis dataKey="dateLabel" tick={{ fill: '#a0a0b8', fontSize: 11 }} axisLine={{ stroke: 'rgba(228,198,154,0.1)' }} />
                    <YAxis tick={{ fill: '#a0a0b8', fontSize: 11 }} axisLine={{ stroke: 'rgba(228,198,154,0.1)' }} />
                    <Tooltip {...CHART_TOOLTIP_STYLE} />
                    <Area
                      type="monotone"
                      dataKey={activeChart}
                      stroke={platformColor}
                      strokeWidth={2}
                      fill="url(#colorMetric)"
                      dot={{ fill: platformColor, strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '40px 0' }}>
                <div className="empty-icon">📈</div>
                <p>{locale === 'es'
                  ? 'Necesitas al menos 2 registros para ver la gráfica de evolución'
                  : 'You need at least 2 entries to see the growth chart'}</p>
              </div>
            )}
          </div>

          {/* Engagement breakdown bar chart */}
          {chartData.length >= 2 && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-header">
                <span className="card-title">{locale === 'es' ? 'Interacciones por Fecha' : 'Interactions by Date'}</span>
              </div>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(228,198,154,0.08)" />
                    <XAxis dataKey="dateLabel" tick={{ fill: '#a0a0b8', fontSize: 11 }} axisLine={{ stroke: 'rgba(228,198,154,0.1)' }} />
                    <YAxis tick={{ fill: '#a0a0b8', fontSize: 11 }} axisLine={{ stroke: 'rgba(228,198,154,0.1)' }} />
                    <Tooltip {...CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '0.75rem', color: '#a0a0b8' }} />
                    <Bar dataKey="likes" name="Likes" fill="#E4405F" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="comments" name={locale === 'es' ? 'Comentarios' : 'Comments'} fill="#e4c69a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="shares" name={locale === 'es' ? 'Compartidos' : 'Shares'} fill="#00f2ea" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="saves" name={locale === 'es' ? 'Guardados' : 'Saves'} fill="#1DA1F2" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state" style={{ marginBottom: 24 }}>
          <div className="empty-icon">📊</div>
          <p>{locale === 'es'
            ? 'No hay métricas registradas. Registra tus primeras métricas de ' + (platformInfo?.name || '')
            : 'No metrics logged yet. Log your first metrics for ' + (platformInfo?.name || '')}</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowAddModal(true)}>
            + {locale === 'es' ? 'Registrar Métricas' : 'Log Metrics'}
          </button>
        </div>
      )}

      {/* History table */}
      {filteredMetrics.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">{locale === 'es' ? 'Historial de Registros' : 'Entry History'}</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '10px 8px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase' }}>
                    {locale === 'es' ? 'Fecha' : 'Date'}
                  </th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem' }}>👥</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem' }}>📡</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem' }}>👁️</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem' }}>❤️</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem' }}>💬</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.7rem' }}>%</th>
                  <th style={{ padding: '10px 4px' }}></th>
                </tr>
              </thead>
              <tbody>
                {[...filteredMetrics].reverse().map(entry => (
                  <tr key={entry.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '10px 8px', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {new Date(entry.date + 'T12:00:00').toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-secondary)' }}>{entry.followers.toLocaleString()}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-secondary)' }}>{entry.reach.toLocaleString()}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-secondary)' }}>{entry.impressions.toLocaleString()}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-secondary)' }}>{entry.likes.toLocaleString()}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--text-secondary)' }}>{entry.comments.toLocaleString()}</td>
                    <td style={{ padding: '10px 8px', textAlign: 'right', color: 'var(--gold)', fontWeight: 600 }}>{entry.engagement}%</td>
                    <td style={{ padding: '10px 4px' }}>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(entry.id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Metrics Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 650, maxHeight: '85vh' }}>
            <div className="modal-header">
              <h3>{locale === 'es' ? '📊 Registrar Métricas' : '📊 Log Metrics'}</h3>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              {locale === 'es'
                ? 'Ingresa los datos desde Meta Business Suite, TikTok Analytics, etc.'
                : 'Enter data from Meta Business Suite, TikTok Analytics, etc.'}
            </p>

            <div className="grid-2" style={{ marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">{locale === 'es' ? 'Plataforma' : 'Platform'}</label>
                <select className="form-select" value={form.platform} onChange={e => setForm(prev => ({ ...prev, platform: e.target.value }))}>
                  {PLATFORMS.map(p => (
                    <option key={p.id} value={p.id}>{p.icon} {p.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{locale === 'es' ? 'Fecha' : 'Date'}</label>
                <input className="form-input" type="date" value={form.date} onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {METRIC_FIELDS.map(field => (
                <div key={field.key} className="form-group" style={{ marginBottom: 8 }}>
                  <label className="form-label" style={{ fontSize: '0.68rem' }}>
                    {field.icon} {field.label[locale]}
                  </label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    step={field.key === 'engagement' ? '0.01' : '1'}
                    value={form[field.key]}
                    onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder="0"
                    style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                  />
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" onClick={handleSubmit}>
                💾 {locale === 'es' ? 'Guardar Métricas' : 'Save Metrics'}
              </button>
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                {locale === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
