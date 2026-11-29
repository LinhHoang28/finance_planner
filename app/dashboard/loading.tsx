export default function DashboardLoading() {
  return (
    <main className="space-y-6 py-2 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-52 rounded-lg bg-muted" />
        <div className="h-4 w-72 max-w-full rounded bg-muted" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="h-32 rounded-2xl border border-border bg-card md:col-span-4" />
        <div className="h-32 rounded-2xl border border-border bg-card md:col-span-4" />
        <div className="h-32 rounded-2xl border border-border bg-card md:col-span-4" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 rounded-2xl border border-border bg-card lg:col-span-7" />
        <div className="h-80 rounded-2xl border border-border bg-card lg:col-span-5" />
      </div>

      <div className="h-80 rounded-2xl border border-border bg-card" />
    </main>
  );
}
