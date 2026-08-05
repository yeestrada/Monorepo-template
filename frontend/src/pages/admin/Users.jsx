import { useCallback, useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/Icons';
import api from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  role_id: '',
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const { t } = useTranslations();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const searchTimeout = useRef(null);

  const load = useCallback(async () => {
    const { data } = await api.get('/admin/users', {
      params: { search: search || undefined, page, per_page: 15 },
    });
    setUsers(data.data || []);
    setMeta(data.meta);
    setRoles(data.roles || []);
  }, [search, page]);

  useEffect(() => {
    load().catch(() => setMessage(t('admin.users.load_error')));
  }, [load, t]);

  const onSearch = (value) => {
    setSearch(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => setPage(1), 300);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      role_id: roles.find((r) => r.slug === 'user')?.id?.toString() || roles[0]?.id?.toString() || '',
    });
    setErrors({});
    setOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      password_confirmation: '',
      role_id: user.role_id?.toString() || '',
    });
    setErrors({});
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    try {
      if (editing) {
        await api.put(`/admin/users/${editing.id}`, form);
        setMessage(t('admin.users.updated'));
      } else {
        await api.post('/admin/users', form);
        setMessage(t('admin.users.created'));
      }
      setOpen(false);
      await load();
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      setMessage(err.response?.data?.message || t('admin.users.save_error'));
    }
  };

  const remove = async (user) => {
    if (!window.confirm(t('admin.users.delete_confirm', { name: user.name }))) return;
    try {
      await api.delete(`/admin/users/${user.id}`);
      setMessage(t('admin.users.deleted'));
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.users.delete_error'));
    }
  };

  return (
    <AuthenticatedLayout
      showAdminSidebar
      header={
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openCreate}
              className="rounded-lg bg-green-600 p-2 text-white hover:bg-green-700"
              title={t('admin.users.add_user')}
            >
              <PlusIcon className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{t('admin.users.title')}</h2>
          </div>
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t('admin.users.search_placeholder')}
            className="w-full max-w-sm rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
          />
        </div>
      }
    >
      <div className="p-4 sm:p-6">
        {message && <div className="mb-4 rounded-md bg-primary-50 px-3 py-2 text-sm text-primary-800 dark:bg-primary-500/20 dark:text-primary-200">{message}</div>}
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-600 dark:bg-gray-800">
          <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/40">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.users.name')}</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.users.email')}</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.users.role')}</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">{t('admin.users.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 dark:text-gray-100">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-3">{user.name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{user.role?.name || '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(user)}
                        title={t('admin.users.edit')}
                        className="rounded-md p-1.5 text-primary-700 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-500/20"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      {currentUser?.id !== user.id && (
                        <button
                          type="button"
                          onClick={() => remove(user)}
                          title={t('admin.users.delete')}
                          className="rounded-md p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!users.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    {t('admin.users.empty')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination meta={meta} onPageChange={setPage} />
        </div>
      </div>

      <Modal
        show={open}
        onClose={() => setOpen(false)}
        title={editing ? t('admin.users.edit_modal_title') : t('admin.users.create_modal_title')}
      >
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-sm font-medium">{t('admin.users.name')}</label>
            <input
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            {errors.name && <p className="text-xs text-red-600">{errors.name[0]}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.users.email')}</label>
            <input
              type="email"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            {errors.email && <p className="text-xs text-red-600">{errors.email[0]}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.users.role')}</label>
            <select
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              value={form.role_id}
              onChange={(e) => setForm({ ...form, role_id: e.target.value })}
              required
            >
              <option value="">{t('admin.users.select_role')}</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
          {!editing && (
            <>
              <div>
                <label className="text-sm font-medium">{t('admin.users.password')}</label>
                <input
                  type="password"
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">{t('admin.users.password_confirmation')}</label>
                <input
                  type="password"
                  className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  value={form.password_confirmation}
                  onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                  required
                />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
              {t('admin.users.cancel')}
            </button>
            <button type="submit" className="rounded-md bg-primary-600 px-4 py-2 text-sm text-white">
              {t('admin.users.save')}
            </button>
          </div>
        </form>
      </Modal>
    </AuthenticatedLayout>
  );
}
