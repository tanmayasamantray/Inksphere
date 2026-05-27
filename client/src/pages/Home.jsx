import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { articlesAPI } from '../api';
import ArticleCard from '../components/articles/ArticleCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Home = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const { data } = await articlesAPI.getAll({ limit: 6 });
        setArticles(data.articles);
      } catch (error) {
        console.error('Failed to fetch articles');
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-dark-900 mb-6">
            Where Ideas <span className="text-primary-600">Flow</span>
          </h1>
          <p className="text-xl text-dark-600 max-w-2xl mx-auto mb-8">
            Discover stories, insights, and knowledge from writers on any topic.
            Share your ideas with the world.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/articles" className="btn-primary text-lg">
              Start Reading
            </Link>
            <Link to="/register" className="btn-secondary text-lg">
              Start Writing
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Articles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-serif font-bold text-dark-900">
            Latest Articles
          </h2>
          <Link to="/articles" className="text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>
        ) : (
          <p className="text-center text-dark-500 py-12">
            No articles yet. Be the first to write one!
          </p>
        )}
      </section>
    </div>
  );
};

export default Home;
