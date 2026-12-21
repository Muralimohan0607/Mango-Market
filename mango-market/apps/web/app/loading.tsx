export default function Loading() {
  return (
    <div className="container-app py-14">
      <div className="animate-pulse space-y-6">
        <div className="h-9 w-72 rounded-xl bg-orchard-100" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-orchard-100/70" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-orchard-100 bg-white">
              <div className="aspect-[4/3] bg-orchard-100/80" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-24 rounded bg-mango-100" />
                <div className="h-5 w-3/4 rounded bg-orchard-100" />
                <div className="h-4 w-1/2 rounded bg-orchard-100/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
