/**
 * Catalog data access.
 *
 * In production this talks to the library service over HTTP. Locally it reads
 * a JSON fixture and simulates network latency (see CATALOG_LATENCY_MS in .env).
 * Call these functions from Server Components, Server Actions or Route Handlers.
 */
import data from '@/data/books.json';
import type { Book } from './types';

const books = data as Book[];

function simulateLatency(): Promise<void> {
  const ms = Number(process.env.CATALOG_LATENCY_MS ?? 300);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getAllBooks(): Promise<Book[]> {
  await simulateLatency();
  return books.map((book) => ({ ...book }));
}

export async function getBookById(id: string): Promise<Book | undefined> {
  await simulateLatency();
  const book = books.find((candidate) => candidate.id === id);
  return book ? { ...book } : undefined;
}

export async function getFeaturedBooks(): Promise<Book[]> {
  await simulateLatency();
  return books.filter((book) => book.featured).map((book) => ({ ...book }));
}

export async function getGenres(): Promise<string[]> {
  await simulateLatency();
  return [...new Set(books.map((book) => book.genre))].sort();
}
