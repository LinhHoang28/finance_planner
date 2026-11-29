export default function TransactionsLoading() {
  return (
    <main className="space-y-6 py-2 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-lg bg-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-muted" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="h-[440px] rounded-2xl border border-border bg-card" />

        <div className="space-y-4">
          <div className="h-28 rounded-2xl border border-border bg-card" />
          <div className="h-64 rounded-2xl border border-border bg-card" />
        </div>
      </div>
    </main>
  );
}
