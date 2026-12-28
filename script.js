const weatherForm = document.querySelector(".weatherForm");
const cityInput = document.querySelector(".cityInput");
const card = document.querySelector(".card");

weatherForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city");
        return;
    }

    try {
        showError("Loading weather...");

        // Find the city's coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to find city");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found");
        }

        const location = geoData.results[0];

        // Get current weather
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code&temperature_unit=celsius`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // Display weather information
        document.querySelector(".cityDisplay").textContent =
            location.name;

        document.querySelector(".tempDisplay").textContent =
            `${current.temperature_2m}°C`;

        document.querySelector(".humidityDisplay").textContent =
            `Humidity: ${current.relative_humidity_2m}%`;

        const code = current.weather_code;

        let description = "Clear skies";
        let emoji = "☀️";

        if (code >= 1 && code <= 3) {
            description = "Partly cloudy";
            emoji = "⛅";
        } else if (code >= 45 && code <= 48) {
            description = "Foggy";
            emoji = "🌫️";
        } else if (code >= 51 && code <= 67) {
            description = "Rainy";
            emoji = "🌧️";
        } else if (code >= 71 && code <= 86) {
            description = "Snowy";
            emoji = "❄️";
        } else if (code >= 95) {
            description = "Thunderstorm";
            emoji = "⛈️";
        }

        document.querySelector(".descDisplay").textContent = description;
        document.querySelector(".weatherEmoji").textContent = emoji;
        document.querySelector(".errorDisplay").textContent = "";

        card.style.display = "block";

    } catch (error) {
        showError(error.message);
    }
});

function showError(message) {
    document.querySelector(".errorDisplay").textContent = message;
    card.style.display = "block";
}