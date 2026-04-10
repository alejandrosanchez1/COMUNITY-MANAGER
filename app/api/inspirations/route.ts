import { NextRequest, NextResponse } from 'next/server';
import { readJsonFile, writeJsonFile } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

interface InspirationItem {
  id: string;
  url: string;
  platform: string;
  username: string;
  notes: string;
  addedAt: string;
}

export async function GET() {
  try {
    const inspirations = readJsonFile<InspirationItem[]>('inspirations.json');
    return NextResponse.json(inspirations);
  } catch {
    return NextResponse.json({ error: 'Failed to read inspirations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const inspirations = readJsonFile<InspirationItem[]>('inspirations.json');
    if (inspirations.length >= 5) {
      return NextResponse.json({ error: 'Maximum of 5 profiles reached' }, { status: 400 });
    }
    const newItem: InspirationItem = {
      id: uuidv4(),
      url: body.url || '',
      platform: body.platform || '',
      username: body.username || '',
      notes: body.notes || '',
      addedAt: new Date().toISOString(),
    };
    inspirations.push(newItem);
    writeJsonFile('inspirations.json', inspirations);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to add inspiration' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    const inspirations = readJsonFile<InspirationItem[]>('inspirations.json');
    const filtered = inspirations.filter(i => i.id !== id);
    writeJsonFile('inspirations.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete inspiration' }, { status: 500 });
  }
}
