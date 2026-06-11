const wrapper = document.querySelector(".wrapper");
const inputPart = document.querySelector(".input-part");
const infoTxt = inputPart.querySelector(".info-txt");
const inputField = inputPart.querySelector("input");
const searchBtn = inputPart.querySelector(".search-btn");
const weatherPart = wrapper.querySelector(".weather-part");
const wIcon = weatherPart.querySelector(".hero-visual img");
const highTemp = weatherPart.querySelector(".high-temp");
const lowTemp = weatherPart.querySelector(".low-temp");
const airQualityValue = document.querySelector(".air-quality-value");
const windValue = document.querySelector(".wind-value");
const rainfallValue = document.querySelector(".rainfall-value");
const previewCards = Array.from(document.querySelectorAll(".preview-card"));

const apiKey = "b190a0605344cc4f3af08d0dd473dd25";
let requestCounter = 0;

function setMessage(message, type) {
  infoTxt.innerText = message;
  infoTxt.classList.remove("pending", "error");
  if (type) {
    infoTxt.classList.add(type);
  }
}

function formatDateFromUnix(timestamp, timezoneOffset = 0) {
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  }).format(date);
}

function describeAirQuality(index) {
  const labels = {
    1: "Good Air Quality",
    2: "Fair Air Quality",
    3: "Low Health Risk",
    4: "Poor Air Quality",
    5: "Very Poor Air Quality"
  };
  return `${index || 3}-${labels[index] || "Low Health Risk"}`;
}

function requestApi(city) {
  const requestId = ++requestCounter;
  const weatherApi = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
  fetchData(weatherApi, requestId);
}

function fetchData(weatherApi, requestId) {
  setMessage("Fetching weather details...", "pending");

  fetch(weatherApi)
    .then((res) => res.json())
    .then((result) => {
      if (requestId !== requestCounter) {
        return;
      }

      if (String(result.cod) === "404") {
        setMessage(`${inputField.value} is not a valid city name`, "error");
        return;
      }

      renderWeather(result);
      setMessage("", null);
      inputField.value = "";
      fetchAirQuality(result.coord.lat, result.coord.lon, requestId);
    })
    .catch(() => {
      if (requestId !== requestCounter) {
        return;
      }
      setMessage("Something went wrong while loading weather data.", "error");
    });
}

function renderWeather(info) {
  const city = info.name;
  const country = info.sys.country;
  const description = info.weather[0].description;
  const weatherId = info.weather[0].id;

  wIcon.src = getWeatherIcon(weatherId);
  weatherPart.querySelector(".temp .numb").innerText = Math.round(info.main.temp);
  weatherPart.querySelector(".weather").innerText = toTitleCase(description);
  weatherPart.querySelector(".location span").innerText = `${city}, ${country}`;
  weatherPart.querySelector(".temp .numb-2").innerText = Math.round(info.main.feels_like);
  weatherPart.querySelector(".humidity .details span").innerText = `${info.main.humidity}%`;
  weatherPart.querySelector(".wind .details span").innerText = `${Math.round(info.wind.speed * 3.6)} km/h`;
  weatherPart.querySelector(".date-time").innerText = formatDateFromUnix(info.dt, info.timezone);
  highTemp.innerText = Math.round(info.main.temp_max);
  lowTemp.innerText = Math.round(info.main.temp_min);
  windValue.innerText = `${Math.round(info.wind.speed * 3.6)} km/h`;
  rainfallValue.innerText = `${info.main.humidity}%`;
}

function fetchAirQuality(latitude, longitude, requestId) {
  const airApi = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${latitude}&lon=${longitude}&appid=${apiKey}`;

  fetch(airApi)
    .then((res) => res.json())
    .then((data) => {
      if (requestId !== requestCounter) {
        return;
      }
      const aqi = data?.list?.[0]?.main?.aqi || 3;
      airQualityValue.innerText = describeAirQuality(aqi);
    })
    .catch(() => {
      if (requestId !== requestCounter) {
        return;
      }
      airQualityValue.innerText = "3-Low Health Risk";
    });
}

function fetchPreviewCities() {
  previewCards.forEach((card) => {
    const cityQuery = card.dataset.cityQuery;
    if (!cityQuery) {
      return;
    }

    const previewApi = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityQuery)}&units=metric&appid=${apiKey}`;

    fetch(previewApi)
      .then((res) => res.json())
      .then((result) => {
        if (String(result.cod) === "404") {
          return;
        }

        const tempEl = card.querySelector(".preview-temp");
        const cityEl = card.querySelector(".preview-city");
        const iconEl = card.querySelector(".preview-icon");
        const city = result.name;
        const country = result.sys.country;
        const description = toTitleCase(result.weather[0].description);

        tempEl.innerHTML = `${Math.round(result.main.temp)}&deg;`;
        cityEl.innerText = `${city}, ${country} • ${description}`;
        iconEl.src = getWeatherIcon(result.weather[0].id);
      })
      .catch(() => {
        card.querySelector(".preview-city").innerText = "Live weather unavailable";
      });
  });
}

function resetToDefault() {
  requestCounter += 1;
  setMessage("", null);
  inputField.value = "";
  weatherPart.querySelector(".location span").innerText = "Search for a city";
  weatherPart.querySelector(".temp .numb").innerText = "19";
  weatherPart.querySelector(".weather").innerText = "Mostly Clear";
  weatherPart.querySelector(".temp .numb-2").innerText = "20";
  weatherPart.querySelector(".humidity .details span").innerText = "68%";
  weatherPart.querySelector(".wind .details span").innerText = "9.7 km/h";
  weatherPart.querySelector(".date-time").innerText = "Friday, April 9";
  highTemp.innerText = "24";
  lowTemp.innerText = "18";
  wIcon.src = "icons/cloud.svg";
  airQualityValue.innerText = "3-Low Health Risk";
  windValue.innerText = "9.7 km/h";
  rainfallValue.innerText = "68%";
}

function getWeatherIcon(weatherId) {
  if (weatherId === 800) {
    return "icons/clear.svg";
  }
  if (weatherId >= 200 && weatherId <= 232) {
    return "icons/storm.svg";
  }
  if (weatherId >= 600 && weatherId <= 622) {
    return "icons/snow.svg";
  }
  if (weatherId >= 701 && weatherId <= 781) {
    return "icons/haze.svg";
  }
  if (weatherId >= 801 && weatherId <= 804) {
    return "icons/cloud.svg";
  }
  if ((weatherId >= 500 && weatherId <= 531) || (weatherId >= 300 && weatherId <= 321)) {
    return "icons/rain.svg";
  }
  return "icons/cloud.svg";
}

function toTitleCase(text) {
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

inputField.addEventListener("keyup", (e) => {
  if (e.key === "Enter" && inputField.value.trim() !== "") {
    requestApi(inputField.value.trim());
  }
});

searchBtn.addEventListener("click", () => {
  const city = inputField.value.trim();
  if (city) {
    requestApi(city);
  } else {
    setMessage("Please enter a city name.", "error");
  }
});

resetToDefault();
fetchPreviewCities();
