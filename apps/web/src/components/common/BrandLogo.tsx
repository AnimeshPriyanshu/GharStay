import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'md' | 'lg';
  className?: string;
}

export const BrandLogo = ({ variant = 'light', size = 'md', className = '' }: BrandLogoProps) => {
  const iconBoxClass = size === 'lg' ? 'h-10 w-10' : 'h-9 w-9';
  const textSizeClass = size === 'lg' ? 'text-xl' : 'text-lg';
  const isDark = variant === 'dark';

  return (
    <Link to="/" className={`inline-flex shrink-0 items-center gap-2.5 ${className}`} aria-label="GharStay home">
      <span
        className={`flex ${iconBoxClass} shrink-0 items-center justify-center rounded-xl ${
          isDark ? 'bg-white p-1 shadow-sm' : 'bg-white/90 p-0.5'
        }`}
      >
        <img src="/logo.png" alt="" className="h-full w-full object-contain" aria-hidden="true" />
      </span>
      <span className={`${textSizeClass} font-bold tracking-tight ${isDark ? 'text-white' : 'text-neutral-900'}`}>
        Ghar<span className={isDark ? 'text-amber-300' : 'text-primary-600'}>Stay</span>
      </span>
    </Link>
  );
};
