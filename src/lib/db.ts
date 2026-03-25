import { openDB, IDBPDatabase } from 'idb';
import { Book } from '../types';

const DB_NAME = 'ebook-reader-db';
const STORE_NAME = 'books';

export async function initDB(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export async function saveBook(book: Book) {
  const db = await initDB();
  await db.put(STORE_NAME, book);
}

export async function getAllBooks(): Promise<Book[]> {
  const db = await initDB();
  return db.getAll(STORE_NAME);
}

export async function deleteBook(id: string) {
  const db = await initDB();
  await db.delete(STORE_NAME, id);
}

export async function getBook(id: string): Promise<Book | undefined> {
  const db = await initDB();
  return db.get(STORE_NAME, id);
}
