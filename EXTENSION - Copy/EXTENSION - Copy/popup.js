const BLOCKED_SITES_KEY = 'blockedSites';
const PASSWORD_KEY = 'blockerPassword';

document.addEventListener('DOMContentLoaded', () => {
  const passwordInput = document.getElementById('password');
  const savePasswordBtn = document.getElementById('savePassword');
  const blockedSiteInput = document.getElementById('blockedSite');
  const addSiteBtn = document.getElementById('addSite');
  const blockedSitesList = document.getElementById('blockedSitesList');
  const projectInfoBtn = document.getElementById('projectInfoBtn'); // Project Info Button

  // Load saved password and blocked sites
  chrome.storage.sync.get([PASSWORD_KEY, BLOCKED_SITES_KEY], (result) => {
    if (result[PASSWORD_KEY]) {
      passwordInput.value = result[PASSWORD_KEY];
    }
    if (result[BLOCKED_SITES_KEY]) {
      result[BLOCKED_SITES_KEY].forEach(site => {
        addSiteToList(site);
      });
    }
  });

  // Save password
  savePasswordBtn.addEventListener('click', () => {
    const password = passwordInput.value.trim();
    chrome.storage.sync.set({ [PASSWORD_KEY]: password }, () => {
      alert('Password saved.');
    });
  });

  // Add site to block list
  addSiteBtn.addEventListener('click', () => {
    const site = blockedSiteInput.value.trim();
    if (!site) {
      alert('Please enter a website to block.');
      return;
    }
    chrome.storage.sync.get([BLOCKED_SITES_KEY], (result) => {
      let blockedSites = result[BLOCKED_SITES_KEY] || [];
      if (!blockedSites.includes(site)) {
        blockedSites.push(site);
        chrome.storage.sync.set({ [BLOCKED_SITES_KEY]: blockedSites }, () => {
          addSiteToList(site);
          blockedSiteInput.value = '';
        });
      } else {
        alert('Site is already in the block list.');
      }
    });
  });

  // Add site to the UI list
  function addSiteToList(site) {
    const li = document.createElement('li');
    li.textContent = site;
    const removeBtn = document.createElement('span');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'remove-btn';
    removeBtn.addEventListener('click', () => {
      removeSite(site, li);
    });
    li.appendChild(removeBtn);
    blockedSitesList.appendChild(li);
  }

  // Remove site from block list
  function removeSite(site, listItem) {
    chrome.storage.sync.get([BLOCKED_SITES_KEY], (result) => {
      let blockedSites = result[BLOCKED_SITES_KEY] || [];
      blockedSites = blockedSites.filter(s => s !== site);
      chrome.storage.sync.set({ [BLOCKED_SITES_KEY]: blockedSites }, () => {
        blockedSitesList.removeChild(listItem);
      });
    });
  }

  // 🔗 Open Project Information page
  if (projectInfoBtn) {
    projectInfoBtn.addEventListener('click', () => {
      const url = chrome.runtime.getURL('project information.html');
      window.open(url, '_blank');
    });
  }
});

