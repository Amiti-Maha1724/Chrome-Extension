// Simple debug version that definitely works
console.log('🚀 Dashboard script loaded');


// Test if Chart.js is available
if (typeof Chart === 'undefined') {
    console.error('❌ Chart.js not loaded!');
    document.body.innerHTML += '<div style="color: red; padding: 20px;">Chart.js failed to load. Please check internet connection.</div>';
} else {
    console.log('✅ Chart.js loaded successfully');
}

class ProductivityDashboard {
    constructor() {
        console.log('📊 Initializing dashboard...');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadData();
    }

    setupEventListeners() {
        const timeRange = document.getElementById('timeRange');
        if (timeRange) {
            timeRange.addEventListener('change', (e) => {
                this.loadData();
            });
        }

        const exportBtn = document.getElementById('exportData');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }

        const resetBtn = document.getElementById('resetAllData');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetData());
        }
    }

    loadData() {
        console.log('📥 Loading data...');
        chrome.storage.local.get(['timeData'], (result) => {
            console.log('📊 Data loaded:', result.timeData);
            this.updateUI(result.timeData || {});
        });
    }

    updateUI(data) {
        console.log('🎨 Updating UI with data:', data);
        this.updateSummaryCards(data);
        this.createCharts(data);
        this.updateSiteList(data);
    }

    updateSummaryCards(data) {
        const totals = this.calculateTotals(data);
        
        // Update the cards with simple text first
        document.getElementById('productiveTotal').textContent = this.formatTime(totals.productive);
        document.getElementById('unproductiveTotal').textContent = this.formatTime(totals.unproductive);
        document.getElementById('neutralTotal').textContent = this.formatTime(totals.neutral);

        const totalTime = totals.productive + totals.unproductive + totals.neutral;
        
        document.getElementById('productivePercent').textContent = totalTime > 0 ? 
            Math.round((totals.productive / totalTime) * 100) + '%' : '0%';
        document.getElementById('unproductivePercent').textContent = totalTime > 0 ? 
            Math.round((totals.unproductive / totalTime) * 100) + '%' : '0%';
        document.getElementById('neutralPercent').textContent = totalTime > 0 ? 
            Math.round((totals.neutral / totalTime) * 100) + '%' : '0%';

        // Update productivity score
        const score = totalTime > 0 ? Math.round((totals.productive / totalTime) * 100) : 0;
        document.getElementById('productivityScore').textContent = score;
        document.getElementById('progressFill').style.width = score + '%';
    }

    calculateTotals(data) {
        let productive = 0, unproductive = 0, neutral = 0;
        Object.keys(data).forEach(date => {
            productive += data[date].productive || 0;
            unproductive += data[date].unproductive || 0;
            neutral += data[date].neutral || 0;
        });
        return { productive, unproductive, neutral };
    }

    createCharts(data) {
        console.log('📈 Creating charts...');
        
        // Check if canvas elements exist
        const timeCanvas = document.getElementById('timeChart');
        const productivityCanvas = document.getElementById('productivityChart');
        
        if (!timeCanvas || !productivityCanvas) {
            console.error('❌ Canvas elements not found!');
            return;
        }

        this.createTimeChart(data);
        this.createProductivityChart(data);
    }

    createTimeChart(data) {
    const ctx = document.getElementById('timeChart').getContext('2d');
    const totals = this.calculateTotals(data);
    
    console.log('⏱️ Time chart data (seconds):', totals);

    // Convert seconds to minutes for better readability
    const dataInMinutes = {
        productive: Math.round(totals.productive / 60),
        unproductive: Math.round(totals.unproductive / 60),
        neutral: Math.round(totals.neutral / 60)
    };
    
    console.log('⏱️ Time chart data (minutes):', dataInMinutes);

    // Don't create chart if no data
    if (totals.productive + totals.unproductive + totals.neutral === 0) {
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', ctx.canvas.width / 2, ctx.canvas.height / 2);
        return;
    }

    try {
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Productive', 'Unproductive', 'Neutral'],
                datasets: [{
                    data: [dataInMinutes.productive, dataInMinutes.unproductive, dataInMinutes.neutral],
                    backgroundColor: ['#4caf50', '#ff6b6b', '#2196f3'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const minutes = context.parsed;
                                const seconds = totals[context.label.toLowerCase()];
                                const hours = Math.floor(seconds / 3600);
                                const mins = Math.floor((seconds % 3600) / 60);
                                const secs = seconds % 60;
                                
                                if (hours > 0) {
                                    return `${context.label}: ${hours}h ${mins}m ${secs}s`;
                                } else if (mins > 0) {
                                    return `${context.label}: ${mins}m ${secs}s`;
                                } else {
                                    return `${context.label}: ${secs}s`;
                                }
                            }
                        }
                    }
                }
            }
        });
        console.log('✅ Time chart created successfully (in minutes)');
    } catch (error) {
        console.error('❌ Error creating time chart:', error);
    }
}

    createProductivityChart(data) {
        const ctx = document.getElementById('productivityChart').getContext('2d');
        const trendData = this.getWeeklyTrend(data);
        
        console.log('📈 Productivity trend data:', trendData);

        try {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: trendData.dates,
                    datasets: [{
                        label: 'Productivity %',
                        data: trendData.percentages,
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100
                        }
                    }
                }
            });
            console.log('✅ Productivity chart created successfully');
        } catch (error) {
            console.error('❌ Error creating productivity chart:', error);
        }
    }

    getWeeklyTrend(data) {
        const dates = [];
        const percentages = [];
        
        // Get last 7 days
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            const displayDate = dateString.slice(5); // MM-DD
            
            dates.push(displayDate);
            
            if (data[dateString]) {
                const dayData = data[dateString];
                const total = (dayData.productive || 0) + (dayData.unproductive || 0) + (dayData.neutral || 0);
                const percentage = total > 0 ? Math.round((dayData.productive / total) * 100) : 0;
                percentages.push(percentage);
            } else {
                percentages.push(0);
            }
        }
        
        return { dates, percentages };
    }

    updateSiteList(data) {
        const siteData = this.aggregateSiteData(data);
        const sitesList = document.getElementById('sitesList');
        
        if (siteData.length === 0) {
            sitesList.innerHTML = '<div class="site-item">No site data available yet. Browse some websites to see data here.</div>';
            return;
        }

        sitesList.innerHTML = siteData.map(site => `
            <div class="site-item">
                <div class="site-info">
                    <div class="site-favicon">🌐</div>
                    <span class="site-name">${this.formatSiteName(site.site)}</span>
                </div>
                <div class="site-stats">
                    <span class="site-time">${this.formatTime(site.time)}</span>
                    <span class="site-category ${site.category}">${site.category}</span>
                </div>
            </div>
        `).join('');
    }

    aggregateSiteData(data) {
        const siteData = {};
        
        Object.keys(data).forEach(date => {
            if (data[date].sites) {
                Object.keys(data[date].sites).forEach(site => {
                    if (!siteData[site]) {
                        siteData[site] = {
                            time: 0,
                            category: data[date].sites[site].category
                        };
                    }
                    siteData[site].time += data[date].sites[site].time;
                });
            }
        });
        
        return Object.keys(siteData)
            .map(site => ({ site, ...siteData[site] }))
            .sort((a, b) => b.time - a.time)
            .slice(0, 5);
    }

    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else if (minutes > 0) {
            return `${minutes}m`;
        } else {
            return `${seconds}s`;
        }
    }

    formatSiteName(site) {
        // Shorten long site names
        return site.length > 20 ? site.substring(0, 20) + '...' : site;
    }

    exportData() {
        chrome.storage.local.get(['timeData'], (result) => {
            const data = result.timeData || {};
            let csv = 'Date,Productive (s),Unproductive (s),Neutral (s)\n';
            
            Object.keys(data).forEach(date => {
                const day = data[date];
                csv += `${date},${day.productive || 0},${day.unproductive || 0},${day.neutral || 0}\n`;
            });
            
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'productivity_data.csv';
            a.click();
        });
    }

    resetData() {
        if (confirm('Reset all data?')) {
            chrome.storage.local.set({ timeData: {} }, () => {
                this.loadData();
            });
        }
    }
}


// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🏁 DOM loaded, starting dashboard...');
    window.dashboard = new ProductivityDashboard();
});
