"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Brain,
  MessageSquare,
  Send,
  Sparkles,
  BookOpen,
  Shield,
  FileText,
  Scale,
  Lightbulb,
} from "lucide-react";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { analysisApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export default function AnalysisPage() {
  const { user } = useAuthStore();
  const [question, setQuestion] = useState("");
  const [language, setLanguage] = useState("en");
  const [conversation, setConversation] = useState<
    { role: "user" | "ai"; content: string; sources?: any[] }[]
  >([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const queryMutation = useMutation({
    mutationFn: () => analysisApi.query({ question, language }),
    onSuccess: (res) => {
      const data = res.data;
      setConversation((prev) => [
        ...prev,
        { role: "user", content: question },
        { role: "ai", content: data.answer, sources: data.sources },
      ]);
      setQuestion("");
    },
    onError: () => toast.error("Failed to get answer"),
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    queryMutation.mutate();
  };

  const suggestedQueries = [
    { text: "What DPDPA clauses are missing in my contracts?", icon: Shield },
    { text: "Which contracts expire in the next 30 days?", icon: FileText },
    { text: "Explain GST implications for service agreements", icon: Scale },
    { text: "Summarize high-risk clauses across all contracts", icon: Lightbulb },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Brain size={24} className="text-brand-600" />
            AI Analysis
          </h1>
          <p className="text-slate-500 mt-1">
            Ask questions about your contracts using natural language.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden">
            {[
              { code: "en", label: "English" },
              { code: "hi", label: "हिंदी" },
              { code: "mr", label: "मराठी" },
              { code: "ta", label: "தமிழ்" },
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  language === lang.code
                    ? "bg-brand-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <Card className="flex flex-col" style={{ minHeight: "calc(100vh - 280px)" }}>
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {conversation.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-12">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-blue-500 mb-6">
                  <Sparkles size={28} className="text-white" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">
                  LegalMind AI Assistant
                </h2>
                <p className="text-sm text-slate-500 text-center max-w-md mb-8">
                  Ask anything about Indian contract law, your uploaded contracts,
                  compliance requirements, or regulatory questions.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
                  {suggestedQueries.map((q) => (
                    <button
                      key={q.text}
                      onClick={() => setQuestion(q.text)}
                      className="flex items-start gap-3 text-left rounded-xl border border-slate-200 p-4 hover:bg-slate-50 hover:border-slate-300 transition-all group"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 flex-shrink-0">
                        <q.icon size={14} />
                      </div>
                      <span className="text-sm text-slate-600 group-hover:text-slate-900 leading-snug">
                        {q.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6 max-w-3xl mx-auto">
                {conversation.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "ai" && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-blue-500 flex-shrink-0">
                        <Brain size={14} className="text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                        msg.role === "user"
                          ? "bg-brand-600 text-white rounded-br-md"
                          : "bg-slate-100 text-slate-900 rounded-bl-md"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </p>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-200/50">
                          <p className="text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
                            <BookOpen size={10} />
                            Sources
                          </p>
                          {msg.sources.map((s: any, j: number) => (
                            <p
                              key={j}
                              className="text-xs text-slate-400 mt-0.5 flex items-start gap-1"
                            >
                              <span className="text-brand-500 mt-0.5">•</span>
                              {s.clause_type || s.text?.slice(0, 120)}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <Avatar size="sm" className="flex-shrink-0">
                        <AvatarFallback className="text-xs bg-brand-100 text-brand-700">
                          {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                {queryMutation.isPending && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-blue-500 flex-shrink-0">
                      <Brain size={14} className="text-white" />
                    </div>
                    <div className="bg-slate-100 rounded-2xl rounded-bl-md px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                        <span className="text-xs text-slate-400">Analyzing...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-200 px-6 py-4 bg-white">
            <form onSubmit={handleSubmit} className="flex gap-3 max-w-3xl mx-auto">
              <div className="flex-1 relative">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    language === "hi"
                      ? "अपना प्रश्न यहाँ पूछें..."
                      : "Ask about your contracts, compliance, regulations..."
                  }
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/50 px-4 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
                  disabled={queryMutation.isPending}
                />
              </div>
              <Button
                type="submit"
                disabled={!question.trim() || queryMutation.isPending}
                className="h-11 px-5 rounded-xl"
              >
                <Send size={16} />
              </Button>
            </form>
            <p className="text-center text-[10px] text-slate-400 mt-2 max-w-3xl mx-auto">
              AI responses are for reference only. Always verify with qualified legal counsel.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
