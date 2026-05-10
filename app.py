from flask import Flask, render_template, request
from dotenv import load_dotenv
from datetime import datetime
import requests
import os

load_dotenv()

app = Flask(__name__)

OWM_WEATHER_URL  = "https://api.openweathermap.org/data/2.5/weather"
OWM_FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast"


def fetch_current_weather(city, api_key):
    try:
        response = requests.get(
            OWM_WEATHER_URL,
            params={"q": city, "appid": api_key, "units": "metric"},
            timeout=10,
        )
        if response.status_code == 200:
            data = response.json()
            return {
                "city":        data["name"],
                "country":     data["sys"]["country"],
                "temp_c":      round(data["main"]["temp"], 1),
                "description": data["weather"][0]["description"].capitalize(),
                "icon":        data["weather"][0]["icon"],
            }, None

        if response.status_code == 404:
            return None, f'City "{city}" not found. Please check the spelling and try again.'

        if response.status_code == 401:
            return None, "Invalid API key. Please check your .env file."

        return None, f"Unexpected error from weather service (status {response.status_code})."

    except requests.exceptions.ConnectionError:
        return None, "No internet connection. Please check your network and try again."

    except requests.exceptions.Timeout:
        return None, "The weather service took too long to respond. Please try again."

    except requests.exceptions.RequestException:
        return None, "Failed to reach the weather service. Please try again later."


def fetch_forecast(city, api_key):
    """Return up to 5 daily forecast points (one per day, preferring 12:00), or None on failure."""
    try:
        response = requests.get(
            OWM_FORECAST_URL,
            params={"q": city, "appid": api_key, "units": "metric", "cnt": 40},
            timeout=10,
        )
        if response.status_code != 200:
            return None

        by_date = {}
        for item in response.json().get("list", []):
            date = item["dt_txt"][:10]
            time = item["dt_txt"][11:]
            by_date.setdefault(date, []).append(
                (time, round(item["main"]["temp"], 1))
            )

        forecast = []
        for date in sorted(by_date)[:5]:
            slots = by_date[date]

            # Prefer 12:00 — most representative midday reading; fall back to closest slot
            midday = next(((t, v) for t, v in slots if t == "12:00:00"), None)
            if midday:
                temp = midday[1]
            else:
                slots.sort(key=lambda x: abs(int(x[0][:2]) * 60 + int(x[0][3:5]) - 720))
                temp = slots[0][1]

            label = datetime.strptime(date, "%Y-%m-%d").strftime("%a, %d %b")
            forecast.append({"date": label, "temp_c": temp})

        return forecast or None

    except Exception:
        return None  # Non-fatal: page degrades gracefully to no-chart display


@app.route("/", methods=["GET", "POST"])
def index():
    weather         = None
    forecast_labels = []
    forecast_temps  = []
    error           = None

    if request.method == "POST":
        city = request.form.get("city", "").strip()

        if not city:
            error = "Please enter a city name."
        else:
            api_key = os.getenv("OPENWEATHER_API_KEY")
            if not api_key:
                error = "API key is missing. Please set OPENWEATHER_API_KEY in your .env file."
            else:
                weather, error = fetch_current_weather(city, api_key)

                if weather:
                    forecast = fetch_forecast(city, api_key)
                    if forecast:
                        forecast_labels = [f["date"]   for f in forecast]
                        forecast_temps  = [f["temp_c"] for f in forecast]

    return render_template(
        "index.html",
        weather=weather,
        error=error,
        forecast_labels=forecast_labels,
        forecast_temps=forecast_temps,
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    # debug=True for local development only; Render sets PORT and runs via gunicorn
    debug = os.environ.get("RENDER") is None
    app.run(host="0.0.0.0", port=port, debug=debug)
