interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 38, className = '' }: BrandMarkProps) {
  return (
    <img
      src="/logo.jpg"
      alt="A-H Grass & Silage"
      width={size}
      height={size}
      decoding="async"
      className={`rounded-xl object-cover ring-1 ring-[#168740]/30 shadow-sm ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
