import { useEffect, useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { fetchNews } from '../../services/news';
import type { NewsArticle } from '../../services/news';
import toast from 'react-hot-toast';

export default function NewsFeed() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const loadNews = async () => {
    setLoading(true);
    try {
      const data = await fetchNews('space');
      setArticles(data);
    } catch (err) {
      toast.error('Failed to load news');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const filteredArticles = articles.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.source.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-card p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Breaking News</h2>
        <button 
          onClick={loadNews}
          className="accent-button"
        >
          Refresh
        </button>
      </div>

      {/* Search and Sort */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search title, source, author..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-[#EBE3D5] dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-sm transition-colors duration-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="bg-white dark:bg-slate-900 border border-[#EBE3D5] dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none shadow-sm min-w-[150px] transition-colors duration-300">
          <option>Sort by Date</option>
          <option>Sort by Source</option>
        </select>
      </div>

      {/* News List */}
      <div className="space-y-4">
        {loading ? (
          Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl" />
          ))
        ) : filteredArticles.map((article, idx) => (
          <div 
            key={idx} 
            className={`border border-[#EBE3D5] dark:border-slate-800 rounded-xl overflow-hidden transition-all duration-300 ${expandedIndex === idx ? 'ring-1 ring-red-100 dark:ring-red-900/30 bg-[#FAF5ED]/30 dark:bg-slate-800/30' : 'bg-white dark:bg-slate-900'}`}
          >
            <div className="flex items-stretch">
              {/* Image with Number Overlay */}
              <div className="relative w-32 md:w-40 flex-shrink-0">
                <img 
                  src={article.urlToImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400'} 
                  alt="" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 w-5 h-5 bg-[#EF4444] text-white text-[10px] font-black flex items-center justify-center rounded-full shadow-lg">
                  {idx + 1}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 p-4 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-wider">
                    {article.source.name}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {new Date(article.publishedAt).toLocaleDateString('en-GB')} {new Date(article.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <h3 className={`font-bold text-sm leading-tight transition-all duration-300 ${expandedIndex === idx ? 'text-[#2D2D2D] dark:text-white' : 'text-[#2D2D2D]/80 dark:text-slate-300 line-clamp-1'}`}>
                  {article.title}
                </h3>

                {expandedIndex === idx && (
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed animate-in fade-in duration-500">
                    {article.description}
                  </p>
                )}
              </div>

              {/* Expand Toggle */}
              <div className="flex items-center px-4">
                <button 
                  onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${expandedIndex === idx ? 'bg-blue-500 text-white rotate-180' : 'bg-red-50 dark:bg-red-500/10 text-[#EF4444] hover:bg-red-100 dark:hover:bg-red-500/20'}`}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
