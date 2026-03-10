"use client";

import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Shield,
  AlertTriangle,
  TrendingUp,
  Upload,
  ArrowRight,
  Brain,
  IndianRupee,
  Clock,
  CheckCircle2,
  BarChart3,
  Zap,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { contractsApi, billingApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: contracts, isLoading: contractsLoading } = useQuery({
    queryKey: ["contracts", { page: 1, page_size: 5 }],
    queryFn: () => contractsApi.list({ page: 1 }),
  });

  const { data: subscription } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => billingApi.subscription(),
  });

  const contractData = contracts?.data;
  const subData = subscription?.data;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-blue-600 p-6 sm:p-8 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute right-20 bottom-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              {greeting()}, {user?.name?.split(" ")[0] || "there"} 👋
            </h1>
            <p className="text-white/70 mt-2 max-w-lg">
              Here&apos;s an overview of your contract intelligence dashboard. Upload contracts, run AI analysis, and stay compliant.
            </p>
          </div>
          <Link href="/dashboard/contracts">
            <Button className="bg-white text-brand-700 hover:bg-slate-50 shadow-lg">
              <Upload size={16} className="mr-2" />
              Upload Contract
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Contracts"
          value={contractData?.total || 0}
          icon={<FileText size={20} />}
          description={`of ${subData?.contracts_limit || 25} limit`}
          trend={{ value: "+12%", positive: true }}
          color="brand"
        />
        <StatsCard
          title="AI Analyzed"
          value={
            contractData?.items?.filter(
              (c: any) => c.status === "analyzed" || c.status === "compliance_checked"
            ).length || 0
          }
          icon={<Brain size={20} />}
          description="Analysis complete"
          trend={{ value: "+8%", positive: true }}
          color="blue"
        />
        <StatsCard
          title="High Risk"
          value={
            contractData?.items?.filter(
              (c: any) => c.overall_risk_score && c.overall_risk_score >= 0.7
            ).length || 0
          }
          icon={<AlertTriangle size={20} />}
          description="Need attention"
          trend={{ value: "-3%", positive: true }}
          color="amber"
        />
        <StatsCard
          title="Compliance Score"
          value={`${subData?.tier === "starter" ? "—" : "94%"}`}
          icon={<Shield size={20} />}
          description="Across all contracts"
          trend={{ value: "+2%", positive: true }}
          color="green"
        />
      </div>

      {/* Quick Actions + Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap size={16} className="text-brand-600" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: "Upload Contract", icon: Upload, href: "/dashboard/contracts", color: "bg-brand-50 text-brand-600" },
              { label: "AI Analysis Chat", icon: Brain, href: "/dashboard/analysis", color: "bg-blue-50 text-blue-600" },
              { label: "Compliance Check", icon: Shield, href: "/dashboard/compliance", color: "bg-green-50 text-green-600" },
              { label: "Stamp Duty Calc", icon: IndianRupee, href: "/dashboard/compliance", color: "bg-amber-50 text-amber-600" },
              { label: "Browse Templates", icon: FileText, href: "/dashboard/templates", color: "bg-purple-50 text-purple-600" },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-3 rounded-xl p-3 hover:bg-slate-50 transition-all group"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.color}`}>
                  <action.icon size={16} />
                </div>
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                  {action.label}
                </span>
                <ArrowRight size={14} className="ml-auto text-slate-300 group-hover:text-slate-500 transition-colors" />
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Usage & Plan */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 size={16} className="text-brand-600" />
              Usage & Plan
            </CardTitle>
            <Link href="/dashboard/billing">
              <Button variant="ghost" size="sm" className="text-xs">
                Manage Plan <ArrowRight size={12} className="ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-500">Contracts Used</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {subData?.contracts_used || 0} / {subData?.contracts_limit || 25}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        ((subData?.contracts_used || 0) / (subData?.contracts_limit || 25)) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {(subData?.contracts_limit || 25) - (subData?.contracts_used || 0)} remaining this month
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-slate-500">Current Plan</span>
                  <Badge variant="default" className="capitalize">{subData?.tier || "Starter"}</Badge>
                </div>
                <div className="space-y-2">
                  {[
                    { label: "AI Analysis", included: true },
                    { label: "Compliance Engine", included: subData?.tier !== "starter" },
                    { label: "Multilingual", included: subData?.tier !== "starter" },
                    { label: "API Access", included: subData?.tier === "business" || subData?.tier === "enterprise" },
                  ].map((feature) => (
                    <div key={feature.label} className="flex items-center gap-2 text-xs">
                      <CheckCircle2
                        size={12}
                        className={feature.included ? "text-green-500" : "text-slate-300"}
                      />
                      <span className={feature.included ? "text-slate-600" : "text-slate-400"}>
                        {feature.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Contracts + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Contracts */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Contracts</CardTitle>
            <Link href="/dashboard/contracts">
              <Button variant="ghost" size="sm" className="text-xs">
                View all <ArrowRight size={12} className="ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {contractsLoading ? (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            ) : contractData?.items?.length === 0 ? (
              <div className="text-center py-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 mx-auto mb-4">
                  <FileText className="text-slate-300" size={28} />
                </div>
                <p className="text-slate-500 text-sm font-medium">No contracts yet</p>
                <p className="text-slate-400 text-xs mt-1 mb-4">
                  Upload your first contract to get started with AI analysis.
                </p>
                <Link href="/dashboard/contracts">
                  <Button size="sm">
                    <Upload size={14} className="mr-2" /> Upload Contract
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                {contractData?.items?.slice(0, 5).map((contract: any) => (
                  <Link
                    key={contract.id}
                    href={`/dashboard/contracts/${contract.id}`}
                    className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 group-hover:bg-brand-50 transition-colors">
                        <FileText size={16} className="text-slate-400 group-hover:text-brand-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {contract.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {contract.contract_type} · {formatDate(contract.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {contract.overall_risk_score != null && (
                        <Badge
                          variant={
                            contract.overall_risk_score >= 0.7
                              ? "destructive"
                              : contract.overall_risk_score >= 0.4
                              ? "warning"
                              : "success"
                          }
                          className="text-[10px]"
                        >
                          Risk: {Math.round(contract.overall_risk_score * 100)}%
                        </Badge>
                      )}
                      <Badge variant="secondary" className="text-[10px]">
                        {contract.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock size={16} className="text-brand-600" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "Contract uploaded", detail: "NDA with Infosys", time: "2 min ago", icon: Upload, color: "text-brand-600 bg-brand-50" },
                { action: "AI analysis complete", detail: "Vendor Agreement - TCS", time: "15 min ago", icon: Brain, color: "text-blue-600 bg-blue-50" },
                { action: "Compliance check passed", detail: "Service Agreement - Wipro", time: "1 hr ago", icon: Shield, color: "text-green-600 bg-green-50" },
                { action: "High risk detected", detail: "Employment Contract", time: "3 hrs ago", icon: AlertTriangle, color: "text-amber-600 bg-amber-50" },
                { action: "Stamp duty calculated", detail: "Lease Agreement - ₹15,000", time: "5 hrs ago", icon: IndianRupee, color: "text-purple-600 bg-purple-50" },
                { action: "Template created", detail: "Custom NDA Template", time: "1 day ago", icon: FileText, color: "text-slate-600 bg-slate-50" },
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${activity.color} flex-shrink-0`}>
                    <activity.icon size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {activity.action}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {activity.detail}
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    {activity.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({
  title,
  value,
  icon,
  description,
  trend,
  color = "brand",
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description: string;
  trend?: { value: string; positive: boolean };
  color?: "brand" | "blue" | "amber" | "green";
}) {
  const iconColors = {
    brand: "text-brand-600 bg-brand-50",
    blue: "text-blue-600 bg-blue-50",
    amber: "text-amber-600 bg-amber-50",
    green: "text-green-600 bg-green-50",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              {trend && (
                <span
                  className={`inline-flex items-center text-xs font-medium ${
                    trend.positive ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {trend.positive ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {trend.value}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">{description}</p>
          </div>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconColors[color]}`}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
