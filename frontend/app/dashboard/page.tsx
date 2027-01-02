"use client"

import { FormEvent, useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Bot,
  CheckCircle2,
  DollarSign,
  Send,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react"
import {
  AgentSummary,
  ApiError,
  authApi,
  dashboardApi,
  DashboardStats,
  LeadRecord,
  UserProfile,
} from "@/lib/api"
import {
  clearLocalChats,
  loadLocalChats,
  LocalChatMessage,
  saveLocalChat,
} from "@/lib/localChatStore"
import { FreeBonusTools } from "@/components/free-bonus-tools"
import { GrowthLogo } from "@/components/growth-logo"
import { LoadingPanel } from "@/components/loading-panel"
import { OnePromptBuilder } from "@/components/one-prompt-builder"
import { OwnerCommandCenter } from "@/components/owner-command-center"
import { SalesThreadGlobe } from "@/components/sales-thread-globe"

const AGENT_HINTS: Record<string, string> = {
  "ai-ceo": "Executive priorities & daily growth decisions",
  "ai-business-analyst": "Finds trends, KPI gaps & revenue leaks",
  "ai-growth-strategist": "Builds acquisition & expansion playbooks",
  "ai-revenue-optimizer": "Boosts deal size, pricing & close speed",
  "ai-analytics": "Live funnel, ROI & conversion reporting",
  "ai-lead-intelligence": "Scores & qualifies every inbound lead",
  "ai-sales": "Drafts pitches & helps close deals faster",
  "ai-followup": "Sends timely reminders so leads don't ghost",
  "ai-appointment": "Books calls & confirms meeting slots",
  "ai-marketing-agent": "Creates ad copy, posts & campaign hooks",
  "ai-voice": "Handles voice commands & studio speech",
  "ai-email": "Writes & sends outreach via your Gmail",
  "ai-whatsapp": "Instant WhatsApp follow-ups & replies",
  "ai-receptionist": "Greets visitors & routes questions 24/7",
  "ai-support": "Resolves customer issues politely & fast",
  "ai-review-manager": "Tracks feedback & boosts 5-star reviews",
  "ai-crm": "Keeps contacts, leads & pipeline tidy",
  "ai-workflow": "Connects triggers into hands-free flows",
  "ai-agent-architect": "Designs custom multi-agent pipelines",
  "ai-autonomous-orchestrator": "Coordinates all 20 AI agents as one team",
}

function friendlyAgentRole(id: string): { badge: string; tone: string; hint: string } {
  const key = id.toLowerCase()
  const hint = AGENT_HINTS[key]
  if (key.includes("ceo") || key.includes("analyst") || key.includes("strategist") || key.includes("revenue") || key.includes("analytics")) {
    return {
      badge: "Strategy",
      tone: "bg-indigo-50 text-indigo-700 border-indigo-200",
      hint: hint || "Tracks growth & plans revenue",
    }
  }
  if (key.includes("lead") || key.includes("sales") || key.includes("follow") || key.includes("appointment") || key.includes("marketing")) {
    return {
      badge: "Sales",
      tone: "bg-rose-50 text-rose-700 border-rose-200",
      hint: hint || "Finds leads & closes deals",
    }
  }
  if (key.includes("voice") || key.includes("email") || key.includes("whatsapp") || key.includes("receptionist") || key.includes("support") || key.includes("review")) {
    return {
      badge: "Channels",
      tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
      hint: hint || "Replies to customers 24/7",
    }
  }
  return {
    badge: "Automation",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
    hint: hint || "Runs tasks automatically",
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [agents, setAgents] = useState<AgentSummary[]>([])
  const [leads, setLeads] = useState<LeadRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [leadEmail, setLeadEmail] = useState("")
  const [company, setCompany] = useState("")
  const [savingLead, setSavingLead] = useState(false)

  const [prompt, setPrompt] = useState("")
  const [selectedAgent, setSelectedAgent] = useState("")
  const [aiReply, setAiReply] = useState<string | null>(null)
  const [aiError, setAiError] = useState<string | null>(null)
  const [runningAi, setRunningAi] = useState(false)
  const [localHistory, setLocalHistory] = useState<LocalChatMessage[]>([])

  const loadWorkspace = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const me = await authApi.me()
      setUser(me)
      const [statsRes, agentsRes, leadsRes] = await Promise.all([
        dashboardApi.stats(),
        dashboardApi.agents(),
        dashboardApi.leads().catch(() => [] as LeadRecord[]),
      ])
      setStats(statsRes)
      setAgents(agentsRes)
      setLeads(leadsRes)
      if (agentsRes.length > 0) {
        setSelectedAgent((prev) => prev || agentsRes[0].id)
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login")
        return
      }
      setError(
        err instanceof ApiError ? err.message : "Failed to load dashboard"
      )
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    loadWorkspace()
    loadLocalChats().then(setLocalHistory).catch(() => undefined)
  }, [loadWorkspace])

  async function handleLogout() {
    try {
      await authApi.logout()
    } finally {
      router.push("/login")
    }
  }

  async function handleCreateLead(event: FormEvent) {
    event.preventDefault()
    setSavingLead(true)
    setError(null)
    try {
      await dashboardApi.createLead({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: leadEmail.trim(),
        company: company.trim() || undefined,
        source: "dashboard",
      })
      setFirstName("")
      setLastName("")
      setLeadEmail("")
      setCompany("")
      await loadWorkspace()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create lead"
      )
    } finally {
      setSavingLead(false)
    }
  }

  async function handleAskAgent(event: FormEvent) {
    event.preventDefault()
    if (!prompt.trim()) return
    setRunningAi(true)
    setAiReply(null)
    setAiError(null)
    try {
      const result = await dashboardApi.complete({
        prompt: prompt.trim(),
        agent_id: selectedAgent || undefined,
      })
      const formattedReply = `${result.text}\n\n[model: ${result.model} | tokens: ${result.tokens_used}]`
      setAiReply(formattedReply)
      const entry: LocalChatMessage = {
        id: `${Date.now()}`,
        agentId: selectedAgent || "default",
        prompt: prompt.trim(),
        reply: result.text,
        createdAt: new Date().toISOString(),
      }
      saveLocalChat(entry).catch(() => undefined)
      setLocalHistory((prev) => [entry, ...prev].slice(0, 30))
    } catch (err) {
      setAiError(
        err instanceof ApiError ? err.message : "AI completion failed"
      )
    } finally {
      setRunningAi(false)
    }
  }

  if (loading || !user) {
    return (
      <LoadingPanel
        fullScreen
        title={loading ? "Loading RevPilot Workspace..." : "Redirecting to Sign In..."}
        subtitle={loading ? "Syncing live AI agents, CRM & revenue globe" : "Please sign in to open your workspace"}
      />
    )
  }

  const isOwner = Boolean(user?.is_platform_owner)

  const kpis = [
    {
      label: "Total Leads",
      value: String(stats?.total_leads ?? 0),
      helper: "New people interested in you",
      icon: Users,
      cardCls: "bg-gradient-to-br from-violet-600 to-indigo-700 text-white border-violet-400/40",
      iconCls: "bg-white/20 text-white",
      subCls: "text-violet-100/90",
    },
    {
      label: "Customers",
      value: String(stats?.total_customers ?? 0),
      helper: "Paying clients closed",
      icon: CheckCircle2,
      cardCls: "bg-gradient-to-br from-emerald-500 to-teal-700 text-white border-emerald-300/40",
      iconCls: "bg-white/20 text-white",
      subCls: "text-emerald-50/90",
    },
    {
      label: "Money Earned",
      value: `$${(stats?.total_revenue ?? 0).toLocaleString()}`,
      helper: "Closed won revenue (USD)",
      icon: DollarSign,
      cardCls: "bg-gradient-to-br from-amber-500 to-orange-600 text-white border-amber-300/40",
      iconCls: "bg-white/20 text-white",
      subCls: "text-amber-50/90",
    },
    {
      label: "Conversion Rate",
      value: `${stats?.conversion_rate ?? 0}%`,
      helper: "Leads turning into buyers",
      icon: TrendingUp,
      cardCls: "bg-gradient-to-br from-rose-500 to-pink-700 text-white border-rose-300/40",
      iconCls: "bg-white/20 text-white",
      subCls: "text-rose-50/90",
    },
  ]

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#F4F0FF] via-[#FAF8FF] to-[#EEF2FF] text-[#1E0A5E]">
      {/* Crisp High-Contrast Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-purple-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <Link href="/" className="shrink-0" aria-label="Go to RevPilot Homepage">
              <GrowthLogo size={26} darkText />
            </Link>
            <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#4C1D95]">
              <Link href="/" className="hover:text-[#7C3AED] transition font-semibold">
                Home
              </Link>
              <Link href="/analyze" className="hover:text-[#7C3AED] transition">
                Scan Website
              </Link>
              <Link href="/billing" className="hover:text-[#7C3AED] transition">
                {isOwner ? "Free Plan" : "Billing"}
              </Link>
              <Link href="/settings" className="hover:text-[#7C3AED] transition">
                Settings
              </Link>
            </nav>
            <Link
              href="/"
              className="md:hidden shrink-0 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-bold text-[#4C1D95]"
            >
              Home
            </Link>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-purple-100 border border-purple-200 px-3 py-1 text-xs font-semibold text-[#5B21B6]">
              <span>{user?.full_name || "Account"}</span>
              <span className="uppercase text-[10px] px-1.5 py-0.5 rounded-full bg-[#6D28D9] text-white">
                {isOwner ? "Owner" : "Member"}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full border border-purple-300 bg-white text-xs sm:text-sm font-semibold text-[#4C1D95] hover:bg-purple-50 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-7">
        {/* Friendly Welcome + Simple Quick-Jump Bar */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E0A5E] tracking-tight">
              Welcome, {user?.full_name?.split(" ")[0] || "Owner"}
            </h1>
            <p className="text-sm text-[#5B4E7A] mt-0.5">
              Track your leads, chat with AI agents, and run your business from one easy screen.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {[
              { href: "#overview", label: "Overview" },
              { href: "#sales-map", label: "Sales Map" },
              { href: "#ask-ai", label: "Ask AI" },
              { href: "#add-lead", label: "Add Lead" },
              ...(isOwner ? [{ href: "#owner-tools", label: "Owner Tools" }] : []),
              { href: "#bonus-tools", label: "Free Tools" },
              { href: "#team", label: "20 Agents" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full bg-white border border-purple-200 px-3.5 py-1.5 text-[#4C1D95] shadow-sm hover:border-[#7C3AED] hover:bg-purple-50 transition"
              >
                {item.label}
              </a>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 shadow-sm">
            {error}
          </div>
        )}

        {/* 4 Clean, Vibrant Color-Coded KPI Cards */}
        <section id="overview" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 scroll-mt-24">
          {kpis.map((card, idx) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className={`auth-card-enter relative overflow-hidden rounded-2xl border p-5 shadow-lg hover:-translate-y-1 transition-transform ${card.cardCls}`}
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <span
                  className="agent-signal-rail"
                  style={{ animationDelay: `${idx * 0.16}s` }}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-90">
                      {card.label}
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-2 tracking-tight">
                      {card.value}
                    </p>
                  </div>
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${card.iconCls}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                </div>
                <p className={`text-xs mt-3 font-medium ${card.subCls}`}>{card.helper}</p>
              </div>
            )
          })}
        </section>

        {/* Live Global Sales Threads (High-contrast Royal Velvet frame so red/gold wires pop!) */}
        <section
          id="sales-map"
          className="rounded-3xl bg-gradient-to-br from-[#120726] via-[#1E0A42] to-[#0B0419] p-6 sm:p-7 text-white border border-purple-400/30 shadow-[0_22px_55px_rgba(46,16,101,0.22)] overflow-hidden scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-xl font-bold text-white">
                {isOwner
                  ? "Live Global Sales Map (Owner View)"
                  : "Your Live Global Sales & AI Map"}
              </h2>
              <p className="text-xs sm:text-sm text-purple-100/80 mt-0.5">
                Every new lead or sale automatically connects a new glowing red line to your AI team.
              </p>
            </div>
            {isOwner && (
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                $0 Free Forever · Owner
              </span>
            )}
          </div>
          <SalesThreadGlobe
            mode="live"
            compact
            totalLeads={stats?.total_leads ?? 0}
            totalDeals={stats?.total_deals ?? 0}
            totalRevenue={stats?.total_revenue ?? 0}
            activeWorkflows={stats?.active_workflows ?? 0}
            isOwner={isOwner}
          />
        </section>

        {/* Simple Side-by-Side Workspace: Ask AI + Add New Lead */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            id="ask-ai"
            className="relative overflow-hidden rounded-3xl bg-white border border-purple-200 p-6 shadow-md scroll-mt-24"
          >
            <span className="agent-signal-rail" aria-hidden="true" />
            <div className="flex items-center gap-2.5 mb-1">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#9333EA] text-white">
                <Bot className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1E0A5E]">Ask Your AI Agent</h2>
                <p className="text-xs text-[#6B7280]">Pick an agent, write your question, get instant help.</p>
              </div>
            </div>

            <form onSubmit={handleAskAgent} className="space-y-3.5 mt-4">
              <div>
                <label className="block text-xs font-semibold text-[#4C1D95] mb-1">
                  1. Choose AI Agent
                </label>
                <select
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  className="w-full rounded-xl bg-[#F8F6FF] border border-purple-200 px-3.5 py-2.5 text-sm font-medium text-[#1E0A5E] focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200"
                >
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4C1D95] mb-1">
                  2. What should the agent do?
                </label>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Example: Write a friendly WhatsApp follow-up message for a new dental clinic lead..."
                  className="w-full rounded-xl bg-[#F8F6FF] border border-purple-200 px-3.5 py-3 text-sm text-[#1E0A5E] placeholder:text-[#8E82A8] focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200"
                />
              </div>

              <button
                type="submit"
                disabled={runningAi}
                className="btn-sheen w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#C026D3] text-white text-sm font-bold hover:brightness-105 transition disabled:opacity-65 inline-flex items-center justify-center gap-2 shadow-md"
              >
                {runningAi ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" />
                    <span>Thinking...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send to AI Agent</span>
                  </>
                )}
              </button>

              {runningAi && (
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
                  <div className="loading-bar-fast absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#FF2A55] to-[#FACC15]" />
                </div>
              )}
            </form>

            {aiError && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                {aiError}
              </div>
            )}
            {aiReply && (
              <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-[#F5F3FF] border border-purple-200 p-4 text-xs text-[#1E0A5E] leading-relaxed">
                {aiReply}
              </pre>
            )}
            {localHistory.length > 0 && (
              <div className="mt-5 pt-4 border-t border-purple-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#6B7280]">
                    Recent chats saved privately on your device ({localHistory.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearLocalChats().then(() => setLocalHistory([])).catch(() => undefined)
                    }}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {localHistory.slice(0, 5).map((item) => (
                    <div key={item.id} className="rounded-xl bg-[#F8F6FF] border border-purple-100 px-3 py-2 text-xs">
                      <div className="text-[#6B7280] truncate">You: {item.prompt}</div>
                      <div className="text-[#1E0A5E] font-medium truncate">AI: {item.reply}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Add New Lead (Live CRM) */}
          <div
            id="add-lead"
            className="relative overflow-hidden rounded-3xl bg-white border border-emerald-200 p-6 shadow-md scroll-mt-24 flex flex-col"
          >
            <span className="agent-signal-rail" aria-hidden="true" />
            <div className="flex items-center gap-2.5 mb-1">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                <UserPlus className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1E0A5E]">Add New Lead (CRM)</h2>
                <p className="text-xs text-[#6B7280]">Save potential customers so AI can follow up.</p>
              </div>
            </div>

            <form onSubmit={handleCreateLead} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 mb-5">
              <div>
                <label className="block text-xs font-semibold text-emerald-800 mb-1">First Name</label>
                <input
                  required
                  placeholder="Rahul"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl bg-emerald-50/50 border border-emerald-200 px-3.5 py-2.5 text-sm text-[#1E0A5E] placeholder:text-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-emerald-800 mb-1">Last Name</label>
                <input
                  required
                  placeholder="Sharma"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl bg-emerald-50/50 border border-emerald-200 px-3.5 py-2.5 text-sm text-[#1E0A5E] placeholder:text-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-emerald-800 mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  placeholder="client@company.com"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full rounded-xl bg-emerald-50/50 border border-emerald-200 px-3.5 py-2.5 text-sm text-[#1E0A5E] placeholder:text-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-emerald-800 mb-1">Company (optional)</label>
                <input
                  placeholder="Apex Clinic"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-xl bg-emerald-50/50 border border-emerald-200 px-3.5 py-2.5 text-sm text-[#1E0A5E] placeholder:text-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <button
                type="submit"
                disabled={savingLead}
                className="sm:col-span-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold hover:brightness-105 transition disabled:opacity-60 shadow-md"
              >
                {savingLead ? "Saving Lead..." : "+ Save Lead to CRM"}
              </button>
            </form>

            <div className="pt-4 border-t border-emerald-100 flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Recent Leads ({leads.length})
                </h3>
              </div>
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {leads.length === 0 ? (
                  <div className="rounded-xl bg-emerald-50/60 border border-dashed border-emerald-200 px-4 py-5 text-center text-xs text-emerald-800/80">
                    No leads saved yet. Add your first customer above to light up a red sales line on the globe!
                  </div>
                ) : (
                  leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex items-center justify-between rounded-xl bg-[#F8F6FF] border border-purple-100 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1E0A5E] truncate">
                          {lead.first_name} {lead.last_name}
                        </div>
                        <div className="text-xs text-[#6B7280] truncate">{lead.email}</div>
                      </div>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                        {lead.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="scroll-mt-24">
          <OnePromptBuilder mode="dashboard" />
        </section>

        {isOwner && (
          <div id="owner-tools" className="scroll-mt-24">
            <OwnerCommandCenter />
          </div>
        )}

        <div id="bonus-tools" className="scroll-mt-24">
          <FreeBonusTools />
        </div>

        {/* Clean, Friendly 20 AI Agents Grid (Click any card to select in "Ask AI"!) */}
        <section
          id="team"
          className="rounded-3xl bg-white border border-purple-200 p-6 shadow-md scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-xl font-bold text-[#1E0A5E] inline-flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#7C3AED]" />
                Your 20 AI Agents ({agents.length})
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Tap any agent below to load it into &ldquo;Ask Your AI Agent&rdquo;.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-700">
              All Active
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {agents.map((agent, idx) => {
              const meta = friendlyAgentRole(agent.id)
              const isSelected = selectedAgent === agent.id
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => {
                    setSelectedAgent(agent.id)
                    document.getElementById("ask-ai")?.scrollIntoView({ behavior: "smooth" })
                  }}
                  className={`text-left relative overflow-hidden rounded-2xl border px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? "bg-[#F5F3FF] border-[#7C3AED] ring-2 ring-purple-200"
                      : "bg-[#FCFBFF] border-purple-100 hover:border-purple-300"
                  }`}
                >
                  <span
                    className="agent-signal-rail"
                    style={{ animationDelay: `${(idx % 6) * 0.14}s` }}
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="font-bold text-sm text-[#1E0A5E] truncate">
                      {agent.name}
                    </span>
                    <span className="agent-live-dot h-2 w-2 rounded-full bg-[#FF2A55] shrink-0" />
                  </div>
                  <p className="text-[11px] text-[#6B7280] mt-1">{meta.hint}</p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${meta.tone}`}>
                      {meta.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-[#6D28D9]">
                      Use →
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
