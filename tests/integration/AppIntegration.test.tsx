import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../../src/App';
import { useWeatherStore } from '../../src/core/store/weatherStore';

// Mocking the heavy components
vi.mock('../../src/components/organisms/WeatherAnimation', () => ({
  WeatherAnimation: () => <div data-testid="weather-animation" />
}));

vi.mock('../../src/components/organisms/WeatherMap', () => ({
  WeatherMap: () => <div data-testid="weather-map" />
}));

// Mock the monitoring service
vi.mock('../../src/utils/monitoring', () => ({
  monitoring: {
    init: vi.fn(),
    logError: vi.fn(),
    trackEvent: vi.fn(),
  },
  useAnalytics: () => ({
    trackView: vi.fn(),
    trackWeatherSearch: vi.fn(),
    trackAction: vi.fn(),
  }),
}));

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

describe('App Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useWeatherStore.setState({ currentLocation: 'London' });
  });

  it('renders the application with default location', async () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    );

    // Should show loading initially
    expect(screen.getByText(/Loading weather data.../i)).toBeInTheDocument();

    // Wait for weather data to load
    await waitFor(() => {
      expect(screen.queryByText(/Loading weather data.../i)).not.toBeInTheDocument();
    });

    // Check if main components are rendered
    expect(screen.getByText(/Shohoj Weather/i)).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByTestId('weather-animation')).toBeInTheDocument();
    
    // Check for Current Conditions section
    expect(screen.getByRole('region', { name: /Current Weather Conditions/i })).toBeInTheDocument();
    
    // Check for Forecast section
    expect(screen.getByRole('region', { name: /Hourly Forecast/i })).toBeInTheDocument();
  });

  it('allows searching for a new location', async () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText(/Loading weather data.../i)).not.toBeInTheDocument();
    });

    // Find and click the location button to open search
    const locationButton = screen.getByRole('button', { name: /Current location: London/i });
    fireEvent.click(locationButton);

    // Find search input and type a new location
    const searchInput = screen.getByPlaceholderText(/Search location.../i);
    fireEvent.change(searchInput, { target: { value: 'New York' } });
    
    // Press Enter to search
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    // Verify that the location in the store was updated
    await waitFor(() => {
      expect(useWeatherStore.getState().currentLocation).toBe('New York');
    });
    
    // The button should now reflect the new location (or at least the UI should update)
    await waitFor(() => {
      expect(screen.getByText(/New York/i)).toBeInTheDocument();
    });
  });

  it('displays AI insights based on weather data', async () => {
    const queryClient = createTestQueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /AI-generated weather insights/i })).toBeInTheDocument();
    });

    // Check if at least one AI insight card is rendered
    const insightItems = screen.getAllByRole('listitem');
    expect(insightItems.length).toBeGreaterThan(0);
  });
});
