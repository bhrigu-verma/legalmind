import { Spinner } from "@/components/ui/spinner";

export default function DashboardLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <Spinner size={32} />
        <p className="text-sm text-slate-500">Loading...</p>
      </div>
    </div>
  );
}
