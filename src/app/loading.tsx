export default function Loading() {
  return (
    <div className="pt-[136px] pb-24">
      <div className="ff-container space-y-8">
        <div className="mx-auto h-12 w-72 animate-pulse rounded-full bg-surface" />
        <div className="mx-auto h-5 w-96 max-w-full animate-pulse rounded-full bg-surface/70" />
        <div className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-3">
          <div className="h-56 animate-pulse rounded-[36px] bg-surface/80" />
          <div className="h-56 animate-pulse rounded-[36px] bg-surface/80" />
          <div className="h-56 animate-pulse rounded-[36px] bg-surface/80" />
        </div>
      </div>
    </div>
  );
}
