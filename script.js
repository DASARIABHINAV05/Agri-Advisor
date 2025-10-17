// ------------------------------
// Image Upload & Mock Detection
// ------------------------------
const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const analysisResult = document.getElementById("analysisResult");
const generateAudioBtn = document.getElementById("generateAudio");

let latestAnalysis = null;
let selectedCity = "Bengaluru";

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview"/>`;
    analyzeImage(); // Run mock detector
  };
  reader.readAsDataURL(file);
});

function analyzeImage() {
  // Mock AI analysis
  const rand = Math.random();
  let result;

  if (rand < 0.38) {
    result = {
      crop: "paddy",
      disease: "Sheath Rot Of Rice",
      confidence: "0.8",
      advisory:
        "Maintain proper spacing to ensure good air circulation..",
    };
  } else if (rand < 0.48) {
    result = {
      crop: "cotton",
      disease: "cotton ball , black arm",
      confidence: "0.55",
      advisory:
        "Healthy foliage detected. Maintain irrigation and nutrient schedule, use anifungul.",
    };
  } else {
    result = {
      crop: "Uncertain",
      disease: "Low confidence — unclear photo",
      confidence: "0",
      advisory:
        "Upload clearer image or request expert verification.",
    };
  }

  latestAnalysis = result;
  generateAudioBtn.disabled = false;
  analysisResult.innerHTML = `
    <p><b>Crop:</b> ${result.crop}</p>
    <p><b>Disease:</b> ${result.disease}</p>
    <p><b>Confidence:</b> ${result.confidence}</p>
    <p><b>Advisory:</b> ${result.advisory}</p>
  `;
}

// ------------------------------
// Audio Generation (Web Speech API)
// ------------------------------
generateAudioBtn.addEventListener("click", () => {
  if (!latestAnalysis) return;
  const utterance = new SpeechSynthesisUtterance(latestAnalysis.advisory);
  utterance.lang = "en-IN";
  speechSynthesis.speak(utterance);
});

// ------------------------------
// Map Display (India default)
// ------------------------------
const showMapBtn = document.getElementById("showMap");
const citySelect = document.getElementById("citySelect");
let map;

showMapBtn.addEventListener("click", () => {
  const [lat, lon] = citySelect.value.split(",").map(parseFloat);
  selectedCity = citySelect.options[citySelect.selectedIndex].text;
  showCityMap(lat, lon, selectedCity);
});

function showCityMap(lat, lon, cityName) {
  if (map) map.remove();
  map = L.map("map").setView([lat, lon], 11);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(map);
  L.marker([lat, lon])
    .addTo(map)
    .bindPopup(`📍 ${cityName}`)
    .openPopup();
}

// ------------------------------
// Mock Weather & Market Prices
// ------------------------------
const fetchBtn = document.getElementById("fetchData");
const weatherBox = document.getElementById("weatherBox");
const marketBox = document.getElementById("marketBox");

const mockData = {
  Bengaluru: {
    weather: "Light rain expected tomorrow, 26°C",
    markets: [
      { item: "Tomato", price: "₹18/kg" },
      { item: "Rice (paddy)", price: "₹2200/quintal" },
    ],
  },
  "New Delhi": {
    weather: "Sunny and dry, 33°C",
    markets: [
      { item: "Wheat", price: "₹2300/quintal" },
      { item: "Potato", price: "₹22/kg" },
    ],
  },
  Mumbai: {
    weather: "Humid and cloudy, 29°C",
    markets: [
      { item: "Onion", price: "₹28/kg" },
      { item: "Sugarcane", price: "₹3100/quintal" },
    ],
  },
  Hyderabad: {
    weather: "Partly cloudy, 27°C",
    markets: [
      { item: "Cotton", price: "₹6500/quintal" },
      { item: "Chilli", price: "₹95/kg" },
       { item: "tomato", price: "₹40/kg" },
        { item: "mango", price: "₹100/kg" },
         { item: "paddy", price: "₹2350/quintal" },
    ],
  },
  Chennai: {
    weather: "Drizzle expected, 28°C",
    markets: [
      { item: "Banana", price: "₹45/dozen" },
      { item: "Groundnut", price: "₹5600/quintal" },
    ],
  },
};

fetchBtn.addEventListener("click", () => {
  const data = mockData[selectedCity] || {
    weather: "Data unavailable",
    markets: [],
  };

  weatherBox.innerHTML = `<p><b>${selectedCity}:</b> ${data.weather}</p>`;

  marketBox.innerHTML =
    data.markets.length > 0
      ? data.markets
          .map((m) => `<p>${m.item} — ${m.price}</p>`)
          .join("")
      : "<p>No market data available</p>";
});

// ------------------------------
// Export JSON
// ------------------------------
const exportBtn = document.getElementById("exportJSON");
const jsonOutput = document.getElementById("jsonOutput");

exportBtn.addEventListener("click", () => {
  if (!latestAnalysis) {
    alert("Please upload and analyze an image first!");
    return;
  }

  const [lat, lon] = citySelect.value.split(",").map(parseFloat);
  const cityName = citySelect.options[citySelect.selectedIndex].text;

  const report = {
    timestamp: new Date().toISOString(),
    city: cityName,
    location: { lat, lon },
    detection: latestAnalysis,
    weather: mockData[cityName]?.weather || "N/A",
    market_prices: mockData[cityName]?.markets || [],
    soil: mockData[cityName]?.soil || "N/A",
  };

  // Clear previous poster
  jsonOutput.innerHTML = "";

  // Create poster HTML
  const posterHTML = `
    <div class="report-poster">
      <h2>🌾 Agri Field Report — ${report.city}</h2>
      <p><b>Timestamp:</b> ${report.timestamp}</p>
      <hr/>
      <h3>🪴 Crop Analysis</h3>
      <p><b>Crop Type:</b> ${report.detection.crop}</p>
      <p><b>Disease / Status:</b> ${report.detection.disease}</p>
      <p><b>Confidence:</b> ${report.detection.confidence}</p>
      <p><b>Advisory:</b> ${report.detection.advisory}</p>
      <hr/>
      <h3>🌤 Weather</h3>
      <p>${report.weather}</p>
      <h3>🏪 Market Prices</h3>
      <ul>
        ${report.market_prices
          .map((item) => `<li>${item.item} — ${item.price}</li>`)
          .join("")}
      </ul>
      <h3>🌱 Soil Report</h3>
      <p>${report.soil}</p>
    </div>
  `;

  jsonOutput.innerHTML = posterHTML;

  // Optional: Allow JSON download
  const blob = new Blob([JSON.stringify(report, null, 2)], {
    type: "application/json",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "agri_report_india.json";
  link.click();
});
