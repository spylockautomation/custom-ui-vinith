// components/cover-control.js

// ==========================================
// ✅ CONFIGURATION
// ==========================================
const ICON_PATH = '/local/no_code_platform/icons/';

const ICONS = {
    open:  'curtain_open.svg',   // Main Icon & Open Button
    close: 'curtain_close.svg',  // Main Icon & Close Button
    stop:  'curtain_stop.svg'    // Stop Button
};

// CSS FILTERS (To colorize black SVG icons)
// 1. Ice Blue (#32ADE6) -> For Open/Close
const FILTER_ICE_BLUE = 'filter: brightness(0) invert(1);';

// 2. Red (#ff4444) -> For Stop
const FILTER_RED = 'filter: brightness(0) invert(1);';

// 3. White (Fallback/Main Icon)
const FILTER_WHITE = 'filter: brightness(0) invert(1);';


// ==========================================
// ✅ MAIN COMPONENT
// ==========================================

export function renderCoverControl(isOpen, entityId, hass, cardConfig) {
  if (!isOpen || !entityId || !hass.states[entityId]) return '';

  const entity = hass.states[entityId];
  const name = entity.attributes.friendly_name || 'Curtain';
  
  // 1. Get raw position from HA
  const rawPos = entity.attributes.current_position !== undefined ? entity.attributes.current_position : 0;
  
  // 2. INVERT THE LOGIC (100 - raw) so it represents % Closed
  const closedPos = 100 - rawPos;
  
  // 3. Status Logic: Shows "% Closed" or "Open"
  let statusText = 'Open';
  if (closedPos > 0) statusText = `${closedPos}% Closed`;

  return `
    <div class="cover-overlay" onclick="window.ncPlatform.closeCoverControl()">
      <div class="cover-modal" onclick="event.stopPropagation()">
        
        <div class="cover-close-btn" onclick="window.ncPlatform.closeCoverControl()">
           <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
             <path d="M15 18l-6-6 6-6"/> 
           </svg>
        </div>
        
        <div class="cover-info">
          <div class="cover-title">${name}</div>
          <div class="cover-status">${statusText}</div>
          
          <div class="cover-main-icon">
            ${getMainIcon(rawPos > 0)}
          </div>
        </div>

        <div class="cover-controls-row">
           <div class="cover-action-btn" onclick="window.ncPlatform.handleCoverOpen('${entityId}')">
             <div class="btn-icon">${getBtnIcon(ICONS.open, 'blue')}</div>
             <div class="btn-label" style="color:rgb(255, 255, 255);">Open</div>
           </div>

           <div class="cover-action-btn stop" onclick="window.ncPlatform.handleCoverStop('${entityId}')">
             <div class="btn-icon">${getBtnIcon(ICONS.stop, 'red')}</div>
             <div class="btn-label" style="color: rgb(255, 255, 255);">Stop</div>
           </div>

           <div class="cover-action-btn" onclick="window.ncPlatform.handleCoverClose('${entityId}')">
             <div class="btn-icon">${getBtnIcon(ICONS.close, 'blue')}</div>
             <div class="btn-label" style="color:rgb(255, 255, 255);">Close</div>
           </div>
        </div>

        <div class="cover-slider-container">
           <div class="slider-val-bubble" style="left: ${closedPos}%">${closedPos}%</div>
           <input type="range" min="0" max="100" value="${closedPos}" class="cover-slider"
                  oninput="window.ncPlatform.updateCoverSliderUI(this.value)"
                  onchange="window.ncPlatform.setCoverPosition('${entityId}', 100 - this.value)">
        </div>

      </div>
    </div>
  `;
}

// ==========================================
// ✅ HELPER FUNCTIONS
// ==========================================

function getMainIcon(isOpen) {
  const fileName = isOpen ? ICONS.open : ICONS.close;
  // Main Center Icon - Keeping White for contrast against black bg
  return `<img src="${ICON_PATH}${fileName}" 
               style="width:60px; height:60px; object-fit:contain; ${FILTER_WHITE}">`;
}

function getBtnIcon(fileName, colorType) {
  // Select Filter based on type
  const filter = colorType === 'red' ? FILTER_RED : FILTER_ICE_BLUE;
  
  return `<img src="${ICON_PATH}${fileName}" 
               style="width:28px; height:28px; object-fit:contain; ${filter}">`;
}