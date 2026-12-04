const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const forecastContainer = document.getElementById("forecastContainer");
const errorMessage = document.getElementById("errorMessage");

// Weather descriptions and icons

function getWeatherInfo(code) {

    if (code === 0) {
        return ["Clear Sky", "☀️"];
    }

    if ([1, 2, 3].includes(code)) {
        return ["Partly Cloudy", "🌤️"];
    }

    if ([45, 48].includes(code)) {
        return ["Foggy", "🌫️"];
    }

    if ([51, 53, 55, 61, 63, 65].includes(code)) {
        return ["Rainy", "🌧️"];
    }

    if ([71, 73, 75, 77].includes(code)) {
        return ["Snowy", "❄️"];
    }

    if ([80, 81, 82].includes(code)) {
        return ["Rain Showers", "🌦️"];
    }

    if ([95, 96, 99].includes(code)) {
        return ["Thunderstorm", "⛈️"];
    }

    return ["Cloudy", "☁️"];
}


// Search City

async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        errorMessage.textContent = "Please enter a city name!";
        return;
    }

    errorMessage.textContent = "";
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        // Step 1: Get city coordinates

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Get weather data

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Display current weather

        const current = weatherData.current;

        cityName.textContent =
            `${location.name}, ${location.country}`;

        temperature.textContent =
            `${Math.round(current.temperature_2m)}°C`;

        const currentWeather =
            getWeatherInfo(current.weather_code);

        description.textContent = currentWeather[0];
        weatherIcon.textContent = currentWeather[1];

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        wind.textContent =
            `${current.wind_speed_10m} km/h`;

        // Step 4: Display 5-day forecast

        forecastContainer.innerHTML = "";

        const daily = weatherData.daily;

        for (let i = 0; i < daily.time.length; i++) {

            const date = new Date(daily.time[i] + "T00:00:00");

            const day = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            const weather =
                getWeatherInfo(daily.weather_code[i]);

            const card = document.createElement("div");

            card.classList.add("forecast-card");

            card.innerHTML = `
                <h3>${day}</h3>

                <p>${weather[0]}</p>

                <div style="font-size: 30px">
                    ${weather[1]}
                </div>

                <p>Max: ${Math.round(daily.temperature_2m_max[i])}°C</p>

                <p>Min: ${Math.round(daily.temperature_2m_min[i])}°C</p>
            `;

            forecastContainer.appendChild(card);

        }

    }

    catch (error) {

        errorMessage.textContent = error.message;

        forecastContainer.innerHTML = "";

    }

    finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }

}


// Button click

searchBtn.addEventListener("click", getWeather);


// Enter key

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});