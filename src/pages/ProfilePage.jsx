import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getMyProfile, getUserPosts } from '../services/api';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import { toast } from 'react-toastify';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [posts, setPosts]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [editPost, setEditPost]       = useState(null);
  const [showModal, setShowModal]     = useState(false);
  const [uploading, setUploading]     = useState(false);
  const [preview, setPreview]         = useState(null);
  const fileRef = useRef();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const pRes = await getMyProfile();
      const u = pRes.data.user || pRes.data.data?.user || pRes.data.data;
      if (u) setUser(u);

      const uid = u?._id || user?._id;
      if (!uid) return;

      const postsRes = await getUserPosts(uid);
      const list = postsRes.data.posts || postsRes.data.data?.posts || postsRes.data.data || postsRes.data.results || [];
      setPosts(list);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setUploading(true);

    try {
      const form = new FormData();
      form.append('photo', file);

      const res = await api.post('/users/upload-photo', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Upload response:', res.data);

      const updated = res.data.user || res.data.data?.user || res.data.data;
      const newPhoto = updated?.photo || updated?.image || updated?.profileImage
                    || res.data.photo || res.data.image || res.data.url;

      if (newPhoto) {
        setUser(prev => ({ ...prev, photo: newPhoto }));
        setPreview(null); 
      } else {
        setUser(prev => ({ ...prev, photo: objectUrl }));
      }
      toast.success('Photo updated!');
    } catch (err) {
      setPreview(null); 
      toast.error(err.response?.data?.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const displayPhoto = preview || user?.photo;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        <div className="h-44 bg-gradient-to-r from-violet-900/50 via-fuchsia-900/30 to-slate-900 relative overflow-hidden">
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(139,92,246,0.25) 0%, transparent 70%)' }} />
        </div>

        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 -mt-14 mb-6 relative">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">

              <div className="flex items-end gap-4">
                <div className="relative -mt-14 sm:-mt-16">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 border-4 border-slate-900 overflow-hidden flex items-center justify-center relative">
                    {displayPhoto
                      ? <img src={displayPhoto} className="w-full h-full object-cover" alt="avatar" />
                      : <span className="text-white text-3xl font-bold">{user?.name?.[0]?.toUpperCase()}</span>
                    }
                    {uploading && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-violet-600 hover:bg-violet-500 border-2 border-slate-900 flex items-center justify-center transition-colors shadow-lg disabled:opacity-50"
                    title="Change photo"
                  >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </div>

                <div className="pb-1">
                  <h1 className="text-xl font-bold text-white">{user?.name}</h1>
                  <p className="text-slate-400 text-sm">{user?.email}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Link to="/change-password" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                  Password
                </Link>
                <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-xl transition-colors">
                  + New Post
                </button>
              </div>
            </div>

            <div className="flex gap-6 mt-4 pt-4 border-t border-slate-800">
              <div className="text-center">
                <p className="text-xl font-bold text-white">{posts.length}</p>
                <p className="text-slate-500 text-xs">Posts</p>
              </div>
              {user?.followersCount != null && (
                <div className="text-center">
                  <p className="text-xl font-bold text-white">{user.followersCount}</p>
                  <p className="text-slate-500 text-xs">Followers</p>
                </div>
              )}
              {user?.followingCount != null && (
                <div className="text-center">
                  <p className="text-xl font-bold text-white">{user.followingCount}</p>
                  <p className="text-slate-500 text-xs">Following</p>
                </div>
              )}
            </div>
          </div>

          <h2 className="text-white font-semibold mb-4">Your Posts</h2>
          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => (
                <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 animate-pulse">
                  <div className="flex gap-3 mb-3"><div className="w-10 h-10 bg-slate-800 rounded-full"/><div className="flex-1 space-y-2"><div className="h-3 bg-slate-800 rounded w-1/3"/><div className="h-2 bg-slate-800 rounded w-1/4"/></div></div>
                  <div className="h-3 bg-slate-800 rounded w-3/4"/>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-4">📝</p>
              <p className="text-slate-500 mb-4">No posts yet</p>
              <button onClick={() => setShowModal(true)} className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-colors">
                Create first post
              </button>
            </div>
          ) : (
            <div className="space-y-4 pb-8">
              {posts.map(p => (
                <PostCard key={p._id} post={p}
                  onDelete={id => setPosts(prev => prev.filter(x => x._id !== id))}
                  onUpdate={p => { setEditPost(p); setShowModal(true); }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <CreatePostModal
          editPost={editPost}
          onClose={() => { setShowModal(false); setEditPost(null); }}
          onSuccess={(p) => {
            if (editPost) setPosts(prev => prev.map(x => x._id === p._id ? { ...x, ...p } : x));
            else if (p) setPosts(prev => [p, ...prev]);
            setShowModal(false); setEditPost(null);
          }}
        />
      )}
    </div>
  );
}
