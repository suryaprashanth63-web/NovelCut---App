import callOfTheWildChapters from './publicDomain/call-of-the-wild.json';
import dorianGrayChapters from './publicDomain/dorian-gray.json';
import frankensteinChapters from './publicDomain/frankenstein.json';
import greatGatsbyChapters from './publicDomain/great-gatsby.json';
import jekyllHydeChapters from './publicDomain/jekyll-hyde.json';
import timeMachineChapters from './publicDomain/time-machine.json';
import { CURATED_MANGA } from './mangaCatalog';
import { MODERN_PREVIEW_BOOKS } from './modernPreviews';
import { TRUE_STORY_BOOKS } from './trueStoryBooks';
import type { Book, Chapter, Genre } from '../types/book';

export const ALL_GENRES: Genre[] = [
  'True Story',
  'Thriller',
  'Sci-Fi',
  'Drama',
  'Horror',
  'Mystery',
  'Crime',
  'Adventure',
  'Classic',
];

const PUBLIC_DOMAIN_BOOKS: Book[] = [
  {
    id: 'great-gatsby',
    source: 'curated',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    authorKey: 'OL27349A',
    authorBio:
      'F. Scott Fitzgerald (1896–1940) was an American novelist and chronicler of the Jazz Age, celebrated for lyrical masterpieces including This Side of Paradise, The Great Gatsby, and Tender Is the Night.',
    bookYear: 1925,
    originCountry: 'United States',
    publisher: 'Charles Scribner’s Sons',
    pageCount: 185,
    language: 'English',
    gutenbergId: 64317,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis:
      'Midwesterner Nick Carraway rents a modest cottage on Long Island next to the opulent mansion of Jay Gatsby, a mysterious millionaire throwing lavish Jazz Age parties in pursuit of a lost love.',
    estimatedReadMinutes: 190,
    rating: 4.5,
    genres: ['Drama', 'Classic'],
    coverPalette: {
      primary: '#162825',
      secondary: '#24423C',
      accent: '#C4893B',
      badgeText: '#FAF6EB',
    },
    movie: {
      title: 'The Great Gatsby',
      releaseYear: 2013,
      director: 'Baz Luhrmann',
      cast: ['Leonardo DiCaprio', 'Carey Mulligan', 'Tobey Maguire'],
      runtimeMinutes: 143,
      rating: 4.5,
      genres: ['Drama', 'Classic'],
      tagline: 'Can’t repeat the past? Why, of course you can!',
      imdbId: 'tt1343092',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BMTkxNTk1ODcxNl5BMl5BanBnXkFtZTcwMDI1OTMzOQ@@._V1_UX500_.jpg',
      adaptationNotes:
        'Luhrmann’s 2013 spectacle mirrors the feverish excess of Gatsby’s West Egg parties with modern music and 3D camera sweeps, while Fitzgerald’s original prose delivers razor-sharp melancholy and lyrical restraint.',
      spoilerDiff:
        'The 2013 film frames the story inside Nick Carraway’s sanatorium therapy sessions—an invention by Luhrmann that does not exist in Fitzgerald’s novel, where Nick quietly returns to the Midwest.',
    },
    movies: [
      {
        title: 'The Great Gatsby',
        releaseYear: 2013,
        director: 'Baz Luhrmann',
        cast: ['Leonardo DiCaprio', 'Carey Mulligan', 'Tobey Maguire'],
        runtimeMinutes: 143,
        rating: 4.5,
        genres: ['Drama', 'Classic'],
        tagline: 'Can’t repeat the past? Why, of course you can!',
        imdbId: 'tt1343092',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMTkxNTk1ODcxNl5BMl5BanBnXkFtZTcwMDI1OTMzOQ@@._V1_UX500_.jpg',
        adaptationNotes:
          'Opulent 2013 adaptation starring Leonardo DiCaprio as Jay Gatsby.',
      },
      {
        title: 'The Great Gatsby',
        releaseYear: 1974,
        director: 'Jack Clayton',
        cast: ['Robert Redford', 'Mia Farrow', 'Sam Waterston'],
        runtimeMinutes: 144,
        rating: 4.2,
        genres: ['Drama', 'Classic'],
        tagline: 'Everything is possible in the Jazz Age.',
        imdbId: 'tt0071577',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BNjYyNDhkNTgtZGIxOS00MWFmLTg3OTktNTg0ZjRmMzc4ZDVkXkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes:
          'Francis Ford Coppola scripted this classic 1974 adaptation starring Robert Redford.',
      },
    ],
    chapters: greatGatsbyChapters as Chapter[],
  },
  {
    id: 'frankenstein',
    source: 'curated',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    authorKey: 'OL25342A',
    authorBio:
      'Mary Shelley (1797–1851) was an English novelist who began writing Frankenstein at age eighteen during a stormy summer near Lake Geneva in 1816, pioneering modern science fiction and Gothic horror.',
    bookYear: 1818,
    originCountry: 'United Kingdom / Switzerland',
    publisher: 'Lackington, Hughes, Harding, Mavor & Jones',
    pageCount: 240,
    language: 'English',
    gutenbergId: 84,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis:
      'Ambitious scientist Victor Frankenstein stitches together life in a secret laboratory, only to abandon his intelligent, agonized creation—sparking a tragic pursuit from Geneva to the Arctic ice.',
    estimatedReadMinutes: 295,
    rating: 4.7,
    genres: ['Horror', 'Sci-Fi', 'Classic'],
    coverPalette: {
      primary: '#1B2028',
      secondary: '#2D3744',
      accent: '#C4893B',
      badgeText: '#F2F7F5',
    },
    movie: {
      title: 'Frankenstein',
      releaseYear: 1931,
      director: 'James Whale',
      cast: ['Boris Karloff', 'Colin Clive', 'Mae Clarke'],
      runtimeMinutes: 70,
      rating: 4.7,
      genres: ['Horror', 'Sci-Fi', 'Classic'],
      tagline: 'The man who made a monster.',
      imdbId: 'tt0021884',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BMTQ0Njc1MjM0OF5BMl5BanBnXkFtZTgwNTY2NTUyMjE@._V1_UX500_.jpg',
      adaptationNotes:
        'While James Whale’s iconic 1931 film turned the Creature into a mostly mute, tragic figure with neck bolts, Mary Shelley’s novel makes the Creature extraordinarily articulate, literary, and haunted by rejection.',
      spoilerDiff:
        'The 1931 movie swaps Victor’s assistant Fritz into a "criminal brain" subplot and ends with villagers burning a windmill; Shelley’s novel ends on an Arctic ship where the Creature mourns Victor’s death and vanishes into the ice.',
    },
    movies: [
      {
        title: 'Frankenstein',
        releaseYear: 1931,
        director: 'James Whale',
        cast: ['Boris Karloff', 'Colin Clive', 'Mae Clarke'],
        runtimeMinutes: 70,
        rating: 4.7,
        genres: ['Horror', 'Sci-Fi', 'Classic'],
        tagline: 'The man who made a monster.',
        imdbId: 'tt0021884',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMTQ0Njc1MjM0OF5BMl5BanBnXkFtZTgwNTY2NTUyMjE@._V1_UX500_.jpg',
        adaptationNotes: 'Landmark 1931 Universal monster classic.',
      },
      {
        title: "Mary Shelley's Frankenstein",
        releaseYear: 1994,
        director: 'Kenneth Branagh',
        cast: ['Robert De Niro', 'Kenneth Branagh', 'Helena Bonham Carter'],
        runtimeMinutes: 123,
        rating: 4.2,
        genres: ['Horror', 'Drama'],
        tagline: 'Be warned. It is alive.',
        imdbId: 'tt0109836',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMGQ2MWNjYWMtYmUxMy00MmMzLThhOTktMTc4MjRiOTM0N2VmXkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes:
          'Restores the Arctic framing narrative and the articulate Creature from Mary Shelley’s novel.',
      },
      {
        title: 'Frankenstein',
        releaseYear: 2025,
        director: 'Guillermo del Toro',
        cast: ['Oscar Isaac', 'Jacob Elordi', 'Mia Goth'],
        runtimeMinutes: 145,
        rating: 4.5,
        genres: ['Horror', 'Drama'],
        tagline: 'Only monsters play God.',
        imdbId: 'tt1312221',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BYzYzNDYxMTQtMTU4OS00MTdlLThhMTQtZjI4NGJmMTZmNmRiXkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes: 'Guillermo del Toro’s Gothic reimagining starring Oscar Isaac and Jacob Elordi.',
      },
    ],
    chapters: frankensteinChapters as Chapter[],
  },
  {
    id: 'jekyll-hyde',
    source: 'curated',
    title: 'Dr. Jekyll and Mr. Hyde',
    author: 'Robert Louis Stevenson',
    authorKey: 'OL25963A',
    authorBio:
      'Robert Louis Stevenson (1850–1894) was a Scottish novelist, poet, and travel writer famous for Treasure Island, Kidnapped, and Strange Case of Dr Jekyll and Mr Hyde.',
    bookYear: 1886,
    originCountry: 'United Kingdom (Scotland / London)',
    publisher: 'Longmans, Green & Co.',
    pageCount: 130,
    language: 'English',
    gutenbergId: 43,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis:
      'London lawyer Gabriel Utterson investigates the unsettling bond between his respected friend Dr. Henry Jekyll and a sinister, violent figure named Edward Hyde who holds the key to Jekyll’s estate.',
    estimatedReadMinutes: 100,
    rating: 4.3,
    genres: ['Horror', 'Thriller', 'Mystery', 'Classic'],
    coverPalette: {
      primary: '#261426',
      secondary: '#452445',
      accent: '#C4893B',
      badgeText: '#FBF5F0',
    },
    movie: {
      title: 'Dr. Jekyll and Mr. Hyde',
      releaseYear: 1941,
      director: 'Victor Fleming',
      cast: ['Spencer Tracy', 'Ingrid Bergman', 'Lana Turner'],
      runtimeMinutes: 113,
      rating: 4.3,
      genres: ['Horror', 'Thriller', 'Mystery', 'Classic'],
      tagline: 'Every man has a double life.',
      imdbId: 'tt0033553',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BZGRhYjM3NzYtNGJkZi00YjVkLTkxNTQtYTllZjMxOTIxZTQ3XkEyXkFqcGc@._V1_UX500_.jpg',
      adaptationNotes:
        'Because pop culture spoiled the twist over a century ago, film adaptations show Jekyll’s transformation early; Stevenson’s original novella instead unfolds as a fog-shrouded detective mystery told from Utterson’s perspective.',
      spoilerDiff:
        'The 1941 film invents romantic subplots (Ivy & Beatrix) and shows Hyde’s face early, whereas Stevenson keeps Jekyll and Hyde’s identity secret until Dr. Lanyon’s posthumous letter in Chapter 9.',
    },
    movies: [
      {
        title: 'Dr. Jekyll and Mr. Hyde',
        releaseYear: 1941,
        director: 'Victor Fleming',
        cast: ['Spencer Tracy', 'Ingrid Bergman', 'Lana Turner'],
        runtimeMinutes: 113,
        rating: 4.3,
        genres: ['Horror', 'Thriller', 'Classic'],
        tagline: 'Every man has a double life.',
        imdbId: 'tt0033553',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BZGRhYjM3NzYtNGJkZi00YjVkLTkxNTQtYTllZjMxOTIxZTQ3XkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes: 'Classic MGM adaptation starring Spencer Tracy and Ingrid Bergman.',
      },
      {
        title: 'Dr. Jekyll and Mr. Hyde',
        releaseYear: 1931,
        director: 'Rouben Mamoulian',
        cast: ['Fredric March', 'Miriam Hopkins'],
        runtimeMinutes: 98,
        rating: 4.5,
        genres: ['Horror', 'Classic'],
        tagline: 'Oscar-winning pre-Code classic.',
        imdbId: 'tt0022835',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BZDhkMzg3YWQtM2VhZS00NzVlLWJhNjMtMDU5MzA2ZjQzMGQwXkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes: 'Fredric March won an Academy Award for his dual transformation.',
      },
    ],
    chapters: jekyllHydeChapters as Chapter[],
  },
  {
    id: 'time-machine',
    source: 'curated',
    title: 'The Time Machine',
    author: 'H.G. Wells',
    authorKey: 'OL13066A',
    authorBio:
      'H.G. Wells (1866–1946) was an English writer regarded as a father of science fiction, penning The Time Machine, The War of the Worlds, The Invisible Man, and The Island of Doctor Moreau.',
    bookYear: 1895,
    originCountry: 'United Kingdom',
    publisher: 'William Heinemann',
    pageCount: 120,
    language: 'English',
    gutenbergId: 35,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis:
      'A Victorian inventor builds a brass-and-quartz machine capable of traveling forward through centuries, landing in the year 802,701 AD to uncover the eerie divide between the gentle Eloi and subterranean Morlocks.',
    estimatedReadMinutes: 125,
    rating: 4.4,
    genres: ['Sci-Fi', 'Adventure', 'Classic'],
    coverPalette: {
      primary: '#1E2749',
      secondary: '#30343F',
      accent: '#C4893B',
      badgeText: '#FAF7F2',
    },
    movie: {
      title: 'The Time Machine',
      releaseYear: 1960,
      director: 'George Pal',
      cast: ['Rod Taylor', 'Alan Young', 'Yvette Mimieux'],
      runtimeMinutes: 103,
      rating: 4.4,
      genres: ['Sci-Fi', 'Adventure', 'Classic'],
      tagline: 'Forward into the year 802,701!',
      imdbId: 'tt0054387',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BMjc1OTFhNjMtZmY1YS00MjhiLWFhZDEtOTQ3NTFlZDAwY2Y2XkEyXkFqcGc@._V1_UX500_.jpg',
      adaptationNotes:
        'George Pal’s 1960 Oscar-winning classic brings the Victorian time sled to life in Technicolor, while Wells’s original novella extends even further—all the way to a dying red sun at the end of Earth’s history.',
      spoilerDiff:
        'In the 1960 film, the Time Traveller returns to 802,701 AD to rebuild society with Weena; in Wells’s novel, Weena perishes in the forest fire and the Traveller vanishes forever on his second expedition.',
    },
    movies: [
      {
        title: 'The Time Machine',
        releaseYear: 1960,
        director: 'George Pal',
        cast: ['Rod Taylor', 'Alan Young', 'Yvette Mimieux'],
        runtimeMinutes: 103,
        rating: 4.4,
        genres: ['Sci-Fi', 'Adventure', 'Classic'],
        tagline: 'Forward into the year 802,701!',
        imdbId: 'tt0054387',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BMjc1OTFhNjMtZmY1YS00MjhiLWFhZDEtOTQ3NTFlZDAwY2Y2XkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes: 'Oscar-winning 1960 George Pal sci-fi classic.',
      },
      {
        title: 'The Time Machine',
        releaseYear: 2002,
        director: 'Simon Wells',
        cast: ['Guy Pearce', 'Samantha Mumba', 'Jeremy Irons'],
        runtimeMinutes: 96,
        rating: 4.0,
        genres: ['Sci-Fi', 'Adventure'],
        tagline: 'The greatest adventure of all time.',
        imdbId: 'tt0268695',
        posterUrl:
          'https://m.media-amazon.com/images/M/MV5BZjRiMTdjNmEtOGJjNy00ZjA1LTlkNzktNzc0NzMxNTY0OGE5XkEyXkFqcGc@._V1_UX500_.jpg',
        adaptationNotes: 'Directed by H.G. Wells’s great-grandson Simon Wells.',
      },
    ],
    chapters: timeMachineChapters as Chapter[],
  },
  {
    id: 'dorian-gray',
    source: 'curated',
    title: 'The Picture of Dorian Gray',
    author: 'Oscar Wilde',
    authorKey: 'OL20646A',
    authorBio:
      'Oscar Wilde (1854–1900) was an Irish poet, playwright, and novelist celebrated for his razor-sharp wit in The Importance of Being Earnest and his sole novel, The Picture of Dorian Gray.',
    bookYear: 1890,
    originCountry: 'United Kingdom / Ireland',
    publisher: 'Ward, Lock and Company',
    pageCount: 246,
    language: 'English',
    gutenbergId: 174,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis:
      'Young aristocrat Dorian Gray wishes that his painted portrait would bear the weight of age and corruption in his place—and discovers his reckless wish has been granted.',
    estimatedReadMinutes: 310,
    rating: 4.5,
    genres: ['Drama', 'Horror', 'Classic'],
    coverPalette: {
      primary: '#3A1518',
      secondary: '#5E2328',
      accent: '#C4893B',
      badgeText: '#FDF7F2',
    },
    movie: {
      title: 'The Picture of Dorian Gray',
      releaseYear: 1945,
      director: 'Albert Lewin',
      cast: ['Hurd Hatfield', 'George Sanders', 'Angela Lansbury'],
      runtimeMinutes: 110,
      rating: 4.5,
      genres: ['Drama', 'Horror', 'Classic'],
      tagline: 'The story of a man who sold his soul for eternal youth.',
      imdbId: 'tt0037988',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BN2RjMGQ5YzYtNWZjZi00MzIyLWE2YzQtMGVlMTU2MGMyZWY2XkEyXkFqcGc@._V1_UX500_.jpg',
      adaptationNotes:
        'The 1945 film memorably cuts from crisp black-and-white to vivid Technicolor only to reveal the decaying painting; Wilde’s novel pairs that Gothic dread with sparkling, razor-edged Victorian epigrams.',
    },
    chapters: dorianGrayChapters as Chapter[],
  },
  {
    id: 'call-of-the-wild',
    source: 'curated',
    title: 'The Call of the Wild',
    author: 'Jack London',
    authorKey: 'OL44633A',
    authorBio:
      'Jack London (1876–1916) was an American novelist and adventurer who drew on his experiences during the 1897 Klondike Gold Rush to write The Call of the Wild and White Fang.',
    bookYear: 1903,
    originCountry: 'United States',
    publisher: 'Macmillan',
    pageCount: 128,
    language: 'English',
    gutenbergId: 215,
    availability: 'full',
    availabilityLabel: 'Full Public Domain Book',
    synopsis:
      'Stolen from his comfortable California ranch and sold into the Klondike Gold Rush as a sled dog, Buck awakens his ancestral instincts across the frozen Yukon wilderness.',
    estimatedReadMinutes: 125,
    rating: 4.1,
    genres: ['Adventure', 'Drama', 'Classic'],
    coverPalette: {
      primary: '#1E3A4C',
      secondary: '#2E556E',
      accent: '#C4893B',
      badgeText: '#F4F8FA',
    },
    movie: {
      title: 'The Call of the Wild',
      releaseYear: 2020,
      director: 'Chris Sanders',
      cast: ['Harrison Ford', 'Omar Sy', 'Dan Stevens'],
      runtimeMinutes: 100,
      rating: 4.1,
      genres: ['Adventure', 'Drama', 'Classic'],
      tagline: 'Based on the legendary novel.',
      imdbId: 'tt7504726',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BYTNmNTBlYzUtNTFiNS00YmY4LWJiMWYtZTlmNmY3ODFlMTUxXkEyXkFqcGc@._V1_UX500_.jpg',
      adaptationNotes:
        'While the 2020 film softens the story into a family-friendly adventure starring Harrison Ford as John Thornton, Jack London’s original prose is raw, unsentimental, and fiercely primal.',
    },
    chapters: callOfTheWildChapters as Chapter[],
  },
];

export const BOOKS: Book[] = [
  MODERN_PREVIEW_BOOKS[0], // Shutter Island
  TRUE_STORY_BOOKS[0], // Twelve Years a Slave (True Story)
  PUBLIC_DOMAIN_BOOKS[0], // The Great Gatsby
  TRUE_STORY_BOOKS[1], // Hidden Figures (True Story)
  MODERN_PREVIEW_BOOKS[1], // Dune
  PUBLIC_DOMAIN_BOOKS[1], // Frankenstein
  TRUE_STORY_BOOKS[2], // Into the Wild (True Story)
  MODERN_PREVIEW_BOOKS[2], // Gone Girl
  PUBLIC_DOMAIN_BOOKS[2], // Dr. Jekyll and Mr. Hyde
  TRUE_STORY_BOOKS[3], // Catch Me If You Can (True Story)
  MODERN_PREVIEW_BOOKS[3], // No Country for Old Men
  PUBLIC_DOMAIN_BOOKS[3], // The Time Machine
  TRUE_STORY_BOOKS[4], // The Wolf of Wall Street (True Story)
  MODERN_PREVIEW_BOOKS[4], // The Martian
  PUBLIC_DOMAIN_BOOKS[4], // The Picture of Dorian Gray
  MODERN_PREVIEW_BOOKS[5], // Do Androids Dream of Electric Sheep?
  PUBLIC_DOMAIN_BOOKS[5], // The Call of the Wild
];

export const ALL_ITEMS: Book[] = [...BOOKS, ...CURATED_MANGA];

export { CURATED_MANGA, TRUE_STORY_BOOKS };

export function getBookById(id: string): Book | undefined {
  return ALL_ITEMS.find((b) => b.id === id);
}
