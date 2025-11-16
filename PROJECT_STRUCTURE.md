# IBN Campus LAN Project Structure

```
NMS/
├── backend/
│   └── app.py                 # Flask server with intent parser & NETCONF logic
├── frontend/
│   ├── index.html             # Main UI
│   ├── css/
│   │   └── style.css          # Glassmorphism styling
│   └── js/
│       ├── app.js             # Main application logic
│       └── particles.js       # Animated background
├── requirements.txt           # Python dependencies
├── start_server.bat          # Windows startup script
├── README.md                 # Project documentation
├── CHANGELOG.md              # Version history
└── LICENSE                   # MIT License
```

## Features Implemented

### ✅ Backend
- Intent parser with NLP-style keyword extraction
- Policy translator (Intent → YANG configs)
- ACL and QoS rule generation
- RESTful API with JWT authentication
- Simulated NETCONF/RESTCONF deployment
- Real-time metrics generation

### ✅ Frontend
- **Login Screen**: Animated glassmorphism design
- **Intent Input**: Natural language with examples
- **Network Topology**: Interactive D3.js visualization
- **Policies Dashboard**: Deployed ACL/QoS policies
- **Real-time Monitoring**: Live charts with Chart.js
- **Compliance Checker**: Policy validation
- **VLAN Management**: Campus network segmentation
- **Particle Background**: Animated network visualization

### ✅ UI Effects
- Glassmorphism cards with backdrop blur
- Gradient animations
- Smooth transitions
- Toast notifications
- Responsive design
- Dark theme with neon accents

## Quick Start

1. Install dependencies: `pip install -r requirements.txt`
2. Run: `start_server.bat` (Windows) or `python backend/app.py` (Linux/Mac)
3. Open: `http://localhost:5000`
4. Login: `admin / admin123`

## Sample Intents

- "Block social media for students"
- "Allow teachers to access server VLAN"
- "Prioritize VoIP traffic"
- "Enable guest WiFi with bandwidth limit"

Enjoy your stunning IBN dashboard! 🚀
