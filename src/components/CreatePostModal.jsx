import { useState } from 'react';
import { createPost, updatePost } from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function CreatePostModal({ onClose, onSuccess, editPost }) {
  const { user } = useAuth();
  const [body, setBody]       = useState(editPost?.body || editPost?.content || editPost?.text || '');
  const [image, setImage]     = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setLoading(true);
    try {
      if (editPost) {
        const res = await updatePost(editPost._id, { body });
        console.log('Update post response:', res.data);
        const updated = res.data.post || res.data.data?.post || res.data.data || { ...editPost, body };
        toast.success('Post updated!');
        onSuccess?.(updated);
      } else {
        const formData = new FormData();
        formData.append('body', body);
        if (image) formData.append('image', image);

        const res = await createPost(formData);
        console.log('Create post response:', res.data);
        const newPost = res.data.post || res.data.data?.post || res.data.data || res.data;

        toast.success('Post created!');
        onSuccess?.(newPost);
      }
      onClose();
    } catch (err) {
      console.error('Post error:', err.response?.data);
      toast.error(err.response?.data?.message || 'Failed to save post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h2 className="text-white font-semibold">{editPost ? 'Edit Post' : 'Create Post'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          <div className="flex gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0 overflow-hidden flex items-center justify-center">
              {user?.photo
                ? <img src={user.photo} className="w-full h-full object-cover" alt="" />
                : <span className="text-white font-bold">{user?.name?.[0]?.toUpperCase()}</span>
              }
            </div>
            <textarea
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="What's on your mind?"
              rows={4}
              className="flex-1 bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none text-sm leading-relaxed"
            />
          </div>
          {preview && (
            <div className="relative mb-4 rounded-xl overflow-hidden">
              <img src={preview} alt="preview" className="w-full max-h-48 object-cover" />
              <button
                type="button"
                onClick={() => { setImage(null); setPreview(null); }}
                className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
          )}

          {!editPost && (
            <div className="mb-4">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-violet-400 transition-colors text-sm w-fit">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                Add Photo
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !body.trim()}
              className="px-5 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors"
            >
              {loading ? 'Saving...' : editPost ? 'Save' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
