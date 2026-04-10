'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/components/AppContext';

interface InspirationProfile {
  id: string;
  url: string;
  platform: string;
  username: string;
  notes: string;
  addedAt: string;
}

interface GeneratedIdea {
  type: string;
  title: string;
  preview: string;
  content: Record<string, unknown>;
}

const PLATFORM_OPTIONS = [
  { id: 'instagram', name: 'Instagram', icon: '📷' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'twitter', name: 'Twitter/X', icon: '🐦' },
  { id: 'youtube', name: 'YouTube', icon: '▶️' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼' },
  { id: 'facebook', name: 'Facebook', icon: '👥' },
];

const CONTENT_TYPE_ICONS: Record<string, string> = {
  carousel: '📸',
  post: '📝',
  story: '📱',
  reel: '🎬',
  thread: '🧵',
};

export default function InspiracionPage() {
  const { t, locale, showToast } = useApp();
  const [profiles, setProfiles] = useState<InspirationProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProfile, setNewProfile] = useState({ url: '', platform: 'instagram', username: '', notes: '' });
  const [generatedIdeas, setGeneratedIdeas] = useState<GeneratedIdea[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchProfiles = async () => {
    try {
      const res = await fetch('/api/inspirations');
      const data = await res.json();
      setProfiles(Array.isArray(data) ? data : []);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => { fetchProfiles(); }, []);

  const handleAddProfile = async () => {
    if (!newProfile.url || !newProfile.username) return;
    try {
      await fetch('/api/inspirations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProfile),
      });
      setNewProfile({ url: '', platform: 'instagram', username: '', notes: '' });
      setShowAddForm(false);
      fetchProfiles();
      showToast(locale === 'es' ? 'Perfil agregado' : 'Profile added');
    } catch {
      showToast('Error');
    }
  };

  const handleRemoveProfile = async (id: string) => {
    await fetch(`/api/inspirations?id=${id}`, { method: 'DELETE' });
    fetchProfiles();
    showToast(locale === 'es' ? 'Perfil eliminado' : 'Profile removed');
  };

  const handleAnalyze = async () => {
    if (profiles.length === 0) return;
    setAnalyzing(true);
    setGeneratedIdeas([]);

    try {
      const contentTypes = ['carousel', 'post', 'story', 'reel', 'thread'];
      const ideas: GeneratedIdea[] = [];

      for (const contentType of contentTypes) {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentType }),
        });
        const data = await res.json();
        const c = data.content;

        let preview = '';
        let title = '';

        switch (contentType) {
          case 'carousel':
            title = c.slides?.[0]?.title || 'Carousel';
            preview = c.slides?.map((s: { title: string }) => s.title).join(' → ') || '';
            break;
          case 'post':
            title = (c.body || '').slice(0, 60);
            preview = (c.body || '').slice(0, 150);
            break;
          case 'story':
            title = (c.idea || '').slice(0, 60);
            preview = c.idea || '';
            break;
          case 'reel':
            title = c.hook || 'Reel';
            preview = `${c.hook || ''}\n${(c.scriptBody || '').slice(0, 100)}`;
            break;
          case 'thread':
            title = (c.tweets?.[0]?.content || '').slice(0, 60);
            preview = c.tweets?.map((tw: { content: string }, i: number) => `${i + 1}. ${tw.content.slice(0, 60)}`).join('\n') || '';
            break;
        }

        ideas.push({ type: contentType, title, preview, content: c });
      }

      setGeneratedIdeas(ideas);
    } catch {
      showToast('Error analyzing');
    }
    setAnalyzing(false);
  };

  const handleSaveIdea = async (idea: GeneratedIdea) => {
    try {
      await fetch('/api/contents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: idea.type,
          title: idea.title,
          content: idea.content,
          status: 'draft',
          platform: 'instagram',
          tags: ['inspiration'],
        }),
      });
      showToast(locale === 'es' ? 'Guardado en biblioteca' : 'Saved to library');
    } catch {
      showToast('Error');
    }
  };

  const platformInfo = (id: string) => PLATFORM_OPTIONS.find(p => p.id === id);

  if (loading) {
    return <div className="empty-state"><div className="empty-icon">⏳</div><p>{t.common.loading}</p></div>;
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{t.inspiration.title}</h2>
        <p>{t.inspiration.subtitle}</p>
      </div>

      {/* Add Profile Button */}
      <div style={{ marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {profiles.length < 5 ? (
          <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
            + {t.inspiration.addProfile}
          </button>
        ) : (
          <span style={{ color: 'var(--warning)', fontSize: '0.85rem', fontWeight: 500 }}>
            ⚠️ {t.inspiration.maxReached}
          </span>
        )}

        {profiles.length > 0 && (
          <button className="btn btn-outline btn-lg" onClick={handleAnalyze} disabled={analyzing}>
            {analyzing ? `⏳ ${t.inspiration.analyzing}` : `🔍 ${t.inspiration.analyze}`}
          </button>
        )}
      </div>

      {/* Add Form Modal */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.inspiration.addProfile}</h3>
              <button className="modal-close" onClick={() => setShowAddForm(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">{t.inspiration.profileUrl}</label>
              <input className="form-input" value={newProfile.url} onChange={e => setNewProfile(prev => ({ ...prev, url: e.target.value }))} placeholder="https://instagram.com/username" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">{t.inspiration.platform}</label>
                <select className="form-select" value={newProfile.platform} onChange={e => setNewProfile(prev => ({ ...prev, platform: e.target.value }))}>
                  {PLATFORM_OPTIONS.map(p => (
                    <option key={p.id} value={p.id}>{p.icon} {p.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{t.inspiration.username}</label>
                <input className="form-input" value={newProfile.username} onChange={e => setNewProfile(prev => ({ ...prev, username: e.target.value }))} placeholder="@username" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">{t.inspiration.notes}</label>
              <textarea className="form-textarea" value={newProfile.notes} onChange={e => setNewProfile(prev => ({ ...prev, notes: e.target.value }))} placeholder={locale === 'es' ? 'Qué te inspira de este perfil...' : 'What inspires you about this profile...'} />
            </div>
            <button className="btn btn-primary" onClick={handleAddProfile}>{t.inspiration.addProfile}</button>
          </div>
        </div>
      )}

      {/* Profiles Grid */}
      {profiles.length > 0 ? (
        <div className="inspiration-grid stagger-children">
          {profiles.map(profile => {
            const pi = platformInfo(profile.platform);
            return (
              <div key={profile.id} className="inspiration-card">
                <div className="inspiration-card-header">
                  <div className="inspiration-avatar">{pi?.icon || '🌐'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {profile.username}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {pi?.name || profile.platform}
                    </div>
                  </div>
                  <button className="btn btn-sm btn-danger" onClick={() => handleRemoveProfile(profile.id)} title={t.inspiration.remove}>✕</button>
                </div>
                <a href={profile.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: 'var(--gold)', display: 'block', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {profile.url}
                </a>
                {profile.notes && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{profile.notes}</p>
                )}
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 8 }}>
                  {locale === 'es' ? 'Agregado' : 'Added'}: {new Date(profile.addedAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">💡</div>
          <p>{t.inspiration.noProfiles}</p>
        </div>
      )}

      {/* Generated Ideas */}
      {generatedIdeas.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <div className="card-header" style={{ marginBottom: 16 }}>
            <span className="card-title" style={{ fontSize: '1.2rem' }}>✨ {t.inspiration.generatedIdeas}</span>
          </div>
          <div className="content-grid stagger-children">
            {generatedIdeas.map((idea, i) => (
              <div key={i} className="content-item">
                <div className="content-item-header">
                  <span style={{ fontSize: '1.3rem' }}>{CONTENT_TYPE_ICONS[idea.type] || '📝'}</span>
                  <span className={`badge badge-${idea.type}`}>{idea.type}</span>
                </div>
                <div className="content-item-title" style={{ marginBottom: 8 }}>{idea.title}</div>
                <div className="content-item-body" style={{ whiteSpace: 'pre-line' }}>{idea.preview}</div>
                <div className="content-item-footer">
                  <div />
                  <button className="btn btn-sm btn-success" onClick={() => handleSaveIdea(idea)}>
                    📚 {t.inspiration.saveToLibrary}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
