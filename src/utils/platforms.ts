import type { Book, ReadingPlatform } from '../types/book';

export function getReadingPlatforms(book: Book): ReadingPlatform[] {
  const query = encodeURIComponent(`${book.title} ${book.author}`);
  const titleQuery = encodeURIComponent(book.title);
  const platforms: ReadingPlatform[] = [];

  if (book.mediaType === 'manga') {
    if (book.chapters.length > 0) {
      platforms.push({
        id: 'novelcut-preview',
        name: 'NovelCut Story Companion',
        subtitle: 'Read story overview & manga-vs-anime notes',
        badge: 'IN-APP',
        icon: 'sparkles',
        inApp: true,
      });
    }

    platforms.push({
      id: 'mangaplus',
      name: 'MANGA Plus by SHUEISHA',
      subtitle: 'Official publisher app — free first & latest chapters',
      badge: 'FREE OFFICIAL',
      icon: 'book-outline',
      url: `https://mangaplus.shueisha.co.jp/search_result?keyword=${titleQuery}`,
    });

    platforms.push({
      id: 'viz',
      name: 'VIZ Media / Shonen Jump',
      subtitle: 'Official English digital manga vault & volumes',
      badge: 'OFFICIAL',
      icon: 'layers-outline',
      url: `https://www.viz.com/search?search=${titleQuery}`,
    });

    platforms.push({
      id: 'kmanga',
      name: 'K MANGA (Kodansha)',
      subtitle: 'Official Kodansha digital chapters & series',
      badge: 'OFFICIAL',
      icon: 'phone-portrait-outline',
      url: `https://kmanga.kodansha.com/search?word=${titleQuery}`,
    });

    platforms.push({
      id: 'bookwalker',
      name: 'BookWalker Global',
      subtitle: 'Buy official digital manga & light novel volumes',
      badge: 'BUY E-MANGA',
      icon: 'cart-outline',
      url: `https://global.bookwalker.jp/search/?word=${titleQuery}`,
    });

    platforms.push({
      id: 'kindle-manga',
      name: 'Amazon Kindle & Print',
      subtitle: 'Buy digital volumes or paperback box sets',
      badge: 'BUY',
      icon: 'tablet-portrait-outline',
      url: `https://www.amazon.com/s?k=${query}+manga`,
    });

    return platforms;
  }

  if (book.availability === 'full' || book.gutenbergId) {
    platforms.push({
      id: 'novelcut',
      name: 'NovelCut Free Reader',
      subtitle: 'Read complete public-domain text free offline',
      badge: 'FREE FULL BOOK',
      icon: 'book',
      inApp: true,
    });
  } else if (book.chapters.length > 0) {
    platforms.push({
      id: 'novelcut-preview',
      name: 'NovelCut Preview & Guide',
      subtitle: 'Read curated opening preview & page-vs-screen notes',
      badge: 'PREVIEW',
      icon: 'sparkles',
      inApp: true,
    });
  }

  if (book.availability === 'full' || book.gutenbergId) {
    platforms.push({
      id: 'gutenberg',
      name: 'Project Gutenberg (No Login)',
      subtitle: '75,000+ free classic books — read or download immediately',
      badge: 'FREE · NO SIGNUP',
      icon: 'cloud-download-outline',
      url: book.gutenbergId
        ? `https://www.gutenberg.org/ebooks/${book.gutenbergId}`
        : `https://www.gutenberg.org/ebooks/search/?query=${query}`,
    });

    platforms.push({
      id: 'standardebooks',
      name: 'Standard Ebooks (No Login)',
      subtitle: 'Clean, modern-formatted public-domain phone editions',
      badge: 'FREE · NO SIGNUP',
      icon: 'phone-portrait-outline',
      url: `https://standardebooks.org/ebooks?query=${titleQuery}`,
    });

    platforms.push({
      id: 'librivox',
      name: 'LibriVox Free Audiobooks',
      subtitle: 'Listen free with zero sign-up — read by volunteers',
      badge: 'FREE AUDIO',
      icon: 'headset-outline',
      url: `https://librivox.org/search?q=${titleQuery}&search_form=advanced`,
    });
  }

  platforms.push({
    id: 'openlibrary',
    name: 'Open Library & Internet Archive',
    subtitle: 'Free email account only — borrow full books for 1h or 14 days',
    badge: 'FREE BORROW',
    icon: 'library-outline',
    url: book.openLibraryKey
      ? `https://openlibrary.org${book.openLibraryKey}`
      : `https://openlibrary.org/search?q=${query}`,
  });

  platforms.push({
    id: 'doab',
    name: 'DOAB Open Access Books',
    subtitle: '112,500+ free psychology, leadership & social science books',
    badge: 'FREE · NO SIGNUP',
    icon: 'school-outline',
    url: `https://directory.doabooks.org/discover?query=${titleQuery}`,
  });

  platforms.push({
    id: 'libby',
    name: 'Libby / OverDrive',
    subtitle: 'Borrow e-books & audiobooks free via local library card',
    badge: 'FREE LIBRARY',
    icon: 'card-outline',
    url: `https://libbyapp.com/search/overdrive/search/query-${query}/page-1`,
  });

  platforms.push({
    id: 'google-books',
    name: 'Google Books',
    subtitle: 'Free sample pages, ISBN details & e-book store',
    badge: 'PREVIEW / BUY',
    icon: 'globe-outline',
    url: book.previewUrl || `https://www.google.com/search?tbm=bks&q=${query}`,
  });

  platforms.push({
    id: 'kindle',
    name: 'Amazon Kindle & Paperback',
    subtitle: 'Buy Kindle e-book, paperback, or hardcover edition',
    badge: 'BUY',
    icon: 'cart-outline',
    url: `https://www.amazon.com/s?k=${query}`,
  });

  platforms.push({
    id: 'flipkart',
    name: 'Flipkart Books',
    subtitle: 'Buy paperback & hardcover editions online',
    badge: 'BUY',
    icon: 'bag-handle-outline',
    url: `https://www.flipkart.com/search?q=${query}+book`,
  });

  platforms.push({
    id: 'apple-books',
    name: 'Apple Books',
    subtitle: 'Digital e-book & audiobook store',
    badge: 'BUY E-BOOK',
    icon: 'book-outline',
    url: `https://books.apple.com/us/search?term=${query}`,
  });

  platforms.push({
    id: 'kobo',
    name: 'Rakuten Kobo',
    subtitle: 'EPUB e-books & audiobooks',
    badge: 'BUY EPUB',
    icon: 'reader-outline',
    url: `https://www.kobo.com/us/en/search?query=${query}`,
  });

  return platforms;
}
