const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    // Todas las cuentas son de administrador: el visitante usa el sitio sin
    // cuenta. El primer admin lo carga el seed y los demás los da de alta un
    // admin desde el panel (POST /auth/register).
    role: { type: String, enum: ['admin'], default: 'admin' },
    resetToken: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    // Cambio de contraseña pendiente: la nueva queda guardada (hasheada) hasta
    // que el usuario la confirma desde el link que le llega por mail.
    pendingPasswordHash: { type: String, select: false },
    passwordChangeToken: { type: String, select: false },
    passwordChangeExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Al convertir a JSON (respuestas de la API) nunca se incluyen los datos
// sensibles, aunque el documento los tenga cargados (por ejemplo, recién creado).
userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.passwordHash;
    delete ret.resetToken;
    delete ret.resetTokenExpires;
    delete ret.pendingPasswordHash;
    delete ret.passwordChangeToken;
    delete ret.passwordChangeExpires;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
