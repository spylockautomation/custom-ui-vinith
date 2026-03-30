// components/sidebar.js

export function renderSidebar(floorData, selectedRoomId, isEditMode, hass) {
  if (!floorData || !floorData.rooms || floorData.rooms.length === 0) {
    return '<div style="padding:20px; text-align:center; opacity:0.5; font-size:14px; color:#888;">No rooms created</div>';
  }

  return floorData.rooms.map((room, index) => {
    const bgClass = `bg-${index % 10}`;
    const isSelected = room.id === selectedRoomId ? 'selected' : '';
    const icon = room.icon || '🛋️'; 
    const editClass = isEditMode ? 'edit-state' : '';
    
    // --- 1. MASTER TOGGLE LOGIC FIX ---
    let toggleButtonsHTML = '';
    
    // Only show buttons if the room has a master entity AND it exists in Home Assistant
    if (room.masterEntity && hass && hass.states[room.masterEntity]) {
      const isOn = hass.states[room.masterEntity].state === 'on';
      
      toggleButtonsHTML = `
        <div class="toggle-group">
           <button class="toggle-btn ${isOn ? 'active' : ''}" 
                   onclick="event.stopPropagation(); window.ncPlatform.performAction('${room.masterEntity}', 'turn_on')">
             ON
           </button>
           <button class="toggle-btn ${!isOn ? 'active' : ''}" 
                   onclick="event.stopPropagation(); window.ncPlatform.performAction('${room.masterEntity}', 'turn_off')">
             OFF
           </button>
        </div>
      `;
    }

    // --- 2. RENDER CARD (WITH DRAG & DROP ATTRIBUTES) ---
    return `
      <div class="room-card ${bgClass} ${isSelected} ${editClass}" 
           draggable="${isEditMode ? 'true' : 'false'}"
           ondragstart="window.ncPlatform.handleRoomDragStart(event, '${room.id}')"
           ondragover="window.ncPlatform.handleRoomDragOver(event, '${room.id}')"
           ondrop="window.ncPlatform.handleRoomDrop(event, '${room.id}')"
           ondragend="window.ncPlatform.handleRoomDragEnd(event)"
           onclick="window.ncPlatform.handleRoomClick('${room.id}')">
        
        <div class="room-icon-corner" style="pointer-events: none;">${icon}</div>
        
        <div class="room-bottom-row" style="pointer-events: none;">
          <div class="room-name">${room.name}</div>
          
          <div style="pointer-events: auto;">
             ${toggleButtonsHTML}
          </div>
          
        </div>

      </div>
    `;
  }).join('');
}