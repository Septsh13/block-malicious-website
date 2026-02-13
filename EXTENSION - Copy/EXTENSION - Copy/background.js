const BLOCKED_SITES_KEY = 'blockedSites';
const PASSWORD_KEY = 'blockerPassword';

const maliciousSites = [
  "malicious-example.com",
  "phishing-site.com",
  "badwebsite.net"
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: Array.from({ length: 2000 }, (_, i) => i + 1),
    addRules: []
  });
});

async function isBlocked(hostname) {
  return new Promise((resolve) => {
    chrome.storage.sync.get([BLOCKED_SITES_KEY], (result) => {
      const blockedSites = result[BLOCKED_SITES_KEY] || [];
      resolve(blockedSites.includes(hostname) || maliciousSites.includes(hostname));
    });
  });
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return;

  const url = new URL(tab.url);
  const hostname = url.hostname;

  const allowedResult = await chrome.storage.session.get('allowedHostnames');
  const allowedHostnames = allowedResult.allowedHostnames || [];

  if (allowedHostnames.includes(hostname)) {
    return;
  }

  const blocked = await isBlocked(hostname);
  if (blocked) {
    chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['contentScript.js']
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStoredData') {
    chrome.storage.sync.get('blockerPassword', (result) => {
      chrome.storage.session.get('allowedHostnames', (sessionResult) => {
        sendResponse({
          password: result.blockerPassword,
          allowedHostnames: sessionResult.allowedHostnames || []
        });
      });
    });
    return true;
  } else if (request.action === 'addAllowedHostname') {
    chrome.storage.session.get('allowedHostnames', (sessionResult) => {
      let allowedHostnames = sessionResult.allowedHostnames || [];
      if (!allowedHostnames.includes(request.hostname)) {
        allowedHostnames.push(request.hostname);
        chrome.storage.session.set({ allowedHostnames });
      }
    });
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes[BLOCKED_SITES_KEY]) {
    // No dynamic rules to update now
  }
});
