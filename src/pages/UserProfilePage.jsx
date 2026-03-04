import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getUserProfile, getUserPosts, followUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import { toast } from 'react-toastify';

export default function UserProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [profileRes, postsRes] = await Promise.all([
        getUserProfile(id),
        getUserPosts(id),
      ]);
      setProfile(profileRes.data.user);
      setPosts(postsRes.data.posts || []);
    } catch { toast.error('Failed to load profile'); }
    finally { setLoading(false); }
  };

  const handleFollow = async () => {
    try {
      await followUser(id);
      setFollowing(!following);
      toast.success(following ? 'Unfollowed' : 'Following!');
    } catch { toast.error('Failed to follow'); }
  };

  const isOwnProfile = user?._id === id;

  if (loading) return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16 flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-16">
        <div className="h-32 bg-gradient-to-r from-violet-900/30 via-fuchsia-900/30 to-slate-900" />
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 -mt-10 mb-6">
            <div className="flex items-end justify-between">
              <div className="flex items-end gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center overflow-hidden border-4 border-slate-900 -mt-14">
                  {profile?.photo ? <img src={profile.photo} className="w-full h-full object-cover" /> : (
                    <span className="text-white text-3xl font-bold">{profile?.name?.[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">{profile?.name}</h1>
                  <p className="text-slate-400 text-sm">{profile?.email}</p>
                </div>
              </div>
              {!isOwnProfile && (
                <button onClick={handleFollow}
                  className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${following ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-violet-600 hover:bg-violet-500 text-white'}`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              )}
            </div>

            <div className="flex gap-6 mt-4 pt-4 border-t border-slate-800">
              <div><p className="text-2xl font-bold text-white">{posts.length}</p><p className="text-slate-500 text-xs">Posts</p></div>
              {profile?.followersCount !== undefined && (
                <div><p className="text-2xl font-bold text-white">{profile.followersCount}</p><p className="text-slate-500 text-xs">Followers</p></div>
              )}
              {profile?.followingCount !== undefined && (
                <div><p className="text-2xl font-bold text-white">{profile.followingCount}</p><p className="text-slate-500 text-xs">Following</p></div>
              )}
            </div>
          </div>

          <div className="space-y-4 pb-8">
            {posts.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-slate-500">No posts yet</p>
              </div>
            ) : posts.map(post => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
