import React, { useEffect, useState } from "react";
import WeatherCard from "./components/WeatherCard";
import ForecastCard from "./components/ForecastCard";
import SearchBar from "./components/SearchBar";
import "./App.css";

function App() {
  const [lat, setLat] = useState(null);
  const [long, setLong] = useState(null);
  const [data, setData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [geoError, setGeoError] = useState(null);
  const [units, setUnits] = useState('metric'); // 'metric' for °C, 'imperial' for °F
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [useGeolocation, setUseGeolocation] = useState(true);

  useEffect(() => {
    if (!useGeolocation) return;
    
    if (!('geolocation' in navigator)) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLong(position.coords.longitude);
        setGeoError(null);
      },
      (error) => {
        setGeoError('Unable to retrieve your location.');
      }
    );
  }, [useGeolocation]);

  const fetchData = async (overrideUnits, customLat, customLong) => {
    const latitude = customLat || lat;
    const longitude = customLong || long;
    
    if (latitude && longitude) {
      setLoading(true);
      
      // Demo mode when API key is not properly configured
      if (!process.env.REACT_APP_API_KEY || process.env.REACT_APP_API_KEY === 'demo_key_replace_with_real_key') {
        // Provide mock weather and forecast data for demo purposes
        setTimeout(() => {
          const currentUnits = overrideUnits || units;
          const tempValue = currentUnits === 'imperial' ? 72 : 22;
          const feelsLikeValue = currentUnits === 'imperial' ? 75 : 24;
          
          const mockWeatherData = {
            name: "Demo City",
            weather: [
              {
                main: "Clear",
                description: "clear sky",
                icon: "01d"
              }
            ],
            main: {
              temp: tempValue,
              feels_like: feelsLikeValue,
              temp_min: tempValue - 3,
              temp_max: tempValue + 5,
              pressure: 1013,
              humidity: 65
            },
            wind: {
              speed: currentUnits === 'imperial' ? 8 : 3.6
            },
            sys: {
              sunrise: 1642586400, // Mock sunrise timestamp
              sunset: 1642622400   // Mock sunset timestamp
            }
          };

          const mockForecastData = {
            list: [
              // Today
              {
                dt: Math.floor(Date.now() / 1000),
                main: { temp: tempValue, temp_min: tempValue - 2, temp_max: tempValue + 3 },
                weather: [{ main: "Clear", description: "clear sky", icon: "01d" }]
              },
              // Tomorrow (Day 2)
              {
                dt: Math.floor(Date.now() / 1000) + 86400,
                main: { temp: tempValue + 2, temp_min: tempValue, temp_max: tempValue + 6 },
                weather: [{ main: "Clouds", description: "few clouds", icon: "02d" }]
              },
              // Day 3
              {
                dt: Math.floor(Date.now() / 1000) + (86400 * 2),
                main: { temp: tempValue - 1, temp_min: tempValue - 4, temp_max: tempValue + 2 },
                weather: [{ main: "Rain", description: "light rain", icon: "10d" }]
              },
              // Day 4
              {
                dt: Math.floor(Date.now() / 1000) + (86400 * 3),
                main: { temp: tempValue + 3, temp_min: tempValue + 1, temp_max: tempValue + 7 },
                weather: [{ main: "Clear", description: "clear sky", icon: "01d" }]
              },
              // Day 5
              {
                dt: Math.floor(Date.now() / 1000) + (86400 * 4),
                main: { temp: tempValue, temp_min: tempValue - 3, temp_max: tempValue + 4 },
                weather: [{ main: "Clouds", description: "partly cloudy", icon: "03d" }]
              }
            ],
            city: {
              name: "Demo City"
            }
          };

          setData(mockWeatherData);
          setForecastData(mockForecastData);
          setGeoError(null);
          setLoading(false);
        }, 1000); // Simulate API delay
        return;
      }

      try {
        // Fetch current weather
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/weather/?lat=${latitude}&lon=${longitude}&units=${overrideUnits || units}&APPID=${process.env.REACT_APP_API_KEY}`
        );
        const result = await response.json();
        setData(result);

        // Fetch 5-day forecast
        const forecastResponse = await fetch(
          `${process.env.REACT_APP_API_URL}/forecast/?lat=${latitude}&lon=${longitude}&units=${overrideUnits || units}&APPID=${process.env.REACT_APP_API_KEY}`
        );
        const forecastResult = await forecastResponse.json();
        setForecastData(forecastResult);

        setGeoError(null);
      } catch (e) {
        setGeoError('Failed to fetch weather data.');
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [lat, long, units]);

  const handleOptionChange = (e) => {
    const value = e.target.value;
    if (value === 'celsius') {
      setUnits('metric');
    } else if (value === 'fahrenheit') {
      setUnits('imperial');
    } else if (value === 'details') {
      setShowDetails((prev) => !prev);
    }
  };

  const handleRefresh = () => {
    fetchData();
  };

  const handleLocationSelect = (location) => {
    setLat(location.lat);
    setLong(location.lon);
    setUseGeolocation(false);
    // Fetch weather data for the selected location
    fetchData(null, location.lat, location.lon);
  };

  return (
    <div className="App">
      <SearchBar 
        onLocationSelect={handleLocationSelect}
        apiKey={process.env.REACT_APP_API_KEY}
      />
      {geoError ? (
        <p className="error">{geoError}</p>
      ) : loading ? (
        <p className="loading">Loading weather...</p>
      ) : data ? (
        <>
          <WeatherCard
            weatherData={data}
            units={units}
            showDetails={showDetails}
            onOptionChange={handleOptionChange}
            onRefresh={handleRefresh}
          />
          {forecastData && (
            <ForecastCard
              forecastData={forecastData}
              units={units}
            />
          )}
        </>
      ) : (
        <p className="loading">Loading weather...</p>
      )}
    </div>
  );
}

export default App;
