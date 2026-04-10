import { render, screen } from '@testing-library/react';
import { ForecastPanel } from '@components/organisms/ForecastPanel';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock IntersectionObserver
const mockObserve = vi.fn();
const mockUnobserve = vi.fn();
const mockDisconnect = vi.fn();

window.IntersectionObserver = vi.fn().mockImplementation((callback) => ({
  observe: (element: any) => {
    mockObserve(element);
    // Immediately trigger the callback for testing purposes
    callback([{ isIntersecting: true, target: element }], {} as any);
  },
  unobserve: mockUnobserve,
  disconnect: mockDisconnect,
}));

// Mock ResizeObserver
window.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

const mockForecasts = [
  {
    time: '12:00',
    datetime: '2026-04-10T12:00:00Z',
    temperature: 20,
    feelsLike: 18,
    condition: 'sunny',
    description: 'Sunny',
    humidity: 50,
    wind: { speed: 10, direction: 'N', degrees: 0 },
    precipitation: { probability: 10, amount: 0 },
    uvIndex: 5,
    cloudCover: 0,
  },
  {
    time: '13:00',
    datetime: '2026-04-10T13:00:00Z',
    temperature: 22,
    feelsLike: 20,
    condition: 'cloudy',
    description: 'Cloudy',
    humidity: 55,
    wind: { speed: 12, direction: 'NE', degrees: 45 },
    precipitation: { probability: 20, amount: 0 },
    uvIndex: 4,
    cloudCover: 40,
  },
];

describe('ForecastPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state when isLoading is true', () => {
    render(<ForecastPanel forecasts={[]} isLoading={true} />);
    expect(screen.getByText(/Loading hourly forecast.../i)).toBeInTheDocument();
  });

  it('renders empty state when forecasts are empty', () => {
    render(<ForecastPanel forecasts={[]} isLoading={false} />);
    expect(screen.getByText(/No forecast data available/i)).toBeInTheDocument();
  });

  it('renders forecast items when data is provided', () => {
    render(<ForecastPanel forecasts={mockForecasts} isLoading={false} />);
    
    // Check for title
    expect(screen.getByText(/Hourly Forecast/i)).toBeInTheDocument();
    
    // Check for forecast items (rendered via LazyForecastItem which triggers callback)
    expect(screen.getByText('Now')).toBeInTheDocument();
    expect(screen.getByText('13:00')).toBeInTheDocument();
    
    // Check for temperature
    expect(screen.getAllByText('20')).toHaveLength(1);
    expect(screen.getAllByText('22')).toHaveLength(1);
    
    // Check for feels like
    expect(screen.getByText(/Feels 18°/i)).toBeInTheDocument();
    expect(screen.getByText(/Feels 20°/i)).toBeInTheDocument();
    
    // Check for humidity and wind
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('55%')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('sets proper ARIA labels for accessibility', () => {
    render(<ForecastPanel forecasts={mockForecasts} isLoading={false} />);
    
    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('aria-label', 'Hourly forecast for the next 24 hours');
    
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAttribute('aria-label', expect.stringContaining('Forecast for Now: Sunny, 20°C. Precipitation probability: 10%. Wind speed: 10 km/h, direction: N. Humidity: 50%'));
  });
});
