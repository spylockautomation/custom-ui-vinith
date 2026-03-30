// components/light-control.js

// --- 1. STANDARD LIGHT CONTROL ---
export function renderLightControl(isOpen, entityId, hass, cardConfig) {
  if (!isOpen || !entityId || !hass.states[entityId]) return '';

  const entity = hass.states[entityId];
  const name = entity.attributes.friendly_name || 'Light';
  const brightness255 = entity.attributes.brightness || 0;
  const brightnessPct = Math.round((brightness255 / 255) * 100);

  return `
    <div class="cover-overlay" onclick="window.ncPlatform.closeLightControl()">
      <div class="light-modal" onclick="event.stopPropagation()">
        
        <div class="back-icon-floating" onclick="window.ncPlatform.closeLightControl()">
           <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </div>

        <div class="light-title-centered">${name}</div>

        <div class="vertical-slider-container">
           <div class="slider-fill" style="height: ${brightnessPct}%;"></div>
           
           <div class="slider-handle-bar" id="slider-bar" style="bottom: ${brightnessPct}%;"></div>

           <input type="range" min="0" max="100" value="${brightnessPct}" class="vertical-range"
              style="width:200px;"
              onmousedown="var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
              ontouchstart="var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
              oninput="window.ncPlatform.updateLightSliderUI(this.value); var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
              onchange="window.ncPlatform.setLightBrightness('${entityId}', this.value)">
           
           <div class="slider-content-overlay">
               <div class="brightness-text">
                 <span id="brightness-val">${brightnessPct}</span>%
               </div>
               <div class="slider-icon-bottom">🔆</div>
           </div>
        </div>

      </div>
    </div>
  `;
}

// --- 2. RGB LIGHT CONTROL ---
export function renderRGBControl(isOpen, entityId, hass, cardConfig) {
  if (!isOpen || !entityId || !hass.states[entityId]) return '';

  const entity = hass.states[entityId];
  const name = entity.attributes.friendly_name || 'RGB Light';
  const state = entity.state; 
  
  const brightness255 = entity.attributes.brightness || 0;
  const brightnessPct = Math.round((brightness255 / 255) * 100);
  const currentRGB = entity.attributes.rgb_color || [0, 0, 0];

  const isActiveColor = (r, g, b) => {
    return state === 'on' && currentRGB[0] === r && currentRGB[1] === g && currentRGB[2] === b;
  };

  const renderColorBtn = (r, g, b, hexColor) => {
    const active = isActiveColor(r, g, b);
    const activeStyle = active ? 
      `border: 3px solid white; transform: scale(1.2); box-shadow: 0 0 15px ${hexColor};` : 
      `background: ${hexColor};`;
      
    return `<div class="color-btn" 
                 style="background: ${hexColor}; ${activeStyle}" 
                 onclick="window.ncPlatform.setLightColor('${entityId}', [${r},${g},${b}])">
            </div>`;
  };

  return `
    <div class="cover-overlay" onclick="window.ncPlatform.closeLightControl()">
      <div class="light-modal" onclick="event.stopPropagation()">
        
        <div class="back-icon-floating" onclick="window.ncPlatform.closeLightControl()">
           <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </div>

        <div class="light-title-centered">${name}</div>

        <div class="vertical-slider-container">
           <div class="slider-fill" style="height: ${brightnessPct}%;"></div>
           
           <div class="slider-handle-bar" id="slider-bar" style="bottom: ${brightnessPct}%;"></div>

           <input type="range" min="0" max="100" value="${brightnessPct}" class="vertical-range"
            style="width:200px;"
            onmousedown="var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
            ontouchstart="var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
            oninput="window.ncPlatform.updateLightSliderUI(this.value); var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
            onchange="window.ncPlatform.setLightBrightness('${entityId}', this.value)">
           
           <div class="slider-content-overlay">
               <div class="brightness-text">
                 <span id="brightness-val">${brightnessPct}</span>%
               </div>
               <div class="slider-icon-bottom">🔆</div>
           </div>
        </div>

        <div class="rgb-controls">
           ${renderColorBtn(255, 0, 0, '#ff4444')}   
           ${renderColorBtn(0, 255, 0, '#44ff44')}   
           ${renderColorBtn(0, 0, 255, '#4444ff')}   
           ${renderColorBtn(255, 255, 255, '#ffffff')} 
           <div class="color-picker-btn">
             <input type="color" class="native-color-input" 
                    onchange="window.ncPlatform.setLightHexColor('${entityId}', this.value)">
             <div class="color-wheel-icon">🎨</div>
           </div>
        </div>

      </div>
    </div>
  `;
}

// --- 3. TUNABLE WHITE CONTROL ---
export function renderTunableControl(isOpen, entityId, hass, cardConfig) {
  if (!isOpen || !entityId || !hass.states[entityId]) return '';

  const entity = hass.states[entityId];
  const name = entity.attributes.friendly_name || 'Light';
  const state = entity.state;
  const brightness255 = entity.attributes.brightness || 0;
  const brightnessPct = Math.round((brightness255 / 255) * 100);

  // ✅ Check if this card has inversion enabled
  let isInverted = false;
  if (window.ncPlatform) {
    const card = window.ncPlatform.findCardByEntity(entityId);
    isInverted = card?.invertColorTemp || false;
  }

  // Detect Current Temp (Kelvin)
  let currentK = entity.attributes.color_temp_kelvin;
  if (!currentK && entity.attributes.color_temp) {
      const val = entity.attributes.color_temp;
      currentK = (val > 1000) ? val : Math.round(1000000 / val);
  }
  if (!currentK) currentK = 0;

  // ✅ If inverted, we need to UN-INVERT the stored value to get the UI value
  // The bulb has the inverted value, but the UI should show what the USER clicked
  let displayK = currentK;
  if (isInverted && currentK > 0) {
      // ✅ SPECIAL CASE: Neutral (4000K) is NOT inverted, so don't un-invert it
      if (currentK === 4000) {
          displayK = 4000; // Keep as-is
      } else {
          // Reverse the inversion for Cool and Warm
          displayK = 2700 + 6500 - currentK;
      }
  }

  const getBtnStyle = (targetK, baseColor) => {
     let isActive = false;
     // ✅ Compare against displayK (the UI value) instead of currentK
     if (targetK === 6500 && displayK >= 5000) isActive = true;
     else if (targetK === 4000 && displayK >= 3500 && displayK <= 4500) isActive = true;
     else if (targetK === 2700 && displayK <= 3000 && displayK > 0) isActive = true;

     const activeCSS = isActive ? 
        `border: 2px solid #ffffff; box-shadow: 0 0 15px ${baseColor}80; transform: scale(1.05); opacity: 1; background: ${baseColor}; color: #000;` : 
        `border: 1px solid #333; opacity: 1; background: #1a1a1a; color: #fff;`;
     
        return `
        flex:1; 
        height: 90px; 
        border-radius: 24px; 
        font-weight: 700; 
        cursor: pointer; 
        display: flex; 
        flex-direction: column; 
        align-items: center; 
        justify-content: center; 
        gap: 6px; 
        font-size: 16px; 
        transition: all 0.2s ease;
        ${activeCSS}
     `;
  };

  return `
    <div class="cover-overlay" onclick="window.ncPlatform.closeTunableControl()">
      <div class="light-modal" onclick="event.stopPropagation()">
        
        <div class="back-icon-floating" onclick="window.ncPlatform.closeTunableControl()">
           <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </div>

        <div class="light-title-centered">${name}</div>

        <div class="vertical-slider-container">
           <div class="slider-fill" style="height: ${brightnessPct}%;"></div>
           
           <div class="slider-handle-bar" id="slider-bar" style="bottom: ${brightnessPct}%;"></div>

           <input type="range" min="0" max="100" value="${brightnessPct}" class="vertical-range"
            style="width:200px;"
            onmousedown="var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
            ontouchstart="var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
            oninput="window.ncPlatform.updateLightSliderUI(this.value); var c=this.closest('.vertical-slider-container'); if(c){this.style.width=c.offsetHeight+'px';}"
            onchange="window.ncPlatform.setLightBrightness('${entityId}', this.value)">
           
           <div class="slider-content-overlay">
               <div class="brightness-text">
                 <span id="brightness-val">${brightnessPct}</span>%
               </div>
               <div class="slider-icon-bottom">🔆</div>
           </div>
        </div>

        <div style="display:flex; gap:12px; width: 100%; margin-top: 5px; justify-content: space-between;">
          <button style="${getBtnStyle(6500, '#dbefff')}" 
                  onclick="window.ncPlatform.setLightTemp('${entityId}', 6500)">
            <span style="font-size:18px;">❄️</span> Cool
          </button>

          <button style="${getBtnStyle(4000, '#fff4d6')}" 
                  onclick="window.ncPlatform.setLightTemp('${entityId}', 4000)">
             <span style="font-size:18px;">⛅</span> Neutral
          </button>

          <button style="${getBtnStyle(2700, '#ffcca8')}" 
                  onclick="window.ncPlatform.setLightTemp('${entityId}', 2700)">
             <span style="font-size:18px;">🔥</span> Warm
          </button>
        </div>

      </div>
    </div>
  `;
}