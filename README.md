# 🏛️ Karnataka Census 2011 Chatbot

An AI-powered, bilingual (English/Kannada) chatbot for exploring Karnataka's Census 2011 data. Built with React, Vite, and Google Gemini AI.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.3-61dafb.svg)
![Vite](https://img.shields.io/badge/Vite-5.4-646cff.svg)
![PWA](https://img.shields.io/badge/PWA-Ready-5a0fc8.svg)

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI-Powered** | Google Gemini 2.5 Flash for intelligent responses |
| 🌐 **Bilingual** | Full support for English and Kannada (ಕನ್ನಡ) |
| 📱 **PWA Ready** | Install as mobile app on Android/iOS |
| 🔌 **Offline Mode** | Works without internet using local NLP |
| 📊 **Rich Data** | 30 districts + state data with demographics |
| 🎨 **Modern UI** | Dark theme with glassmorphism design |

## � Screenshots

<details>
<summary>Click to view screenshots</summary>

### English Interface
- Clean chat interface with quick action buttons
- Settings panel with Gemini AI toggle

### Kannada Interface  
- Full Kannada UI with ಕನ್ನಡ responses
- Same features, localized experience

</details>

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Google Gemini API Key (free from [Google AI Studio](https://makersuite.google.com/app/apikey))

### Installation

```bash
# Clone the repository
git clone https://github.com/HSSHREYAS/chatbot.git
cd chatbot

# Install dependencies
npm install

# Create .env file with your API key
echo "GOOGLE_API_KEY=your_gemini_api_key_here" > .env

# Start the application
npm start
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001

### Run on Mobile (Same WiFi)

```bash
npm run dev -- --host
```
Then open the Network URL on your phone's browser.

## 📱 Install as Mobile App (PWA)

1. Open the app in Chrome on your phone
2. Tap ⋮ menu → "Add to Home Screen"
3. The app icon appears on your home screen!

## 🗣️ Sample Queries

| Query Type | English | Kannada |
|------------|---------|---------|
| Population | "Population of Bangalore" | "ಬೆಂಗಳೂರಿನ ಜನಸಂಖ್ಯೆ" |
| Comparison | "Compare Dharwad and Mysore" | "ಧಾರವಾಡ ಮತ್ತು ಮೈಸೂರು ಹೋಲಿಸಿ" |
| Superlative | "Highest literacy district?" | "ಅತ್ಯಧಿಕ ಸಾಕ್ಷರತಾ ದರ ಯಾವ ಜಿಲ್ಲೆ?" |
| Rural/Urban | "Rural vs urban in Karnataka" | "ಗ್ರಾಮೀಣ ಮತ್ತು ನಗರ ಜನಸಂಖ್ಯೆ" |

## 📊 Data Coverage

**Source**: Census of India 2011  
**State**: Karnataka  
**Records**: 93 (30 districts × 3 area types + state)

### Metrics Available
- Population (Total, Male, Female)
- Literacy Rate
- Sex Ratio
- SC/ST Population
- Households
- Workers (Cultivators, Agricultural Labourers)
- Children (0-6 years)

### Districts Covered
Bangalore Urban, Bangalore Rural, Mysore, Belgaum, Dharwad, Mangalore, Hubli, Shimoga, Tumkur, Bellary, Gulbarga, Bijapur, Raichur, Hassan, Mandya, Kolar, Chikmagalur, Udupi, Kodagu, Chamarajanagar, and more.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 5, CSS3 |
| AI | Google Gemini 2.5 Flash |
| Search | Fuse.js (fuzzy search) |
| Backend | Express.js (API proxy) |
| PWA | Service Worker, Web Manifest |

## 📁 Project Structure

```
project/
├── public/
│   ├── icons/          # PWA icons
│   ├── manifest.json   # PWA manifest
│   └── sw.js           # Service worker
├── src/
│   ├── components/
│   │   ├── ChatBot.jsx     # Main chat UI
│   │   ├── ChatBot.css     # Styles
│   │   ├── CensusChart.jsx # Chart.js visualizations
│   │   └── QuickActions.jsx# Quick query buttons
│   ├── utils/
│   │   ├── nlp.js      # Bilingual NLP engine
│   │   ├── search.js   # Fuse.js search
│   │   ├── api.js      # Gemini API client
│   │   └── translations.js # Kannada translations
│   └── data/
│       └── karnataka_census_2011.json
├── scripts/
│   └── convert-xls.js  # XLS to JSON converter
├── server.js           # Express backend
├── data.xls            # Source census data
└── .env                # API keys (not tracked)
```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_API_KEY` | Gemini API key | Yes (for AI mode) |
| `PORT` | Backend port (default: 3001) | No |

### Offline Mode

The chatbot works fully offline using:
- Pre-loaded census data (JSON)
- Rule-based NLP with bilingual support
- Fuse.js for fuzzy district name matching

No API key required for offline mode!

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

Output in `dist/` folder.

### Deploy to Netlify (Free)

```bash
# Option 1: CLI
npx netlify deploy --prod --dir=dist

# Option 2: Drag & drop
# Go to app.netlify.com → Deploy manually → Drop dist folder
```

### Deploy to Vercel

```bash
npx vercel --prod
```

> **Note**: Deployed frontend works in offline mode only. For Gemini AI, you need a backend server.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## � Acknowledgments

- [Census of India](https://censusindia.gov.in/) for the data
- [Karnataka Census Portal](https://karnataka.census.gov.in/) for resources
- [Google Gemini](https://ai.google.dev/) for AI capabilities

## 📞 Contact

**Author**: HSSHREYAS  
**GitHub**: [@HSSHREYAS](https://github.com/HSSHREYAS)

---

<p align="center">
  Made with ❤️ for Karnataka
</p>
