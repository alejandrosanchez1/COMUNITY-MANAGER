import { NextRequest, NextResponse } from 'next/server';
import { readJsonFile, writeJsonFile } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

interface CalendarItem {
  id: string;
  contentId: string;
  contentTitle: string;
  contentType: string;
  date: string;
  time: string;
  platform: string;
  status: string;
}

export async function GET() {
  try {
    const calendar = readJsonFile<CalendarItem[]>('calendar.json');
    return NextResponse.json(calendar);
  } catch {
    return NextResponse.json({ error: 'Failed to read calendar' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const calendar = readJsonFile<CalendarItem[]>('calendar.json');
    const newItem: CalendarItem = {
      id: uuidv4(),
      contentId: body.contentId || '',
      contentTitle: body.contentTitle || '',
      contentType: body.contentType || '',
      date: body.date || '',
      time: body.time || '',
      platform: body.platform || '',
      status: body.status || 'scheduled',
    };
    calendar.push(newItem);
    writeJsonFile('calendar.json', calendar);
    return NextResponse.json(newItem, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create calendar event' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const calendar = readJsonFile<CalendarItem[]>('calendar.json');
    const index = calendar.findIndex(c => c.id === body.id);
    if (index === -1) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    calendar[index] = { ...calendar[index], ...body };
    writeJsonFile('calendar.json', calendar);
    return NextResponse.json(calendar[index]);
  } catch {
    return NextResponse.json({ error: 'Failed to update calendar event' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    const calendar = readJsonFile<CalendarItem[]>('calendar.json');
    const filtered = calendar.filter(c => c.id !== id);
    writeJsonFile('calendar.json', filtered);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete calendar event' }, { status: 500 });
  }
}
