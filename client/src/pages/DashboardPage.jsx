import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, CheckCircle2, CircleDashed, FolderKanban, ListChecks } from 'lucide-react';
import { fetchDashboard } from '../store/slices/workSlice';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';

const statusTone = { todo: 'slate', in_progress: 'amber', completed: 'emerald' };

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { dashboard, loading, error } = useSelector((state) => state.work);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => { dispatch(fetchDashboard()); }, [dispatch]);

  if (loading && !dashboard) return <div className="flex min-h-80 items-center justify-center"><Spinner size="lg" /></div>;
  if (error && !dashboard) return <EmptyState title="Dashboard unavailable" description={error} action={<Button onClick={() => dispatch(fetchDashboard())}>Try again</Button>} />;

  const counts = dashboard?.counts || {};
  const cards = [
    { label: 'Active projects', value: counts.totalProjects || 0, icon: FolderKanban, tone: 'text-indigo-600 bg-indigo-50' },
    { label: 'Total tasks', value: counts.totalTasks || 0, icon: ListChecks, tone: 'text-sky-600 bg-sky-50' },
    { label: 'In progress', value: counts.inProgressTasks || 0, icon: CircleDashed, tone: 'text-amber-600 bg-amber-50' },
    { label: 'Completed', value: counts.completedTasks || 0, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-sm font-medium text-indigo-600">Workspace overview</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Welcome back, {user?.name?.split(' ')[0] || 'there'}</h1><p className="mt-1 text-sm text-slate-500">Here’s what is happening across your projects.</p></div>
        <div className="flex gap-2"><Link to="/projects"><Button variant="secondary">New project</Button></Link><Link to="/tasks"><Button>New task</Button></Link></div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon, tone }) => <Card key={label} className="p-5"><div className="flex items-center justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span><span className="text-2xl font-bold text-slate-950">{value}</span></div><p className="mt-3 text-sm font-medium text-slate-600">{label}</p></Card>)}</div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-base font-semibold text-slate-900">Project progress</h2><p className="mt-1 text-sm text-slate-500">Completion across recent projects</p></div><Link to="/projects" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all</Link></div><div className="mt-6 space-y-5">{dashboard?.projectProgress?.length ? dashboard.projectProgress.map((project) => <div key={project._id}><div className="mb-2 flex items-center justify-between text-sm"><span className="font-medium text-slate-700">{project.name}</span><span className="text-slate-500">{project.progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${project.progress}%`, backgroundColor: project.color }} /></div></div>) : <EmptyState title="No projects yet" description="Create a project to begin tracking progress." />}</div></Card>

        <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-base font-semibold text-slate-900">Upcoming deadlines</h2><p className="mt-1 text-sm text-slate-500">Tasks that need your attention</p></div></div><div className="mt-5 space-y-3">{dashboard?.upcomingDeadlines?.length ? dashboard.upcomingDeadlines.map((task) => <div key={task._id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.project?.name || 'No project'} · {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}</p></div><Badge tone={statusTone[task.status]}>{task.status?.replace('_', ' ')}</Badge></div>) : <EmptyState title="No upcoming deadlines" description="Tasks with due dates will appear here." />}</div></Card>
      </div>

      <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-base font-semibold text-slate-900">Recent tasks</h2><p className="mt-1 text-sm text-slate-500">Latest work across your workspace</p></div><Link to="/tasks" className="flex items-center gap-1 text-sm font-semibold text-indigo-600">View tasks <ArrowRight className="h-4 w-4" /></Link></div><div className="mt-5 divide-y divide-slate-100">{dashboard?.recentTasks?.length ? dashboard.recentTasks.map((task) => <div key={task._id} className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.project?.name || 'No project'}</p></div><Badge tone={statusTone[task.status]}>{task.status?.replace('_', ' ')}</Badge></div>) : <div className="pt-5"><EmptyState title="No recent tasks" description="New tasks will appear here after they are created." /></div>}</div></Card>
    </div>
  );
}
