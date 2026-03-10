"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Check,
  Zap,
  Crown,
  ArrowRight,
  Receipt,
  TrendingUp,
  Star,
  Shield,
  FileText,
  Brain,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { billingApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

function UsageBar({
  used,
  limit,
  label,
  icon: Icon,
}: {
  used: number;
  limit: number;
  label: string;
  icon: any;
}) {
  const pct = limit >= 999999 ? 15 : Math.min((used / limit) * 100, 100);
  const isHigh = pct >= 80;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm text-slate-600">
          <Icon size={14} className="text-slate-400" />
          {label}
        </span>
        <span className="text-sm font-medium text-slate-900">
          {used} / {limit >= 999999 ? "∞" : limit}
        </span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isHigh
              ? "bg-gradient-to-r from-red-400 to-red-500"
              : "bg-gradient-to-r from-brand-400 to-brand-600"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: () => billingApi.plans(),
  });

  const { data: subData } = useQuery({
    queryKey: ["subscription"],
    queryFn: () => billingApi.subscription(),
  });

  const plans = plansData?.data || [];
  const subscription = subData?.data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <CreditCard size={24} className="text-brand-600" />
          Billing
        </h1>
        <p className="text-slate-500 mt-1">
          Manage your subscription, usage, and billing information.
        </p>
      </div>

      {/* Current Plan & Usage */}
      {subscription && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Plan Card */}
          <Card className="lg:col-span-1 border-brand-200 bg-gradient-to-br from-brand-50/50 to-white">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100">
                  <Crown size={22} className="text-brand-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Current Plan
                  </p>
                  <p className="text-xl font-bold text-slate-900 capitalize">
                    {subscription.tier}
                  </p>
                </div>
              </div>
              <Badge
                variant={
                  subscription.status === "active" ? "success" : "warning"
                }
                className="capitalize"
              >
                {subscription.status}
              </Badge>
              {subscription.renewal_date && (
                <p className="text-xs text-slate-400">
                  Renews on{" "}
                  {new Date(subscription.renewal_date).toLocaleDateString(
                    "en-IN"
                  )}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Usage */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp size={16} className="text-brand-600" />
                Usage This Month
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <UsageBar
                used={subscription.contracts_used || 0}
                limit={subscription.contracts_limit || 10}
                label="Contracts"
                icon={FileText}
              />
              <UsageBar
                used={subscription.analyses_used || 0}
                limit={subscription.analyses_limit || 20}
                label="AI Analyses"
                icon={Brain}
              />
              <UsageBar
                used={subscription.team_members || 1}
                limit={subscription.team_limit || 3}
                label="Team Members"
                icon={Users}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Plans */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Choose Your Plan
            </h2>
            <p className="text-sm text-slate-500">
              All plans include Indian regulation compliance
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Shield size={14} className="text-green-500" />
            GST included in all pricing
          </div>
        </div>

        {plansLoading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan: any) => {
              const isCurrent = subscription?.tier === plan.tier;
              const isPopular = plan.tier === "professional";
              return (
                <Card
                  key={plan.tier}
                  className={`relative overflow-hidden transition-all ${
                    isPopular
                      ? "border-brand-300 shadow-lg shadow-brand-100/50 scale-[1.02]"
                      : isCurrent
                      ? "border-brand-200 shadow-md"
                      : "hover:shadow-md"
                  }`}
                >
                  {isPopular && (
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-brand-600 to-indigo-600 text-white text-center text-[10px] font-semibold py-1 uppercase tracking-wider">
                      Most Popular
                    </div>
                  )}
                  {isCurrent && !isPopular && (
                    <div className="absolute top-0 left-0 right-0 bg-slate-800 text-white text-center text-[10px] font-semibold py-1 uppercase tracking-wider">
                      Current Plan
                    </div>
                  )}
                  <CardHeader
                    className={`text-center pb-2 ${
                      isPopular || isCurrent ? "pt-10" : ""
                    }`}
                  >
                    <div className="flex justify-center mb-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          isPopular
                            ? "bg-brand-100 text-brand-600"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {plan.tier === "starter" ? (
                          <Zap size={18} />
                        ) : plan.tier === "professional" ? (
                          <Star size={18} />
                        ) : plan.tier === "business" ? (
                          <Crown size={18} />
                        ) : (
                          <Shield size={18} />
                        )}
                      </div>
                    </div>
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    <div className="mt-3">
                      <span className="text-3xl font-bold text-slate-900">
                        {Number(plan.price_inr) === 0
                          ? "Free"
                          : formatCurrency(Number(plan.price_inr))}
                      </span>
                      {Number(plan.price_inr) > 0 && (
                        <span className="text-sm text-slate-500">/month</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {plan.contracts_limit >= 999999
                        ? "Unlimited contracts"
                        : `${plan.contracts_limit} contracts/month`}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2.5">
                      {plan.features?.map((f: string) => (
                        <li
                          key={f}
                          className="flex items-start gap-2 text-sm text-slate-600"
                        >
                          <Check
                            size={14}
                            className={`mt-0.5 flex-shrink-0 ${
                              isPopular ? "text-brand-500" : "text-green-500"
                            }`}
                          />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className={`w-full ${
                        isPopular && !isCurrent
                          ? "bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700"
                          : ""
                      }`}
                      variant={isCurrent ? "outline" : "default"}
                      disabled={isCurrent}
                    >
                      {isCurrent ? (
                        "Current Plan"
                      ) : plan.tier === "starter" ? (
                        "Downgrade"
                      ) : (
                        <>
                          Upgrade
                          <ArrowRight size={14} className="ml-1" />
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard size={16} className="text-brand-600" />
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex h-10 w-16 items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700">
                VISA
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  •••• •••• •••• 4242
                </p>
                <p className="text-xs text-slate-500">Expires 12/26</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-4">
              Update Payment Method
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Receipt size={16} className="text-brand-600" />
              Recent Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { date: "Jan 2025", amount: "₹2,499", status: "Paid" },
                { date: "Dec 2024", amount: "₹2,499", status: "Paid" },
                { date: "Nov 2024", amount: "₹2,499", status: "Paid" },
              ].map((inv) => (
                <div
                  key={inv.date}
                  className="flex items-center justify-between py-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                      <Receipt size={14} className="text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {inv.date}
                      </p>
                      <p className="text-xs text-slate-500">{inv.amount}</p>
                    </div>
                  </div>
                  <Badge variant="success" className="text-[10px]">
                    {inv.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
