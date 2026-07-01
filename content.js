(function() {
  let targetSpeed = 1.0;
  let scrollIncrement = 0.25; // Default local fallback value

  // Read saved settings configuration on startup
  chrome.storage.local.get({ scrollIncrement: 0.25 }, (data) => {
    scrollIncrement = data.scrollIncrement;
  });

  // Watch for background updates while the user adjusts values in the popup panel
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.scrollIncrement) {
      scrollIncrement = changes.scrollIncrement.newValue;
    }
  });

  function changeSpeed(delta) {
    targetSpeed += delta;
    targetSpeed = Math.max(0.1, Math.min(16, targetSpeed)); // Clamped layout limits
    targetSpeed = Math.round(targetSpeed * 100) / 100;
    applySpeed();
  }

  function applySpeed() {
    const video = document.querySelector('video');
    if (video && video.playbackRate !== targetSpeed) {
      video.playbackRate = targetSpeed;
    }
    
    const speedBtn = document.getElementById('yt-speed-capsule-btn');
    if (speedBtn) {
      speedBtn.textContent = `${targetSpeed.toFixed(2)}x`;
    }
  }

  function injectSpeedButton() {
    const autoplayBtn = document.querySelector('.ytp-autoplay-button');
    const rightControls = document.querySelector('.ytp-right-controls');
    
    let speedBtn = document.getElementById('yt-speed-capsule-btn');
    
    if (!speedBtn) {
      speedBtn = document.createElement('div');
      speedBtn.id = 'yt-speed-capsule-btn';
      
      speedBtn.style.setProperty('display', 'inline-block', 'important');
      speedBtn.style.setProperty('width', '55px', 'important');
      speedBtn.style.setProperty('height', '100%', 'important');
      speedBtn.style.setProperty('line-height', '36px', 'important'); 
      speedBtn.style.setProperty('vertical-align', 'middle', 'important');
      
      speedBtn.style.fontFamily = 'Roboto, Arial, sans-serif';
      speedBtn.style.fontSize = '13px';
      speedBtn.style.fontWeight = 'bold';
      speedBtn.style.color = '#f1f1f1'; 
      speedBtn.style.textAlign = 'center';
      speedBtn.style.cursor = 'pointer';
      speedBtn.style.userSelect = 'none';
      speedBtn.style.opacity = '0.9';
      speedBtn.style.transition = 'color 0.1s ease, opacity 0.1s ease';

      speedBtn.addEventListener('mouseenter', () => {
        speedBtn.style.color = '#ffffff';
        speedBtn.style.opacity = '1';
      });
      speedBtn.addEventListener('mouseleave', () => {
        speedBtn.style.color = '#f1f1f1';
        speedBtn.style.opacity = '0.9';
      });

      // Use the custom configuration value saved from the settings menu
      speedBtn.addEventListener('wheel', (e) => {
        e.preventDefault(); 
        e.stopPropagation(); 
        
        const delta = e.deltaY < 0 ? scrollIncrement : -scrollIncrement; 
        changeSpeed(delta);
      }, { passive: false });

      speedBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        targetSpeed = 1.00;
        applySpeed();
      });
    }

    if (autoplayBtn && autoplayBtn.parentNode) {
      if (autoplayBtn.parentNode.contains(speedBtn) && speedBtn.nextSibling !== autoplayBtn) {
        autoplayBtn.parentNode.insertBefore(speedBtn, autoplayBtn);
      } else if (!autoplayBtn.parentNode.contains(speedBtn)) {
        autoplayBtn.parentNode.insertBefore(speedBtn, autoplayBtn);
      }
    } else if (rightControls && !rightControls.contains(speedBtn)) {
      rightControls.insertBefore(speedBtn, rightControls.firstChild);
    }
  }

  setInterval(() => {
    injectSpeedButton();
    applySpeed();
  }, 250);
})();