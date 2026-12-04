import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, CheckCircle2, LayoutDashboard, ListChecks, FolderKanban } from 'lucide-react';
import PublicHeader from '../components/layout/PublicHeader';
import PublicFooter from '../components/layout/PublicFooter';
import Button from '../components/ui/Button';

const features = [
	{
		icon: FolderKanban,
		title: 'Organize projects',
		text: 'Group related work, track progress, and keep every initiative focused.',
	},
	{
		icon: ListChecks,
		title: 'Move work forward',
		text: 'Prioritize tasks, set due dates, and update status from one clear workspace.',
	},
	{
		icon: LayoutDashboard,
		title: 'See the big picture',
		text: 'Understand completion, deadlines, and project health at a glance.',
	},
];

export default function LandingPage() {
	const { isAuthenticated } = useSelector((state) => state.auth);
	return (
		<div className="min-h-screen bg-white">
			<PublicHeader />
			<main>
				<section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
					<div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-100/50 blur-3xl" />
					<div className="relative mx-auto max-w-4xl text-center">
						<span className="inline-flex rounded-full border border-indigo-100 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
							A calmer way to manage work
						</span>
						<h1 className="mt-6 text-4xl font-bold tracking-[-0.04em] text-slate-950 sm:text-6xl sm:leading-[1.05]">
							Plan projects. Ship tasks.
							<br />
							<span className="text-indigo-600">Stay in control.</span>
						</h1>
						<p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
							TaskFlow brings projects, deadlines, priorities, and progress into one clean workspace built for modern teams.
						</p>
						<div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
							<Link to={isAuthenticated ? '/dashboard' : '/register'}>
								<Button size="lg">
									{isAuthenticated ? 'Go to workspace' : 'Start for free'}
									<ArrowRight className="h-4 w-4" />
								</Button>
							</Link>
							{!isAuthenticated && (
								<Link to="/login">
									<Button variant="secondary" size="lg">
										Sign in
									</Button>
								</Link>
							)}
						</div>
					</div>
				</section>
				<section id="features" className="border-y border-slate-100 bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
					<div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
						{features.map(({ icon: Icon, title, text }) => (
							<div
								key={title}
								className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,.04)] transition-transform hover:-translate-y-0.5"
							>
								<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
									<Icon className="h-5 w-5" />
								</span>
								<h2 className="mt-5 text-lg font-semibold text-slate-900">{title}</h2>
								<p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
							</div>
						))}
					</div>
				</section>
				<section className="px-4 py-16 sm:px-6 lg:px-8">
					<div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 rounded-2xl bg-slate-950 px-6 py-10 text-center sm:px-10 md:flex-row md:text-left">
						<div>
							<h2 className="text-2xl font-bold text-white">Ready to organize your work?</h2>
							<p className="mt-2 text-sm text-slate-300">Create your workspace and make progress visible.</p>
						</div>
						<Link to={isAuthenticated ? '/dashboard' : '/register'}>
							<Button size="lg">
								<CheckCircle2 className="h-4 w-4" />
								Get started
							</Button>
						</Link>
					</div>
				</section>
			</main>
			<PublicFooter />
		</div>
	);
}
