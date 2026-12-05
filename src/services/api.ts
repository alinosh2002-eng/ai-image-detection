import { AnalysisRecord, DatasetStats, ModelMetric, User } from '../types';

export const getStoredToken = () => localStorage.getItem('ai_token');
export const setSession = (token: string, user: User) => {
  localStorage.setItem('ai_token', token);
  localStorage.setItem('ai_user', JSON.stringify(user));
};
export const clearSession = () => {
  localStorage.removeItem('ai_token');
  localStorage.removeItem('ai_user');
};

export async function loginUser(email: string, password: string) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  setSession(data.token, data.user);
  return data;
}

export async function registerUser(name: string, email: string, password: string) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Register failed');
  setSession(data.token, data.user);
  return data;
}

export async function getCurrentUser(): Promise<User | null> {
  const u = localStorage.getItem('ai_user');
  return u ? JSON.parse(u) : null;
}

export async function analyzeImage(imageBase64: string, imageName: string, preferredModel: 'ResNet-50' | 'EfficientNet-B0') {
  const res = await fetch('/api/detect/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getStoredToken()}` },
    body: JSON.stringify({ imageBase64, imageName, preferredModel }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Analysis failed');
  return data;
}

export async function fetchAnalysisRecords(): Promise<AnalysisRecord[]> {
  const res = await fetch('/api/detect/records', { headers: { Authorization: `Bearer ${getStoredToken()}` } });
  if (res.ok) {
    const data = await res.json();
    return data.records;
  }
  return [];
}

export async function deleteAnalysisRecord(id: string) {
  await fetch(`/api/detect/records/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${getStoredToken()}` } });
}

export async function fetchDatasetStats(): Promise<DatasetStats> {
  const res = await fetch('/api/dataset');
  return await res.json();
}

export async function fetchModelMetrics(): Promise<ModelMetric[]> {
  const res = await fetch('/api/models');
  const data = await res.json();
  return data.models;
}