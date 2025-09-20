import { render, screen } from '@testing-library/react';
import ForecastCard from './ForecastCard';

const mockForecastData = {
  list: [
    {
      dt: Math.floor(Date.now() / 1000),
      main: { temp: 22, temp_min: 20, temp_max: 25 },
      weather: [{ main: "Clear", description: "clear sky", icon: "01d" }]
    },
    {
      dt: Math.floor(Date.now() / 1000) + 86400,
      main: { temp: 24, temp_min: 22, temp_max: 27 },
      weather: [{ main: "Clouds", description: "few clouds", icon: "02d" }]
    },
    {
      dt: Math.floor(Date.now() / 1000) + (86400 * 2),
      main: { temp: 21, temp_min: 18, temp_max: 24 },
      weather: [{ main: "Rain", description: "light rain", icon: "10d" }]
    },
    {
      dt: Math.floor(Date.now() / 1000) + (86400 * 3),
      main: { temp: 25, temp_min: 23, temp_max: 28 },
      weather: [{ main: "Clear", description: "clear sky", icon: "01d" }]
    },
    {
      dt: Math.floor(Date.now() / 1000) + (86400 * 4),
      main: { temp: 22, temp_min: 19, temp_max: 26 },
      weather: [{ main: "Clouds", description: "partly cloudy", icon: "03d" }]
    }
  ]
};

test('renders forecast card with 5-day forecast', () => {
  render(<ForecastCard forecastData={mockForecastData} units="metric" />);
  
  // Check if forecast title is rendered
  const forecastTitle = screen.getByText(/5-day forecast/i);
  expect(forecastTitle).toBeInTheDocument();
  
  // Check if "Today" is rendered for the first day
  const todayElement = screen.getByText(/today/i);
  expect(todayElement).toBeInTheDocument();
  
  // Check if weather descriptions are rendered
  const clearWeather = screen.getAllByText(/clear/i);
  expect(clearWeather.length).toBeGreaterThan(0);
});

test('renders forecast card with imperial units', () => {
  render(<ForecastCard forecastData={mockForecastData} units="imperial" />);
  
  // Check if Fahrenheit symbols are used
  const tempElements = screen.getAllByText(/°F/);
  expect(tempElements.length).toBeGreaterThan(0);
});

test('does not render when forecast data is missing', () => {
  const { container } = render(<ForecastCard forecastData={null} units="metric" />);
  expect(container.firstChild).toBeNull();
});