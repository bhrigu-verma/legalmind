"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDropzone } from "react-dropzone";
import {
  FileText,
  Upload,
  Search,
  Filter,
  Trash2,
  Eye,
  Brain,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  ArrowUpDown,
  Plus,
  FolderOpen,
  Shield,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Spinner, EmptyState } from "@/components/ui/spinner";
import { contractsApi } from "@/lib/api";
import { formatDate, formatCurrency, getRiskColor } from "@/lib/utils";

const CONTRACT_TYPES = [
  { value: "", label: "All Types" },
  { value: "service_agreement", label: "Service Agreement" },
  { value: "nda", label: "NDA" },
  { value: "employment", label: "Employment" },
  { value: "lease", label: "Lease" },
  { value: "sale_agreement", label: "Sale Agreement" },
  { value: "partnership", label: "Partnership" },
  { value: "vendor_agreement", label: "Vendor Agreement" },
  { value: "licensing", label: "Licensing" },
];

function getStatusIcon(status: string) {
  switch (status?.toLowerCase()) {
    case "analyzed":
      return <CheckCircle2 size={12} className="text-green-500" />;
    case "processing":
      return <Clock size={12} className="text-amber-500 animate-spin" />;
    case "draft":
      return <FileText size={12} className="text-slate-400" />;
    default:
      return <FileText size={12} className="text-slate-400" />;
  }
}

function getRiskBadge(score: number | null | undefined) {
  if (score == null) return <span className="text-slate-400 text-xs">—</span>;
  const pct = Math.round(score * 100);
  if (score >= 0.7)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-100">
        <AlertTriangle size={10} />
        {pct}%
      </span>
    );
  if (score >= 0.4)
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-100">
        {pct}%
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-100">
      <CheckCircle2 size={10} />
      {pct}%
    </span>
  );
}

export default function ContractsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["contracts", { page, search }],
    queryFn: () => contractsApi.list({ page, search: search || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contractsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Contract deleted");
    },
    onError: () => toast.error("Failed to delete contract"),
  });

  const contracts = data?.data;
  const items = contracts?.items || [];
  const filteredItems = typeFilter
    ? items.filter((c: any) => c.contract_type === typeFilter)
    : items;
  const totalContracts = contracts?.total || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FolderOpen size={24} className="text-brand-600" />
            Contracts
          </h1>
          <p className="text-slate-500 mt-1">
            Manage and analyze your legal contracts with AI.
          </p>
        </div>
        <Button
          onClick={() => setShowUpload(!showUpload)}
          className="shadow-sm"
        >
          {showUpload ? (
            <>
              <X size={16} className="mr-2" />
              Close
            </>
          ) : (
            <>
              <Plus size={16} className="mr-2" />
              Upload Contract
            </>
          )}
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-500">Total Contracts</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            {totalContracts}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-500">Analyzed</p>
          <p className="text-xl font-bold text-green-600 mt-0.5">
            {items.filter((c: any) => c.status === "analyzed").length}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-500">High Risk</p>
          <p className="text-xl font-bold text-red-600 mt-0.5">
            {items.filter((c: any) => c.overall_risk_score >= 0.7).length}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-500">Total Value</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">
            {formatCurrency(
              items.reduce(
                (sum: number, c: any) => sum + (Number(c.total_value) || 0),
                0
              )
            )}
          </p>
        </div>
      </div>

      {/* Upload Zone */}
      {showUpload && (
        <div className="animate-in">
          <UploadZone onClose={() => setShowUpload(false)} />
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <Input
            placeholder="Search contracts by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all"
        >
          {CONTRACT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        {typeFilter && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTypeFilter("")}
            className="text-slate-500"
          >
            <X size={14} className="mr-1" />
            Clear Filter
          </Button>
        )}
      </div>

      {/* Contracts Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Spinner />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-20 text-center">
              <div className="mx-auto w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                <FileText size={28} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">
                No contracts found
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                {search || typeFilter
                  ? "Try adjusting your search or filters."
                  : "Upload your first contract to start analyzing with AI."}
              </p>
              {!search && !typeFilter && (
                <Button onClick={() => setShowUpload(true)}>
                  <Upload size={16} className="mr-2" /> Upload Contract
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200">
                    <th className="text-left font-medium text-slate-500 px-6 py-3 text-xs uppercase tracking-wider">
                      Contract
                    </th>
                    <th className="text-left font-medium text-slate-500 px-4 py-3 text-xs uppercase tracking-wider">
                      Type
                    </th>
                    <th className="text-left font-medium text-slate-500 px-4 py-3 text-xs uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left font-medium text-slate-500 px-4 py-3 text-xs uppercase tracking-wider">
                      Risk
                    </th>
                    <th className="text-left font-medium text-slate-500 px-4 py-3 text-xs uppercase tracking-wider">
                      Value
                    </th>
                    <th className="text-left font-medium text-slate-500 px-4 py-3 text-xs uppercase tracking-wider">
                      Created
                    </th>
                    <th className="text-right font-medium text-slate-500 px-6 py-3 text-xs uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((c: any) => (
                    <tr
                      key={c.id}
                      className="group hover:bg-brand-50/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/contracts/${c.id}`}
                          className="flex items-center gap-3 group/link"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 group-hover/link:bg-brand-100 transition-colors flex-shrink-0">
                            <FileText size={16} />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 group-hover/link:text-brand-600 transition-colors">
                              {c.title}
                            </p>
                            {c.jurisdiction && (
                              <p className="text-xs text-slate-400">
                                {c.jurisdiction}
                                {c.state ? ` · ${c.state}` : ""}
                              </p>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
                          {c.contract_type?.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          {getStatusIcon(c.status)}
                          <span className="capitalize">{c.status}</span>
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {getRiskBadge(c.overall_risk_score)}
                      </td>
                      <td className="px-4 py-4 text-slate-600 text-sm font-medium">
                        {c.total_value
                          ? formatCurrency(c.total_value)
                          : "—"}
                      </td>
                      <td className="px-4 py-4 text-slate-500 text-xs">
                        {formatDate(c.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/dashboard/contracts/${c.id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="View"
                              className="h-8 w-8"
                            >
                              <Eye size={14} />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Analyze"
                            className="h-8 w-8"
                          >
                            <Brain size={14} className="text-brand-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Delete"
                            className="h-8 w-8"
                            onClick={() => {
                              if (confirm("Delete this contract?")) {
                                deleteMutation.mutate(c.id);
                              }
                            }}
                          >
                            <Trash2 size={14} className="text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {contracts && contracts.total_pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(page - 1) * (contracts.page_size || 10) + 1}–
            {Math.min(page * (contracts.page_size || 10), contracts.total)} of{" "}
            {contracts.total} contracts
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={14} />
            </Button>
            {Array.from({ length: Math.min(contracts.total_pages, 5) }, (_, i) => {
              const p = i + 1;
              return (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="icon"
                  className="h-8 w-8 text-xs"
                  onClick={() => setPage(p)}
                >
                  {p}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={page >= contracts.total_pages}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function UploadZone({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [contractType, setContractType] = useState("service_agreement");
  const [file, setFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file || !title) throw new Error("File and title required");
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("contract_type", contractType);
      return contractsApi.upload(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
      toast.success("Contract uploaded successfully!");
      onClose();
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.error?.message || "Upload failed"),
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
  });

  return (
    <Card className="border-brand-200 shadow-lg shadow-brand-100/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Upload size={18} className="text-brand-600" />
          Upload New Contract
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="e.g., Vendor Agreement with TCS"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1.5 block">
              Contract Type
            </label>
            <select
              value={contractType}
              onChange={(e) => setContractType(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all"
            >
              <option value="service_agreement">Service Agreement</option>
              <option value="nda">NDA</option>
              <option value="employment">Employment Contract</option>
              <option value="lease">Lease Agreement</option>
              <option value="sale_agreement">Sale Agreement</option>
              <option value="partnership">Partnership Deed</option>
              <option value="vendor_agreement">Vendor Agreement</option>
              <option value="licensing">Licensing Agreement</option>
            </select>
          </div>
        </div>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
            isDragActive
              ? "border-brand-400 bg-brand-50 scale-[1.01]"
              : file
              ? "border-green-300 bg-green-50/50"
              : "border-slate-300 hover:border-brand-300 hover:bg-brand-50/30"
          }`}
        >
          <input {...getInputProps()} />
          {file ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle2 size={24} className="text-green-600" />
              </div>
              <span className="text-sm font-medium text-slate-900">
                {file.name}
              </span>
              <span className="text-xs text-slate-400">
                {(file.size / 1024 / 1024).toFixed(1)} MB · Click or drop to
                replace
              </span>
            </div>
          ) : (
            <>
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Upload size={24} className="text-slate-400" />
              </div>
              <p className="text-sm text-slate-600">
                <span className="text-brand-600 font-semibold">
                  Click to upload
                </span>{" "}
                or drag and drop
              </p>
              <p className="text-xs text-slate-400 mt-1">
                PDF, DOCX, TXT up to 50MB
              </p>
              <div className="flex justify-center gap-3 mt-3">
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                  .pdf
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                  .docx
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                  .txt
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => uploadMutation.mutate()}
            disabled={!file || !title || uploadMutation.isPending}
          >
            {uploadMutation.isPending ? (
              <Spinner size={16} className="mr-2" />
            ) : (
              <Upload size={16} className="mr-2" />
            )}
            Upload & Analyze
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
