'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/components/AppContext';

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

interface ContentItem {
  id: string;
  type: string;
  title: string;
  status: string;
  platform: string;
}

const TYPE_COLORS: Record<string, string> = {
  carousel: '#E4405F',
  post: '#1877F2',
  story: '#FF6B35',
  reel: '#00f2ea',
  thread: '#1DA1F2',
};

const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#E4405F',
  tiktok: '#00f2ea',
  twitter: '#1DA1F2',
  facebook: '#1877F2',
  linkedin: '#0A66C2',
  youtube: '#FF0000',
};

export default function CalendarioPage() {
  const { t, locale, showToast } = useApp();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ contentId: '', time: '10:00', date: '' });

  const fetchData = async () => {
    const [evts, cts] = await Promise.all([
      fetch('/api/calendar').then(r => r.json()),
      fetch('/api/contents').then(r => r.json()),
    ]);
    setEvents(Array.isArray(evts) ? evts : []);
    setContents(Array.isArray(cts) ? cts : []);
  };

  useEffect(() => { fetchData(); }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPad = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days: { date: string; number: number; isCurrentMonth: boolean; isToday: boolean; events: CalendarEvent[] }[] = [];

    // Previous month padding
    for (let i = startPad - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        number: d.getDate(),
        isCurrentMonth: false,
        isToday: false,
        events: events.filter(e => e.date === dateStr),
      });
    }

    // Current month
    const today = new Date();
    for (let i = 1; i <= totalDays; i++) {
      const d = new Date(year, month, i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        number: i,
        isCurrentMonth: true,
        isToday: d.toDateString() === today.toDateString(),
        events: events.filter(e => e.date === dateStr),
      });
    }

    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        number: i,
        isCurrentMonth: false,
        isToday: false,
        events: events.filter(e => e.date === dateStr),
      });
    }

    return days;
  }, [year, month, events]);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  const handleDayClick = (dateStr: string) => {
    setSelectedDay(dateStr);
  };

  const openSchedule = (dateStr: string) => {
    setScheduleForm({ contentId: '', time: '10:00', date: dateStr });
    setShowScheduleModal(true);
  };

  const handleSchedule = async () => {
    if (!scheduleForm.contentId) return;
    const content = contents.find(c => c.id === scheduleForm.contentId);
    if (!content) return;

    await fetch('/api/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contentId: content.id,
        contentTitle: content.title,
        contentType: content.type,
        date: scheduleForm.date,
        time: scheduleForm.time,
        platform: content.platform,
        status: 'scheduled',
      }),
    });

    setShowScheduleModal(false);
    fetchData();
    showToast(locale === 'es' ? 'Programado exitosamente' : 'Scheduled successfully');
  };

  const handleRemoveEvent = async (id: string) => {
    await fetch(`/api/calendar?id=${id}`, { method: 'DELETE' });
    fetchData();
    showToast(locale === 'es' ? 'Evento eliminado' : 'Event removed');
  };

  const selectedDayEvents = selectedDay ? events.filter(e => e.date === selectedDay) : [];

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{t.calendar.title}</h2>
      </div>

      <div className="grid-dashboard">
        <div className="calendar-wrapper">
          <div className="calendar-header">
            <div className="calendar-nav">
              <button onClick={prevMonth}>◀</button>
              <span className="calendar-month">
                {t.calendar.monthNames[month]} {year}
              </span>
              <button onClick={nextMonth}>▶</button>
            </div>
            <button className="btn btn-sm btn-outline" onClick={goToday}>{t.calendar.today}</button>
          </div>

          <div className="calendar-grid">
            {t.calendar.dayNames.map((day, i) => (
              <div key={i} className="calendar-day-header">{day}</div>
            ))}
            {calendarDays.map((day, i) => (
              <div
                key={i}
                className={`calendar-day ${day.isToday ? 'today' : ''} ${!day.isCurrentMonth ? 'other-month' : ''}`}
                onClick={() => handleDayClick(day.date)}
                style={{ cursor: 'pointer' }}
              >
                <div className="calendar-day-number">{day.number}</div>
                {day.events.slice(0, 2).map((evt, ei) => (
                  <div
                    key={ei}
                    className="calendar-event"
                    style={{
                      background: `${PLATFORM_COLORS[evt.platform] || TYPE_COLORS[evt.contentType] || 'var(--gold)'}22`,
                      color: PLATFORM_COLORS[evt.platform] || TYPE_COLORS[evt.contentType] || 'var(--gold)',
                    }}
                  >
                    {evt.contentTitle || evt.contentType}
                  </div>
                ))}
                {day.events.length > 2 && (
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center' }}>+{day.events.length - 2}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right panel: Selected day detail */}
        <div>
          {selectedDay ? (
            <div className="card">
              <div className="card-header">
                <span className="card-title">
                  {new Date(selectedDay + 'T12:00:00').toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
                </span>
              </div>
              {selectedDayEvents.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selectedDayEvents.map(evt => (
                    <div key={evt.id} style={{
                      padding: '12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 12,
                    }}>
                      <div style={{
                        width: 4, height: 36, borderRadius: 2,
                        background: PLATFORM_COLORS[evt.platform] || 'var(--gold)',
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{evt.contentTitle || evt.contentType}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {evt.time} · {evt.platform} · {evt.contentType}
                        </div>
                      </div>
                      <button className="btn btn-sm btn-danger" onClick={() => handleRemoveEvent(evt.id)} title={t.calendar.remove}>✕</button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t.calendar.noEvents}</p>
              )}
              <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={() => openSchedule(selectedDay)}>
                + {t.calendar.scheduleHere}
              </button>
            </div>
          ) : (
            <div className="card">
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <div className="empty-icon">📅</div>
                <p>{locale === 'es' ? 'Selecciona un día' : 'Select a day'}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.calendar.scheduleHere}</h3>
              <button className="modal-close" onClick={() => setShowScheduleModal(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">{locale === 'es' ? 'Contenido' : 'Content'}</label>
              <select className="form-select" value={scheduleForm.contentId} onChange={e => setScheduleForm(prev => ({ ...prev, contentId: e.target.value }))}>
                <option value="">{locale === 'es' ? 'Seleccionar contenido...' : 'Select content...'}</option>
                {contents.map(c => (
                  <option key={c.id} value={c.id}>{c.title || c.type} ({c.platform})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">{locale === 'es' ? 'Hora' : 'Time'}</label>
              <input className="form-input" type="time" value={scheduleForm.time} onChange={e => setScheduleForm(prev => ({ ...prev, time: e.target.value }))} />
            </div>
            <button className="btn btn-primary" onClick={handleSchedule}>{t.creator.schedule}</button>
          </div>
        </div>
      )}
    </div>
  );
}
