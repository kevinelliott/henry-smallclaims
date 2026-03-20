"use client";

import { useState } from "react";
import { stateData, claimTypes, type StateSmallClaimsData } from "@/lib/state-data";

type Step = "landing" | "form" | "analysis" | "checkout";

interface ClaimInfo {
  state: string;
  claimType: string;
  amount: number;
  description: string;
  opponentType: "individual" | "business";
  hasWrittenAgreement: boolean;
  incidentDate: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(amount);
}

function daysSince(dateStr: string): number {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

function getSOLYears(stateInfo: StateSmallClaimsData, claimType: string, hasWritten: boolean): number {
  if (claimType === "property_damage" || claimType === "neighbor_dispute") return stateInfo.statuteOfLimitations.propertyDamage;
  if (claimType === "breach_contract" || claimType === "unpaid_debt") return hasWritten ? stateInfo.statuteOfLimitations.writtenContract : stateInfo.statuteOfLimitations.oralContract;
  if (claimType === "security_deposit") return stateInfo.statuteOfLimitations.writtenContract;
  return stateInfo.statuteOfLimitations.propertyDamage;
}

export default function Home() {
  const [step, setStep] = useState<Step>("landing");
  const [claim, setClaim] = useState<ClaimInfo>({
    state: "", claimType: "", amount: 0, description: "",
    opponentType: "individual", hasWrittenAgreement: false, incidentDate: ""
  });
  const [analysis, setAnalysis] = useState<StateSmallClaimsData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = () => {
    const sd = stateData[claim.state];
    if (!sd) return;
    setAnalysis(sd);
    setStep("analysis");
  };

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: claim.state, claimType: claim.claimType, amount: claim.amount }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert("Checkout unavailable — please try again later.");
    } catch {
      alert("Checkout unavailable — please try again later.");
    }
    setLoading(false);
  };

  if (step === "landing") {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 pt-16 pb-12">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-full px-4 py-1.5 mb-6">
              <span className="text-amber-400 text-sm font-medium">⚖️ Trusted by 50,000+ self-represented litigants</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              File Small Claims Court<br />
              <span className="text-amber-400">Without a Lawyer</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
              Free instant analysis of your claim. State-specific filing documents, deadlines, and step-by-step instructions. 
              Save <span className="text-white font-semibold">$500–$1,500</span> in attorney fees.
            </p>
            <button
              onClick={() => setStep("form")}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-lg transition-all shadow-lg shadow-amber-500/20"
            >
              Analyze My Claim Free →
            </button>
            <p className="text-slate-500 text-sm mt-3">No signup required. Results in 30 seconds.</p>
          </div>
        </section>

        {/* Stats */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { num: "20M+", label: "Small claims cases/year" },
              { num: "$500–$1,500", label: "Typical attorney cost" },
              { num: "60%+", label: "Win rate for plaintiffs" },
              { num: "50 States + DC", label: "Complete coverage" },
            ].map((s) => (
              <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-amber-400">{s.num}</div>
                <div className="text-sm text-slate-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <h2 className="text-3xl font-bold text-center mb-10">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Describe Your Claim", desc: "Tell us what happened, the amount, and your state. We analyze your case instantly." },
              { step: "2", title: "Get Your Analysis", desc: "See your state's dollar limits, deadlines, statute of limitations, filing fees, and court procedures." },
              { step: "3", title: "Download Filing Kit", desc: "Professional claim statement, evidence checklist, service instructions, and hearing preparation guide." },
            ].map((item) => (
              <div key={item.step} className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                <div className="w-10 h-10 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center font-bold text-lg mb-4">{item.step}</div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* What's Included */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <h2 className="text-3xl font-bold text-center mb-10">What&apos;s in Your Filing Kit</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: "📝 Claim Statement", desc: "Professionally formatted statement of claim customized to your state's requirements and court rules" },
              { title: "📋 Evidence Checklist", desc: "Type-specific evidence list — exactly what documents, photos, and records strengthen your case" },
              { title: "📬 Service Instructions", desc: "Step-by-step guide to properly serve the defendant per your state's rules (certified mail, sheriff, etc.)" },
              { title: "🏛️ Court Filing Guide", desc: "Where to file, what forms to bring, filing fees, and what to expect on your hearing day" },
              { title: "⏰ Deadline Calendar", desc: "Every critical date: statute of limitations, filing deadlines, service windows, appeal periods" },
              { title: "💬 Hearing Prep Script", desc: "What to say to the judge, how to present evidence, common objections, and courtroom etiquette" },
            ].map((item) => (
              <div key={item.title} className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
                <h3 className="font-bold mb-1">{item.title}</h3>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* State Limits Preview */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <h2 className="text-3xl font-bold text-center mb-3">Small Claims Limits by State</h2>
          <p className="text-slate-400 text-center mb-8">Dollar limits range from $2,500 to $25,000 depending on your state</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 max-h-[400px] overflow-y-auto">
            {Object.values(stateData).sort((a, b) => b.dollarLimit - a.dollarLimit).map((s) => (
              <div key={s.abbrev} className="bg-slate-900 border border-slate-800 rounded p-2 text-center text-sm">
                <div className="font-bold text-amber-400">{s.abbrev}</div>
                <div className="text-slate-300">{formatCurrency(s.dollarLimit)}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-amber-500/30 rounded-xl p-8 text-center">
            <div className="text-amber-400 font-medium mb-2">Complete Filing Kit</div>
            <div className="text-5xl font-bold mb-2">$19.99</div>
            <div className="text-slate-400 mb-6">One-time payment · No subscription</div>
            <div className="flex flex-col items-center gap-2 mb-6 text-sm text-slate-300">
              <span>✅ State-specific claim statement</span>
              <span>✅ Evidence checklist & service instructions</span>
              <span>✅ Hearing preparation guide</span>
              <span>✅ Deadline calendar & court filing guide</span>
              <span>✅ Courtroom script & objection responses</span>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-6 max-w-md mx-auto">
              <span className="text-red-400 text-sm">Average attorney charges <strong>$500–$1,500</strong> for this same service</span>
            </div>
            <button onClick={() => setStep("form")} className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-8 py-3 rounded-lg transition-all">
              Start Free Analysis →
            </button>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-6 pb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Common Questions</h2>
          {[
            { q: "Do I need a lawyer for small claims court?", a: "In most cases, no. In fact, 12 states don't even allow lawyers in small claims court. The whole point is for regular people to represent themselves. Our filing kit gives you everything a lawyer would prepare." },
            { q: "What if my claim is over the dollar limit?", a: "You can either sue for the maximum allowed (waiving the excess) or file in a higher court. Sometimes it's strategic to accept the limit rather than pay for an attorney in regular court." },
            { q: "How long does the process take?", a: "From filing to hearing is typically 30-90 days depending on your state and court. We give you exact timelines for your jurisdiction." },
            { q: "What's the statute of limitations?", a: "It varies by state and claim type — from 1 year to 15 years. Our free analysis tells you exactly how much time you have left to file." },
            { q: "What if I lose?", a: "In most states, you can appeal the decision. Your filing kit includes appeal deadlines and procedures specific to your state." },
          ].map((faq) => (
            <div key={faq.q} className="border-b border-slate-800 py-4">
              <h3 className="font-bold text-lg mb-2">{faq.q}</h3>
              <p className="text-slate-400">{faq.a}</p>
            </div>
          ))}
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-800 py-8 text-center text-slate-500 text-sm px-6">
          <p className="mb-2">SmallClaim.Kit is a legal information service, not a law firm. We provide legal information and document preparation tools.</p>
          <p>This is not legal advice. Consult an attorney for complex legal matters. © 2026 SmallClaim.Kit</p>
        </footer>
      </main>
    );
  }

  if (step === "form") {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <button onClick={() => setStep("landing")} className="text-slate-400 hover:text-white mb-6 inline-block">← Back</button>
          <h1 className="text-3xl font-bold mb-2">Free Claim Analysis</h1>
          <p className="text-slate-400 mb-8">Tell us about your situation. We&apos;ll analyze your options instantly.</p>

          <div className="space-y-6">
            {/* State */}
            <div>
              <label className="block text-sm font-medium mb-2">Your State</label>
              <select
                value={claim.state}
                onChange={(e) => setClaim({ ...claim, state: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:border-amber-500 focus:outline-none"
              >
                <option value="">Select your state...</option>
                {Object.values(stateData).sort((a, b) => a.state.localeCompare(b.state)).map((s) => (
                  <option key={s.abbrev} value={s.abbrev}>{s.state}</option>
                ))}
              </select>
            </div>

            {/* Claim Type */}
            <div>
              <label className="block text-sm font-medium mb-2">Type of Claim</label>
              <select
                value={claim.claimType}
                onChange={(e) => setClaim({ ...claim, claimType: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:border-amber-500 focus:outline-none"
              >
                <option value="">What happened?</option>
                {claimTypes.map((ct) => (
                  <option key={ct.id} value={ct.id}>{ct.label}</option>
                ))}
              </select>
              {claim.claimType && (
                <div className="mt-2 text-sm text-slate-400">
                  {claimTypes.find((ct) => ct.id === claim.claimType)?.description}
                  <span className="text-slate-500"> — e.g., {claimTypes.find((ct) => ct.id === claim.claimType)?.examples.join(", ")}</span>
                </div>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium mb-2">Amount You&apos;re Claiming ($)</label>
              <input
                type="number"
                value={claim.amount || ""}
                onChange={(e) => setClaim({ ...claim, amount: parseFloat(e.target.value) || 0 })}
                placeholder="e.g., 3500"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* Incident Date */}
            <div>
              <label className="block text-sm font-medium mb-2">When Did This Happen?</label>
              <input
                type="date"
                value={claim.incidentDate}
                onChange={(e) => setClaim({ ...claim, incidentDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {/* Opponent Type */}
            <div>
              <label className="block text-sm font-medium mb-2">Who Are You Suing?</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setClaim({ ...claim, opponentType: "individual" })}
                  className={`flex-1 py-3 rounded-lg border transition-all ${claim.opponentType === "individual" ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-slate-700 bg-slate-900 text-slate-400"}`}
                >
                  👤 Individual
                </button>
                <button
                  onClick={() => setClaim({ ...claim, opponentType: "business" })}
                  className={`flex-1 py-3 rounded-lg border transition-all ${claim.opponentType === "business" ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-slate-700 bg-slate-900 text-slate-400"}`}
                >
                  🏢 Business
                </button>
              </div>
            </div>

            {/* Written Agreement */}
            <div>
              <label className="block text-sm font-medium mb-2">Do You Have a Written Agreement?</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setClaim({ ...claim, hasWrittenAgreement: true })}
                  className={`flex-1 py-3 rounded-lg border transition-all ${claim.hasWrittenAgreement ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-slate-700 bg-slate-900 text-slate-400"}`}
                >
                  ✅ Yes
                </button>
                <button
                  onClick={() => setClaim({ ...claim, hasWrittenAgreement: false })}
                  className={`flex-1 py-3 rounded-lg border transition-all ${!claim.hasWrittenAgreement ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-slate-700 bg-slate-900 text-slate-400"}`}
                >
                  ❌ No
                </button>
              </div>
            </div>

            {/* Brief Description */}
            <div>
              <label className="block text-sm font-medium mb-2">Brief Description (Optional)</label>
              <textarea
                value={claim.description}
                onChange={(e) => setClaim({ ...claim, description: e.target.value })}
                placeholder="Briefly describe what happened..."
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:border-amber-500 focus:outline-none resize-none"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!claim.state || !claim.claimType || !claim.amount || !claim.incidentDate}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold py-4 rounded-lg transition-all text-lg"
            >
              Analyze My Claim →
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (step === "analysis" && analysis) {
    const solYears = getSOLYears(analysis, claim.claimType, claim.hasWrittenAgreement);
    const daysSinceIncident = daysSince(claim.incidentDate);
    const solDaysTotal = solYears * 365;
    const solDaysRemaining = solDaysTotal - daysSinceIncident;
    const solExpired = solDaysRemaining <= 0;
    const solUrgent = solDaysRemaining > 0 && solDaysRemaining < 180;
    const overLimit = claim.amount > analysis.dollarLimit;
    const claimTypeLabel = claimTypes.find((ct) => ct.id === claim.claimType)?.label || claim.claimType;
    const lawyerSavings = 750; // conservative mid-range

    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <button onClick={() => setStep("form")} className="text-slate-400 hover:text-white mb-6 inline-block">← Edit Claim</button>

          <h1 className="text-3xl font-bold mb-2">Your Claim Analysis</h1>
          <p className="text-slate-400 mb-8">{analysis.state} · {claimTypeLabel} · {formatCurrency(claim.amount)}</p>

          {/* Statute of Limitations Alert */}
          {solExpired ? (
            <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-6 mb-6">
              <h2 className="text-red-400 font-bold text-xl mb-2">⚠️ Statute of Limitations EXPIRED</h2>
              <p className="text-slate-300">
                The statute of limitations for {claim.hasWrittenAgreement ? "written" : "oral"} {claimTypeLabel.toLowerCase()} claims in {analysis.state} is <strong>{solYears} years</strong>.
                Your incident was <strong>{Math.floor(daysSinceIncident / 365)} years and {daysSinceIncident % 365} days ago</strong>.
                Unfortunately, you may no longer be able to file this claim. Consult an attorney for exceptions.
              </p>
              <p className="text-slate-500 text-sm mt-2">Statute: {analysis.statute}</p>
            </div>
          ) : solUrgent ? (
            <div className="bg-orange-500/10 border border-orange-500/40 rounded-xl p-6 mb-6">
              <h2 className="text-orange-400 font-bold text-xl mb-2">⏰ URGENT — File Soon</h2>
              <p className="text-slate-300">
                You have <strong className="text-orange-400">{solDaysRemaining} days</strong> remaining before the statute of limitations expires.
                The SOL for this claim type in {analysis.state} is <strong>{solYears} years</strong>. Act now.
              </p>
            </div>
          ) : (
            <div className="bg-green-500/10 border border-green-500/40 rounded-xl p-6 mb-6">
              <h2 className="text-green-400 font-bold text-xl mb-2">✅ Within Statute of Limitations</h2>
              <p className="text-slate-300">
                You have <strong className="text-green-400">{solDaysRemaining} days</strong> ({(solDaysRemaining / 365).toFixed(1)} years) remaining to file.
                SOL for this claim type in {analysis.state}: <strong>{solYears} years</strong>.
              </p>
            </div>
          )}

          {/* Dollar Limit Check */}
          {overLimit ? (
            <div className="bg-yellow-500/10 border border-yellow-500/40 rounded-xl p-6 mb-6">
              <h2 className="text-yellow-400 font-bold text-xl mb-2">⚠️ Over Small Claims Limit</h2>
              <p className="text-slate-300">
                Your claim of <strong>{formatCurrency(claim.amount)}</strong> exceeds {analysis.state}&apos;s small claims limit of <strong>{formatCurrency(analysis.dollarLimit)}</strong>.
              </p>
              <div className="mt-3 space-y-2 text-sm text-slate-400">
                <p>🔹 <strong>Option 1:</strong> Sue for {formatCurrency(analysis.dollarLimit)} in small claims (waive the excess of {formatCurrency(claim.amount - analysis.dollarLimit)})</p>
                <p>🔹 <strong>Option 2:</strong> File in regular civil court (usually requires an attorney, costs $2,000–$10,000+)</p>
                <p>🔹 <strong>Option 3:</strong> Split into multiple claims if the dispute involves separate transactions</p>
              </div>
            </div>
          ) : (
            <div className="bg-green-500/10 border border-green-500/40 rounded-xl p-4 mb-6">
              <p className="text-green-400 font-medium">✅ Your claim of {formatCurrency(claim.amount)} is within {analysis.state}&apos;s limit of {formatCurrency(analysis.dollarLimit)}</p>
            </div>
          )}

          {/* State-Specific Details */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="font-bold text-amber-400 mb-3">🏛️ Court Details</h3>
              <div className="space-y-2 text-sm">
                <div><span className="text-slate-400">Court:</span> <span className="text-white">{analysis.courtName}</span></div>
                <div><span className="text-slate-400">Filing Fee:</span> <span className="text-white">{analysis.filingFee}</span></div>
                <div><span className="text-slate-400">Hearing Timeline:</span> <span className="text-white">{analysis.hearingTimeline}</span></div>
                <div><span className="text-slate-400">Lawyers Allowed:</span> <span className={analysis.lawyersAllowed ? "text-white" : "text-amber-400 font-medium"}>{analysis.lawyersAllowed ? "Yes" : "No — self-representation only"}</span></div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="font-bold text-amber-400 mb-3">📬 Service Options</h3>
              <div className="space-y-1 text-sm">
                {analysis.serviceOptions.map((opt) => (
                  <div key={opt} className="text-slate-300">• {opt}</div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-slate-700 text-sm">
                <span className="text-slate-400">Appeal Rights:</span>
                <div className="text-slate-300 mt-1">{analysis.appealRights}</div>
              </div>
            </div>
          </div>

          {/* Special Rules */}
          {analysis.specialRules.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6">
              <h3 className="font-bold text-amber-400 mb-3">⚡ {analysis.state} Special Rules</h3>
              <div className="space-y-2 text-sm">
                {analysis.specialRules.map((rule) => (
                  <div key={rule} className="text-slate-300 flex gap-2">
                    <span className="text-amber-400 shrink-0">→</span>
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-slate-700">
                <span className="text-slate-500 text-xs">Authority: {analysis.statute}</span>
              </div>
            </div>
          )}

          {/* Savings Comparison */}
          <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border border-amber-500/30 rounded-xl p-6 mb-6">
            <h3 className="font-bold text-xl mb-4">💰 Your Savings</h3>
            <div className="grid grid-cols-2 gap-4 text-center mb-4">
              <div>
                <div className="text-sm text-slate-400 mb-1">With an Attorney</div>
                <div className="text-2xl font-bold text-red-400 line-through">{formatCurrency(lawyerSavings)}</div>
                <div className="text-xs text-slate-500">Average small claims attorney fee</div>
              </div>
              <div>
                <div className="text-sm text-slate-400 mb-1">With SmallClaim.Kit</div>
                <div className="text-2xl font-bold text-green-400">$19.99</div>
                <div className="text-xs text-slate-500">One-time filing kit</div>
              </div>
            </div>
            <div className="text-center bg-slate-950/50 rounded-lg p-3">
              <span className="text-amber-400 font-bold text-lg">You save {formatCurrency(lawyerSavings - 19.99)}</span>
            </div>
          </div>

          {/* CTA */}
          {!solExpired && (
            <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-6 text-center">
              <h3 className="text-2xl font-bold mb-2">Get Your Complete Filing Kit</h3>
              <p className="text-slate-400 mb-4">
                Professional claim statement, evidence checklist, service instructions, and hearing prep guide — all customized for {analysis.state}.
              </p>
              <button
                onClick={handleCheckout}
                disabled={loading}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-lg transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
              >
                {loading ? "Processing..." : "Get Filing Kit — $19.99"}
              </button>
              <p className="text-slate-500 text-xs mt-3">One-time payment · Instant download · 30-day money-back guarantee</p>
            </div>
          )}
        </div>
      </main>
    );
  }

  return null;
}
