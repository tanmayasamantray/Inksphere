import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { articlesAPI, commentsAPI, reportsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiHeart, HiOutlineHeart, HiEye, HiFlag } from 'react-icons/hi';

const ArticleDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('spam');
  const [reportDesc, setReportDesc] = useState('');

  useEffect(() => {
    fetchArticle();
  }, [slug]);

  const fetchArticle = async () => {
    try {
      const { data } = await articlesAPI.getBySlug(slug);
      setArticle(data);
      const commentsRes = await commentsAPI.getByArticle(data._id);
      setComments(commentsRes.data);
    } catch (error) {
      toast.error('Article not found');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) return toast.error('Please login to like');
    try {
      const { data } = await articlesAPI.toggleLike(article._id);
      setArticle((prev) => ({
        ...prev,
        likes: data.isLiked
          ? [...prev.likes, user.id]
          : prev.likes.filter((id) => id !== user.id),
      }));
    } catch {
      toast.error('Failed to like article');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to comment');
    try {
      const { data } = await commentsAPI.create({
        content: commentText,
        articleId: article._id,
      });
      setComments([{ ...data, replies: [] }, ...comments]);
      setCommentText('');
      toast.success('Comment added');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (id) => {
    try {
      await commentsAPI.delete(id);
      setComments(comments.filter((c) => c._id !== id));
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await reportsAPI.create({
        reason: reportReason,
        description: reportDesc,
        articleId: article._id,
      });
      toast.success('Report submitted');
      setShowReportModal(false);
      setReportDesc('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to report');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!article) return <p className="text-center py-12">Article not found</p>;

  const isLiked = user && article.likes.includes(user.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Article Header */}
      <header className="mb-8">
        {article.coverImage && (
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-64 md:h-96 object-cover rounded-xl mb-6"
          />
        )}
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-dark-900 mb-4">
          {article.title}
        </h1>
        <div className="flex items-center gap-4 text-dark-500">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
              {article.author?.name?.charAt(0)}
            </div>
            <div>
              <p className="font-medium text-dark-800">{article.author?.name}</p>
              <p className="text-sm">
                {new Date(article.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1">
            <HiEye /> {article.views}
          </span>
        </div>
      </header>

      {/* Article Content */}
      <article
        className="prose prose-lg max-w-none mb-8"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {/* Actions */}
      <div className="flex items-center gap-4 border-t border-b border-dark-100 py-4 mb-8">
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            isLiked ? 'text-red-500 bg-red-50' : 'text-dark-500 hover:bg-dark-50'
          }`}
        >
          {isLiked ? <HiHeart size={20} /> : <HiOutlineHeart size={20} />}
          {article.likes.length}
        </button>

        {user && (
          <button
            onClick={() => setShowReportModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-dark-500 hover:bg-dark-50 ml-auto"
          >
            <HiFlag size={18} /> Report
          </button>
        )}
      </div>

      {/* Comments Section */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Comments ({comments.length})</h2>

        {user && (
          <form onSubmit={handleComment} className="mb-8">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="input-field mb-3"
              rows={3}
              placeholder="Write a comment..."
              required
            />
            <button type="submit" className="btn-primary">
              Post Comment
            </button>
          </form>
        )}

        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment._id} className="card">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-sm font-bold">
                    {comment.author?.name?.charAt(0)}
                  </div>
                  <span className="font-medium">{comment.author?.name}</span>
                  <span className="text-dark-400 text-sm">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {user &&
                  (comment.author?._id === user.id ||
                    user.role === 'admin' ||
                    user.role === 'moderator') && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="text-red-500 text-sm hover:underline"
                    >
                      Delete
                    </button>
                  )}
              </div>
              <p className="text-dark-700 ml-10">{comment.content}</p>

              {/* Replies */}
              {comment.replies?.length > 0 && (
                <div className="ml-10 mt-3 space-y-3 border-l-2 border-dark-100 pl-4">
                  {comment.replies.map((reply) => (
                    <div key={reply._id}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{reply.author?.name}</span>
                        <span className="text-dark-400 text-xs">
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-dark-600 text-sm">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Report Article</h3>
            <form onSubmit={handleReport} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="input-field"
                >
                  <option value="spam">Spam</option>
                  <option value="harassment">Harassment</option>
                  <option value="inappropriate">Inappropriate Content</option>
                  <option value="misinformation">Misinformation</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description (optional)</label>
                <textarea
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  className="input-field"
                  rows={3}
                  placeholder="Provide more details..."
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-danger flex-1">
                  Submit Report
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArticleDetail;
