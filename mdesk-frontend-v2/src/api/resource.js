import { request } from './client';

/** list / get / create / update / remove for a standard REST resource. */
export const createResource = path => ({
  list: () => request(path),
  get: id => request(`${path}/${id}`),
  create: body => request(path, 'POST', body),
  update: (id, body) => request(`${path}/${id}`, 'PUT', body),
  remove: id => request(`${path}/${id}`, 'DELETE')
});
