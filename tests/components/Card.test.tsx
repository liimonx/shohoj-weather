import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card } from '../src/components/atoms/Card';

describe('Card', () => {
  it('renders children correctly', () => {
    render(<Card>Card Content</Card>);
    expect(screen.getByText('Card Content')).toBeInTheDocument();
  });

  it('applies variant classes', () => {
    const { container: defaultCard } = render(<Card variant="default">Default</Card>);
    expect(defaultCard.querySelector('.card--default')).toBeTruthy();

    const { container: elevated } = render(<Card variant="elevated">Elevated</Card>);
    expect(elevated.querySelector('.card--elevated')).toBeTruthy();

    const { container: outlined } = render(<Card variant="outlined">Outlined</Card>);
    expect(outlined.querySelector('.card--outlined')).toBeTruthy();
  });

  it('applies padding classes', () => {
    const { container: none } = render(<Card padding="none">None</Card>);
    expect(none.querySelector('.card--padding-none')).toBeTruthy();

    const { container: small } = render(<Card padding="small">Small</Card>);
    expect(small.querySelector('.card--padding-small')).toBeTruthy();

    const { container: large } = render(<Card padding="large">Large</Card>);
    expect(large.querySelector('.card--padding-large')).toBeTruthy();
  });

  it('applies hoverable class when hoverable is true', () => {
    const { container } = render(<Card hoverable>Hoverable</Card>);
    expect(container.querySelector('.card--hoverable')).toBeTruthy();
  });
});
