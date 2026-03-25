import React, { useRef } from 'react';
import { Plus, Book as BookIcon, Trash2, Play } from 'lucide-react';
import { Book } from '../types';
import { saveBook, deleteBook } from '../lib/db';
import ePub from 'epubjs';

interface LibraryProps {
  books: Book[];
  onSelect: (book: Book) => void;
  onRefresh: () => void;
}

export default function Library({ books, onSelect, onRefresh }: LibraryProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      const book = ePub(arrayBuffer);
      const metadata = await book.loaded.metadata;
      const coverUrl = await book.coverUrl();

      const newBook: Book = {
        id: crypto.randomUUID(),
        title: metadata.title || file.name,
        author: metadata.creator || 'Unknown Author',
        cover: coverUrl || undefined,
        data: arrayBuffer,
        addedAt: Date.now(),
      };

      await saveBook(newBook);
      onRefresh();
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteBook(id);
    onRefresh();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Ebook Reader Pro</h1>
          <p className="text-gray-500 mt-1 italic font-serif">Your personal digital library</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-full hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl active:scale-95"
        >
          <Plus size={20} />
          <span>Add Book</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".epub"
          className="hidden"
        />
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
          <BookIcon size={64} className="text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">No books in your library yet.</p>
          <p className="text-gray-400 text-sm mt-1">Upload an EPUB file to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {books.map((book) => (
            <div
              key={book.id}
              onClick={() => onSelect(book)}
              className="group relative flex flex-col cursor-pointer"
            >
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 shadow-md group-hover:shadow-2xl transition-all duration-300 relative">
                {book.cover ? (
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                    <BookIcon size={48} className="text-gray-300" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="bg-white p-4 rounded-full shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform">
                    <Play size={24} className="text-black fill-black" />
                  </div>
                </div>
                <button
                  onClick={(e) => handleDelete(e, book.id)}
                  className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 shadow-sm"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="mt-4">
                <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight group-hover:text-black">
                  {book.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1 font-serif italic">{book.author}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
