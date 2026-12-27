// Grey placeholders shaped like the page that is loading
export default function PageSkeleton({ sidebar = false }: { sidebar?: boolean }) {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Loading">
      {sidebar && <div className="skeleton-side" />}
      <div className="skeleton-main">
        <div className="skeleton-block h-16" />
        <div className="skeleton-block h-44" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton-block h-28" />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => <div key={i} className="skeleton-block h-56" />)}
        </div>
      </div>
    </div>
  );
}
