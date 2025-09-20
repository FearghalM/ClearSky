import React from "react";
import moment from "moment";
import "./ForecastCard.css";

const ForecastCard = ({ forecastData, units }) => {
  const tempUnit = units === 'imperial' ? '°F' : '°C';

  if (!forecastData || !forecastData.list) {
    return null;
  }

  // Group forecast data by day (taking one forecast per day)
  const dailyForecasts = {};
  
  forecastData.list.forEach(item => {
    const date = moment(item.dt * 1000).format('YYYY-MM-DD');
    if (!dailyForecasts[date]) {
      dailyForecasts[date] = {
        ...item,
        temps: [item.main.temp],
        date: date
      };
    } else {
      dailyForecasts[date].temps.push(item.main.temp);
    }
  });

  // Convert to array and get first 5 days
  const fiveDayForecast = Object.values(dailyForecasts)
    .slice(0, 5)
    .map(day => ({
      ...day,
      temp_min: Math.min(...day.temps),
      temp_max: Math.max(...day.temps)
    }));

  return (
    <div className="forecast-card">
      <h3 className="forecast-title">5-Day Forecast</h3>
      <div className="forecast-list">
        {fiveDayForecast.map((day, index) => (
          <div key={day.date} className="forecast-item">
            <div className="forecast-day">
              {index === 0 ? 'Today' : moment(day.dt * 1000).format('ddd')}
            </div>
            <div className="forecast-icon">
              <img
                src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                alt={day.weather[0].description}
              />
            </div>
            <div className="forecast-temps">
              <span className="temp-high">{Math.round(day.temp_max)}{tempUnit}</span>
              <span className="temp-low">{Math.round(day.temp_min)}{tempUnit}</span>
            </div>
            <div className="forecast-desc">{day.weather[0].main}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForecastCard;