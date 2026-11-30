export default function TokenDetailLoading() {
  return (
    <div className="pt-[124px] pb-24 md:pt-[148px]">
      <div className="ff-container">
        <div className="h-6 w-40 animate-pulse rounded-full bg-surface" />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="h-[480px] animate-pulse rounded-[40px] bg-surface/85" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="h-28 animate-pulse rounded-[32px] bg-surface/80" />
              <div className="h-28 animate-pulse rounded-[32px] bg-surface/80" />
              <div className="h-28 animate-pulse rounded-[32px] bg-surface/80" />
            </div>
          </div>
          <div className="lg:col-span-4">
            <div className="h-[520px] animate-pulse rounded-[40px] bg-surface/85" />
          </div>
        </div>
      </div>
    </div>
  );
}
