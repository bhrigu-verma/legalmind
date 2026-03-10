import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getRiskColor(level: string): string {
  switch (level?.toLowerCase()) {
    case "critical":
      return "text-red-700 bg-red-50 border-red-200";
    case "high":
      return "text-red-600 bg-red-50 border-red-200";
    case "medium":
      return "text-amber-600 bg-amber-50 border-amber-200";
    case "low":
      return "text-green-600 bg-green-50 border-green-200";
    default:
      return "text-slate-600 bg-slate-50 border-slate-200";
  }
}

export function getComplianceColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "compliant":
      return "text-green-700 bg-green-50";
    case "non_compliant":
      return "text-red-700 bg-red-50";
    case "partial":
      return "text-amber-700 bg-amber-50";
    default:
      return "text-slate-700 bg-slate-50";
  }
}

export function truncate(str: string, max: number): string {
  return str.length > max ? `${str.slice(0, max)}…` : str;
}
