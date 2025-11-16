# RESTCONF API Examples for IBN System

## Testing with Cisco DevNet Sandbox

### Sandbox Information
- **URL**: `https://sandbox-iosxe-latest-1.cisco.com`
- **Username**: `developer`
- **Password**: `C1sco12345`
- **RESTCONF Base**: `/restconf/data/`

---

## Example 1: Deploy ACL Configuration

### RESTCONF Request
```http
PUT /restconf/data/ietf-access-control-list:acls/acl=ACL_BLOCK_SOCIAL_MEDIA,ipv4-acl-type HTTP/1.1
Host: sandbox-iosxe-latest-1.cisco.com
Authorization: Basic ZGV2ZWxvcGVyOkMxc2NvMTIzNDU=
Content-Type: application/yang-data+xml
Accept: application/yang-data+xml

<?xml version="1.0"?>
<acl xmlns="urn:ietf:params:xml:ns:yang:ietf-access-control-list">
  <name>ACL_BLOCK_SOCIAL_MEDIA</name>
  <type>ipv4-acl-type</type>
  <aces>
    <ace>
      <name>DENY_FACEBOOK</name>
      <matches>
        <ipv4>
          <source-ipv4-network>10.30.0.0/24</source-ipv4-network>
          <destination-ipv4-network>157.240.0.0/16</destination-ipv4-network>
        </ipv4>
      </matches>
      <actions>
        <forwarding>drop</forwarding>
      </actions>
    </ace>
  </aces>
</acl>
```

### Python Example
```python
import requests
import xml.etree.ElementTree as ET
from requests.auth import HTTPBasicAuth

# Cisco DevNet Sandbox credentials
url = "https://sandbox-iosxe-latest-1.cisco.com/restconf/data/ietf-access-control-list:acls"
username = "developer"
password = "C1sco12345"

# ACL configuration
acl_config = """
<acl xmlns="urn:ietf:params:xml:ns:yang:ietf-access-control-list">
  <name>ACL_BLOCK_SOCIAL_MEDIA</name>
  <type>ipv4-acl-type</type>
  <aces>
    <ace>
      <name>DENY_FACEBOOK</name>
      <matches>
        <ipv4>
          <source-ipv4-network>10.30.0.0/24</source-ipv4-network>
          <destination-ipv4-network>157.240.0.0/16</destination-ipv4-network>
        </ipv4>
      </matches>
      <actions>
        <forwarding>drop</forwarding>
      </actions>
    </ace>
  </aces>
</acl>
"""

headers = {
    "Content-Type": "application/yang-data+xml",
    "Accept": "application/yang-data+xml"
}

response = requests.put(
    url,
    auth=HTTPBasicAuth(username, password),
    headers=headers,
    data=acl_config,
    verify=False
)

print(f"Status Code: {response.status_code}")
print(f"Response: {response.text}")
```

---

## Example 2: Configure VLAN Interface

### RESTCONF Request
```http
PUT /restconf/data/ietf-interfaces:interfaces/interface=Vlan30 HTTP/1.1
Host: sandbox-iosxe-latest-1.cisco.com
Authorization: Basic ZGV2ZWxvcGVyOkMxc2NvMTIzNDU=
Content-Type: application/yang-data+json

{
  "ietf-interfaces:interface": {
    "name": "Vlan30",
    "description": "Student Network VLAN",
    "type": "iana-if-type:l3ipvlan",
    "enabled": true,
    "ietf-ip:ipv4": {
      "address": [
        {
          "ip": "10.30.0.1",
          "netmask": "255.255.255.0"
        }
      ]
    }
  }
}
```

### cURL Example
```bash
curl -X PUT \
  https://sandbox-iosxe-latest-1.cisco.com/restconf/data/ietf-interfaces:interfaces/interface=Vlan30 \
  -u developer:C1sco12345 \
  -H "Content-Type: application/yang-data+json" \
  -H "Accept: application/yang-data+json" \
  -d '{
    "ietf-interfaces:interface": {
      "name": "Vlan30",
      "description": "Student Network VLAN",
      "type": "iana-if-type:l3ipvlan",
      "enabled": true,
      "ietf-ip:ipv4": {
        "address": [{
          "ip": "10.30.0.1",
          "netmask": "255.255.255.0"
        }]
      }
    }
  }' \
  --insecure
```

---

## Example 3: Apply QoS Policy

### RESTCONF Request (JSON)
```http
PUT /restconf/data/Cisco-IOS-XE-policy:policy-maps HTTP/1.1
Host: sandbox-iosxe-latest-1.cisco.com
Authorization: Basic ZGV2ZWxvcGVyOkMxc2NvMTIzNDU=
Content-Type: application/yang-data+json

{
  "Cisco-IOS-XE-policy:policy-map": {
    "name": "PRIORITIZE_VOIP",
    "class": [
      {
        "name": "VOIP_TRAFFIC",
        "action-list": [
          {
            "action-type": "set",
            "set": {
              "dscp": {
                "dscp-val": "ef"
              }
            }
          },
          {
            "action-type": "priority",
            "priority": {
              "level": 1,
              "percent": 30
            }
          }
        ]
      }
    ]
  }
}
```

---

## Example 4: Get Interface Status

### RESTCONF Request
```http
GET /restconf/data/ietf-interfaces:interfaces HTTP/1.1
Host: sandbox-iosxe-latest-1.cisco.com
Authorization: Basic ZGV2ZWxvcGVyOkMxc2NvMTIzNDU=
Accept: application/yang-data+json
```

### Python Example
```python
import requests
from requests.auth import HTTPBasicAuth
import json

url = "https://sandbox-iosxe-latest-1.cisco.com/restconf/data/ietf-interfaces:interfaces"
username = "developer"
password = "C1sco12345"

headers = {
    "Accept": "application/yang-data+json"
}

response = requests.get(
    url,
    auth=HTTPBasicAuth(username, password),
    headers=headers,
    verify=False
)

if response.status_code == 200:
    interfaces = response.json()
    print(json.dumps(interfaces, indent=2))
else:
    print(f"Error: {response.status_code}")
```

---

## Example 5: NETCONF Configuration (Alternative)

### Using ncclient Library
```python
from ncclient import manager
import xml.etree.ElementTree as ET

# Connection parameters
device = {
    'host': 'sandbox-iosxe-latest-1.cisco.com',
    'port': 830,
    'username': 'developer',
    'password': 'C1sco12345',
    'hostkey_verify': False
}

# ACL configuration
acl_config = """
<config>
  <native xmlns="http://cisco.com/ns/yang/Cisco-IOS-XE-native">
    <ip>
      <access-list>
        <extended xmlns="http://cisco.com/ns/yang/Cisco-IOS-XE-acl">
          <name>ACL_BLOCK_SOCIAL_MEDIA</name>
          <access-list-seq-rule>
            <sequence>10</sequence>
            <ace-rule>
              <action>deny</action>
              <protocol>ip</protocol>
              <ipv4-address>10.30.0.0</ipv4-address>
              <mask>0.0.0.255</mask>
              <dst-any/>
            </ace-rule>
          </access-list-seq-rule>
        </extended>
      </access-list>
    </ip>
  </native>
</config>
"""

# Connect and configure
with manager.connect(**device) as m:
    response = m.edit_config(target='running', config=acl_config)
    print(response)
```

---

## Example 6: Verify Deployment

### Check ACL Status
```http
GET /restconf/data/ietf-access-control-list:acls/acl=ACL_BLOCK_SOCIAL_MEDIA,ipv4-acl-type HTTP/1.1
Host: sandbox-iosxe-latest-1.cisco.com
Authorization: Basic ZGV2ZWxvcGVyOkMxc2NvMTIzNDU=
Accept: application/yang-data+json
```

### Expected Response
```json
{
  "ietf-access-control-list:acl": {
    "name": "ACL_BLOCK_SOCIAL_MEDIA",
    "type": "ipv4-acl-type",
    "aces": {
      "ace": [
        {
          "name": "DENY_FACEBOOK",
          "matches": {
            "ipv4": {
              "source-ipv4-network": "10.30.0.0/24",
              "destination-ipv4-network": "157.240.0.0/16"
            }
          },
          "actions": {
            "forwarding": "drop"
          }
        }
      ]
    }
  }
}
```

---

## Testing Checklist

- [ ] Test basic authentication
- [ ] Deploy ACL configuration
- [ ] Configure VLAN interfaces
- [ ] Apply QoS policies
- [ ] Verify configurations
- [ ] Check interface status
- [ ] Monitor changes
- [ ] Rollback if needed

---

## Troubleshooting

### Error: 401 Unauthorized
- Check credentials (developer/C1sco12345)
- Verify Authorization header

### Error: 400 Bad Request
- Validate XML/JSON syntax
- Check YANG model structure
- Verify namespace URIs

### Error: 409 Conflict
- Resource already exists
- Use PATCH instead of PUT
- Delete existing configuration first

### Error: SSL Certificate
- Use `verify=False` in Python
- Use `--insecure` in cURL

---

## Additional Resources

- [Cisco DevNet Sandbox](https://devnetsandbox.cisco.com/)
- [YANG Model Repository](https://github.com/YangModels/yang)
- [RESTCONF RFC 8040](https://tools.ietf.org/html/rfc8040)
- [NETCONF RFC 6241](https://tools.ietf.org/html/rfc6241)
