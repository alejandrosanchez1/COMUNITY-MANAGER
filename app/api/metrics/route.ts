import { NextRequest, NextResponse } from 'next/server';
import { readJsonFile, writeJsonFile } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

interface MetricEntry {
  id: string;
  platform: string;
  date: string;
  followers: number;
  following: number;
  posts: number;
  reach: number;
  impressions: number;
  engagement: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  profileViews: number;
  linkClicks: number;
  createdAt: string;
}

export async function GET(request: NextRequest) {
  try {
    const metrics = readJsonFile<MetricEntry[]>('metrics.json');
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get('platform');

    let filtered = metrics;
    if (platform && platform !== 'all') {
      filtered = filtered.filter(m => m.platform === platform);
    }

    // Sort by date
    filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return NextResponse.json(filtered);
  } catch {
    return NextResponse.json({ error: 'Failed to read metrics' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const metrics = readJsonFile<MetricEntry[]>('metrics.json');
    const newEntry: MetricEntry = {
      id: uuidv4(),
      platform: body.platform || 'instagram',
      date: body.date || new Date().toISOString().split('T')[0],
      followers: Number(body.followers) || 0,
      following: Number(body.following) || 0,
      posts: Number(body.posts) || 0,
      reach: Number(body.reach) || 0,
      impressions: Number(body.impressions) || 0,
      engagement: Number(body.engagement) || 0,
      likes: Number(body.likes) || 0,
      comments: Number(body.comments) || 0,
      shares: Number(body.shares) || 0,
      saves: Number(body.saves) || 0,
      profileViews: Number(body.profileViews) || 0,
      linkClicks: Number(body.linkClicks) || 0,
      createdAt: new Date().toISOString(),
    };
    metrics.push(newEntry);
    writeJsonFile('metrics.json', metrics);
    return NextResponse.json(newEntry, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save metrics' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    const metrics = readJsonFile<MetricEntry[]>('metrics.json');
    const filtered = metrics.filter(m => m.id !== id);
    writeJsonFile('metrics.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete metric' }, { status: 500 });
  }
}
