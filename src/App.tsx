import { useState, useEffect } from 'react';
import { Book } from './types';
import { getAllBooks, saveBook } from './lib/db';
import Library from './components/Library';
import Reader from './components/Reader';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    try {
      const allBooks = await getAllBooks();
      setBooks(allBooks.sort((a, b) => b.addedAt - a.addedAt));
    } catch (error) {
      console.error('Failed to load books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProgress = async (cfi: string) => {
    if (selectedBook) {
      const updatedBook = { ...selectedBook, progress: cfi, lastReadAt: Date.now() };
      await saveBook(updatedBook);
      // Update local state without full reload
      setBooks(prev => prev.map(b => b.id === updatedBook.id ? updatedBook : b));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 font-serif italic">Opening your library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-black selection:text-white">
      <AnimatePresence mode="wait">
        {!selectedBook ? (
          <motion.div
            key="library"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <Library 
              books={books} 
              onSelect={setSelectedBook} 
              onRefresh={loadBooks} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="reader"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Reader 
              book={selectedBook} 
              onClose={() => setSelectedBook(null)}
              onProgress={handleProgress}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
