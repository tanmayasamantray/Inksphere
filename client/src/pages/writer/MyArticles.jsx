import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articlesAPI, usersAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiEye, HiHeart, HiDocumentText, HiPencil } from 'react-icons/hi';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const MyArticles = () => {
  const [articles, setArticles] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [articlesRes, statsRes] = await Promise.all([
        articlesAPI.getMyArticles({}),
        usersAPI.getMyStats(),
      ]);
      setArticles(articlesRes.data.articles);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    try {
      await articlesAPI.delete(id);
      setArticles(articles.filter((a) => a._id !== id));
    } catch {
      console.error('Failed to delete');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-serif font-bold">My Articles</h1>
        <Link to="/write" className="btn-primary">
          + New Article
        </Link>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <HiDocumentText className="text-primary-600 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.publishedArticles}</p>
            <p className="text-dark-500 text-sm">Published</p>
          </div>
          <div className="card text-center">
            <HiEye className="text-blue-600 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.totalViews}</p>
            <p className="text-dark-500 text-sm">Total Views</p>
          </div>
          <div className="card text-center">
            <HiHeart className="text-red-500 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.totalLikes}</p>
            <p className="text-dark-500 text-sm">Total Likes</p>
          </div>
          <div className="card text-center">
            <HiPencil className="text-green-600 text-2xl mx-auto mb-2" />
            <p className="text-2xl font-bold">{stats.totalArticles}</p>
            <p className="text-dark-500 text-sm">All Articles</p>
          </div>
        </div>
      )}

      {/* Views Chart */}
      {stats?.viewsOverTime?.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-lg font-semibold mb-4">Views (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.viewsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#4c6ef5" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Articles List */}
      <div className="space-y-4">
        {articles.map((article) => (
          <div key={article._id} className="card flex justify-between items-center">
            <div>
              <Link
                to={`/article/${article.slug}`}
                className="text-lg font-semibold hover:text-primary-600 transition-colors"
              >
                {article.title}
              </Link>
              <div className="flex gap-4 text-sm text-dark-500 mt-1">
                <span>{article.status === 'published' ? '✓ Published' : '○ Draft'}</span>
                <span>{article.views} views</span>
                <span>{article.likes?.length || 0} likes</span>
                <span>{new Date(article.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to={`/edit/${article._id}`} className="btn-secondary text-sm">
                Edit
              </Link>
              <button
                onClick={() => handleDelete(article._id)}
                className="btn-danger text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {articles.length === 0 && (
          <p className="text-center text-dark-500 py-12">
            You haven't written any articles yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default MyArticles;
