import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { articlesAPI } from '../api';
import ArticleCard from '../components/articles/ArticleCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Articles = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const page = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
    fetchArticles();
  }, [page, searchParams.get('tag'), searchParams.get('search')]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
        tag: searchParams.get('tag') || undefined,
        search: searchParams.get('search') || undefined,
      };
      const { data } = await articlesAPI.getAll(params);
      setArticles(data.articles);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ search, page: 1 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-serif font-bold text-dark-900">Articles</h1>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            placeholder="Search articles..."
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : articles.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: p })}
                  className={`px-4 py-2 rounded-lg ${
                    p === page
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-100 text-dark-700 hover:bg-dark-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-center text-dark-500 py-12">No articles found.</p>
      )}
    </div>
  );
};

export default Articles;
