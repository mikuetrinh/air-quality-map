// ================= MAP SETUP =================
const map = L.map('map').setView([16.0, 108.0], 6);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
}).addTo(map);

let heatLayer;
let markers = []; // 👈 lưu marker

// ================= CITIES =================
const cities = [
  "hanoi","ho-chi-minh-city","da-nang","hai-phong",
  "can-tho","nha-trang","hue","vung-tau","thai-nguyen","quy-nhon"
];

// ================= FUNCTION =================
async function getAirQuality() {
  try {
    let heatPoints = [];

    // ❌ Xóa marker cũ
    markers.forEach(m => map.removeLayer(m));
    markers = [];

    for (let city of cities) {
      const response = await fetch(`https://api.waqi.info/feed/${city}/?token=811af8553deec6700a3153ef6d8cd409cbe9c080`);
      const data = await response.json();

      if (data.status !== "ok") continue;

      const aqi = data.data.aqi;
      const lat = data.data.city.geo[0];
      const lon = data.data.city.geo[1];

      // 🔥 tăng độ đậm để dễ thấy
      let intensity = Math.min(aqi / 150, 1);

      // ===== HEATMAP POINT =====
      heatPoints.push([lat, lon, intensity]);

      // fake points cho mượt
      for (let i = 0; i < 10; i++) {
        let offsetLat = lat + (Math.random() - 0.5) * 0.3;
        let offsetLon = lon + (Math.random() - 0.5) * 0.3;

        heatPoints.push([offsetLat, offsetLon, intensity]);
      }

      // ===== MARKER (CLICK SHOW AQI) =====
      const marker = L.marker([lat, lon])
        .addTo(map)
        .bindPopup(`<b>${city.toUpperCase()}</b><br>AQI: ${aqi}`);

      markers.push(marker);
    }

    // ❌ Xóa heatmap cũ
    if (heatLayer) {
      map.removeLayer(heatLayer);
    }

    console.log("Heat points:", heatPoints);

    // ===== CREATE HEATMAP =====
    heatLayer = L.heatLayer(heatPoints, {
      radius: 60,
      blur: 40,
      maxZoom: 10,
      gradient: {
        0.2: 'green',
        0.5: 'yellow',
        0.8: 'orange',
        1.0: 'red'
      }
    }).addTo(map);

  } catch (error) {
    console.error("Error:", error);
  }
}

// ================= RUN =================
getAirQuality();
setInterval(getAirQuality, 15000);