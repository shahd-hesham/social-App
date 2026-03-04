import { useState, useEffect } from 'react';
import { getBookmarks } from '../services/api';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import { toast } from 'react-toastify';

export default function BookmarksPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBookmarks()
      .then(res => setPosts(res.data.bookmarks || res.data.posts || []))
      .catch(() => toast.error('Failed to load bookmarks'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-white mb-6">Bookmarks</h1>
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔖</div>
              <p className="text-slate-500">No bookmarked posts yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map(post => <PostCard key={post._id} post={post} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
