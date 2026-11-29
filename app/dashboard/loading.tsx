export default function DashboardLoading() {
  return (
    <main aria-busy="true" className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="skeleton h-8 w-44 rounded-lg" />
          <div className="skeleton h-4 w-72 max-w-full rounded-md" />
        </div>
        <div className="skeleton h-10 w-40 rounded-lg" />
      </div>

      {/* Skeleton 3 thẻ số liệu */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[5fr_3.5fr_3.5fr]">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="space-y-3 rounded-xl border border-border bg-surface p-5"
          >
            <div className="space-y-1">
              <div className="skeleton h-4 w-28 rounded-md" />
              <div className="skeleton h-3 w-20 rounded-md" />
            </div>
            <div className="skeleton h-7 w-40 rounded-md" />
            <div className="skeleton h-3 w-48 max-w-full rounded-md" />
          </div>
        ))}
      </div>

      {/* Skeleton Donut + Danh sách Wishlist nổi bật */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-border bg-surface p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="skeleton h-5 w-56 rounded-md" />
              <div className="skeleton h-3 w-64 max-w-full rounded-md" />
            </div>
            <div className="skeleton h-10 w-44 rounded-lg" />
          </div>

          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[212px_minmax(0,1fr)]">
            <div className="relative mx-auto h-[212px] w-[212px] shrink-0 md:mx-0">
              <svg
                viewBox="0 0 212 212"
                aria-hidden="true"
                className="h-[212px] w-[212px]"
              >
                <circle
                  cx="106"
                  cy="106"
                  r="85"
                  fill="none"
                  stroke="var(--surface-2)"
                  strokeWidth="26"
                />
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
                <div className="skeleton h-3 w-14 rounded-md" />
                <div className="skeleton h-4 w-24 rounded-md" />
              </div>
            </div>

            <div className="divide-y divide-border">
              {[0, 1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="flex h-10 items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="skeleton h-2 w-2 rounded-full" />
                    <div className="skeleton h-4 w-24 rounded-md" />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="skeleton h-4 w-20 rounded-md" />
                    <div className="skeleton h-4 w-10 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-surface p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="skeleton h-5 w-48 rounded-md" />
              <div className="skeleton h-3 w-56 max-w-full rounded-md" />
            </div>
            <div className="skeleton h-4 w-20 rounded-md" />
          </div>

          <div className="divide-y divide-border">
            {[0, 1, 2].map((item) => (
              <div key={item} className="space-y-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="skeleton h-4 w-36 rounded-md" />
                    <div className="skeleton h-3 w-28 rounded-md" />
                  </div>
                  <div className="skeleton h-3 w-14 rounded-md" />
                </div>
                <div className="skeleton h-1.5 w-full rounded-[3px]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Skeleton lịch */}
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="skeleton h-5 w-52 rounded-md" />
          <div className="skeleton h-9 w-40 rounded-lg" />
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 14 }, (_, idx) => (
            <div key={idx} className="skeleton h-16 rounded-lg" />
          ))}
        </div>
      </div>
    </main>
  );
}
