// Endpoints de /api/users y alta de cuentas (solo admin)
import { request } from './client';

export async function getUsers() {
  const json = await request('/users');
  return json.data;
}

// No hay registro público: un admin con sesión da de alta otra cuenta de admin.
export async function createUser(data) {
  const json = await request('/auth/register', { method: 'POST', body: data });
  return json.data;
}

export async function deleteUser(id) {
  const json = await request(`/users/${id}`, { method: 'DELETE' });
  return json.message;
}
