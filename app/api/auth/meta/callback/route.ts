import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(new URL('/configuracion?meta_status=error', request.url));
  }

  if (!code) {
    return NextResponse.json({ error: "No code provided" }, { status: 400 });
  }

  try {
    const appId = process.env.NEXT_PUBLIC_META_APP_ID;
    const clientSecret = process.env.META_CLIENT_SECRET;
    const redirectUri = process.env.NEXT_PUBLIC_META_REDIRECT_URI;

    if (!appId || !clientSecret || !redirectUri) {
      throw new Error("Faltan variables de entorno para META OAuth");
    }

    // 1. Intercambiar código por Token de Corto Plazo
    const tokenUrl = new URL('https://graph.facebook.com/v19.0/oauth/access_token');
    tokenUrl.searchParams.append('client_id', appId);
    tokenUrl.searchParams.append('redirect_uri', redirectUri);
    tokenUrl.searchParams.append('client_secret', clientSecret);
    tokenUrl.searchParams.append('code', code);

    const tokenResponse = await fetch(tokenUrl.toString());
    const shortTokenData = await tokenResponse.json();

    if (shortTokenData.error) {
      console.error('Meta OAuth Short Token error:', shortTokenData.error);
      return NextResponse.redirect(new URL('/configuracion?meta_status=auth_error', request.url));
    }

    const shortToken = shortTokenData.access_token;

    // 2. Intercambiar por Token de LARGO PLAZO (60 días)
    const longTokenUrl = new URL('https://graph.facebook.com/v19.0/oauth/access_token');
    longTokenUrl.searchParams.append('grant_type', 'fb_exchange_token');
    longTokenUrl.searchParams.append('client_id', appId);
    longTokenUrl.searchParams.append('client_secret', clientSecret);
    longTokenUrl.searchParams.append('fb_exchange_token', shortToken);

    const longLivedResponse = await fetch(longTokenUrl.toString());
    const longTokenData = await longLivedResponse.json();

    if (longTokenData.error) {
      console.error('Meta OAuth Long Token error:', longTokenData.error);
      return NextResponse.redirect(new URL('/configuracion?meta_status=exchange_error', request.url));
    }

    const longToken = longTokenData.access_token;

    // 3. Guardar en Cookie HttpOnly
    const cookieStore = await cookies();
    cookieStore.set('meta_access_token', longToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 60, // 60 días
    });

    // 4. Redirigir al dashboard con success
    return NextResponse.redirect(new URL('/configuracion?meta_status=success', request.url));

  } catch (err) {
    console.error('Error in Meta Callback:', err);
    return NextResponse.redirect(new URL('/configuracion?meta_status=error', request.url));
  }
}
