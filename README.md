# SkyCast Weather Interface

A minimal, professional single-page weather dashboard built with Python and Flask.
Search any city to see real-time weather conditions and a 5-day temperature forecast chart.

---

## Features

- **Real-time weather** — current temperature, condition description, and weather icon
- **5-day forecast chart** — daily temperature trend powered by Chart.js
- **°C / °F toggle** — switches both the current temperature and the chart simultaneously
- **Loading state** — submit button disables and shows a spinner while fetching data
- **Professional UI** — Bootstrap 5, Inter font, fully mobile-responsive
- **Robust error handling** — empty input, invalid city, missing API key, and network failures all handled cleanly
- **Secure by design** — API key lives only in `.env`, never sent to the browser

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Backend   | Python 3.13, Flask 3.1, Requests, python-dotenv |
| Frontend  | Bootstrap 5.3, Chart.js 4.4, Google Fonts (Inter) |
| Data      | OpenWeatherMap Current Weather + Forecast APIs  |

---

## Folder Structure

```
weather_app/
├── app.py              # Flask routes and OpenWeatherMap API integration
├── requirements.txt    # Pinned Python dependencies
├── .env                # Your API key — never committed to git
├── .env.example        # Safe placeholder for collaborators
├── .gitignore
├── README.md
├── templates/
│   └── index.html      # Single-page Jinja2 template
└── static/
    ├── style.css       # Custom styles
    └── script.js       # Loading state, °C/°F toggle, Chart.js logic
```

---

## Local Setup

### 1. Get a free API key

Sign up at [openweathermap.org](https://openweathermap.org/api) and copy your API key.
New keys can take up to 2 hours to activate.

### 2. Create and activate a virtual environment

```bash
cd weather_app

python -m venv venv

# Activate — Windows
venv\Scripts\activate

# Activate — macOS / Linux
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Add your API key

Copy the example file and fill in your key:

```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `.env` and replace the placeholder value:

```
OPENWEATHER_API_KEY=your_api_key_here
```

### 5. Run the app

```bash
python app.py
```

Open your browser at:

```
http://127.0.0.1:5000
```

---

## How to Use

1. Type a city name in the search box (e.g. **London**, **Tokyo**, **New York**).
2. Click **Search** — current weather and a 5-day forecast chart will appear.
3. Use the **°C / °F** toggle on the weather card to switch units.
   The chart updates automatically.
4. Search a new city at any time — results replace the previous view.

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `ModuleNotFoundError: No module named 'flask'` | Activate your virtual environment first, then run `pip install -r requirements.txt` |
| "API key is missing" on the page | Make sure `.env` exists in the `weather_app/` folder and contains `OPENWEATHER_API_KEY=...` |
| "Invalid API key" error | Check the key was copied correctly. New OpenWeatherMap keys take up to 2 hours to activate. |
| "City not found" error | Check spelling. Use English names (e.g. `New York`, not `Nueva York`). |
| Timeout / no internet error | Check your network connection and try again. |
| Forecast chart does not appear | The forecast API may have returned no usable data for that city. Try a major city name. |

---

## Security Notes

- **Never commit `.env`** — it contains your secret API key. It is already listed in `.gitignore`.
- Share `.env.example` with collaborators instead — it contains only a safe placeholder.
- The API key is read server-side only and is **never** included in any HTML, JavaScript, or page source sent to the browser.
