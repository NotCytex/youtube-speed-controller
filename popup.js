document.addEventListener('DOMContentLoaded', () => {
  const incrementInput = document.getElementById('increment');
  const incrementSlider = document.getElementById('increment-slider');

  // Load previously saved preference (defaults to 0.25 if empty)
  chrome.storage.local.get({ scrollIncrement: 0.25 }, (data) => {
    let savedVal = data.scrollIncrement;
    incrementInput.value = savedVal;
    incrementSlider.value = savedVal;
  });

  // Unified sync function to update UI values and save to storage
  function syncAndSave(value) {
    let val = parseFloat(value);
    
    // Safety guard rails
    if (isNaN(val) || val <= 0) val = 0.05;
    if (val > 1.00) val = 1.00; // Cap at the user limit of 1
    
    // Clean up decimal point
    val = Math.round(val * 100) / 100;

    // Apply values to both elements dynamically
    incrementInput.value = val.toFixed(2);
    incrementSlider.value = val;

    // Notify content.js running on the YouTube tab
    chrome.storage.local.set({ scrollIncrement: val });
  }

  // Triggered when typing or adjusting the numeric text box
  incrementInput.addEventListener('input', () => {
    syncAndSave(incrementInput.value);
  });

  // Triggered when dragging the new slider bar
  incrementSlider.addEventListener('input', () => {
    syncAndSave(incrementSlider.value);
  });
});