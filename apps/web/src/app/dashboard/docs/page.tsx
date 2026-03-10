"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Search,
  FileText,
  Shield,
  Brain,
  IndianRupee,
  Users,
  Settings,
  Keyboard,
  ExternalLink,
  ChevronRight,
  Zap,
  Globe,
  Lock,
  ArrowRight,
  Code,
  HelpCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface DocSection {
  title: string;
  icon: React.ElementType;
  articles: { title: string; desc: string; tag?: string }[];
}

const sections: DocSection[] = [
  {
    title: "Getting Started",
    icon: Zap,
    articles: [
      { title: "Quick Start Guide", desc: "Set up your account and analyze your first contract in under 5 minutes.", tag: "Beginner" },
      { title: "Dashboard Overview", desc: "Navigate the dashboard, understand stats, and manage your workspace." },
      { title: "Uploading Contracts", desc: "Supported formats (PDF, DOCX, TXT), size limits, and batch upload." },
      { title: "Understanding AI Analysis", desc: "How risk scoring, clause extraction, and AI Q&A work under the hood." },
    ],
  },
  {
    title: "Contract Analysis",
    icon: Brain,
    articles: [
      { title: "Risk Scoring Methodology", desc: "How LegalMind calculates risk scores using NLP and rule-based engines." },
      { title: "Clause Extraction", desc: "Automatic identification of indemnity, liability, termination, and other key clauses." },
      { title: "AI Q&A Assistant", desc: "Ask natural language questions about contracts. Supports English and Hindi." },
      { title: "Contract Comparison", desc: "Compare two versions or templates side-by-side with redline tracking." },
    ],
  },
  {
    title: "Indian Compliance",
    icon: Shield,
    articles: [
      { title: "DPDPA 2023 Compliance", desc: "Digital Personal Data Protection Act checks — consent clauses, data processing terms.", tag: "Important" },
      { title: "Companies Act 2013", desc: "Related party transactions, board resolutions, director liability checks." },
      { title: "GST Compliance", desc: "Tax clause validation, GST number verification, invoice term checks." },
      { title: "SEBI & FEMA Regulations", desc: "Securities compliance and foreign exchange management act checks." },
      { title: "Labour Codes 2020", desc: "Employment contract compliance with new labor codes." },
    ],
  },
  {
    title: "Stamp Duty",
    icon: IndianRupee,
    articles: [
      { title: "Calculator Guide", desc: "How to use the stamp duty calculator for all 28 states and 8 UTs." },
      { title: "State-wise Rules", desc: "Detailed stamp duty rates by state, contract type, and transaction value." },
      { title: "e-Stamping Integration", desc: "Future integration with SHCIL e-stamping portal (coming soon)." },
    ],
  },
  {
    title: "Multilingual Support",
    icon: Globe,
    articles: [
      { title: "Supported Languages", desc: "English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada." },
      { title: "Bhashini API Integration", desc: "Government of India's translation API for accurate legal translations." },
      { title: "Language Preferences", desc: "Set your preferred language for AI responses and the interface." },
    ],
  },
  {
    title: "Templates",
    icon: FileText,
    articles: [
      { title: "Using Templates", desc: "Browse pre-built Indian legal templates for NDAs, service agreements, leases." },
      { title: "Creating Custom Templates", desc: "Build your own templates with compliance rules and clause requirements." },
      { title: "Template Variables", desc: "Use placeholders for parties, dates, values that auto-fill during creation." },
    ],
  },
  {
    title: "Team & Organization",
    icon: Users,
    articles: [
      { title: "Inviting Members", desc: "Add team members by email, assign roles (Admin, Member, Viewer)." },
      { title: "Role-Based Access", desc: "Understand permissions for each role — who can view, edit, delete contracts." },
      { title: "Organization Settings", desc: "Company profile, data residency confirmation, DPDPA consent management." },
    ],
  },
  {
    title: "API Reference",
    icon: Code,
    articles: [
      { title: "Authentication", desc: "JWT-based authentication, token refresh, OAuth 2.0 with Google." },
      { title: "Contracts API", desc: "REST endpoints for creating, listing, updating, and deleting contracts." },
      { title: "Analysis API", desc: "Trigger AI analysis, get risk reports, ask questions via API." },
      { title: "Compliance API", desc: "Run compliance checks, calculate stamp duty programmatically." },
      { title: "Rate Limits", desc: "API rate limits by plan tier — Starter, Professional, Business, Enterprise." },
    ],
  },
  {
    title: "Data & Security",
    icon: Lock,
    articles: [
      { title: "Data Residency", desc: "All data stored in India (Mumbai, Chennai) — never leaves the country.", tag: "DPDPA" },
      { title: "Encryption", desc: "AES-256 at rest, TLS 1.3 in transit. SOC 2 Type II compliant." },
      { title: "Right to Erasure", desc: "Request complete data deletion as per DPDPA Section 12." },
      { title: "Consent Management", desc: "Track and manage user consent records for DPDPA compliance." },
    ],
  },
];

const shortcuts = [
  { keys: ["⌘", "K"], desc: "Open search" },
  { keys: ["⌘", "N"], desc: "New contract" },
  { keys: ["⌘", "⇧", "A"], desc: "AI analysis" },
  { keys: ["⌘", "/"], desc: "Toggle sidebar" },
  { keys: ["⌘", "⇧", "C"], desc: "Compliance check" },
  { keys: ["Esc"], desc: "Close modal" },
];

export default function DocsPage() {
  const [search, setSearch] = useState("");

  const filtered = search
    ? sections
        .map((s) => ({
          ...s,
          articles: s.articles.filter(
            (a) =>
              a.title.toLowerCase().includes(search.toLowerCase()) ||
              a.desc.toLowerCase().includes(search.toLowerCase())
          ),
        }))
        .filter((s) => s.articles.length > 0)
    : sections;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <BookOpen size={20} className="text-brand-600" />
            <h1 className="text-2xl font-bold text-slate-900">Documentation</h1>
          </div>
          <p className="text-slate-500">
            Everything you need to know about LegalMind India.
          </p>
        </div>
        <Link href="/dashboard/docs/support">
          <button className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors">
            <HelpCircle size={16} />
            Help & Support
            <ChevronRight size={14} />
          </button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <Input
          placeholder="Search documentation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-12 text-base"
        />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: "Quick Start", desc: "Get started in 5 minutes", icon: Zap, color: "text-brand-600 bg-brand-50", href: "#getting-started" },
          { title: "API Reference", desc: "Integrate LegalMind into your app", icon: Code, color: "text-blue-600 bg-blue-50", href: "#api-reference" },
          { title: "DPDPA Guide", desc: "Data protection compliance", icon: Shield, color: "text-green-600 bg-green-50", href: "#indian-compliance" },
        ].map((link) => (
          <a
            key={link.title}
            href={link.href}
            className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-slate-300 transition-all"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${link.color}`}>
              <link.icon size={20} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">{link.title}</p>
              <p className="text-xs text-slate-500">{link.desc}</p>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
          </a>
        ))}
      </div>

      {/* Documentation Sections */}
      <div className="space-y-8">
        {filtered.map((section) => (
          <div key={section.title} id={section.title.toLowerCase().replace(/\s+/g, "-")}>
            <div className="flex items-center gap-2 mb-4">
              <section.icon size={18} className="text-brand-600" />
              <h2 className="text-lg font-bold text-slate-900">{section.title}</h2>
              <Badge variant="secondary" className="text-xs">
                {section.articles.length} articles
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {section.articles.map((article) => (
                <div
                  key={article.title}
                  className="group flex items-start gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50 hover:border-slate-300 cursor-pointer transition-all"
                >
                  <FileText size={16} className="text-slate-300 mt-0.5 group-hover:text-brand-500 transition-colors" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-900 group-hover:text-brand-700 transition-colors">
                        {article.title}
                      </p>
                      {article.tag && (
                        <span className="text-[10px] font-medium text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                          {article.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {article.desc}
                    </p>
                  </div>
                  <ChevronRight size={14} className="text-slate-300 mt-0.5 group-hover:text-slate-500 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Keyboard Shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard size={18} className="text-brand-600" />
            Keyboard Shortcuts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shortcuts.map((s) => (
              <div key={s.desc} className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-600">{s.desc}</span>
                <div className="flex items-center gap-1">
                  {s.keys.map((key) => (
                    <kbd
                      key={key}
                      className="inline-flex h-6 min-w-[24px] items-center justify-center rounded border border-slate-200 bg-slate-50 px-1.5 text-[11px] font-medium text-slate-500"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Help CTA */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-50 to-blue-50 border border-brand-100 p-8 text-center">
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Can&apos;t find what you&apos;re looking for?
        </h3>
        <p className="text-sm text-slate-500 mb-4">
          Our support team is available Monday–Saturday, 9 AM – 6 PM IST.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/dashboard/docs/support">
            <button className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors">
              <HelpCircle size={16} />
              Contact Support
            </button>
          </Link>
          <a
            href="mailto:hello@legalmind.in"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
          >
            <Mail size={16} />
            Email us
          </a>
        </div>
      </div>
    </div>
  );
}
