// Usuarios del panel: las cuentas de administrador. Un admin puede dar de alta
// otra cuenta (es el único registro del sistema) o eliminar la de otro admin.
// No puede eliminar la propia.
import { useState } from 'react';
import { deleteUser, getUsers } from '../../api/users';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import Spinner from '../../components/Spinner';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { formatDate } from '../../utils/format';
import admin from './Admin.module.css';
import UserFormModal from './UserFormModal';

function UserRow({ user, isMe, onDelete }) {
  return (
    <tr>
      <td data-label="Nombre" className={admin.name}>
        {user.firstName} {user.lastName}
        {isMe && <span className={admin.muted}> (vos)</span>}
      </td>
      <td data-label="Email">{user.email}</td>
      <td data-label="Teléfono" className={admin.mono}>
        {user.phone}
      </td>
      <td data-label="Alta" className={admin.muted}>
        {formatDate(user.createdAt)}
      </td>
      <td className={admin.plain}>
        {!isMe && (
          <div className={admin.actions}>
            <Button variant="danger" size="sm" onClick={() => onDelete(user)}>
              Eliminar
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const { showToast } = useToast();
  const { data: users, loading, error, reload } = useFetch(getUsers, []);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function handleSaved() {
    setCreating(false);
    showToast('Administrador creado');
    reload();
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteUser(toDelete._id);
      showToast('Administrador eliminado');
      reload();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  let content;
  if (loading && !users) content = <Spinner />;
  else if (error) content = <ErrorState message={error.message} onRetry={reload} />;
  else if (users.length === 0) content = <EmptyState title="Todavía no hay cuentas" />;
  else
    content = (
      <div className={admin.tableWrap}>
        <table className={admin.table}>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Email</th>
              <th scope="col">Teléfono</th>
              <th scope="col">Alta</th>
              <th scope="col">
                <span className="visually-hidden">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <UserRow
                key={user._id}
                user={user}
                isMe={me && user._id === me._id}
                onDelete={setToDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    );

  const name = toDelete ? `${toDelete.firstName} ${toDelete.lastName}` : '';

  return (
    <>
      <div className={admin.toolbar}>
        <p className={admin.count}>
          {users ? `${users.length} ${users.length === 1 ? 'administrador' : 'administradores'}` : ''}
        </p>
        <Button variant="dark" onClick={() => setCreating(true)}>
          Nuevo administrador
        </Button>
      </div>

      {content}

      <UserFormModal open={creating} onClose={() => setCreating(false)} onSaved={handleSaved} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar administrador"
        message={`${name} ya no va a poder entrar al panel. ¿Seguro que querés eliminar su cuenta?`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
