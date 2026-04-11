/**
 * Utilidades para interactuar con la Meta Graph API v19.0+
 */

const API_VERSION = 'v19.0';
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

export async function getInstagramInsights(accountId: string, token: string) {
  try {
    // 1. Obtener información básica de la cuenta (seguidores)
    const urlBasics = new URL(`${BASE_URL}/${accountId}`);
    urlBasics.searchParams.append('fields', 'followers_count,media_count,name,username');
    urlBasics.searchParams.append('access_token', token);

    const resBasics = await fetch(urlBasics.toString());
    const dataBasics = await resBasics.json();

    if (dataBasics.error) {
      console.error("Meta API basics error:", dataBasics.error);
      return { error: dataBasics.error.message };
    }

    // 2. Obtener insights diarios (alcance, impresiones)
    // Nota: El owner de la cuenta debe tener permisos suficientes.
    const urlInsights = new URL(`${BASE_URL}/${accountId}/insights`);
    urlInsights.searchParams.append('metric', 'reach,impressions,profile_views');
    urlInsights.searchParams.append('period', 'day');
    urlInsights.searchParams.append('access_token', token);

    const resInsights = await fetch(urlInsights.toString());
    const dataInsights = await resInsights.json();

    return {
      basics: dataBasics,
      insights: dataInsights?.data || []
    };
  } catch (error: any) {
    console.error('Error fetching Instagram insights:', error);
    return { error: error.message };
  }
}

export async function getFacebookInsights(pageId: string, token: string) {
  try {
    const url = new URL(`${BASE_URL}/${pageId}`);
    url.searchParams.append('fields', 'followers_count,fan_count,name');
    url.searchParams.append('access_token', token);

    const res = await fetch(url.toString());
    const data = await res.json();

    if (data.error) {
      console.error("Meta API Facebook error:", data.error);
      return { error: data.error.message };
    }

    // Insight de página
    const urlInsights = new URL(`${BASE_URL}/${pageId}/insights`);
    urlInsights.searchParams.append('metric', 'page_impressions,page_fan_adds');
    urlInsights.searchParams.append('period', 'day');
    urlInsights.searchParams.append('access_token', token);

    const resInsights = await fetch(urlInsights.toString());
    const dataInsights = await resInsights.json();

    return {
      basics: data,
      insights: dataInsights?.data || []
    };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function getBestTimeToPost(accountId: string, token: string) {
  try {
    const url = new URL(`${BASE_URL}/${accountId}/insights`);
    url.searchParams.append('metric', 'online_followers');
    url.searchParams.append('period', 'lifetime');
    url.searchParams.append('access_token', token);

    const res = await fetch(url.toString());
    const data = await res.json();

    if (data.error) return { error: data.error.message };

    // Metricool-style insight extraction: Finding the peak hour
    const onlineData = data?.data?.[0]?.values?.[0]?.value || {};
    
    const sortedHours = Object.entries(onlineData)
      .map(([hour, count]) => ({ hour: parseInt(hour, 10), count: count as number }))
      .sort((a, b) => b.count - a.count);

    if (sortedHours.length === 0) return { bestTimeString: null };

    const peakHour = sortedHours[0].hour;
    
    // Facebook returns this in PST, simpler format is returning the hour window
    const startTime = peakHour.toString().padStart(2, '0');
    const endTime = ((peakHour + 1) % 24).toString().padStart(2, '0');

    return {
      bestTimeRaw: peakHour,
      bestTimeString: `${startTime}:00 - ${endTime}:00`,
      peakCount: sortedHours[0].count
    };

  } catch (error: any) {
    return { error: error.message };
  }
}

