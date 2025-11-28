// Format seconds into human readable time
function formatTime(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m`;
}

// Update popup with current data
function updatePopup() {
  const today = new Date().toISOString().split('T')[0];
  
  chrome.storage.local.get(['timeData'], (result) => {
    const timeData = result.timeData || {};
    const todayData = timeData[today] || {
      productive: 0,
      unproductive: 0,
      neutral: 0,
      sites: {}
    };
    
    // Calculate productivity percentage
    const totalTime = todayData.productive + todayData.unproductive + todayData.neutral;
    const productivePercentage = totalTime > 0 ? 
      Math.round((todayData.productive / totalTime) * 100) : 0;
    
    // Update UI
    document.getElementById('productivityPercentage').textContent = `${productivePercentage}%`;
    document.getElementById('productiveTime').textContent = formatTime(todayData.productive);
    document.getElementById('unproductiveTime').textContent = formatTime(todayData.unproductive);
    document.getElementById('neutralTime').textContent = formatTime(todayData.neutral);
    
    // Get current site info
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) {
        const url = new URL(tabs[0].url).hostname;
        document.getElementById('currentSite').textContent = url;
        
        // Classify current site
        chrome.runtime.sendMessage({action: 'classifySite', url: url}, (response) => {
          const category = response.category;
          document.getElementById('currentSiteCategory').textContent = category;
          document.getElementById('currentSiteCategory').className = `category-tag ${category}`;
        });
      }
    });
  });
}

// Reset today's data
document.getElementById('resetToday').addEventListener('click', () => {
  const today = new Date().toISOString().split('T')[0];
  
  chrome.storage.local.get(['timeData'], (result) => {
    const timeData = result.timeData || {};
    delete timeData[today];
    
    chrome.storage.local.set({ timeData: timeData }, () => {
      updatePopup();
    });
  });
});

// Open dashboard
document.getElementById('viewDashboard').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
});

// Classify website (message handler)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'classifySite') {
    // Simplified classification - in a real extension, this would be more sophisticated
    const productiveSites = [
      "github.com", "stackoverflow.com", "docs.google.com", "notion.so",
      "codecademy.com", "udemy.com", "coursera.org", "leetcode.com"
    ];
    
    const unproductiveSites = [
      "facebook.com", "twitter.com", "instagram.com", "tiktok.com",
      "youtube.com", "netflix.com", "reddit.com"
    ];
    
    let category = 'neutral';
    for (const site of productiveSites) {
      if (request.url.includes(site)) {
        category = 'productive';
        break;
      }
    }
    
    for (const site of unproductiveSites) {
      if (request.url.includes(site)) {
        category = 'unproductive';
        break;
      }
    }
    
    sendResponse({ category: category });
  }
});

// Initialize popup
document.addEventListener('DOMContentLoaded', updatePopup);