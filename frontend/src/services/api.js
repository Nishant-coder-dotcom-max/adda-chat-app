import axios from 'axios';

const API_BASE_URL = '/api';
const TOKEN_KEY = 'token';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (fullName, email, password) =>
    api.post('/auth/register', { fullName, email, password }),
};

// User APIs
export const userAPI = {
  getCurrentUser: () => api.get('/users/profile'),
  getUserById: (id) => api.get(`/users/${id}`),
  getAllUsers: () => api.get('/users'),
  getOnlineUsers: () => api.get('/users/online/all'),
  searchUsers: (term) => api.get(`/users/search/${term}`),
  updateUserStatus: (id, status) => api.put(`/users/${id}/status`, status),
  setUserOnline: (id) => api.put(`/users/${id}/online`),
  setUserOffline: (id) => api.put(`/users/${id}/offline`),
};

// Chat APIs
export const chatAPI = {
  sendMessage: (data) => api.post('/chats', data),
  getChatHistory: (userId1, userId2) => api.get(`/chats/${userId1}/${userId2}`),
  markMessageAsRead: (chatId) => api.put(`/chats/${chatId}/read`),
  getUnreadCount: (userId, senderId) => api.get(`/chats/${userId}/unread-count/${senderId}`),
  getTotalUnreadCount: (userId) => api.get(`/chats/${userId}/total-unread`),
};

// Group APIs
export const groupAPI = {
  createGroup: (name, description) => api.post('/groups', { groupName: name, description }),
  getGroupById: (id) => api.get(`/groups/${id}`),
  getUserGroups: (userId) => api.get(`/groups/user/${userId}`),
  getGroupMembers: (groupId) => api.get(`/groups/${groupId}/members`),
  addMemberToGroup: (groupId, userId) => api.post(`/groups/${groupId}/members/${userId}`),
  removeMemberFromGroup: (groupId, userId) => api.delete(`/groups/${groupId}/members/${userId}`),
  searchGroups: (term) => api.get(`/groups/search/${term}`),
};

// Group Message APIs
export const groupMessageAPI = {
  sendMessage: (data) => api.post('/group-messages', data),
  getGroupMessages: (groupId) => api.get(`/group-messages/${groupId}`),
  deleteMessage: (messageId) => api.delete(`/group-messages/${messageId}`),
};

export default api;
