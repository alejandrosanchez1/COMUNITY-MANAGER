import { NextRequest, NextResponse } from 'next/server';
import { readJsonFile, writeJsonFile } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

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

export async function GET(request: NextRequest) {
  try {
    const contents = readJsonFile<ContentItem[]>('contents.json');
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const platform = searchParams.get('platform');
    const search = searchParams.get('search');

    let filtered = contents;
    if (type && type !== 'all') filtered = filtered.filter(c => c.type === type);
    if (status && status !== 'all') filtered = filtered.filter(c => c.status === status);
    if (platform && platform !== 'all') filtered = filtered.filter(c => c.platform === platform);
    if (search) filtered = filtered.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

    return NextResponse.json(filtered);
  } catch {
    return NextResponse.json({ error: 'Failed to read contents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const contents = readJsonFile<ContentItem[]>('contents.json');
    const newItem: ContentItem = {
      id: uuidv4(),
      type: body.type || 'post',
      title: body.title || '',
      content: body.content || {},
      status: body.status || 'draft',
      scheduledDate: body.scheduledDate || '',
      platform: body.platform || '',
      createdAt: new Date().toISOString(),
      tags: body.tags || [],
    };
    contents.push(newItem);
    writeJsonFile('contents.json', contents);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create content' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const contents = readJsonFile<ContentItem[]>('contents.json');
    const index = contents.findIndex(c => c.id === body.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }
    contents[index] = { ...contents[index], ...body };
    writeJsonFile('contents.json', contents);
    return NextResponse.json(contents[index]);
  } catch {
    return NextResponse.json({ error: 'Failed to update content' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    const contents = readJsonFile<ContentItem[]>('contents.json');
    const filtered = contents.filter(c => c.id !== id);
    writeJsonFile('contents.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete content' }, { status: 500 });
  }
}
