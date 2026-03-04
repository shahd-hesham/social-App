import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { likePost, deletePost } from '../services/api';
import { toast } from 'react-toastify';

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [likes, setLikes]       = useState(post.likesCount ?? post.likes?.length ?? 0);
  const [liked, setLiked]       = useState(post.isLiked || false);
  const [showMenu, setShowMenu] = useState(false);
  const [busy, setBusy]         = useState(false);

  const owner   = post.user || post.owner || post.createdBy;
  const isOwner = user?._id === owner?._id;
  const content = post.body || post.content || post.text || '';
  const count   = post.commentsCount ?? post.comments?.length ?? 0;

  const handleLike = async (e) => {
    e.stopPropagation();
    if (busy) return;
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikes(prev => wasLiked ? prev - 1 : prev + 1);
    setBusy(true);
    try {
      await likePost(post._id);
    } catch (err) {
      setLiked(wasLiked);
      setLikes(prev => wasLiked ? prev + 1 : prev - 1);
      toast.error(err.response?.data?.message || 'Failed to like');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!confirm('Delete this post?')) return;
    try {
      await deletePost(post._id);
      toast.success('Post deleted');
      onDelete?.(post._id);
    } catch { toast.error('Failed to delete'); }
  };

  const timeAgo = (d) => {
    if (!d) return '';
    const m = Math.floor((Date.now() - new Date(d)) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}d`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-colors">

      <div className="p-4 flex items-center justify-between">
        <Link
          to={owner?._id ? `/user/${owner._id}` : '#'}
          onClick={e => e.stopPropagation()}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0 overflow-hidden flex items-center justify-center">
            {owner?.photo
              ? <img src={owner.photo} className="w-full h-full object-cover" alt="" />
              : <span className="text-white font-bold text-sm">{owner?.name?.[0]?.toUpperCase() || '?'}</span>
            }
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{owner?.name || 'Unknown'}</p>
            <p className="text-slate-500 text-xs">{timeAgo(post.createdAt)}</p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowMenu(v => !v)} className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-all">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
              </svg>
            </button>
            {showMenu && (
              <div className="absolute right-0 top-10 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-10 min-w-[120px] overflow-hidden">
                <button onClick={(e) => { e.stopPropagation(); setShowMenu(false); onUpdate?.(post); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                  Edit
                </button>
                <button onClick={handleDelete}
                  className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="cursor-pointer" onClick={() => navigate(`/post/${post._id}`)}>
        {content && <p className="px-4 pb-3 text-slate-200 text-sm leading-relaxed">{content}</p>}
        {post.image && (
          <img src={post.image} alt="" className="w-full max-h-96 object-cover" />
        )}
      </div>

      <div className="px-4 py-3 border-t border-slate-800 flex items-center gap-1">
        <button
          onClick={handleLike}
          disabled={busy}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all disabled:opacity-60 ${
            liked ? 'text-red-400 bg-red-500/10' : 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'
          }`}
        >
          <svg className="w-5 h-5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
          <span>{likes}</span>
        </button>
        <button
          onClick={() => navigate(`/post/${post._id}`)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
          </svg>
          <span>{count}</span>
        </button>
      </div>
    </div>
  );
}
