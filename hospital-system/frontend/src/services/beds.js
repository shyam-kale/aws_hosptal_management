import api from './api';

export const getBeds = () => api.get('/api/beds/');
export const createBed = (data) => api.post('/api/beds/', data);
export const assignBed = (bedId, patientId) => api.post(`/api/beds/${bedId}/assign`, { patient_id: patientId });
export const releaseBed = (bedId) => api.post(`/api/beds/${bedId}/release`);
export const updateBed = (bedId, data) => api.put(`/api/beds/${bedId}`, data);
