// components/fan-control.js

const BACK_ICON = `
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M15 18l-6-6 6-6"/>
  </svg>
`;

export function renderFanControl(isOpen, entityId, hass) {
    if (!isOpen || !entityId || !hass.states[entityId]) return '';
  
    const entity = hass.states[entityId];
    const name = entity.attributes.friendly_name || 'Fan';
    const state = entity.state; 
    const speed = entity.attributes.percentage || 0; 
  
    // Ice Blue for Fan ON
    const activeColor = '#32ADE6';
    const iconColor = state === 'on' ? activeColor : '#333';
    
    return `
      <div class="cover-overlay" onclick="window.ncPlatform.closeFanControl()">
        <div class="fan-modal" onclick="event.stopPropagation()">
          
          <div class="fan-close-btn" onclick="window.ncPlatform.closeFanControl()">
             ${BACK_ICON}
          </div>
  
          <div class="fan-header">
            <div class="fan-title">${name}</div>
            <div style="font-size: 14px; color: #888; font-weight: 600; margin-top: 4px;">
                ${state === 'on' ? `${speed}% Speed` : 'Off'}
            </div>
            
            <div style="font-size: 80px; margin-top: 20px; color: ${iconColor}; animation: ${state === 'on' ? 'spin 1.5s linear infinite' : 'none'}; transition: color 0.3s;">
               🌀
            </div>
          </div>
  
          <div class="vertical-slider-container">
             <div class="slider-fill" style="height: ${speed}%; background: ${activeColor};"></div>
             
             <input type="range" min="0" max="100" value="${speed}" class="vertical-range"
                    oninput="window.ncPlatform.updateFanSliderUI(this.value)"
                    onchange="window.ncPlatform.setFanSpeed('${entityId}', this.value)">
             
             <div class="brightness-text">
               <span id="fan-val">${speed}</span>%
             </div>
             
             <div class="slider-icon-bottom">💨</div>
          </div>
  
          <div class="cover-quick-actions">
             <div class="quick-btn" onclick="window.ncPlatform.setFanSpeed('${entityId}', 33)">1</div>
             <div class="quick-btn" onclick="window.ncPlatform.setFanSpeed('${entityId}', 66)">2</div>
             <div class="quick-btn" onclick="window.ncPlatform.setFanSpeed('${entityId}', 100)">3</div>
             <div class="quick-btn stop" onclick="window.ncPlatform.toggleEntity('${entityId}')">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
             </div>
          </div>
  
        </div>
      </div>
    `;
}