"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { stateData, claimTypes } from "@/lib/state-data";

function SuccessContent() {
  const params = useSearchParams();
  const state = params.get("state") || "";
  const claimType = params.get("type") || "";
  const stateInfo = stateData[state];
  const claimLabel = claimTypes.find((ct) => ct.id === claimType)?.label || claimType;

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-2xl mx-auto px-6 py-16 text-center">
        <div className="text-6xl mb-6">✅</div>
        <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
        <p className="text-slate-400 mb-8">Your filing kit is ready for download.</p>

        {stateInfo && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-left mb-8">
            <h2 className="font-bold text-amber-400 text-lg mb-4">📦 Your {stateInfo.state} Filing Kit</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <span className="text-amber-400">📝</span>
                <div>
                  <div className="font-medium">Claim Statement Template</div>
                  <div className="text-slate-400">Customized for {stateInfo.courtName} — {claimLabel}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-amber-400">📋</span>
                <div>
                  <div className="font-medium">Evidence Checklist</div>
                  <div className="text-slate-400">What to gather for your {claimLabel.toLowerCase()} claim</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-amber-400">📬</span>
                <div>
                  <div className="font-medium">Service Instructions</div>
                  <div className="text-slate-400">How to serve the defendant: {stateInfo.serviceOptions.join(", ")}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-amber-400">🏛️</span>
                <div>
                  <div className="font-medium">Court Filing Guide</div>
                  <div className="text-slate-400">Step-by-step for {stateInfo.courtName}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-amber-400">💬</span>
                <div>
                  <div className="font-medium">Hearing Preparation Guide</div>
                  <div className="text-slate-400">What to say, what to bring, courtroom etiquette</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => {
            // Generate and download a text filing kit
            if (!stateInfo) return;
            const content = generateFilingKit(stateInfo, claimLabel);
            const blob = new Blob([content], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `SmallClaim-Kit-${state}-${claimType}.txt`;
            a.click();
          }}
          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-8 py-4 rounded-lg transition-all text-lg"
        >
          Download Filing Kit →
        </button>
        <p className="text-slate-500 text-sm mt-3">Check your email for a copy as well</p>

        <div className="mt-12 pt-8 border-t border-slate-800">
          <a href="/" className="text-amber-400 hover:text-amber-300">← Back to SmallClaim.Kit</a>
        </div>
      </div>
    </main>
  );
}

function generateFilingKit(stateInfo: typeof stateData[string], claimLabel: string): string {
  return `
═══════════════════════════════════════════════════
  SMALLCLAIM.KIT — FILING KIT
  ${stateInfo.state} Small Claims Court
  Claim Type: ${claimLabel}
═══════════════════════════════════════════════════

PART 1: CLAIM STATEMENT TEMPLATE
─────────────────────────────────

IN THE ${stateInfo.courtName.toUpperCase()}
${stateInfo.state.toUpperCase()}

PLAINTIFF: [Your Full Legal Name]
vs.
DEFENDANT: [Defendant's Full Legal Name / Business Name]

STATEMENT OF CLAIM

I, [Your Name], respectfully submit this claim against [Defendant Name] 
for the amount of $[Amount] for the following reasons:

1. PARTIES
   - Plaintiff: [Your full name, address, phone, email]
   - Defendant: [Defendant's full name/business name, address]

2. FACTS
   On [Date of Incident], the Defendant [describe what happened in detail].
   
   [If contract]: A [written/verbal] agreement existed between the parties 
   dated [date], in which [describe the agreement terms].
   
   [If damage]: The Defendant's actions caused damage to [describe property/item] 
   valued at $[amount], as supported by [receipts/estimates/photos].

3. LEGAL BASIS
   This claim is brought pursuant to ${stateInfo.statute} and the laws 
   of the State of ${stateInfo.state}.
   
   The Defendant's actions constitute [breach of contract / negligence / 
   failure to return security deposit / other] under ${stateInfo.state} law.

4. DAMAGES
   Total damages claimed: $[Amount]
   - [Itemize each component]
   - [Include receipts, estimates, or valuations]

5. RELIEF REQUESTED
   Plaintiff requests judgment in the amount of $[Amount], plus filing 
   costs of ${stateInfo.filingFee}, for a total of $[Total].

Date: _______________
Signature: _______________


PART 2: EVIDENCE CHECKLIST
──────────────────────────

Essential documents to gather:

□ Copy of any written agreement/contract
□ All correspondence (emails, texts, letters) with defendant
□ Receipts, invoices, or proof of payment
□ Photographs of damage (with dates)
□ Repair estimates or replacement costs (minimum 2-3 quotes)
□ Witness statements (written, with contact info)
□ Timeline of events (chronological)
□ Demand letter sent to defendant (and proof of delivery)
□ Any response from defendant
□ Your ID and proof of residency in the jurisdiction

For ${claimLabel} specifically:
□ Proof of the original agreement/transaction
□ Documentation of the breach/damage/failure
□ Calculation of losses with supporting evidence
□ Any applicable warranties or guarantees


PART 3: SERVICE INSTRUCTIONS
─────────────────────────────

${stateInfo.state} allows the following service methods:
${stateInfo.serviceOptions.map((opt, i) => `  ${i + 1}. ${opt}`).join("\n")}

STEPS TO SERVE THE DEFENDANT:

1. File your claim at the ${stateInfo.courtName}
   - Filing fee: ${stateInfo.filingFee}
   - Bring 2-3 copies of everything

2. After filing, you must serve the defendant:
   ${stateInfo.serviceOptions.includes("Certified mail by court") 
     ? "→ The COURT will handle service via certified mail (you don't need to arrange this)"
     : `→ Arrange service through one of the methods above
   → Keep the proof of service document — you MUST file it with the court`}

3. Service must be completed BEFORE the hearing date
   - Allow at least 30 days for service
   - If service fails, contact the court for alternative methods


PART 4: COURT FILING GUIDE
───────────────────────────

COURT: ${stateInfo.courtName}
DOLLAR LIMIT: $${stateInfo.dollarLimit.toLocaleString()}
LAWYERS ALLOWED: ${stateInfo.lawyersAllowed ? "Yes" : "NO — Self-representation only"}
TYPICAL TIMELINE: ${stateInfo.hearingTimeline}
FILING WEBSITE: ${stateInfo.filingUrl}

STEP-BY-STEP FILING:

1. BEFORE YOU FILE
   □ Send a written demand letter (certified mail) and wait 14-30 days
   □ Verify the defendant's correct legal name and address
   □ Confirm your claim is within the $${stateInfo.dollarLimit.toLocaleString()} limit
   □ Verify you're within the statute of limitations

2. FILING
   □ Go to ${stateInfo.courtName} (or file online if available)
   □ Complete the Statement of Claim form
   □ Pay filing fee: ${stateInfo.filingFee}
   □ Get your case number and hearing date
   □ Keep copies of everything

3. AFTER FILING
   □ Serve the defendant (see Part 3)
   □ File proof of service with the court
   □ Prepare your evidence (see Part 2)
   □ Practice your presentation (see Part 5)

4. APPEAL INFORMATION
   ${stateInfo.appealRights}


PART 5: HEARING PREPARATION GUIDE
──────────────────────────────────

WHAT TO BRING:
- 3 copies of ALL evidence (for you, the judge, and the defendant)
- Original documents + copies
- A written summary/outline of your case (for reference)
- Calculator
- Pen and notepad

WHAT TO WEAR:
- Business casual minimum
- Dress as if you're going to a job interview
- No hats, no sunglasses, no casual wear

COURTROOM ETIQUETTE:
- Address the judge as "Your Honor"
- Stand when speaking
- Don't interrupt anyone
- Don't argue with the defendant directly — speak to the judge
- Stay calm and factual — emotion hurts your case

YOUR PRESENTATION (aim for 5-10 minutes):

"Your Honor, my name is [Name]. I'm here because [brief 1-sentence summary].

On [date], [explain what happened chronologically, sticking to facts].

I have [evidence type] showing [what it proves]. [Show evidence to judge]

Under ${stateInfo.state} law (${stateInfo.statute}), [explain why you're entitled to damages].

The total damages are $[amount], broken down as follows:
[List each item and amount]

I'm asking the court to award me $[total amount] plus filing costs of ${stateInfo.filingFee}. 
Thank you, Your Honor."

IF THE DEFENDANT MAKES CLAIMS:
- Stay calm and wait your turn to respond
- "Your Honor, I'd like to respond to that point..."
- Refer to your evidence: "Exhibit [X] shows that..."
- Don't get emotional or personal

COMMON DEFENSES AND YOUR RESPONSES:
- "I never agreed to that" → Show written agreement or correspondence
- "The work was satisfactory" → Show photos, expert estimates
- "It's been too long" → Show incident date is within statute of limitations
- "I already paid" → Ask for proof of payment


${stateInfo.specialRules.length > 0 ? `
IMPORTANT ${stateInfo.state.toUpperCase()} RULES:
${stateInfo.specialRules.map(rule => `⚠️  ${rule}`).join("\n")}
` : ""}

═══════════════════════════════════════════════════
  DISCLAIMER
═══════════════════════════════════════════════════

This filing kit is provided as legal information, not legal advice.
SmallClaim.Kit is not a law firm and does not provide attorney services.
For complex legal matters, consult a licensed attorney in your state.

© 2026 SmallClaim.Kit — All rights reserved.
`.trim();
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-slate-400">Loading...</div>
      </main>
    }>
      <SuccessContent />
    </Suspense>
  );
}
