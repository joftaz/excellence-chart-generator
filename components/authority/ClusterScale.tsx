const SEGMENTS = 10;
const segmentColor = (n: number) => (n <= 3 ? "#890017" : n <= 6 ? "#876000" : "#286300");

// Socio-economic cluster (1 = lowest, 10 = highest) as in the Figma "אשכול חברתי כלכלי" widget.
export function ClusterScale({ cluster }: { cluster: number | null }) {
  const valid = cluster !== null && cluster >= 1 && cluster <= SEGMENTS;

  return (
    <div className="flex w-[190px] flex-col items-center text-center">
      <div dir="ltr" className="relative h-[66px] w-[163px]">
        {valid && (
          <div className="absolute top-0 flex w-[16px] flex-col items-center" style={{ left: `${(cluster - 1) * 16.6 - 0}px` }}>
            <span className="font-display text-[44px] font-normal leading-[44px] tracking-normal text-[#2f6a1c]">{cluster}</span>
            <span aria-hidden className="mt-1 size-0 border-x-[7px] border-t-[8px] border-x-transparent border-t-[#2f6a1c]" />
          </div>
        )}
        <div className="absolute bottom-0 flex w-full gap-[2px]" role="img" aria-label={valid ? `אשכול חברתי כלכלי ${cluster} מתוך ${SEGMENTS}` : "אשכול חברתי כלכלי לא ידוע"}>
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span key={i} className="h-[9px] flex-1 rounded-[1px]" style={{ background: segmentColor(i + 1) }} />
          ))}
        </div>
      </div>
      <p className="mt-4 text-[20px] leading-8">אשכול חברתי כלכלי</p>
    </div>
  );
}
