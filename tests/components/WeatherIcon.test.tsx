import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WeatherIcon } from '../src/components/atoms/WeatherIcon';

describe('WeatherIcon', () => {
  it('renders sunny icon for clear condition', () => {
    render(<WeatherIcon condition="sunny" />);
    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('aria-label', 'Weather: sunny');
  });

  it('renders rain icon for rain condition', () => {
    render(<WeatherIcon condition="rain" />);
    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('aria-label', 'Weather: rain');
  });

  it('renders snow icon for snow condition', () => {
    render(<WeatherIcon condition="snow" />);
    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('aria-label', 'Weather: snow');
  });

  it('applies size classes correctly', () => {
    const { container: small } = render(<WeatherIcon condition="clear" size="small" />);
    expect(small.querySelector('.weather-icon--small')).toBeTruthy();

    const { container: large } = render(<WeatherIcon condition="clear" size="large" />);
    expect(large.querySelector('.weather-icon--large')).toBeTruthy();
  });

  it('applies animated class when enabled', () => {
    const { container: animated } = render(<WeatherIcon condition="clear" animated />);
    expect(animated.querySelector('.weather-icon--animated')).toBeTruthy();

    const { container: notAnimated } = render(<WeatherIcon condition="clear" animated={false} />);
    expect(notAnimated.querySelector('.weather-icon--animated')).toBeFalsy();
  });
});
