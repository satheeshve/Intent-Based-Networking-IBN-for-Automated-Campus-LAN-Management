/**
 * IBN Campus LAN - Main Application Logic
 * Handles UI interactions, API calls, and real-time updates
 */

class IBNApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000/api';
        this.token = localStorage.getItem('ibn_token');
        this.currentUser = localStorage.getItem('ibn_user');
        this.charts = {};
        
        this.init();
    }
    
    init() {
        // Check if already logged in
        if (this.token) {
            this.showDashboard();
            this.loadDashboardData();
        } else {
            this.showLogin();
        }
        
        this.attachEventListeners();
    }
    
    // ========== SCREEN MANAGEMENT ==========
    
    showLogin() {
        document.getElementById('loginScreen').classList.add('active');
        document.getElementById('dashboardScreen').classList.remove('active');
    }
    
    showDashboard() {
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('dashboardScreen').classList.add('active');
        if (this.currentUser) {
            document.getElementById('currentUser').textContent = this.currentUser;
        }
    }
    
    // ========== EVENT LISTENERS ==========
    
    attachEventListeners() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
        
        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });
        
        // Sidebar menu navigation
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                this.switchTab(item.dataset.tab);
            });
        });
        
        // Intent submission
        document.getElementById('submitIntentBtn').addEventListener('click', () => {
            this.submitIntent();
        });
        
        // Example chips
        document.querySelectorAll('.example-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.getElementById('intentInput').value = chip.dataset.intent;
            });
        });
    }
    
    switchTab(tabName) {
        // Update menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        event.currentTarget.classList.add('active');
        
        // Update content tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        // Load tab-specific data
        this.loadTabData(tabName);
    }
    
    loadTabData(tabName) {
        switch(tabName) {
            case 'intent':
                this.loadIntentHistory();
                break;
            case 'topology':
                this.loadNetworkTopology();
                break;
            case 'policies':
                this.loadPolicies();
                break;
            case 'monitoring':
                this.loadMonitoring();
                this.startMetricsUpdate();
                break;
            case 'compliance':
                this.loadCompliance();
                break;
            case 'vlans':
                this.loadVLANs();
                break;
        }
    }
    
    // ========== AUTHENTICATION ==========
    
    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.token = data.token;
                this.currentUser = data.username;
                localStorage.setItem('ibn_token', data.token);
                localStorage.setItem('ibn_user', data.username);
                
                this.showToast('Login successful!', 'success');
                this.showDashboard();
                this.loadDashboardData();
            } else {
                this.showToast(data.message || 'Login failed', 'error');
            }
        } catch (error) {
            this.showToast('Connection error. Please check if the server is running.', 'error');
            console.error('Login error:', error);
        }
    }
    
    handleLogout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('ibn_token');
        localStorage.removeItem('ibn_user');
        this.showLogin();
        this.showToast('Logged out successfully', 'info');
    }
    
    // ========== INTENT SUBMISSION ==========
    
    async submitIntent() {
        const intentText = document.getElementById('intentInput').value.trim();
        
        if (!intentText) {
            this.showToast('Please enter an intent', 'error');
            return;
        }
        
        // Show processing animation
        document.getElementById('intentProcessing').style.display = 'block';
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/intent/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ intent: intentText })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Update processing steps
                document.getElementById('parsedDetails').textContent = 
                    `Action: ${data.parsed.action}, Subject: ${data.parsed.subject}, Target: ${data.parsed.target}`;
                document.getElementById('yangDetails').textContent = 
                    `ACL: ${data.config.acl.acl_name}, VLAN: ${data.parsed.vlan_id}`;
                document.getElementById('deployDetails').textContent = 
                    `Configuration deployed successfully to network devices`;
                
                setTimeout(() => {
                    this.showToast('Intent deployed successfully!', 'success');
                    document.getElementById('intentInput').value = '';
                    document.getElementById('intentProcessing').style.display = 'none';
                    this.loadIntentHistory();
                }, 2000);
            } else {
                this.showToast(data.message || 'Failed to deploy intent', 'error');
                document.getElementById('intentProcessing').style.display = 'none';
            }
        } catch (error) {
            this.showToast('Error deploying intent', 'error');
            document.getElementById('intentProcessing').style.display = 'none';
            console.error('Intent submission error:', error);
        }
    }
    
    // ========== INTENT HISTORY ==========
    
    async loadIntentHistory() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/intent/history`);
            const data = await response.json();
            
            if (data.success) {
                this.renderIntentHistory(data.data);
            }
        } catch (error) {
            console.error('Error loading intent history:', error);
        }
    }
    
    renderIntentHistory(intents) {
        const container = document.getElementById('intentHistory');
        
        if (intents.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary);">No intents deployed yet. Try submitting one above!</p>';
            return;
        }
        
        container.innerHTML = intents.reverse().map(intent => `
            <div class="history-card">
                <div class="history-header">
                    <span class="history-id">#${intent.id}</span>
                    <span class="status-badge deployed">${intent.status}</span>
                </div>
                <div class="history-intent">${intent.intent}</div>
                <div class="history-details">
                    <span class="detail-chip"><i class="fas fa-bolt"></i> ${intent.parsed.action}</span>
                    <span class="detail-chip"><i class="fas fa-users"></i> ${intent.parsed.subject}</span>
                    <span class="detail-chip"><i class="fas fa-bullseye"></i> ${intent.parsed.target}</span>
                    ${intent.parsed.vlan_id ? `<span class="detail-chip"><i class="fas fa-network-wired"></i> VLAN ${intent.parsed.vlan_id}</span>` : ''}
                </div>
            </div>
        `).join('');
    }
    
    // ========== NETWORK TOPOLOGY ==========
    
    async loadNetworkTopology() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/network/topology`);
            const data = await response.json();
            
            if (data.success) {
                this.renderTopology(data.nodes, data.links);
            }
        } catch (error) {
            console.error('Error loading topology:', error);
        }
    }
    
    renderTopology(nodes, links) {
        const container = document.getElementById('networkTopology');
        container.innerHTML = '';
        
        const width = container.clientWidth;
        const height = 600;
        
        const svg = d3.select('#networkTopology')
            .append('svg')
            .attr('width', width)
            .attr('height', height);
        
        // Create force simulation
        const simulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id(d => d.id).distance(150))
            .force('charge', d3.forceManyBody().strength(-500))
            .force('center', d3.forceCenter(width / 2, height / 2));
        
        // Draw links
        const link = svg.append('g')
            .selectAll('line')
            .data(links)
            .enter().append('line')
            .attr('stroke', 'url(#linkGradient)')
            .attr('stroke-width', 2);
        
        // Add gradient for links
        const defs = svg.append('defs');
        const gradient = defs.append('linearGradient')
            .attr('id', 'linkGradient');
        gradient.append('stop')
            .attr('offset', '0%')
            .attr('stop-color', '#667eea');
        gradient.append('stop')
            .attr('offset', '100%')
            .attr('stop-color', '#764ba2');
        
        // Draw nodes
        const node = svg.append('g')
            .selectAll('g')
            .data(nodes)
            .enter().append('g')
            .call(d3.drag()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended));
        
        // Node circles
        node.append('circle')
            .attr('r', 25)
            .attr('fill', d => d.type === 'router' ? 'url(#nodeGradient1)' : 'url(#nodeGradient2)')
            .attr('stroke', 'rgba(255, 255, 255, 0.3)')
            .attr('stroke-width', 2);
        
        // Node gradients
        const nodeGrad1 = defs.append('linearGradient').attr('id', 'nodeGradient1');
        nodeGrad1.append('stop').attr('offset', '0%').attr('stop-color', '#667eea');
        nodeGrad1.append('stop').attr('offset', '100%').attr('stop-color', '#764ba2');
        
        const nodeGrad2 = defs.append('linearGradient').attr('id', 'nodeGradient2');
        nodeGrad2.append('stop').attr('offset', '0%').attr('stop-color', '#00ff88');
        nodeGrad2.append('stop').attr('offset', '100%').attr('stop-color', '#00d4ff');
        
        // Node labels
        node.append('text')
            .attr('dy', 40)
            .attr('text-anchor', 'middle')
            .attr('fill', '#fff')
            .attr('font-size', '12px')
            .text(d => d.name);
        
        // Update positions
        simulation.on('tick', () => {
            link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);
            
            node.attr('transform', d => `translate(${d.x},${d.y})`);
        });
        
        function dragstarted(event, d) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }
        
        function dragged(event, d) {
            d.fx = event.x;
            d.fy = event.y;
        }
        
        function dragended(event, d) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }
    }
    
    // ========== POLICIES ==========
    
    async loadPolicies() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/policies/deployed`);
            const data = await response.json();
            
            if (data.success) {
                this.renderPolicies(data.data);
            }
        } catch (error) {
            console.error('Error loading policies:', error);
        }
    }
    
    renderPolicies(policies) {
        const container = document.getElementById('policiesGrid');
        
        if (policies.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary);">No policies deployed yet.</p>';
            return;
        }
        
        container.innerHTML = policies.map(policy => `
            <div class="policy-card">
                <div class="policy-header">
                    <div class="policy-icon"><i class="fas fa-shield-alt"></i></div>
                    <div class="policy-title">
                        <h4>${policy.acl.acl_name}</h4>
                        <p>${policy.acl.acl_type}</p>
                    </div>
                </div>
                <div class="policy-details">
                    <div class="policy-row">
                        <span>VLAN ID:</span>
                        <strong>${policy.vlan_id || 'All'}</strong>
                    </div>
                    <div class="policy-row">
                        <span>Rules:</span>
                        <strong>${policy.acl.rules.length}</strong>
                    </div>
                    <div class="policy-row">
                        <span>Deployed:</span>
                        <strong>${new Date(policy.timestamp).toLocaleString()}</strong>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // ========== MONITORING ==========
    
    async loadMonitoring() {
        this.initializeCharts();
        this.updateMetrics();
    }
    
    initializeCharts() {
        // Bandwidth Chart
        const bwCtx = document.getElementById('bandwidthChart');
        if (bwCtx) {
            this.charts.bandwidth = new Chart(bwCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Bandwidth (Mbps)',
                        data: [],
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: 'rgba(255, 255, 255, 0.1)' },
                            ticks: { color: '#b8c5d6' }
                        },
                        x: {
                            grid: { color: 'rgba(255, 255, 255, 0.1)' },
                            ticks: { color: '#b8c5d6' }
                        }
                    }
                }
            });
        }
        
        // Flow Chart
        const flowCtx = document.getElementById('flowChart');
        if (flowCtx) {
            this.charts.flow = new Chart(flowCtx, {
                type: 'doughnut',
                data: {
                    labels: ['HTTP', 'HTTPS', 'FTP', 'SSH', 'Other'],
                    datasets: [{
                        data: [35, 45, 5, 10, 5],
                        backgroundColor: [
                            '#667eea',
                            '#764ba2',
                            '#f093fb',
                            '#00ff88',
                            '#ffd89b'
                        ],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { color: '#b8c5d6', padding: 15 }
                        }
                    }
                }
            });
        }
    }
    
    async updateMetrics() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/metrics/realtime`);
            const data = await response.json();
            
            if (data.success) {
                const metrics = data.data;
                
                // Update metric cards
                document.getElementById('metricBandwidth').textContent = `${metrics.total_bandwidth} Mbps`;
                document.getElementById('metricFlows').textContent = metrics.active_flows.toLocaleString();
                document.getElementById('metricLoss').textContent = `${metrics.packet_loss}%`;
                document.getElementById('metricLatency').textContent = `${metrics.avg_latency} ms`;
                
                // Update bandwidth chart
                if (this.charts.bandwidth) {
                    const now = new Date().toLocaleTimeString();
                    this.charts.bandwidth.data.labels.push(now);
                    this.charts.bandwidth.data.datasets[0].data.push(metrics.total_bandwidth);
                    
                    // Keep only last 10 data points
                    if (this.charts.bandwidth.data.labels.length > 10) {
                        this.charts.bandwidth.data.labels.shift();
                        this.charts.bandwidth.data.datasets[0].data.shift();
                    }
                    
                    this.charts.bandwidth.update();
                }
            }
        } catch (error) {
            console.error('Error updating metrics:', error);
        }
    }
    
    startMetricsUpdate() {
        if (this.metricsInterval) clearInterval(this.metricsInterval);
        this.metricsInterval = setInterval(() => this.updateMetrics(), 3000);
    }
    
    // ========== COMPLIANCE ==========
    
    async loadCompliance() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/compliance/check`);
            const data = await response.json();
            
            if (data.success) {
                this.renderCompliance(data.data);
            }
        } catch (error) {
            console.error('Error loading compliance:', error);
        }
    }
    
    renderCompliance(compliance) {
        document.getElementById('complianceScore').textContent = compliance.compliance_rate;
        document.getElementById('totalPolicies').textContent = compliance.total_policies;
        document.getElementById('compliantPolicies').textContent = compliance.compliant;
        document.getElementById('violations').textContent = compliance.violations;
        document.getElementById('lastCheck').textContent = new Date(compliance.last_check).toLocaleString();
        
        // Animate circle
        const circle = document.getElementById('complianceCircle');
        const circumference = 2 * Math.PI * 80;
        const offset = circumference - (compliance.compliance_rate / 100) * circumference;
        circle.style.strokeDashoffset = offset;
    }
    
    // ========== VLANs ==========
    
    async loadVLANs() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/network/vlans`);
            const data = await response.json();
            
            if (data.success) {
                this.renderVLANs(data.data);
            }
        } catch (error) {
            console.error('Error loading VLANs:', error);
        }
    }
    
    renderVLANs(vlans) {
        const container = document.getElementById('vlansGrid');
        
        container.innerHTML = vlans.map(vlan => `
            <div class="vlan-card">
                <div class="vlan-header">
                    <div class="vlan-id">VLAN ${vlan.id}</div>
                    <div class="vlan-name">${vlan.name}</div>
                </div>
                <div class="vlan-info">
                    <div class="vlan-info-row">
                        <span>Subnet:</span>
                        <strong>${vlan.subnet}</strong>
                    </div>
                    <div class="vlan-info-row">
                        <span>Connected Devices:</span>
                        <strong>${vlan.devices}</strong>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    // ========== DASHBOARD DATA ==========
    
    loadDashboardData() {
        this.loadIntentHistory();
        this.loadVLANs();
    }
    
    // ========== TOAST NOTIFICATIONS ==========
    
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                     type === 'error' ? 'exclamation-circle' : 
                     'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ibnApp = new IBNApp();
    });
} else {
    window.ibnApp = new IBNApp();
}
