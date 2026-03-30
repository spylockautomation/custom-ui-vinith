// components/scenes.js

export function renderScenes(data, hass, isEditMode) {
    const floorGroups = [];
    const globalAutomations = []; 
    
    let activeScenesCount = 0;
  
    // 1. Data Processing & Sorting
    (data || []).forEach(floor => {
      const scenesAndDevices = [];
  
      (floor.rooms || []).forEach(room => {
        (room.cards || []).forEach(card => {
          
          if (card.isSceneTab) {
             const entityId = card.entityId || '';
             const domain = entityId.split('.')[0] || 'unknown';
             
             const isLinkedAuto = card.deviceTypeOverride === 'linked_auto';
             const effectiveCategory = (domain === 'automation' || isLinkedAuto) ? 'automation' : 'scene';
  
             let isActive = false;
  
             // Check native Home Assistant state
             if (hass && hass.states[entityId]) {
               const state = hass.states[entityId].state;
               isActive = (state === 'on' || state === 'open');
               
               if (isActive && effectiveCategory === 'scene') {
                   activeScenesCount++;
               }
             }
  
             const item = { ...card, floorId: floor.id, roomId: room.id, isActive, domain, isLinkedAuto };
  
             if (effectiveCategory === 'automation') {
               globalAutomations.push(item);
             } else {
               scenesAndDevices.push(item);
             }
          }
        });
      });
  
      if (scenesAndDevices.length > 0) {
        floorGroups.push({ id: floor.id, name: floor.name, scenesAndDevices });
      }
    });
  
    const isAdmin = hass && hass.user && hass.user.is_admin;
  
  // 2. HERO HEADER (Exact AC Style + Custom Shorter Height)
    const heroHTML = `
      <div class="header-container" style="background-image: url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1600&auto=format&fit=crop'); height: 115px; min-height: 80px; padding: 10px 15px;">
        
        ${isAdmin ? `
          <div class="ac-header-settings ${isEditMode ? 'active' : ''}" 
               onclick="window.ncPlatform.toggleEditMode()">
               ⚙️
          </div>
        ` : ''}
  
        <div class="header-title" style="margin-top: auto; padding-bottom: 5px;">
            Scenes
        </div>
  
        <div class="status-pill ${activeScenesCount > 0 ? 'active' : ''}">
            <span class="pill-dot"></span>
            <span class="pill-text">${activeScenesCount > 0 ? activeScenesCount + ' Active' : 'All Ready'}</span>
        </div>
  
      </div>
    `;
  
    // 3. HELPER FUNCTION TO RENDER CARDS
    const renderCardGrid = (items) => {
      return items.map(item => {
        const entityId = item.entityId;
        const name = item.favName || item.name || 'Unknown';
        const isActive = item.isActive;
        const domain = item.domain;
        const isLinkedAuto = item.isLinkedAuto;
  
        let isToggleable = ['automation', 'switch', 'light', 'fan', 'input_boolean'].includes(domain) || isLinkedAuto;
        let statusText = isToggleable ? (isActive ? 'ON' : 'OFF') : 'RUN';
        if (domain === 'cover') statusText = isActive ? 'OPEN' : 'CLOSED';
  
        const clickAction = isEditMode 
          ? `event.stopPropagation(); window.ncPlatform.state.selectedFloorId = '${item.floorId}'; window.ncPlatform.state.selectedRoomId = '${item.roomId}'; window.ncPlatform.openEditDialog('card', '${item.id}');`
          : (!isToggleable && (domain === 'scene' || domain === 'script')
              ? `window.ncPlatform._hass.callService('${domain}', 'turn_on', { entity_id: '${entityId}' })`
              : `window.ncPlatform.toggleEntity('${entityId}')`);
  
        let iconStr = '⚡';
        if (domain === 'scene' || domain === 'script') iconStr = '🎬';
        else if (domain === 'light') iconStr = '💡';
        else if (domain === 'switch') iconStr = '🔌';
        else if (domain === 'fan') iconStr = '🌀';
        else if (domain === 'cover') iconStr = '🪟';
        if (isLinkedAuto) iconStr = '🔗';
  
        let iconHTML = `<div class="card-icon">${iconStr}</div>`;
        if (item.customIcon) {
           iconHTML = `<div class="card-icon"><img src="/local/no_code_platform/icons/${item.customIcon}" class="custom-card-icon"></div>`;
        }
  
        const dragAttrs = isEditMode ? `
          draggable="true" 
          ondragstart="window.ncPlatform.handleCardDragStart(event, '${item.id}', '${item.roomId}')"
          ondragover="window.ncPlatform.handleCardDragOver(event, '${item.id}')"
          ondragend="window.ncPlatform.handleCardDragEnd(event)"
          ondrop="window.ncPlatform.handleCardDrop(event, '${item.id}', '${item.roomId}')"
        ` : '';
  
        const dragClass = (window.ncPlatform && window.ncPlatform.state.dragOverCardId === item.id) ? 'drag-over' : '';
  
        return `
          <div class="device-card type-climate ${dragClass} ${isActive ? 'active' : ''} ${isEditMode ? 'card-edit-mode' : ''}"
               onclick="${clickAction}"
               style="${isEditMode ? 'cursor: grab;' : ''}"
               ${dragAttrs}>
            
            <div class="card-top-row" style="justify-content: space-between; align-items: center; pointer-events: none;">
              ${iconHTML}
              <div class="ac-toggle-btn ${isActive ? 'active' : ''}" 
                   style="font-size: 11px; padding: 4px 10px; border: 1px solid ${isActive ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)'};">
                ${statusText}
              </div>
            </div>
  
            <div class="card-bottom-row" style="margin-top: auto; pointer-events: none;">
              <div class="card-name" style="color: ${isActive ? '#000000' : '#ffffff'};">
                   ${name}
              </div>
            </div>
          </div>
        `;
      }).join('');
    };
  
  // 4. RENDER LAYOUT
    let floorsHTML = '';
    
    if (floorGroups.length === 0 && globalAutomations.length === 0) {
      floorsHTML = `
        <div style="text-align:center; padding:60px 20px; opacity:0.5; color:#888;">
          <div style="font-size:40px; margin-bottom:15px;">🎬</div>
          <div style="font-size:16px;">No scenes or automations yet</div>
          <div style="font-size:12px; margin-top:10px;">Edit a device and check "Add to Scenes Tab" to see it here</div>
        </div>
      `;
    } else {
      // 🥇 A. SCENES & DEVICES
      if (floorGroups.length > 0) {
        floorsHTML += `
          <div class="floor-section" style="margin-bottom: 5px;">
            
            <div class="floor-header" style="margin-bottom: 3px;">Scenes</div>
        `;
        
        floorsHTML += floorGroups.map(group => `
            <div class="section-label" style="margin-top: 3px; margin-bottom: 3px;">${group.name.toUpperCase()}</div>
            
            <div class="ac-cards-grid" style="padding:0; margin-bottom: 10px;">
              ${renderCardGrid(group.scenesAndDevices)}
            </div>
        `).join('');
        
        floorsHTML += `</div>`;
      }
      
      // 🥈 B. ALL AUTOMATIONS
      if (globalAutomations.length > 0) {
        floorsHTML += `
          <div class="floor-section" style="margin-top: 3px; padding-top: 10px; border-top: 1px dashed rgba(255,255,255,0.1);">
            
            <div class="floor-header" style="margin-bottom: 10px;">Automations</div>
            
            <div class="ac-cards-grid" style="padding:0; margin-bottom: 10px;">
              ${renderCardGrid(globalAutomations)}
            </div>
          </div>
        `;
      }
    }
  
    // 5. RETURN FULL LAYOUT
    return `
      <div class="main-layout" style="height:100%;">
        <div class="ac-scroll-container" style="padding: 6px; width:100%; box-sizing:border-box; overflow-y:auto; padding-bottom: 10px; height:100%;">
          ${heroHTML}
          ${floorsHTML}
        </div>
      </div>
    `;
  }