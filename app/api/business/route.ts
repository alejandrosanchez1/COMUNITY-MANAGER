import { NextRequest, NextResponse } from 'next/server';
import { readJsonFile, writeJsonFile } from '@/lib/storage';

export async function GET() {
  try {
    const business = readJsonFile('business.json');
    return NextResponse.json(business);
  } catch {
    return NextResponse.json({ error: 'Failed to read business config' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    body.updatedAt = new Date().toISOString();
    writeJsonFile('business.json', body);
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ error: 'Failed to update business config' }, { status: 500 });
  }
}
