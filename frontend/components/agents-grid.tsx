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
  Strategy: "from-[#6D28D9] to-[#4F46E5]",
  Sales: "from-[#9333EA] to-[#C026D3]",
  Channels: "from-[#7C3AED] to-[#A855F7]",
  Automation: "from-[#4C1D95] to-[#7C3AED]",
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
  { id: "ai-voice", name: "AI Voice", desc: "Voice commands, STT & phone replies", category: "Channels", tool: "voice", icon: Mic },
  { id: "ai-email", name: "AI Email", desc: "Sends from your own Gmail (500–2k/day)", category: "Channels", tool: "gmail", icon: Mail },
  { id: "ai-whatsapp", name: "AI WhatsApp", desc: "Business Cloud API instant replies", category: "Channels", tool: "whatsapp", icon: MessageSquare },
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
            className="agent-mini-bar flex-1 rounded-t-sm bg-gradient-to-t from-[#6D28D9] via-[#A855F7] to-[#FACC15]"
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
            className="agent-dot-wave h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#FF2A55] to-[#F59E0B] shadow-[0_0_6px_rgba(255,42,85,0.75)]"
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
            className="agent-mini-bar flex-1 rounded-full bg-gradient-to-t from-[#7C3AED] to-[#E879F9]"
            style={{ height: `${Math.round(h * 100)}%`, animationDelay: `${baseDelay + i * 0.08}s` }}
          />
        ))}
      </div>
    )
  }
  return (
    <div className="relative h-5 flex items-center" aria-hidden="true">
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-purple-100">
        <div
          className="agent-circuit-spark"
          style={{ animationDelay: `${baseDelay}s` }}
        />
      </div>
    </div>
  )
}

export function AgentsGrid() {
  const [selected, setSelected] = useState<Category>("All")
  const list = selected === "All" ? AGENTS : AGENTS.filter((a) => a.category === selected)

  return (
    <section id="workforce" className="relative z-10 px-5 py-20 scroll-mt-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9] mb-2">
            <Sparkles className="w-3.5 h-3.5 crown-float" />
            20 Connected AI Agents
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E]">
            Global sales captured by 20 synced AI agents.
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-2">
            Illustrative worldwide view — hundreds of glowing red sales threads &amp; purple neural wires plug every AI agent straight into global buyers.
          </p>
        </div>

        {/* 480-Thread Neural & Red Sales-Capture World Globe (replaces old wheel) */}
        <div className="mb-14">
          <SalesThreadGlobe mode="showcase" />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <h3 className="text-2xl font-bold text-[#1E0A5E]">Hire your team in 1 click.</h3>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelected(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selected === cat
                    ? "bg-[#0A0A0A] text-white shadow-md btn-sheen"
                    : "bg-white text-[#374151] border border-[#EDE9FE] hover:border-[#C4B5FD]"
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
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.025, 0.22) }}
                style={{ animationDelay: `${(idx % 5) * 0.35}s` }}
                className="cine-card-agent agent-tile-wave rounded-2xl p-4 flex flex-col gap-3"
              >
                {/* Animated glowing data pulse rail at the top of every card */}
                <span
                  className="agent-signal-rail"
                  style={{ animationDelay: `${(idx % 7) * 0.4}s` }}
                  aria-hidden="true"
                />

                <div className="flex items-start justify-between gap-2 pt-1">
                  <span
                    className={`agent-orb-icon inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${CATEGORY_STYLE[agent.category]} text-white shadow-md`}
                    style={{ animationDelay: `${(idx % 4) * 0.5}s` }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full badge-shimmer border border-rose-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5B21B6]">
                    <span className="agent-live-dot h-1.5 w-1.5 rounded-full bg-[#FF2A55]" />
                    Live
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[#1E0A5E]">{agent.name}</h4>
                  <p className="text-xs text-[#6B7280] leading-relaxed mt-1">{agent.desc}</p>
                </div>

                {/* Live category-specific animated activity visualizer */}
                <AgentActivityMeter category={agent.category} idx={idx} />

                <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-purple-100/80">
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9]">
                    {agent.tool}
                  </span>
                  <Link
                    href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                    className="text-xs font-bold text-[#6D28D9] hover:text-[#FF2A55] transition"
                  >
                    Hire →
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
