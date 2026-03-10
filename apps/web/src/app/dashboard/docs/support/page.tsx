"use client";

import { useState } from "react";
import {
  HelpCircle,
  MessageSquare,
  Mail,
  Phone,
  Clock,
  ChevronRight,
  Send,
  BookOpen,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import toast from "react-hot-toast";

export default function SupportPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Support ticket submitted! We'll respond within 24 hours.");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link href="/dashboard/docs" className="hover:text-slate-700 transition-colors">
            Documentation
          </Link>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium">Help & Support</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Help & Support</h1>
        <p className="text-slate-500 mt-1">
          Get help from our support team or browse common solutions.
        </p>
      </div>

      {/* Contact Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 mb-4">
              <Mail size={20} />
            </div>
            <h3 className="font-semibold text-slate-900">Email Support</h3>
            <p className="text-sm text-slate-500 mt-1 mb-3">
              Get a response within 24 hours.
            </p>
            <a
              href="mailto:support@legalmind.in"
              className="text-sm font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              support@legalmind.in
              <ExternalLink size={12} />
            </a>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600 mb-4">
              <Phone size={20} />
            </div>
            <h3 className="font-semibold text-slate-900">Phone Support</h3>
            <p className="text-sm text-slate-500 mt-1 mb-3">
              Business & Enterprise plans only.
            </p>
            <p className="text-sm font-medium text-slate-700">
              +91 22-4000-XXXX
            </p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 mb-4">
              <Clock size={20} />
            </div>
            <h3 className="font-semibold text-slate-900">Business Hours</h3>
            <p className="text-sm text-slate-500 mt-1 mb-3">
              Monday – Saturday
            </p>
            <p className="text-sm font-medium text-slate-700">
              9:00 AM – 6:00 PM IST
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submit Ticket */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare size={18} className="text-brand-600" />
              Submit a Ticket
            </CardTitle>
            <CardDescription>
              Describe your issue and we&apos;ll get back to you soon.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="text-center py-8">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 mx-auto mb-4">
                  <CheckCircle2 size={32} className="text-green-500" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">
                  Ticket Submitted!
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  We&apos;ll respond within 24 hours to{" "}
                  <strong>your registered email</strong>.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                    setSubject("");
                    setMessage("");
                  }}
                >
                  Submit Another Ticket
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="general">General Question</option>
                    <option value="bug">Bug Report</option>
                    <option value="feature">Feature Request</option>
                    <option value="billing">Billing Issue</option>
                    <option value="compliance">Compliance Question</option>
                    <option value="security">Security Concern</option>
                    <option value="api">API Support</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Subject
                  </label>
                  <Input
                    placeholder="Brief description of your issue"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Message
                  </label>
                  <Textarea
                    placeholder="Please describe your issue in detail. Include any error messages, steps to reproduce, and screenshots if possible."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={!subject || !message}>
                  <Send size={14} className="mr-2" />
                  Submit Ticket
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Common Questions */}
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <HelpCircle size={16} className="text-brand-600" />
            Common Questions
          </h3>
          <div className="space-y-3">
            {[
              {
                q: "How do I upload a contract?",
                a: "Go to Dashboard → Contracts → Upload Contract. You can drag-and-drop PDF, DOCX, or TXT files up to 50MB.",
              },
              {
                q: "Why is my compliance check failing?",
                a: "Make sure the contract has been analyzed first. Run AI Analysis before Compliance Check. Some regulation checks require specific clause types.",
              },
              {
                q: "How do I change my subscription plan?",
                a: "Go to Dashboard → Billing and click 'Upgrade' on your preferred plan. Changes take effect immediately.",
              },
              {
                q: "Can I export compliance reports?",
                a: "Yes, compliance reports can be exported as PDF. Go to the contract detail page and click 'Download Report'.",
              },
              {
                q: "How do I delete my account and data?",
                a: "Under Settings → Profile, you can request account deletion. As per DPDPA 2023, all your data will be permanently erased within 72 hours.",
              },
              {
                q: "Is there an API available?",
                a: "Yes, our REST API is available for Professional plans and above. Check the API Reference section in Documentation.",
              },
            ].map((faq) => (
              <details
                key={faq.q}
                className="group rounded-xl border border-slate-200 bg-white"
              >
                <summary className="flex items-center justify-between px-4 py-3 cursor-pointer text-sm font-medium text-slate-900 hover:bg-slate-50 rounded-xl transition-colors">
                  {faq.q}
                  <ChevronRight
                    size={14}
                    className="text-slate-400 transition-transform group-open:rotate-90 flex-shrink-0"
                  />
                </summary>
                <p className="px-4 pb-3 text-sm text-slate-600 leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>

          {/* Resources */}
          <Card className="mt-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen size={16} className="text-brand-600" />
                Helpful Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { title: "Getting Started Guide", href: "/dashboard/docs" },
                  { title: "API Documentation", href: "/dashboard/docs" },
                  { title: "DPDPA Compliance Guide", href: "/dashboard/docs" },
                  { title: "Video Tutorials", href: "#" },
                ].map((resource) => (
                  <Link
                    key={resource.title}
                    href={resource.href}
                    className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 text-sm text-slate-600 hover:text-brand-600 transition-colors group"
                  >
                    {resource.title}
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-brand-500" />
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
