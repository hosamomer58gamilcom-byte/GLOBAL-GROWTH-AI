import { useState, useEffect } from 'react'
import {
  BrainCircuit,
  Sparkles,
  Target,
  Users,
  TrendingUp,
  Lightbulb,
  Rocket,
  Globe,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  BriefcaseBusiness,
  Loader2,
} from 'lucide-react'

const STORAGE_KEY = 'global_growth_marketing_data'

interface MarketingData {
  website_url?: string
  business_name?: string
  description?: string
  products?: string[]
  audience?: string[]
  selling_points?: string[]
  opportunities?: string[]
  recommendations?: string[]
  keywords?: string[]
}

interface Strategy {
  title: string
  description: string
  actions: string[]
}

export default function AIMarketing() {
  const [businessName, setBusinessName] = useState('')
  const [businessDescription, setBusinessDescription] = useState('')
  const [targetAudience, setTargetAudience] = useState('')
  const [products, setProducts] = useState('')
  const [objective, setObjective] = useState('Increase Sales')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [dataLoaded, setDataLoaded] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return

    try {
      const data = JSON.parse(saved) as MarketingData

      setBusinessName(data.business_name || '')
      setBusinessDescription(data.description || '')
      setTargetAudience(
        Array.isArray(data.audience) ? data.audience.join(', ') : ''
      )
      setProducts(
        Array.isArray(data.products) ? data.products.join(', ') : ''
      )
      setWebsiteUrl(data.website_url || '')
      setDataLoaded(true)
    } catch {
      setError('Could not load website analysis data.')
    }
  }, [])

  const generateStrategy = () => {
    if (!businessName.trim()) {
      setError('Please enter your business name.')
      return
    }

    if (!businessDescription.trim() && !products.trim()) {
      setError('Please describe your business or products.')
      return
    }

    setLoading(true)
    setError('')
    setStrategies([])

    window.setTimeout(() => {
      const audience = targetAudience.trim()
        ? targetAudience.split(',').map((item) => item.trim()).filter(Boolean)
        : ['Potential customers interested in your products']

      const productList = products.trim()
        ? products.split(',').map((item) => item.trim()).filter(Boolean)
        : ['Your main products or services']

      const newStrategies: Strategy[] = [
        {
          title: 'Target Audience Strategy',
          description:
            `Focus on reaching the people most likely to purchase from ${businessName}.`,
          actions: [
            `Create customer-focused content for ${audience.slice(0, 3).join(', ')}.`,
            'Publish educational posts that answer customer questions.',
            'Use audience feedback to improve your marketing messages.',
          ],
        },
        {
          title: 'Content Marketing Strategy',
          description:
            'Build brand awareness and trust through consistent, valuable content.',
          actions: [
            `Create product highlights for ${productList.slice(0, 3).join(', ')}.`,
            'Publish short videos demonstrating product benefits.',
            'Share customer stories, tips, and educational content.',
          ],
        },
        {
          title: 'Growth Opportunities',
          description:
            'Identify practical ways to attract more customers and increase engagement.',
          actions: [
            'Improve your social media profile and business presentation.',
            'Use relevant keywords and hashtags in your content.',
            'Test different content formats and measure engagement.',
          ],
        },
        {
          title: 'Conversion Strategy',
          description:
            `Turn interested visitors into customers through a clear ${objective.toLowerCase()} strategy.`,
          actions: [
            'Use clear calls to action in every promotional campaign.',
            'Make it easy for customers to contact your business.',
            'Highlight product benefits and reasons to choose your brand.',
          ],
        },
        {
          title: '30-Day Action Plan',
          description:
            'A practical starting plan for building a consistent marketing routine.',
          actions: [
            'Week 1: Improve your profiles and prepare marketing content.',
            'Week 2: Publish educational and promotional posts.',
            'Week 3: Test campaigns and review audience engagement.',
            'Week 4: Analyze results and improve your next campaign.',
          ],
        },
      ]

      setStrategies(newStrategies)
      setLoading(false)
    }, 1200)
  }

  const clearStrategy = () => {
    setStrategies([])
    setError('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
            <BrainCircuit size={18} />
            AI MARKETING STUDIO
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            AI Marketing Strategy
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Build a practical marketing strategy for your business.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300">
          <Sparkles size={18} />
          Marketing Intelligence
        </div>
      </div>

      {dataLoaded && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <CheckCircle2 className="mt-0.5 text-emerald-600" size={20} />
          <div>
            <p className="font-semibold text-emerald-800 dark:text-emerald-300">
              Website analysis connected
            </p>
            <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">
              Your business information was imported from Website Analyzer.
            </p>
            {websiteUrl && (
              <p className="mt-1 break-all text-xs text-emerald-600">
                {websiteUrl}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 xl:col-span-1">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <BriefcaseBusiness className="text-violet-600" size={20} />
              Business Information
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Provide details to prepare your strategy.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Business Name *
            </label>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Your business name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Business Description
            </label>
            <textarea
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
              rows={4}
              placeholder="Describe your business and what makes it special..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Target Audience
            </label>
            <textarea
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              rows={3}
              placeholder="Who are your customers?"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Products / Services
            </label>
            <textarea
              value={products}
              onChange={(e) => setProducts(e.target.value)}
              rows={3}
              placeholder="What do you sell?"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Marketing Objective
            </label>
            <select
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option>Increase Sales</option>
              <option>Build Brand Awareness</option>
              <option>Generate Leads</option>
              <option>Increase Engagement</option>
              <option>Grow Website Traffic</option>
            </select>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={generateStrategy}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Building Strategy...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Generate Marketing Strategy
              </>
            )}
          </button>
        </div>

        <div className="space-y-5 xl:col-span-2">
          {!strategies.length && !loading && (
            <div className="flex min-h-[550px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-5 rounded-2xl bg-violet-50 p-6 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300">
                <BrainCircuit size={42} />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Your Marketing Strategy Starts Here
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                Add your business information and generate a structured
                marketing plan with audience, content, growth, and conversion
                recommendations.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex min-h-[550px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <Loader2 size={42} className="animate-spin text-violet-600" />
              <p className="mt-4 font-semibold text-slate-800 dark:text-white">
                Preparing your marketing strategy...
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Analyzing your business information.
              </p>
            </div>
          )}

          {strategies.length > 0 && (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Your Marketing Plan
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Strategy prepared for {businessName}
                  </p>
                </div>

                <button
                  onClick={clearStrategy}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RefreshCw size={16} />
                  New Strategy
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { label: 'Business', value: businessName, icon: BriefcaseBusiness },
                  { label: 'Target Audience', value: targetAudience || 'Potential customers', icon: Users },
                  { label: 'Objective', value: objective, icon: Target },
                  { label: 'Products', value: products || 'Business products', icon: Globe },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="mb-2 flex items-center gap-2 text-violet-600">
                        <Icon size={18} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          {item.label}
                        </span>
                      </div>
                      <p className="break-words text-sm font-semibold text-slate-800 dark:text-white">
                        {item.value}
                      </p>
                    </div>
                  )
                })}
              </div>

              {strategies.map((strategy, index) => {
                const icons = [
                  Target,
                  Lightbulb,
                  TrendingUp,
                  Rocket,
                  BarChart3,
                ]
                const Icon = icons[index] || Sparkles

                return (
                  <div
                    key={strategy.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                  >
                    <div className="mb-4 flex items-start gap-3">
                      <div className="rounded-xl bg-violet-100 p-3 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                        <Icon size={22} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">
                          {strategy.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                          {strategy.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {strategy.actions.map((action, actionIndex) => (
                        <div
                          key={actionIndex}
                          className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
                        >
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-emerald-500"
                          />
                          <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                            {action}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                This is an initial rule-based marketing plan generated from
                your business information. It is not yet powered by an
                external AI model.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}