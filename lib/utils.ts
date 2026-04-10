import { v4 as uuidv4 } from 'uuid';

export function generateId(): string {
  return uuidv4();
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function formatDateTime(date: Date): string {
  return date.toISOString();
}

export function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function scoreContent(content: Record<string, unknown>): number {
  let score = 0;
  const maxScore = 100;

  // Has title
  if (content.title && (content.title as string).length > 5) score += 15;
  // Has tags
  if (content.tags && (content.tags as string[]).length > 0) score += 10;
  // Has platform
  if (content.platform) score += 10;
  // Has scheduled date
  if (content.scheduledDate) score += 10;

  // Content-specific scoring
  const contentData = content.content as Record<string, unknown>;
  if (contentData) {
    // Has body/text content
    const textFields = ['body', 'idea', 'scriptBody', 'hook'];
    for (const field of textFields) {
      if (contentData[field] && (contentData[field] as string).length > 20) {
        score += 15;
        break;
      }
    }
    // Has slides (carousel)
    if (contentData.slides && (contentData.slides as unknown[]).length >= 3) score += 15;
    // Has tweets (thread)
    if (contentData.tweets && (contentData.tweets as unknown[]).length >= 3) score += 15;
    // Has hashtags
    if (contentData.hashtags && (contentData.hashtags as string).length > 0) score += 10;
    // Has CTA
    if (contentData.callToAction && (contentData.callToAction as string).length > 0) score += 10;
    // Has caption
    if (contentData.caption && (contentData.caption as string).length > 0) score += 10;
    // Has image
    if (contentData.imageUrl && (contentData.imageUrl as string).length > 0) score += 5;
  }

  return Math.min(score, maxScore);
}

export const PLATFORMS = [
  { id: 'instagram', name: 'Instagram', color: '#E4405F' },
  { id: 'tiktok', name: 'TikTok', color: '#00f2ea' },
  { id: 'twitter', name: 'Twitter/X', color: '#1DA1F2' },
  { id: 'facebook', name: 'Facebook', color: '#1877F2' },
  { id: 'linkedin', name: 'LinkedIn', color: '#0A66C2' },
  { id: 'youtube', name: 'YouTube', color: '#FF0000' },
];

export const CONTENT_TYPES = [
  { id: 'carousel', icon: '📸', color: '#E4405F' },
  { id: 'post', icon: '📝', color: '#1877F2' },
  { id: 'story', icon: '📱', color: '#FF6B35' },
  { id: 'reel', icon: '🎬', color: '#00f2ea' },
  { id: 'thread', icon: '🧵', color: '#1DA1F2' },
];

export const BEST_POSTING_TIMES: Record<string, { day: string; times: string[] }[]> = {
  instagram: [
    { day: 'Mon', times: ['11:00', '14:00'] },
    { day: 'Tue', times: ['10:00', '14:00', '19:00'] },
    { day: 'Wed', times: ['11:00', '15:00'] },
    { day: 'Thu', times: ['12:00', '19:00'] },
    { day: 'Fri', times: ['10:00', '14:00'] },
    { day: 'Sat', times: ['09:00', '11:00'] },
    { day: 'Sun', times: ['10:00', '14:00'] },
  ],
  tiktok: [
    { day: 'Mon', times: ['06:00', '10:00', '22:00'] },
    { day: 'Tue', times: ['02:00', '04:00', '09:00'] },
    { day: 'Wed', times: ['07:00', '08:00', '23:00'] },
    { day: 'Thu', times: ['09:00', '12:00', '19:00'] },
    { day: 'Fri', times: ['05:00', '13:00', '15:00'] },
    { day: 'Sat', times: ['11:00', '19:00', '20:00'] },
    { day: 'Sun', times: ['07:00', '08:00', '16:00'] },
  ],
  twitter: [
    { day: 'Mon', times: ['08:00', '12:00'] },
    { day: 'Tue', times: ['09:00', '13:00', '17:00'] },
    { day: 'Wed', times: ['08:00', '12:00', '17:00'] },
    { day: 'Thu', times: ['09:00', '14:00'] },
    { day: 'Fri', times: ['09:00', '11:00'] },
    { day: 'Sat', times: ['08:00'] },
    { day: 'Sun', times: ['09:00'] },
  ],
};

export const ENGAGEMENT_TIPS = {
  es: [
    '💡 Publica contenido de valor al menos 4 veces por semana',
    '🎯 Usa hashtags relevantes (5-15 por post en Instagram)',
    '⏰ Publica en los horarios de mayor actividad de tu audiencia',
    '💬 Responde comentarios dentro de la primera hora',
    '📊 Analiza qué tipo de contenido genera más interacción',
    '🔄 Reutiliza contenido exitoso en diferentes formatos',
    '🤝 Colabora con otros creadores de tu nicho',
    '📱 Usa Stories diariamente para mantener la visibilidad',
    '🎥 Los Reels/TikToks tienen mayor alcance orgánico',
    '✍️ Los carruseles generan más guardados y compartidos',
  ],
  en: [
    '💡 Post valuable content at least 4 times per week',
    '🎯 Use relevant hashtags (5-15 per Instagram post)',
    '⏰ Post during peak activity hours for your audience',
    '💬 Reply to comments within the first hour',
    '📊 Analyze which content type generates more engagement',
    '🔄 Repurpose successful content in different formats',
    '🤝 Collaborate with other creators in your niche',
    '📱 Use Stories daily to maintain visibility',
    '🎥 Reels/TikToks have greater organic reach',
    '✍️ Carousels generate more saves and shares',
  ],
};
