"use client";

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`card p-6 animate-pulse ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="skeleton w-10 h-10 rounded-xl" />
        <div className="skeleton w-16 h-6 rounded-full" />
      </div>
      <div className="skeleton h-8 w-24 rounded-lg mb-2" />
      <div className="skeleton h-4 w-32 rounded-lg" />
    </div>
  );
}

export function SkeletonChart({ className = "" }: { className?: string }) {
  return (
    <div className={`card p-6 animate-pulse ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="skeleton h-5 w-36 rounded-lg mb-2" />
          <div className="skeleton h-3 w-24 rounded-lg" />
        </div>
      </div>
      <div className="skeleton w-full h-[280px] rounded-xl" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card animate-pulse overflow-hidden">
      <div className="p-6 pb-4">
        <div className="skeleton h-5 w-32 rounded-lg mb-2" />
        <div className="skeleton h-3 w-24 rounded-lg" />
      </div>
      <div className="px-6 pb-6 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="skeleton h-4 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonList({ items = 4 }: { items?: number }) {
  return (
    <div className="card p-6 animate-pulse">
      <div className="skeleton h-5 w-40 rounded-lg mb-5" />
      <div className="space-y-3">
        {Array.from({ length: items }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 p-3 rounded-xl">
            <div className="skeleton w-9 h-9 rounded-lg flex-shrink-0" />
            <div className="flex-1">
              <div className="skeleton h-4 w-48 rounded-lg mb-2" />
              <div className="skeleton h-3 w-32 rounded-lg" />
            </div>
            <div className="skeleton h-4 w-16 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonPage() {
  return (
    <div className="p-8 space-y-8 bg-gradient-radial">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonChart />
        <SkeletonChart />
      </div>
    </div>
  );
}
