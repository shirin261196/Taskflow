import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, updateUserProfile } from '../store/slices/authSlice';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { user, loading, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '', jobTitle: '', currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (user) setForm((current) => ({ ...current, name: user.name || '', email: user.email || '', jobTitle: user.jobTitle || '' }));
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    const payload = { name: form.name, email: form.email, jobTitle: form.jobTitle };
    if (form.newPassword) { payload.currentPassword = form.currentPassword; payload.newPassword = form.newPassword; }
    const result = await dispatch(updateUserProfile(payload));
    if (updateUserProfile.fulfilled.match(result)) {
      showToast({ type: 'success', message: 'Profile updated.' });
      setForm((current) => ({ ...current, currentPassword: '', newPassword: '' }));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><p className="text-sm font-medium text-indigo-600">Account</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Profile &amp; Settings</h1><p className="mt-1 text-sm text-slate-500">Manage your personal information and password.</p></div>
      <Card className="p-5 sm:p-7"><form onSubmit={submit} className="space-y-6"><div className="grid gap-4 sm:grid-cols-2"><Input label="Full name" name="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /><Input label="Email address" name="email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div><Input label="Job title" name="jobTitle" value={form.jobTitle} onChange={(event) => setForm({ ...form, jobTitle: event.target.value })} />
        <div className="border-t border-slate-200 pt-5"><h2 className="font-semibold text-slate-900">Change password</h2><p className="mt-1 text-sm text-slate-500">Leave these fields empty to keep your current password.</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label="Current password" name="currentPassword" type="password" value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} /><Input label="New password" name="newPassword" type="password" value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} /></div></div>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}<div className="flex justify-end"><Button type="submit" loading={loading} onClick={() => dispatch(clearAuthError())}>Save changes</Button></div>
      </form></Card>
    </div>
  );
}
