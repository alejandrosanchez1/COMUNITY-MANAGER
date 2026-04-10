'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { ENGAGEMENT_TIPS, CONTENT_TYPES, scoreContent } from '@/lib/utils';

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

interface CalendarEvent {
  id: string;
  contentId: string;
  contentTitle: string;
  contentType: string;
  date: string;
  time: string;
  platform: string;
  status: string;
}

const TYPE_COLORS: Record<string, string> = {
  carousel: '#E4405F',
  post: '#1877F2',
  story: '#FF6B35',
  reel: '#00f2ea',
  thread: '#1DA1F2',
};

export default function DashboardPage() {
  const { t, locale } = useApp();
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/contents').then(r => r.json()),
      fetch('/api/calendar').then(r => r.json()),
    ]).then(([c, cal]) => {
      setContents(Array.isArray(c) ? c : []);
      setCalendarEvents(Array.isArray(cal) ? cal : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const total = contents.length;
    const drafts = contents.filter(c => c.status === 'draft').length;
    const scheduled = contents.filter(c => c.status === 'scheduled').length;
    const published = contents.filter(c => c.status === 'published').length;
    return { total, drafts, scheduled, published };
  }, [contents]);

  const typeData = useMemo(() => {
    const map: Record<string, number> = {};
    contents.forEach(c => {
      map[c.type] = (map[c.type] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
      color: TYPE_COLORS[name] || '#e4c69a',
    }));
  }, [contents]);

  // Weekly calendar
  const weekDays = useMemo(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const days = [];
    const dayNames = t.calendar.dayNames;
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const events = calendarEvents.filter(e => e.date === dateStr);
      days.push({
        name: dayNames[i],
        number: d.getDate(),
        isToday: d.toDateString() === today.toDateString(),
        events,
        date: dateStr,
      });
    }
    return days;
  }, [calendarEvents, t]);

  const recentContents = useMemo(() => {
    return [...contents]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [contents]);

  const tips = ENGAGEMENT_TIPS[locale] || ENGAGEMENT_TIPS.es;

  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-icon">⏳</div>
        <p>{t.common.loading}</p>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{t.dashboard.title}</h2>
      </div>

      {/* Metric Cards */}
      <div className="metric-cards stagger-children">
        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'rgba(228,198,154,0.12)', color: 'var(--gold)' }}>📦</div>
          <div className="metric-info">
            <div className="metric-value">{stats.total}</div>
            <div className="metric-label">{t.dashboard.totalContents}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'rgba(251,191,36,0.12)', color: 'var(--warning)' }}>📅</div>
          <div className="metric-info">
            <div className="metric-value">{stats.scheduled}</div>
            <div className="metric-label">{t.dashboard.scheduled}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'rgba(52,211,153,0.12)', color: 'var(--success)' }}>✅</div>
          <div className="metric-info">
            <div className="metric-value">{stats.published}</div>
            <div className="metric-label">{t.dashboard.published}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'rgba(160,160,184,0.12)', color: 'var(--text-secondary)' }}>📝</div>
          <div className="metric-info">
            <div className="metric-value">{stats.drafts}</div>
            <div className="metric-label">{t.dashboard.drafts}</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid-dashboard">
        {/* Left Column */}
        <div>
          {/* Content by Type Chart */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <span className="card-title">{t.dashboard.contentByType}</span>
            </div>
            {typeData.length > 0 ? (
              <div className="chart-wrapper" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <ResponsiveContainer width="50%" height={220}>
                  <PieChart>
                    <Pie
                      data={typeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#1a1a2e',
                        border: '1px solid rgba(228,198,154,0.2)',
                        borderRadius: '8px',
                        color: '#f0f0f5',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {typeData.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.82rem' }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, display: 'inline-block', flexShrink: 0 }} />
                      <span style={{ color: 'var(--text-secondary)', flex: 1 }}>{item.name}</span>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="empty-icon">📊</div>
                <p>{t.dashboard.noContent}</p>
              </div>
            )}
          </div>

          {/* Weekly Calendar */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <span className="card-title">{t.dashboard.weeklyCalendar}</span>
              <Link href="/calendario" className="btn btn-sm btn-outline">{t.calendar.title}</Link>
            </div>
            <div className="week-calendar">
              {weekDays.map((day, i) => (
                <div key={i} className={`week-day ${day.isToday ? 'today' : ''}`}>
                  <div className="week-day-name">{day.name}</div>
                  <div className="week-day-number">{day.number}</div>
                  {day.events.length > 0 && <div className="week-day-dot" />}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Content */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">{t.dashboard.recentContent}</span>
              <Link href="/biblioteca" className="btn btn-sm btn-outline">{t.dashboard.viewLibrary}</Link>
            </div>
            {recentContents.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentContents.map(item => {
                  const typeInfo = CONTENT_TYPES.find(ct => ct.id === item.type);
                  const score = scoreContent(item as unknown as Record<string, unknown>);
                  return (
                    <div key={item.id} style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                      background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)', fontSize: '0.85rem',
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>{typeInfo?.icon || '📝'}</span>
                      <span style={{ flex: 1, color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title || locale === 'es' ? 'Sin título' : 'Untitled'}
                      </span>
                      <span className={`badge badge-${item.type}`}>{item.type}</span>
                      <span className={`badge badge-${item.status}`}>{item.status}</span>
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
                  );
                })}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <div className="empty-icon">📭</div>
                <p>{t.dashboard.noContent}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Quick Actions */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <span className="card-title">{t.dashboard.quickActions}</span>
            </div>
            <div className="quick-actions">
              <Link href="/crear" className="quick-action">
                <span className="action-icon">✨</span>
                <span className="action-label">{t.dashboard.createContent}</span>
              </Link>
              <Link href="/biblioteca" className="quick-action">
                <span className="action-icon">📚</span>
                <span className="action-label">{t.dashboard.viewLibrary}</span>
              </Link>
              <Link href="/configuracion" className="quick-action">
                <span className="action-icon">⚙️</span>
                <span className="action-label">{t.dashboard.configureBusiness}</span>
              </Link>
              <Link href="/inspiracion" className="quick-action">
                <span className="action-icon">💡</span>
                <span className="action-label">{t.nav.inspiration}</span>
              </Link>
            </div>
          </div>

          {/* Engagement Tips */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">{t.dashboard.engagementTips}</span>
            </div>
            <div className="tips-panel">
              {tips.slice(0, 5).map((tip, i) => (
                <div key={i} className="tip-item">{tip}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
