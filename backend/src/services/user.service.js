// Service: Usuarios (cuentas de administrador del panel)
// Un admin ve todas las cuentas y puede eliminar las de otros admins.
// El alta se hace con POST /auth/register (ver auth.service.js).

const User = require('../models/User');
const ApiError = require('../utils/ApiError');

exports.list = async function list() {
  return User.find()
    .select('firstName lastName email phone role createdAt')
    .sort({ createdAt: -1 });
};

exports.remove = async function remove(id, currentUserId) {
  // Así un admin no puede borrarse a sí mismo por error (y siempre queda al menos uno).
  if (String(id) === String(currentUserId)) {
    throw new ApiError(400, 'No podés eliminar tu propia cuenta');
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw new ApiError(404, 'Usuario no encontrado');
  }
};
