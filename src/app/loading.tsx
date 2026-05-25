export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center bg-white">
      <div className="relative h-20 w-20">
        <span className="absolute inset-0 animate-ping rounded-full bg-clinic-teal/20" />
        <span className="absolute inset-3 rounded-full border-2 border-clinic-teal/30" />
        <span className="absolute inset-6 rounded-full bg-clinic-teal shadow-premium" />
      </div>
    </div>
  );
}
