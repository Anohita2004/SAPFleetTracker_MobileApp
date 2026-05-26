/**
 * Main application logic for the Fleet Driver mobile app.
 * Handles authentication, trip management, and real-time location tracking using Capacitor.
 */

import "./style.css";
import { Geolocation } from "@capacitor/geolocation";
import { CapacitorHttp } from "@capacitor/core";
import { API_BASE } from "./config";

let token = localStorage.getItem("driver_token");
let currentTrip = null;
let watchId = null;

document.querySelector("#app").innerHTML = `
  <main class="shell">
    <section id="loginView" class="card">
      <h1>Fleet Driver</h1>
      <p>Sign in to start location tracking.</p>
      <input id="email" type="email" placeholder="Driver email" />
      <input id="password" type="password" placeholder="Password" />
      <button id="loginBtn">Login</button>
      <p id="loginError" class="error"></p>
    </section>

    <section id="trackerView" class="card hidden">
      <h1>Driver Tracker</h1>
      <p id="driverLine"></p>
      <div class="status" id="statusText">Idle</div>

      <button id="startBtn">Start Trip</button>
      <button id="stopBtn" class="danger hidden">Stop Trip</button>
      <button id="logoutBtn" class="secondary">Logout</button>

      <dl>
        <dt>Points</dt><dd id="pointCount">0</dd>
        <dt>Latitude</dt><dd id="lat">-</dd>
        <dt>Longitude</dt><dd id="lng">-</dd>
        <dt>Accuracy</dt><dd id="accuracy">-</dd>
      </dl>
    </section>
  </main>
`;

const loginView = document.querySelector("#loginView");
const trackerView = document.querySelector("#trackerView");
const loginError = document.querySelector("#loginError");
const statusText = document.querySelector("#statusText");
const pointCountEl = document.querySelector("#pointCount");

let pointCount = 0;

/**
 * Generates the common headers for authenticated API requests.
 * @returns {Object} Headers object containing Content-Type, Accept, and Authorization.
 */
function authHeaders() {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: `Bearer ${token}`
  };
}

/**
 * Performs an HTTP POST request using CapacitorHttp.
 * @param {string} path - The API endpoint path.
 * @param {Object} body - The request payload.
 * @returns {Promise<any>} The response data.
 * @throws {Error} If the response status is 400 or higher.
 */
async function post(path, body) {
  const options = {
    url: `${API_BASE}${path}`,
    headers: token ? authHeaders() : {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    data: body
  };

  const response = await CapacitorHttp.post(options);

  if (response.status >= 400) {
    throw new Error(typeof response.data === 'string' ? response.data : JSON.stringify(response.data));
  }

  return response.data;
}

/**
 * Performs an HTTP GET request using CapacitorHttp.
 * @param {string} path - The API endpoint path.
 * @returns {Promise<any>} The response data.
 * @throws {Error} If the response status is 400 or higher.
 */
async function get(path) {
  const options = {
    url: `${API_BASE}${path}`,
    headers: authHeaders()
  };

  const response = await CapacitorHttp.get(options);

  if (response.status >= 400) {
    throw new Error(typeof response.data === 'string' ? response.data : JSON.stringify(response.data));
  }

  return response.data;
}

/**
 * Updates the UI to show the tracker view and hides the login view.
 * @param {Object} driver - The driver profile information.
 */
function showTracker(driver) {
  loginView.classList.add("hidden");
  trackerView.classList.remove("hidden");
  document.querySelector("#driverLine").textContent =
    `${driver.name || "Driver"} · ${driver.email}`;
}

/**
 * Updates the UI to show the login view and hides the tracker view.
 */
function showLogin() {
  trackerView.classList.add("hidden");
  loginView.classList.remove("hidden");
}

/**
 * Attempts to restore a previous session by checking for a token and validating it.
 * Also checks for any active trips for the driver.
 * @returns {Promise<void>}
 */
async function restoreSession() {
  if (!token) {
    showLogin();
    return;
  }

  try {
    const driver = await get("/drivers/profile");
    showTracker(driver);

    const trip = await get("/drivers/activeTrip");
    if (trip && trip.ID) {
      currentTrip = trip;
      statusText.textContent = "Active trip restored";
    }
  } catch {
    localStorage.removeItem("driver_token");
    token = null;
    showLogin();
  }
}

/**
 * Records the current GPS position to the server for the active trip.
 * Updates the UI with the latest coordinates and point count.
 * @param {Object} position - The position object from Capacitor Geolocation.
 * @returns {Promise<void>}
 */
async function recordPosition(position) {
  if (!currentTrip || !currentTrip.ID) {
    return;
  }

  const coords = position.coords;

  const point = await post("/drivers/recordLocation", {
    tripId: currentTrip.ID,
    latitude: Number(coords.latitude.toFixed(6)),
    longitude: Number(coords.longitude.toFixed(6)),
    accuracy: coords.accuracy != null ? Number(coords.accuracy.toFixed(2)) : null,
    altitude: coords.altitude != null ? Number(coords.altitude.toFixed(2)) : null,
    speed: coords.speed != null ? Number(coords.speed.toFixed(2)) : null,
    heading: coords.heading != null ? Number(coords.heading.toFixed(2)) : null,
    recordedAt: new Date().toISOString(),
    source: "capacitor-geolocation"
  });

  pointCount += 1;
  pointCountEl.textContent = String(pointCount);
  document.querySelector("#lat").textContent = point.latitude;
  document.querySelector("#lng").textContent = point.longitude;
  document.querySelector("#accuracy").textContent =
    point.accuracy != null ? `${point.accuracy} m` : "-";

  statusText.textContent = "Tracking live";
}

// Handle driver login
document.querySelector("#loginBtn").addEventListener("click", async () => {
  loginError.textContent = "";

  try {
    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    const result = await post("/drivers/login", { email, password });
    token = result.token;
    localStorage.setItem("driver_token", token);
    showTracker(result.driver);
  } catch (error) {
    loginError.textContent = "Login failed. Check email and password.";
  }
});

// Start a new trip and begin watching the device's location
document.querySelector("#startBtn").addEventListener("click", async () => {
  try {
    await Geolocation.requestPermissions();

    currentTrip = await post("/drivers/start", {
      title: `Mobile Trip ${new Date().toLocaleString()}`
    });

    statusText.textContent = "Starting location tracking...";
    document.querySelector("#startBtn").classList.add("hidden");
    document.querySelector("#stopBtn").classList.remove("hidden");

    watchId = await Geolocation.watchPosition(
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 2000
      },
      async (position, error) => {
        if (error) {
          statusText.textContent = error.message || "Location error";
          return;
        }

        if (position) {
          try {
            await recordPosition(position);
          } catch {
            statusText.textContent = "Could not send current location";
          }
        }
      }
    );
  } catch {
    statusText.textContent = "Location permission denied";
  }
});

// Stop the current trip and clear the location watch
document.querySelector("#stopBtn").addEventListener("click", async () => {
  try {
    if (watchId) {
      await Geolocation.clearWatch({ id: watchId });
      watchId = null;
    }

    if (currentTrip) {
      currentTrip = await post("/drivers/stop", {
        tripId: currentTrip.ID
      });
    }

    statusText.textContent = "Trip stopped";
    document.querySelector("#stopBtn").classList.add("hidden");
    document.querySelector("#startBtn").classList.remove("hidden");
  } catch {
    statusText.textContent = "Could not stop trip";
  }
});

// Logout the driver, clearing session data and location tracking
document.querySelector("#logoutBtn").addEventListener("click", async () => {
  if (watchId) {
    await Geolocation.clearWatch({ id: watchId });
    watchId = null;
  }

  localStorage.removeItem("driver_token");
  token = null;
  currentTrip = null;
  showLogin();
});

restoreSession();