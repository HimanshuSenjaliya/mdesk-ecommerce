import { request } from './client';

export const authApi = {
  login: credentials => request('/auth/login', 'POST', credentials),
  signup: data => request('/auth/signup', 'POST', data),
  logout: () => request('/auth/logout', 'POST')
};
