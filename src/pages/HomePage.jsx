import { useState, useEffect, useCallback } from 'react';
import { getAllPosts, getSuggestions, followUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts]           = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [hasMore, setHasMore]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [editPost, setEditPost]     = useState(null);

  const fetchPosts = useCallback(async (p = 1) => {
    try {
      const res = await getAllPosts(p);
      console.log('Posts API response:', res.data);

      const list =
        res.data.posts          ||
        res.data.data?.posts    ||
        (Array.isArray(res.data.data) ? res.data.data : null) ||
        res.data.results        ||
        (Array.isArray(res.data) ? res.data : null) ||
        [];

      console.log('Extracted posts:', list.length);

      if (p === 1) setPosts(list);
      else setPosts(prev => [...prev, ...list]);

      setHasMore(list.length >= 10);
    } catch (err) {
      console.error('Fetch posts error:', err.response?.status, err.response?.data);
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await getSuggestions();
      const list = res.data.users || res.data.data?.users || res.data.data || [];
      setSuggestions(Array.isArray(list) ? list.slice(0, 4) : []);
    } catch {}
  }, []);

  useEffect(() => {
    fetchPosts(1);
    fetchSuggestions();
  }, [fetchPosts, fetchSuggestions]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPosts(next);
  };

  const handlePostCreated = (post) => {
    if (!post) return;
    if (post._id) {
      setPosts(prev => [post, ...prev]);
    } else {
      fetchPosts(1);
    }
  };

  const handlePostUpdated = (updated) => {
    if (!updated?._id) return;
    setPosts(prev => prev.map(p => p._id === updated._id ? { ...p, ...updated } : p));
  };

  const handlePostDeleted = (id) => {
    setPosts(prev => prev.filter(p => p._id !== id));
  };

  const handleFollow = async (userId) => {
    try {
      await followUser(userId);
      setSuggestions(prev => prev.filter(u => u._id !== userId));
      toast.success('Followed!');
    } catch { toast.error('Failed to follow'); }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 space-y-3">
              {user && (
                <Link to="/profile" className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition-all">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0 overflow-hidden flex items-center justify-center">
                    {user.photo
                      ? <img src={user.photo} className="w-full h-full object-cover" alt="" />
                      : <span className="text-white font-bold">{user.name?.[0]?.toUpperCase()}</span>
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="text-white font-semibold text-sm truncate">{user.name}</p>
                    <p className="text-slate-500 text-xs truncate">{user.email}</p>
                  </div>
                </Link>
              )}
              <nav className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {[
                  { icon: '🏠', label: 'Home',            to: '/' },
                  { icon: '👤', label: 'Profile',         to: '/profile' },
                  { icon: '🔒', label: 'Change Password', to: '/change-password' },
                ].map(item => (
                  <Link key={item.to} to={item.to}
                    className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 transition-all text-sm border-b border-slate-800 last:border-0">
                    <span>{item.icon}</span><span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0 overflow-hidden flex items-center justify-center">
                  {user?.photo
                    ? <img src={user.photo} className="w-full h-full object-cover" alt="" />
                    : <span className="text-white font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
                  }
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="flex-1 text-left bg-slate-800 hover:bg-slate-700 text-slate-500 hover:text-slate-300 rounded-xl px-4 py-2.5 text-sm transition-all"
                >
                  What's on your mind?
                </button>
              </div>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 animate-pulse">
                    <div className="flex gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-slate-800"/>
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-slate-800 rounded w-1/3"/>
                        <div className="h-2 bg-slate-800 rounded w-1/4"/>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-800 rounded w-full"/>
                      <div className="h-3 bg-slate-800 rounded w-3/4"/>
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-3">✨</p>
                <p className="text-slate-400 mb-4">No posts yet</p>
                <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-xl transition-colors">
                  Create the first post
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map(post => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onDelete={handlePostDeleted}
                    onUpdate={p => { setEditPost(p); setShowModal(true); }}
                  />
                ))}
                {hasMore && (
                  <button onClick={handleLoadMore} className="w-full py-3 text-violet-400 hover:text-violet-300 text-sm border border-slate-800 rounded-xl hover:bg-slate-900 transition-all">
                    Load more
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="hidden lg:block lg:col-span-3">
            {suggestions.length > 0 && (
              <div className="sticky top-24 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <h3 className="text-white font-semibold text-sm mb-4">People you may know</h3>
                <div className="space-y-3">
                  {suggestions.map(p => (
                    <div key={p._id} className="flex items-center justify-between gap-2">
                      <Link to={`/user/${p._id}`} className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0 overflow-hidden flex items-center justify-center">
                          {p.photo
                            ? <img src={p.photo} className="w-full h-full object-cover" alt="" />
                            : <span className="text-white text-xs font-bold">{p.name?.[0]?.toUpperCase()}</span>
                          }
                        </div>
                        <p className="text-slate-300 text-xs truncate">{p.name}</p>
                      </Link>
                      <button onClick={() => handleFollow(p._id)} className="text-xs text-violet-400 hover:text-violet-300 font-medium flex-shrink-0">
                        Follow
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {showModal && (
        <CreatePostModal
          editPost={editPost}
          onClose={() => { setShowModal(false); setEditPost(null); }}
          onSuccess={editPost ? handlePostUpdated : handlePostCreated}
        />
      )}
    </div>
  );
}
