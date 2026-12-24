import { useState } from 'react'
import {
  LayoutDashboard,
  Globe,
  Share2,
  BrainCircuit,
  FileText,
  Image,
  Video,
  CalendarDays,
  Send,
  Megaphone,
  BarChart3,
  Users,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  TrendingUp,
  Eye,
  MousePointerClick,
  Menu,
  X,
  Sparkles,
  Moon,
  Sun,
  ChevronRight,
  BriefcaseBusiness,
  Camera,
  Play,
  Music2,
  Activity,
  Target,
  Zap,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import BackendStatus from './BackendStatus'
import ProjectsPage from './ProjectsPage'
import WebsiteAnalyzer from './WebsiteAnalyzer'
import ContentGenerator from './ContentGenerator'
import AIMarketing from './AIMarketing'

type PageName =
  | 'Overview'
  | 'Projects'
  | 'Connected Accounts'
  | 'Website Analyzer'
  | 'AI Marketing'
  | 'Content Generator'
  | 'Image Generator'
  | 'Video Generator'
  | 'Publishing Calendar'
  | 'Auto Publishing'
  | 'Campaigns'
  | 'Analytics'
  | 'Global Audience'
  | 'Settings'

const navigation = [
  {
    title: 'WORKSPACE',
    items: [
      { name: 'Overview', icon: LayoutDashboard },
      { name: 'Projects', icon: BriefcaseBusiness },
      { name: 'Connected Accounts', icon: Share2 },
    ],
  },
  {
    title: 'AI STUDIO',
    items: [
      { name: 'Website Analyzer', icon: Globe },
      { name: 'AI Marketing', icon: BrainCircuit },
      { name: 'Content Generator', icon: FileText },
      { name: 'Image Generator', icon: Image },
      { name: 'Video Generator', icon: Video },
    ],
  },
  {
    title: 'PUBLISHING',
    items: [
      { name: 'Publishing Calendar', icon: CalendarDays },
      { name: 'Auto Publishing', icon: Send },
      { name: 'Campaigns', icon: Megaphone },
    ],
  },
  {
    title: 'INSIGHTS',
    items: [
      { name: 'Analytics', icon: BarChart3 },
      { name: 'Global Audience', icon: Users },
    ],
  },
]

const chartData = [
  { name: 'Mon', reach: 1200, engagement: 800 },
  { name: 'Tue', reach: 1900, engagement: 1100 },
  { name: 'Wed', reach: 1500, engagement: 950 },
  { name: 'Thu', reach: 2800, engagement: 1700 },
  { name: 'Fri', reach: 2300, engagement: 1500 },
  { name: 'Sat', reach: 3400, engagement: 2200 },
  { name: 'Sun', reach: 4200, engagement: 2900 },
]

const platforms = [
  { name: 'Instagram', icon: Camera, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  { name: 'Facebook', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { name: 'TikTok', icon: Music2, color: 'text-slate-900 dark:text-white', bg: 'bg-slate-500/10' },
  { name: 'LinkedIn', icon: BriefcaseBusiness, color: 'text-sky-600', bg: 'bg-sky-500/10' },
  { name: 'YouTube Shorts', icon: Play, color: 'text-red-500', bg: 'bg-red-500/10' },
]

const quickActions = [
  {
    title: 'Create Content',
    description: 'Generate engaging social media posts',
    icon: FileText,
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
    page: 'Content Generator' as PageName,
  },
  {
    title: 'Analyze Website',
    description: 'Discover marketing opportunities',
    icon: Globe,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    page: 'Website Analyzer' as PageName,
  },
  {
    title: 'Generate Image',
    description: 'Create marketing visuals',
    icon: Image,
    color: 'text-pink-500',
    bg: 'bg-pink-500/10',
    page: 'Image Generator' as PageName,
  },
  {
    title: 'Create Video',
    description: 'Plan short-form video content',
    icon: Video,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    page: 'Video Generator' as PageName,
  },
]

function App() {
  const [activePage, setActivePage] = useState<PageName>('Overview')
  const [darkMode, setDarkMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigate = (page: PageName) => {
    setActivePage(page)
    setSidebarOpen(false)
  }

  const renderPage = () => {
    switch (activePage) {
      case 'Projects':
        return <ProjectsPage />

      case 'Website Analyzer':
        return <WebsiteAnalyzer />

    case 'Content Generator':
  return <ContentGenerator />

case 'AI Marketing':
  return <AIMarketing />

      case 'Overview':
        return <Dashboard onNavigate={navigate} />

      default:
        return (
          <ComingSoon
            title={activePage}
            onBack={() => navigate('Overview')}
          />
        )
    }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1020] dark:text-white">
        {sidebarOpen && (
          <button
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-white/10 dark:bg-[#10172a] ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
        >
          <div className="flex h-20 items-center justify-between border-b border-slate-200 px-6 dark:border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 text-white">
                  <Sparkles size={21} />
                </div>
                <span className="text-lg font-bold tracking-tight">
                  GLOBAL GROWTH
                </span>
              </div>
              <p className="ml-11 text-[10px] font-semibold tracking-[3px] text-violet-500">
                AI PLATFORM
              </p>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden"
            >
              <X size={19} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6">
            {navigation.map((group) => (
              <div key={group.title} className="mb-7">
                <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-slate-400">
                  {group.title}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const active = activePage === item.name

                    return (
                      <button
                        key={item.name}
                        onClick={() => navigate(item.name as PageName)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-all ${
                          active
                            ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                        }`}
                      >
                        <Icon size={18} />
                        <span>{item.name}</span>
                        {active && (
                          <ChevronRight size={15} className="ml-auto" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 p-4 dark:border-white/10">
            <button
              onClick={() => navigate('Settings')}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5"
            >
              <Settings size={18} />
              Settings
            </button>

            <div className="mt-4 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 p-4 text-white">
              <div className="mb-2 flex items-center gap-2">
                <Zap size={17} />
                <span className="text-sm font-bold">Grow Your Business</span>
              </div>
              <p className="text-xs leading-5 text-white/80">
                Use AI tools to improve your digital marketing strategy.
              </p>
            </div>
          </div>
        </aside>

        <main className="min-h-screen lg:ml-64">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b1020]/90 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <p className="text-xs text-slate-400">Workspace</p>
                <h1 className="text-lg font-bold">{activePage}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5 md:flex">
                <Search size={16} className="text-slate-400" />
                <input
                  placeholder="Search..."
                  className="w-28 bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              <BackendStatus />

              <button
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
                title="Toggle theme"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10">
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-500" />
              </button>
            </div>
          </header>

          <div className="p-4 sm:p-8">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  )
}

function Dashboard({
  onNavigate,
}: {
  onNavigate: (page: PageName) => void
}) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#211447] via-[#392078] to-[#2563eb] p-7 text-white sm:p-10">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
            <Sparkles size={14} />
            AI-POWERED MARKETING PLATFORM
          </div>

          <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
            Grow Your Business.
            <br />
            Reach The World.
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
            Your intelligent marketing workspace. Analyze websites, create
            engaging content, and build smarter marketing strategies with AI.
          </p>

          <button
            onClick={() => onNavigate('Content Generator')}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-700 transition hover:-translate-y-1 hover:shadow-xl"
          >
            <Sparkles size={17} />
            Start Creating
            <ArrowUpRight size={16} />
          </button>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Workspace Overview</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your marketing activity at a glance
            </p>
          </div>
          <span className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600">
            Live Workspace
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Reach"
            value="24.8K"
            change="+12.5%"
            icon={Eye}
            color="violet"
          />
          <StatCard
            title="Engagement"
            value="8.42%"
            change="+8.2%"
            icon={MousePointerClick}
            color="blue"
          />
          <StatCard
            title="Active Projects"
            value="12"
            change="+3 this month"
            icon={BriefcaseBusiness}
            color="orange"
          />
          <StatCard
            title="Campaigns"
            value="06"
            change="Workspace total"
            icon={Target}
            color="green"
          />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#10172a] xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold">Marketing Performance</h3>
              <p className="mt-1 text-xs text-slate-400">
                Sample dashboard visualization
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs dark:bg-white/5">
              <Activity size={14} />
              Last 7 days
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="reachGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="engagementGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#94a3b8"
                  opacity={0.15}
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="reach"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  fill="url(#reachGradient)"
                />

                <Area
                  type="monotone"
                  dataKey="engagement"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#engagementGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Demo data for visualization. Connect analytics sources to display
            actual account performance.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#10172a]">
          <h3 className="font-bold">Quick Actions</h3>
          <p className="mt-1 text-xs text-slate-400">
            Choose a tool to get started
          </p>

          <div className="mt-5 space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon

              return (
                <button
                  key={action.title}
                  onClick={() => onNavigate(action.page)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-violet-300 hover:bg-violet-50/50 dark:border-white/5 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/5"
                >
                  <div className={`rounded-xl p-3 ${action.bg} ${action.color}`}>
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{action.title}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight size={16} className="text-slate-400" />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold">Social Platforms</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create content for your favorite platforms
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {platforms.map((platform) => {
            const Icon = platform.icon

            return (
              <button
                key={platform.name}
                onClick={() => onNavigate('Content Generator')}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg dark:border-white/10 dark:bg-[#10172a]"
              >
                <div className={`rounded-xl p-3 ${platform.bg} ${platform.color}`}>
                  <Icon size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold">{platform.name}</p>
                  <p className="mt-1 text-xs text-slate-400">Create content</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-violet-200 bg-violet-50 p-6 dark:border-violet-500/20 dark:bg-violet-500/5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-3 text-white">
              <Sparkles size={22} />
            </div>
            <div>
              <h3 className="font-bold">Ready to grow globally?</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Start by analyzing your website or creating your first post.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('Website Analyzer')}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            Analyze Website
            <ArrowUpRight size={16} />
          </button>
        </div>
      </section>
    </div>
  )
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  change: string
  icon: typeof Eye
  color: 'violet' | 'blue' | 'orange' | 'green'
}) {
  const colors = {
    violet: 'bg-violet-500/10 text-violet-500',
    blue: 'bg-blue-500/10 text-blue-500',
    orange: 'bg-orange-500/10 text-orange-500',
    green: 'bg-emerald-500/10 text-emerald-500',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#10172a]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold">{value}</h3>

      <div className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-500">
        <TrendingUp size={14} />
        {change}
      </div>
    </div>
  )
}

function ComingSoon({
  title,
  onBack,
}: {
  title: string
  onBack: () => void
}) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-500/10 text-violet-500">
          <Sparkles size={36} />
        </div>

        <h2 className="mt-6 text-2xl font-bold">{title}</h2>

        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
          This module is not connected yet. It will be available as the
          GLOBAL GROWTH AI platform develops.
        </p>

        <button
          onClick={onBack}
          className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  )
}

export default App