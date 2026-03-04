import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateComment, deleteComment } from '../services/api';
import { toast } from 'react-toastify';

export default function CommentItem({ comment, postId, onDelete }) {
  const { user } = useAuth();
  const [editing, setEditing]       = useState(false);
  const [editContent, setEditContent] = useState(comment.content || comment.comment || '');
  const [content, setContent]       = useState(comment.content || comment.comment || '');
  const [loading, setLoading]       = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting]     = useState(false);

  const isOwner = user?._id === comment.commentCreator?._id || user?._id === comment.user?._id;
  const author  = comment.commentCreator || comment.user;

  const handleUpdate = async () => {
    if (!editContent.trim()) return;
    setLoading(true);
    try {
      await updateComment(postId, comment._id, { content: editContent });
      setContent(editContent);
      setEditing(false);
      toast.success('Comment updated');
    } catch { toast.error('Failed to update comment'); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteComment(postId, comment._id);
      toast.success('Comment deleted');
      onDelete?.(comment._id);
    } catch {
      toast.error('Failed to delete comment');
      setConfirmDelete(false);
    } finally { setDeleting(false); }
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <div className="flex gap-3 group">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex-shrink-0 overflow-hidden flex items-center justify-center">
        {author?.photo
          ? <img src={author.photo} className="w-full h-full object-cover" alt="" />
          : <span className="text-white text-xs font-bold">{author?.name?.[0]?.toUpperCase() || '?'}</span>
        }
      </div>

      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="bg-slate-800 rounded-xl p-3">
            <textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              className="w-full bg-transparent text-white text-sm resize-none focus:outline-none"
              rows={2}
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleUpdate}
                disabled={loading || !editContent.trim()}
                className="px-3 py-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => { setEditing(false); setEditContent(content); }}
                className="px-3 py-1 text-slate-400 hover:text-white text-xs transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800 rounded-xl px-3 py-2">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-white text-xs font-semibold">{author?.name || 'Unknown'}</span>
              <span className="text-slate-500 text-xs">{timeAgo(comment.createdAt)}</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">{content}</p>
          </div>
        )}
        {confirmDelete && !editing && (
          <div className="mt-2 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
            <span className="text-red-400 text-xs flex-1">Delete this comment?</span>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-3 py-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
            >
              {deleting ? '...' : 'Delete'}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1 text-slate-400 hover:text-white text-xs transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {isOwner && !editing && !confirmDelete && (
          <div className="flex gap-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setEditing(true)}
              className="text-xs text-slate-500 hover:text-violet-400 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="text-xs text-slate-500 hover:text-red-400 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
