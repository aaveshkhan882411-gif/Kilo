"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  BarChart3,
  Bot,
  Calendar,
  Crown,
  Database,
  Headphones,
  LineChart,
  Mail,
  Megaphone,
  MessageSquare,
  Mic,
  Repeat,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  UserCheck,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { SalesThreadGlobe } from "@/components/sales-thread-globe"
import { OnePromptBuilder } from "@/components/one-prompt-builder"

type Category = "All" | "Strategy" | "Sales" | "Channels" | "Automation"

interface AgentItem {
  id: string
  name: string
  desc: string
  category: Exclude<Category, "All">
  tool: string
  icon: LucideIcon
}

const CATEGORY_STYLE: Record<Exclude<Category, "All">, string> = {
  Strategy: "from-[#0284C7] via-[#0EA5E9] to-[#38BDF8]",
  Sales: "from-[#047857] via-[#10B981] to-[#34D399]",
  Channels: "from-[#0369A1] via-[#0891B2] to-[#2DD4BF]",
  Automation: "from-[#D97706] via-[#F59E0B] to-[#34D399]",
}

const AGENTS: AgentItem[] = [
  { id: "ai-ceo", name: "AI CEO", desc: "Executive strategy & decision oversight", category: "Strategy", tool: "analytics", icon: Crown },
  { id: "ai-business-analyst", name: "AI Business Analyst", desc: "KPI tracking & growth insights", category: "Strategy", tool: "analytics", icon: LineChart },
  { id: "ai-growth-strategist", name: "AI Growth Strategist", desc: "Acquisition & expansion playbooks", category: "Strategy", tool: "crm", icon: TrendingUp },
  { id: "ai-revenue-optimizer", name: "AI Revenue Optimizer", desc: "Deal velocity & pipeline lift", category: "Strategy", tool: "deals", icon: Sparkles },
  { id: "ai-analytics", name: "AI Analytics", desc: "Real-time revenue & conversion dashboards", category: "Strategy", tool: "reports", icon: BarChart3 },
  { id: "ai-lead-intelligence", name: "AI Lead Intelligence", desc: "Scores & qualifies every inbound lead", category: "Sales", tool: "leads", icon: Target },
  { id: "ai-sales", name: "AI Sales", desc: "Outbound pitches & deal closing", category: "Sales", tool: "email", icon: Zap },
  { id: "ai-followup", name: "AI Follow-up", desc: "Persistent automated follow-ups", category: "Sales", tool: "email", icon: Repeat },
  { id: "ai-appointment", name: "AI Appointment", desc: "Smart calendar booking & reminders", category: "Sales", tool: "calendar", icon: Calendar },
  { id: "ai-marketing-agent", name: "AI Marketing", desc: "Campaign copy & demand generation", category: "Sales", tool: "email", icon: Megaphone },
  { id: "ai-voice", name: "AI Voice", desc: "Browser Neural Voice + optional BYO Phone", category: "Channels", tool: "voice", icon: Mic },
  { id: "ai-email", name: "AI Email", desc: "Sends safely via your own Gmail OAuth", category: "Channels", tool: "gmail", icon: Mail },
  { id: "ai-whatsapp", name: "AI WhatsApp", desc: "1-click WhatsApp links · Optional Cloud API", category: "Channels", tool: "whatsapp", icon: MessageSquare },
  { id: "ai-receptionist", name: "AI Receptionist", desc: "24/7 front-desk inquiry routing", category: "Channels", tool: "crm", icon: UserCheck },
  { id: "ai-support", name: "AI Support", desc: "Fast customer issue resolution", category: "Channels", tool: "email", icon: Headphones },
  { id: "ai-review-manager", name: "AI Review Manager", desc: "Reputation & feedback tracking", category: "Channels", tool: "crm", icon: Star },
  { id: "ai-crm", name: "AI CRM", desc: "Clean tenant-safe contacts & deals", category: "Automation", tool: "crm", icon: Database },
  { id: "ai-workflow", name: "AI Workflow", desc: "Event-driven task automation", category: "Automation", tool: "workflow", icon: Workflow },
  { id: "ai-agent-architect", name: "AI Agent Architect", desc: "Designs custom agent pipelines", category: "Automation", tool: "agents", icon: Bot },
  { id: "ai-autonomous-orchestrator", name: "AI Orchestrator", desc: "Coordinates all 20 agents together", category: "Automation", tool: "workflow", icon: ShieldCheck },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

function AgentActivityMeter({ category, idx }: { category: Exclude<Category, "All">; idx: number }) {
  const baseDelay = (idx % 6) * 0.14
  if (category === "Strategy") {
    return (
      <div className="flex items-end gap-1 h-5 px-0.5" aria-hidden="true">
        {[0.45, 0.65, 0.55, 0.85, 0.72, 1.0, 0.82, 0.94].map((h, i) => (
          <span
            key={i}
            className="agent-mini-bar flex-1 rounded-t-sm bg-gradient-to-t from-[#0284C7] via-[#38BDF8] to-[#FDE047]"
            style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${baseDelay + i * 0.12}s` }}
          />
        ))}
      </div>
    )
  }
  if (category === "Sales") {
    return (
      <div className="flex items-center justify-between gap-1 h-5 px-1" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <span
            key={i}
            className="agent-dot-wave h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#10B981] to-[#FDE047] shadow-[0_0_8px_rgba(16,185,129,0.85)]"
            style={{ animationDelay: `${baseDelay + i * 0.1}s` }}
          />
        ))}
      </div>
    )
  }
  if (category === "Channels") {
    return (
      <div className="flex items-center gap-[3px] h-5 px-0.5" aria-hidden="true">
        {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.45, 0.95, 0.55, 0.8, 0.5, 0.7].map((h, i) => (
          <span
            key={i}
            className="agent-mini-bar flex-1 rounded-full bg-gradient-to-t from-[#0891B2] to-[#34D399]"
            style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${baseDelay + i * 0.08}s` }}
          />
        ))}
      </div>
    )
  }
  return (
    <div className="relative h-5 flex items-center" aria-hidden="true">
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-cyan-950/90">
        <div
          className="agent-circuit-spark"
          style={{ animationDelay: `${baseDelay}s` }}
        />
      </div>
    </div>
  )
}

function AssembleAgentIcon({
  icon: Icon,
  category,
  idx,
}: {
  icon: LucideIcon
  category: Exclude<Category, "All">
  idx: number
}) {
  const delay = `${Math.min(idx * 0.04, 0.45)}s`
  return (
    <div className="relative h-10 w-10 shrink-0" aria-hidden="true">
      {/* 4 sleek Cyan / Emerald / Gold prism corners that assemble seamlessly around the icon orb */}
      <span
        className="icon-shard-tl absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-md bg-gradient-to-br from-[#FDE047] to-[#0EA5E9] transition-transform duration-300"
        style={{ animationDelay: delay }}
      />
      <span
        className="icon-shard-tr absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-md bg-gradient-to-bl from-[#34D399] to-[#0284C7] transition-transform duration-300"
        style={{ animationDelay: delay }}
      />
      <span
        className="icon-shard-bl absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-md bg-gradient-to-tr from-[#0284C7] to-[#34D399] transition-transform duration-300"
        style={{ animationDelay: delay }}
      />
      <span
        className="icon-shard-br absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-md bg-gradient-to-tl from-[#FDE047] to-[#10B981] transition-transform duration-300"
        style={{ animationDelay: delay }}
      />
      {/* Core icon badge snapping into place */}
      <span
        className={`agent-orb-icon icon-assemble-pop relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${CATEGORY_STYLE[category]} text-white ring-1 ring-white/25 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200`}
        style={{ animationDelay: delay }}
      >
        <Icon className="w-4 h-4 drop-shadow-sm" />
      </span>
    </div>
  )
}

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const [showAll, setShowAll] = useState(false)
  const filtered = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)
  const list = selected === "All" && !showAll ? filtered.slice(0, 4) : filtered

  return (
    <section id="workforce" className="below-fold-perf relative z-10 px-5 py-20 scroll-mt-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0284C7] mb-2">
            <Sparkles className="w-3.5 h-3.5 crown-float text-[#10B981]" />
            20 Connected AI Agents
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#061426]">
            Global sales captured by 20 synced AI agents.
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-2">
            Illustrative worldwide view — hundreds of glowing cyan &amp; emerald neural threads connect all 20 AI agents straight into global buyers.
          </p>
        </div>

        {/* 480-Thread Neural & Red Sales-Capture World Globe (Simulated Demo clearly labeled) */}
        <div className="mb-10">
          <SalesThreadGlobe mode="showcase" />
        </div>

        {/* 1 Real Verified Workflow Output: Scan -> Score -> Draft Email */}
        <div className="mb-12 rounded-3xl bg-[#061426] border border-cyan-400/30 p-5 sm:p-6 text-white shadow-[0_20px_54px_rgba(3,8,18,0.28)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200 mb-1">
                Real Output · Live Scan Sample
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Real Workflow: Scan → Score → Draft Email
              </h3>
            </div>
            <Link
              href="/analyze"
              className="text-xs font-bold text-cyan-300 hover:text-white underline underline-offset-4 transition"
            >
              Run On Your Own Site →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">1. Live Scan Output</div>
              <p className="font-semibold text-white">revpilothq.pages.dev (Next.js)</p>
              <p className="text-slate-300 leading-relaxed">
                Found <strong>8 CTAs</strong>, <strong>12 items</strong>, email contact (<code className="text-cyan-200">supportrevpilot@gmail.com</code>), and JSON-LD schema.
              </p>
              <p className="text-amber-300 text-[11px]">Gap: No 1-click WhatsApp link detected.</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">2. Deterministic Score</div>
              <p className="text-2xl font-extrabold text-white">75 <span className="text-sm font-semibold text-slate-400">/ 100</span></p>
              <p className="text-slate-300 leading-relaxed">
                SEO/Meta: <strong>20/25</strong> · Trust/Legal: <strong>21/25</strong><br />
                Lead Capture: <strong>14/25</strong> · CTAs: <strong>20/25</strong>
              </p>
              <p className="text-slate-400 text-[11px]">Calculated from live public HTML only.</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">3. Draft Follow-Up Email</div>
              <p className="text-slate-200 leading-relaxed italic">
                &ldquo;Hi team, ran a quick read-only scan on your Next.js site — 8 clear CTAs, great start! Adding a 1-click WhatsApp chat button could capture mobile buyers faster. Happy to share the full fix list.&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Public 1-Prompt AI Team Builder (uses live /api/agents/autopilot-setup) */}
        <div className="mb-14">
          <OnePromptBuilder mode="public" />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h3 className="text-2xl font-bold text-[#061426]">Spotlight AI Agents</h3>
            <p className="text-xs text-[#475569] mt-0.5">Showing {list.length} of {filtered.length} roles — pick a category or expand all 20.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelected(cat)
                  if (cat !== "All") setShowAll(true)
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selected === cat
                    ? "bg-gradient-to-r from-[#0284C7] to-[#10B981] text-white shadow-md btn-sheen"
                    : "bg-white text-[#334155] border border-cyan-200 hover:border-emerald-400"
                }`}
              >
                {cat === "All" ? "All (20)" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {list.map((agent, idx) => {
            const Icon = agent.icon
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 1, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.16, delay: Math.min(idx * 0.01, 0.1) }}
                style={{ animationDelay: `${(idx % 5) * 0.18}s` }}
                className="group cine-card-agent rounded-2xl p-4 flex flex-col gap-3 hover:-translate-y-1 transition-transform"
              >
                {/* Animated glowing data pulse rail at the top of every card */}
                <span
                  className="agent-signal-rail"
                  style={{ animationDelay: `${(idx % 7) * 0.18}s` }}
                  aria-hidden="true"
                />

                <div className="flex items-start justify-between gap-2 pt-1">
                  <AssembleAgentIcon icon={Icon} category={agent.category} idx={idx} />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.22)]">
                    <span className="agent-live-dot h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    Live
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white tracking-tight">{agent.name}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1">{agent.desc}</p>
                </div>

                {/* Live category-specific animated activity visualizer */}
                <AgentActivityMeter category={agent.category} idx={idx} />

                <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-cyan-400/15">
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/25 text-cyan-200">
                    {agent.tool}
                  </span>
                  <Link
                    href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                    aria-label={`Hire ${agent.name} (${agent.category})`}
                    className="text-xs font-bold text-[#34D399] hover:text-[#FDE047] transition"
                  >
                    Hire →
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>

        {selected === "All" && (
          <div className="mt-7 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-6 py-2.5 rounded-full bg-white border border-cyan-300 text-[#061426] text-xs font-bold shadow-sm hover:bg-cyan-50 transition"
            >
              {showAll ? "Show Top 4 Spotlight Agents ↑" : "Browse All 20 AI Agents ↓"}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
