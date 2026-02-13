(function() {
  // Create overlay div
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
  overlay.style.zIndex = '2147483647'; // Max z-index to ensure overlay is on top
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.justifyContent = 'center';
  overlay.style.alignItems = 'center';
  overlay.style.color = 'white';
  overlay.style.fontFamily = 'Arial, sans-serif';

  // Prevent scrolling and interaction with underlying page
  document.body.style.overflow = 'hidden';

  // Create message
  const message = document.createElement('h2');
  message.textContent = 'Website Blocked - Enter Password to Access';
  overlay.appendChild(message);

  // Create password input
  const passwordInput = document.createElement('input');
  passwordInput.type = 'password';
  passwordInput.placeholder = 'Password';
  passwordInput.style.padding = '10px';
  passwordInput.style.fontSize = '16px';
  passwordInput.style.marginTop = '20px';
  passwordInput.style.borderRadius = '5px';
  passwordInput.style.border = 'none';
  overlay.appendChild(passwordInput);

  // Create submit button
  const submitBtn = document.createElement('button');
  submitBtn.textContent = 'Submit';
  submitBtn.style.marginTop = '20px';
  submitBtn.style.padding = '10px 20px';
  submitBtn.style.fontSize = '16px';
  submitBtn.style.borderRadius = '5px';
  submitBtn.style.border = 'none';
  submitBtn.style.cursor = 'pointer';
  overlay.appendChild(submitBtn);

  // Create error message
  const errorMsg = document.createElement('div');
  errorMsg.style.color = 'red';
  errorMsg.style.marginTop = '15px';
  overlay.appendChild(errorMsg);

  // Append overlay to body
  document.body.appendChild(overlay);

  // Send message to background to get stored data
  function getStoredData() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: 'getStoredData' }, (response) => {
        resolve(response);
      });
    });
  }

  // Send message to background to add allowed hostname
  function addAllowedHostname(hostname) {
    chrome.runtime.sendMessage({ action: 'addAllowedHostname', hostname });
  }

  // Check if current hostname is allowed
  async function isAllowed() {
    const { allowedHostnames } = await getStoredData();
    return allowedHostnames.includes(window.location.hostname);
  }

  // On submit button click
  submitBtn.addEventListener('click', async () => {
    const enteredPassword = passwordInput.value;
    const { password, allowedHostnames } = await getStoredData();

    if (enteredPassword === password) {
      if (!allowedHostnames.includes(window.location.hostname)) {
        addAllowedHostname(window.location.hostname);
      }
      overlay.remove();
      document.body.style.overflow = '';
    } else {
      errorMsg.textContent = 'Incorrect password. Please try again.';
    }
  });

  // On load, check if hostname is allowed, if yes remove overlay immediately
  isAllowed().then(allowed => {
    if (allowed) {
      overlay.remove();
      document.body.style.overflow = '';
    }
  });
})();
