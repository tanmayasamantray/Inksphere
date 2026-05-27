import { Link } from 'react-router-dom';
import { HiHeart, HiEye, HiClock } from 'react-icons/hi';

const ArticleCard = ({ article }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <article className="card hover:shadow-md transition-shadow duration-200">
      {article.coverImage && (
        <Link to={`/article/${article.slug}`}>
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
        </Link>
      )}

      <div className="flex flex-wrap gap-2 mb-3">
        {article.tags?.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      <Link to={`/article/${article.slug}`}>
        <h2 className="text-xl font-semibold text-dark-900 hover:text-primary-600 transition-colors mb-2">
          {article.title}
        </h2>
      </Link>

      <p className="text-dark-600 text-sm mb-4 line-clamp-2">{article.excerpt}</p>

      <div className="flex items-center justify-between text-sm text-dark-500">
        <div className="flex items-center gap-2">
          {article.author?.avatar ? (
            <img
              src={article.author.avatar}
              alt={article.author.name}
              className="w-6 h-6 rounded-full"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-bold">
              {article.author?.name?.charAt(0)}
            </div>
          )}
          <span>{article.author?.name}</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <HiEye className="text-dark-400" /> {article.views}
          </span>
          <span className="flex items-center gap-1">
            <HiHeart className="text-dark-400" /> {article.likes?.length || 0}
          </span>
          <span className="flex items-center gap-1">
            <HiClock className="text-dark-400" /> {formatDate(article.createdAt)}
          </span>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
