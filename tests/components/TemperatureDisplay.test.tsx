import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TemperatureDisplay } from '../src/components/atoms/TemperatureDisplay';

describe('TemperatureDisplay', () => {
  it('renders temperature value correctly', () => {
    render(<TemperatureDisplay value={25} />);
    const value = screen.getByText('25');
    expect(value).toBeInTheDocument();
  });

  it('renders with celsius unit by default', () => {
    render(<TemperatureDisplay value={20} showUnit />);
    const unit = screen.getByText('°C');
    expect(unit).toBeInTheDocument();
  });

  it('renders with fahrenheit unit when specified', () => {
    render(<TemperatureDisplay value={68} unit="fahrenheit" showUnit />);
    const unit = screen.getByText('°F');
    expect(unit).toBeInTheDocument();
  });

  it('rounds decimal values', () => {
    render(<TemperatureDisplay value={25.7} />);
    const value = screen.getByText('26');
    expect(value).toBeInTheDocument();
  });

  it('accepts different size props', () => {
    const { container: small } = render(<TemperatureDisplay value={20} size="small" />);
    expect(small.querySelector('.temperature-display--small')).toBeTruthy();

    const { container: large } = render(<TemperatureDisplay value={20} size="large" />);
    expect(large.querySelector('.temperature-display--large')).toBeTruthy();
  });
});
