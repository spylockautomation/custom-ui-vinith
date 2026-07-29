
// components/favorites.js
import { renderCard } from './cards.js';

export function renderFavorites(data, hass, isEditMode) {
  // --- 1. HEADER & SETTINGS GEAR ---
  const isAdmin = hass && hass.user && hass.user.is_admin;
  
  let headerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
      <div style="font-size: 16px; font-weight: 800; color: white; margin-left: 5px;">Welcome Home!</div>
      ${isAdmin ? `
        <div class="icon-btn settings-btn ${isEditMode ? 'active' : ''}" 
             style="width: 36px; height: 36px; background: rgba(0,0,0,0.4); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.15);"
             onclick="window.ncPlatform.toggleEditMode()">
          ⚙️
        </div>
      ` : ''}
    </div>
  `;

  // --- 2. WEATHER (METEOROLOGIST) CARD ---
  let weatherHTML = '';
  if (hass) {
    // ✅ Hardcoded to your specific weather entity
    let weatherEntityId = 'weather.forecast_home';
    
    // Safety fallback just in case the entity is offline or renamed later
    if (!hass.states[weatherEntityId]) {
      weatherEntityId = Object.keys(hass.states).find(eid => eid.startsWith('weather.'));
    }
    
    const weather = weatherEntityId ? hass.states[weatherEntityId] : null;

    if (weather) {
      const condition = weather.state; 
      const temp = weather.attributes.temperature || '--';
      const humidity = weather.attributes.humidity || '--';
      const name = weather.attributes.friendly_name || 'Forecast Home';
      
      let icon = '☁️';
      let iconColor = '#888';
      if (condition.includes('sun') || condition === 'clear') { icon = '☀️'; iconColor = '#FFD700'; }
      else if (condition.includes('rain')) { icon = '🌧️'; iconColor = '#4a9eff'; }
      else if (condition.includes('partlycloudy')) { icon = '⛅'; iconColor = '#ccc'; }

      weatherHTML = `
        <div class="weather-card">
          <div class="weather-left">
            <div class="weather-icon" style="color: ${iconColor};">${icon}</div>
            <div class="weather-info">
              <div class="weather-state">${condition.charAt(0).toUpperCase() + condition.slice(1)}</div>
              <div class="weather-name">${name}</div>
            </div>
          </div>
          <div class="weather-right">
            <div class="weather-temp">${temp} °C</div>
            <div class="weather-humidity">💧 ${humidity}%</div>
          </div>
        </div>
      `;
    } else {
      weatherHTML = `
        <div class="weather-card" style="justify-content: center; color: #888;">No Weather Entity Found</div>
      `;
    }
  }

  // --- 3. GATHER & GROUP FAVORITE CARDS ---
  let hasFavorites = false;
  let favoritesHTML = '';

  data.forEach(floor => {
    let floorFavs = [];
    
    // Find all favorites on this floor and pass the floor/room ID for editing
    (floor.rooms || []).forEach(room => {
      (room.cards || []).forEach(card => {
        if (card.isFavorite) {
          floorFavs.push({ ...card, floorId: floor.id, roomId: room.id });
        }
      });
    });

    if (floorFavs.length > 0) {
      hasFavorites = true;
      
      let groupedByType = {};
      floorFavs.forEach(c => {
        const type = c.deviceTypeOverride || c.type || (c.entityId ? c.entityId.split('.')[0] : 'other');
        if (!groupedByType[type]) groupedByType[type] = [];
        groupedByType[type].push(c);
      });

      favoritesHTML += `
        <div class="fav-floor-header" style="margin-top: 2px; margin-bottom: 0px;">${floor.name}</div>
      `;

      Object.keys(groupedByType).forEach(type => {
        let typeTitle = type.toUpperCase() + 'S'; 
        if (type === 'climate_custom' || type === 'climate') typeTitle = 'AC UNITS';
        if (type === 'switch') typeTitle = 'SWITCHES';

        
        favoritesHTML += `
          <div class="section-label" style="margin-top: 0px; margin-bottom: 4px;">${typeTitle}</div>
        `;
        
        // --- ☀️ AC CUSTOM CARD RENDER LOGIC ---
        if (type === 'climate' || type === 'climate_custom') {
          favoritesHTML += `<div class="ac-cards-grid" style="padding: 0; gap: 8px; margin-bottom: 16px;">`;
          
          favoritesHTML += groupedByType[type].map(card => {
            const c = card.custom_entities || {};
            
            let isActive = false;
            if (c.power && hass && hass.states[c.power]) {
                isActive = hass.states[c.power].state === 'on';
            }

            let state = 'off';
            if (c.mode_control && hass && hass.states[c.mode_control]) {
                state = hass.states[c.mode_control].state.toLowerCase();
            }

            let currentTemp = '--';
            if (c.room_temp && hass && hass.states[c.room_temp]) {
                const t = parseFloat(hass.states[c.room_temp].state);
                if (!isNaN(t)) currentTemp = Math.round(t);
            }

            let modeClass = '';
            if (state === 'cool') modeClass = 'cool';
            if (state === 'heat') modeClass = 'heat';
            if (state === 'dry') modeClass = 'dry';

            const clickAction = isEditMode 
              ? `event.stopPropagation(); window.ncPlatform.state.selectedFloorId = '${card.floorId}'; window.ncPlatform.state.selectedRoomId = '${card.roomId}'; window.ncPlatform.openEditDialog('card', '${card.id}');`
              : `window.ncPlatform.openACControl('${card.entityId}', '${card.name || ''}')`;

            return `
              <div class="device-card type-climate ${modeClass} ${isActive ? 'active' : ''} ${isEditMode ? 'card-edit-mode' : ''}"
                   onclick="${clickAction}">
                
                <div class="card-top-row" style="justify-content: space-between; align-items: center;">
                  <div class="room-temp-display" style="font-weight: 800; line-height: 1; color: #32ADE6;">
                    ${currentTemp}°
                  </div>
                  <div class="ac-toggle-btn ${isActive ? 'active' : ''}" 
                       style="font-size: 14px; padding: 4px 10px; border: 1px solid ${isActive ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)'};"
                       onclick="event.stopPropagation(); window.ncPlatform.toggleACPower('${c.power}', ${!isActive})">
                    ${isActive ? 'ON' : 'OFF'}
                  </div>
                </div>

                <div class="card-bottom-row" style="margin-top: auto;">
                  <div class="card-name" style="color: ${isActive ? '#000000' : '#ffffff'};">
                       ${card.name || 'AC Unit'}
                  </div>
                </div>
              </div>
            `;
          }).join('');
          
          favoritesHTML += `</div>`;
        } 
        
        // --- 💡 STANDARD CARD RENDER LOGIC ---
        else {
          favoritesHTML += `<div class="cards-grid" style="gap: 8px; margin-bottom: 16px; padding: 0;">`;
          favoritesHTML += groupedByType[type].map(card => {
            let html = renderCard(card, hass, isEditMode);
            
            // ✅ Fix routing so main.js knows exactly which floor/room this card belongs to
            if (isEditMode) {
              html = html.replace(
                `window.ncPlatform.openEditDialog('card', '${card.id}')`,
                `window.ncPlatform.state.selectedFloorId = '${card.floorId}'; window.ncPlatform.state.selectedRoomId = '${card.roomId}'; window.ncPlatform.openEditDialog('card', '${card.id}')`
              );
            }
            return html;
          }).join('');
          favoritesHTML += `</div>`;
        }
      });
    }
  });

  if (!hasFavorites) {
    favoritesHTML = `
      <div style="text-align:center; padding:60px 20px; opacity:0.5; color:#888;">
        <div style="font-size:40px; margin-bottom:15px;">⭐</div>
        <div style="font-size:16px;">No favourites added yet</div>
        <div style="font-size:12px; margin-top:10px;">Edit a device on the Home tab to add it here</div>
      </div>
    `;
  }

  // --- 4. RETURN FULL LAYOUT ---
  return `
    <div class="main-layout" style="height:100%;">
      <div class="detail-content-wrapper" style="padding: 6px; padding-top: 10px;">
        ${headerHTML}
        ${weatherHTML}
        <div style="margin-top: 8px;">
          ${favoritesHTML}
        </div>
      </div>
    </div>
  `;
}