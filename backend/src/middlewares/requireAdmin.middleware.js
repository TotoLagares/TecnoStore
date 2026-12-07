const User = require('../models/User');
const ApiError = require('../utils/ApiError');

// Va después de verifyToken: deja pasar solo a los usuarios con rol admin.
// Se consulta la base (no solo el token), así si se elimina una cuenta su
// token deja de servir en el momento, sin esperar a que venza.
module.exports = async function requireAdmin(req, res, next) {
  try {
    const user = await User.findById(req.userId).select('role');
    if (!user || user.role !== 'admin') {
      return next(new ApiError(403, 'No tenés permisos de administrador'));
    }
    next();
  } catch (err) {
    next(err);
  }
};
