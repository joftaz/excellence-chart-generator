import Image from "next/image";

export function PartnerLogos({ className }: { className?: string }) {
  return (
    <Image
      src="/images/partner-logos.svg"
      alt="משרד החינוך, רשת ערי מצוינות, קרן טראמפ, המכון לשלטון מקומי באוניברסיטת תל אביב"
      width={503}
      height={58}
      unoptimized
      className={className}
    />
  );
}
