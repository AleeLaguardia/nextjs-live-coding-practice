import { NextResponse } from 'next/server';
import { getAllBooks } from '@/lib/catalog';

export async function GET() {
  const books = await getAllBooks();
  return NextResponse.json({ items: books, total: books.length });
}
