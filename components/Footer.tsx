import { PartnerLogos } from "./PartnerLogos";

export function Footer() {
  return (
    <footer className="bg-footer">
      <div className="mx-auto flex max-w-[1196px] flex-col items-center gap-6 px-5 py-10 lg:flex-row lg:justify-between lg:px-0 lg:py-[56px]">
        {/* Placeholder copy from Figma; final text (terms of use, privacy) to come. */}
        <p className="text-center text-[18px] leading-8 lg:max-w-[602px] lg:text-start">
          פוטר הולך לכאן עם כל המידע הרלוונטי כולל תנאי שימוש ופרטיות
        </p>
        <PartnerLogos className="h-auto w-full max-w-[503px]" />
      </div>
    </footer>
  );
}
