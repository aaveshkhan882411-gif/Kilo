"use client"

import { FormEvent, useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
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
import { OwnerCommandCenter } from "@/components/owner-command-center"
import { SalesThreadGlobe } from "@/components/sales-thread-globe"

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
      if (agentsRes.length > 0 && !selectedAgent) {
        setSelectedAgent(agentsRes[0].id)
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
  }, [router, selectedAgent])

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

  if (loading) {
    return (
      <main className="min-h-screen bg-obsidian flex items-center justify-center text-gray-400">
        Loading GrowthAI Workspace...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-obsidian text-white">
      <header className="glass sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="shrink-0">
              <GrowthLogo size={26} />
            </Link>
            <Link href="/analyze" className="text-sm text-gray-300 hover:text-white">
              Website Analyzer
            </Link>
            <Link href="/settings" className="text-sm text-gray-300 hover:text-white">
              Settings
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:inline">
              {user?.full_name} ({user?.role})
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-1.5 rounded-lg border border-white/15 text-sm hover:bg-white/10 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Leads", value: stats?.total_leads ?? 0 },
            { label: "Customers", value: stats?.total_customers ?? 0 },
            {
              label: "Revenue (Closed Won)",
              value: `$${(stats?.total_revenue ?? 0).toLocaleString()}`,
            },
            { label: "Conversion Rate", value: `${stats?.conversion_rate ?? 0}%` },
          ].map((card) => (
            <div key={card.label} className="glass rounded-2xl p-6">
              <div className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                {card.label}
              </div>
              <div className="text-3xl font-bold">{card.value}</div>
            </div>
          ))}
        </section>

        <section className="glass rounded-2xl p-6 border border-rose-400/25 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-xl font-bold">
                {user?.role === "owner" || user?.role === "superadmin"
                  ? "Live Global Sales Threads (Owner Platform View)"
                  : "Your Live Global Sales & AI Thread Map"}
              </h2>
              <p className="text-xs text-purple-200/75 mt-0.5">
                Starts clean with standby wiring and automatically plugs in new red sales threads as GrowthAI captures leads &amp; closes deals for your business.
              </p>
            </div>
            {(user?.role === "owner" || user?.role === "superadmin") && (
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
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
            isOwner={user?.role === "owner" || user?.role === "superadmin"}
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-4">Run AI Agent</h2>
            <form onSubmit={handleAskAgent} className="space-y-4">
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-2.5 text-white"
              >
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id} className="bg-obsidian">
                    {agent.name}
                  </option>
                ))}
              </select>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask your AI agent to qualify a lead, draft a follow-up, or plan a campaign..."
                className="w-full rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-electric"
              />
              <button
                type="submit"
                disabled={runningAi}
                className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
              >
                {runningAi ? "Thinking..." : "Send to AI Gateway"}
              </button>
            </form>
            {aiError && (
              <div className="mt-4 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs text-yellow-200">
                {aiError}
              </div>
            )}
            {aiReply && (
              <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-black/40 border border-white/10 p-4 text-xs text-gray-200">
                {aiReply}
              </pre>
            )}
            {localHistory.length > 0 && (
              <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Saved in Browser (0 MB server storage) • {localHistory.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      clearLocalChats().then(() => setLocalHistory([])).catch(() => undefined)
                    }}
                    className="text-xs text-red-300 hover:underline"
                  >
                    Clear Local
                  </button>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {localHistory.slice(0, 5).map((item) => (
                    <div key={item.id} className="rounded-lg bg-white/5 px-3 py-2 text-xs">
                      <div className="text-gray-400 truncate">Q: {item.prompt}</div>
                      <div className="text-gray-200 truncate">A: {item.reply}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-4">Add Lead (Live CRM)</h2>
            <form onSubmit={handleCreateLead} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <input
                required
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
              />
              <input
                required
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
              />
              <input
                placeholder="Company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                disabled={savingLead}
                className="sm:col-span-2 py-2.5 rounded-lg bg-purple-600/25 text-purple-100 border border-purple-400/40 font-semibold hover:bg-purple-600/40 transition disabled:opacity-50"
              >
                {savingLead ? "Saving Lead..." : "Create Lead"}
              </button>
            </form>

            <h3 className="text-sm font-semibold text-gray-400 mb-2">
              Recent Leads ({leads.length})
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {leads.length === 0 ? (
                <p className="text-sm text-gray-500">No leads yet. Add your first lead above.</p>
              ) : (
                leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm"
                  >
                    <div>
                      <div className="font-medium">
                        {lead.first_name} {lead.last_name}
                      </div>
                      <div className="text-xs text-gray-400">{lead.email}</div>
                    </div>
                    <span className="text-xs uppercase px-2 py-1 rounded bg-purple-500/25 text-purple-200">
                      {lead.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {(user?.role === "owner" || user?.role === "superadmin" || user?.role === "admin") && (
          <OwnerCommandCenter />
        )}

        <FreeBonusTools />

        <section className="glass rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">
            Registered AI Workforce ({agents.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm"
              >
                <div className="font-medium">{agent.name}</div>
                <div className="text-[11px] text-gray-500 truncate">{agent.id}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
