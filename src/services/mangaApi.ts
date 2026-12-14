import type { AuthorSummary, Book } from '../types/book';

const ANILIST_ENDPOINT = 'https://graphql.anilist.co';

const MANGA_PALETTE = {
  primary: '#1E1D2B',
  secondary: '#36334D',
  accent: '#C4893B',
  badgeText: '#FAF6EE',
};

interface AniListStaffEdge {
  role?: string;
  node?: {
    id: number;
    name?: { full?: string };
    image?: { large?: string };
    description?: string;
  };
}

interface AniListRelationEdge {
  relationType?: string;
  node?: {
    type?: string;
    title?: { english?: string; romaji?: string };
    coverImage?: { large?: string; extraLarge?: string };
    seasonYear?: number;
    episodes?: number;
    studios?: { nodes?: { name?: string }[] };
  };
}

interface AniListMedia {
  id: number;
  title?: { english?: string; romaji?: string };
  coverImage?: { large?: string; extraLarge?: string };
  chapters?: number;
  volumes?: number;
  averageScore?: number;
  genres?: string[];
  startDate?: { year?: number };
  description?: string;
  siteUrl?: string;
  staff?: { edges?: AniListStaffEdge[] };
  relations?: { edges?: AniListRelationEdge[] };
}

function cleanDescription(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function mapAniListMediaToBook(m: AniListMedia): Book {
  const title = m.title?.english || m.title?.romaji || 'Untitled Manga';
  const staffNode = m.staff?.edges?.[0]?.node;
  const author = staffNode?.name?.full ?? 'Manga Creator';
  const animeRel = m.relations?.edges?.find((e) => e.node?.type === 'ANIME')?.node;
  const rating = m.averageScore ? Number((m.averageScore / 20).toFixed(1)) : 4.5;
  const desc = cleanDescription(m.description);

  return {
    id: `anilist:${m.id}`,
    mediaType: 'manga',
    source: 'jikan',
    title,
    author,
    malAuthorId: staffNode?.id,
    authorImageUrl: staffNode?.image?.large,
    bookYear: m.startDate?.year ?? 0,
    originCountry: 'Japan',
    publisher: 'Official Manga / Light Novel Serialization',
    volumes: m.volumes ?? undefined,
    chaptersCount: m.chapters ?? undefined,
    language: 'Japanese / English',
    availability: 'external',
    availabilityLabel: 'Manga · Where to Read',
    coverUrl: m.coverImage?.extraLarge || m.coverImage?.large,
    malId: m.id,
    infoUrl: m.siteUrl,
    synopsis:
      desc ||
      `${title} by ${author}. Explore official platforms like MANGA Plus, VIZ Media, and Kindle under Where to Read.`,
    estimatedReadMinutes: 12,
    rating,
    genres: (m.genres ?? ['Manga']).slice(0, 3),
    coverPalette: MANGA_PALETTE,
    anime: animeRel
      ? {
          title: animeRel.title?.english || animeRel.title?.romaji || title,
          releaseYear: animeRel.seasonYear ?? 0,
          studio: animeRel.studios?.nodes?.[0]?.name ?? 'Animation Studio',
          format: animeRel.episodes
            ? `${animeRel.episodes} Episodes`
            : 'Anime Adaptation',
          rating,
          genres: (m.genres ?? []).slice(0, 3),
          posterUrl: animeRel.coverImage?.extraLarge || animeRel.coverImage?.large,
          notes: `Adapted from ${title} by ${author}.`,
        }
      : undefined,
    chapters: [],
  };
}

export async function searchLiveManga(query: string): Promise<Book[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const gql = `
    query ($search: String) {
      Page(page: 1, perPage: 12) {
        media(search: $search, type: MANGA, isAdult: false, sort: POPULARITY_DESC) {
          id
          title { english romaji }
          coverImage { large extraLarge }
          chapters
          volumes
          averageScore
          genres
          startDate { year }
          description(asHtml: false)
          siteUrl
          staff(perPage: 1, sort: RELEVANCE) {
            edges {
              node {
                id
                name { full }
                image { large }
              }
            }
          }
          relations {
            edges {
              node {
                type
                title { english romaji }
                coverImage { large extraLarge }
                seasonYear
                episodes
                studios(isMain: true) { nodes { name } }
              }
            }
          }
        }
      }
    }
  `;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(ANILIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: gql, variables: { search: trimmed } }),
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: { Page?: { media?: AniListMedia[] } };
    };
    const items = json.data?.Page?.media ?? [];
    return items.map(mapAniListMediaToBook);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchMangakaProfile(
  authorName: string,
  staffId: number,
  localItems: Book[]
): Promise<AuthorSummary> {
  const relatedLocal = localItems.filter(
    (b) => b.author.toLowerCase() === authorName.toLowerCase()
  );

  const gql = `
    query ($id: Int) {
      Staff(id: $id) {
        id
        name { full }
        image { large }
        description(asHtml: false)
        staffMedia(page: 1, perPage: 10, type: MANGA, sort: POPULARITY_DESC) {
          nodes {
            id
            title { english romaji }
            coverImage { large extraLarge }
            chapters
            volumes
            averageScore
            genres
            startDate { year }
            description(asHtml: false)
            siteUrl
          }
        }
      }
    }
  `;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(ANILIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: gql, variables: { id: staffId } }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          Staff?: {
            image?: { large?: string };
            description?: string;
            staffMedia?: { nodes?: AniListMedia[] };
          };
        };
      };
      const staff = json.data?.Staff;
      if (staff) {
        const bio = cleanDescription(staff.description) || relatedLocal[0]?.authorBio;
        const localIds = new Set(relatedLocal.map((b) => b.title.toLowerCase()));
        const remote = (staff.staffMedia?.nodes ?? [])
          .filter((m) => {
            const t = (m.title?.english || m.title?.romaji || '').toLowerCase();
            return t.length > 0 && !localIds.has(t);
          })
          .map((m) =>
            mapAniListMediaToBook({
              ...m,
              staff: {
                edges: [
                  {
                    node: {
                      id: staffId,
                      name: { full: authorName },
                      image: staff.image,
                    },
                  },
                ],
              },
            })
          );
        return {
          name: authorName,
          malAuthorId: staffId,
          imageUrl: staff.image?.large ?? relatedLocal[0]?.authorImageUrl,
          bio:
            bio ||
            `${authorName} is a Japanese manga creator whose series have been adapted into anime.`,
          workCount: relatedLocal.length + remote.length,
          books: [...relatedLocal, ...remote],
        };
      }
    }
  } catch {
    // Graceful fallback
  }

  return {
    name: authorName,
    malAuthorId: staffId,
    imageUrl: relatedLocal[0]?.authorImageUrl,
    bio:
      relatedLocal[0]?.authorBio ??
      `${authorName} is a manga creator featured on NovelCut.`,
    books: relatedLocal,
  };
}
