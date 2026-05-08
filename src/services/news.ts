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

    const url = `https://newsapi.org/v2/everything?q=${query}&sortBy=publishedAt&pageSize=10&apiKey=${API_KEY}`;
    const response = await fetch(
      `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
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
    console.error('Error fetching news:', error);
    return [];
  }
}

