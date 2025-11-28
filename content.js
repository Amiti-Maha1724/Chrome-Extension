// Content script to detect user activity on the page
let lastActivityTime = Date.now();
const ACTIVITY_THRESHOLD = 60000; // 1 minute

// Track user activity
document.addEventListener('mousemove', updateActivity);
document.addEventListener('keydown', updateActivity);
document.addEventListener('click', updateActivity);
document.addEventListener('scroll', updateActivity);

function updateActivity() {
  lastActivityTime = Date.now();
}

// Check for inactivity periodically
setInterval(() => {
  const inactiveTime = Date.now() - lastActivityTime;
  
  if (inactiveTime > ACTIVITY_THRESHOLD) {
    // Notify background script of inactivity
    chrome.runtime.sendMessage({
      action: 'userInactive',
      inactiveTime: inactiveTime
    });
  }
}, 30000); // Check every 30 seconds