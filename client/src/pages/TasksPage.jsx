import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { createTask, deleteTask, fetchProjects, fetchTasks, updateTask, updateTaskStatus } from '../store/slices/workSlice';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../context/ToastContext';

const blankForm = { title: '', description: '', project: '', status: 'todo', priority: 'medium', dueDate: '' };
const statusTone = { todo: 'slate', in_progress: 'amber', completed: 'emerald' };

export default function TasksPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { tasks, projects, loading, error } = useSelector((state) => state.work);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  useEffect(() => { dispatch(fetchProjects()); dispatch(fetchTasks()); }, [dispatch]);

  const closeModal = () => { setOpen(false); setEditing(null); setForm(blankForm); setFieldErrors({}); };
  const openCreate = () => { setEditing(null); setForm({ ...blankForm, project: projects[0]?._id || '' }); setFieldErrors({}); setOpen(true); };
  const openEdit = (task) => { setEditing(task); setForm({ title: task.title, description: task.description || '', project: task.project?._id || '', status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' }); setFieldErrors({}); setOpen(true); };

  const submit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!form.title.trim()) errors.title = 'Task title is required.';
    if (!form.project) errors.project = 'Select a project for this task.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    const payload = { ...form, dueDate: form.dueDate || null };
    const result = editing ? await dispatch(updateTask({ id: editing._id, payload })) : await dispatch(createTask(payload));
    if (updateTask.fulfilled.match(result) || createTask.fulfilled.match(result)) {
      showToast({ type: 'success', message: editing ? 'Task updated.' : 'Task created.' }); closeModal(); dispatch(fetchTasks());
    } else showToast({ type: 'error', message: result.payload || 'Unable to save task.' });
  };

  const remove = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteTask(deleteTarget._id));
    if (deleteTask.fulfilled.match(result)) {
      showToast({ type: 'success', message: 'Task deleted.' });
      setDeleteTarget(null);
    } else {
      showToast({ type: 'error', message: result.payload || 'Unable to delete task.' });
    }
  };
  const changeStatus = async (task, status) => { await dispatch(updateTaskStatus({ id: task._id, status })); };
  const visible = tasks.filter((task) => (!statusFilter || task.status === statusFilter) && (!priorityFilter || task.priority === priorityFilter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-indigo-600">Work queue</p><h1 className="mt-1 text-2xl font-bold text-slate-950">Tasks</h1><p className="mt-1 text-sm text-slate-500">Prioritize and track your daily work.</p></div><Button onClick={openCreate} disabled={!projects.length}><Plus className="h-4 w-4" />New task</Button></div>

      <Card className="grid gap-4 p-4 sm:grid-cols-2"><Select label="Status" name="statusFilter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option><option value="todo">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option></Select><Select label="Priority" name="priorityFilter" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option value="">All priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Select></Card>

      {loading && !tasks.length ? <div className="flex min-h-52 items-center justify-center"><Spinner size="lg" /></div> : visible.length ? (
        <Card className="overflow-hidden"><div className="divide-y divide-slate-100">{visible.map((task) => (
          <div key={task._id} className="grid gap-4 p-4 transition-colors hover:bg-slate-50/70 md:grid-cols-[minmax(0,1fr)_160px_140px_120px] md:items-center md:p-5">
            <div className="min-w-0"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: task.project?.color || '#94A3B8' }} /><p className="truncate font-semibold text-slate-900">{task.title}</p></div><p className="mt-1 truncate text-sm text-slate-500">{task.project?.name || 'No project'} · {task.description || 'No description'}</p></div>
            <Select name={`status-${task._id}`} value={task.status} onChange={(event) => changeStatus(task, event.target.value)} aria-label={`Status for ${task.title}`}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option></Select>
            <Badge tone={task.priority === 'high' ? 'rose' : task.priority === 'medium' ? 'amber' : 'slate'}>{task.priority} priority</Badge>
            <div className="flex items-center justify-between sm:justify-end"><span className="flex items-center gap-1 text-xs text-slate-500"><CalendarDays className="h-4 w-4" />{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}</span><div className="flex"><Button variant="ghost" size="sm" onClick={() => openEdit(task)} aria-label="Edit task"><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="sm" onClick={() => setDeleteTarget(task)} aria-label="Delete task" className="text-rose-600"><Trash2 className="h-4 w-4" /></Button></div></div>
          </div>
        ))}</div></Card>
      ) : <EmptyState title="No tasks found" description={projects.length ? 'Try another filter or create a new task.' : 'Create a project before adding tasks.'} action={projects.length ? <Button onClick={openCreate}>Create task</Button> : null} />}
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}

      <Modal open={open} onClose={closeModal} title={editing ? 'Edit task' : 'Create task'} size="lg">
        <form onSubmit={submit} className="space-y-4"><Input label="Task title" name="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} error={fieldErrors.title} /><Input label="Description" name="description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <Select label="Project" name="project" value={form.project} onChange={(event) => setForm({ ...form, project: event.target.value })} error={fieldErrors.project}><option value="">Select project</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}</Select>
          <div className="grid gap-4 sm:grid-cols-3"><Select label="Status" name="status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="completed">Completed</option></Select><Select label="Priority" name="priority" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Select><Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={closeModal}>Cancel</Button><Button type="submit" loading={loading}>{editing ? 'Save changes' : 'Create task'}</Button></div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm deletion" size="sm">
        <div className="p-4 text-center"><p className="text-sm text-slate-500">Are you sure you want to delete the task "<span className="font-semibold text-slate-900">{deleteTarget?.title}</span>"?</p>
          <div className="flex justify-center gap-2 pt-4"><Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button onClick={remove} loading={loading} className="bg-rose-600 hover:bg-rose-700 focus:ring-rose-500">{loading ? 'Deleting...' : 'Delete task'}</Button></div>
        </div>
      </Modal>
    </div>
  );
}
