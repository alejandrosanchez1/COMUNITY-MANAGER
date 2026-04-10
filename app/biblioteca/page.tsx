'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/components/AppContext';
import { scoreContent, CONTENT_TYPES } from '@/lib/utils';

interface ContentItem {
  id: string;
  type: string;
  title: string;
  content: Record<string, unknown>;
  status: string;
  scheduledDate: string;
  platform: string;
  createdAt: string;
  tags: string[];
}

const PLATFORMS = ['instagram', 'tiktok', 'twitter', 'facebook', 'linkedin', 'youtube'];

export default function BibliotecaPage() {
  const { t, locale, showToast } = useApp();
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [viewModal, setViewModal] = useState<ContentItem | null>(null);

  const fetchContents = async () => {
    try {
      const res = await fetch('/api/contents');
      const data = await res.json();
      setContents(Array.isArray(data) ? data : []);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => { fetchContents(); }, []);

  const filtered = useMemo(() => {
    return contents.filter(c => {
      if (filterType !== 'all' && c.type !== filterType) return false;
      if (filterStatus !== 'all' && c.status !== filterStatus) return false;
      if (filterPlatform !== 'all' && c.platform !== filterPlatform) return false;
      if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [contents, filterType, filterStatus, filterPlatform, search]);

  const handleDelete = async (id: string) => {
    if (!confirm(t.library.confirmDelete)) return;
    await fetch(`/api/contents?id=${id}`, { method: 'DELETE' });
    fetchContents();
    showToast(locale === 'es' ? 'Contenido eliminado' : 'Content deleted');
  };

  const handleDuplicate = async (item: ContentItem) => {
    await fetch('/api/contents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: item.type,
        title: `${item.title} (${locale === 'es' ? 'copia' : 'copy'})`,
        content: item.content,
        status: 'draft',
        platform: item.platform,
        tags: item.tags,
      }),
    });
    fetchContents();
    showToast(locale === 'es' ? 'Contenido duplicado' : 'Content duplicated');
  };

  const handleExport = (item: ContentItem) => {
    let text = `${item.title}\n${'='.repeat(40)}\n`;
    text += `Type: ${item.type}\nPlatform: ${item.platform}\nStatus: ${item.status}\n\n`;

    const c = item.content;
    if (item.type === 'carousel' && c.slides) {
      (c.slides as { title: string; content: string }[]).forEach((s, i) => {
        text += `--- Slide ${i + 1} ---\n${s.title}\n${s.content}\n\n`;
      });
    } else if (item.type === 'post') {
      text += `${c.body || ''}\n\nCaption: ${c.caption || ''}\n`;
    } else if (item.type === 'story') {
      text += `Idea: ${c.idea || ''}\nVisual: ${c.visualConcept || ''}\nCTA: ${c.callToAction || ''}\n`;
    } else if (item.type === 'reel') {
      text += `Hook: ${c.hook || ''}\n\nScript:\n${c.scriptBody || ''}\n\nHashtags: ${c.hashtags || ''}\nMusic: ${c.musicSuggestion || ''}\n`;
    } else if (item.type === 'thread' && c.tweets) {
      (c.tweets as { content: string }[]).forEach((tw, i) => {
        text += `Tweet ${i + 1}:\n${tw.content}\n\n`;
      });
    }

    navigator.clipboard.writeText(text).then(() => {
      showToast(t.library.copied);
    });
  };

  const getContentPreview = (item: ContentItem): string => {
    const c = item.content;
    if (item.type === 'post') return (c.body as string || '').slice(0, 120);
    if (item.type === 'story') return (c.idea as string || '').slice(0, 120);
    if (item.type === 'reel') return (c.hook as string || '') + ' — ' + ((c.scriptBody as string || '').slice(0, 80));
    if (item.type === 'carousel' && c.slides) {
      const s = c.slides as { title: string }[];
      return s.map(sl => sl.title).join(' → ');
    }
    if (item.type === 'thread' && c.tweets) {
      const tw = c.tweets as { content: string }[];
      return tw[0]?.content.slice(0, 120) || '';
    }
    return '';
  };

  const typeInfo = (type: string) => CONTENT_TYPES.find(ct => ct.id === type);

  if (loading) {
    return <div className="empty-state"><div className="empty-icon">⏳</div><p>{t.common.loading}</p></div>;
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{t.library.title}</h2>
        <p>{contents.length} {locale === 'es' ? 'contenidos guardados' : 'saved contents'}</p>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder={t.library.search} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="all">{t.library.filterType}: {t.library.all}</option>
          {CONTENT_TYPES.map(ct => (
            <option key={ct.id} value={ct.id}>{ct.icon} {ct.id.charAt(0).toUpperCase() + ct.id.slice(1)}</option>
          ))}
        </select>
        <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">{t.library.filterStatus}: {t.library.all}</option>
          <option value="draft">{t.library.draft}</option>
          <option value="scheduled">{t.library.scheduled}</option>
          <option value="published">{t.library.published}</option>
        </select>
        <select className="form-select" value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)}>
          <option value="all">{t.library.filterPlatform}: {t.library.all}</option>
          {PLATFORMS.map(p => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Content Grid */}
      {filtered.length > 0 ? (
        <div className="content-grid stagger-children">
          {filtered.map(item => {
            const ti = typeInfo(item.type);
            const score = scoreContent(item as unknown as Record<string, unknown>);
            return (
              <div key={item.id} className="content-item">
                <div className="content-item-header">
                  <span className="content-item-title">{item.title || (locale === 'es' ? 'Sin título' : 'Untitled')}</span>
                  <span className={`badge badge-${item.type}`}>{ti?.icon} {item.type}</span>
                </div>
                <div className="content-item-body">{getContentPreview(item)}</div>
                <div className="content-item-footer">
                  <div className="content-item-meta">
                    <span className={`badge badge-${item.status}`}>
                      {item.status === 'draft' ? t.library.draft : item.status === 'scheduled' ? t.library.scheduled : t.library.published}
                    </span>
                    {item.platform && <span className="badge" style={{ background: 'var(--gold-subtle)', color: 'var(--gold)' }}>{item.platform}</span>}
                    <div className="content-score">
                      <div className="score-bar">
                        <div className="score-fill" style={{
                          width: `${score}%`,
                          background: score > 70 ? 'var(--success)' : score > 40 ? 'var(--warning)' : 'var(--danger)',
                        }} />
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{score}</span>
                    </div>
                  </div>
                  <div className="content-item-actions">
                    <button className="btn btn-sm btn-secondary" onClick={() => setViewModal(item)} title={t.library.view}>👁️</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleDuplicate(item)} title={t.library.duplicate}>📋</button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleExport(item)} title={t.library.export}>📤</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item.id)} title={t.library.delete}>🗑️</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>{t.library.noResults}</p>
        </div>
      )}

      {/* View Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{viewModal.title || (locale === 'es' ? 'Sin título' : 'Untitled')}</h3>
              <button className="modal-close" onClick={() => setViewModal(null)}>✕</button>
            </div>
            <div style={{ marginBottom: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className={`badge badge-${viewModal.type}`}>{typeInfo(viewModal.type)?.icon} {viewModal.type}</span>
              <span className={`badge badge-${viewModal.status}`}>{viewModal.status}</span>
              {viewModal.platform && <span className="badge" style={{ background: 'var(--gold-subtle)', color: 'var(--gold)' }}>{viewModal.platform}</span>}
            </div>

            {/* Full content display */}
            <div style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              {viewModal.type === 'carousel' && Boolean(viewModal.content.slides) && (
                <div>
                  {(viewModal.content.slides as { title: string; content: string }[]).map((s, i) => (
                    <div key={i} style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', marginBottom: 8 }}>
                      <strong style={{ color: 'var(--gold)' }}>Slide {i + 1}: {s.title}</strong>
                      <p style={{ marginTop: 4 }}>{s.content}</p>
                    </div>
                  ))}
                </div>
              )}
              {viewModal.type === 'post' && (
                <>
                  <div style={{ marginBottom: 12, whiteSpace: 'pre-wrap' }}>{String(viewModal.content.body || '')}</div>
                  {Boolean(viewModal.content.caption) && <p><strong>Caption:</strong> {String(viewModal.content.caption)}</p>}
                </>
              )}
              {viewModal.type === 'story' && (
                <>
                  <p><strong>{t.creator.storyIdea}:</strong> {String(viewModal.content.idea || '')}</p>
                  <p style={{ marginTop: 8 }}><strong>{t.creator.visualConcept}:</strong> {String(viewModal.content.visualConcept || '')}</p>
                  <p style={{ marginTop: 8 }}><strong>CTA:</strong> {String(viewModal.content.callToAction || '')}</p>
                </>
              )}
              {viewModal.type === 'reel' && (
                <>
                  <p><strong>Hook:</strong> {String(viewModal.content.hook || '')}</p>
                  <div style={{ marginTop: 12, whiteSpace: 'pre-wrap', padding: 12, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                    {String(viewModal.content.scriptBody || '')}
                  </div>
                  {Boolean(viewModal.content.hashtags) && <p style={{ marginTop: 8 }}><strong>Hashtags:</strong> {String(viewModal.content.hashtags)}</p>}
                  {Boolean(viewModal.content.musicSuggestion) && <p style={{ marginTop: 4 }}><strong>🎵:</strong> {String(viewModal.content.musicSuggestion)}</p>}
                </>
              )}
              {viewModal.type === 'thread' && Boolean(viewModal.content.tweets) && (
                <div>
                  {(viewModal.content.tweets as { content: string }[]).map((tw, i) => (
                    <div key={i} style={{ padding: '12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', marginBottom: 8, borderLeft: '2px solid var(--gold-dark)' }}>
                      <span style={{ color: 'var(--gold)', fontSize: '0.72rem', fontWeight: 700 }}>Tweet {i + 1}</span>
                      <p style={{ marginTop: 4 }}>{tw.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {viewModal.tags && viewModal.tags.length > 0 && (
              <div style={{ marginTop: 16, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {viewModal.tags.map((tag, i) => (
                  <span key={i} className="badge" style={{ background: 'var(--gold-subtle)', color: 'var(--gold)' }}>#{tag}</span>
                ))}
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => { handleExport(viewModal); }}>
                📤 {t.library.export}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
