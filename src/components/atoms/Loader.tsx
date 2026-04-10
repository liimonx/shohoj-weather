import { Spinner } from '@shohojdhara/atomix';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'light' | 'dark';
  label?: string;
  fullscreen?: boolean;
}

export function Loader({ 
  size = 'md', 
  variant = 'primary', 
  label = 'Loading...',
  fullscreen = false 
}: LoaderProps) {
  return (
    <div
      className={`u-flex u-items-center u-justify-center u-gap-3 ${fullscreen ? 'u-fixed u-inset-0 u-z-modal u-bg-surface-opacity-80 u-backdrop-blur-sm' : ''}`}
      role="status"
      aria-label={label}
    >
      <Spinner 
        variant={variant}
        size={size}
        glass
      />
      {label && <span className="u-fs-sm u-opacity-70 u-font-medium">{label}</span>}
    </div>
  );
}
