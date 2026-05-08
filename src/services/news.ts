export interface NewsArticle {
  title: string;
  source: { name: string };
  author: string | null;
  publishedAt: string;
  url: string;
  urlToImage: string | null;
  description: string;
}

const CACHE_KEY = 'astro_news_cache';
const CACHE_TIME = 15 * 60 * 1000; // 15 minutes

const API_KEY = import.meta.env.VITE_NEWS_API_KEY;

export async function fetchNews(query: string = 'space'): Promise<NewsArticle[]> {
  // Check Cache
  const cached = localStorage.getItem(CACHE_KEY);
  if (cached) {
    const { data, timestamp, q } = JSON.parse(cached);
    if (Date.now() - timestamp < CACHE_TIME && q === query) {
      console.log('Returning cached news');
      return data;
    }
  }

  // Fetch New Data
  try {
    if (!API_KEY) throw new Error('No API Key');

    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${query}&sortBy=publishedAt&pageSize=10&apiKey=${API_KEY}`
    );
    
    if (!response.ok) throw new Error('NewsAPI request failed');
    
    const data = await response.json();
    const articles = data.articles;

    // Store in Cache
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      data: articles,
      timestamp: Date.now(),
      q: query
    }));

    return articles;
  } catch (error) {
    console.error('Error fetching news, returning mock data:', error);
    return getMockNews();
  }
}

function getMockNews(): NewsArticle[] {
  return [
    {
      title: "James Webb Telescope Discovers New Star System",
      source: { name: "NASA News" },
      author: "Jane Doe",
      publishedAt: new Date().toISOString(),
      url: "https://nasa.gov",
      urlToImage: "https://images.unsplash.com/photo-1464802686167-b939a6910659?w=800",
      description: "A groundbreaking discovery has been made by the JWST, revealing a complex star system with potential habitable planets."
    },
    {
      title: "SpaceX Successfully Launches Crew-9 Mission",
      source: { name: "Space.com" },
      author: "John Smith",
      publishedAt: new Date().toISOString(),
      url: "https://space.com",
      urlToImage: "https://images.unsplash.com/photo-1517976487492-5750f3195933?w=800",
      description: "The Falcon 9 rocket successfully delivered the crew to the ISS earlier today, marking another milestone for private space flight."
    },
    {
      title: "Mars Rover Finds Ancient River Bed",
      source: { name: "Science Daily" },
      author: "Alice Cooper",
      publishedAt: new Date().toISOString(),
      url: "https://sciencedaily.com",
      urlToImage: "https://images.unsplash.com/photo-1614728263952-84ea256f9679?w=800",
      description: "New data from the Perseverance rover suggests that Mars once had flowing rivers much larger than previously thought."
    }
  ];
}
