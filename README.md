# 🚛 Fleet Driver Mobile

[![Capacitor](https://img.shields.io/badge/Capacitor-v8.3.4-blue.svg?logo=capacitor)](https://capacitorjs.com/)
[![Vite](https://img.shields.io/badge/Vite-v8.0.12-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E.svg?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A lightweight, high-performance mobile application for fleet drivers to track their trips and record real-time location data. Built with **Capacitor** and **Vite**, this app ensures efficient background tracking and seamless server synchronization.

---

## ✨ Features

- 🔐 **Secure Authentication**: Driver login with persistent sessions.
- 📍 **Real-time Tracking**: Accurate location monitoring using the `@capacitor/geolocation` plugin.
- 🚀 **Trip Management**: Easily start and stop trips with a single tap.
- 📊 **Live Stats**: Monitor current latitude, longitude, accuracy, and total recorded points in real-time.
- 📡 **Background Reliability**: Integrated with CapacitorHttp for robust API communication.
- 📱 **Native Performance**: Built to run natively on Android with optimized resource usage.

---

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+), CSS3, HTML5
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Native Bridge**: [Capacitor](https://capacitorjs.com/)
- **Plugins**:
  - `@capacitor/geolocation`: High-accuracy GPS tracking.
  - `@capacitor/core` & `@capacitor/http`: Native network requests.
- **Android Support**: Native Android integration folder.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/)
- [Android Studio](https://developer.android.com/studio) (for Android builds)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/fleet-driver-mobile.git
   cd fleet-driver-mobile
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Initialize Capacitor**:
   ```bash
   npx cap sync
   ```

### Development

Run the development server locally:
```bash
npm run dev
```

---

## 📱 Running on Android

### 1. Build the Project
First, compile the web assets:
```bash
npm run build
```

### 2. Sync with Android
Copy the web assets into the native Android project:
```bash
npx cap sync android
```

### 3. Launch the App
Run directly on a connected device:
```bash
npx cap run android
```
Or open the project in **Android Studio**:
```bash
npx cap open android
```

---

## 📂 Project Structure

```text
fleet-driver-mobile/
├── android/            # Native Android project files
├── src/                # Frontend source code
│   ├── main.js         # Core logic & tracking engine
│   ├── config.js       # API configurations
│   └── style.css       # App styling
├── public/             # Static assets
├── index.html          # Entry point
├── capacitor.config.json # Capacitor configuration
└── package.json        # Dependencies and scripts
```

---

## ⚙️ Configuration

The application communicates with a backend API. You can configure the API endpoint in `src/config.js`:

```javascript
export const API_BASE = "https://your-api-endpoint.com";
```

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---
*Made with ❤️ for Fleet Management*
