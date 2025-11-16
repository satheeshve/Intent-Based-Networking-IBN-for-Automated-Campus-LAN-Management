# System Architecture Documentation

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE LAYER                      │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐    │
│  │  Web Browser   │  │  REST Client   │  │  Mobile App    │    │
│  │  (Dashboard)   │  │  (API Access)  │  │  (Future)      │    │
│  └────────────────┘  └────────────────┘  └────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                            │ HTTPS/REST
┌─────────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Flask Web Server                       │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │  │
│  │  │    Auth     │  │   Intent     │  │   Monitoring   │  │  │
│  │  │   Service   │  │   Service    │  │    Service     │  │  │
│  │  └─────────────┘  └──────────────┘  └────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Intent Processing Engine                     │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │  │
│  │  │   Intent    │→ │   Policy     │→ │   YANG Model   │  │  │
│  │  │   Parser    │  │  Translator  │  │   Generator    │  │  │
│  │  └─────────────┘  └──────────────┘  └────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────────┐
│                  AUTOMATION & DEPLOYMENT LAYER                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Configuration Deployment Engine                 │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │  │
│  │  │  NETCONF    │  │  RESTCONF    │  │   Validation   │  │  │
│  │  │   Client    │  │   Client     │  │    Engine      │  │  │
│  │  └─────────────┘  └──────────────┘  └────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │ NETCONF/RESTCONF
┌─────────────────────────────────────────────────────────────────┐
│                    NETWORK INFRASTRUCTURE                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  Router  │  │  Core    │  │  Dist.   │  │  Access  │       │
│  │          │──│  Switch  │──│  Switch  │──│  Switch  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                          (Cisco DevNet Sandbox)                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Component Architecture

### 1. Frontend Layer

```
Frontend/
├── HTML5 (Structure)
│   └── index.html - Single Page Application
├── CSS3 (Presentation)
│   └── style.css - Glassmorphism design
└── JavaScript (Behavior)
    ├── app.js - Main application logic
    └── particles.js - Animated background

External Libraries:
├── D3.js - Network topology visualization
├── Chart.js - Real-time metrics charts
└── Font Awesome - Icons
```

**Responsibilities:**
- User authentication UI
- Intent input interface
- Network topology visualization
- Real-time monitoring dashboards
- Policy management interface

---

### 2. Backend Layer

```
Backend/
└── app.py (Flask Server)
    ├── Authentication Module
    │   ├── JWT token generation
    │   ├── Token validation
    │   └── Role-based access control
    │
    ├── Intent Processing Module
    │   ├── IntentParser class
    │   │   ├── Keyword extraction
    │   │   ├── Pattern matching
    │   │   └── Intent validation
    │   │
    │   └── PolicyTranslator class
    │       ├── ACL generation
    │       ├── QoS policy creation
    │       └── YANG model formatting
    │
    ├── API Endpoints
    │   ├── /api/login
    │   ├── /api/intent/submit
    │   ├── /api/intent/history
    │   ├── /api/network/topology
    │   ├── /api/network/devices
    │   ├── /api/network/vlans
    │   ├── /api/policies/deployed
    │   ├── /api/metrics/realtime
    │   └── /api/compliance/check
    │
    └── Data Models
        ├── Users
        ├── Network Devices
        ├── VLANs
        ├── Intent History
        └── Deployed Policies
```

---

## 🔄 Intent Processing Workflow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. USER INPUT                                               │
│    "Block social media for students"                        │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. INTENT PARSER                                            │
│    ┌─────────────────────────────────────────────────┐     │
│    │ Extract Keywords:                               │     │
│    │  • Action: "block"                              │     │
│    │  • Subject: "students" → VLAN 30                │     │
│    │  • Target: "social media"                       │     │
│    └─────────────────────────────────────────────────┘     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. POLICY TRANSLATOR                                        │
│    ┌─────────────────────────────────────────────────┐     │
│    │ Generate Configuration:                         │     │
│    │  • ACL Name: ACL_BLOCK_SOCIAL_MEDIA             │     │
│    │  • ACL Type: ipv4-acl                           │     │
│    │  • Rule: deny ip 10.30.0.0/24 any               │     │
│    │  • Apply to: VLAN 30 interfaces                 │     │
│    └─────────────────────────────────────────────────┘     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. YANG MODEL GENERATION                                    │
│    ┌─────────────────────────────────────────────────┐     │
│    │ <acl>                                           │     │
│    │   <name>ACL_BLOCK_SOCIAL_MEDIA</name>           │     │
│    │   <type>ipv4-acl</type>                         │     │
│    │   <rules>                                       │     │
│    │     <sequence>10</sequence>                     │     │
│    │     <action>deny</action>                       │     │
│    │     <source>10.30.0.0/24</source>               │     │
│    │   </rules>                                      │     │
│    │ </acl>                                          │     │
│    └─────────────────────────────────────────────────┘     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. NETCONF/RESTCONF DEPLOYMENT                              │
│    ┌─────────────────────────────────────────────────┐     │
│    │ Push configuration to network devices:          │     │
│    │  • Target: All switches in VLAN 30              │     │
│    │  • Protocol: RESTCONF                           │     │
│    │  • Method: PUT /restconf/data/acls              │     │
│    └─────────────────────────────────────────────────┘     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. VERIFICATION & FEEDBACK                                  │
│    ┌─────────────────────────────────────────────────┐     │
│    │ • Verify deployment success                     │     │
│    │ • Update intent history                         │     │
│    │ • Log for compliance audit                      │     │
│    │ • Return success to user                        │     │
│    └─────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Intent Parser Algorithm

```python
def parse_intent(intent_text):
    """
    Algorithm:
    1. Convert to lowercase
    2. Tokenize into words
    3. Match action keywords (block, allow, prioritize...)
    4. Match subject keywords (students, teachers, admin...)
    5. Match target keywords (social media, VoIP, servers...)
    6. Map subject to VLAN ID
    7. Return structured data
    """
    
    intent_lower = intent_text.lower()
    
    # Extract action
    actions = ['block', 'allow', 'deny', 'permit', 'prioritize']
    action = find_first_match(intent_lower, actions)
    
    # Extract subject (user group)
    subjects = ['student', 'teacher', 'admin', 'guest']
    subject = find_first_match(intent_lower, subjects)
    
    # Map to VLAN
    vlan_map = {
        'admin': 10,
        'teacher': 20,
        'student': 30,
        'server': 40,
        'guest': 50
    }
    vlan_id = vlan_map.get(subject)
    
    # Extract target
    targets = ['social media', 'voip', 'server', 'internet']
    target = find_first_match(intent_lower, targets)
    
    return {
        'action': action,
        'subject': subject,
        'target': target,
        'vlan_id': vlan_id
    }
```

---

## 🔐 Security Architecture

### Authentication Flow
```
User Login
    ↓
Credentials Validation
    ↓
JWT Token Generation (HS256)
    ↓
Token Storage (localStorage)
    ↓
Include in Authorization Header
    ↓
Server Validates Token
    ↓
Grant Access to Protected Endpoints
```

### Security Measures
- **JWT Tokens**: 24-hour expiration
- **Password Storage**: Plain text (demo only - use bcrypt in production)
- **CORS**: Enabled for cross-origin requests
- **Role-Based Access**: Admin, Operator, Viewer roles
- **Audit Logging**: All intents logged with timestamps

---

## 📡 Network Communication

### RESTCONF Example
```http
PUT /restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet2
Host: sandbox-iosxe.cisco.com
Authorization: Basic developer:C1sco12345
Content-Type: application/yang-data+xml

<interface>
  <name>GigabitEthernet2</name>
  <type>iana-if-type:ethernetCsmacd</type>
  <enabled>true</enabled>
  <ietf-ip:ipv4>
    <address>
      <ip>10.30.0.1</ip>
      <netmask>255.255.255.0</netmask>
    </address>
  </ietf-ip:ipv4>
</interface>
```

---

## 📈 Data Flow Diagrams

### Real-Time Monitoring Data Flow
```
Network Devices
    ↓ (SNMP/NETCONF)
Metrics Collection
    ↓
Data Aggregation
    ↓
API Endpoint (/api/metrics/realtime)
    ↓
Frontend Polling (every 3s)
    ↓
Chart.js Update
    ↓
Visual Display
```

### Topology Discovery
```
Static Configuration (Demo Mode)
    ↓
Device List + Link List
    ↓
API Endpoint (/api/network/topology)
    ↓
D3.js Force Simulation
    ↓
Interactive Visualization
```

---

## 🗄️ Data Models

### Intent Record
```json
{
  "id": 1,
  "intent": "Block social media for students",
  "parsed": {
    "action": "block",
    "subject": "students",
    "target": "social media",
    "vlan_id": 30
  },
  "config": {
    "acl": {...},
    "qos": {...}
  },
  "status": "deployed",
  "timestamp": "2025-11-16T10:30:00Z"
}
```

### Network Device
```json
{
  "id": "core-sw-01",
  "name": "Core Switch 1",
  "type": "switch",
  "ip": "10.0.0.1",
  "status": "active",
  "cpu": 45,
  "memory": 62
}
```

---

## 🔧 Deployment Architecture

### Development Setup
```
Localhost:5000
├── Flask Development Server
├── SQLite (Future: Database)
└── Static File Serving
```

### Production Recommendations
```
Cloud Infrastructure (Azure/AWS)
├── Load Balancer
├── App Servers (Docker containers)
├── Database (PostgreSQL)
├── Redis (Session cache)
├── Monitoring (Prometheus + Grafana)
└── CDN (Static assets)
```

---

## 📊 Performance Characteristics

| Metric | Value |
|--------|-------|
| API Response Time | < 100ms |
| Intent Processing | < 500ms |
| Topology Rendering | < 2s |
| Real-time Updates | 3s interval |
| Concurrent Users | 100+ (with scaling) |

---

## 🔮 Future Enhancements

1. **AI/ML Integration**
   - Natural Language Understanding (NLU)
   - Anomaly detection
   - Predictive analytics

2. **Multi-Vendor Support**
   - Juniper, Arista, HP support
   - Vendor-agnostic YANG models

3. **Advanced Features**
   - WebSocket real-time updates
   - Multi-tenancy
   - Advanced RBAC
   - Audit trail export

---

## 📚 Technology Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JS |
| Visualization | D3.js, Chart.js |
| Backend | Python 3, Flask |
| Data Format | YANG, JSON, XML |
| Protocols | NETCONF, RESTCONF, HTTP |
| Auth | JWT (HS256) |
| Network | Cisco IOS XE DevNet |

---

For implementation details, see:
- `backend/app.py` - Complete source code
- `API_DOCUMENTATION.md` - API reference
- `README.md` - Quick start guide
