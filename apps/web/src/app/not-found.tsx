import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="text-center space-y-4 max-w-md px-6">
        <div className="mx-auto w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center">
          <FileQuestion size={36} className="text-slate-400" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900">404</h1>
        <h2 className="text-lg font-semibold text-slate-700">Page not found</h2>
        <p className="text-sm text-slate-500">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
