import { useCallback, useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { PencilIcon, PlusIcon, ShieldIcon, TrashIcon } from '@/components/Icons';
import api from '@/api/client';
import { useTranslations } from '@/context/LocaleContext';

const emptyForm = { name: '', slug: '', description: '' };

export default function RolesPage() {
  const { t } = useTranslations();
  const [roles, setRoles] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [permOpen, setPermOpen] = useState(false);
  const [permRole, setPermRole] = useState(null);
  const [available, setAvailable] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [message, setMessage] = useState('');
  const searchTimeout = useRef(null);

  const load = useCallback(async () => {
    const { data } = await api.get('/admin/roles', {
      params: { search: search || undefined, page, per_page: 15 },
    });
    setRoles(data.data || []);
    setMeta(data.meta);
  }, [search, page]);

  useEffect(() => {
    load().catch(() => setMessage(t('admin.roles.load_error')));
  }, [load, t]);

  const onSearch = (value) => {
    setSearch(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => setPage(1), 300);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (role) => {
    setEditing(role);
    setForm({
      name: role.name,
      slug: role.slug,
      description: role.description || '',
    });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/roles/${editing.id}`, form);
        setMessage(t('admin.roles.updated'));
      } else {
        await api.post('/admin/roles', form);
        setMessage(t('admin.roles.created'));
      }
      setOpen(false);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.roles.save_error'));
    }
  };

  const remove = async (role) => {
    if (!window.confirm(t('admin.roles.delete_confirm', { name: role.name }))) return;
    try {
      await api.delete(`/admin/roles/${role.id}`);
      setMessage(t('admin.roles.deleted'));
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.roles.delete_error'));
    }
  };

  const openPermissions = async (role) => {
    setPermRole(role);
    const { data } = await api.get(`/admin/roles/${role.id}/permissions`);
    setAvailable(data.available || []);
    setAssigned(data.assigned || []);
    setPermOpen(true);
  };

  const moveToAssigned = (permission) => {
    setAvailable((prev) => prev.filter((p) => p.id !== permission.id));
    setAssigned((prev) => [...prev, permission].sort((a, b) => a.name.localeCompare(b.name)));
  };

  const moveToAvailable = (permission) => {
    setAssigned((prev) => prev.filter((p) => p.id !== permission.id));
    setAvailable((prev) => [...prev, permission].sort((a, b) => a.name.localeCompare(b.name)));
  };

  const savePermissions = async () => {
    await api.put(`/admin/roles/${permRole.id}/permissions`, {
      permission_ids: assigned.map((p) => p.id),
    });
    setMessage(t('admin.roles.permissions_updated'));
    setPermOpen(false);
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
              title={t('admin.roles.add_role')}
            >
              <PlusIcon className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{t('admin.roles.title')}</h2>
          </div>
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t('admin.roles.search_placeholder')}
            className="w-full max-w-sm rounded-md border-gray-300 shadow-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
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
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.roles.name')}</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.roles.slug')}</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.roles.users_count')}</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">{t('admin.roles.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 dark:text-gray-100">
              {roles.map((role) => (
                <tr key={role.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{role.name}</div>
                    {role.description && <div className="text-xs text-gray-500 dark:text-gray-400">{role.description}</div>}
                  </td>
                  <td className="px-4 py-3">{role.slug}</td>
                  <td className="px-4 py-3">{role.users_count ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openPermissions(role)}
                        title={t('admin.roles.manage_permissions')}
                        className="rounded-md p-1.5 text-secondary-700 hover:bg-secondary-50 dark:text-secondary-300 dark:hover:bg-secondary-500/20"
                      >
                        <ShieldIcon className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(role)}
                        title={t('admin.roles.edit')}
                        className="rounded-md p-1.5 text-primary-700 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-500/20"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      {role.slug !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => remove(role)}
                          title={t('admin.roles.delete')}
                          className="rounded-md p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!roles.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    {t('admin.roles.empty')}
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
        title={editing ? t('admin.roles.edit_modal_title') : t('admin.roles.create_modal_title')}
      >
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-sm font-medium">{t('admin.roles.name')}</label>
            <input className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.roles.slug')}</label>
            <input className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.roles.description_label')}</label>
            <textarea className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
              {t('admin.roles.cancel')}
            </button>
            <button type="submit" className="rounded-md bg-primary-600 px-4 py-2 text-sm text-white">
              {t('admin.roles.save')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        show={permOpen}
        onClose={() => setPermOpen(false)}
        title={t('admin.roles.permissions_title', { name: permRole?.name || '' })}
        maxWidth="2xl"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h4 className="mb-2 text-sm font-semibold">{t('admin.roles.available_permissions')}</h4>
            <div className="max-h-64 space-y-1 overflow-y-auto rounded border border-gray-200 p-2 dark:border-gray-600">
              {available.map((p) => (
                <button key={p.id} type="button" onClick={() => moveToAssigned(p)} className="block w-full rounded px-2 py-1 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
                  {p.name}
                </button>
              ))}
              {!available.length && <p className="text-xs text-gray-400">{t('admin.roles.no_available_permissions')}</p>}
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold">{t('admin.roles.assigned_permissions')}</h4>
            <div className="max-h-64 space-y-1 overflow-y-auto rounded border border-gray-200 p-2 dark:border-gray-600">
              {assigned.map((p) => (
                <button key={p.id} type="button" onClick={() => moveToAvailable(p)} className="block w-full rounded px-2 py-1 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
                  {p.name}
                </button>
              ))}
              {!assigned.length && <p className="text-xs text-gray-400">{t('admin.roles.no_assigned_permissions')}</p>}
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={() => setPermOpen(false)} className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
            {t('admin.roles.cancel')}
          </button>
          <button type="button" onClick={savePermissions} className="rounded-md bg-primary-600 px-4 py-2 text-sm text-white">
            {t('admin.roles.save_permissions')}
          </button>
        </div>
      </Modal>
    </AuthenticatedLayout>
  );
}
