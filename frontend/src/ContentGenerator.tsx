import { useState, useEffect, type FormEvent } from 'react'
import {
  Sparkles,
  Copy,
  Save,
  Check,
  Loader2,
  Camera,
  Users,
  BriefcaseBusiness,
  Play,
  Hash,
  WandSparkles,
  FileText,
  RefreshCw,
} from 'lucide-react'

const API_BASE_URL = 'http://127.0.0.1:8000'
const MARKETING_DATA_KEY = 'global_growth_marketing_data'

interface GeneratedContent {
  headline: string
  content: string
  hashtags: string[]
  platform: string
  language: string
  audience: string
  tone: string
  objective: string
  generation_method: string
  generation_note: string
  generated_at: string
}

interface WebsiteMarketingData {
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

const platforms = [
  { name: 'Instagram', icon: Camera },
  { name: 'Facebook', icon: Users },
  { name: 'TikTok', icon: MusicIcon },
  { name: 'LinkedIn', icon: BriefcaseBusiness },
  { name: 'YouTube Shorts', icon: Play },
]

function MusicIcon({ size = 20 }: { size?: number }) {
  return <span style={{ fontSize: size }}>♪</span>
}

export default function ContentGenerator() {
  const [topic, setTopic] = useState('')
  const [platform, setPlatform] = useState('Instagram')
  const [language, setLanguage] = useState('English')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('Professional')
  const [businessName, setBusinessName] = useState('')
  const [productService, setProductService] = useState('')
  const [objective, setObjective] = useState('Engagement')
  const [keywords, setKeywords] = useState('')
  const [callToAction, setCallToAction] = useState('')

  const [result, setResult] = useState<GeneratedContent | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [websiteDataLoaded, setWebsiteDataLoaded] = useState(false)
  const [websiteUrl, setWebsiteUrl] = useState('')

  // Automatically load the latest website analysis.
  useEffect(() => {
    const loadWebsiteMarketingData = () => {
      const savedData = localStorage.getItem(MARKETING_DATA_KEY)

      if (!savedData) return

      try {
        const data = JSON.parse(savedData) as WebsiteMarketingData

        setBusinessName(data.business_name || '')

        setAudience(
          Array.isArray(data.audience)
            ? data.audience.join(', ')
            : ''
        )

        setProductService(
          Array.isArray(data.products)
            ? data.products.join(', ')
            : ''
        )

        setKeywords(
          Array.isArray(data.keywords)
            ? data.keywords.join(', ')
            : ''
        )

        setTopic(
          data.business_name
            ? `Create marketing content for ${data.business_name}`
            : data.description
              ? `Create marketing content based on this business: ${data.description.slice(0, 150)}`
              : 'Create marketing content for my business'
        )

        setWebsiteUrl(data.website_url || '')
        setWebsiteDataLoaded(true)
      } catch (err) {
        console.error('Could not load website marketing data:', err)
      }
    }

    loadWebsiteMarketingData()
  }, [])

  const generateContent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (topic.trim().length < 2) {
      setError('Please enter a topic with at least 2 characters.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)
    setSaved(false)

    try {
      const response = await fetch(`${API_BASE_URL}/generate-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          platform,
          language,
          audience,
          tone,
          business_name: businessName,
          product_service: productService,
          objective,
          keywords,
          call_to_action: callToAction,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Content generation failed.')
      }

      setResult(data.result)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to the backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  const copyContent = async () => {
    if (!result) return

    const fullText = `${result.content}\n\n${result.hashtags.join(' ')}`

    try {
      await navigator.clipboard.writeText(fullText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Unable to copy. Please select and copy the text manually.')
    }
  }

  const saveContent = async () => {
    if (!result) return

    setSaving(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/saved-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: result.platform,
          language: result.language,
          topic,
          audience: result.audience,
          tone: result.tone,
          content: result.content,
          hashtags: result.hashtags.join(' '),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Could not save content.')
      }

      setSaved(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save content.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
            <Sparkles size={17} />
            AI STUDIO
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Content Generator
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create platform-specific marketing content for your audience.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-medium text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300">
          <WandSparkles size={18} />
          Content Studio
        </div>
      </div>

      {websiteDataLoaded && (
        <div className="flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Check size={20} className="mt-0.5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                Website analysis data loaded
              </p>
              <p className="mt-1 text-emerald-700 dark:text-emerald-400">
                Your business information has been added to the content brief.
              </p>
              {websiteUrl && (
                <p className="mt-1 break-all text-xs text-emerald-600 dark:text-emerald-500">
                  {websiteUrl}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(MARKETING_DATA_KEY)
              setWebsiteDataLoaded(false)
              setWebsiteUrl('')
              setBusinessName('')
              setAudience('')
              setProductService('')
              setKeywords('')
              setTopic('')
            }}
            className="self-start rounded-lg border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-900/40 sm:self-center"
          >
            Clear Website Data
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <form
          onSubmit={generateContent}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <FileText size={20} className="text-violet-600" />
              Content Brief
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Tell us what you want to communicate.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Topic *
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              minLength={2}
              maxLength={300}
              rows={3}
              placeholder="Example: Benefits of digital marketing for small businesses"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-violet-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {platforms.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>English</option>
                <option>Arabic</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Target Audience
              </label>
              <input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="Small business owners"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Writing Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>Professional</option>
                <option>Friendly</option>
                <option>Casual</option>
                <option>Bold</option>
                <option>Confident</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Business Name
              </label>
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Your brand name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Product / Service
              </label>
              <input
                value={productService}
                onChange={(e) => setProductService(e.target.value)}
                placeholder="What are you promoting?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                <option>Engagement</option>
                <option>Awareness</option>
                <option>Traffic</option>
                <option>Sales</option>
                <option>Leads</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Keywords
              </label>
              <input
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="marketing, growth, business"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Custom Call to Action
            </label>
            <input
              value={callToAction}
              onChange={(e) => setCallToAction(e.target.value)}
              placeholder="Optional: Contact us today..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Generating Content...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Generate Content
              </>
            )}
          </button>
        </form>

        <div className="min-h-[500px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Generated Content
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Your marketing draft will appear here.
              </p>
            </div>

            <div className="rounded-xl bg-violet-100 p-3 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              <Sparkles size={22} />
            </div>
          </div>

          {!result && !loading && (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 px-6 text-center dark:border-slate-700">
              <div className="mb-4 rounded-2xl bg-violet-50 p-5 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300">
                <WandSparkles size={34} />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white">
                Ready to create?
              </h3>
              <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                Complete the content brief and generate your first marketing post.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex min-h-[380px] flex-col items-center justify-center">
              <Loader2 size={38} className="animate-spin text-violet-600" />
              <p className="mt-4 font-semibold text-slate-700 dark:text-slate-300">
                Preparing your content...
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                  {result.platform}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {result.language}
                </span>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  Draft
                </span>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  POST PREVIEW
                </h3>

                <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {result.content}
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  <Hash size={17} className="text-violet-600" />
                  Suggested Hashtags
                </h3>

                <div className="flex flex-wrap gap-2">
                  {result.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-violet-50 px-3 py-2 text-sm font-medium text-violet-700 dark:bg-violet-950/40 dark:text-violet-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                {result.generation_note}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={copyContent}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  {copied ? 'Copied!' : 'Copy Content'}
                </button>

                <button
                  type="button"
                  onClick={saveContent}
                  disabled={saving || saved}
                  className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : saved ? (
                    <Check size={18} />
                  ) : (
                    <Save size={18} />
                  )}
                  {saved ? 'Saved Successfully' : 'Save Content'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setResult(null)}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RefreshCw size={16} />
                Create Another Draft
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}