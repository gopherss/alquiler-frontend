export function ListingSkeleton() {
  return (
    <div className="m-card sk-card" aria-hidden="true">
      <div className="sk-image sk-shimmer" />
      <div className="m-body">
        <div className="sk-row">
          <div className="sk-line sk-title sk-shimmer" />
          <div className="sk-pill sk-shimmer" />
        </div>
        <div className="sk-line sk-location sk-shimmer" />
      </div>
    </div>
  );
}
