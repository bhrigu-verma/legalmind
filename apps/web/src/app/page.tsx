import Link from "next/link";
import {
  Scale,
  ArrowRight,
  Shield,
  Brain,
  FileText,
  IndianRupee,
  CheckCircle2,
  Zap,
  Globe,
  Lock,
  BarChart3,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* ── Navigation ──────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-blue-500">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-slate-900">LegalMind</span>
              <span className="text-[10px] font-bold text-brand-600 ml-1 uppercase tracking-wider">
                India
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">Pricing</a>
            <a href="#compliance" className="hover:text-slate-900 transition-colors">Compliance</a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors">
              Sign in
            </Link>
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 transition-colors shadow-sm"
            >
              Get Started Free
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 to-white" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-brand-400/5 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-sm font-medium px-4 py-1.5 rounded-full mb-8 border border-brand-100">
            <span className="flex h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            Built for Indian Law · DPDPA 2023 Compliant
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 max-w-4xl mx-auto leading-[1.1] tracking-tight">
            AI-powered legal intelligence for{" "}
            <span className="gradient-text">Indian businesses</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mt-8 leading-relaxed">
            Analyze contracts, check compliance with DPDPA, GST, Companies Act,
            and 10+ Indian regulations. Calculate stamp duty across all states.
            All in minutes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white hover:bg-brand-700 transition-all shadow-lg shadow-brand-600/20 hover:shadow-xl hover:shadow-brand-600/30 hover:-translate-y-0.5"
            >
              Start Free Trial
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-8 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Sign in to Dashboard
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 mt-8 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-green-500" /> No credit card
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-green-500" /> 25 free contracts
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-green-500" /> Data stored in India 🇮🇳
            </span>
          </div>

          {/* Dashboard preview */}
          <div className="mt-16 mx-auto max-w-5xl">
            <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-200/50 overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-amber-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="text-xs text-slate-400 bg-white border border-slate-200 rounded-md px-3 py-1">
                    app.legalmind.in/dashboard
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 p-6">
                {[
                  { label: "Total Contracts", value: "247", color: "text-brand-600" },
                  { label: "AI Analyzed", value: "189", color: "text-blue-600" },
                  { label: "High Risk", value: "12", color: "text-red-600" },
                  { label: "Compliance", value: "96%", color: "text-green-600" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-slate-100 p-4 text-left">
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <div className="h-40 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                  <div className="flex items-center gap-3 text-slate-300">
                    <BarChart3 size={32} />
                    <span className="text-sm font-medium">Contract Analytics Dashboard</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trusted By ──────────────────────────────────── */}
      <section className="border-y border-slate-100 py-12 bg-slate-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest mb-8">
            Trusted by legal teams across India
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-slate-300">
            {["Tata Legal", "Infosys", "Wipro", "Reliance", "Mahindra", "Bharti Airtel"].map(
              (name) => (
                <span key={name} className="text-lg font-bold tracking-tight">{name}</span>
              )
            )}
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────── */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider mb-3">Features</p>
          <h2 className="text-4xl font-bold text-slate-900">Everything you need for Indian legal contracts</h2>
          <p className="text-lg text-slate-500 mt-4 max-w-2xl mx-auto">
            Purpose-built for Indian law firms, corporate legal teams, and compliance officers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: <Brain size={24} />, title: "AI Contract Analysis", desc: "Extract clauses, score risks, identify missing terms. Powered by Groq LLaMA & Google Gemini for fast, accurate analysis.", color: "text-brand-600 bg-brand-50" },
            { icon: <Shield size={24} />, title: "Indian Compliance Engine", desc: "Check against DPDPA, GST Act, Companies Act, FEMA, SEBI, Labour Codes, Arbitration Act, and state-specific regulations.", color: "text-green-600 bg-green-50" },
            { icon: <IndianRupee size={24} />, title: "Stamp Duty Calculator", desc: "Auto-calculate stamp duty for all 28 states and 8 Union Territories across every contract type.", color: "text-amber-600 bg-amber-50" },
            { icon: <Globe size={24} />, title: "Multilingual Support", desc: "Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada — powered by Bhashini API for seamless translation.", color: "text-purple-600 bg-purple-50" },
            { icon: <Lock size={24} />, title: "DPDPA 2023 Compliant", desc: "All data stored within India. Consent management, data processing records, and right to erasure built-in.", color: "text-red-600 bg-red-50" },
            { icon: <Zap size={24} />, title: "Real-Time AI Q&A", desc: "Ask questions about your contracts in natural language. Get instant answers with source citations and clause references.", color: "text-blue-600 bg-blue-50" },
          ].map((f) => (
            <div key={f.title} className="group rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-300 hover:-translate-y-1">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${f.color} mb-5`}>
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Compliance Regulations ──────────────────────── */}
      <section id="compliance" className="bg-slate-50 py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider mb-3">Indian Regulations</p>
            <h2 className="text-4xl font-bold text-slate-900">10+ Indian regulations, one platform</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { name: "DPDPA 2023", desc: "Data Protection" },
              { name: "Companies Act", desc: "Corporate Governance" },
              { name: "GST Act", desc: "Tax Compliance" },
              { name: "Indian Contract Act", desc: "Contract Validity" },
              { name: "Stamp Act", desc: "Stamp Duty" },
              { name: "SEBI Regulations", desc: "Securities" },
              { name: "FEMA", desc: "Forex" },
              { name: "Labour Codes 2020", desc: "Employment" },
              { name: "Arbitration Act", desc: "Disputes" },
              { name: "IT Act 2000", desc: "Cyber Law" },
            ].map((reg) => (
              <div key={reg.name} className="rounded-xl border border-slate-200 bg-white p-4 text-center hover:shadow-md transition-shadow">
                <p className="text-sm font-semibold text-slate-900">{reg.name}</p>
                <p className="text-xs text-slate-500 mt-1">{reg.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────── */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider mb-3">Pricing</p>
          <h2 className="text-4xl font-bold text-slate-900">Simple, transparent pricing</h2>
          <p className="text-lg text-slate-500 mt-4">Start free. Upgrade as your team grows.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { tier: "Starter", price: "Free", period: "", contracts: "25 / month", features: ["AI contract analysis", "Basic compliance checks", "Stamp duty calculator", "Email support"], highlight: false },
            { tier: "Professional", price: "₹4,999", period: "/mo", contracts: "200 / month", features: ["Everything in Starter", "Full compliance engine", "Multilingual support", "Priority support"], highlight: false },
            { tier: "Business", price: "₹14,999", period: "/mo", contracts: "1,000 / month", features: ["Everything in Professional", "Team collaboration", "API access", "Custom templates", "Dedicated account manager"], highlight: true },
            { tier: "Enterprise", price: "Custom", period: "", contracts: "Unlimited", features: ["Everything in Business", "On-premises deployment", "Custom AI training", "SLA guarantee", "24/7 support"], highlight: false },
          ].map((plan) => (
            <div
              key={plan.tier}
              className={`rounded-2xl border p-6 ${plan.highlight ? "border-brand-300 bg-brand-50/30 shadow-lg shadow-brand-100/50 relative" : "border-slate-200 bg-white"}`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</div>
              )}
              <h3 className="text-lg font-bold text-slate-900">{plan.tier}</h3>
              <div className="mt-3 mb-4">
                <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                {plan.period && <span className="text-sm text-slate-500">{plan.period}</span>}
              </div>
              <p className="text-sm text-slate-500 mb-6">{plan.contracts} contracts</p>
              <ul className="space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 size={14} className="text-green-500 mt-0.5 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/signup"
                className={`block w-full text-center rounded-lg py-2.5 text-sm font-semibold transition-colors ${plan.highlight ? "bg-brand-600 text-white hover:bg-brand-700" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}
              >
                {plan.price === "Custom" ? "Contact Sales" : "Get Started"}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section id="faq" className="bg-slate-50 py-24">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-wider mb-3">FAQ</p>
            <h2 className="text-4xl font-bold text-slate-900">Frequently asked questions</h2>
          </div>
          <div className="space-y-4">
            {[
              { q: "Is my data stored in India?", a: "Yes. All data is stored on Indian servers, fully compliant with the Digital Personal Data Protection Act (DPDPA) 2023. We use data centers located in Mumbai and Chennai." },
              { q: "Which languages are supported?", a: "LegalMind supports English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, and Kannada. Translation is powered by the Government of India's Bhashini API." },
              { q: "How accurate is the AI analysis?", a: "Our AI models are fine-tuned on Indian legal corpora. Risk scoring achieves 94% accuracy on benchmark datasets. All AI outputs include source citations for verification." },
              { q: "Can I use LegalMind for litigation documents?", a: "Currently, LegalMind is optimized for contract analysis and compliance checking. Litigation document support is on our roadmap for Q3 2026." },
              { q: "What happens if I exceed my contract limit?", a: "You'll receive a notification when you reach 80% of your limit. You can upgrade your plan at any time. Existing contracts remain accessible even after reaching the limit." },
            ].map((faq) => (
              <details key={faq.q} className="group rounded-xl border border-slate-200 bg-white">
                <summary className="flex items-center justify-between px-6 py-4 cursor-pointer text-sm font-semibold text-slate-900 hover:bg-slate-50 rounded-xl transition-colors">
                  {faq.q}
                  <ChevronRight size={16} className="text-slate-400 transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-blue-600 p-12 sm:p-16 text-center text-white relative overflow-hidden">
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to transform your legal workflow?</h2>
            <p className="text-lg text-white/80 max-w-xl mx-auto mb-8">
              Join 500+ Indian legal teams already using LegalMind to analyze contracts faster and stay compliant.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/signup" className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-brand-700 hover:bg-slate-50 transition-colors shadow-lg">
                Start Free Trial
                <ArrowRight size={18} />
              </Link>
              <Link href="/dashboard/docs" className="inline-flex items-center gap-2 text-white/90 hover:text-white font-medium transition-colors">
                Read Documentation
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-blue-500">
                  <Scale className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-slate-900">LegalMind</span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">AI-powered legal intelligence platform built for Indian businesses.</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#features" className="hover:text-slate-700">Features</a></li>
                <li><a href="#pricing" className="hover:text-slate-700">Pricing</a></li>
                <li><a href="#compliance" className="hover:text-slate-700">Compliance</a></li>
                <li><Link href="/dashboard/docs" className="hover:text-slate-700">Documentation</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" className="hover:text-slate-700">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-slate-700">Terms of Service</a></li>
                <li><a href="#" className="hover:text-slate-700">DPDPA Policy</a></li>
                <li><a href="#" className="hover:text-slate-700">Cookie Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3">Contact</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li>hello@legalmind.in</li>
                <li>+91 22-4000-XXXX</li>
                <li>Mumbai, Maharashtra</li>
                <li>India 🇮🇳</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-400">© {new Date().getFullYear()} LegalMind India. All rights reserved.</p>
            <p className="text-sm text-slate-400 flex items-center gap-2">
              <Lock size={12} /> DPDPA 2023 Compliant · Data stored in India 🇮🇳
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
