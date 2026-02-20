# WeatherScope API Documentation

Base URL: `http://localhost:5000/api`

---

## Authentication
Currently no authentication required (single-user mode). 
Future: Bearer token via `Authorization: Bearer <token>` header.

---

## Endpoints

### Health Check

```
GET /health
```
**Response:**
```json
{
  "status": "ok",
  "uptime": 123.45,
  "timestamp": "2026-02-20T10:00:00.000Z",
  "version": "1.0.0",
  "environment": "development"
}
```

---

### Weather

#### Get Current Weather

```
GET /api/weather/current?city={city}
```

**Query Parameters:**

| Parameter | Type   | Required | Description                     |
|-----------|--------|----------|---------------------------------|
| `city`    | string | ✅ Yes   | City name (e.g. `London`, `New York`) |

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "city": "London",
    "country": "GB",
    "temperature": 12,
    "feelsLike": 10,
    "tempMin": 9,
    "tempMax": 14,
    "humidity": 76,
    "pressure": 1013,
    "visibility": 10,
    "windSpeed": 4.1,
    "windDeg": 250,
    "windGust": 6.2,
    "condition": "Clouds",
    "description": "overcast clouds",
    "icon": "04d",
    "sunrise": 1708320600,
    "sunset": 1708358400,
    "timezone": 0,
    "coordinates": { "lat": 51.51, "lon": -0.13 },
    "timestamp": 1708340000000,
    "fromCache": false
  }
}
```

**Error Responses:**

| Status | Body | Cause |
|--------|------|-------|
| 400 | `{ "error": "Query parameter \"city\" is required." }` | Missing city |
| 404 | `{ "error": "City \"xyz\" not found." }` | City not in OpenWeatherMap |
| 429 | `{ "error": "Weather API rate limit reached." }` | OWM rate limit |
| 503 | `{ "error": "Weather service is not configured." }` | Missing API key |

---

#### Get 5-Day Forecast

```
GET /api/weather/forecast?city={city}
```

**Query Parameters:** Same as current weather.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "city": "London",
    "country": "GB",
    "daily": [
      {
        "date": "Thu, Feb 20",
        "dt": 1708344000,
        "maxTemp": 14,
        "minTemp": 9,
        "avgTemp": 11,
        "condition": "Clouds",
        "icon": "04d",
        "humidity": 72,
        "windSpeed": 3.8,
        "precipitationChance": 20
      }
    ],
    "hourly": [
      {
        "time": "12:00 PM",
        "dt": 1708344000,
        "temp": 12,
        "feelsLike": 10,
        "condition": "Clouds",
        "icon": "04d",
        "humidity": 75,
        "windSpeed": 3.5,
        "precipitationChance": 15
      }
    ],
    "timestamp": 1708340000000,
    "fromCache": false
  }
}
```

---

#### Get Cache Stats (Debug/Admin)

```
GET /api/weather/cache-stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentWeather": { "hits": 42, "misses": 8, "keys": 5 },
    "forecast": { "hits": 30, "misses": 5, "keys": 4 }
  }
}
```

---

### Locations

#### List Saved Locations

```
GET /api/locations
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65a1b2c3d4e5f6a7b8c9d0e1",
      "city": "Tokyo",
      "country": "JP",
      "coordinates": { "lat": 35.68, "lon": 139.69 },
      "userId": "default",
      "addedAt": "2026-02-20T10:00:00.000Z",
      "isPrimary": false
    }
  ]
}
```

---

#### Save a Location

```
POST /api/locations
Content-Type: application/json
```

**Request Body:**
```json
{
  "city": "Tokyo",
  "country": "JP",
  "coordinates": { "lat": 35.68, "lon": 139.69 }
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": { "_id": "...", "city": "Tokyo", ... }
}
```

**Error Responses:**

| Status | Cause |
|--------|-------|
| 400 | Missing or invalid city |
| 409 | Location already saved |

---

#### Delete a Location

```
DELETE /api/locations/:id
```

**Success Response (200):**
```json
{ "success": true, "message": "Location removed." }
```

---

### User Preferences

#### Get Preferences

```
GET /api/user/preferences
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "default",
    "temperatureUnit": "celsius",
    "theme": "dark",
    "defaultCity": "London",
    "windSpeedUnit": "ms",
    "notifications": false
  }
}
```

---

#### Update Preferences

```
PUT /api/user/preferences
Content-Type: application/json
```

**Request Body (all fields optional):**
```json
{
  "temperatureUnit": "fahrenheit",
  "theme": "dark",
  "defaultCity": "London",
  "windSpeedUnit": "kmh",
  "notifications": true
}
```

**Valid values:**
- `temperatureUnit`: `"celsius"` | `"fahrenheit"`
- `theme`: `"dark"` | `"light"` | `"auto"`
- `windSpeedUnit`: `"ms"` | `"kmh"` | `"mph"`

---

## Rate Limits

| Scope | Limit |
|-------|-------|
| All API routes | 100 req / 15 min per IP |
| Weather routes | 30 req / 1 min per IP |

---

## Caching

| Endpoint | TTL |
|----------|-----|
| `/weather/current` | 10 minutes |
| `/weather/forecast` | 30 minutes |

Responses include `"fromCache": true/false` to indicate cache hits.

---

## Error Format

All error responses follow this shape:
```json
{ "error": "Human-readable error message." }
```
