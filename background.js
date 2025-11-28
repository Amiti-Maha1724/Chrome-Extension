// In background.js - update these arrays:
const websiteCategories = {
    productive: [
        "github.com", "stackoverflow.com", "docs.google.com", "notion.so",
        "codecademy.com", "udemy.com", "coursera.org", "leetcode.com",
        "developer.mozilla.org", "w3schools.com", "freecodecamp.org",
        "chat.deepseek.com"  // Add this to make AI chats productive
    ],
    unproductive: [
        "facebook.com", "twitter.com", "instagram.com", "tiktok.com",
        "youtube.com", "netflix.com", "reddit.com", "pinterest.com",
        "tumblr.com", "9gag.com", "buzzfeed.com"
    ]
};

// Track active tab and time spent
let activeTabId = null;
let activeTabStartTime = null;
let currentUrl = null;

// Initialize storage
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['timeData'], (result) => {
    if (!result.timeData) {
      chrome.storage.local.set({ timeData: {} });
    }
  });
});

// Track tab changes
chrome.tabs.onActivated.addListener((activeInfo) => {
  switchToTab(activeInfo.tabId);
});

// Track tab updates (URL changes)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    switchToTab(tabId);
  }
});

// Handle tab switching
function switchToTab(tabId) {
  // Save time for previous tab
  if (activeTabId !== null && activeTabStartTime !== null) {
    saveTimeData(activeTabId, currentUrl, activeTabStartTime, Date.now());
  }
  
  // Set new active tab
  activeTabId = tabId;
  activeTabStartTime = Date.now();
  
  // Get URL of new active tab
  chrome.tabs.get(tabId, (tab) => {
    if (tab.url) {
      currentUrl = new URL(tab.url).hostname;
    }
  });
}

// Save time data to storage
function saveTimeData(tabId, url, startTime, endTime) {
  if (!url) return;
  
  const timeSpent = Math.round((endTime - startTime) / 1000); // in seconds
  const category = classifyWebsite(url);
  const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  
  chrome.storage.local.get(['timeData'], (result) => {
    const timeData = result.timeData || {};
    
    // Initialize date entry if not exists
    if (!timeData[date]) {
      timeData[date] = {
        productive: 0,
        unproductive: 0,
        neutral: 0,
        sites: {}
      };
    }
    
    // Update category time
    timeData[date][category] += timeSpent;
    
    // Update site time
    if (!timeData[date].sites[url]) {
      timeData[date].sites[url] = {
        time: 0,
        category: category
      };
    }
    timeData[date].sites[url].time += timeSpent;
    
    // Save updated data
    chrome.storage.local.set({ timeData: timeData });
    
    // Update badge with productive time percentage
    updateBadge(timeData[date]);
  });
}

// Classify website as productive, unproductive, or neutral
function classifyWebsite(url) {
  for (const site of websiteCategories.productive) {
    if (url.includes(site)) return 'productive';
  }
  
  for (const site of websiteCategories.unproductive) {
    if (url.includes(site)) return 'unproductive';
  }
  
  return 'neutral';
}

// Update extension badge with productivity percentage
function updateBadge(dailyData) {
  const totalTime = dailyData.productive + dailyData.unproductive + dailyData.neutral;
  
  if (totalTime === 0) {
    chrome.action.setBadgeText({ text: '' });
    return;
  }
  
  const productivePercentage = Math.round((dailyData.productive / totalTime) * 100);
  chrome.action.setBadgeText({ text: `${productivePercentage}%` });
  
  // Set badge color based on productivity
  let color = '#ff0000'; // Red for low productivity
  if (productivePercentage >= 70) color = '#00ff00'; // Green for high productivity
  else if (productivePercentage >= 40) color = '#ffff00'; // Yellow for medium productivity
  
  chrome.action.setBadgeBackgroundColor({ color: color });
}

// Handle idle state (user away from computer)
chrome.idle.onStateChanged.addListener((newState) => {
  if (newState === 'active') {
    // User is back, restart tracking
    if (activeTabId) {
      activeTabStartTime = Date.now();
    }
  } else if (newState === 'idle') {
    // User is idle, pause tracking
    if (activeTabId && activeTabStartTime) {
      saveTimeData(activeTabId, currentUrl, activeTabStartTime, Date.now());
      activeTabStartTime = null;
    }
  }
});