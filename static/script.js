// SkyCast — Loading state · Temperature toggle · Forecast chart

// ── 1. Loading state ─────────────────────────────────────────
(function () {
  var form     = document.getElementById("search-form");
  var btn      = document.getElementById("search-btn");
  var btnLabel = document.getElementById("btn-label");
  var spinner  = document.getElementById("btn-spinner");

  if (!form || !btn) return;

  form.addEventListener("submit", function () {
    btn.disabled         = true;
    btnLabel.textContent = "Searching…";
    spinner.hidden       = false;
  });
}());


// ── 2. Temperature toggle + Forecast chart ───────────────────
(function () {
  var tempEl = document.getElementById("weather-temp");
  var btnC   = document.getElementById("btn-celsius");
  var btnF   = document.getElementById("btn-fahrenheit");
  var canvas = document.getElementById("forecast-chart");

  // No weather card on this page — exit safely
  if (!tempEl || !btnC || !btnF) return;

  var celsius      = parseFloat(tempEl.dataset.celsius);
  var isFahrenheit = false;
  var chart        = null;

  function toF(c) {
    return Math.round((c * 9 / 5 + 32) * 10) / 10;
  }

  // ── Chart initialization (only when canvas + data are present) ──
  if (
    canvas &&
    typeof Chart        !== "undefined" &&
    typeof SKYCAST_LABELS  !== "undefined" &&
    typeof SKYCAST_TEMPS_C !== "undefined"
  ) {
    chart = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: SKYCAST_LABELS,
        datasets: [{
          label:               "Temperature (°C)",
          data:                SKYCAST_TEMPS_C.slice(),
          borderColor:         "#2563eb",
          backgroundColor:     "rgba(37, 99, 235, 0.08)",
          borderWidth:         2.5,
          pointBackgroundColor:"#2563eb",
          pointBorderColor:    "#ffffff",
          pointBorderWidth:    2,
          pointRadius:         5,
          pointHoverRadius:    7,
          fill:                true,
          tension:             0.35,
        }]
      },
      options: {
        responsive:          true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#ffffff",
            titleColor:      "#1a202c",
            bodyColor:       "#2563eb",
            borderColor:     "#e2e8f0",
            borderWidth:     1,
            padding:         10,
            displayColors:   false,
            callbacks: {
              label: function (ctx) {
                return " " + ctx.parsed.y + (isFahrenheit ? "°F" : "°C");
              }
            }
          }
        },
        scales: {
          y: {
            grid:   { color: "rgba(0, 0, 0, 0.06)" },
            border: { display: false },
            ticks: {
              font:     { family: "'Inter', sans-serif", size: 11 },
              color:    "#718096",
              callback: function (v) { return v + (isFahrenheit ? "°F" : "°C"); }
            }
          },
          x: {
            grid:   { display: false },
            border: { display: false },
            ticks: {
              font:  { family: "'Inter', sans-serif", size: 11 },
              color: "#718096"
            }
          }
        }
      }
    });
  }

  // ── Toggle handlers ─────────────────────────────────────────
  function showCelsius() {
    tempEl.textContent = celsius + "°C";
    btnC.classList.add("active");
    btnC.setAttribute("aria-pressed", "true");
    btnF.classList.remove("active");
    btnF.setAttribute("aria-pressed", "false");

    isFahrenheit = false;
    if (chart) {
      chart.data.datasets[0].data  = SKYCAST_TEMPS_C.slice();
      chart.data.datasets[0].label = "Temperature (°C)";
      chart.update();
    }
  }

  function showFahrenheit() {
    tempEl.textContent = toF(celsius) + "°F";
    btnF.classList.add("active");
    btnF.setAttribute("aria-pressed", "true");
    btnC.classList.remove("active");
    btnC.setAttribute("aria-pressed", "false");

    isFahrenheit = true;
    if (chart) {
      chart.data.datasets[0].data  = SKYCAST_TEMPS_C.map(toF);
      chart.data.datasets[0].label = "Temperature (°F)";
      chart.update();
    }
  }

  btnC.addEventListener("click", showCelsius);
  btnF.addEventListener("click", showFahrenheit);
}());
