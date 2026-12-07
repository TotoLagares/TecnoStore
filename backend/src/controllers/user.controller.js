// Controller: Usuarios
const userService = require('../services/user.service');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async function list(req, res) {
  const users = await userService.list();
  res.json({ data: users });
});

exports.remove = asyncHandler(async function remove(req, res) {
  await userService.remove(req.params.id, req.userId);
  res.json({ message: 'Usuario eliminado correctamente' });
});
