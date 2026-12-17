// Business rules only: no page code here.

// AQI must be a whole number from 0 to 500
function isValidAqi(aqi) {
  return Number.isInteger(aqi) && aqi >= 0 && aqi <= 500;
}

// 0-50 Good, 51-100 Moderate, 101-150 Sensitive, 151+ Unhealthy
function getLevel(aqi) {
  if (aqi <= 50) return { name: "Good", color: "green" };
  if (aqi <= 100) return { name: "Moderate", color: "yellow" };
  if (aqi <= 150) return { name: "Unhealthy for sensitive", color: "orange" };
  return { name: "Unhealthy", color: "red" };
}

// Average AQI per district, sorted from cleanest to dirtiest (special rule)
function districtAverages(reports) {
  const groups = {};
  for (const r of reports) {
    if (!groups[r.district]) groups[r.district] = [];
    groups[r.district].push(r.aqi);
  }
  return Object.keys(groups)
    .map(function (district) {
      const list = groups[district];
      const sum = list.reduce((a, b) => a + b, 0);
      return { district: district, average: Math.round(sum / list.length) };
    })
    .sort((a, b) => a.average - b.average);
}
