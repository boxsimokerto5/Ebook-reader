export interface Book {
  id: string;
  title: string;
  author: string;
  cover?: string;
  data: ArrayBuffer;
  addedAt: number;
  lastReadAt?: number;
  progress?: string; // cfi
}

export interface ReaderSettings {
  fontSize: number;
  theme: 'light' | 'dark' | 'sepia';
  fontFamily: string;
}
