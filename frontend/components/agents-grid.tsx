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

const INNER_RING = [
  { label: "AI Voice", icon: Mic, angle: 0 },
  { label: "AI Email", icon: Mail, angle: 90 },
  { label: "AI Sales", icon: Zap, angle: 180 },
  { label: "AI CRM", icon: Database, angle: 270 },
]

const OUTER_RING = [
  { label: "AI CEO", icon: Crown, angle: 20 },
  { label: "Leads", icon: Target, angle: 80 },
  { label: "WhatsApp", icon: MessageSquare, angle: 140 },
  { label: "Calendar", icon: Calendar, angle: 200 },
  { label: "Workflow", icon: Workflow, angle: 260 },
  { label: "Analytics", icon: BarChart3, angle: 320 },
]

const CATEGORIES: Category[] = ["All", "Strategy", "Sales", "Channels", "Automation"]

const SALES_PINS = [
  { x: 38, y: 42, region: "USA", delay: "0s" },
  { x: 54, y: 34, region: "UK", delay: "0.4s" },
  { x: 68, y: 46, region: "UAE", delay: "0.8s" },
  { x: 78, y: 50, region: "India", delay: "1.1s" },
  { x: 92, y: 40, region: "Japan", delay: "1.5s" },
  { x: 46, y: 70, region: "Brazil", delay: "0.6s" },
  { x: 94, y: 72, region: "Australia", delay: "1.8s" },
]

const LIGHTNING_ARCS = [
  { d: "M240 218 Q170 155 112 108", delay: "0s" },
  { d: "M260 202 Q315 130 395 96", delay: "0.45s" },
  { d: "M274 252 Q360 232 442 214", delay: "0.9s" },
  { d: "M256 292 Q325 352 384 410", delay: "1.35s" },
  { d: "M228 286 Q155 344 92 388", delay: "1.75s" },
  { d: "M216 246 Q130 226 58 214", delay: "0.65s" },
]

function GlobalSalesGlobeWheel() {
  return (
    <div className="relative mx-auto mb-16 flex h-[370px] w-[370px] sm:h-[520px] sm:w-[520px] items-center justify-center">
      {/* Deep royal violet + warm gold lightning ambient halo */}
      <div
        className="aurora-orb-a absolute inset-10 rounded-full bg-gradient-to-tr from-[#6D28D9]/55 via-[#A855F7]/35 to-[#FACC15]/45 blur-3xl"
        aria-hidden="true"
      />

      {/* Dual Expanding Golden Sonar Shockwaves radiating from the World Globe */}
      <div className="globe-sonar-wave h-44 w-44 sm:h-56 sm:w-56" aria-hidden="true" />
      <div
        className="globe-sonar-wave h-44 w-44 sm:h-56 sm:w-56"
        style={{ animationDelay: "1.5s" }}
        aria-hidden="true"
      />

      {/* Electric Yellow/Gold Lightning Sales-Capture Arcs */}
      <svg
        viewBox="0 0 500 500"
        className="pointer-events-none absolute inset-0 h-full w-full z-10"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="goldBoltGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        {LIGHTNING_ARCS.map((arc, idx) => (
          <g key={idx}>
            {/* Subtle base rail */}
            <path d={arc.d} fill="none" stroke="rgba(250, 204, 21, 0.34)" strokeWidth="1.8" strokeDasharray="5 6" />
            {/* Fast glowing heavy yellow lightning pulse capturing worldwide sales */}
            <path
              d={arc.d}
              fill="none"
              stroke="url(#goldBoltGrad)"
              strokeWidth="4.2"
              strokeLinecap="round"
              className="sales-lightning-arc"
              style={{ animationDelay: arc.delay }}
            />
          </g>
        ))}
        {/* Tiny electric spark icons along outer perimeter */}
        {[
          [112, 108],
          [395, 96],
          [442, 214],
          [384, 410],
          [92, 388],
          [58, 214],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="5" fill="#FACC15" className="gold-pin-ring" style={{ animationDelay: `${i * 0.3}s` }} />
            <circle cx={cx} cy={cy} r="3" fill="#FEF9C3" />
          </g>
        ))}
      </svg>

      {/* Outer concentric ring pushed wider apart for crisp spacing */}
      <div className="wheel-orbit-reverse absolute z-20 h-[346px] w-[346px] sm:h-[490px] sm:w-[490px] rounded-full border border-dashed border-amber-300/45">
        {OUTER_RING.map((item) => {
          const Icon = item.icon
          const rad = (item.angle * Math.PI) / 180
          const x = Math.cos(rad) * 50 + 50
          const y = Math.sin(rad) * 50 + 50
          return (
            <div
              key={item.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="wheel-node-upright-reverse inline-flex items-center gap-1.5 rounded-full bg-white border border-amber-300/80 px-3 py-1.5 text-[11px] font-bold text-[#1E0A5E] shadow-[0_10px_28px_rgba(245,158,11,0.28)] whitespace-nowrap">
                <Icon className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>{item.label}</span>
                <Zap className="w-3 h-3 text-amber-500 fill-amber-400" />
              </div>
            </div>
          )
        })}
      </div>

      {/* Inner concentric ring pushed cleanly outside the globe */}
      <div className="wheel-orbit absolute z-20 h-[252px] w-[252px] sm:h-[346px] sm:w-[346px] rounded-full border border-purple-400/50 bg-purple-950/[0.04]">
        {INNER_RING.map((item) => {
          const Icon = item.icon
          const rad = (item.angle * Math.PI) / 180
          const x = Math.cos(rad) * 50 + 50
          const y = Math.sin(rad) * 50 + 50
          return (
            <div
              key={item.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div className="wheel-node-upright inline-flex items-center gap-1 rounded-full bg-[#120726] border border-amber-300/65 px-2.5 py-1 text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(250,204,21,0.28)] whitespace-nowrap">
                <Icon className="w-3 h-3 text-amber-300" />
                <span>{item.label}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Center Rotating 3D World Globe with Golden Sales Hotspots */}
      <div className="relative z-10 flex h-36 w-36 sm:h-44 sm:w-44 flex-col items-center justify-center">
        <div className="relative h-full w-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#581C87_0%,#1E0A5E_52%,#070211_100%)] border-2 border-amber-300/65 shadow-[0_0_55px_rgba(124,58,237,0.65),0_0_30px_rgba(250,204,21,0.35),inset_0_0_28px_rgba(192,132,252,0.45)]">
          {/* Latitude/Longitude Wireframe */}
          <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full opacity-35" aria-hidden="true">
            <ellipse cx="60" cy="60" rx="56" ry="20" fill="none" stroke="#E9D5FF" strokeWidth="0.7" />
            <ellipse cx="60" cy="60" rx="56" ry="40" fill="none" stroke="#E9D5FF" strokeWidth="0.6" />
            <ellipse cx="60" cy="60" rx="22" ry="56" fill="none" stroke="#FDE047" strokeWidth="0.6" />
            <ellipse cx="60" cy="60" rx="42" ry="56" fill="none" stroke="#E9D5FF" strokeWidth="0.6" />
            <line x1="4" y1="60" x2="116" y2="60" stroke="#FDE047" strokeWidth="0.7" />
            <line x1="60" y1="4" x2="60" y2="116" stroke="#E9D5FF" strokeWidth="0.6" />
          </svg>

          {/* Continuously drifting stylized World Continents silhouette */}
          <div className="globe-drift absolute inset-y-0 left-0 flex w-[200%] items-center">
            {[0, 1].map((copy) => (
              <svg
                key={copy}
                viewBox="0 0 120 120"
                className="h-full w-1/2 shrink-0"
                aria-hidden="true"
              >
                {/* Americas */}
                <path
                  d="M14 34c5-5 14-6 18-2 3 4 1 9-3 12-4 3-3 7 0 11 4 4 9 7 8 13-1 6-5 14-8 20-2 3-5 1-6-3-1-6-2-13-6-18-3-4-7-8-6-14 0-7 0-14 3-19z"
                  fill="#C084FC"
                  fillOpacity="0.62"
                />
                {/* Europe + Africa */}
                <path
                  d="M48 26c6-3 14-2 18 3 3 3 1 8-2 10 4 4 8 10 6 17-2 7-3 15-8 20-4 3-8 1-8-4 0-6-4-11-6-17-2-6-5-11-3-17 1-5 0-9 3-12z"
                  fill="#E879F9"
                  fillOpacity="0.58"
                />
                {/* Asia + India */}
                <path
                  d="M72 28c10-4 24-2 30 6 4 6 2 14-4 17-5 2-9 6-12 10-3 3-6 2-7-2-1-4-5-6-8-9-4-3-4-10-2-15 1-3 2-5 3-7z"
                  fill="#A855F7"
                  fillOpacity="0.65"
                />
                {/* Australia */}
                <path
                  d="M90 70c6-2 14 0 15 6 1 5-4 10-10 9-5 0-9-5-8-10 0-3 2-4 3-5z"
                  fill="#FDE047"
                  fillOpacity="0.55"
                />
                {/* Pulsing golden sales hotspot pins across countries */}
                {SALES_PINS.map((pin) => (
                  <g key={`${copy}-${pin.region}`}>
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r="3.2"
                      fill="#FACC15"
                      fillOpacity="0.6"
                      className="gold-pin-ring"
                      style={{ animationDelay: pin.delay }}
                    />
                    <circle cx={pin.x} cy={pin.y} r="2.2" fill="#FEF08A" />
                  </g>
                ))}
              </svg>
            ))}
          </div>

          {/* Glassy spherical highlight */}
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.45),transparent_42%)]" />
        </div>

        {/* Crisp center pill label */}
        <span className="absolute -bottom-3 inline-flex items-center gap-1 rounded-full bg-[#0B0617] border border-amber-300/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 shadow-[0_8px_24px_rgba(250,204,21,0.35)] whitespace-nowrap">
          <Zap className="w-3 h-3 text-amber-300 fill-amber-300" />
          20 Agents · Global Demo
        </span>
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
            <Sparkles className="w-3.5 h-3.5" />
            20 Connected AI Agents
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E]">
            Global sales captured by 20 synced AI agents.
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-2">
            Illustrative worldwide view — golden lightning arcs show agents capturing &amp; routing global inquiries 24/7.
          </p>
        </div>

        {/* Global Rotating World Globe + Yellow/Gold Lightning Sales Capture */}
        <GlobalSalesGlobeWheel />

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
                    ? "bg-[#0A0A0A] text-white shadow-md"
                    : "bg-white text-[#374151] border border-[#EDE9FE] hover:border-[#C4B5FD]"
                }`}
              >
                {cat === "All" ? "All (20)" : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {list.map((agent, idx) => {
            const Icon = agent.icon
            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.24, delay: Math.min(idx * 0.015, 0.14) }}
                className="cine-card-agent rounded-2xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${CATEGORY_STYLE[agent.category]} text-white shadow-sm`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full badge-shimmer border border-purple-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5B21B6]">
                    <Zap className="w-2.5 h-2.5" />
                    Live
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[#1E0A5E]">{agent.name}</h4>
                  <p className="text-xs text-[#6B7280] leading-relaxed mt-1">{agent.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-purple-50">
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9]">
                    {agent.tool}
                  </span>
                  <Link
                    href={`/billing?agent=${encodeURIComponent(agent.id)}`}
                    className="text-xs font-semibold text-[#6D28D9] hover:text-[#1E0A5E] transition"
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
