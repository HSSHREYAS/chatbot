# Karnataka Census 2011 Chatbot

An AI-powered chatbot for exploring Karnataka Census 2011 demographic data. Features both **offline mode** (local retrieval using Fuse.js) and **online mode** (Google Gemini AI integration).

![Karnataka Census Chatbot](./screenshot.png)

## ✨ Features

- 🔍 **Smart Local Search**: Fuse.js-powered fuzzy search across census data
- 🤖 **AI Integration**: Optional Google Gemini AI for enhanced responses
- 🎨 **Premium UI**: Modern dark theme with glassmorphism effects
- 📊 **Data Visualization**: Population, literacy, and demographic metrics
- 🔒 **Privacy First**: Works completely offline without API keys
- 📱 **Responsive**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone or navigate to project
cd project

# Install dependencies
npm install
```

### Running Offline (No API Key Required)

```bash
# Start only the frontend (offline mode)
npm run dev
```

Open http://localhost:5173 in your browser.

### Running with Gemini AI

1. **Get your API Key**:
   - Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create an API key

2. **Configure environment**:
   ```bash
   # Create .env file in project root
   echo "GOOGLE_API_KEY=your_api_key_here" > .env
   ```

3. **Start both frontend and backend**:
   ```bash
   npm start
   ```

4. In the chatbot UI, click **Settings** (gear icon) and enable **Gemini AI**

## 📁 Project Structure

```
project/
├── src/
│   ├── components/
│   │   ├── ChatBot.jsx      # Main chatbot component
│   │   └── ChatBot.css      # Chatbot styles
│   ├── data/
│   │   └── karnataka_sample_2011.json  # Census dataset
│   ├── utils/
│   │   ├── search.js        # Fuse.js search utilities
│   │   ├── nlp.js           # NER and intent detection
│   │   └── api.js           # Gemini API client
│   ├── App.jsx              # Root component
│   ├── App.css              # Global styles
│   └── main.jsx             # Entry point
├── server.js                 # Express backend for Gemini proxy
├── package.json
├── vite.config.js
└── README.md
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Google AI Studio API Key (recommended)
GOOGLE_API_KEY=your_api_key_here

# OR for Vertex AI (enterprise):
# GOOGLE_PROJECT_ID=your-project-id
# GOOGLE_LOCATION=us-central1

# Optional: Gemini model (default: gemini-1.5-flash)
GEMINI_MODEL=gemini-1.5-flash

# Server port (default: 3001)
PORT=3001
```

### Replacing the Dataset

The census data is in `src/data/karnataka_sample_2011.json`. To use your own data:

1. **From CSV**: Convert your CSV to JSON with this structure:
   ```json
   [
     {
       "id": 1,
       "district": "District Name",
       "taluk": "Taluk Name",
       "year": 2011,
       "population": 1000000,
       "male_population": 500000,
       "female_population": 500000,
       "households": 250000,
       "literacy_rate": 75.5,
       "male_literacy": 82.0,
       "female_literacy": 68.5,
       "sex_ratio": 950,
       "area_sq_km": 5000,
       "density_per_sq_km": 200
     }
   ]
   ```

2. **Update NLP patterns**: Add district names to `KARNATAKA_DISTRICTS` in `src/utils/nlp.js`

3. **Restart the development server**

## 💬 Sample Queries

Try these example queries:

| Query | Expected Output |
|-------|-----------------|
| "What is the population of Bangalore?" | Population statistics for Bangalore Urban district |
| "Show literacy rate in Mysore" | Literacy rate breakdown for Mysore |
| "Compare Belgaum and Dharwad" | Side-by-side comparison table |
| "Which district has highest sex ratio?" | Udupi with 1093 females per 1000 males |
| "List all districts by density" | Ranked list by population density |
| "How many households in Mangalore?" | Household count for Dakshina Kannada |

## 🛠️ API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and Gemini configuration.

### Gemini Proxy
```
POST /api/gemini
Content-Type: application/json

{
  "prompt": "What is the population of Bangalore?",
  "retrievedFacts": [
    { "district": "Bangalore Urban", "population": 9621551, ... }
  ]
}
```
Forwards request to Gemini with census context.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                          │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐    │
│  │  ChatBot    │  │  Fuse.js    │  │  Rule-based NLP  │    │
│  │  Component  │──│  Search     │──│  (NER/Intent)    │    │
│  └─────────────┘  └─────────────┘  └──────────────────┘    │
│         │                                                   │
│         │ (if Gemini enabled)                              │
│         ▼                                                   │
│  ┌─────────────────┐                                       │
│  │  API Service    │                                       │
│  └────────┬────────┘                                       │
└───────────┼─────────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────────────────┐
│                   Express Backend                          │
│  ┌──────────────┐      ┌─────────────────┐                │
│  │ /api/gemini  │─────▶│  Google Gemini  │                │
│  └──────────────┘      │  AI API         │                │
│                        └─────────────────┘                │
└───────────────────────────────────────────────────────────┘
```

## 📝 License

MIT License - feel free to use this project as a starting point for your own applications.

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.
