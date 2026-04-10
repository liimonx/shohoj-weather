import { Icon } from '@shohojdhara/atomix';

interface LoaderProps {
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'white';
}

const sizeClasses = { 
  small: 'u-text-sm', 
  medium: 'u-text-base', 
  large: 'u-text-lg' 
};

const iconSizeMap = { 
  small: 16, 
  medium: 24, 
  large: 32 
};

export function Loader({ size = 'medium', color = 'primary' }: LoaderProps) {
  return (
    <div
      className="u-flex u-items-center u-justify-center u-gap-2"
      role="status"
      aria-label="Loading"
    >
      <Icon 
        name="Spinner" 
        size={iconSizeMap[size]}
        className={`u-animate-spin ${sizeClasses[size]} u-text-${color}`}
      />
      <span className="u-fs-sm u-opacity-70">Loading...</span>
    </div>
  );
}
