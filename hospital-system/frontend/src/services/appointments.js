import api from './api';

export const getAppointments = () => api.get('/api/appointments/');
export const getPatientAppointments = (patientId) => api.get(`/api/appointments/patient/${patientId}`);
export const createAppointment = (data) => api.post('/api/appointments/', data);
export const updateAppointment = (id, data) => api.put(`/api/appointments/${id}`, data);
