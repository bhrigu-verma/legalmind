"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Brain,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Download,
  Calendar,
  IndianRupee,
  Globe,
  Scale,
  Clock,
  Hash,
  BookOpen,
  Stamp,
  Languages,
  ExternalLink,
  TrendingUp,
  XCircle,
  Info,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageLoader, Spinner } from "@/components/ui/spinner";
import { contractsApi, analysisApi, complianceApi } from "@/lib/api";
import { formatDate, formatCurrency, getRiskColor, getComplianceColor } from "@/lib/utils";

function RiskMeter({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color =
    score >= 0.7
      ? "from-red-500 to-red-600"
      : score >= 0.4
      ? "from-amber-400 to-amber-500"
      : "from-green-400 to-green-500";
  const label = score >= 0.7 ? "High" : score >= 0.4 ? "Medium" : "Low";
  const textColor =
    score >= 0.7
      ? "text-red-700"
      : score >= 0.4
      ? "text-amber-700"
      : "text-green-700";

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <span className={`text-sm font-bold ${textColor}`}>{pct}%</span>
          <span className={`text-xs font-medium ${textColor}`}>{label} Risk</span>
        </div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-700`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"details" | "clauses" | "compliance">("details");

  const { data: contractData, isLoading } = useQuery({
    queryKey: ["contract", id],
    queryFn: () => contractsApi.get(id),
  });

  const { data: riskData } = useQuery({
    queryKey: ["risk", id],
    queryFn: () => analysisApi.riskReport(id),
    enabled: !!contractData,
  });

  const analyzeMutation = useMutation({
    mutationFn: () => analysisApi.analyze(id),
    onSuccess: () => toast.success("Analysis started!"),
    onError: () => toast.error("Analysis failed"),
  });

  const complianceMutation = useMutation({
    mutationFn: () => complianceApi.check(id),
    onSuccess: () => toast.success("Compliance check complete!"),
    onError: () => toast.error("Compliance check failed"),
  });

  if (isLoading) return <PageLoader />;

  const contract = contractData?.data;
  const risk = riskData?.data;

  if (!contract) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
          <FileText size={28} className="text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-1">
          Contract not found
        </h3>
        <p className="text-sm text-slate-500 mb-6">
          This contract may have been deleted or does not exist.
        </p>
        <Link href="/dashboard/contracts">
          <Button variant="outline">
            <ArrowLeft size={14} className="mr-2" />
            Back to Contracts
          </Button>
        </Link>
      </div>
    );
  }

  const tabs = [
    { key: "details" as const, label: "Details", icon: FileText },
    { key: "clauses" as const, label: `Clauses${risk?.clauses?.length ? ` (${risk.clauses.length})` : ""}`, icon: BookOpen },
    { key: "compliance" as const, label: "Compliance", icon: Shield },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all mt-0.5"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900 truncate">
              {contract.title}
            </h1>
            <Badge
              variant={
                contract.status === "analyzed"
                  ? "success"
                  : contract.status === "processing"
                  ? "warning"
                  : "secondary"
              }
              className="capitalize"
            >
              {contract.status}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
            <span className="bg-slate-100 px-2 py-0.5 rounded text-xs">
              {contract.contract_type?.replace(/_/g, " ")}
            </span>
            {contract.jurisdiction && (
              <>
                <span className="text-slate-300">·</span>
                <span className="flex items-center gap-1">
                  <Globe size={12} />
                  {contract.jurisdiction}
                </span>
              </>
            )}
            {contract.state && (
              <>
                <span className="text-slate-300">·</span>
                <span>{contract.state}</span>
              </>
            )}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button
            variant="outline"
            onClick={() => analyzeMutation.mutate()}
            disabled={analyzeMutation.isPending}
          >
            {analyzeMutation.isPending ? (
              <Spinner size={14} className="mr-2" />
            ) : (
              <Brain size={14} className="mr-2" />
            )}
            Analyze
          </Button>
          <Button
            onClick={() => complianceMutation.mutate()}
            disabled={complianceMutation.isPending}
          >
            {complianceMutation.isPending ? (
              <Spinner size={14} className="mr-2" />
            ) : (
              <Shield size={14} className="mr-2" />
            )}
            Compliance Check
          </Button>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                <IndianRupee size={18} className="text-brand-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Contract Value</p>
                <p className="text-lg font-bold text-slate-900">
                  {contract.total_value
                    ? formatCurrency(Number(contract.total_value))
                    : "Not specified"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <AlertTriangle size={18} className="text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-slate-500 mb-1">Risk Score</p>
                {contract.overall_risk_score != null ? (
                  <RiskMeter score={contract.overall_risk_score} />
                ) : (
                  <p className="text-lg font-bold text-slate-400">—</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                <Calendar size={18} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Effective Period</p>
                <p className="text-sm font-semibold text-slate-900">
                  {contract.effective_date
                    ? formatDate(contract.effective_date)
                    : "Not set"}
                </p>
                {contract.expiry_date && (
                  <p className="text-xs text-slate-400">
                    to {formatDate(contract.expiry_date)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-all ${
                  isActive
                    ? "border-brand-600 text-brand-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === "details" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contract Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                {[
                  { icon: Scale, label: "Governing Law", value: contract.governing_law },
                  { icon: Languages, label: "Language", value: contract.language },
                  { icon: Calendar, label: "Effective Date", value: contract.effective_date ? formatDate(contract.effective_date) : "—" },
                  { icon: Calendar, label: "Expiry Date", value: contract.expiry_date ? formatDate(contract.expiry_date) : "—" },
                  { icon: Hash, label: "Version", value: `v${contract.current_version}` },
                  { icon: Stamp, label: "Stamp Duty", value: contract.stamp_duty_applicable ? `₹${contract.stamp_duty_amount || "TBD"}` : "N/A" },
                  { icon: Clock, label: "Created", value: formatDate(contract.created_at) },
                ].map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-1"
                  >
                    <dt className="flex items-center gap-2 text-sm text-slate-500">
                      <Icon size={14} className="text-slate-400" />
                      {label}
                    </dt>
                    <dd className="text-sm font-medium text-slate-900">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          {/* Risk Overview */}
          {risk ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp size={16} className="text-brand-600" />
                  Risk Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Critical", count: risk.critical_risks, bg: "bg-red-50", border: "border-red-100", text: "text-red-700", subtext: "text-red-500" },
                    { label: "High", count: risk.high_risks, bg: "bg-orange-50", border: "border-orange-100", text: "text-orange-700", subtext: "text-orange-500" },
                    { label: "Medium", count: risk.medium_risks, bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700", subtext: "text-amber-500" },
                    { label: "Low", count: risk.low_risks, bg: "bg-green-50", border: "border-green-100", text: "text-green-700", subtext: "text-green-500" },
                  ].map(({ label, count, bg, border, text, subtext }) => (
                    <div
                      key={label}
                      className={`rounded-xl ${bg} border ${border} p-4 text-center`}
                    >
                      <p className={`text-2xl font-bold ${text}`}>
                        {count}
                      </p>
                      <p className={`text-xs font-medium ${subtext}`}>
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                  <Info size={14} className="text-slate-400" />
                  <p className="text-xs text-slate-500">
                    {risk.total_clauses} clauses analyzed across {risk.total_clauses} sections
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                  <Brain size={24} className="text-slate-400" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  No analysis yet
                </h3>
                <p className="text-xs text-slate-500 mb-4 text-center max-w-xs">
                  Run an AI analysis to extract clauses, assess risks, and check compliance.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => analyzeMutation.mutate()}
                  disabled={analyzeMutation.isPending}
                >
                  <Brain size={14} className="mr-2" />
                  Run Analysis
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "clauses" && (
        <div>
          {risk?.clauses && risk.clauses.length > 0 ? (
            <div className="space-y-3">
              {risk.clauses.map((clause: any, idx: number) => {
                const riskLevel =
                  clause.risk_score >= 0.7
                    ? "high"
                    : clause.risk_score >= 0.4
                    ? "medium"
                    : "low";
                const borderColor =
                  riskLevel === "high"
                    ? "border-l-red-500"
                    : riskLevel === "medium"
                    ? "border-l-amber-400"
                    : "border-l-green-400";
                return (
                  <div
                    key={clause.id || idx}
                    className={`rounded-xl border border-slate-200 border-l-4 ${borderColor} p-5 hover:shadow-md transition-shadow`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {clause.clause_type}
                        </Badge>
                        {clause.section_number && (
                          <span className="text-xs text-slate-400 font-mono">
                            §{clause.section_number}
                          </span>
                        )}
                      </div>
                      {clause.risk_score != null && (
                        <Badge
                          variant={
                            riskLevel === "high"
                              ? "destructive"
                              : riskLevel === "medium"
                              ? "warning"
                              : "success"
                          }
                          className="text-xs"
                        >
                          Risk: {Math.round(clause.risk_score * 100)}%
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {clause.text}
                    </p>
                    {clause.risk_explanation && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-100 p-3">
                        <AlertTriangle
                          size={14}
                          className="text-amber-600 flex-shrink-0 mt-0.5"
                        />
                        <p className="text-xs text-amber-800 leading-relaxed">
                          {clause.risk_explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen size={24} className="text-slate-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                No clauses extracted
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Run an analysis to extract and assess contract clauses.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => analyzeMutation.mutate()}
                disabled={analyzeMutation.isPending}
              >
                <Brain size={14} className="mr-2" />
                Run Analysis
              </Button>
            </div>
          )}
        </div>
      )}

      {activeTab === "compliance" && (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={24} className="text-brand-600" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 mb-1">
            Run a compliance check
          </h3>
          <p className="text-xs text-slate-500 mb-4 max-w-md mx-auto">
            Check this contract against DPDPA 2023, Indian Contract Act,
            Companies Act, GST Act, and more.
          </p>
          <Button
            onClick={() => complianceMutation.mutate()}
            disabled={complianceMutation.isPending}
          >
            {complianceMutation.isPending ? (
              <Spinner size={14} className="mr-2" />
            ) : (
              <Shield size={14} className="mr-2" />
            )}
            Run Compliance Check
          </Button>
        </div>
      )}
    </div>
  );
}
