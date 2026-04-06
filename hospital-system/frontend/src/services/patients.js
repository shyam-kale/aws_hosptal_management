import api from './api';

export const getPatients = () => api.get('/api/patients/');
export const getPatient = (id) => api.get(`/api/patients/${id}`);
export const createPatient = (data) => api.post('/api/patients/', data);
export const updatePatient = (id, data) => api.put(`/api/patients/${id}`, data);
export const deletePatient = (id) => api.delete(`/api/patients/${id}`);
export const uploadDocument = (id, file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post(`/api/patients/${id}/documents`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
export const getDocumentUrl = (patientId, key) =>
  api.get(`/api/patients/${patientId}/documents/${encodeURIComponent(key)}`);
