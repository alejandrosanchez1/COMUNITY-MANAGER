import { NextRequest, NextResponse } from 'next/server';
import { readJsonFile } from '@/lib/storage';
import {
  generateFromInspiration,
  generateHashtags,
  type BusinessConfig,
  type InspirationProfile,
} from '@/lib/contentGenerator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const contentType = body.contentType || 'post';

    const business = readJsonFile<BusinessConfig>('business.json');
    const inspirations = readJsonFile<InspirationProfile[]>('inspirations.json');

    const generatedContent = generateFromInspiration(business, inspirations, contentType);
    const hashtags = generateHashtags(business, contentType);

    return NextResponse.json({
      content: generatedContent,
      hashtags,
      contentType,
      businessContext: {
        tone: business.communicationTone,
        niche: business.niche,
        audience: business.targetAudience,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to generate content' }, { status: 500 });
  }
}
