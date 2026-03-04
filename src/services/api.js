import axios from 'axios';

const api = axios.create({ baseURL: 'https://route-posts.routemisr.com' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    console.error(`❌ ${err.response?.status} ${err.config?.url}`, err.response?.data);
    return Promise.reject(err);
  }
);


export const login    = (data) => api.post('/users/signin', data);
export const signup   = (data) => api.post('/users/signup', data);
export const changePassword = (data) => api.patch('/users/change-password', data);
export const uploadProfilePhoto = (formData) =>
  api.post('/users/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getMyProfile  = () => api.get('/users/profile-data');
export const getSuggestions = () => api.get('/users/suggestions?limit=10');
export const getUserProfile = (id) => api.get(`/users/${id}/profile`);
export const followUser     = (id) => api.post(`/users/${id}/follow`);
export const getUserPosts   = (id) => api.get(`/users/${id}/posts`);


export const getAllPosts = (page = 1) => api.get(`/posts?page=${page}&limit=10`);
export const createPost = (data) => api.post('/posts', data);
export const getPost    = (id) => api.get(`/posts/${id}`);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);
export const likePost   = (id) => api.post(`/posts/${id}/like`);

export const getPostComments = (postId, page = 1) =>
  api.get(`/posts/${postId}/comments?page=${page}&limit=10`);
export const createComment = (postId, data) =>
  api.post(`/posts/${postId}/comments`, data);
export const updateComment = (postId, commentId, data) =>
  api.put(`/posts/${postId}/comments/${commentId}`, data);
export const deleteComment = (postId, commentId) =>
  api.delete(`/posts/${postId}/comments/${commentId}`);

export default api;
