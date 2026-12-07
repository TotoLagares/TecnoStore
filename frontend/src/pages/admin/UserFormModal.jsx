// Modal para dar de alta un administrador nuevo (POST /auth/register).
// Es el único "registro" del sistema: el visitante usa el sitio sin cuenta.
import { useEffect, useState } from 'react';
import { createUser } from '../../api/users';
import Button from '../../components/Button';
import Field from '../../components/Field';
import Modal from '../../components/Modal';
import useForm from '../../hooks/useForm';
import { validateRegister } from '../../utils/validators';
import PasswordRules from '../auth/PasswordRules';
import ShowPasswordButton from '../auth/ShowPasswordButton';
import auth from '../auth/Auth.module.css';
import admin from './Admin.module.css';

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' };

export default function UserFormModal({ open, onClose, onSaved }) {
  const form = useForm(EMPTY, validateRegister);
  const { values, errors, submitting } = form;
  const [showPassword, setShowPassword] = useState(false);

  // Cada vez que se abre, el formulario arranca vacío.
  useEffect(() => {
    if (!open) return;
    form.reset(EMPTY);
    setShowPassword(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.validateAll()) return;

    form.setSubmitting(true);
    try {
      const saved = await createUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
      });
      onSaved(saved);
    } catch (err) {
      // 409: el email ya lo usa otra cuenta -> se muestra en el campo.
      if (err.status === 409) form.setFieldErrors({ email: err.message });
      else form.setFieldErrors(err.fieldErrors);
    } finally {
      form.setSubmitting(false);
    }
  }

  function field(name, label, props = {}) {
    return (
      <Field
        label={label}
        name={name}
        value={values[name]}
        onChange={form.handleChange}
        onBlur={form.handleBlur}
        error={errors[name]}
        {...props}
      />
    );
  }

  return (
    <Modal
      open={open}
      title="Nuevo administrador"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" form="user-form" variant="primary" disabled={submitting}>
            {submitting ? 'Creando…' : 'Crear administrador'}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit} noValidate className={admin.modalForm}>
        <div className={auth.row}>
          {field('firstName', 'Nombre', { autoComplete: 'off', maxLength: 60 })}
          {field('lastName', 'Apellido', { autoComplete: 'off', maxLength: 60 })}
        </div>
        {field('email', 'Email', { type: 'email', autoComplete: 'off' })}
        {field('phone', 'Teléfono', { type: 'tel', autoComplete: 'off', maxLength: 25 })}
        {field('password', 'Contraseña', {
          type: showPassword ? 'text' : 'password',
          autoComplete: 'new-password',
          action: (
            <ShowPasswordButton
              visible={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
              controls="field-password field-confirmPassword"
            />
          ),
        })}
        <PasswordRules password={values.password} />
        {field('confirmPassword', 'Confirmar contraseña', {
          type: showPassword ? 'text' : 'password',
          autoComplete: 'new-password',
        })}
      </form>
    </Modal>
  );
}
