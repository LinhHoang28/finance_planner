export default function WishlistLoading() {
  return (
    <main aria-busy="true" className="space-y-6 py-2">
      <div className="space-y-2">
        <div className="skeleton h-8 w-64 rounded-lg" />
        <div className="skeleton h-4 w-96 max-w-full rounded-md" />
        <div className="skeleton h-3.5 w-72 max-w-full rounded-md" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Skeleton form thêm mục tiêu */}
        <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
          <div className="space-y-2">
            <div className="skeleton h-5 w-40 rounded-md" />
            <div className="skeleton h-3 w-56 max-w-full rounded-md" />
          </div>
          {[0, 1, 2].map((field) => (
            <div key={field} className="space-y-2">
              <div className="skeleton h-3.5 w-28 rounded-md" />
              <div className="skeleton h-10 w-full rounded-md" />
            </div>
          ))}
          <div className="skeleton h-10 w-full rounded-lg" />
        </div>

        {/* Skeleton tóm tắt số dư + danh sách mục tiêu */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface px-4 py-3 sm:px-5">
            <div className="skeleton h-4 w-44 rounded-md" />
            <div className="skeleton h-4 w-36 rounded-md" />
          </div>

          <div className="space-y-3">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:px-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="skeleton h-5 w-40 rounded-md" />
                    <div className="skeleton h-3.5 w-16 rounded-md" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="skeleton h-8 w-16 rounded-lg" />
                    <div className="skeleton h-8 w-16 rounded-lg" />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div className="skeleton h-4 w-36 rounded-md" />
                  <div className="skeleton h-4 w-32 rounded-md" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="skeleton h-3 w-24 rounded-md" />
                    <div className="skeleton h-3 w-10 rounded-md" />
                  </div>
                  <div className="skeleton h-1.5 w-full rounded-[3px]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
