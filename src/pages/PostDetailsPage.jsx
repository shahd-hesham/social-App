import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPost, getPostComments, createComment, likePost, deletePost } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import CommentItem from '../components/CommentItem';
import CreatePostModal from '../components/CreatePostModal';
import { toast } from 'react-toastify';

export default function PostDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editPost, setEditPost] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      const res = await getPost(id);
      const postData = res.data.post || res.data.data?.post || res.data.data || res.data;
      setPost(postData);
      setLiked(postData?.isLiked || false);
      setLikes(postData?.likesCount ?? postData?.likes?.length ?? 0);
    } catch {
      toast.error('Post not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await getPostComments(id);
      const commentsData =
        res.data.comments ||
        res.data.data?.comments ||
        res.data.data ||
        res.data.results ||
        [];
      setComments(commentsData);
    } catch (err) {
      console.error('Comments error:', err);
    }
  };

  const handleLike = async () => {
    setLiked(prev => !prev);
    setLikes(prev => liked ? prev - 1 : prev + 1);
    try {
      await likePost(id);
    } catch (err) {
      setLiked(prev => !prev);
      setLikes(prev => liked ? prev + 1 : prev - 1);
      toast.error('Failed to like');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const res = await createComment(id, { content: newComment });
      const comment =
        res.data.comment ||
        res.data.data?.comment ||
        res.data.data ||
        { _id: Date.now().toString(), content: newComment, commentCreator: user, createdAt: new Date().toISOString() };
      setComments(prev => [comment, ...prev]);
      setNewComment('');
      toast.success('Comment added!');
    } catch (err) {
      console.error('Create comment error:', err.response?.data);
      toast.error('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommentDeleted = (commentId) => {
    setComments(prev => prev.filter(c => c._id !== commentId));
  };

  const handleDeletePost = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await deletePost(id);
      toast.success('Post deleted');
      navigate('/');
    } catch { toast.error('Failed to delete post'); }
  };

  const timeAgo = (date) => {
    if (!date) return '';
    const diff = Date.now() - new Date(date);
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16 flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const postOwner = post?.user || post?.owner || post?.createdBy;
  const isOwner = user?._id === postOwner?._id;
  const content = post?.body || post?.content || post?.text || '';

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors text-sm">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          {post && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mb-6">
              <div className="p-4 flex items-center justify-between">
                <Link to={postOwner?._id ? `/user/${postOwner._id}` : '#'} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {postOwner?.photo
                      ? <img src={postOwner.photo} alt={postOwner.name} className="w-full h-full object-cover" />
                      : <span className="text-white font-bold">{postOwner?.name?.[0]?.toUpperCase() || '?'}</span>
                    }
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{postOwner?.name || 'Unknown'}</p>
                    <p className="text-slate-500 text-xs">{timeAgo(post.createdAt)}</p>
                  </div>
                </Link>

                {isOwner && (
                  <div className="relative">
                    <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-all">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                      </svg>
                    </button>
                    {showMenu && (
                      <div className="absolute right-0 top-10 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-10 overflow-hidden min-w-[130px]">
                        <button onClick={() => { setShowMenu(false); setEditPost(post); }} className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          Edit
                        </button>
                        <button onClick={handleDeletePost} className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {content && <div className="px-4 pb-3"><p className="text-slate-200 text-sm leading-relaxed">{content}</p></div>}

              {post.image && (
                <div className="overflow-hidden">
                  <img src={post.image} alt="Post" className="w-full max-h-[500px] object-cover" />
                </div>
              )}

              
              <div className="px-4 py-3 flex items-center gap-1 border-t border-slate-800">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all ${liked ? 'text-red-400 bg-red-500/10' : 'text-slate-500 hover:text-red-400 hover:bg-red-500/10'}`}
                >
                  <svg className="w-5 h-5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>{likes}</span>
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-violet-400 cursor-default">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>{comments.length}</span>
                </button>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h3 className="text-white font-semibold mb-4">Comments ({comments.length})</h3>
            <form onSubmit={handleAddComment} className="flex gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {user?.photo
                  ? <img src={user.photo} className="w-full h-full object-cover" alt="" />
                  : <span className="text-white text-xs font-bold">{user?.name?.[0]?.toUpperCase()}</span>
                }
              </div>
              <div className="flex-1 flex gap-2">
                <input
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors"
                >
                  {submitting ? '...' : 'Post'}
                </button>
              </div>
            </form>
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-4">No comments yet. Be the first!</p>
              ) : (
                comments.map(comment => (
                  <CommentItem key={comment._id} comment={comment} postId={id} onDelete={handleCommentDeleted} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {editPost && (
        <CreatePostModal
          onClose={() => setEditPost(null)}
          onSuccess={(updated) => { setPost(prev => ({ ...prev, ...updated })); setEditPost(null); }}
          editPost={editPost}
        />
      )}
    </div>
  );
}
