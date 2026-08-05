import { useCallback, useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/Icons';
import api from '@/api/client';
import { useTranslations } from '@/context/LocaleContext';

const emptyForm = { name: '', description: '' };

export default function PermissionsPage() {
  const { t } = useTranslations();
  const [permissions, setPermissions] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const searchTimeout = useRef(null);

  const load = useCallback(async () => {
    const { data } = await api.get('/admin/permissions', {
      params: { search: search || undefined, page, per_page: 15 },
    });
    setPermissions(data.data || []);
    setMeta(data.meta);
  }, [search, page]);

  useEffect(() => {
    load().catch(() => setMessage(t('admin.permissions.load_error')));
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

  const openEdit = (permission) => {
    setEditing(permission);
    setForm({
      name: permission.name,
      description: permission.description || '',
    });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/permissions/${editing.id}`, form);
        setMessage(t('admin.permissions.updated'));
      } else {
        await api.post('/admin/permissions', form);
        setMessage(t('admin.permissions.created'));
      }
      setOpen(false);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.permissions.save_error'));
    }
  };

  const remove = async (permission) => {
    if (!window.confirm(t('admin.permissions.delete_confirm', { name: permission.name }))) return;
    try {
      await api.delete(`/admin/permissions/${permission.id}`);
      setMessage(t('admin.permissions.deleted'));
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.permissions.delete_error'));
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
              title={t('admin.permissions.add_permission')}
            >
              <PlusIcon className="h-5 w-5" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{t('admin.permissions.title')}</h2>
          </div>
          <input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t('admin.permissions.search_placeholder')}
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
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.permissions.name')}</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.permissions.description_label')}</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">{t('admin.permissions.roles_count')}</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">{t('admin.permissions.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 dark:text-gray-100">
              {permissions.map((permission) => (
                <tr key={permission.id}>
                  <td className="px-4 py-3 font-medium">{permission.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{permission.description || '—'}</td>
                  <td className="px-4 py-3">{permission.roles_count ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(permission)}
                        title={t('admin.permissions.edit')}
                        className="rounded-md p-1.5 text-primary-700 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-500/20"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(permission)}
                        title={t('admin.permissions.delete')}
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!permissions.length && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    {t('admin.permissions.empty')}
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
        title={editing ? t('admin.permissions.edit_modal_title') : t('admin.permissions.create_modal_title')}
      >
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="text-sm font-medium">{t('admin.permissions.name')}</label>
            <input className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.permissions.description_label')}</label>
            <textarea className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
              {t('admin.permissions.cancel')}
            </button>
            <button type="submit" className="rounded-md bg-primary-600 px-4 py-2 text-sm text-white">
              {t('admin.permissions.save')}
            </button>
          </div>
        </form>
      </Modal>
    </AuthenticatedLayout>
  );
}
