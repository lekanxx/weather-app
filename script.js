/** const weatherApi = fetch ("https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m")

async function getweather(city) {
    const weatherApiUrl = await fetch (`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`) 
    console.log(weatherApiUrl);
    const data =await weatherApiUrl.json();
    console.log(data);
}
    getweather("lagos") **/


// ELEMENTS

const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const locationBtn =
    document.getElementById("locationBtn");

const refreshBtn =
    document.getElementById("refreshBtn");

const suggestions =
    document.getElementById("suggestions");

const loading =
    document.getElementById("loading");

const error =
    document.getElementById("error");

const cityElement =
    document.getElementById("city");

const dateElement =
    document.getElementById("date");

const temperatureElement =
    document.getElementById("temperature");

const conditionElement =
    document.getElementById("condition");

const weatherIcon =
    document.getElementById("weatherIcon");

const feelsLikeElement =
    document.getElementById("feelsLike");

const humidityElement =
    document.getElementById("humidity");

const windElement =
    document.getElementById("wind");

const visibilityElement =
    document.getElementById("visibility");

const forecastContainer =
    document.getElementById(
        "forecastContainer"
    );


// CURRENT LOCATION DATA

let currentLocation = {

    latitude: 6.5244,

    longitude: 3.3792,

    name: "Lagos",

    country: "Nigeria",

    countryCode: "NG"

};


// WEATHER DESCRIPTION

function getWeatherDescription(code) {

    const weather = {

        0: "Clear sky",

        1: "Mainly clear",

        2: "Partly cloudy",

        3: "Overcast",

        45: "Fog",

        48: "Fog",

        51: "Light drizzle",

        53: "Drizzle",

        55: "Heavy drizzle",

        56: "Freezing drizzle",

        57: "Freezing drizzle",

        61: "Light rain",

        63: "Rain",

        65: "Heavy rain",

        66: "Freezing rain",

        67: "Freezing rain",

        71: "Light snow",

        73: "Snow",

        75: "Heavy snow",

        77: "Snow grains",

        80: "Rain showers",

        81: "Rain showers",

        82: "Heavy rain showers",

        85: "Snow showers",

        86: "Heavy snow showers",

        95: "Thunderstorm",

        96: "Thunderstorm with hail",

        99: "Thunderstorm with hail"

    };

    return weather[code] || "Unknown";

}

// WEATHER ICON

function getWeatherIcon(code) {

    if (code === 0) {

        return "☀️";

    }

    if (code === 1) {

        return "🌤️";

    }

    if (code === 2) {

        return "⛅";

    }

    if (code === 3) {

        return "☁️";

    }

    if (
        code === 45 ||
        code === 48
    ) {

        return "🌫️";

    }

    if (
        code >= 51 &&
        code <= 57
    ) {

        return "🌦️";

    }

    if (
        code >= 61 &&
        code <= 67
    ) {

        return "🌧️";

    }

    if (
        code >= 71 &&
        code <= 77
    ) {

        return "❄️";

    }

    if (
        code >= 80 &&
        code <= 82
    ) {

        return "🌦️";

    }

    if (
        code >= 85 &&
        code <= 86
    ) {

        return "🌨️";

    }

    if (code >= 95) {

        return "⛈️";

    }

    return "🌤️";
}


// FORMAT DATE

function formatDate(dateString) {

    const date =
        new Date(
            dateString + "T00:00:00"
        );

    return date.toLocaleDateString(
        "en-US",
        {
            weekday: "short",
            month: "short",
            day: "numeric"
        }
    );
}


// SHOW ERROR

function showError(message) {

    error.textContent = message;

}


// CITY SUGGESTIONS

let suggestionTimer;


cityInput.addEventListener(
    "input",
    function () {

        const text =
            cityInput.value.trim();


        clearTimeout(
            suggestionTimer
        );


        if (text.length < 2) {

            suggestions.innerHTML =
                "";

            return;

        }


        suggestionTimer =
            setTimeout(
                function () {

                    getSuggestions(text);

                },
                350
            );

    }
);


// GET CITY SUGGESTIONS

async function getSuggestions(
    searchText
) {

    try {

        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchText)}&count=6&language=en&format=json`;


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Suggestion request failed"
            );

        }


        const data =
            await response.json();


        suggestions.innerHTML =
            "";


        if (
            !data.results ||
            data.results.length === 0
        ) {

            suggestions.innerHTML = `
                <div class="suggestion">
                    No cities found
                </div>
            `;

            return;

        }


        data.results.forEach(
            function (place) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "suggestion";


                const region =
                    place.admin1
                        ? `${place.admin1}, `
                        : "";


                item.innerHTML = `

                    <span
                        class="suggestion-name"
                    >
                        ${place.name}
                    </span>

                    <span
                        class="suggestion-location"
                    >
                        ${region}
                        ${place.country}
                    </span>

                `;


                item.addEventListener(
                    "click",
                    function () {

                        cityInput.value =
                            place.name;


                        suggestions.innerHTML =
                            "";


                        currentLocation = {

                            latitude:
                                place.latitude,

                            longitude:
                                place.longitude,

                            name:
                                place.name,

                            country:
                                place.country,

                            countryCode:
                                place.country_code

                        };


                        getWeather(
                            currentLocation
                        );

                    }
                );


                suggestions.appendChild(
                    item
                );

            }
        );

    }

    catch (err) {

        console.error(err);

    }

}


// GET WEATHER

async function getWeather(
    location
) {

    loading.style.display =
        "block";

    error.textContent =
        "";


    try {

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Weather request failed"
            );

        }


        const data =
            await response.json();


        const current =
            data.current;


        // CURRENT WEATHER

        cityElement.textContent =
            `${location.name}, ${location.countryCode}`;


        temperatureElement.textContent =
            Math.round(
                current.temperature_2m
            );


        conditionElement.textContent =
            getWeatherDescription(
                current.weather_code
            );


        weatherIcon.textContent =
            getWeatherIcon(
                current.weather_code
            );


        feelsLikeElement.textContent =
            `${Math.round(
                current.apparent_temperature
            )}°C`;


        humidityElement.textContent =
            `${current.relative_humidity_2m}%`;


        windElement.textContent =
            `${Math.round(
                current.wind_speed_10m
            )} km/h`;


        visibilityElement.textContent =
            `${(
                current.visibility / 1000
            ).toFixed(1)} km`;


        dateElement.textContent =
            new Date().toLocaleDateString(
                "en-US",
                {
                    weekday: "long",
                    month: "long",
                    day: "numeric"
                }
            );


        // 5-DAY FORECAST

        forecastContainer.innerHTML =
            "";


        for (
            let i = 0;
            i < data.daily.time.length;
            i++
        ) {

            const code =
                data.daily.weather_code[i];


            const maximum =
                Math.round(
                    data.daily
                        .temperature_2m_max[i]
                );


            const minimum =
                Math.round(
                    data.daily
                        .temperature_2m_min[i]
                );


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "forecast-card";


            card.innerHTML = `

                <div
                    class="forecast-day"
                >
                    ${formatDate(
                        data.daily.time[i]
                    )}
                </div>

                <div
                    class="forecast-icon"
                >
                    ${getWeatherIcon(code)}
                </div>

                <div
                    class="forecast-temperature"
                >
                    ${maximum}°
                    <span>
                        ${minimum}°
                    </span>
                </div>

                <div
                    class="forecast-condition"
                >
                    ${getWeatherDescription(code)}
                </div>

            `;


            forecastContainer.appendChild(
                card
            );

        }

    }

    catch (err) {

        console.error(
            "Weather error:",
            err
        );


        showError(
            "Unable to load weather. Please try again."
        );

    }

    finally {

        loading.style.display =
            "none";

    }

}


// SEARCH CITY

async function searchCity() {

    const text =
        cityInput.value.trim();


    if (text === "") {

        showError(
            "Please enter a city."
        );

        return;

    }


    loading.style.display =
        "block";


    error.textContent =
        "";


    try {

        const url =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=1&language=en&format=json`;


        const response =
            await fetch(url);


        const data =
            await response.json();


        if (
            !data.results ||
            data.results.length === 0
        ) {

            throw new Error(
                "City not found"
            );

        }


        const place =
            data.results[0];


        currentLocation = {

            latitude:
                place.latitude,

            longitude:
                place.longitude,

            name:
                place.name,

            country:
                place.country,

            countryCode:
                place.country_code

        };


        suggestions.innerHTML =
            "";


        await getWeather(
            currentLocation
        );

    }

    catch (err) {

        loading.style.display =
            "none";


        showError(
            "City not found. Try another city."
        );

    }

}


// SEARCH BUTTON

searchBtn.addEventListener(
    "click",
    searchCity
);


// ENTER KEY

cityInput.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Enter"
        ) {

            searchCity();

        }

    }
);


// REFRESH

refreshBtn.addEventListener(
    "click",
    function () {

        refreshBtn.style.transform =
            "rotate(360deg)";


        getWeather(
            currentLocation
        );


        setTimeout(
            function () {

                refreshBtn.style.transform =
                    "rotate(0deg)";

            },
            500
        );

    }
);


// USE CURRENT LOCATION


locationBtn.addEventListener(
    "click",
    function () {

        if (
            !navigator.geolocation
        ) {

            showError(
                "Your browser does not support location."
            );

            return;

        }


        loading.style.display =
            "block";


        navigator.geolocation.getCurrentPosition(

            async function (position) {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;


                try {

                    // Reverse geocode coordinates

                    const url =
                        `https://geocoding-api.open-meteo.com/v1/search?name=Lagos&count=1&language=en&format=json`;


                    // Use coordinates directly
                    // for weather

                    currentLocation = {

                        latitude:
                            latitude,

                        longitude:
                            longitude,

                        name:
                            "Current Location",

                        country:
                            "",

                        countryCode:
                            ""

                    };


                    await getWeather(
                        currentLocation
                    );

                }

                catch (err) {

                    showError(
                        "Unable to get your location."
                    );

                }

            },


            function () {

                loading.style.display =
                    "none";


                showError(
                    "Please allow location access."
                );

            }

        );

    }
);


// CLOSE SUGGESTIONS


document.addEventListener(
    "click",
    function (event) {

        if (
            !event.target.closest(
                ".search-area"
            )
        ) {

            suggestions.innerHTML =
                "";

        }

    }
);


// START APP

getWeather(
    currentLocation
);