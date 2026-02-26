import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:3001/api',
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const authAPI = {
    register: (data) => API.post('/auth/register', data),
    login: (data) => API.post('/auth/login', data),
    getProfile: () => API.get('/auth/profile'),
    getBatchesSquads: () => API.get('/auth/batches-squads'), // public - no auth needed
};

export const seatsAPI = {
    getAvailability: (date) => API.get(`/seats/availability?date=${date}`),
    getCalendar: (weeks = 2) => API.get(`/seats/calendar?weeks=${weeks}`),
};

export const bookingsAPI = {
    book: (date) => API.post('/bookings', { date }),
    cancel: (id) => API.delete(`/bookings/${id}`),
    getMyBookings: () => API.get('/bookings/my'),
    getEligibility: (date) => API.get(`/bookings/eligibility?date=${date}`),
};

export const adminAPI = {
    getAnalytics: () => API.get('/admin/analytics'),
    getUsers: () => API.get('/admin/users'),
    getBookingsByDate: (date) => API.get(`/admin/bookings?date=${date}`),
    getBatchesSquads: () => API.get('/admin/batches-squads'),
};

export default API;
