import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getAllBooks } from '@/lib/catalog';
import { parseCatalogQuery, queryBooks } from '@/lib/catalog-query';

/** GET /api/books?q=&genre=&page= uses the same parsing and filtering as the /books page. */
export async function GET(request: NextRequest) {
  const query = parseCatalogQuery(Object.fromEntries(request.nextUrl.searchParams));
  const books = await getAllBooks();
  return NextResponse.json(queryBooks(books, query));
}
