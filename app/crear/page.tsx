'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/components/AppContext';

interface SlideData {
  title: string;
  content: string;
}

interface TweetData {
  content: string;
}

interface ContentFormData {
  title: string;
  platform: string;
  tags: string;
  scheduledDate: string;
  // Post
  body: string;
  imageUrl: string;
  caption: string;
  // Story
  idea: string;
  visualConcept: string;
  callToAction: string;
  // Reel
  hook: string;
  scriptBody: string;
  hashtags: string;
  musicSuggestion: string;
}

const CONTENT_TYPES = [
  { id: 'carousel', icon: '📸' },
  { id: 'post', icon: '📝' },
  { id: 'story', icon: '📱' },
  { id: 'reel', icon: '🎬' },
  { id: 'thread', icon: '🧵' },
];

const PLATFORMS = [
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'twitter', name: 'Twitter/X' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'youtube', name: 'YouTube' },
];

export default function CrearPage() {
  const { t, showToast } = useApp();
  const [selectedType, setSelectedType] = useState('carousel');
  const [slides, setSlides] = useState<SlideData[]>([{ title: '', content: '' }, { title: '', content: '' }, { title: '', content: '' }]);
  const [tweets, setTweets] = useState<TweetData[]>([{ content: '' }, { content: '' }]);
  const [form, setForm] = useState<ContentFormData>({
    title: '', platform: 'instagram', tags: '', scheduledDate: '',
    body: '', imageUrl: '', caption: '',
    idea: '', visualConcept: '', callToAction: '',
    hook: '', scriptBody: '', hashtags: '', musicSuggestion: '',
  });
  const [generating, setGenerating] = useState(false);
  const [hasBusiness, setHasBusiness] = useState(false);

  useEffect(() => {
    fetch('/api/business').then(r => r.json()).then(data => {
      if (data.businessName) setHasBusiness(true);
    }).catch(() => {});
  }, []);

  const handleChange = (field: keyof ContentFormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: selectedType }),
      });
      const data = await res.json();
      const c = data.content;

      switch (selectedType) {
        case 'carousel':
          if (c.slides) setSlides(c.slides);
          break;
        case 'post':
          setForm(prev => ({
            ...prev,
            body: c.body || '',
            imageUrl: c.imageUrl || '',
            caption: c.caption || '',
          }));
          break;
        case 'story':
          setForm(prev => ({
            ...prev,
            idea: c.idea || '',
            visualConcept: c.visualConcept || '',
            callToAction: c.callToAction || '',
          }));
          break;
        case 'reel':
          setForm(prev => ({
            ...prev,
            hook: c.hook || '',
            scriptBody: c.scriptBody || '',
            hashtags: c.hashtags || '',
            musicSuggestion: c.musicSuggestion || '',
          }));
          break;
        case 'thread':
          if (c.tweets) setTweets(c.tweets);
          break;
      }

      if (data.hashtags && selectedType !== 'reel') {
        setForm(prev => ({ ...prev, hashtags: data.hashtags.join(' ') }));
      }
    } catch {
      showToast('Error generating content');
    }
    setGenerating(false);
  };

  const handleSave = async (status: string = 'draft') => {
    let contentData: Record<string, unknown> = {};

    switch (selectedType) {
      case 'carousel':
        contentData = { slides };
        break;
      case 'post':
        contentData = { body: form.body, imageUrl: form.imageUrl, caption: form.caption };
        break;
      case 'story':
        contentData = { idea: form.idea, visualConcept: form.visualConcept, callToAction: form.callToAction };
        break;
      case 'reel':
        contentData = { hook: form.hook, scriptBody: form.scriptBody, hashtags: form.hashtags, musicSuggestion: form.musicSuggestion };
        break;
      case 'thread':
        contentData = { tweets };
        break;
    }

    try {
      await fetch('/api/contents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          title: form.title,
          content: contentData,
          status,
          scheduledDate: form.scheduledDate,
          platform: form.platform,
          tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        }),
      });
      showToast(t.creator.saved);
      // Reset form
      setForm({
        title: '', platform: 'instagram', tags: '', scheduledDate: '',
        body: '', imageUrl: '', caption: '',
        idea: '', visualConcept: '', callToAction: '',
        hook: '', scriptBody: '', hashtags: '', musicSuggestion: '',
      });
      setSlides([{ title: '', content: '' }, { title: '', content: '' }, { title: '', content: '' }]);
      setTweets([{ content: '' }, { content: '' }]);
    } catch {
      showToast('Error saving content');
    }
  };

  // Slide handlers
  const addSlide = () => setSlides([...slides, { title: '', content: '' }]);
  const removeSlide = (i: number) => {
    if (slides.length <= 2) return;
    setSlides(slides.filter((_, idx) => idx !== i));
  };
  const updateSlide = (i: number, field: 'title' | 'content', value: string) => {
    const newSlides = [...slides];
    newSlides[i] = { ...newSlides[i], [field]: value };
    setSlides(newSlides);
  };

  // Tweet handlers
  const addTweet = () => setTweets([...tweets, { content: '' }]);
  const removeTweet = (i: number) => {
    if (tweets.length <= 2) return;
    setTweets(tweets.filter((_, idx) => idx !== i));
  };
  const updateTweet = (i: number, value: string) => {
    const newTweets = [...tweets];
    newTweets[i] = { content: value };
    setTweets(newTweets);
  };

  const typeLabels: Record<string, { name: string; desc: string }> = {
    carousel: { name: t.creator.carousel, desc: t.creator.carouselDesc },
    post: { name: t.creator.post, desc: t.creator.postDesc },
    story: { name: t.creator.story, desc: t.creator.storyDesc },
    reel: { name: t.creator.reel, desc: t.creator.reelDesc },
    thread: { name: t.creator.thread, desc: t.creator.threadDesc },
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>{t.creator.title}</h2>
        <p>{t.creator.selectType}</p>
      </div>

      {!hasBusiness && (
        <div style={{
          padding: '12px 16px', background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.3)',
          borderRadius: 'var(--radius-sm)', marginBottom: 20, fontSize: '0.85rem', color: 'var(--warning)',
        }}>
          ⚠️ {t.creator.configureFirst}
        </div>
      )}

      {/* Type Selector */}
      <div className="type-selector">
        {CONTENT_TYPES.map(ct => (
          <div
            key={ct.id}
            className={`type-card ${selectedType === ct.id ? 'selected' : ''}`}
            onClick={() => setSelectedType(ct.id)}
          >
            <span className="type-icon">{ct.icon}</span>
            <div className="type-name">{typeLabels[ct.id].name}</div>
            <div className="type-desc">{typeLabels[ct.id].desc}</div>
          </div>
        ))}
      </div>

      {/* Generate Button */}
      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={generating}>
          {generating ? t.creator.generating : `✨ ${t.creator.generateSuggestion}`}
        </button>
      </div>

      {/* Common Fields */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">{t.creator.contentTitle}</label>
            <input className="form-input" value={form.title} onChange={e => handleChange('title', e.target.value)} placeholder={t.creator.contentTitle} />
          </div>
          <div className="form-group">
            <label className="form-label">{t.creator.platform}</label>
            <select className="form-select" value={form.platform} onChange={e => handleChange('platform', e.target.value)}>
              {PLATFORMS.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">{t.creator.tags}</label>
            <input className="form-input" value={form.tags} onChange={e => handleChange('tags', e.target.value)} placeholder={t.creator.tags} />
          </div>
          <div className="form-group">
            <label className="form-label">{t.creator.scheduledDate}</label>
            <input className="form-input" type="datetime-local" value={form.scheduledDate} onChange={e => handleChange('scheduledDate', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Type-specific Fields */}
      <div className="card" style={{ marginBottom: 20 }}>
        {/* CAROUSEL */}
        {selectedType === 'carousel' && (
          <>
            <div className="card-header">
              <span className="card-title">📸 {t.creator.carousel} — Slides</span>
              <button className="btn btn-sm btn-outline" onClick={addSlide}>{t.creator.addSlide}</button>
            </div>
            <div className="slide-editor">
              {slides.map((slide, i) => (
                <div key={i} className="slide-item">
                  <div className="slide-number">{i + 1}</div>
                  <div className="slide-fields">
                    <input className="form-input" placeholder={t.creator.slideTitle} value={slide.title} onChange={e => updateSlide(i, 'title', e.target.value)} />
                    <textarea className="form-textarea" placeholder={t.creator.slideContent} value={slide.content} onChange={e => updateSlide(i, 'content', e.target.value)} style={{ minHeight: 60 }} />
                  </div>
                  {slides.length > 2 && (
                    <button className="btn btn-sm btn-danger" onClick={() => removeSlide(i)}>{t.creator.removeSlide}</button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* POST */}
        {selectedType === 'post' && (
          <>
            <div className="card-header">
              <span className="card-title">📝 {t.creator.post}</span>
            </div>
            <div className="form-group">
              <label className="form-label">{t.creator.postBody}</label>
              <textarea className="form-textarea" value={form.body} onChange={e => handleChange('body', e.target.value)} placeholder={t.creator.postBody} style={{ minHeight: 150 }} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">{t.creator.imageUrl}</label>
                <input className="form-input" value={form.imageUrl} onChange={e => handleChange('imageUrl', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group">
                <label className="form-label">{t.creator.caption}</label>
                <input className="form-input" value={form.caption} onChange={e => handleChange('caption', e.target.value)} placeholder={t.creator.caption} />
              </div>
            </div>
          </>
        )}

        {/* STORY */}
        {selectedType === 'story' && (
          <>
            <div className="card-header">
              <span className="card-title">📱 {t.creator.story}</span>
            </div>
            <div className="form-group">
              <label className="form-label">{t.creator.storyIdea}</label>
              <textarea className="form-textarea" value={form.idea} onChange={e => handleChange('idea', e.target.value)} placeholder={t.creator.storyIdea} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.creator.visualConcept}</label>
              <textarea className="form-textarea" value={form.visualConcept} onChange={e => handleChange('visualConcept', e.target.value)} placeholder={t.creator.visualConcept} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.creator.callToAction}</label>
              <input className="form-input" value={form.callToAction} onChange={e => handleChange('callToAction', e.target.value)} placeholder={t.creator.callToAction} />
            </div>
          </>
        )}

        {/* REEL */}
        {selectedType === 'reel' && (
          <>
            <div className="card-header">
              <span className="card-title">🎬 {t.creator.reel}</span>
            </div>
            <div className="form-group">
              <label className="form-label">{t.creator.hook}</label>
              <input className="form-input" value={form.hook} onChange={e => handleChange('hook', e.target.value)} placeholder={t.creator.hook} />
            </div>
            <div className="form-group">
              <label className="form-label">{t.creator.scriptBody}</label>
              <textarea className="form-textarea" value={form.scriptBody} onChange={e => handleChange('scriptBody', e.target.value)} placeholder={t.creator.scriptBody} style={{ minHeight: 180 }} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">{t.creator.hashtags}</label>
                <input className="form-input" value={form.hashtags} onChange={e => handleChange('hashtags', e.target.value)} placeholder="#hashtag1 #hashtag2" />
              </div>
              <div className="form-group">
                <label className="form-label">{t.creator.musicSuggestion}</label>
                <input className="form-input" value={form.musicSuggestion} onChange={e => handleChange('musicSuggestion', e.target.value)} placeholder={t.creator.musicSuggestion} />
              </div>
            </div>
          </>
        )}

        {/* THREAD */}
        {selectedType === 'thread' && (
          <>
            <div className="card-header">
              <span className="card-title">🧵 {t.creator.thread}</span>
              <button className="btn btn-sm btn-outline" onClick={addTweet}>{t.creator.addTweet}</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {tweets.map((tweet, i) => (
                <div key={i} className="tweet-item">
                  <div className="slide-number">{i + 1}</div>
                  {i < tweets.length - 1 && <div className="tweet-connector" />}
                  <div style={{ flex: 1 }}>
                    <textarea className="form-textarea" placeholder={`${t.creator.tweetContent} ${i + 1}`} value={tweet.content} onChange={e => updateTweet(i, e.target.value)} style={{ minHeight: 60 }} />
                    <div style={{ fontSize: '0.72rem', color: tweet.content.length > 280 ? 'var(--danger)' : 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>
                      {tweet.content.length}/280
                    </div>
                  </div>
                  {tweets.length > 2 && (
                    <button className="btn btn-sm btn-danger" onClick={() => removeTweet(i)}>{t.creator.removeTweet}</button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Suggested Hashtags */}
      {form.hashtags && selectedType !== 'reel' && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <span className="card-title">🏷️ Hashtags</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {form.hashtags.split(' ').filter(Boolean).map((tag, i) => (
              <span key={i} className="badge badge-carousel" style={{ fontSize: '0.78rem', padding: '4px 12px' }}>{tag}</span>
            ))}
          </div>
        </div>
      )}

      {/* Save Buttons */}
      <div className="btn-group" style={{ marginBottom: 40 }}>
        <button className="btn btn-primary btn-lg" onClick={() => handleSave('draft')}>
          📝 {t.creator.saveDraft}
        </button>
        <button className="btn btn-success btn-lg" onClick={() => handleSave('scheduled')}>
          📅 {t.creator.schedule}
        </button>
      </div>
    </div>
  );
}
