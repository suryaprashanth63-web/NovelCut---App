import twelveYearsChapters from './publicDomain/twelve-years-a-slave.json';
import type { Book, Chapter } from '../types/book';

export const TRUE_STORY_BOOKS: Book[] = [
  {
    id: 'twelve-years-a-slave',
    source: 'curated',
    isTrueStory: true,
    title: 'Twelve Years a Slave',
    author: 'Solomon Northup',
    authorKey: 'OL39732A',
    authorBio:
      'Solomon Northup (1807/1808 – c. 1863) was an American abolitionist and violinist born a free man in New York, kidnapped in 1841, and enslaved in Louisiana for twelve years before regaining his freedom and publishing his memoir.',
    bookYear: 1853,
    originCountry: 'United States (Auburn, NY)',
    publisher: 'Derby and Miller (Public Domain)',
    pageCount: 336,
    language: 'English',
    availability: 'full',
    availabilityLabel: 'True Story · Free Full Book',
    gutenbergId: 45631,
    synopsis:
      'The true firsthand memoir of Solomon Northup, a free Black citizen and musician from Saratoga Springs lured to Washington, D.C. in 1841, drugged, sold into slavery in Louisiana, and reunited with his family twelve years later.',
    estimatedReadMinutes: 260,
    rating: 4.8,
    genres: ['True Story', 'Drama', 'Classic'],
    coverPalette: {
      primary: '#0F3B57',
      secondary: '#1C5B82',
      accent: '#C4893B',
      badgeText: '#FAF6EE',
    },
    movie: {
      title: '12 Years a Slave',
      releaseYear: 2013,
      director: 'Steve McQueen',
      cast: ['Chiwetel Ejiofor', 'Michael Fassbender', 'Lupita Nyong’o'],
      runtimeMinutes: 134,
      rating: 4.8,
      genres: ['True Story', 'Drama'],
      tagline: 'The extraordinary true story of Solomon Northup.',
      imdbId: 'tt2024544',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BMjExMTEzODkyN15BMl5BanBnXkFtZTcwNTU4NTc4OQ@@._V1_UX500_.jpg',
      adaptationNotes:
        'Steve McQueen’s Academy Award-winning Best Picture follows Northup’s 1853 memoir closely—preserving real names like Bass, Ford, and Patsey while rendering Northup’s internal endurance through long, unbroken shots.',
      spoilerDiff:
        'Northup’s written memoir spends richer chapters documenting everyday survival crafts, sugar-plantation engineering, and how his rescue letters were finally smuggled north to Saratoga.',
    },
    chapters: twelveYearsChapters as Chapter[],
  },
  {
    id: 'hidden-figures',
    source: 'curated',
    isTrueStory: true,
    title: 'Hidden Figures',
    author: 'Margot Lee Shetterly',
    authorKey: 'OL7478239A',
    authorBio:
      'Margot Lee Shetterly (born 1969 in Hampton, Virginia) is an American non-fiction writer and founder of The Human Computer Project, chronicling the Black women mathematicians at NASA.',
    bookYear: 2016,
    originCountry: 'United States',
    publisher: 'William Morrow / HarperCollins',
    pageCount: 368,
    language: 'English',
    availability: 'preview',
    availabilityLabel: 'True Story · Curated Preview',
    synopsis:
      'Before modern computers existed, a remarkable group of African American female mathematicians at NASA’s Langley Research Center—Katherine Johnson, Dorothy Vaughan, and Mary Jackson—calculated the orbital trajectories that launched America into space.',
    estimatedReadMinutes: 11,
    rating: 4.7,
    genres: ['True Story', 'Drama'],
    coverPalette: {
      primary: '#233B4D',
      secondary: '#3C5E78',
      accent: '#C4893B',
      badgeText: '#FAF6EE',
    },
    movie: {
      title: 'Hidden Figures',
      releaseYear: 2016,
      director: 'Theodore Melfi',
      cast: ['Taraji P. Henson', 'Octavia Spencer', 'Janelle Monáe'],
      runtimeMinutes: 127,
      rating: 4.7,
      genres: ['True Story', 'Drama'],
      tagline: 'Meet the women you didn’t know were behind the mission.',
      imdbId: 'tt4846340',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BY2RhNDRhNzctZTllMy00NTc2LWJjZmUtMzg3MTNiNjhhODMxXkEyXkFqcGc@._V1_UX500_.jpg',
      adaptationNotes:
        'Theodore Melfi’s crowd-pleasing film centers tightly on the 1961–1962 Mercury race, whereas Shetterly’s deeply researched book spans decades from World War II aeronautics to Apollo 11.',
      spoilerDiff:
        'In real life—detailed in Shetterly’s book—Katherine Johnson had already worked alongside integrated engineering teams for years, and Langley’s West Area Computing unit included dozens more brilliant women including Christine Darden.',
    },
    chapters: [
      {
        id: 'hidden-figures-ch-1',
        number: 1,
        title: 'Preview I · Human Computers at Langley',
        paragraphs: [
          'Editorial Companion Note: Hidden Figures (2016) by Margot Lee Shetterly is a copyrighted non-fiction history. Borrow or buy the full licensed edition under Where to Read.',
          'During World War II, Hampton, Virginia became a nerve center for aeronautical breakthroughs. Faced with urgent aircraft testing demands, NASA’s predecessor—NACA—opened its doors to women mathematicians armed with mechanical calculators, slide rules, and pencils.',
          'Working in the segregated West Area Computing office, Katherine Johnson, Dorothy Vaughan, and Mary Jackson checked wing-lift equations and supersonic flight logs with precision that astronauts trusted with their lives.',
        ],
      },
      {
        id: 'hidden-figures-ch-2',
        number: 2,
        title: 'Preview II · Checking the Orbit Numbers',
        paragraphs: [
          'When IBM mainframes began automating calculations for John Glenn’s Friendship 7 orbital flight, the stakes were historic: a fraction-of-a-degree error in reentry coordinates meant missing recovery ships entirely.',
          'Shetterly’s narrative shows how intellectual rigor, quiet persistence, and community solidarity helped reshape American aerospace history from the inside out.',
        ],
      },
    ],
  },
  {
    id: 'into-the-wild',
    source: 'curated',
    isTrueStory: true,
    title: 'Into the Wild',
    author: 'Jon Krakauer',
    authorKey: 'OL237257A',
    authorBio:
      'Jon Krakauer (born 1954) is an American writer and mountaineer renowned for gripping true-event narratives including Into the Wild, Into Thin Air, and Under the Banner of Heaven.',
    bookYear: 1996,
    originCountry: 'United States',
    publisher: 'Villard / Anchor Books',
    pageCount: 224,
    language: 'English',
    availability: 'preview',
    availabilityLabel: 'True Story · Curated Preview',
    synopsis:
      'In April 1992, Christopher McCandless—a promising young Emory graduate from a comfortable family—gave away his savings, burned his cash, and hitchhiked alone into the Alaskan wilderness along the Stampede Trail.',
    estimatedReadMinutes: 10,
    rating: 4.6,
    genres: ['True Story', 'Adventure', 'Drama'],
    coverPalette: {
      primary: '#2C4A47',
      secondary: '#456D69',
      accent: '#C4893B',
      badgeText: '#FAF6EE',
    },
    movie: {
      title: 'Into the Wild',
      releaseYear: 2007,
      director: 'Sean Penn',
      cast: ['Emile Hirsch', 'Marcia Gay Harden', 'Hal Holbrook'],
      runtimeMinutes: 148,
      rating: 4.6,
      genres: ['True Story', 'Adventure', 'Drama'],
      tagline: 'Into the wild.',
      imdbId: 'tt0758758',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BNTgwZTJhNWMtNzVjMy00YzQzLWI4MTAtYmJhOGQ5ZmQ3MDM0XkEyXkFqcGc@._V1_UX500_.jpg',
      adaptationNotes:
        'Sean Penn’s 2007 film—scored by Eddie Vedder—tracks McCandless’s cross-country odyssey chronologically against his Alaskan isolation, whereas Krakauer’s investigative book weaves in letters, journal entries, and Krakauer’s own youth.',
      spoilerDiff:
        'Krakauer spends dedicated chapters examining the exact botanical mystery around the wild potato seeds near Bus 142 and comparing McCandless to earlier Arctic explorers.',
    },
    chapters: [
      {
        id: 'into-the-wild-ch-1',
        number: 1,
        title: 'Preview I · The Stampede Trail',
        paragraphs: [
          'Editorial Companion Note: Into the Wild (1996) by Jon Krakauer is a copyrighted non-fiction narrative. Tap Where to Read to borrow or buy the full book.',
          'Early on an April morning outside Fairbanks, electrician Jim Gallien picks up a polite young hitchhiker calling himself Alex, carrying little more than a small rifle, a bag of rice, and worn hiking boots.',
          'Gallien tries to warn him about the frozen Teklanika River and how harshly the interior treats unprepared travelers—yet Alex insists he only needs a drop-off at the snowy edge of the Stampede Trail.',
        ],
      },
      {
        id: 'into-the-wild-ch-2',
        number: 2,
        title: 'Preview II · Bus 142 & the Journal',
        paragraphs: [
          'Four months later, moose hunters stumble upon an abandoned Fairbanks City Transit bus converted into a backcountry shelter—and a haunting trail of photographs, underscored books by Tolstoy and Thoreau, and sparse daily logs.',
          'Krakauer reconstructs every stop McCandless made across Arizona, South Dakota, and California to understand what drew him beyond the map.',
        ],
      },
    ],
  },
  {
    id: 'catch-me-if-you-can',
    source: 'curated',
    isTrueStory: true,
    title: 'Catch Me If You Can',
    author: 'Frank Abagnale',
    authorKey: 'OL2629745A',
    authorBio:
      'Frank W. Abagnale Jr. (born 1948) wrote his bestselling 1980 memoir with Stan Redding recounting his teenage check-forgery and impersonation escapades before becoming a security consultant.',
    bookYear: 1980,
    originCountry: 'United States',
    publisher: 'Grosset & Dunlap / Broadway',
    pageCount: 288,
    language: 'English',
    availability: 'preview',
    availabilityLabel: 'True Story · Curated Preview',
    synopsis:
      'Running away from home at sixteen, Frank Abagnale Jr. used forged checks, sharp tailoring, and sheer nerve to pose as a Pan Am pilot, a hospital pediatrician, and an assistant attorney general before an FBI cat-and-mouse pursuit caught up with him.',
    estimatedReadMinutes: 10,
    rating: 4.6,
    genres: ['True Story', 'Crime', 'Drama'],
    coverPalette: {
      primary: '#7B1E1E',
      secondary: '#A62C2C',
      accent: '#C4893B',
      badgeText: '#FAF6EE',
    },
    movie: {
      title: 'Catch Me If You Can',
      releaseYear: 2002,
      director: 'Steven Spielberg',
      cast: ['Leonardo DiCaprio', 'Tom Hanks', 'Christopher Walken'],
      runtimeMinutes: 141,
      rating: 4.7,
      genres: ['True Story', 'Crime', 'Drama'],
      tagline: 'The true story of a real fake.',
      imdbId: 'tt0264464',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BMTY5MzYzNjc5NV5BMl5BanBnXkFtZTYwNTUyNTc2._V1_UX500_.jpg',
      adaptationNotes:
        'Spielberg’s stylish 2002 film turns the pursuit into an emotional father-figure dynamic between Leonardo DiCaprio’s Frank and Tom Hanks’s Carl Hanratty.',
      spoilerDiff:
        'The book includes far wilder international escapes—including sneaking off a plane via its galley hatch—while historians later noted several episodes in the 1980 memoir were heavily embellished.',
    },
    chapters: [
      {
        id: 'catch-me-ch-1',
        number: 1,
        title: 'Preview I · Sixteen and Airborne',
        paragraphs: [
          'Editorial Companion Note: Catch Me If You Can (1980) by Frank W. Abagnale with Stan Redding is a copyrighted memoir. Open Where to Read to borrow or buy the full book.',
          'Starting with nothing more than a fountain pen and an overdrawn checking account in New York, teenage Frank realizes how rarely anyone questions a confident smile paired with an airline uniform.',
          'By talking his way into Pan Am’s deadhead flight privileges, he turns airports, hotel lobbies, and bank teller windows across dozens of states into his personal playground.',
        ],
      },
      {
        id: 'catch-me-ch-2',
        number: 2,
        title: 'Preview II · Chased Across Borders',
        paragraphs: [
          'As bad checks accumulate into millions, federal investigators begin spotting patterns in routing numbers and counterfeit payroll drafts—setting off an international chase stretching from Atlanta to Montpellier.',
        ],
      },
    ],
  },
  {
    id: 'wolf-of-wall-street',
    source: 'curated',
    isTrueStory: true,
    title: 'The Wolf of Wall Street',
    author: 'Jordan Belfort',
    authorKey: 'OL2793341A',
    authorBio:
      'Jordan Belfort (born 1962 in the Bronx, New York) is an American author and former stockbroker whose 2007 memoir chronicled the rise and collapse of Stratton Oakmont in the 1990s.',
    bookYear: 2007,
    originCountry: 'United States',
    publisher: 'Bantam Books',
    pageCount: 528,
    language: 'English',
    availability: 'preview',
    availabilityLabel: 'True Story · Curated Preview',
    synopsis:
      'Jordan Belfort’s unfiltered memoir charts how an ambitious young broker turned a Long Island penny-stock boiler room—Stratton Oakmont—into a multi-million-dollar Wall Street storm that ended in an FBI indictment and federal prison.',
    estimatedReadMinutes: 11,
    rating: 4.5,
    genres: ['True Story', 'Crime', 'Drama'],
    coverPalette: {
      primary: '#8A5A00',
      secondary: '#B87A08',
      accent: '#1E1E24',
      badgeText: '#FFFDF7',
    },
    movie: {
      title: 'The Wolf of Wall Street',
      releaseYear: 2013,
      director: 'Martin Scorsese',
      cast: ['Leonardo DiCaprio', 'Jonah Hill', 'Margot Robbie'],
      runtimeMinutes: 180,
      rating: 4.7,
      genres: ['True Story', 'Crime', 'Drama'],
      tagline: 'Earn. Spend. Party.',
      imdbId: 'tt0993846',
      posterUrl:
        'https://m.media-amazon.com/images/M/MV5BMjIxMjgxNTk0MF5BMl5BanBnXkFtZTgwNjIyOTg2MDE@._V1_UX500_.jpg',
      adaptationNotes:
        'Scorsese and Leonardo DiCaprio leaned into dark, breathless satire over three hours, capturing Stratton Oakmont’s manic trading floor and Swiss banking schemes almost beat for beat from Belfort’s memoir.',
      spoilerDiff:
        'The book includes a real cameo of Belfort’s subsequent sequel Catching the Wolf of Wall Street, detailing his post-arrest cooperation and sentencing.',
    },
    chapters: [
      {
        id: 'wolf-ch-1',
        number: 1,
        title: 'Preview I · From Penny Stocks to Stratton Oakmont',
        paragraphs: [
          'Editorial Companion Note: The Wolf of Wall Street (2007) by Jordan Belfort is a copyrighted memoir. Borrow on Open Library or buy via Kindle / Flipkart under Where to Read.',
          'After losing his first Wall Street job on the Black Monday crash of 1987, Jordan Belfort lands in a rundown Long Island strip-mall brokerage pitching speculative penny stocks over the phone.',
          'Realizing that high-pressure sales scripts could move blue-chip illusions as easily as penny shares, he launches Stratton Oakmont—turning suburban brokers into overnight high-rollers under federal scrutiny.',
        ],
      },
      {
        id: 'wolf-ch-2',
        number: 2,
        title: 'Preview II · Swiss Accounts & The Net Tightens',
        paragraphs: [
          'With the SEC and FBI closing in on manipulated IPOs, Belfort attempts to smuggle millions into a Geneva bank vault—only for a yacht storm off Italy and nervous accomplices to unravel the empire.',
        ],
      },
    ],
  },
];
