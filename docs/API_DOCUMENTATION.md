# IBN Campus LAN - API Documentation

## 🔌 REST API Reference

Base URL: `http://localhost:5000/api`

---

## Authentication

### POST `/login`
Authenticate user and receive JWT token.

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "admin",
  "username": "admin"
}
```

**Status Codes:**
- `200` - Success
- `401` - Invalid credentials

---

## Intent Management

### POST `/intent/submit`
Submit a natural language intent for processing and deployment.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "intent": "Block social media for students"
}
```

**Response:**
```json
{
  "success": true,
  "intent_id": 1,
  "parsed": {
    "original_intent": "Block social media for students",
    "action": "block",
    "subject": "students",
    "target": "social media",
    "vlan_id": 30,
    "parsed_successfully": true
  },
  "config": {
    "intent_id": 1,
    "timestamp": "2025-11-16T10:30:00.000Z",
    "acl": {
      "acl_name": "ACL_BLOCK_SOCIAL_MEDIA",
      "acl_type": "ipv4-acl",
      "rules": [
        {
          "sequence": 10,
          "action": "deny",
          "protocol": "ip",
          "source": "10.30.0.0/24",
          "destination": "any"
        }
      ]
    },
    "qos": null,
    "vlan_id": 30
  },
  "message": "Intent deployed successfully!"
}
```

**Status Codes:**
- `200` - Intent processed successfully
- `400` - Could not parse intent
- `401` - Unauthorized

---

### GET `/intent/history`
Retrieve all submitted intents.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "intent": "Block social media for students",
      "parsed": { ... },
      "config": { ... },
      "status": "deployed",
      "timestamp": "2025-11-16T10:30:00.000Z"
    }
  ]
}
```

---

## Network Topology

### GET `/network/topology`
Get network devices and links for topology visualization.

**Response:**
```json
{
  "success": true,
  "nodes": [
    {
      "id": "core-sw-01",
      "name": "Core Switch 1",
      "type": "switch",
      "ip": "10.0.0.1",
      "status": "active",
      "cpu": 45,
      "memory": 62
    }
  ],
  "links": [
    {
      "source": "router-01",
      "target": "core-sw-01",
      "bandwidth": "10G",
      "utilization": 45
    }
  ]
}
```

---

### GET `/network/devices`
Get list of all network devices.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "core-sw-01",
      "name": "Core Switch 1",
      "type": "switch",
      "ip": "10.0.0.1",
      "status": "active",
      "cpu": 45,
      "memory": 62
    }
  ]
}
```

---

### GET `/network/vlans`
Get all VLANs in the campus network.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 10,
      "name": "Admin",
      "subnet": "10.10.0.0/24",
      "devices": 25
    },
    {
      "id": 20,
      "name": "Teachers",
      "subnet": "10.20.0.0/24",
      "devices": 150
    },
    {
      "id": 30,
      "name": "Students",
      "subnet": "10.30.0.0/24",
      "devices": 1200
    }
  ]
}
```

---

## Policy Management

### GET `/policies/deployed`
Get all deployed policies.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "intent_id": 1,
      "timestamp": "2025-11-16T10:30:00.000Z",
      "acl": {
        "acl_name": "ACL_BLOCK_SOCIAL_MEDIA",
        "acl_type": "ipv4-acl",
        "rules": [...]
      },
      "qos": null,
      "vlan_id": 30
    }
  ]
}
```

---

## Monitoring

### GET `/metrics/realtime`
Get real-time network metrics.

**Response:**
```json
{
  "success": true,
  "data": {
    "timestamp": "2025-11-16T10:30:00.000Z",
    "total_bandwidth": 8750,
    "active_flows": 2150,
    "packet_loss": 0.23,
    "avg_latency": 15,
    "policies_active": 5
  }
}
```

---

## Compliance

### GET `/compliance/check`
Check policy compliance status.

**Response:**
```json
{
  "success": true,
  "data": {
    "total_policies": 5,
    "compliant": 5,
    "violations": 0,
    "compliance_rate": 100.0,
    "last_check": "2025-11-16T10:30:00.000Z"
  }
}
```

---

## Intent Examples

### Supported Intent Patterns

1. **Blocking Access**
   - "Block social media for students"
   - "Deny YouTube for student VLAN"
   - "Block Facebook for guests"

2. **Allowing Access**
   - "Allow teachers to access server VLAN"
   - "Permit admin to access all networks"

3. **Traffic Prioritization**
   - "Prioritize VoIP traffic"
   - "Prioritize video for teachers"

4. **Bandwidth Management**
   - "Limit bandwidth for guest WiFi"
   - "Enable guest WiFi with bandwidth limit"

---

## Intent Parser Keywords

### Actions
`block`, `allow`, `deny`, `permit`, `prioritize`, `limit`, `enable`, `disable`

### Subjects (User Groups)
`student`, `students`, `teacher`, `teachers`, `admin`, `admins`, `guest`, `guests`

### Targets (Resources)
`social media`, `facebook`, `instagram`, `youtube`, `voip`, `video`, `server`, `internet`, `wifi`, `network`

### VLAN Mapping
- Admin: VLAN 10
- Teachers: VLAN 20
- Students: VLAN 30
- Servers: VLAN 40
- Guest: VLAN 50

---

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request (invalid intent or missing data) |
| 401 | Unauthorized (invalid or missing token) |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## YANG Configuration Structure

Example ACL configuration in YANG format:

```xml
<acl>
  <name>ACL_BLOCK_SOCIAL_MEDIA</name>
  <type>ipv4-acl</type>
  <rules>
    <rule>
      <sequence>10</sequence>
      <action>deny</action>
      <protocol>ip</protocol>
      <source>10.30.0.0/24</source>
      <destination>any</destination>
    </rule>
  </rules>
</acl>
```

---

## Testing with cURL

### Login
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Submit Intent
```bash
curl -X POST http://localhost:5000/api/intent/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"intent":"Block social media for students"}'
```

### Get Topology
```bash
curl http://localhost:5000/api/network/topology
```

---

## WebSocket Support (Future Enhancement)

Currently not implemented, but planned for real-time updates:
- Live metrics streaming
- Topology change notifications
- Policy deployment status

---

## Rate Limiting

Currently no rate limiting. For production:
- Recommended: 100 requests/minute per user
- Intent submissions: 10/minute

---

## Authentication Flow

1. User submits credentials to `/api/login`
2. Server validates and returns JWT token (valid 24 hours)
3. Client stores token (localStorage)
4. Client includes token in `Authorization` header for protected endpoints
5. Server validates token on each request

---

## Best Practices

1. **Always use HTTPS in production**
2. **Store tokens securely** (not in console.log)
3. **Handle token expiration** (refresh or re-login)
4. **Validate intent text** before submission
5. **Monitor API response times**
6. **Log all intent submissions** for audit

---

For more information, see:
- `README.md` - Project overview
- `NON_TECHNICAL_GUIDE.md` - User guide
- `backend/app.py` - Implementation details
