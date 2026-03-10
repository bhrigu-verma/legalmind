"use client";

import { useState } from "react";
import Link from "next/link";
import { Scale, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-600 to-blue-700 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full border border-white/20" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full border border-white/10" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white">LegalMind India</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight max-w-md">
            Don&apos;t worry, we&apos;ve got you covered
          </h2>
          <p className="text-lg text-white/70 mt-6 max-w-md leading-relaxed">
            Enter your email and we&apos;ll send you a link to reset your password securely.
          </p>
        </div>
        <p className="relative text-sm text-white/40">
          © {new Date().getFullYear()} LegalMind India
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-8 transition-colors"
          >
            <ArrowLeft size={14} />
            Back to sign in
          </Link>

          <Card className="shadow-lg border-slate-200/50">
            <CardHeader>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-2">
                <Mail size={24} />
              </div>
              <CardTitle>Reset your password</CardTitle>
              <CardDescription>
                {sent
                  ? "Check your email for a reset link"
                  : "Enter your email to receive a password reset link"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sent ? (
                <div className="text-center py-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-50 mx-auto mb-4">
                    <CheckCircle2 size={32} className="text-green-500" />
                  </div>
                  <p className="text-sm text-slate-600 mb-2">
                    We&apos;ve sent a reset link to
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mb-6">
                    {email}
                  </p>
                  <p className="text-xs text-slate-400">
                    Didn&apos;t receive the email?{" "}
                    <button
                      onClick={() => setSent(false)}
                      className="text-brand-600 hover:text-brand-700 font-medium"
                    >
                      Try again
                    </button>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                      Email address
                    </label>
                    <Input
                      type="email"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Send reset link
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
