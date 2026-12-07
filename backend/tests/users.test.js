// Tests de /api/users (cuentas de administrador del panel)

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const h = require('./helpers');

const { app, request, modelos } = h;

before(h.conectar);
after(h.desconectar);
beforeEach(h.limpiarBase);

const eliminar = (token, id) => request(app).delete(`/api/users/${id}`).set(h.auth(token));

describe('GET /api/users', () => {
  it('un admin ve todas las cuentas, sin datos sensibles', async () => {
    const admin = await h.crearAdmin();
    await h.crearAdmin();
    const res = await request(app).get('/api/users').set(h.auth(admin.token));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 2);
    assert.ok(res.body.data.every((u) => u.role === 'admin'));
    h.esperarSinDatosSensibles(res);
  });

  it('sin token → 401', async () => {
    assert.equal((await request(app).get('/api/users')).status, 401);
  });
});

describe('DELETE /api/users/:id', () => {
  it('un admin elimina a otro, y el token del eliminado deja de servir', async () => {
    const admin = await h.crearAdmin();
    const otro = await h.crearAdmin();

    const res = await eliminar(admin.token, otro.user._id);
    assert.equal(res.status, 200);
    assert.equal(await modelos.User.countDocuments({ _id: otro.user._id }), 0);
    assert.equal((await request(app).get('/api/stats').set(h.auth(otro.token))).status, 403);
  });

  it('no puede eliminar su propia cuenta → 400', async () => {
    const admin = await h.crearAdmin();
    assert.equal((await eliminar(admin.token, admin.user._id)).status, 400);
    assert.equal(await modelos.User.countDocuments({ _id: admin.user._id }), 1);
  });

  it('usuario inexistente → 404; id mal formado → 400', async () => {
    const admin = await h.crearAdmin();
    assert.equal((await eliminar(admin.token, h.idInexistente())).status, 404);
    assert.equal((await eliminar(admin.token, 'no-es-un-id')).status, 400);
  });

  it('sin token → 401', async () => {
    const admin = await h.crearAdmin();
    assert.equal((await request(app).delete(`/api/users/${admin.user._id}`)).status, 401);
  });
});
