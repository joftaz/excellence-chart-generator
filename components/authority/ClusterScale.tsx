const SEGMENTS = 10;
// Red 1-3, orange 4-7, green 8-10. The marker (digit + triangle) uses the colour of its segment.
const segmentColor = (n: number) => (n <= 3 ? "#890017" : n <= 7 ? "#876000" : "#286300");

// Socio-economic cluster (1 = lowest, 10 = highest) as in the Figma "אשכול חברתי כלכלי" widget.
export function ClusterScale({ cluster }: { cluster: number | null }) {
  const valid = cluster !== null && cluster >= 1 && cluster <= SEGMENTS;

  return (
    <div className="flex w-[190px] flex-col items-center text-center">
      <div dir="ltr" className="relative h-[60px] w-[163px]">
        {valid && (
          <div className="absolute top-0 flex w-[16px] flex-col items-center" style={{ left: `${(cluster - 1) * 16.6 - 0}px` }}>
            <span className="font-display text-[40px] font-normal leading-[36px] tracking-normal" style={{ color: segmentColor(cluster) }}>
              {cluster}
            </span>
            <span aria-hidden className="mt-[3px] size-0 border-x-[7px] border-t-[8px] border-x-transparent" style={{ borderTopColor: segmentColor(cluster) }} />
          </div>
        )}
        <div className="absolute bottom-0 flex w-full gap-[2px]" role="img" aria-label={valid ? `אשכול חברתי כלכלי ${cluster} מתוך ${SEGMENTS}` : "אשכול חברתי כלכלי לא ידוע"}>
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span key={i} className="h-[9px] flex-1 rounded-[1px]" style={{ background: segmentColor(i + 1) }} />
          ))}
        </div>
      </div>
      <p className="mt-1.5 text-[20px] leading-8">אשכול חברתי כלכלי</p>
    </div>
  );
}
