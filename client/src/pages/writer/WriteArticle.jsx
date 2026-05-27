import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import { articlesAPI } from '../../api';
import toast from 'react-hot-toast';

const WriteArticle = () => {
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    tags: '',
    status: 'draft',
  });
  const [coverImage, setCoverImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitAction, setSubmitAction] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (status) => {
    if (loading) return;

    setSubmitAction(status);
    setLoading(true);
    try {
      const content = editorRef.current?.getContent();
      if (!formData.title.trim()) {
        toast.error('Title is required');
        setLoading(false);
        setSubmitAction(null);
        return;
      }

      if (!content || !content.trim()) {
        toast.error('Please write some content');
        setLoading(false);
        setSubmitAction(null);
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

      const response = await articlesAPI.create(data);
      toast.success(
        status === 'published' ? 'Article published!' : 'Draft saved!'
      );
      if (response.data?.uploadWarning) {
        toast.error(response.data.uploadWarning);
      }
      navigate(`/article/${response.data.slug}`);
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
          error.response?.data?.message ||
          'Failed to create article'
      );
    } finally {
      setLoading(false);
      setSubmitAction(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold text-dark-900 mb-8">Write Article</h1>

      <form className="space-y-6" onSubmit={e => e.preventDefault()}>
        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="input-field text-xl"
            placeholder="Your article title"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-700 mb-1">
            Cover Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="input-field"
          />
          {preview && (
            <img src={preview} alt="Preview" className="mt-2 h-48 object-cover rounded-lg" />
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
            init={{
              height: 500,
              menubar: true,
              plugins: [
                'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
                'preview', 'anchor', 'searchreplace', 'visualblocks', 'code',
                'fullscreen', 'insertdatetime', 'media', 'table', 'code',
                'help', 'wordcount',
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
            disabled={loading}
            className="btn-primary"
          >
            {loading && submitAction === 'published' ? 'Publishing...' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={loading}
            className="btn-secondary"
          >
            {loading && submitAction === 'draft' ? 'Saving draft...' : 'Save as Draft'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WriteArticle;
