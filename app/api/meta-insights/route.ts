import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getInstagramInsights, getFacebookInsights, getBestTimeToPost } from '@/lib/meta-api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const platform = searchParams.get('platform') || 'instagram';

  const cookieStore = await cookies();
  const token = cookieStore.get('meta_access_token')?.value || process.env.META_ACCESS_TOKEN;
  
  const igAccountId = process.env.IG_ACCOUNT_ID;
  const fbPageId = process.env.FACEBOOK_PAGE_ID;

  if (!token) {
    return NextResponse.json(
      { error: "Token de Meta no configurado. Conecta tu cuenta en Integraciones." },
      { status: 401 }
    );
  }

  try {
    let result = null;

    if (platform === 'instagram') {
      if (!igAccountId) {
        return NextResponse.json({ error: "Falta IG_ACCOUNT_ID en .env" }, { status: 400 });
      }
      result = await getInstagramInsights(igAccountId, token);
      
      // Mapear resultado a estructura interna MetricEntry
      if (!result.error) {
        const followers = result.basics.followers_count || 0;
        
        // Normalmente tendrías que iterar result.insights para sacar reach, impressions
        let reach = 0;
        let impressions = 0;
        let profileViews = 0;

        if (Array.isArray(result.insights)) {
          result.insights.forEach((metric: any) => {
            const latestValue = metric.values?.[0]?.value || 0;
            if (metric.name === 'reach') reach = latestValue;
            if (metric.name === 'impressions') impressions = latestValue;
            if (metric.name === 'profile_views') profileViews = latestValue;
          });
        }

        // Best Time to Post logic
        const bestTimeData = await getBestTimeToPost(igAccountId, token);

        return NextResponse.json({
          platform: 'instagram',
          followers,
          reach,
          impressions,
          profileViews,
          bestTimeToPost: bestTimeData?.bestTimeString || null,
          // Datos genericos como fallback para evitar que rompa MetricEntry
          following: 0, posts: result.basics.media_count || 0,
          engagement: 0, likes: 0, comments: 0, shares: 0, saves: 0, linkClicks: 0
        });
      }
    } else if (platform === 'facebook') {
      if (!fbPageId) {
        return NextResponse.json({ error: "Falta FACEBOOK_PAGE_ID en .env" }, { status: 400 });
      }
      result = await getFacebookInsights(fbPageId, token);
      
      if (!result.error) {
        const followers = result.basics.followers_count || 0;
        let impressions = 0;
        
        if (Array.isArray(result.insights)) {
          result.insights.forEach((metric: any) => {
            const latestValue = metric.values?.[0]?.value || 0;
            if (metric.name === 'page_impressions') impressions = latestValue;
          });
        }

        return NextResponse.json({
          platform: 'facebook',
          followers,
          reach: impressions, // Proxy temporal
          impressions,
          profileViews: 0,
          following: 0, posts: 0,
          engagement: 0, likes: 0, comments: 0, shares: 0, saves: 0, linkClicks: 0
        });
      }
    }

    if (result?.error) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ error: "Plataforma no soportada para sincronización automática" }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
