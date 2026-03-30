

// components/music-card.js

// --- 1. THE MAIN DASHBOARD (Lists Rooms & Mini Cards) ---
export function renderMusicDashboard(data, hass, isEditMode) {
  const floorGroups = [];
  let totalActive = 0;

  // 1. Scan data for Media Players
  (data || []).forEach(floor => {
    const musicOnFloor = [];
    (floor.rooms || []).forEach(room => {
      (room.cards || []).forEach(card => {
        // Strict Check: Only media_player entities
        if (card.type === 'media_player' || (card.entityId && card.entityId.startsWith('media_player.'))) {
           const entity = hass ? hass.states[card.entityId] : null;
           if (entity) {
             musicOnFloor.push({ 
               name: card.name, 
               entity: entity,
               floorId: floor.id,
               roomId: room.id, 
               cardId: card.id
             });
             if (entity.state === 'playing') totalActive++;
           }
        }
      });
    });
    
    if (musicOnFloor.length > 0 || isEditMode) {
      floorGroups.push({ id: floor.id, name: floor.name, players: musicOnFloor });
    }
  });

  // 2. HEADER
  const heroHTML = `
    <div class="header-container" style="background-image: url('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop');">
        <div class="ac-header-settings ${isEditMode ? 'active' : ''}" 
             onclick="window.ncPlatform.toggleEditMode()">⚙️</div>
        <div class="header-title"><h2>Music Players</h2></div>
        <div class="status-pill ${totalActive > 0 ? 'active' : ''}">
            <span class="pill-dot"></span>
            <span class="pill-text">${totalActive > 0 ? totalActive + ' Playing' : 'All Paused'}</span>
        </div>  
    </div>
  `;

  // 3. RENDER FLOORS & PLAYERS
  const floorsHTML = floorGroups.map(group => `
    <div class="floor-section">
      <div class="floor-header">
         ${group.name}
      </div>
      
      <div class="ac-cards-grid" style="padding:0;"> 
        ${group.players.map(item => renderMiniMusicCard(item, isEditMode)).join('')}
        
        ${isEditMode ? `
          <div class="device-card add-card-style" 
               onclick="window.ncPlatform.handleAddMusicClick('${group.id}')" 
               style="cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; border:2px dashed #444; background:transparent;">
             <div style="font-size:32px; color:#666;">+</div>
             <div style="font-size:10px; font-weight:700; color:#666; margin-top:5px;">ADD PLAYER</div>
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');

  return `
    <div class="main-layout" style="height:100%;">
        <div class="music-dashboard-scroll-area" style="padding: 10px; width:100%; box-sizing:border-box; overflow-y:auto; padding-bottom: 100px;">
            ${heroHTML}
            ${floorsHTML}
            ${floorGroups.length === 0 && !isEditMode ? `<div style="text-align:center; color:#666; margin-top:50px;">No Media Players found.<br>Tap ⚙️ to add one.</div>` : ''}
        </div>
    </div>
  `;
}

// --- 2. MINI MUSIC CARD (The Tile) ---
function renderMiniMusicCard(item, isEditMode) {
  const e = item.entity;
  const isPlaying = e.state === 'playing';
  const track = e.attributes.media_title || e.attributes.source || 'Idle';
  
  // Click Action: Open the Full Popup
  const clickAction = isEditMode 
     ? `event.stopPropagation(); window.ncPlatform.openEditDialog('card', '${item.cardId}');`
     : `window.ncPlatform.openMusicControl('${e.entity_id}')`;

  return `
    <div class="device-card ${isPlaying ? 'active' : ''} ${isEditMode ? 'card-edit-mode' : ''}"
         onclick="${clickAction}"
         style="aspect-ratio: 1/1; display:flex; flex-direction:column; justify-content:space-between; position:relative; overflow:hidden;">
      
      ${e.attributes.entity_picture ? `
        <div style="position:absolute; inset:0; background-image:url('${e.attributes.entity_picture}'); background-size:cover; opacity:0.3; filter:blur(10px);"></div>
      ` : ''}

      <div class="card-top-row" style="z-index:1;">
        <div class="card-icon" style="color:${isPlaying ? '#ff9800' : '#888'}; font-size:24px;">
          ${isPlaying ? '🎵' : '🔇'}
        </div>
        <div class="card-status-text" style="font-size:11px; font-weight:700; opacity:0.7; color:${isPlaying ? '#000' : '#fff'};">
           ${e.state.toUpperCase()}
        </div>
      </div>

      <div class="card-bottom-row" style="z-index:1; flex-direction:column; align-items:flex-start; gap:2px;">
        <div class="card-name" style="font-size:13px; font-weight:700; line-height:1.2; ${isPlaying ? 'color:#000;' : ''}">
          ${item.name || e.attributes.friendly_name}
        </div>
        <div style="font-size:10px; opacity:0.8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%; ${isPlaying ? 'color:#000;' : ''}">
          ${track}
        </div>
      </div>
    </div>
  `;
}



// --- 3. THE FULL POPUP (COMPACT & ICE BLUE) ---
export function renderMusicPopup(isOpen, entityId, hass, cardConfig) {
  if (!isOpen || !entityId) return '';
  
  const entity = hass ? hass.states[entityId] : null;
  if (!entity) return '';

  const displayName = (cardConfig && cardConfig.name) ? cardConfig.name : (entity.attributes.friendly_name || "Music");

  const POPUP_STYLES = `
    .music-view-container { 
      padding: 24px 8px;
      padding-top: 40px; 
      font-family: 'Mulish', sans-serif;
      color: #fff;
      box-sizing: border-box;
    }
    .music-player-card {
      background: #1e1e1e;
      border-radius: 18px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .music-device-name { 
      font-size: 18px; 
      font-weight: 700; 
      color: #fff;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .music-sub-text { 
      font-size: 13px; 
      color: #888; 
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .music-controls-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .play-btn-circle {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      border: 2px solid #666;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: all 0.2s;
      background: transparent;
    }
    .play-btn-circle:active { transform: scale(0.92); }
    .music-slider-container {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .music-slider {
      flex: 1;
      -webkit-appearance: none;
      appearance: none;
      height: 4px;
      border-radius: 2px;
      background: #333; 
      outline: none;
      cursor: pointer;
    }
    .music-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #00d1ed;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
    }
    .vol-icon { font-size: 20px; cursor: pointer; flex-shrink: 0; }
    .music-section-header {
      font-size: 14px;
      font-weight: 700;
      color: #00d1ed;
      margin: 20px 0 10px 0;
      padding-bottom: 8px;
      border-bottom: 1px solid #222;
    }
    .music-list-box {
      background: #1e1e1e;
      border-radius: 14px;
      overflow: hidden;
      margin-bottom: 8px;
    }
    .music-list-header {
      font-size: 11px;
      font-weight: 700;
      color: #555;
      letter-spacing: 1px;
      text-transform: uppercase;
      padding: 12px 16px 8px 16px;
    }
    .radio-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      cursor: pointer;
      transition: background 0.15s;
      border-top: 1px solid #2a2a2a;
    }
    .radio-item:active { background: rgba(255,255,255,0.05); }
    .radio-circle {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 2px solid #444;
      flex-shrink: 0;
      position: relative;
      transition: border-color 0.2s;
    }
    .radio-item.active .radio-circle {
      border-color: #00d1ed;
    }
    .radio-item.active .radio-circle::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #00d1ed;
    }
    .radio-label {
      font-size: 14px;
      color: #ccc;
      font-weight: 500;
    }
    .radio-item.active .radio-label { color: #fff; font-weight: 600; }
    .music-action-buttons {
      display: flex;
      gap: 12px;
      margin-top: 8px;
    }
    .music-action-btn {
      flex: 1;
      background: #1e1e1e;
      border-radius: 14px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: background 0.2s;
      border: 1px solid #2a2a2a;
    }
    .music-action-btn:active { background: #2a2a2a; }
    .action-btn-icon { font-size: 24px; }
    .action-btn-label { 
      font-size: 12px; 
      font-weight: 600; 
      color: #888; 
      text-align: center;
    }
  `;

  const isPlaying = entity.state === 'playing';
  const volume = Math.round((entity.attributes.volume_level || 0) * 100);
  const currentSource = entity.attributes.source || 'Wifi';
  const currentMode = entity.attributes.sound_mode || 'None';
  const isMuted = entity.attributes.is_volume_muted || false;
  
  const sourceList = entity.attributes.source_list || ['Wifi', 'Line in', 'Bluetooth', 'Optical'];
  const modeList = entity.attributes.sound_mode_list || ['None', 'Classic', 'Pop', 'Jazz', 'Vocal'];

  const playIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  const pauseIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
  const volIcon = isMuted ? '🔇' : '🔊';

  return `
    <style>${POPUP_STYLES}</style>
    <div class="cover-overlay" 
         style="display:flex; align-items:center; justify-content:center; z-index:9999; backdrop-filter:blur(15px); background:rgba(0,0,0,0.95);"
         onclick="window.ncPlatform.closeMusicControl()">
      
      <div class="ac-popup-wrapper music-popup-scroll-area" onclick="event.stopPropagation()" 
           style="width: 100%; height: 100%; background: #000; border: none; border-radius: 0; overflow-y: auto; position: relative;">
           
           <div class="music-view-container" style="padding: 24px 8px; padding-top: 40px;">
              
              <div style="display:flex; align-items:center; margin-bottom:12px; cursor:pointer; width: fit-content;" 
                   onclick="event.stopPropagation(); window.ncPlatform.closeMusicControl()">
                 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#aaa" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="margin-right:14px;"><path d="M15 18l-6-6 6-6"/></svg>
                 <div style="font-size:22px; font-weight:700; color:#fff; letter-spacing: 0.5px;">${displayName}</div>
              </div>

              <div class="music-player-card">
                 
                 <div style="display:flex; align-items:center; gap:16px; margin-bottom: 20px;">
                    <div style="width:48px; height:48px; background:#2a2a2a; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#00d1ed; flex-shrink:0;">
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
                    </div>
                    <div class="music-info-row" style="flex:1; overflow:hidden;">
                       <div class="music-device-name">${entity.attributes.friendly_name}</div>
                       <div class="music-sub-text">${entity.attributes.media_title || entity.attributes.media_artist || 'No Track Playing'}</div>
                    </div>
                 </div>

                 <div class="music-controls-row">
                    <div class="play-btn-circle" 
                         style="border-color:${isPlaying ? '#00d1ed' : '#666'}; color:${isPlaying ? '#00d1ed' : '#fff'};"
                         onclick="event.stopPropagation(); window.ncPlatform.toggleMusicPlay('${entityId}')">
                       ${isPlaying ? pauseIcon : playIcon}
                    </div>

                    <div class="music-slider-container">
                       <input type="range" class="music-slider" min="0" max="100" value="${volume}"
       style="background: linear-gradient(to right, #00d1ed ${volume}%, #333 ${volume}%);"
       onclick="event.stopPropagation()"
       onchange="event.stopPropagation(); window.ncPlatform.setMusicVolume('${entityId}', this.value)"
       oninput="event.stopPropagation(); 
                this.nextElementSibling.innerText = this.value + '%';
                this.style.background = 'linear-gradient(to right, #00d1ed ' + this.value + '%, #333 ' + this.value + '%)';">
                       <span style="margin-left:10px; font-size:12px; color:#888;">${volume}%</span>
                    </div>
                    
                    <div class="vol-icon" 
                         onclick="event.stopPropagation(); window.ncPlatform.toggleMusicMute('${entityId}')" 
                         style="cursor:pointer;">${volIcon}</div>
                 </div>
              </div>

              <div class="music-section-header">Browse Media Sources</div>
              <div class="music-list-box">
                 <div class="music-list-header">Source</div>
                 ${sourceList.map(src => `
                    <div class="radio-item ${currentSource === src ? 'active' : ''}" 
                         onclick="event.stopPropagation(); window.ncPlatform.setMusicSource('${entityId}', '${src}')">
                       <div class="radio-circle"></div>
                       <div class="radio-label">${src}</div>
                    </div>
                 `).join('')}
              </div>

              ${modeList.length > 0 ? `
                  <div class="music-section-header">Sound Mode</div>
                  <div class="music-list-box">
                     <div class="music-list-header">Select mode</div>
                     ${modeList.map(mode => `
                        <div class="radio-item ${currentMode === mode ? 'active' : ''}" 
                             onclick="event.stopPropagation(); window.ncPlatform.setSoundMode('${entityId}', '${mode}')">
                           <div class="radio-circle"></div>
                           <div class="radio-label">${mode}</div>
                        </div>
                     `).join('')}
                  </div>
              ` : ''}

              <div class="music-section-header" style="margin-top:24px;">Additional Controls</div>
              <div class="music-action-buttons">
                 <div class="music-action-btn" 
                      onclick="event.stopPropagation(); window.ncPlatform.browseMusicMedia('${entityId}')">
                    <div class="action-btn-icon">📁</div>
                    <div class="action-btn-label">Browse Media</div>
                 </div>
                 
                 <div class="music-action-btn" 
                      onclick="event.stopPropagation(); window.ncPlatform.openMusicJoin('${entityId}')">
                    <div class="action-btn-icon">🔗</div>
                    <div class="action-btn-label">Join Speakers</div>
                 </div>
              </div>

           </div>
      </div>
    </div>
  `;
}

export function renderMediaBrowserDialog(isOpen, entityId, mediaData) {
  if (!isOpen || !mediaData) return '';

  let items = mediaData.children || [];
  
  // 1. Dynamically find the exact "My media" folder ID from Home Assistant
  let localMediaId = 'media-source://local'; 
  const localItem = items.find(item => 
      item.title.toLowerCase().includes('my media') || 
      item.title.toLowerCase().includes('local') || 
      (item.media_content_id && item.media_content_id.includes('local'))
  );
  if (localItem) localMediaId = localItem.media_content_id;

  // 2. Check if we are at the global root
  const isRoot = !mediaData.media_content_id || !mediaData.media_content_id.includes('local');
  
  // 3. Filter items: If we are at the root, ONLY show "My media"
  if (isRoot) {
      items = items.filter(item => item.media_content_id === localMediaId);
  }

  // 4. Force the Upload button to use the correct target folder!
  const targetUploadFolder = isRoot ? localMediaId : mediaData.media_content_id;
  
  const gridHTML = items.map(item => {
    const safeId = (item.media_content_id || '').replace(/'/g, "\\'");
    const safeType = (item.media_content_type || '').replace(/'/g, "\\'");
    
    // Check if it's an actual file (song/image) instead of a folder
    const isFile = item.can_play && !item.can_expand;
    
    // Check if it is the "My media" root folder
    const isMyMediaRoot = item.title.toLowerCase().includes('my media') || item.title.toLowerCase().includes('local');

    let bgImage = 'background: #1a1a1a;';
    let fallbackIcon = '🎵';

    // Apply custom styles for folders vs actual files
    if (isMyMediaRoot) {
        bgImage = 'background: linear-gradient(135deg, #151515 0%, #0a2e35 100%);';
        fallbackIcon = '🗂️';
    } else if (item.thumbnail) {
        bgImage = `background-image: url('${item.thumbnail}'); background-size: cover; background-position: center;`;
        fallbackIcon = '';
    } else if (item.media_class === 'directory') {
        fallbackIcon = '📁';
    }
    
    // Delete Button - Slightly smaller for mobile layout
    const deleteBtn = isFile ? `
        <div class="media-delete-btn" 
             onclick="event.stopPropagation(); window.ncPlatform.deleteMediaItem('${entityId}', '${safeId}', '${mediaData.media_content_id || ''}', '${mediaData.media_content_type || ''}')" 
             style="position:absolute; top:6px; right:6px; background:rgba(255, 60, 60, 0.85); color:#fff; border-radius:50%; width:24px; height:24px; display:flex; align-items:center; justify-content:center; font-size:12px; z-index:10; border: 1px solid rgba(255,255,255,0.2); backdrop-filter: blur(4px);">
             🗑️
        </div>
    ` : '';

    return `
      <div class="media-item" 
           onclick="event.stopPropagation(); window.ncPlatform.handleMediaItemClick('${entityId}', '${safeId}', '${safeType}', ${item.can_play}, ${item.can_expand})"
           style="border-radius:14px; padding:12px; text-align:center; cursor:pointer; border:1px solid #333; aspect-ratio: 1/1; display:flex; flex-direction:column; align-items:center; justify-content:center; ${bgImage} position:relative; overflow:hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.4); transition: all 0.2s;"
           onmouseover="this.style.transform='scale(1.03)'; this.style.borderColor='#00d1ed';"
           onmouseout="this.style.transform='scale(1)'; this.style.borderColor='#333';">
         
         ${item.thumbnail ? `<div style="position:absolute; inset:0; background:rgba(0,0,0,0.6);"></div>` : ''}
         ${deleteBtn}
         
         <div style="font-size:28px; margin-bottom:8px; position:relative; z-index:1; color:#00d1ed;">${fallbackIcon}</div>
         <div style="font-size:12px; color:#fff; font-weight:700; width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; position:relative; z-index:1; text-shadow: 0px 2px 6px rgba(0,0,0,0.9);">
            ${item.title}
         </div>
         ${isFile ? `<div style="font-size:9px; color:#aaa; margin-top:4px; position:relative; z-index:1; text-transform:uppercase; letter-spacing:0.5px;">Click to Play</div>` : ''}
      </div>
    `;
  }).join('');

  // Only render the upload card if we are NOT at the root
  const uploadCard = isRoot ? '' : `
      <label class="media-item" onclick="event.stopPropagation()" 
             style="border-radius:14px; padding:12px; text-align:center; cursor:pointer; border:2px dashed #00d1ed; aspect-ratio: 1/1; display:flex; flex-direction:column; align-items:center; justify-content:center; background: rgba(0, 209, 237, 0.05); transition: all 0.2s;"
             onmouseover="this.style.transform='scale(1.03)'; background: rgba(0, 209, 237, 0.1);"
             onmouseout="this.style.transform='scale(1)'; background: rgba(0, 209, 237, 0.05);">
         <input type="file" accept="audio/*,video/*,image/*" style="display:none;" 
                onchange="window.ncPlatform.handleMediaUpload(event, '${entityId}', '${targetUploadFolder}', '${mediaData.media_content_type || ''}')">
         <div style="font-size:28px; margin-bottom:8px;">☁️</div>
         <div style="font-size:12px; color:#00d1ed; font-weight:700; width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
            Upload Media
         </div>
      </label>
  `;

  return `
    <div class="dialog-overlay" onclick="event.stopPropagation(); window.ncPlatform.closeMediaBrowser()" style="position: fixed !important; top: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; z-index: 10005 !important; background: rgba(0,0,0,0.85) !important; backdrop-filter: blur(10px) !important; display: flex !important; align-items: center !important; justify-content: center !important; padding: 20px !important; box-sizing: border-box !important;">
      <div class="dialog" onclick="event.stopPropagation()" style="max-width: 480px !important; width: 100% !important; background: #151515 !important; border-radius: 20px !important; border: 1px solid #2a2a2a !important; padding: 20px !important; max-height: 85vh !important; display: flex; flex-direction: column; position: relative !important; z-index: 10006 !important; box-shadow: 0 25px 50px rgba(0,0,0,0.5);">
        
        <div style="display:flex; align-items:center; justify-content: space-between; margin-bottom:20px; border-bottom: 1px solid #222; padding-bottom: 12px; width: 100%;">
           <div style="display:flex; align-items:center; cursor:pointer;" 
                onclick="${isRoot ? `window.ncPlatform.closeMediaBrowser();` : `window.ncPlatform.openCustomMediaBrowser('${entityId}');`}">
             <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00d1ed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="margin-right:10px;"><path d="M15 18l-6-6 6-6"/></svg>
             <div style="font-size:14px; font-weight:800; color:#00d1ed; text-transform: uppercase; letter-spacing: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 250px;">
                ${isRoot ? 'Media Sources' : 'Back to Root'}
             </div>
           </div>
           <div style="cursor:pointer; color:#888; font-size: 20px;" onclick="window.ncPlatform.closeMediaBrowser()">✖</div>
        </div>
        
        <!-- ✅ THE MAGIC FIX: "auto-fill" with "minmax(115px)" allows the grid to adapt to small phone screens perfectly! -->
        <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(115px, 1fr)); gap:12px; overflow-y: auto; padding-right: 5px; padding-bottom: 10px; align-content: start; flex: 1;">
           ${uploadCard}
           ${items.length > 0 ? gridHTML : '<div style="color:#666; font-size:12px; grid-column: 1 / -1; text-align:center; padding:30px;">Folder is empty</div>'}
        </div>

      </div>
    </div>
  `;
}

// --- 4. JOIN SPEAKERS DIALOG (ICE BLUE ACCENTS) ---
export function renderMusicJoinDialog(isOpen, currentEntityId, hass) {
  if (!isOpen || !currentEntityId || !hass) return '';
  
  const currentEntity = hass.states[currentEntityId];
  if (!currentEntity) return '';
  
  const allPlayers = Object.keys(hass.states)
    .filter(id => {
      if (!id.startsWith('media_player.') || id === currentEntityId) return false;
      const state = hass.states[id].state;
      return state !== 'unavailable' && state !== 'unknown';
    })
    .map(id => ({
      id: id,
      name: hass.states[id].attributes.friendly_name || id,
      state: hass.states[id].state
    }));
  
  const groupMembers = currentEntity.attributes.group_members || [];
  
  return `
    <div class="dialog-overlay" 
         onclick="event.stopPropagation(); window.ncPlatform.closeMusicJoin()"
         style="position: fixed !important; top: 0 !important; left: 0 !important; width: 100% !important; height: 100% !important; z-index: 10000 !important; background: rgba(0,0,0,0.92) !important; backdrop-filter: blur(10px) !important; display: flex !important; align-items: center !important; justify-content: center !important; padding: 20px !important; box-sizing: border-box !important;">
      
      <div class="dialog" 
           onclick="event.stopPropagation()" 
           style="max-width: 400px !important; width: 90% !important; background: #1a1a1a !important; border-radius: 20px !important; border: 1px solid #2a2a2a !important; padding: 24px !important; max-height: 80vh !important; overflow-y: auto !important; position: relative !important; z-index: 10001 !important;">
        
        <h2 style="margin:0 0 20px 0; color:#fff; font-size:20px; font-weight:700;">Join Speakers</h2>
        
        <div style="margin-bottom:20px; padding:12px; background:#0a0a0a; border-radius:12px; border:1px solid #2a2a2a;">
          <div style="font-size:11px; color:#666; margin-bottom:6px; text-transform:uppercase; letter-spacing:1px;">Master Speaker</div>
          <div style="font-size:15px; color:#00d1ed; font-weight:600;">${currentEntity.attributes.friendly_name}</div>
        </div>
        
        <div style="font-size:11px; color:#666; margin-bottom:10px; text-transform:uppercase; letter-spacing:1px;">
          Select speakers to group (${allPlayers.length} available)
        </div>
        
        <div class="music-join-list" style="max-height: 400px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: #444 #0a0a0a;">
          ${allPlayers.map(player => {
            const isJoined = groupMembers.includes(player.id);
            let stateIcon = '⏸️';
            if (player.state === 'playing') stateIcon = '🎵';
            else if (player.state === 'paused') stateIcon = '⏸️';
            else if (player.state === 'idle') stateIcon = '💤';
            
            return `
              <label class="music-join-item ${isJoined ? 'selected' : ''}" 
                     style="display:flex; align-items:center; padding:14px; background:#0a0a0a; border:1px solid ${isJoined ? '#00d1ed' : '#2a2a2a'}; border-radius:12px; margin-bottom:8px; cursor:pointer; transition:0.2s;">
                <input type="checkbox" 
                       ${isJoined ? 'checked' : ''} 
                       onclick="event.stopPropagation()"
                       onchange="event.stopPropagation(); window.ncPlatform.toggleMusicJoinMember('${currentEntityId}', '${player.id}', this.checked)"
                       style="width:20px; height:20px; margin-right:12px; cursor:pointer; accent-color:#00d1ed;">
                <div style="flex:1;">
                  <div style="font-size:14px; color:#fff; font-weight:600;">${player.name}</div>
                  <div style="font-size:11px; color:#888; margin-top:2px;">${player.state}</div>
                </div>
                <div style="font-size:18px; opacity:0.5;">${stateIcon}</div>
              </label>
            `;
          }).join('')}
          
          ${allPlayers.length === 0 ? `
            <div style="text-align:center; padding:40px; color:#666;">
              No other active media players found
            </div>
          ` : ''}
        </div>
        
        <div class="dialog-buttons" style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
          <button class="btn-cancel" 
                  style="background:transparent; color:#888; border:none; cursor:pointer; font-weight:600; padding:12px 24px;"
                  onclick="event.stopPropagation(); window.ncPlatform.closeMusicJoin()">
            Close
          </button>
        </div>
      </div>
    </div>
  `;
}