import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me')
};

// Room API
export const roomAPI = {
  getRooms: () => api.get('/rooms'),
  getRoom: (id) => api.get(`/rooms/${id}`),
  createRoom: (data) => api.post('/rooms', data),
  joinRoom: (id) => api.post(`/rooms/${id}/join`),
  leaveRoom: (id) => api.post(`/rooms/${id}/leave`),
  getMyRooms: () => api.get('/rooms/my-rooms'),
  getRoomMembers: (id) => api.get(`/rooms/${id}/members`)
};

// Message API
export const messageAPI = {
  getMessages: (roomId, limit = 50, offset = 0) =>
    api.get(`/messages/room/${roomId}?limit=${limit}&offset=${offset}`)
};

export default api;
