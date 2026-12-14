import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_FILTER_OPTIONS,
  computeBookProgressPercent,
  filterBooks,
  sortBooks,
} from '../src/utils/catalog.ts';
import { getReadingPlatforms } from '../src/utils/platforms.ts';

const SAMPLE_BOOKS = [
  {
    id: 'shutter-island',
    title: 'Shutter Island',
    author: 'Dennis Lehane',
    bookYear: 2003,
    availability: 'preview',
    availabilityLabel: 'Curated Preview',
    synopsis: 'Marshal investigates Ashecliffe Hospital.',
    estimatedReadMinutes: 12,
    coverPalette: {
      primary: '#162433',
      secondary: '#2B4159',
      accent: '#E09F3E',
      badgeText: '#F8F4EC',
    },
    movie: {
      title: 'Shutter Island',
      releaseYear: 2010,
      director: 'Martin Scorsese',
      cast: ['Leonardo DiCaprio', 'Mark Ruffalo'],
      runtimeMinutes: 138,
      rating: 4.7,
      genres: ['Thriller', 'Mystery'],
      tagline: 'Some places never let you go.',
      adaptationNotes: 'Faithful adaptation.',
    },
    chapters: [{ id: '1', number: 1, title: 'Ch 1', paragraphs: ['Test'] }],
  },
  {
    id: 'do-androids-dream',
    title: 'Do Androids Dream of Electric Sheep?',
    author: 'Philip K. Dick',
    bookYear: 1968,
    availability: 'preview',
    availabilityLabel: 'Curated Preview',
    synopsis: 'Bounty hunter retires androids.',
    estimatedReadMinutes: 12,
    coverPalette: {
      primary: '#111927',
      secondary: '#1F3047',
      accent: '#38BDF8',
      badgeText: '#EFF6FF',
    },
    movie: {
      title: 'Blade Runner',
      releaseYear: 1982,
      director: 'Ridley Scott',
      cast: ['Harrison Ford', 'Rutger Hauer'],
      runtimeMinutes: 117,
      rating: 4.8,
      genres: ['Sci-Fi', 'Classic'],
      tagline: 'Man has made his match.',
      adaptationNotes: 'Noir classic.',
    },
    chapters: [{ id: '1', number: 1, title: 'Ch 1', paragraphs: ['Test'] }],
  },
  {
    id: 'jekyll-hyde',
    title: 'Dr. Jekyll and Mr. Hyde',
    author: 'Robert Louis Stevenson',
    bookYear: 1886,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis: 'Dual identity mystery in London.',
    estimatedReadMinutes: 100,
    coverPalette: {
      primary: '#261426',
      secondary: '#452445',
      accent: '#D4A373',
      badgeText: '#FBF5F0',
    },
    movie: {
      title: 'Dr. Jekyll and Mr. Hyde',
      releaseYear: 1941,
      director: 'Victor Fleming',
      cast: ['Spencer Tracy', 'Ingrid Bergman'],
      runtimeMinutes: 113,
      rating: 4.3,
      genres: ['Horror', 'Thriller', 'Classic'],
      tagline: 'Double life.',
      adaptationNotes: 'Classic film.',
    },
    chapters: [{ id: '1', number: 1, title: 'Ch 1', paragraphs: ['Test'] }],
  },
  {
    id: 'no-country',
    title: 'No Country for Old Men',
    author: 'Cormac McCarthy',
    bookYear: 2005,
    availability: 'preview',
    availabilityLabel: 'Curated Preview',
    synopsis: 'Desert chase.',
    estimatedReadMinutes: 11,
    coverPalette: {
      primary: '#2F261D',
      secondary: '#594533',
      accent: '#D87A3A',
      badgeText: '#FBF5EE',
    },
    movie: {
      title: 'No Country for Old Men',
      releaseYear: 2007,
      director: 'Joel & Ethan Coen',
      cast: ['Javier Bardem'],
      runtimeMinutes: 122,
      rating: 4.8,
      genres: ['Crime', 'Thriller'],
      tagline: 'No clean getaways.',
      adaptationNotes: 'Minimalist adaptation.',
    },
    chapters: [{ id: '1', number: 1, title: 'Ch 1', paragraphs: ['Test'] }],
  },
];

test('filterBooks matches by movie title, director, and cast', () => {
  const byMovieTitle = filterBooks(SAMPLE_BOOKS, {
    ...DEFAULT_FILTER_OPTIONS,
    query: 'blade runner',
  });
  assert.deepEqual(
    byMovieTitle.map((b) => b.id),
    ['do-androids-dream']
  );

  const byDirector = filterBooks(SAMPLE_BOOKS, {
    ...DEFAULT_FILTER_OPTIONS,
    query: 'scorsese',
  });
  assert.deepEqual(
    byDirector.map((b) => b.id),
    ['shutter-island']
  );
});

test('filterBooks filters by genre, era, rating, and availability', () => {
  const classicThrillers = filterBooks(SAMPLE_BOOKS, {
    ...DEFAULT_FILTER_OPTIONS,
    genre: 'Thriller',
    releaseEra: 'classic',
    availability: 'full',
  });
  assert.deepEqual(
    classicThrillers.map((b) => b.id),
    ['jekyll-hyde']
  );

  const topRated2000s = filterBooks(SAMPLE_BOOKS, {
    ...DEFAULT_FILTER_OPTIONS,
    releaseEra: '1990s_2000s',
    minRating: 4.5,
  });
  assert.deepEqual(
    topRated2000s.map((b) => b.id),
    ['no-country']
  );
});

test('sortBooks orders by rating, newest film, and title', () => {
  assert.equal(sortBooks(SAMPLE_BOOKS, 'newest_film')[0].id, 'shutter-island');
  assert.equal(sortBooks(SAMPLE_BOOKS, 'rating')[0].movie.rating, 4.8);
  assert.equal(sortBooks(SAMPLE_BOOKS, 'title')[0].id, 'do-androids-dream');
});

test('computeBookProgressPercent clamps bounds cleanly', () => {
  assert.equal(computeBookProgressPercent(0, 10, 0), 1);
  assert.equal(computeBookProgressPercent(4, 10, 0.5), 45);
  assert.equal(computeBookProgressPercent(9, 10, 1), 100);
  assert.equal(computeBookProgressPercent(0, 0, 0), 0);
});

test('bundled public-domain JSON files contain valid non-empty chapters', () => {
  const dir = path.resolve('src/data/publicDomain');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.equal(files.length, 7);

  for (const file of files) {
    const chapters = JSON.parse(
      fs.readFileSync(path.join(dir, file), 'utf8')
    );
    assert.ok(chapters.length >= 7, `${file} should have multiple chapters`);
    for (const ch of chapters) {
      assert.ok(ch.title.length > 0);
      assert.ok(ch.paragraphs.length > 0);
    }
  }
});

test('all 23 book and manga cover images exist in assets/covers', () => {
  const expectedIds = [
    'shutter-island',
    'great-gatsby',
    'dune',
    'frankenstein',
    'gone-girl',
    'jekyll-hyde',
    'no-country-for-old-men',
    'time-machine',
    'the-martian',
    'dorian-gray',
    'do-androids-dream',
    'call-of-the-wild',
    'twelve-years-a-slave',
    'hidden-figures',
    'into-the-wild',
    'catch-me-if-you-can',
    'wolf-of-wall-street',
    'manga-death-note',
    'manga-attack-on-titan',
    'manga-demon-slayer',
    'manga-jujutsu-kaisen',
    'manga-fullmetal-alchemist',
    'manga-chainsaw-man',
  ];
  for (const id of expectedIds) {
    const imgPath = path.resolve('assets/covers', `${id}.jpg`);
    assert.ok(fs.existsSync(imgPath), `Missing cover image: ${imgPath}`);
    assert.ok(fs.statSync(imgPath).size > 10_000, `Empty cover image: ${imgPath}`);
  }
});

test('getReadingPlatforms returns in-app reader, free borrow, and manga platforms', () => {
  const fullPlatforms = getReadingPlatforms(SAMPLE_BOOKS[2]);
  assert.equal(fullPlatforms[0].inApp, true);
  assert.ok(fullPlatforms.some((p) => p.id === 'openlibrary'));
  assert.ok(fullPlatforms.some((p) => p.id === 'libby'));
  assert.ok(fullPlatforms.some((p) => p.id === 'standardebooks'));
  assert.ok(fullPlatforms.some((p) => p.id === 'doab'));
  assert.ok(fullPlatforms.some((p) => p.id === 'librivox'));
  assert.ok(fullPlatforms.some((p) => p.id === 'kindle'));
  assert.ok(fullPlatforms.some((p) => p.id === 'flipkart'));
  assert.ok(fullPlatforms.some((p) => p.id === 'gutenberg'));

  const mangaPlatforms = getReadingPlatforms({
    ...SAMPLE_BOOKS[0],
    mediaType: 'manga',
  });
  assert.ok(mangaPlatforms.some((p) => p.id === 'mangaplus'));
  assert.ok(mangaPlatforms.some((p) => p.id === 'viz'));
});
