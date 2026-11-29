export default function TransactionsLoading() {
  return (
    <main aria-busy="true" className="space-y-6 py-2">
      <div className="space-y-2">
        <div className="skeleton h-8 w-44 rounded-lg" />
        <div className="skeleton h-4 w-80 max-w-full rounded-md" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Skeleton form thêm giao dịch */}
        <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
          <div className="space-y-2">
            <div className="skeleton h-5 w-40 rounded-md" />
            <div className="skeleton h-3 w-56 max-w-full rounded-md" />
          </div>
          {[0, 1, 2, 3, 4].map((field) => (
            <div key={field} className="space-y-2">
              <div className="skeleton h-3.5 w-24 rounded-md" />
              <div className="skeleton h-10 w-full rounded-md" />
            </div>
          ))}
          <div className="skeleton h-10 w-full rounded-lg" />
        </div>

        {/* Skeleton bộ lọc + danh sách giao dịch */}
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((f) => (
                <div key={f} className="space-y-2">
                  <div className="skeleton h-3.5 w-20 rounded-md" />
                  <div className="skeleton h-10 w-full rounded-md" />
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3">
              <div className="skeleton h-4 w-72 max-w-full rounded-md" />
            </div>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5"
              >
                <div className="space-y-2">
                  <div className="skeleton h-4 w-44 rounded-md" />
                  <div className="flex items-center gap-2">
                    <span className="skeleton h-2 w-2 rounded-full" />
                    <div className="skeleton h-3.5 w-32 rounded-md" />
                  </div>
                </div>
                <div className="skeleton h-5 w-24 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
