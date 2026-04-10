import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../src/components/atoms/Button';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText('Click Me')).toBeInTheDocument();
  });

  it('applies variant classes', () => {
    const { container: primary } = render(<Button variant="primary">Primary</Button>);
    expect(primary.querySelector('.button--primary')).toBeTruthy();

    const { container: secondary } = render(<Button variant="secondary">Secondary</Button>);
    expect(secondary.querySelector('.button--secondary')).toBeTruthy();
  });

  it('applies size classes', () => {
    const { container: small } = render(<Button size="small">Small</Button>);
    expect(small.querySelector('.button--small')).toBeTruthy();

    const { container: large } = render(<Button size="large">Large</Button>);
    expect(large.querySelector('.button--large')).toBeTruthy();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click Me</Button>);
    fireEvent.click(screen.getByText('Click Me'));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<Button disabled onClick={handleClick}>Disabled</Button>);
    fireEvent.click(screen.getByText('Disabled'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('shows loading spinner when loading', () => {
    render(<Button loading>Loading</Button>);
    expect(screen.queryByText('Loading')).not.toBeVisible();
    expect(screen.queryByRole('button')).toHaveClass('button--loading');
  });

  it('applies full-width class when fullWidth is true', () => {
    const { container } = render(<Button fullWidth>Full Width</Button>);
    expect(container.querySelector('.button--full-width')).toBeTruthy();
  });
});
