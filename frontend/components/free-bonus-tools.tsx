"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { ApiError, dashboardApi } from "@/lib/api"

type PlanId = "micro" | "small" | "growth_sb" | "standard" | "premium" | "enterprise" | "autonomous"

const PLAN_LABELS: Record<PlanId, { label: string; promoUsd: number }> = {
  micro: { label: "Mini Starter (1 Agent)", promoUsd: 79.2 },
  small: { label: "Small Biz (2 Agents)", promoUsd: 239.2 },
  growth_sb: { label: "Growth Lite (3 Agents)", promoUsd: 479.2 },
  standard: { label: "Standard (4 Agents)", promoUsd: 1599.2 },
  premium: { label: "Premium (7 Agents)", promoUsd: 2399.2 },
  enterprise: { label: "Enterprise (13 Agents)", promoUsd: 3199.2 },
  autonomous: { label: "Autonomous (20 Agents)", promoUsd: 4799.2 },
}

function defaultDueDateIso(daysAhead = 7): string {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  return d.toISOString().slice(0, 10)
}

export function FreeBonusTools() {
  // Proposal PDF state
  const [clientName, setClientName] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [planId, setPlanId] = useState<PlanId>("small")
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [pdfBusy, setPdfBusy] = useState(false)
  const [bonusMsg, setBonusMsg] = useState<string | null>(null)
  const [bonusErr, setBonusErr] = useState<string | null>(null)

  // WhatsApp link state
  const [waPhone, setWaPhone] = useState("")
  const [waClient, setWaClient] = useState("")
  const [waUrl, setWaUrl] = useState<string | null>(null)
  const [waDesktopUrl, setWaDesktopUrl] = useState<string | null>(null)
  const [waMsg, setWaMsg] = useState<string | null>(null)
  const [waBusy, setWaBusy] = useState(false)

  // Morning brief state
  const [briefText, setBriefText] = useState<string>("")
  const [briefBusy, setBriefBusy] = useState(false)

  // Auto-Message & Payment Due Date Reminder state
  const [remName, setRemName] = useState("")
  const [remEmail, setRemEmail] = useState("")
  const [remPhone, setRemPhone] = useState("")
  const [remPlan, setRemPlan] = useState<PlanId>("small")
  const [remAmount, setRemAmount] = useState<string>("239")
  const [remDueDate, setRemDueDate] = useState<string>(() => defaultDueDateIso(7))
  const [remType, setRemType] = useState<"payment_due" | "welcome" | "followup" | "receipt">("payment_due")
  const [remNote, setRemNote] = useState("")
  const [remBusy, setRemBusy] = useState(false)
  const [remPreview, setRemPreview] = useState<{
    subject: string
    body: string
    mailto_url: string
    wa_url: string
    payment_due_label: string
  } | null>(null)

  useEffect(() => {
    dashboardApi
      .morningBriefPreview()
      .then((res) => setBriefText(res.summary_text))
      .catch(() => undefined)
  }, [])

  const pdfPlanId: "standard" | "premium" | "enterprise" | "autonomous" =
    planId === "micro" || planId === "small" || planId === "growth_sb" ? "standard" : planId

  async function handleDownloadPdf(event: FormEvent) {
    event.preventDefault()
    setBonusMsg(null)
    setBonusErr(null)
    setPdfBusy(true)
    try {
      const blob = await dashboardApi.downloadProposalPdf({
        client_name: clientName.trim(),
        company_name: companyName.trim(),
        client_email: clientEmail.trim() || undefined,
        website_url: websiteUrl.trim() || undefined,
        plan_id: pdfPlanId,
        billing_cycle: cycle,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `growthai-proposal-${companyName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "client"}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      setBonusMsg("Proposal PDF downloaded!")
    } catch (err) {
      setBonusErr(err instanceof ApiError ? err.message : "Could not generate PDF")
    } finally {
      setPdfBusy(false)
    }
  }

  async function handleEmailProposal() {
    if (!clientEmail.trim() || !clientName.trim() || !companyName.trim()) {
      setBonusErr("Enter client name, company, and email to send via Gmail.")
      return
    }
    setBonusMsg(null)
    setBonusErr(null)
    setPdfBusy(true)
    try {
      await dashboardApi.sendProposalEmail({
        client_name: clientName.trim(),
        company_name: companyName.trim(),
        client_email: clientEmail.trim(),
        website_url: websiteUrl.trim() || undefined,
        plan_id: pdfPlanId,
        billing_cycle: cycle,
      })
      setBonusMsg(`Proposal sent from your Gmail to ${clientEmail.trim()}!`)
    } catch (err) {
      setBonusErr(
        err instanceof ApiError
          ? err.message
          : "Connect your Gmail in Settings first to email proposals."
      )
    } finally {
      setPdfBusy(false)
    }
  }

  async function handleGenerateWa(event: FormEvent) {
    event.preventDefault()
    setBonusMsg(null)
    setBonusErr(null)
    setWaBusy(true)
    try {
      const res = await dashboardApi.whatsappLink({
        phone: waPhone.trim(),
        client_name: waClient.trim(),
        plan_id: pdfPlanId,
        billing_cycle: cycle,
      })
      setWaUrl(res.wa_url)
      setWaDesktopUrl(res.wa_desktop_url || null)
      setWaMsg(res.message)
      setBonusMsg("WhatsApp + USD Payment Link ready! (No WhatsApp API needed)")
    } catch (err) {
      setBonusErr(err instanceof ApiError ? err.message : "Could not generate WhatsApp link")
    } finally {
      setWaBusy(false)
    }
  }

  async function handleSendBrief() {
    setBonusMsg(null)
    setBonusErr(null)
    setBriefBusy(true)
    try {
      const res = await dashboardApi.sendMorningBrief()
      setBriefText(res.summary_text)
      setBonusMsg(`Morning Brief emailed to ${res.sent_to} via your Gmail!`)
    } catch (err) {
      setBonusErr(
        err instanceof ApiError
          ? err.message
          : "Connect your Gmail in Settings first to send your Morning Brief."
      )
    } finally {
      setBriefBusy(false)
    }
  }

  async function handlePaymentReminder(sendGmail: boolean) {
    if (!remName.trim() || !remEmail.trim()) {
      setBonusErr("Enter client name and email for the auto-message / payment reminder.")
      return
    }
    setBonusMsg(null)
    setBonusErr(null)
    setRemBusy(true)
    try {
      const res = await dashboardApi.sendPaymentReminder({
        client_name: remName.trim(),
        client_email: remEmail.trim(),
        plan_name: PLAN_LABELS[remPlan].label,
        amount_usd: Math.max(0, Number(remAmount) || 0),
        payment_due_date: remDueDate || undefined,
        whatsapp_phone: remPhone.trim() || undefined,
        message_type: remType,
        custom_note: remNote.trim() || undefined,
        send_gmail: sendGmail,
      })
      setRemPreview({
        subject: res.subject,
        body: res.body,
        mailto_url: res.mailto_url,
        wa_url: res.wa_url,
        payment_due_label: res.payment_due_label,
      })
      setBonusMsg(
        sendGmail
          ? `Sent via your Gmail to ${res.to} (Due: ${res.payment_due_label})!`
          : `Ready! Preview, Gmail Draft & WhatsApp Reminder created (Due: ${res.payment_due_label}).`
      )
    } catch (err) {
      if (sendGmail && err instanceof ApiError && err.message.includes("GMAIL_NOT_CONNECTED")) {
        setBonusErr("Connect your Gmail in Settings first — or click 'Preview + WhatsApp / Mail' to send right now!")
        void handlePaymentReminder(false)
      } else {
        setBonusErr(err instanceof ApiError ? err.message : "Could not build payment reminder")
      }
    } finally {
      setRemBusy(false)
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl bg-white border border-purple-200 p-6 space-y-5 shadow-md">
      <span className="agent-signal-rail" aria-hidden="true" />
      {(pdfBusy || waBusy || briefBusy || remBusy) && (
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-purple-100" role="status" aria-live="polite">
          <div className="loading-bar-fast absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#FF2A55] to-[#FACC15]" />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-[#6D28D9]">
            Included Free • $0 Extra API Cost
          </span>
          <h2 className="text-xl font-bold text-[#1E0A5E] mt-0.5">Free Bonus Growth Tools (4)</h2>
        </div>
        <Link
          href="/settings#email-auto"
          className="px-4 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-[#5B21B6] text-xs font-bold hover:bg-purple-100 transition"
        >
          Auto-Message Settings →
        </Link>
      </div>

      {bonusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {bonusMsg}
        </div>
      )}
      {bonusErr && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
          {bonusErr}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Auto-Message & Payment Due-Date Reminder */}
        <div className="rounded-2xl bg-rose-50/75 border border-rose-200 p-4 space-y-2.5 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-rose-900">1. Auto-Message &amp; Payment Date Reminder</h3>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white">New</span>
          </div>
          <p className="text-[11px] text-rose-800/80">
            Send Gmail auto-messages &amp; exact payment due-date reminders (plus 1-click WhatsApp link).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              placeholder="Client name"
              value={remName}
              onChange={(e) => setRemName(e.target.value)}
              className="rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
            <input
              type="email"
              placeholder="Client email"
              value={remEmail}
              onChange={(e) => setRemEmail(e.target.value)}
              className="rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
            <select
              value={remPlan}
              onChange={(e) => {
                const next = e.target.value as PlanId
                setRemPlan(next)
                setRemAmount(String(PLAN_LABELS[next].promoUsd))
              }}
              className="rounded-xl bg-white border border-rose-200 px-2.5 py-2 text-xs font-medium text-[#1E0A5E]"
            >
              {(Object.keys(PLAN_LABELS) as PlanId[]).map((k) => (
                <option key={k} value={k}>
                  {PLAN_LABELS[k].label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              step="1"
              placeholder="Amount USD"
              value={remAmount}
              onChange={(e) => setRemAmount(e.target.value)}
              className="rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
            <div>
              <label className="block text-[10px] font-bold text-rose-900 mb-0.5">Payment Due Date</label>
              <input
                type="date"
                value={remDueDate}
                onChange={(e) => setRemDueDate(e.target.value)}
                className="w-full rounded-xl bg-white border border-rose-200 px-3 py-1.5 text-xs text-[#1E0A5E]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-rose-900 mb-0.5">Message Type</label>
              <select
                value={remType}
                onChange={(e) => setRemType(e.target.value as "payment_due" | "welcome" | "followup" | "receipt")}
                className="w-full rounded-xl bg-white border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-[#1E0A5E]"
              >
                <option value="payment_due">Payment Due Reminder</option>
                <option value="welcome">Welcome Auto-Message</option>
                <option value="followup">Follow-Up</option>
                <option value="receipt">Payment Receipt</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              placeholder="Client WhatsApp (optional, +91...)"
              value={remPhone}
              onChange={(e) => setRemPhone(e.target.value)}
              className="rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
            <input
              placeholder="Extra note / UPI / PayPal link"
              value={remNote}
              onChange={(e) => setRemNote(e.target.value)}
              className="rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              disabled={remBusy}
              onClick={() => handlePaymentReminder(true)}
              className="py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white text-xs font-bold hover:brightness-105 disabled:opacity-50"
            >
              {remBusy ? "Sending..." : "Send via Gmail"}
            </button>
            <button
              type="button"
              disabled={remBusy}
              onClick={() => handlePaymentReminder(false)}
              className="py-2 rounded-xl bg-white border border-rose-200 text-rose-800 text-xs font-bold hover:bg-rose-100/60 disabled:opacity-50"
            >
              Preview + WhatsApp / Mail
            </button>
          </div>
          {remPreview && (
            <div className="space-y-2 pt-1">
              <div className="rounded-xl bg-white border border-rose-200 p-2.5 text-[11px] text-[#1E0A5E] whitespace-pre-wrap max-h-32 overflow-y-auto">
                <strong className="block mb-1">{remPreview.subject}</strong>
                {remPreview.body}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={remPreview.mailto_url}
                  className="py-1.5 rounded-xl bg-[#6D28D9] text-white text-[11px] font-bold text-center hover:bg-[#5B21B6]"
                >
                  Open Gmail Draft →
                </a>
                <a
                  href={remPreview.wa_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold text-center hover:bg-emerald-500"
                >
                  WhatsApp Reminder
                </a>
              </div>
            </div>
          )}
        </div>

        {/* 2. Auto Proposal PDF Builder */}
        <form onSubmit={handleDownloadPdf} className="rounded-2xl bg-[#F8F6FF] border border-purple-200 p-4 space-y-2.5 flex flex-col">
          <h3 className="text-sm font-bold text-[#4C1D95]">2. Auto Proposal PDF</h3>
          <p className="text-[11px] text-[#6B7280]">Instant USD PDF + Gmail send.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              required
              placeholder="Client name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="rounded-xl bg-white border border-purple-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
            <input
              required
              placeholder="Company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="rounded-xl bg-white border border-purple-200 px-3 py-2 text-xs text-[#1E0A5E]"
            />
          </div>
          <input
            type="email"
            placeholder="Client email (for Gmail send)"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            className="w-full rounded-xl bg-white border border-purple-200 px-3 py-2 text-xs text-[#1E0A5E]"
          />
          <input
            placeholder="Website URL (optional)"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="w-full rounded-xl bg-white border border-purple-200 px-3 py-2 text-xs text-[#1E0A5E]"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={planId}
              onChange={(e) => setPlanId(e.target.value as PlanId)}
              className="rounded-xl bg-white border border-purple-200 px-2.5 py-2 text-xs font-medium text-[#1E0A5E]"
            >
              {(Object.keys(PLAN_LABELS) as PlanId[]).map((k) => (
                <option key={k} value={k}>
                  {PLAN_LABELS[k].label}
                </option>
              ))}
            </select>
            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value as "monthly" | "annual")}
              className="rounded-xl bg-white border border-purple-200 px-2.5 py-2 text-xs font-medium text-[#1E0A5E]"
            >
              <option value="monthly">Monthly (20% off)</option>
              <option value="annual">Annual USD</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1 mt-auto">
            <button
              type="submit"
              disabled={pdfBusy}
              className="py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-bold hover:bg-[#5B21B6] disabled:opacity-50"
            >
              {pdfBusy ? "..." : "Download PDF"}
            </button>
            <button
              type="button"
              disabled={pdfBusy}
              onClick={handleEmailProposal}
              className="py-2 rounded-xl bg-white border border-purple-200 text-[#4C1D95] text-xs font-bold hover:bg-purple-50 disabled:opacity-50"
            >
              Email via Gmail
            </button>
          </div>
        </form>

        {/* 3. WhatsApp Follow-Up + USD Payment Link */}
        <form onSubmit={handleGenerateWa} className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-2.5 flex flex-col">
          <h3 className="text-sm font-bold text-emerald-900">3. WhatsApp + USD Link</h3>
          <p className="text-[11px] text-emerald-800/80">1-click wa.me — no paid API needed.</p>
          <input
            required
            placeholder="Client name"
            value={waClient}
            onChange={(e) => setWaClient(e.target.value)}
            className="w-full rounded-xl bg-white border border-emerald-200 px-3 py-2 text-xs text-[#1E0A5E]"
          />
          <input
            required
            placeholder="WhatsApp with country code (+1...)"
            value={waPhone}
            onChange={(e) => setWaPhone(e.target.value)}
            className="w-full rounded-xl bg-white border border-emerald-200 px-3 py-2 text-xs text-[#1E0A5E]"
          />
          <button
            type="submit"
            disabled={waBusy}
            className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 disabled:opacity-50"
          >
            {waBusy ? "Building..." : "Generate WhatsApp Link"}
          </button>
          {waUrl && (
            <div className="space-y-2 pt-1 mt-auto">
              <div className="rounded-xl bg-white border border-emerald-200 p-2.5 text-[11px] text-[#1E0A5E] whitespace-pre-wrap max-h-28 overflow-y-auto">
                {waMsg}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={waDesktopUrl || waUrl}
                  className="py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold text-center hover:bg-emerald-500"
                >
                  Open App →
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 rounded-xl bg-white border border-emerald-200 text-emerald-800 text-xs font-bold text-center hover:bg-emerald-50"
                >
                  WhatsApp Web
                </a>
              </div>
            </div>
          )}
        </form>

        {/* 4. Daily Owner Morning Brief */}
        <div className="rounded-2xl bg-amber-50/75 border border-amber-200 p-4 space-y-2.5 flex flex-col">
          <h3 className="text-sm font-bold text-amber-900">4. Daily Morning Brief</h3>
          <p className="text-[11px] text-amber-800/80">Live summary emailed via your Gmail.</p>
          <pre className="flex-1 rounded-xl bg-white border border-amber-200 p-3 text-[11px] text-[#1E0A5E] whitespace-pre-wrap overflow-x-auto min-h-[120px] leading-relaxed">
            {briefText || "Loading today's live workspace snapshot..."}
          </pre>
          <button
            type="button"
            disabled={briefBusy}
            onClick={handleSendBrief}
            className="w-full py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 disabled:opacity-50"
          >
            {briefBusy ? "Sending..." : "Email Brief to My Gmail"}
          </button>
        </div>
      </div>
    </section>
  )
}
