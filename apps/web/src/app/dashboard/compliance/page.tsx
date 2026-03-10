"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Shield,
  Calculator,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Info,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { complianceApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

const INDIAN_STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

const regulations = [
  { name: "DPDPA 2023", fullName: "Digital Personal Data Protection Act", desc: "Data processing consent, privacy policies, right to erasure, data fiduciary obligations", icon: "🛡️", status: "active" as const },
  { name: "Indian Contract Act", fullName: "Indian Contract Act, 1872", desc: "Contract validity, enforceability, free consent, competent parties, lawful consideration", icon: "📜", status: "active" as const },
  { name: "Companies Act 2013", fullName: "Companies Act, 2013", desc: "Corporate governance, related party transactions, board resolutions, director liability", icon: "🏢", status: "active" as const },
  { name: "GST Act", fullName: "Goods and Services Tax Act", desc: "Tax compliance, GSTIN verification, invoice requirements, input tax credit terms", icon: "💰", status: "active" as const },
  { name: "Indian Stamp Act", fullName: "Indian Stamp Act, 1899", desc: "State-wise stamp duty, e-stamping, adequacy of stamp duty on instruments", icon: "📋", status: "active" as const },
  { name: "SEBI Regulations", fullName: "Securities & Exchange Board of India", desc: "Securities compliance, insider trading, LODR regulations, material disclosures", icon: "📊", status: "active" as const },
  { name: "Labour Codes 2020", fullName: "Code on Wages, Industrial Relations, Social Security, OSH", desc: "Employment terms, wages, working hours, social security, occupational safety", icon: "👷", status: "active" as const },
  { name: "FEMA", fullName: "Foreign Exchange Management Act, 1999", desc: "Cross-border transactions, foreign investment compliance, repatriation terms", icon: "🌍", status: "active" as const },
  { name: "Arbitration Act 1996", fullName: "Arbitration and Conciliation Act, 1996", desc: "Dispute resolution clauses, arbitration seat, governing law, enforcement", icon: "⚖️", status: "active" as const },
  { name: "IT Act 2000", fullName: "Information Technology Act, 2000", desc: "Electronic signatures, data protection (Section 43A), cyber security obligations", icon: "💻", status: "beta" as const },
];

export default function CompliancePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Shield size={24} className="text-brand-600" />
          Compliance
        </h1>
        <p className="text-slate-500 mt-1">
          Check contracts against Indian regulations and calculate stamp duty across all states.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                <CheckCircle2 size={20} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Regulations</p>
                <p className="text-2xl font-bold text-slate-900">10</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                <Shield size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">States Covered</p>
                <p className="text-2xl font-bold text-slate-900">28 + 8 UTs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <AlertTriangle size={20} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Last Updated</p>
                <p className="text-2xl font-bold text-slate-900">Jan 2025</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Regulations */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Indian Regulations</h2>
          <p className="text-sm text-slate-500">
            Select a contract from the Contracts page and run compliance checks against these regulations.
          </p>
          <div className="space-y-3">
            {regulations.map((reg) => (
              <div
                key={reg.name}
                className="group flex items-start gap-4 rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-slate-300 transition-all"
              >
                <span className="text-2xl">{reg.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold text-slate-900">
                      {reg.name}
                    </p>
                    {reg.status === "beta" && (
                      <Badge variant="warning" className="text-[10px]">
                        Beta
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mb-1">{reg.fullName}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {reg.desc}
                  </p>
                </div>
                <Badge
                  variant={reg.status === "active" ? "success" : "warning"}
                  className="text-[10px] flex-shrink-0"
                >
                  {reg.status === "active" ? "Active" : "Beta"}
                </Badge>
              </div>
            ))}
          </div>

          {/* DPDPA Info Card */}
          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4">
            <div className="flex items-start gap-3">
              <Info size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-blue-900">
                  DPDPA 2023 Compliance
                </p>
                <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                  The Digital Personal Data Protection Act requires consent for data processing, 
                  appointment of Data Protection Officers, and data localization within India. 
                  LegalMind automatically checks for all required clauses in your contracts.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stamp Duty Calculator */}
        <div className="lg:col-span-2">
          <StampDutyCalculator />
        </div>
      </div>
    </div>
  );
}

function StampDutyCalculator() {
  const [state, setState] = useState("Maharashtra");
  const [contractType, setContractType] = useState("service_agreement");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: () =>
      complianceApi.stampDuty({
        contract_type: contractType,
        state,
        contract_value: Number(value),
      }),
    onSuccess: (res) => setResult(res.data),
    onError: () => toast.error("Calculation failed"),
  });

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calculator size={18} className="text-brand-600" />
          Stamp Duty Calculator
        </CardTitle>
        <CardDescription>
          Calculate stamp duty for any Indian state and contract type
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700 mb-1.5 block">
            State / UT
          </label>
          <select
            value={state}
            onChange={(e) => { setState(e.target.value); setResult(null); }}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700 mb-1.5 block">
            Contract Type
          </label>
          <select
            value={contractType}
            onChange={(e) => { setContractType(e.target.value); setResult(null); }}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all"
          >
            <option value="service_agreement">Service Agreement</option>
            <option value="lease">Lease Agreement</option>
            <option value="sale_agreement">Sale Agreement</option>
            <option value="partnership">Partnership Deed</option>
            <option value="employment">Employment Contract</option>
            <option value="nda">NDA</option>
            <option value="vendor_agreement">Vendor Agreement</option>
            <option value="licensing">Licensing Agreement</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700 mb-1.5 block">
            Contract Value (₹)
          </label>
          <div className="relative">
            <IndianRupee
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              type="number"
              value={value}
              onChange={(e) => { setValue(e.target.value); setResult(null); }}
              placeholder="e.g., 50,00,000"
              className="pl-8"
            />
          </div>
        </div>
        <Button
          className="w-full"
          onClick={() => mutation.mutate()}
          disabled={!value || mutation.isPending}
        >
          {mutation.isPending ? (
            <Spinner size={16} className="mr-2" />
          ) : (
            <Calculator size={16} className="mr-2" />
          )}
          Calculate Stamp Duty
        </Button>

        {result && (
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-5 space-y-3 animate-in">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Contract Value</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(Number(result.contract_value))}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">State</span>
              <span className="font-medium text-slate-900">{state}</span>
            </div>
            {result.duty_percentage && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Duty Rate</span>
                <span className="font-medium text-slate-900">
                  {result.duty_percentage}%
                </span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-900">
                Stamp Duty Payable
              </span>
              <span className="text-xl font-bold text-brand-700">
                {formatCurrency(Number(result.calculated_duty))}
              </span>
            </div>
            {result.source_reference && (
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <Info size={10} />
                {result.source_reference}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
