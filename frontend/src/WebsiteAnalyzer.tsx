import { useState, type FormEvent } from 'react'
import {
  Globe,
  Search,
  Sparkles,
  Loader2,
  FileText,
  Hash,
  Heading,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Target,
  TrendingUp,
  Lightbulb,
  ShoppingBag,
  Award,
  BarChart3,
  Users,
  Rocket,
  CalendarCheck,
  ShieldCheck,
} from 'lucide-react'

interface Analysis {
  website_url: string
  title: string
  description: string
  headings: { level: string; text: string }[]
  paragraphs: string[]
  keywords: { keyword: string; count: number }[]
  word_count: number
  heading_count: number
  keyword_count: number
  analyzed_at: string
  marketing_insights?: MarketingInsights
}

interface MarketingScore {
  score: number
  label: string
  maximum: number
}

interface MarketingInsights {
  potential_products_and_services: string[]
  potential_target_audience: string[]
  selling_points: string[]
  marketing_opportunities: string[]
  recommendations: string[]
  marketing_score: MarketingScore
  analysis_note: string
}

function getErrorMessage(detail: unknown): string {
  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object' && 'msg' in item) {
          return String(item.msg)
        }
        return JSON.stringify(item)
      })
      .join(', ')
  }

  if (detail && typeof detail === 'object') {
    if ('message' in detail) return String(detail.message)
    return JSON.stringify(detail)
  }

  return 'Something went wrong. Please try again.'
}

function cleanMarketingItems(
  items: unknown,
  businessName: string
): string[] {
  if (!Array.isArray(items)) return []

  const ignoredValues = [
    'general online audience',
    'general audience',
    'online audience',
    'general customers',
    'potential customers',
    'not available',
    'unknown',
  ]

  return Array.from(
    new Set(
      items
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => {
          if (item.length < 3) return false

          const normalized = item.toLowerCase()

          if (
            businessName &&
            normalized === businessName.trim().toLowerCase()
          ) {
            return false
          }

          if (ignoredValues.includes(normalized)) return false

          return true
        })
    )
  )
}

function InsightCard({
  title,
  description,
  icon: Icon,
  items,
  color,
}: {
  title: string
  description: string
  icon: typeof Target
  items: string[]
  color: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center gap-3">
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={`${item}-${index}`} className="flex items-start gap-3">
              <CheckCircle2
                size={17}
                className="mt-0.5 shrink-0 text-emerald-500"
              />
              <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                {item}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400">
          No information available yet.
        </p>
      )}
    </div>
  )
}

export default function WebsiteAnalyzer() {
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAnalyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setAnalysis(null)

    if (!websiteUrl.trim()) {
      setError('Please enter a website URL.')
      return
    }

    let normalizedUrl = websiteUrl.trim()

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/analyze-website',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: normalizedUrl,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data.detail || data.message)
        )
      }

      if (data.status !== 'success') {
        throw new Error('The server could not complete the analysis.')
      }

      const insights = data.marketing_insights

      const businessName = (data.title || '').trim()

      const sharedMarketingData = {
        website_url: data.website_url || normalizedUrl,
        business_name: businessName,
        description: data.description || '',

        products: cleanMarketingItems(
          insights?.potential_products_and_services,
          businessName
        ),

        audience: cleanMarketingItems(
          insights?.potential_target_audience,
          businessName
        ),

        selling_points: cleanMarketingItems(
          insights?.selling_points,
          businessName
        ),

        opportunities: cleanMarketingItems(
          insights?.marketing_opportunities,
          businessName
        ),

        recommendations: cleanMarketingItems(
          insights?.recommendations,
          businessName
        ),

        keywords: Array.isArray(data.keywords)
          ? data.keywords
              .filter(
                (item: unknown): item is { keyword: string } =>
                  !!item &&
                  typeof item === 'object' &&
                  'keyword' in item &&
                  typeof item.keyword === 'string'
              )
              .map((item: { keyword: string }) => item.keyword)
          : [],
      }

      localStorage.setItem(
        'global_growth_marketing_data',
        JSON.stringify(sharedMarketingData)
      )

      setAnalysis({
        website_url: data.website_url || normalizedUrl,
        title: data.title || 'No title found',
        description: data.description || '',
        headings: Array.isArray(data.headings) ? data.headings : [],
        paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
        keywords: Array.isArray(data.keywords) ? data.keywords : [],
        word_count: data.word_count || 0,
        heading_count: data.heading_count || 0,
        keyword_count: data.keyword_count || 0,
        analyzed_at: data.analyzed_at || '',
        marketing_insights: insights
          ? {
              potential_products_and_services: cleanMarketingItems(
                insights.potential_products_and_services,
                businessName
              ),
              potential_target_audience: cleanMarketingItems(
                insights.potential_target_audience,
                businessName
              ),
              selling_points: cleanMarketingItems(
                insights.selling_points,
                businessName
              ),
              marketing_opportunities: cleanMarketingItems(
                insights.marketing_opportunities,
                businessName
              ),
              recommendations: cleanMarketingItems(
                insights.recommendations,
                businessName
              ),
              marketing_score: insights.marketing_score || {
                score: 0,
                label: 'Not available',
                maximum: 100,
              },
              analysis_note: insights.analysis_note || '',
            }
          : undefined,
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : getErrorMessage(err)
      )
    } finally {
      setLoading(false)
    }
  }

  const insights = analysis?.marketing_insights
  const score = insights?.marketing_score
  const maximumScore = score?.maximum || 100
  const scorePercentage = Math.min(
    100,
    Math.max(0, ((score?.score || 0) / maximumScore) * 100)
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
          <Sparkles size={17} />
          AI MARKETING INTELLIGENCE
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Website Analyzer
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Analyze websites, discover target audiences and identify marketing opportunities.
        </p>
      </div>

      {/* Website Input */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/10">
            <Globe size={23} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">
              Analyze your website
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enter a website address to generate your marketing analysis.
            </p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label
              htmlFor="website-url"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Website URL
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Globe
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="website-url"
                  type="text"
                  value={websiteUrl}
                  onChange={(event) => setWebsiteUrl(event.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search size={18} />
                    Analyze Website
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p className="break-words">{error}</p>
          </div>
        )}

        {loading && (
          <div className="mt-5 rounded-xl bg-violet-50 p-5 text-center dark:bg-violet-500/10">
            <Loader2
              size={28}
              className="mx-auto animate-spin text-violet-600"
            />
            <p className="mt-3 font-semibold text-slate-800 dark:text-white">
              Analyzing your website...
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Extracting content, keywords and marketing insights.
            </p>
          </div>
        )}
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
            <CheckCircle2 size={19} />
            Website analysis completed successfully.
          </div>

          {/* Website Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-bold text-slate-900 dark:text-white">
                Website Information
              </h2>

              <a
                href={analysis.website_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-sm text-violet-600 hover:underline"
              >
                Visit Website
                <ExternalLink size={14} />
              </a>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {analysis.title}
            </h3>

            <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
              {analysis.description || 'No meta description found.'}
            </p>
          </div>

          {/* Marketing Intelligence */}
          {insights && (
            <>
              <div className="flex items-center gap-2">
                <Sparkles size={21} className="text-violet-600" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Marketing Intelligence
                </h2>
              </div>

              {/* Marketing Score */}
              <div className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-white p-6 dark:border-violet-900 dark:from-violet-950/40 dark:to-slate-900">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-2 text-violet-700 dark:text-violet-300">
                      <Award size={22} />
                      <span className="text-sm font-bold uppercase tracking-wide">
                        Marketing Potential Score
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-black text-slate-900 dark:text-white">
                        {score?.score ?? 0}
                      </span>
                      <span className="text-lg text-slate-500">
                        / {maximumScore}
                      </span>
                    </div>

                    <p className="mt-2 font-semibold text-violet-700 dark:text-violet-300">
                      {score?.label || 'Score unavailable'}
                    </p>

                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Preliminary score based on publicly visible website content.
                    </p>
                  </div>

                  <div className="w-full sm:max-w-xs">
                    <div className="mb-2 flex justify-between text-xs font-semibold text-slate-500">
                      <span>Marketing potential</span>
                      <span>{Math.round(scorePercentage)}%</span>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-violet-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-violet-600 transition-all duration-1000"
                        style={{ width: `${scorePercentage}%` }}
                      />
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <ShieldCheck size={17} className="text-emerald-500" />
                      Based on website content analysis
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Insights */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <InsightCard
                  title="Target Audience"
                  description="Potential customer segments"
                  icon={Users}
                  color="bg-blue-100 text-blue-600 dark:bg-blue-500/10"
                  items={insights.potential_target_audience}
                />

                <InsightCard
                  title="Products & Services"
                  description="Potential business offerings"
                  icon={ShoppingBag}
                  color="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10"
                  items={insights.potential_products_and_services}
                />

                <InsightCard
                  title="Selling Points"
                  description="Potential competitive advantages"
                  icon={Award}
                  color="bg-amber-100 text-amber-600 dark:bg-amber-500/10"
                  items={insights.selling_points}
                />

                <InsightCard
                  title="Marketing Opportunities"
                  description="Areas worth exploring"
                  icon={TrendingUp}
                  color="bg-purple-100 text-purple-600 dark:bg-purple-500/10"
                  items={insights.marketing_opportunities}
                />
              </div>

              {/* Recommendations */}
              <div className="rounded-2xl border border-violet-200 bg-white p-6 dark:border-violet-900 dark:bg-slate-900">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/10">
                    <Rocket size={22} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white">
                      Marketing Recommendations
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Suggested actions to improve your marketing strategy.
                    </p>
                  </div>
                </div>

                {insights.recommendations.length > 0 ? (
                  <div className="space-y-4">
                    {insights.recommendations.map((item, index) => (
                      <div
                        key={`${item}-${index}`}
                        className="flex items-start gap-3 rounded-xl bg-violet-50 p-4 dark:bg-violet-500/10"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white">
                          {index + 1}
                        </div>
                        <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    No recommendations available.
                  </p>
                )}
              </div>

              {/* Analysis Note */}
              {insights.analysis_note && (
                <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                  <Lightbulb size={20} className="mt-0.5 shrink-0 text-blue-600" />
                  <div>
                    <h3 className="mb-1 text-sm font-bold text-blue-800 dark:text-blue-300">
                      Analysis Note
                    </h3>
                    <p className="text-sm leading-6 text-blue-700 dark:text-blue-200">
                      {insights.analysis_note}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {!insights && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
              The website content was analyzed, but marketing insights were not returned by the server. Please check the backend response.
            </div>
          )}

          {/* Website Statistics */}
          <div>
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white">
              Website Content Statistics
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <FileText className="mb-3 text-violet-600" size={22} />
                <p className="text-sm text-slate-500">Words Found</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {analysis.word_count}
                </h3>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <Heading className="mb-3 text-blue-600" size={22} />
                <p className="text-sm text-slate-500">Headings Found</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {analysis.heading_count}
                </h3>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <Hash className="mb-3 text-emerald-600" size={22} />
                <p className="text-sm text-slate-500">Keywords Found</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {analysis.keyword_count}
                </h3>
              </div>
            </div>
          </div>

          {/* Keywords and Headings */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Hash size={19} className="text-violet-600" />
                Extracted Keywords
              </h2>

              <div className="space-y-3">
                {analysis.keywords.length > 0 ? (
                  analysis.keywords.map((item) => (
                    <div
                      key={item.keyword}
                      className="flex items-center justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-800"
                    >
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {item.keyword}
                      </span>

                      <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                        {item.count}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No keywords were found.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-5 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Heading size={19} className="text-blue-600" />
                Website Headings
              </h2>

              <div className="space-y-3">
                {analysis.headings.length > 0 ? (
                  analysis.headings.map((item, index) => (
                    <div
                      key={`${item.text}-${index}`}
                      className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800"
                    >
                      <span className="mb-1 block text-xs font-bold uppercase text-violet-600">
                        {item.level}
                      </span>

                      <p className="text-sm text-slate-700 dark:text-slate-200">
                        {item.text}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No headings were found.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Website Content */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <BarChart3 size={19} className="text-violet-600" />
              Website Content Preview
            </h2>

            <div className="space-y-3">
              {analysis.paragraphs.length > 0 ? (
                analysis.paragraphs.slice(0, 8).map((paragraph, index) => (
                  <p
                    key={index}
                    className="border-b border-slate-100 pb-3 text-sm leading-7 text-slate-600 last:border-0 dark:border-slate-800 dark:text-slate-300"
                  >
                    {paragraph}
                  </p>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  No paragraphs were found.
                </p>
              )}
            </div>
          </div>

          {/* Analysis Footer */}
          <div className="flex flex-col gap-2 rounded-xl bg-slate-100 p-4 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-2">
              <CalendarCheck size={15} />
              Analysis completed: {analysis.analyzed_at || 'Date unavailable'}
            </span>
            <span>
              GLOBAL GROWTH AI · Website Intelligence
            </span>
          </div>
        </div>
      )}
    </div>
  )
}