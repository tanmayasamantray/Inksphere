import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import { articlesAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const EditArticle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    tags: '',
  });
  const [initialContent, setInitialContent] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [existingCover, setExistingCover] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitAction, setSubmitAction] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        // Fetch article by id via my-articles then filter, or use a direct endpoint
        const res = await articlesAPI.getById(id);
        const article = res.data;
        setFormData({
          title: article.title,
          excerpt: article.excerpt || '',
          tags: Array.isArray(article.tags) ? article.tags.join(', ') : '',
        });
        setInitialContent(article.content || '');
        setExistingCover(article.coverImage || '');
      } catch {
        toast.error('Failed to load article');
        navigate('/my-articles');
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, [id, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setCoverImage(file);
  };

  const handleSubmit = async (status) => {
    if (saving) return;
    setSubmitAction(status);
    setSaving(true);

    try {
      const content = editorRef.current?.getContent();
      if (!formData.title.trim()) {
        toast.error('Title is required');
        return;
      }
      if (!content || !content.trim()) {
        toast.error('Please write some content');
        return;
      }

      const data = new FormData();
      data.append('title', formData.title);
      data.append('content', content);
      data.append('excerpt', formData.excerpt);
      data.append('tags', formData.tags);
      data.append('status', status);
      if (coverImage) {
        data.append('coverImage', coverImage);
      }

      const response = await articlesAPI.update(id, data);
      toast.success(status === 'published' ? 'Article published!' : 'Draft saved!');
      if (response.data?.uploadWarning) {
        toast.error(response.data.uploadWarning);
      }
      navigate('/my-articles');
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
          error.response?.data?.message ||
          'Failed to update article'
      );
    } finally {
      setSaving(false);
      setSubmitAction(null);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold text-dark-900 mb-8">Edit Article</h1>

      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="input-field text-xl"
            placeholder="Your article title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">
            Cover Image
          </label>
          {existingCover && !coverImage && (
            <img
              src={existingCover}
              alt="Current cover"
              className="mb-2 h-48 object-cover rounded-lg"
            />
          )}
          {coverImage && (
            <img
              src={URL.createObjectURL(coverImage)}
              alt="New cover preview"
              className="mb-2 h-48 object-cover rounded-lg"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="input-field"
          />
          {existingCover && (
            <p className="text-xs text-dark-400 mt-1">
              Leave empty to keep existing cover image.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">Excerpt</label>
          <textarea
            name="excerpt"
            value={formData.excerpt}
            onChange={handleChange}
            className="input-field"
            rows={2}
            placeholder="Brief description of your article"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">Content</label>
          <Editor
            onInit={(evt, editor) => (editorRef.current = editor)}
            apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
            initialValue={initialContent}
            init={{
              height: 500,
              menubar: true,
              plugins: [
                'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
                'preview', 'anchor', 'searchreplace', 'visualblocks', 'code',
                'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount',
              ],
              toolbar:
                'undo redo | blocks | bold italic forecolor | ' +
                'alignleft aligncenter alignright alignjustify | ' +
                'bullist numlist outdent indent | removeformat | image link | help',
              content_style:
                'body { font-family: Inter, sans-serif; font-size: 16px }',
            }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">
            Tags (comma separated)
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            className="input-field"
            placeholder="technology, programming, web"
          />
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => handleSubmit('published')}
            disabled={saving}
            className="btn-primary"
          >
            {saving && submitAction === 'published' ? 'Publishing...' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={saving}
            className="btn-secondary"
          >
            {saving && submitAction === 'draft' ? 'Saving draft...' : 'Save as Draft'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-articles')}
            disabled={saving}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditArticle;
