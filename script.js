
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");

const message = document.getElementById("message");
const forecastContainer = document.getElementById("forecastContainer");

function getWeatherInfo(code) {
    if (code === 0) return { text: "Clear Sky", icon: "☀️" };
    if (code <= 3) return { text: "Partly Cloudy", icon: "⛅" };
    if (code <= 48) return { text: "Foggy", icon: "🌫️" };
    if (code <= 57) return { text: "Drizzle", icon: "🌦️" };
    if (code <= 67) return { text: "Rainy", icon: "🌧️" };
    if (code <= 77) return { text: "Snowy", icon: "❄️" };
    if (code <= 82) return { text: "Rain Showers", icon: "🌦️" };
    if (code <= 86) return { text: "Snow Showers", icon: "🌨️" };
    if (code <= 99) return { text: "Thunderstorm", icon: "⛈️" };

    return { text: "Unknown", icon: "🌤️" };
}

async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    message.textContent = "Loading weather...";
    searchBtn.disabled = true;

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);
        if (!geoResponse.ok) throw new Error("Unable to search city.");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);
        if (!weatherResponse.ok) throw new Error("Unable to get weather information.");

        const data = await weatherResponse.json();

        if (cityName) {
    cityName.textContent = location.name;
}

if (temperature) {
    temperature.textContent = `${Math.round(data.current.temperature_2m)}°C`;
}

const info = getWeatherInfo(data.current.weather_code);

if (weatherCondition) {
    weatherCondition.textContent = info.text;
}

if (weatherIcon) {
    weatherIcon.textContent = info.icon;
}

if (humidity) {
    humidity.textContent = `${data.current.relative_humidity_2m}%`;
}

if (windSpeed) {
    windSpeed.textContent = `${data.current.wind_speed_10m} km/h`;
}

if (feelsLike) {
    feelsLike.textContent = `${Math.round(data.current.apparent_temperature)}°C`;
}
        // Show forecast only on pages that have forecast container
        if (forecastContainer) {

            forecastContainer.innerHTML = "";

            data.daily.time.forEach((date, index) => {

                const forecastInfo = getWeatherInfo(data.daily.weather_code[index]);

                const day = new Date(date + "T12:00:00")
                    .toLocaleDateString("en-US", { weekday: "short" });

                const card = document.createElement("div");
                card.className = "forecast-card";

                card.innerHTML = `
                    <h3>${day}</h3>
                    <div class="forecast-icon">${forecastInfo.icon}</div>
                    <p>${forecastInfo.text}</p>
                    <p>
                        <strong>${Math.round(data.daily.temperature_2m_max[index])}°C</strong>
                        /
                        ${Math.round(data.daily.temperature_2m_min[index])}°C
                    </p>
                `;

                forecastContainer.appendChild(card);
            });
        }

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

    }
}

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

window.addEventListener("DOMContentLoaded", function() {
    cityInput.value = "Jaipur";
    searchWeather();
});
