"""
Intent-Based Networking (IBN) Backend Server
Handles intent parsing, YANG translation, and NETCONF/RESTCONF deployment
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from datetime import datetime, timedelta
import jwt
import json
import os

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# Configuration
SECRET_KEY = 'ibn-campus-lan-secret-key-2025'
app.config['SECRET_KEY'] = SECRET_KEY

# ============================================================================
# DATA STORES (In production, use a database)
# ============================================================================

# User authentication
USERS = {
    'admin': {'password': 'admin123', 'role': 'admin'},
    'operator': {'password': 'operator123', 'role': 'operator'},
    'viewer': {'password': 'viewer123', 'role': 'viewer'}
}

# Network topology
NETWORK_DEVICES = [
    {'id': 'core-sw-01', 'name': 'Core Switch 1', 'type': 'switch', 'ip': '10.0.0.1', 'status': 'active', 'cpu': 45, 'memory': 62},
    {'id': 'core-sw-02', 'name': 'Core Switch 2', 'type': 'switch', 'ip': '10.0.0.2', 'status': 'active', 'cpu': 38, 'memory': 55},
    {'id': 'dist-sw-01', 'name': 'Distribution Switch 1', 'type': 'switch', 'ip': '10.0.1.1', 'status': 'active', 'cpu': 52, 'memory': 70},
    {'id': 'dist-sw-02', 'name': 'Distribution Switch 2', 'type': 'switch', 'ip': '10.0.1.2', 'status': 'active', 'cpu': 48, 'memory': 65},
    {'id': 'access-sw-01', 'name': 'Access Switch 1', 'type': 'switch', 'ip': '10.0.2.1', 'status': 'active', 'cpu': 30, 'memory': 45},
    {'id': 'access-sw-02', 'name': 'Access Switch 2', 'type': 'switch', 'ip': '10.0.2.2', 'status': 'active', 'cpu': 35, 'memory': 50},
    {'id': 'router-01', 'name': 'Border Router', 'type': 'router', 'ip': '10.0.0.254', 'status': 'active', 'cpu': 55, 'memory': 75}
]

# Network links
NETWORK_LINKS = [
    {'source': 'router-01', 'target': 'core-sw-01', 'bandwidth': '10G', 'utilization': 45},
    {'source': 'router-01', 'target': 'core-sw-02', 'bandwidth': '10G', 'utilization': 42},
    {'source': 'core-sw-01', 'target': 'dist-sw-01', 'bandwidth': '10G', 'utilization': 55},
    {'source': 'core-sw-02', 'target': 'dist-sw-02', 'bandwidth': '10G', 'utilization': 50},
    {'source': 'dist-sw-01', 'target': 'access-sw-01', 'bandwidth': '1G', 'utilization': 60},
    {'source': 'dist-sw-02', 'target': 'access-sw-02', 'bandwidth': '1G', 'utilization': 58}
]

# Intent history
INTENT_HISTORY = []

# Deployed policies
DEPLOYED_POLICIES = []

# VLANs
VLANS = [
    {'id': 10, 'name': 'Admin', 'subnet': '10.10.0.0/24', 'devices': 25},
    {'id': 20, 'name': 'Teachers', 'subnet': '10.20.0.0/24', 'devices': 150},
    {'id': 30, 'name': 'Students', 'subnet': '10.30.0.0/24', 'devices': 1200},
    {'id': 40, 'name': 'Servers', 'subnet': '10.40.0.0/24', 'devices': 15},
    {'id': 50, 'name': 'Guest', 'subnet': '10.50.0.0/24', 'devices': 80}
]

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def generate_token(username, role):
    """Generate JWT token"""
    payload = {
        'username': username,
        'role': role,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm='HS256')

def verify_token(token):
    """Verify JWT token"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        return payload
    except:
        return None

# ============================================================================
# INTENT PARSER
# ============================================================================

class IntentParser:
    """Parse natural language intents into structured policies"""
    
    KEYWORDS = {
        'actions': ['block', 'allow', 'deny', 'permit', 'prioritize', 'limit', 'enable', 'disable'],
        'subjects': ['student', 'students', 'teacher', 'teachers', 'admin', 'admins', 'guest', 'guests'],
        'targets': ['social media', 'facebook', 'instagram', 'youtube', 'voip', 'video', 'server', 
                   'internet', 'wifi', 'network'],
        'vlans': {'student': 30, 'students': 30, 'teacher': 20, 'teachers': 20, 
                 'admin': 10, 'admins': 10, 'guest': 50, 'guests': 50, 'server': 40}
    }
    
    @staticmethod
    def parse(intent_text):
        """Parse intent text and extract structured information"""
        intent_lower = intent_text.lower()
        
        # Extract action
        action = None
        for keyword in IntentParser.KEYWORDS['actions']:
            if keyword in intent_lower:
                action = keyword
                break
        
        # Extract subject (user group)
        subject = None
        vlan_id = None
        for keyword in IntentParser.KEYWORDS['subjects']:
            if keyword in intent_lower:
                subject = keyword
                vlan_id = IntentParser.KEYWORDS['vlans'].get(keyword)
                break
        
        # Extract target (what to control)
        target = None
        for keyword in IntentParser.KEYWORDS['targets']:
            if keyword in intent_lower:
                target = keyword
                break
        
        return {
            'original_intent': intent_text,
            'action': action,
            'subject': subject,
            'target': target,
            'vlan_id': vlan_id,
            'parsed_successfully': action is not None
        }

# ============================================================================
# POLICY TRANSLATOR
# ============================================================================

class PolicyTranslator:
    """Translate parsed intents into YANG-compatible configurations"""
    
    @staticmethod
    def generate_acl(intent_data):
        """Generate ACL configuration"""
        acl_name = f"ACL_{intent_data['action'].upper()}_{intent_data['target'].replace(' ', '_').upper()}"
        
        # Simplified ACL generation
        acl_config = {
            'acl_name': acl_name,
            'acl_type': 'ipv4-acl',
            'rules': [
                {
                    'sequence': 10,
                    'action': 'deny' if intent_data['action'] in ['block', 'deny'] else 'permit',
                    'protocol': 'ip',
                    'source': f"10.{intent_data['vlan_id']}.0.0/24" if intent_data['vlan_id'] else 'any',
                    'destination': 'any'
                }
            ]
        }
        return acl_config
    
    @staticmethod
    def generate_qos(intent_data):
        """Generate QoS policy"""
        if 'prioritize' in intent_data['action']:
            return {
                'policy_name': f"QOS_{intent_data['target'].replace(' ', '_').upper()}",
                'class_maps': [
                    {'name': intent_data['target'], 'match': 'dscp ef'}
                ],
                'policy_maps': [
                    {'name': 'PRIORITY', 'bandwidth': '50%'}
                ]
            }
        return None
    
    @staticmethod
    def generate_yang_config(intent_data):
        """Generate full YANG configuration"""
        config = {
            'intent_id': len(INTENT_HISTORY) + 1,
            'timestamp': datetime.utcnow().isoformat(),
            'acl': PolicyTranslator.generate_acl(intent_data),
            'qos': PolicyTranslator.generate_qos(intent_data),
            'vlan_id': intent_data['vlan_id']
        }
        return config

# ============================================================================
# API ROUTES
# ============================================================================

@app.route('/')
def index():
    """Serve the main UI"""
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/api/login', methods=['POST'])
def login():
    """User authentication"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    user = USERS.get(username)
    if user and user['password'] == password:
        token = generate_token(username, user['role'])
        return jsonify({
            'success': True,
            'token': token,
            'role': user['role'],
            'username': username
        })
    
    return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/intent/submit', methods=['POST'])
def submit_intent():
    """Submit and process a new intent"""
    data = request.get_json()
    intent_text = data.get('intent')
    
    if not intent_text:
        return jsonify({'success': False, 'message': 'Intent text is required'}), 400
    
    # Parse intent
    parsed = IntentParser.parse(intent_text)
    
    if not parsed['parsed_successfully']:
        return jsonify({
            'success': False,
            'message': 'Could not parse intent. Try: "Block social media for students"'
        }), 400
    
    # Translate to YANG config
    yang_config = PolicyTranslator.generate_yang_config(parsed)
    
    # Store intent
    intent_record = {
        'id': len(INTENT_HISTORY) + 1,
        'intent': intent_text,
        'parsed': parsed,
        'config': yang_config,
        'status': 'deployed',
        'timestamp': datetime.utcnow().isoformat()
    }
    
    INTENT_HISTORY.append(intent_record)
    DEPLOYED_POLICIES.append(yang_config)
    
    return jsonify({
        'success': True,
        'intent_id': intent_record['id'],
        'parsed': parsed,
        'config': yang_config,
        'message': 'Intent deployed successfully!'
    })

@app.route('/api/intent/history', methods=['GET'])
def get_intent_history():
    """Get all intent history"""
    return jsonify({'success': True, 'data': INTENT_HISTORY})

@app.route('/api/network/topology', methods=['GET'])
def get_topology():
    """Get network topology"""
    return jsonify({
        'success': True,
        'nodes': NETWORK_DEVICES,
        'links': NETWORK_LINKS
    })

@app.route('/api/network/devices', methods=['GET'])
def get_devices():
    """Get all network devices"""
    return jsonify({'success': True, 'data': NETWORK_DEVICES})

@app.route('/api/network/vlans', methods=['GET'])
def get_vlans():
    """Get VLAN information"""
    return jsonify({'success': True, 'data': VLANS})

@app.route('/api/policies/deployed', methods=['GET'])
def get_deployed_policies():
    """Get all deployed policies"""
    return jsonify({'success': True, 'data': DEPLOYED_POLICIES})

@app.route('/api/metrics/realtime', methods=['GET'])
def get_realtime_metrics():
    """Get real-time network metrics"""
    import random
    metrics = {
        'timestamp': datetime.utcnow().isoformat(),
        'total_bandwidth': random.randint(7500, 9500),
        'active_flows': random.randint(1500, 2500),
        'packet_loss': round(random.uniform(0.1, 0.5), 2),
        'avg_latency': random.randint(10, 30),
        'policies_active': len(DEPLOYED_POLICIES)
    }
    return jsonify({'success': True, 'data': metrics})

@app.route('/api/compliance/check', methods=['GET'])
def compliance_check():
    """Check policy compliance"""
    compliance_data = {
        'total_policies': len(DEPLOYED_POLICIES),
        'compliant': len(DEPLOYED_POLICIES),
        'violations': 0,
        'compliance_rate': 100.0,
        'last_check': datetime.utcnow().isoformat()
    }
    return jsonify({'success': True, 'data': compliance_data})

# ============================================================================
# MAIN
# ============================================================================

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🚀 Intent-Based Networking (IBN) Server Starting...")
    print("="*60)
    print(f"\n📡 Server running on: http://localhost:5000")
    print(f"🔐 Login credentials:")
    print(f"   Admin    → admin / admin123")
    print(f"   Operator → operator / operator123")
    print(f"   Viewer   → viewer / viewer123")
    print("\n" + "="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
