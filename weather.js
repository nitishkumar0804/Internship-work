
const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const statusText = document.getElementById("status");
const weatherData = document.getElementById("weather-data");
const searchButton = form.querySelector("button");

const weatherConditions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snowfall",
  73: "Moderate snowfall",
  75: "Heavy snowfall",
  80: "Rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  95: "Thunderstorm"
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    statusText.textContent = "Please enter a city name.";
    return;
  }

  searchButton.disabled = true;
  statusText.textContent = "Loading weather data...";
  weatherData.hidden = true;

  try {
    const geoUrl =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("Unable to search for this city.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Please check the spelling.");
    }

    const place = geoData.results[0];

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error("Unable to fetch weather information.");
    }

    const weatherJson = await weatherResponse.json();
    const current = weatherJson.current;

    if (!current) {
      throw new Error("Weather information is unavailable.");
    }

    document.getElementById("city-name").textContent =
      `${place.name}, ${place.country}`;

    document.getElementById("temperature").textContent =
      current.temperature_2m;

    document.getElementById("humidity").textContent =
      `${current.relative_humidity_2m}%`;

    document.getElementById("wind-speed").textContent =
      `${current.wind_speed_10m} km/h`;

    document.getElementById("condition").textContent =
      weatherConditions[current.weather_code] || "Weather information unavailable";

    document.getElementById("updated-time").textContent =
      current.time.replace("T", " ");

    weatherData.hidden = false;
    statusText.textContent = "Weather loaded successfully!";

  } catch (error) {
    statusText.textContent = error.message ||
      "Something went wrong. Please try again.";
  } finally {
    searchButton.disabled = false;
  }
});
