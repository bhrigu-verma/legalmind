"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookTemplate,
  Plus,
  Trash2,
  Search,
  Eye,
  Copy,
  Download,
  Globe,
  MapPin,
  Shield,
  Filter,
  LayoutGrid,
  List,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Spinner, EmptyState } from "@/components/ui/spinner";
import { templatesApi } from "@/lib/api";

const CATEGORIES = [
  { value: "", label: "All Categories" },
  { value: "service_agreement", label: "Service Agreement" },
  { value: "nda", label: "NDA" },
  { value: "employment", label: "Employment" },
  { value: "lease", label: "Lease" },
  { value: "partnership", label: "Partnership" },
  { value: "vendor", label: "Vendor" },
  { value: "licensing", label: "Licensing" },
];

function getCategoryIcon(category: string) {
  switch (category?.toLowerCase()) {
    case "nda":
      return "🔒";
    case "employment":
      return "👤";
    case "lease":
      return "🏠";
    case "service_agreement":
      return "🤝";
    case "partnership":
      return "🤲";
    case "vendor":
      return "🏪";
    case "licensing":
      return "📄";
    default:
      return "📋";
  }
}

export default function TemplatesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: () => templatesApi.list(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => templatesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template deleted");
    },
    onError: () => toast.error("Failed to delete template"),
  });

  const templates = data?.data;
  const items = templates?.items || [];
  const filtered = items.filter((t: any) => {
    const matchSearch =
      !search ||
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !category || t.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookTemplate size={24} className="text-brand-600" />
            Templates
          </h1>
          <p className="text-slate-500 mt-1">
            Indian legal contract templates pre-configured for compliance.
          </p>
        </div>
        <Button className="shadow-sm">
          <Plus size={16} className="mr-2" /> Create Template
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-300 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-all"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <div className="flex rounded-lg border border-slate-200 overflow-hidden">
          <button
            onClick={() => setViewMode("grid")}
            className={`px-3 py-2 ${
              viewMode === "grid"
                ? "bg-brand-50 text-brand-600"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-2 border-l border-slate-200 ${
              viewMode === "list"
                ? "bg-brand-50 text-brand-600"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Templates */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="mx-auto w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
            <BookTemplate size={28} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-1">
            {search || category ? "No templates match" : "No templates yet"}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {search || category
              ? "Try adjusting your search or filter."
              : "Create your first template or wait for public templates to be seeded."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t: any) => (
            <Card
              key={t.id}
              className="group hover:shadow-lg hover:border-brand-200 transition-all"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {getCategoryIcon(t.category)}
                    </span>
                    <div>
                      <CardTitle className="text-base group-hover:text-brand-600 transition-colors">
                        {t.name}
                      </CardTitle>
                      {t.is_public ? (
                        <Badge variant="default" className="text-[10px] mt-1">
                          Public
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="text-[10px] mt-1"
                        >
                          Custom
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-500 line-clamp-2 min-h-[2.5rem]">
                  {t.description || "No description provided"}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {t.jurisdiction && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                      <Globe size={10} />
                      {t.jurisdiction}
                    </span>
                  )}
                  {t.state && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                      <MapPin size={10} />
                      {t.state}
                    </span>
                  )}
                  {t.category && (
                    <span className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md capitalize">
                      {t.category}
                    </span>
                  )}
                </div>

                {t.applicable_regulations &&
                  t.applicable_regulations.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {t.applicable_regulations.slice(0, 3).map((r: string) => (
                        <span
                          key={r}
                          className="inline-flex items-center gap-1 text-[10px] text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded"
                        >
                          <Shield size={8} />
                          {r}
                        </span>
                      ))}
                      {t.applicable_regulations.length > 3 && (
                        <span className="text-[10px] text-slate-400">
                          +{t.applicable_regulations.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <Button variant="outline" size="sm" className="text-xs">
                    <Eye size={12} className="mr-1" />
                    Preview
                  </Button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <Copy size={12} className="text-slate-500" />
                    </Button>
                    {!t.is_public && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => deleteMutation.mutate(t.id)}
                      >
                        <Trash2 size={12} className="text-red-500" />
                      </Button>
                    )}
                    <Button size="sm" className="text-xs ml-1">
                      Use Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-slate-100">
            {filtered.map((t: any) => (
              <div
                key={t.id}
                className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/50 transition-colors group"
              >
                <span className="text-xl flex-shrink-0">
                  {getCategoryIcon(t.category)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 group-hover:text-brand-600 transition-colors">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {t.description || "No description"}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {t.is_public ? (
                    <Badge variant="default" className="text-[10px]">
                      Public
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px]">
                      Custom
                    </Badge>
                  )}
                  <Badge variant="secondary" className="text-[10px] capitalize">
                    {t.category}
                  </Badge>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <Eye size={12} />
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs">
                    Use
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
