import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { createProject, deleteProject, fetchProjects, updateProject } from '../store/slices/workSlice';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../context/ToastContext';

const blankForm = { name: '', description: '', color: '#4F46E5', status: 'active' };

export default function ProjectsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { projects, loading, error } = useSelector((state) => state.work);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => { dispatch(fetchProjects()); }, [dispatch]);

  const closeModal = () => { setOpen(false); setEditing(null); setForm(blankForm); setFieldErrors({}); };
  const openCreate = () => { setEditing(null); setForm(blankForm); setFieldErrors({}); setOpen(true); };
  const openEdit = (project) => { setEditing(project); setForm({ name: project.name, description: project.description || '', color: project.color, status: project.status }); setFieldErrors({}); setOpen(true); };

  const submit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!form.name.trim()) errors.name = 'Project name is required.';
    if (!form.status) errors.status = 'Project status is required.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    const result = editing
      ? await dispatch(updateProject({ id: editing._id, payload: form }))
      : await dispatch(createProject(form));
    if (updateProject.fulfilled.match(result) || createProject.fulfilled.match(result)) {
      showToast({ type: 'success', message: editing ? 'Project updated.' : 'Project created.' });
      closeModal();
      dispatch(fetchProjects());
    } else {
      showToast({ type: 'error', message: result.payload || 'Unable to save project.' });
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteProject(deleteTarget._id));
    if (deleteProject.fulfilled.match(result)) {
      showToast({ type: 'success', message: 'Project deleted.' });
      setDeleteTarget(null);
    } else {
      showToast({ type: 'error', message: result.payload || 'Unable to delete project.' });
    }
  };

  const visible = projects.filter((project) => `${project.name} ${project.description}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm font-medium text-indigo-600">Workspace</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Projects</h1><p className="mt-1 text-sm text-slate-500">Organize work into clear initiatives.</p></div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" />New project</Button>
      </div>

      <Card className="p-4"><Input label="Search projects" name="projectSearch" placeholder="Search by name or description" value={search} onChange={(event) => setSearch(event.target.value)} /></Card>

      {loading && !projects.length ? <div className="flex min-h-52 items-center justify-center"><Spinner size="lg" /></div> : visible.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <Card key={project._id} className="p-5 transition-[border-color,box-shadow,transform] hover:border-slate-300"><div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: `${project.color}18`, color: project.color }}><FolderKanban className="h-5 w-5" /></span><Badge tone={project.status === 'completed' ? 'emerald' : project.status === 'archived' ? 'slate' : 'indigo'}>{project.status}</Badge></div>
              <h2 className="mt-4 truncate text-lg font-semibold text-slate-900">{project.name}</h2><p className="mt-1 min-h-10 text-sm text-slate-500">{project.description || 'No description'}</p>
              <div className="mt-5"><div className="mb-2 flex justify-between text-xs text-slate-500"><span>{project.completedTasks || 0} of {project.totalTasks || 0} tasks</span><span>{project.progress || 0}%</span></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${project.progress || 0}%`, backgroundColor: project.color }} /></div></div>
              <div className="mt-5 flex gap-2"><Button variant="secondary" size="sm" onClick={() => openEdit(project)}><Pencil className="h-4 w-4" />Edit</Button><Button variant="ghost" size="sm" onClick={() => setDeleteTarget(project)} className="text-rose-600"><Trash2 className="h-4 w-4" />Delete</Button></div>
            </Card>
          ))}
        </div>
      ) : <EmptyState title="No projects found" description={search ? 'Try a different search.' : 'Create your first project to organize tasks.'} action={<Button onClick={openCreate}>Create project</Button>} />}

      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

      <Modal open={open} onClose={closeModal} title={editing ? 'Edit project' : 'Create project'} description="Add the details your team needs to stay aligned.">
        <form onSubmit={submit} className="space-y-4"><Input label="Project name" name="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} error={fieldErrors.name} />
          <Input label="Description" name="description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Color" name="color" type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} /><Select label="Status" name="status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} error={fieldErrors.status}><option value="active">Active</option><option value="completed">Completed</option><option value="archived">Archived</option></Select></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button type="submit" loading={loading}>{editing ? 'Save changes' : 'Create project'}</Button></div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm deletion" description={`Delete "${deleteTarget?.name}" and all of its tasks? This action cannot be undone.`}>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button onClick={remove} loading={loading} className="bg-rose-600 hover:bg-rose-700 active:bg-rose-800">Delete project</Button>
        </div>
      </Modal>
    </div>
  );
}
