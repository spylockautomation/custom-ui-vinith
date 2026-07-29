
// components/dialog.js
// Device Type Configuration
const DEVICE_TYPES = [
  { id: 'light', icon: '💡', label: 'Light' },
  { id: 'switch', icon: '🔌', label: 'Switch' },
  { id: 'fan', icon: '🌀', label: 'Fan' },
  { id: 'cover', icon: '🪟', label: 'Cover' },
  { id: 'climate', icon: '❄️', label: 'AC' },
  { id: 'sensor', icon: '📊', label: 'Sensor' },
  { id: 'button', icon: '🔘', label: 'Push Button' },
  { id: 'linked_auto', icon: '🔗', label: 'Linked Auto' },
  { id: 'master_ct', icon: '🌡️', label: 'Master CT' },
];

// Light Type Configuration
const LIGHT_TYPES = [
  { id: 'onoff', icon: '⚡', label: 'On/Off' },
  { id: 'dimmer', icon: '🎚️', label: 'Dimmer' },
  { id: 'rgb', icon: '🎨', label: 'RGB' },
  { id: 'tunable', icon: '🌡️', label: 'Tunable' },
];

// ✅ Extended Room Emojis List
const ROOM_EMOJIS = [
  '🚪','🧥','👞','🎒','🔑','🔔',
  '🏠','🏡','🏢',
  '🛋️','🪑','🖼️','💡','🪟',
  '🛏️','🛌','🌙','😴',
  '📺','🎮','🎬','📽️','🍿','🎥','🔊',
  '💻','🖥️','⌨️','🖱️','📂','📊','📚',
  '🍽️','🍴','🥗','🍲','🥤','🧂',
  '🛕','🪔','🙏','📿','🕉️','🌼',
  '🚿','🚽','🧻','🪥','🧼','🛁',
  '🧺','🧹',
  '🪜','⬆️','⬇️',
  '🚶','🛤️',
  '🌿','🌳','🌸','🌼','🍃','🪴',
  '🅿️','🚗','🚙','🏍️','🚲',
  '🏋️','💪','🏃','🧘',
  '🏊','💧','🌊','🏖️','🤿',
  '🍸','🍷','🥃','🍺','🧊',
  '🌇','🌤️'
];

// ✅ NEW: Custom SVG Icons List
const CARD_ICONS = [
  
    '1.svg', '2.svg', '3.svg', '4.svg', '5.svg', '6.svg',
    'ac.svg', 'air-conditioner (2).svg', 'air-conditioner.svg', 'amplifier.svg',
    'brightness (1).svg', 'bulb.svg', 'ceiling copy.svg',
    'ceiling-fan (1).svg', 'ceiling-fan (2).svg', 'ceiling-fan (3).svg', 'ceiling-fan (4).svg', 'ceiling-fan.svg',
    'ceiling-lamp (1).svg', 'ceiling-lamp (2).svg', 'ceiling-lamp (3).svg', 'ceiling-lamp_1.svg',
    'ceiling.svg', 'chandelier (2).svg', 'chandelier (3).svg', 'chandelier (4).svg', 'chandelier (5).svg',
    'chandelier_1.svg', 'contrast.svg', 'cooling-fan copy.svg', 'cooling-fan.svg',
    'curtain_close.svg', 'curtain_open.svg', 'curtain_stop.svg', 'curtains copy.svg', 'curtains.svg',
    'desk-lamp (1).svg', 'desk-lamp.svg', 'electric-fan copy.svg', 'electric-fan.svg',
    'electric.svg', 'electricity.svg', 'fan (2) copy 2.svg', 'fan (2) copy.svg', 'fan (2).svg',
    'fan (3) copy.svg', 'fan (3).svg', 'fan (4).svg', 'fav.svg',
    'floor-lamp (1).svg', 'floor-lamp (2).svg', 'floor-lamp (3).svg', 'floor-lamp.svg',
    'fluorescent.svg', 'home.svg', 'lamp (1).svg', 'led-light.svg',
    'led-strip (2).svg', 'led-strip 2.svg', 'led-strip.svg',
    'light-table.svg', 'light.svg', 'music.svg', 'new_fan_1 (1).svg',
    'power-plug.svg', 'power-socket (1).svg', 'power-socket.svg', 'power.svg',
    'projector.svg', 'scene_clap_2.svg', 'scene_clap.svg', 'scene.svg', 'scenes.svg',
    'socket (2).svg', 'spotlight (2).svg', 'spotlight (3).svg', 'spotlight (4).svg',
    'spotlight (6).svg', 'spotlight (8).svg', 'spotlight_5.svg', 'spotlight_7.svg',
    'stand-fan.svg', 'strip.svg', 'table-fan (1).svg', 'table-fan (2).svg', 'table-fan.svg',
    'table-lamp (1).svg', 'table-lamp.svg', 'ultraviolet.svg',
    'wall (1).svg', 'wall-lamp (1).svg', 'wall-lamp.svg', 'wall-socket.svg', 'wall.svg', 'wardrobe.svg', 'television.svg','robot-vacuum.svg', 'vacuum-cleaner.svg','wall (1).svg', 'lamp_n.svg',
    'Fan_wall.svg', 'chandlier_wall.svg',
    
];


function renderDeviceTypeSelector(selectedType) {
  return `
    <div class="dialog-section-title">Device Type</div>
    <div class="device-type-grid">
      ${DEVICE_TYPES.map(device => `
        <div class="device-type-btn ${selectedType === device.id ? 'selected' : ''}" 
             onclick="window.ncPlatform.setDeviceType('${device.id}')">
          <div class="device-type-icon">${device.icon}</div>
          <div class="device-type-label">${device.label}</div>
        </div>
      `).join('')}
    </div>
  `;
}

// Helper function to render light type selector
function renderLightTypeSelector(selectedType) {
  return `
    <div class="dialog-section-title">Light Control Type</div>
    <div class="light-type-grid">
      ${LIGHT_TYPES.map(light => `
        <div class="light-type-btn ${selectedType === light.id ? 'selected' : ''}" 
             onclick="window.ncPlatform.setLightType('${light.id}')">
          <div class="light-type-icon">${light.icon}</div>
          <div class="light-type-label">${light.label}</div>
        </div>
      `).join('')}
    </div>
  `;
}


// ✅ NEW: Helper function to render SVG icon selector for cards
function renderCardIconSelector(selectedIcon) {
  const iconBasePath = '/local/no_code_platform/icons/';
  
  return `
    <div class="dialog-section-title">Select Icon (Optional)</div>
    <div class="card-icon-grid">
      <div class="card-icon-option ${!selectedIcon ? 'selected' : ''}" 
           onclick="window.ncPlatform.setIcon('')"
           title="Default Icon">
        <div style="font-size:24px; color:#666;">✖️</div>
        <div style="font-size:9px; color:#888; margin-top:2px;">Default</div>
      </div>
      
      ${CARD_ICONS.map(iconFile => `
        <div class="card-icon-option ${selectedIcon === iconFile ? 'selected' : ''}" 
             onclick="window.ncPlatform.setIcon('${iconFile}')"
             title="${iconFile.replace('.svg', '').replace(/-|_/g, ' ')}">
          <img src="${iconBasePath}${iconFile}" 
               alt="${iconFile}" 
               style="width:100%; height:100%; object-fit:contain; filter: brightness(0) invert(1);">
        </div>
      `).join('')}
    </div>
  `;
}

// ✅ REVERTED: Helper function to render Emoji selector for rooms
function renderRoomIconSelector(selectedIcon) {
  return `
    <div class="dialog-section-title">Select Room Icon</div>
    <div class="card-icon-grid">
      <div class="card-icon-option ${!selectedIcon ? 'selected' : ''}" 
           onclick="window.ncPlatform.setIcon('')"
           title="Default Icon">
        <div style="font-size:24px; color:#666;">✖️</div>
        <div style="font-size:9px; color:#888; margin-top:2px;">Default</div>
      </div>
      
      ${ROOM_EMOJIS.map(emoji => `
        <div class="card-icon-option ${selectedIcon === emoji ? 'selected' : ''}" 
             onclick="window.ncPlatform.setIcon('${emoji}')"
             style="font-size: 28px; display: flex; align-items: center; justify-content: center; padding: 5px;">
          ${emoji}
        </div>
      `).join('')}
    </div>
  `;
}

export function renderDialog(isOpen, type, inputValue, selectedIcon, hass, editItemName, selectedDeviceType, selectedLightType, dialogName, editItemCard) {  
  if (!isOpen) return '';

  let content = '';
  let title = '';
  let saveAction = 'window.ncPlatform.saveItem()';
  let showDelete = false;

  const renderEntitySelector = (filterDomains = null) => {
    // ✅ ADD 'cover' and 'climate' TO THIS LIST
    // ✅ ADD 'cover' and 'climate' TO THIS LIST
    const domains = filterDomains || ['light', 'switch', 'cover', 'fan', 'climate', 'group', 'input_boolean', 'input_button', 'button', 'number', 'automation', 'scene', 'script', 'media_player', 'vacuum'];
    
    const entities = Object.keys(hass.states)
      .filter(eid => domains.includes(eid.split('.')[0]))
      .sort();
      
    const options = entities.map(eid => {
      const name = hass.states[eid].attributes.friendly_name || eid;
      const isSelected = (eid === inputValue) ? 'selected' : ''; 
      
      return `<option value="${eid}" ${isSelected}>${name} (${eid})</option>`;
    }).join('');

    return `
      <div class="dialog-section-title">Select Entity</div>
      <input id="entity-search" type="text" placeholder="Search entity..." 
             oninput="window.ncPlatform.filterEntities(this.value)">
             
      
      <select id="entity-select" size="5" 
              onchange="document.getElementById('entity-search').value = this.value; window.ncPlatform.updateDialogInput(this.value);"
              style="width:100%; padding:12px; background:#0a0a0a; color:white; border:1px solid #2a2a2a; border-radius:12px; margin-bottom:20px;">
        <option value="">-- None --</option>
        ${options}
      </select>
    `;
  };
  
  if (type === 'add-floor' || type === 'edit-floor') {
    title = type.includes('add') ? 'Add New Floor' : 'Edit Floor';
    if (type.includes('edit')) showDelete = true;
    content = `
      <div class="dialog-section-title">Floor Name</div>
      <input id="dialog-input" type="text" placeholder="e.g. Ground Floor" value="${inputValue}" 
             oninput="window.ncPlatform.updateDialogInput(this.value)"
             onkeyup="if(event.key === 'Enter') ${saveAction}">
    `;
  }
  
  else if (type === 'add-room' || type === 'edit-room') {
    title = type.includes('add') ? 'Add New Room' : 'Edit Room';
    if (type.includes('edit')) showDelete = true;
    if (!selectedIcon) selectedIcon = ROOM_EMOJIS[0];

    content = `
      <div class="dialog-section-title">Room Name</div>
      <input id="dialog-input" type="text" placeholder="e.g. Formal Living" value="${inputValue}" 
             oninput="window.ncPlatform.updateDialogInput(this.value)"
             onkeyup="if(event.key === 'Enter') ${saveAction}">
      
      <div class="dialog-section-title">Master Switch (Optional)</div>
      ${renderEntitySelector(['light', 'switch', 'group', 'input_boolean', 'fan'])}

      ${renderRoomIconSelector(selectedIcon)} `;
  }

  else if (type === 'add-card') {
    title = 'Add Device';
    const cardDomains = null;
    
    content = `
      ${renderEntitySelector(cardDomains)}
      
      <div class="dialog-section-title">Custom Name (Optional)</div>
      <input id="dialog-name-input" type="text" placeholder="Override Name">
      
      ${renderDeviceTypeSelector(selectedDeviceType)}
      
      ${selectedDeviceType === 'light' ? renderLightTypeSelector(selectedLightType) : ''}
      
      ${renderCardIconSelector(selectedIcon)}
      
      
      ${selectedDeviceType === 'light' && selectedLightType === 'tunable' ? `
        <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #2a2a2a; border-radius: 12px;">
          <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
            <input type="checkbox" 
                   id="invert-ct-checkbox" 
                   style="width: 20px; height: 20px; cursor: pointer;">
            <span style="color: #fff; font-size: 13px; font-weight: 600;">
              🔄 Invert Color Temperature (for mis-wired DT8 bulbs)
            </span>
          </label>
          <div style="font-size: 11px; color: #666; margin-top: 6px; margin-left: 30px;">
            Check this if Cool sends Warm and Warm sends Cool
          </div>
        </div>
      ` : ''}

      ${(selectedDeviceType === 'linked_auto' || (editItemCard && editItemCard.deviceTypeOverride === 'linked_auto')) ? `
        <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #32ADE6; border-radius: 12px;">
          <div class="dialog-section-title" style="margin-top: 0; color: #32ADE6;">🔗 Select 2nd Linked Entity</div>
          <input id="linked-entity-search" type="text" placeholder="Search second entity..." 
                 oninput="window.ncPlatform.filterEntities(this.value, 'linked-entity-select')"
                 style="width:100%; padding:10px; background:#111; color:white; border:1px solid #2a2a2a; border-radius:8px; margin-bottom:10px;">
          <select id="linked-entity-select" size="4" style="width:100%; padding:10px; background:#111; color:white; border:1px solid #2a2a2a; border-radius:8px;">
            <option value="">-- None --</option>
            ${Object.keys(hass.states).filter(eid => ['automation','switch','light','input_boolean'].includes(eid.split('.')[0])).sort().map(eid => {
              const name = hass.states[eid].attributes.friendly_name || eid;
              const isSelected = (editItemCard && editItemCard.linkedEntityId === eid) ? 'selected' : '';
              return '<option value="' + eid + '" ' + isSelected + '>' + name + ' (' + eid + ')</option>';
            }).join('')}
          </select>
          <div style="font-size:10px; color:#888; margin-top:10px;">Both entities will turn ON/OFF together when you tap the card.</div>
        </div>
      ` : ''}

      ${(selectedDeviceType === 'master_ct' || (editItemCard && (editItemCard.deviceTypeOverride === 'master_ct' || editItemCard.type === 'master_ct'))) ? `
        <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #32ADE6; border-radius: 12px;">
          <div class="dialog-section-title" style="margin-top: 0; color: #32ADE6;">🌡️ Target Light Entities</div>
          <textarea id="master-ct-targets" placeholder="light.bulb_1, light.bulb_2" 
                    style="width:100%; padding:10px; background:#111; color:white; border:1px solid #2a2a2a; border-radius:8px; min-height: 60px; resize: vertical;">${editItemCard && editItemCard.targetEntities ? editItemCard.targetEntities : ''}</textarea>
          <div style="font-size:10px; color:#888; margin-top:8px; margin-bottom: 12px;">Comma-separated list of entities to control together. (You can leave the "Select Entity" dropdown blank for this card).</div>
          
          <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; border-top: 1px solid #333; padding-top: 12px;">
            <input type="checkbox" id="invert-ct-checkbox" 
                   ${editItemCard && editItemCard.invertColorTemp ? 'checked' : ''}
                   style="width: 20px; height: 20px; cursor: pointer;">
            <span style="color: #fff; font-size: 13px; font-weight: 600;">🔄 Invert Color Temperature</span>
          </label>
        </div>
      ` : ''}

      <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #2a2a2a; border-radius: 12px;">
        <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
          <span style="color: #fff; font-size: 14px; font-weight: 700;">⭐ Add to Favourites</span>
          <input type="checkbox" 
                 id="favorite-checkbox" 
                 style="width: 20px; height: 20px; cursor: pointer; accent-color: #32ADE6;">
        </label>
      </div>

      <div style="margin-top: 8px; padding: 12px; background: #0a0a0a; border: 1px solid #2a2a2a; border-radius: 12px;">
        <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
          <span style="color: #fff; font-size: 14px; font-weight: 700;">🎬 Add to Scenes Tab</span>
          <input type="checkbox" 
                 id="scene-checkbox" 
                 style="width: 20px; height: 20px; cursor: pointer; accent-color: #32ADE6;">
        </label>
      </div>
    `;
  }
  
else if (type === 'edit-card') {
    title = 'Edit Device';
    showDelete = true;
    
    // ✅ Check if we are editing from the Favourites tab
    const isFavTab = window.ncPlatform && window.ncPlatform.state.activeTab === 'fav';
    const nameLabel = isFavTab ? 'Favourite Display Name' : 'Display Name';
    const nameHint = isFavTab ? '<div style="font-size:10px; color:#888; margin-top:-10px; margin-bottom:16px;">Only changes the name on the Favourites tab</div>' : '';

    content = `
      <div class="dialog-section-title">Target Entity (Read Only)</div>
      <input type="text" value="${editItemName}" disabled 
             style="opacity:0.5; cursor:not-allowed; background:#0a0a0a; border-color:#2a2a2a;">

      <div class="dialog-section-title">${nameLabel}</div>
      <input id="dialog-input" type="text" value="${inputValue}" 
             oninput="window.ncPlatform.updateDialogInput(this.value)"
             onkeyup="if(event.key === 'Enter') ${saveAction}">
      ${nameHint}
      
      ${renderDeviceTypeSelector(selectedDeviceType)}
      
      ${selectedDeviceType === 'light' ? renderLightTypeSelector(selectedLightType) : ''}
      
      ${renderCardIconSelector(selectedIcon)}

      ${(selectedDeviceType === 'light' || (editItemCard && (editItemCard.deviceTypeOverride === 'light' || editItemCard.type === 'light'))) && 
        (selectedLightType === 'tunable' || (editItemCard && editItemCard.lightType === 'tunable')) ? `
        <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #2a2a2a; border-radius: 12px;">
          <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
            <input type="checkbox" 
                   id="invert-ct-checkbox" 
                   ${editItemCard && editItemCard.invertColorTemp ? 'checked' : ''}
                   style="width: 20px; height: 20px; cursor: pointer;">
            <span style="color: #fff; font-size: 13px; font-weight: 600;">
              🔄 Invert Color Temperature (for mis-wired DT8 bulbs)
            </span>
          </label>
          <div style="font-size: 11px; color: #666; margin-top: 6px; margin-left: 30px;">
            Check this if Cool sends Warm and Warm sends Cool
          </div>
        </div>
      ` : ''}

      ${(selectedDeviceType === 'linked_auto' || (editItemCard && editItemCard.deviceTypeOverride === 'linked_auto')) ? `
        <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #32ADE6; border-radius: 12px;">
          <div class="dialog-section-title" style="margin-top: 0; color: #32ADE6;">🔗 Select 2nd Linked Entity</div>
          <input id="linked-entity-search" type="text" placeholder="Search second entity..." 
                 oninput="window.ncPlatform.filterEntities(this.value, 'linked-entity-select')"
                 style="width:100%; padding:10px; background:#111; color:white; border:1px solid #2a2a2a; border-radius:8px; margin-bottom:10px;">
          <select id="linked-entity-select" size="4" style="width:100%; padding:10px; background:#111; color:white; border:1px solid #2a2a2a; border-radius:8px;">
            <option value="">-- None --</option>
            ${Object.keys(hass.states).filter(eid => ['automation','switch','light','input_boolean'].includes(eid.split('.')[0])).sort().map(eid => {
              const name = hass.states[eid].attributes.friendly_name || eid;
              const isSelected = (editItemCard && editItemCard.linkedEntityId === eid) ? 'selected' : '';
              return '<option value="' + eid + '" ' + isSelected + '>' + name + ' (' + eid + ')</option>';
            }).join('')}
          </select>
          <div style="font-size:10px; color:#888; margin-top:10px;">Both entities will turn ON/OFF together when you tap the card.</div>
        </div>
      ` : ''}
      
      <div style="margin-top: 16px; padding: 12px; background: #0a0a0a; border: 1px solid #2a2a2a; border-radius: 12px;">
        <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
          <span style="color: #fff; font-size: 14px; font-weight: 700;">⭐ Add to Favourites</span>
          <input type="checkbox" 
                 id="favorite-checkbox" 
                 ${editItemCard && editItemCard.isFavorite ? 'checked' : ''}
                 style="width: 20px; height: 20px; cursor: pointer; accent-color: #32ADE6;">
        </label>
      </div>

      <div style="margin-top: 8px; padding: 12px; background: #0a0a0a; border: 1px solid #2a2a2a; border-radius: 12px;">
        <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
          <span style="color: #fff; font-size: 14px; font-weight: 700;">🎬 Add to Scenes Tab</span>
          <input type="checkbox" 
                 id="scene-checkbox" 
                 ${editItemCard && editItemCard.isSceneTab ? 'checked' : ''}
                 style="width: 20px; height: 20px; cursor: pointer; accent-color: #32ADE6;">
        </label>
      </div>

    `;
  }

  return `
    <div class="dialog-overlay" onclick="window.ncPlatform.closeDialog()">
      <div class="dialog" onclick="event.stopPropagation()">
        <h2>${title}</h2>
        ${content}
        <div class="dialog-buttons">
          ${showDelete ? `<button class="btn-delete" onclick="window.ncPlatform.confirmDelete()">Delete</button>` : ''}
          <button class="btn-cancel" onclick="window.ncPlatform.closeDialog()">Cancel</button>
          <button class="btn-save" onclick="${saveAction}">Save</button>
        </div>
      </div>
    </div>
  `;
}