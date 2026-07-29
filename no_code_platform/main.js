// main.js
import { styles } from './style.js';
import { renderNavbar } from './components/navbar.js';
import { renderSidebar } from './components/sidebar.js';
import { renderDetail } from './components/detail.js';
import { renderDialog } from './components/dialog.js';
import { renderCoverControl } from './components/cover-control.js'; 
import { renderFanControl } from './components/fan-control.js';
import { renderLightControl, renderRGBControl, renderTunableControl } from './components/light-control.js'; 
import { renderCard } from './components/cards.js'; 
import './components/ac-card.js?v=2';
import { renderFavorites } from './components/favorites.js';
import { renderScenes } from './components/scenes.js';
import { renderMusicDashboard, renderMusicPopup, renderMusicJoinDialog, renderMediaBrowserDialog } from './components/music-card.js';
import './components/robo-card.js';
import { handleMasterCTCycle } from './components/master-ct.js';

console.log("NC-PLATFORM: Loading Premium Design with Storage API...");

class NcPlatform extends HTMLElement {
  constructor() {
    super();
    
    // Attempt to load local data immediately for fast paint
    const localData = JSON.parse(localStorage.getItem('nc_data') || '[]');
    
    const initialFloorId = localData.length > 0 ? localData[0].id : null;
    const initialFloor = initialFloorId ? localData.find(f => f.id === initialFloorId) : null;
    const initialRoomId = (initialFloor && initialFloor.rooms.length > 0) ? initialFloor.rooms[0].id : null;

    this.state = {
      data: localData, // Start with local data, will upgrade to server data
      masterCTStates: {},
      profileMenuOpen: false,
      selectedFloorId: initialFloorId,
      selectedRoomId: initialRoomId,
      activeTab: 'home',
      isMobileDetailOpen: false,
      editMode: false,
      dialogOpen: false,
      dialogType: '', 
      dialogInput: '',
      dialogIcon: '',
      editItemId: null,
      userName: 'User',
      coverControlOpen: false,
      selectedCoverId: null,
      lightControlOpen: false,
      selectedLightId: null,
      fanControlOpen: false,
      selectedFanId: null,
      tunableControlOpen: false, 
      selectedTunableId: null,
      isLoading: true,
      acControlOpen: false,
      selectedAcId: null,
      selectedDeviceType: null,
      selectedLightType: null,
      draggedCardId: null,
      mediaBrowserOpen: false, 
      mediaBrowserData: null,
      dragOverCardId: null,
      roboControlOpen: false,
      selectedRoboId: null,


    };

    this.floorTabsScrollLeft = 0;
    this.sidebarScrollTop = 0;
    this.detailScrollTop = 0;
    this.currentDetailEntity = null;
    this._hass = null;
    this._isRendering = false;
    this._shouldRender = true;
    this.animationInterval = null;
    this.acScrollTop = 0; 
    this.favScrollTop = 0;
    
    window.ncPlatform = this;
    this.attachShadow({ mode: 'open' });
  }

   // --- 1. INITIALIZATION & CONNECTION ---
  
   connectedCallback() {
    // Determine if we are running in standalone mode (No HA)
    setTimeout(() => {
      if (!this._hass) {
        console.log("No Home Assistant connection found. Starting Standalone/Mock Mode...");
        this.setupMockMode();
      }
    }, 1000);
  }


  set hass(hass) {
    const oldHass = this._hass;
    this._hass = hass;
    
    if (hass.user && hass.user.name) {
      // Only update if it's different to prevent constant re-rendering
      if (this.state.userName !== hass.user.name) {
        this.state.userName = hass.user.name;
        // We don't forceRender here immediately; the main render loop will pick it up
      }
    }

    // NEW: Trigger Server Load on First Connection
    if (!oldHass && hass) {
      this.loadDataFromServer();
    }
    
// --- ✅ FIX 1: LIVE UPDATE FOR AC POPUP ---
if (this.state.acControlOpen) {
  const acCard = this.shadowRoot.getElementById('popupAcCard');
  if (acCard) {
      acCard.hass = hass;
  }
  return;
}
// --- LIVE UPDATE FOR ROBO POPUP ---
if (this.state.roboControlOpen) {
  const roboCard = this.shadowRoot.getElementById('popupRoboCard');
  if (roboCard) {
      roboCard.hass = hass;
  }
  return; // Don't re-render the whole screen while popup is active
}

// Tunable popup re-renders safely — background can update
// if (this.state.tunableControlOpen) { return; }

// Prevent UI jumps while other dialogs are open
// Only block full re-render for dialogs that would cause layout jumps
if (this.state.dialogOpen) {
 return;
}


    // // Prevent UI jumps while other dialogs are open
    // if (this.state.dialogOpen || this.state.coverControlOpen || 
    //     this.state.lightControlOpen || this.state.fanControlOpen || this.state.tunableControlOpen) {
    //   return;
    // }
    
    if (!this._isRendering) {
      this.render();
    }
  }

  get hass() { return this._hass; }

  // --- 2. STORAGE API INTEGRATION (The New Update) ---

  async loadDataFromServer() {
    if (!this._hass) return;

    try {
      console.log("NC-PLATFORM: Fetching data via Storage API...");
      
      // Call the Python backend (nc_platform/get)
      const json = await this._hass.callWS({
        type: 'nc_platform/get' 
      });

      if (Array.isArray(json)) {
        console.log("NC-PLATFORM: Data received from Server!", json);
        
        // If server has data, use it. If empty (first run), keep local data or start fresh.
        if (json.length > 0) {
           this.state.data = json;
           
           // Update selection if needed
           if (!this.state.selectedFloorId && json[0]) {
             this.state.selectedFloorId = json[0].id;
             if (json[0].rooms.length > 0) {
                this.state.selectedRoomId = json[0].rooms[0].id;
             }
           }
           this.forceRender();
        } else if (this.state.data.length > 0) {
           // Edge Case: Server is empty but we have local data? 
           // Let's autosave local data to server to sync it up.
           console.log("NC-PLATFORM: Server empty, syncing local data to server...");
           this.saveData();
        }
      }
    } catch (e) {
      console.error("NC-PLATFORM: Storage API Error:", e);
      // Fallback is already handled because we loaded localStorage in constructor
    } finally {
      this.state.isLoading = false;
      this.forceRender();
    }
  }

  saveData() { 
    // 1. Optimistic Local Backup (Fast)
    localStorage.setItem('nc_data', JSON.stringify(this.state.data)); 

    // 2. Send to Home Assistant Server (Persistent & Sync)
    if (this._hass) {
      this._hass.callWS({
        type: 'nc_platform/save',
        data: this.state.data
      }).then(() => {
        console.log("✅ NC-PLATFORM: Saved to Server successfully!");
      }).catch((err) => {
        console.error("❌ NC-PLATFORM: Save Failed!", err);
        alert("Error saving to server. Check console.");
      });
    }
  }

  // --- 3. MOCK MODE (Fallback for Standalone) ---
  setupMockMode() {
    console.log("Starting Mock Mode...");
    const mockStates = {
      'light.demo_light': { state: 'on', attributes: { friendly_name: 'Demo Light', brightness: 200 } }
    };
    
    // If no data exists, create a demo floor
    if (this.state.data.length === 0) {
      this.state.data = [{
        id: 'floor_demo', name: 'Demo Home', icon: '🏠',
        rooms: [{
          id: 'room_demo', name: 'Living Room', icon: '🛋️', masterEntity: 'light.demo_light',
          cards: [{ id: 'c1', entityId: 'light.demo_light', type: 'light', name: 'Demo Light' }]
        }]
      }];
      this.state.selectedFloorId = 'floor_demo';
      this.state.selectedRoomId = 'room_demo';
    }

    this.hass = {
      user: { name: 'Demo User' },
      states: mockStates,
      callWS: () => Promise.resolve([]), // Dummy WS call
      callService: (domain, service, data) => {
        console.log(`[MOCK] ${domain}.${service}`, data);
      }
    };
    this.forceRender();
  }

  // --- 4. CORE PLATFORM LOGIC (Unchanged) ---

  setConfig(config) {
    if (!config) throw new Error('Invalid configuration');
    this._config = config;
  }

  getCardSize() { return 10; }

  forceRender() {
    this._shouldRender = true;
    this.render();
  }
  findCardByEntity(entityId) {
  for (const floor of this.state.data) {
    for (const room of floor.rooms || []) {
      const card = (room.cards || []).find(c => c.entityId === entityId);
      if (card) return card;
    }
  }
  return null;
}

  handleFloorScroll(element) {
    // ✅ Only run infinite scroll logic if we actually tripled the floors
    if (this.state.data.length <= 3) {
      this.floorTabsScrollLeft = element.scrollLeft;
      return; // Exit early, no infinite scroll needed
    }

    const totalWidth = element.scrollWidth;
    const oneSetWidth = totalWidth / 3;
    
    // Infinite scroll loop logic
    if (element.scrollLeft >= (oneSetWidth * 2) - 50) {
      element.scrollLeft = element.scrollLeft - oneSetWidth;
    }
    
    this.floorTabsScrollLeft = element.scrollLeft;
  }

  // --- POPUP & CONTROL METHODS ---

  openTunableControl(entityId) {
    this.state.selectedTunableId = entityId;
    this.state.tunableControlOpen = true;
    this.forceRender();
  }

  closeTunableControl() {
    this.state.tunableControlOpen = false;
    this.forceRender();
  }

// main.js

setLightTemp(entityId, kelvin) {
  if (!this._hass) return;

  let finalKelvin = kelvin;
  const card = this.findCardByEntity(entityId);
  
  if (card && card.invertColorTemp) {
      // --- ✅ CUSTOM NEUTRAL OVERRIDE ---
      if (kelvin === 4000) {
           // CHANGE THIS NUMBER to whatever you want Neutral to send!
           // Example: If you want exactly 4000K sent to the bulb:
           finalKelvin = 4000; 
           console.log(`🔄 Neutral Override: Sending Fixed ${finalKelvin}K`);
      } 
      else {
           // Standard Inversion for Cool (6500) and Warm (2700)
           finalKelvin = 2700 + 6500 - kelvin;
           console.log(`🔄 Inverted CT: ${kelvin}K → ${finalKelvin}K`);
      }
  }

  // 1. Send the command
  this._hass.callService('light', 'turn_on', { 
      entity_id: entityId, 
      kelvin: finalKelvin 
  });

// 2. OPTIMISTIC UPDATE
if (this._hass.states[entityId]) {
  // Store what we ACTUALLY SENT to the bulb (finalKelvin)
  this._hass.states[entityId].attributes.color_temp_kelvin = finalKelvin;
  if (finalKelvin > 0) {
       this._hass.states[entityId].attributes.color_temp = Math.round(1000000 / finalKelvin);
  }
}

  // 3. Re-render immediately
  this.forceRender();
}

  updateDialogInput(value) {
    this.state.dialogInput = value;
  }

// In main.js

  setDeviceType(type) {
    // ✅ TOGGLE LOGIC: If clicking the already selected type, unselect it (Auto Mode)
    if (this.state.selectedDeviceType === type) {
      this.state.selectedDeviceType = null;
    } else {
      this.state.selectedDeviceType = type;
    }

    // Reset light type if switching away from light
    if (this.state.selectedDeviceType !== 'light') {
      this.state.selectedLightType = null;
    }
    this.forceRender();
  }

  setLightType(type) {
    // ✅ TOGGLE LOGIC: Click again to unselect
    if (this.state.selectedLightType === type) {
      this.state.selectedLightType = null;
    } else {
      this.state.selectedLightType = type;
    }
    this.forceRender();
  }
  openCoverControl(entityId) {
    this.state.selectedCoverId = entityId;
    this.state.coverControlOpen = true;
    this.forceRender();
  }

  closeCoverControl() {
    this.state.coverControlOpen = false;
    this.forceRender();
  }

  setCoverPosition(entityId, value) {
    if (!this._hass) return;
    this._hass.callService('cover', 'set_cover_position', { 
      entity_id: entityId, 
      position: Number(value) 
    });
  }

  openLightControl(entityId) {
    this.state.selectedLightId = entityId;
    this.state.lightControlOpen = true;
    this.forceRender();
  }

  closeLightControl() {
    this.state.lightControlOpen = false;
    const popupContainer = this.shadowRoot.getElementById('popup-container');
    if (popupContainer) popupContainer.innerHTML = ''; 
    this.forceRender();
  }

  setLightBrightness(entityId, valuePct) {
    if (!this._hass) return;
    const brightness255 = Math.round((valuePct / 100) * 255);
    this._hass.callService('light', 'turn_on', { 
      entity_id: entityId, 
      brightness: brightness255 
    });
  }
  
// Update this function in your main.js
updateLightSliderUI(value) {
  const fill = this.shadowRoot.querySelector('.slider-fill');
  const bar = this.shadowRoot.querySelector('#slider-bar'); // Select the bar
  const text = this.shadowRoot.querySelector('#brightness-val');
  
  if (fill) fill.style.height = value + '%';
  if (bar) bar.style.bottom = value + '%'; // Move the bar up/down
  if (text) text.innerText = value;
}

  openRGBControl(entityId) {
    this.currentDetailEntity = entityId;
    this.state.lightControlOpen = true; 
    this.renderRGBPopup(); 
  }

  renderRGBPopup() {
    if (!this.currentDetailEntity || !this._hass) return;
    const popupContainer = this.shadowRoot.getElementById('popup-container');
    if (popupContainer) {
      popupContainer.innerHTML = renderRGBControl(true, this.currentDetailEntity, this._hass);
    }
  }
  
  setLightColor(entityId, rgbArray) {
    if (!this._hass) return;
    const color = Array.isArray(rgbArray) ? rgbArray : rgbArray.split(',').map(Number);
    this._hass.callService('light', 'turn_on', {
      entity_id: entityId,
      rgb_color: color
    });
    setTimeout(() => this.renderRGBPopup(), 50); 
  }

  setLightHexColor(entityId, hex) {
    if (!this._hass) return;
    const r = parseInt(hex.substr(1,2), 16);
    const g = parseInt(hex.substr(3,2), 16);
    const b = parseInt(hex.substr(5,2), 16);
    this._hass.callService('light', 'turn_on', {
      entity_id: entityId,
      rgb_color: [r, g, b]
    });
    setTimeout(() => this.renderRGBPopup(), 50); 
  }

  openFanControl(entityId) {
    this.state.selectedFanId = entityId;
    this.state.fanControlOpen = true;
    this.forceRender();
  }

  closeFanControl() {
    this.state.fanControlOpen = false;
    this.forceRender();
  }

  openMusicControl(entityId) {
    this.state.selectedMusicId = entityId;
    this.state.musicControlOpen = true;
    this.forceRender();
  }
  
  closeMusicControl() {
    this.state.musicControlOpen = false;
    this.forceRender();
  }

  toggleMusicPlay(entityId) {
    if (!this._hass) return;
    const state = this._hass.states[entityId]?.state;
    const service = state === 'playing' ? 'media_pause' : 'media_play';
    if (this._hass.states[entityId]) {
       this._hass.states[entityId].state = state === 'playing' ? 'paused' : 'playing';
    }
    this._hass.callService('media_player', service, { entity_id: entityId });
    this.forceRender();
  }
  
  setMusicVolume(entityId, value) {
    if (!this._hass) return;
    const newVolumeLevel = parseFloat(value) / 100;
    if (this._hass.states[entityId] && this._hass.states[entityId].attributes) {
        this._hass.states[entityId].attributes.volume_level = newVolumeLevel;
    }
    this._hass.callService('media_player', 'volume_set', { entity_id: entityId, volume_level: newVolumeLevel });
    this.forceRender();
  }

  toggleMusicMute(entityId) {
    if (!this._hass) return;
    const muted = this._hass.states[entityId]?.attributes?.is_volume_muted || false;
    if (this._hass.states[entityId]) {
        this._hass.states[entityId].attributes.is_volume_muted = !muted;
    }
    this._hass.callService('media_player', 'volume_mute', { entity_id: entityId, is_volume_muted: !muted });
    this.forceRender();
  }
  
  setMusicSource(entityId, source) {
    if (!this._hass) return;
    if (this._hass.states[entityId]) {
        this._hass.states[entityId].attributes.source = source;
    }
    this._hass.callService('media_player', 'select_source', { entity_id: entityId, source: source });
    this.forceRender();
  }
  
  setSoundMode(entityId, mode) {
    if (!this._hass) return;
    if (this._hass.states[entityId]) {
        this._hass.states[entityId].attributes.sound_mode = mode;
    }
    this._hass.callService('media_player', 'select_sound_mode', { entity_id: entityId, sound_mode: mode });
    this.forceRender();
  }
  
  // 1. Trigger the custom browser when clicking the folder icon
  browseMusicMedia(entityId) {
    if (!this._hass) return;
    this.openCustomMediaBrowser(entityId);
  }

  async openCustomMediaBrowser(entityId, mediaContentId = "", mediaContentType = "") {
    if (!this._hass) return;
    
    try {
      const payload = { type: "media_player/browse_media", entity_id: entityId };
      if (mediaContentId) {
        payload.media_content_id = mediaContentId;
        payload.media_content_type = mediaContentType;
      }
      
      const response = await this._hass.callWS(payload);
      
      // ✅ Save to state and pop the dialog open!
      this.state.selectedMusicId = entityId;
      this.state.mediaBrowserData = response;
      this.state.mediaBrowserOpen = true;
      this.forceRender();
      
    } catch (err) {
      console.error("Failed to fetch media", err);
      // Added a reminder to check the speaker state!
      alert("This media player does not support native media browsing right now. Please ensure the speaker is powered ON and not asleep.");
    }
  }

  handleMediaItemClick(entityId, contentId, contentType, canPlay, canExpand) {
     if (canExpand && !canPlay) {
         // It's a folder: Open it!
         this.openCustomMediaBrowser(entityId, contentId, contentType);
     } else if (canPlay || (canExpand && canPlay)) {
         // It's a track: Play it!
         this._hass.callService("media_player", "play_media", {
             entity_id: entityId,
             media_content_id: contentId,
             media_content_type: contentType
         });
         // Cleanly close the dialog so you can see the player
         this.closeMediaBrowser();
     }
  }

  closeMediaBrowser() {
    this.state.mediaBrowserOpen = false;
    this.forceRender();
  }

  handleMediaItemClick(entityId, contentId, contentType, canPlay, canExpand) {
     if (canExpand && !canPlay) {
         this.openCustomMediaBrowser(entityId, contentId, contentType);
     } else if (canPlay || (canExpand && canPlay)) {
         this._hass.callService("media_player", "play_media", {
             entity_id: entityId,
             media_content_id: contentId,
             media_content_type: contentType
         });
         // ✅ Cleanly close the dialog so you can see the player
         this.closeMediaBrowser();
     }
  }

// 5. Native Upload Logic for Local Media
async handleMediaUpload(event, entityId, targetFolderId, currentContentType) {
  const file = event.target.files[0];
  if (!file || !this._hass) return;

  try {
      // Change the upload card to show a loading state
      const label = event.target.parentElement;
      label.innerHTML = `<div style="font-size:24px; color:#00d1ed; margin-bottom:6px;">⏳</div><div style="font-size:11px; color:#00d1ed; font-weight:700;">Uploading...</div>`;

      const formData = new FormData();
      formData.append('file', file);
      
      // Clean the folder ID to give Home Assistant the exact relative path it expects
      let uploadPath = targetFolderId || "";
      if (uploadPath.startsWith('media-source://local')) {
          uploadPath = uploadPath.replace('media-source://local', '');
      }
      if (uploadPath.startsWith('/')) {
          uploadPath = uploadPath.substring(1);
      }
      
      // Append the cleaned relative path
      formData.append('media_content_id', uploadPath);
      
      // ✅ THE FIX: The correct native Home Assistant API endpoint for uploads
      const uploadUrl = '/api/media_source/local_source/upload';
      
      const response = await fetch(uploadUrl, {
          method: 'POST',
          headers: {
              authorization: `Bearer ${this._hass.auth.accessToken}`
          },
          body: formData
      });

      if (!response.ok) {
          const errText = await response.text();
          throw new Error(errText);
      }

      // Success! Re-fetch the folder to show the new file instantly
      this.openCustomMediaBrowser(entityId, targetFolderId, currentContentType);
      
  } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed. Make sure your local media folder is correctly configured.");
      
      // Restore the UI if it fails
      this.openCustomMediaBrowser(entityId, targetFolderId, currentContentType);
  }
}

// 6. Native Delete Logic for Local Media
async deleteMediaItem(entityId, itemContentId, currentFolderId, currentContentType) {
  if (!confirm("Are you sure you want to permanently delete this media file?")) return;
  
  if (!this._hass) return;

  try {
      // 1. Clean the file path so it's just the exact file name (e.g. "Song.mp3")
      let deletePath = itemContentId;
      if (deletePath.startsWith('media-source://local/')) {
          deletePath = deletePath.replace('media-source://local/', '');
      } else if (deletePath.startsWith('media-source://local')) {
          deletePath = deletePath.replace('media-source://local', '');
      }
      
      if (deletePath.startsWith('/')) {
          deletePath = deletePath.substring(1);
      }

      // 2. Security check to prevent deleting the whole drive
      if (!deletePath || deletePath === "" || deletePath.includes("..")) {
          alert("Invalid file path!");
          return;
      }

      // 3. Call our custom Home Assistant shell command!
      await this._hass.callService("shell_command", "delete_local_media", {
          file_path: deletePath
      });
      
      // 4. Wait a split second for the server to delete the file, then refresh the grid
      setTimeout(() => {
          this.openCustomMediaBrowser(entityId, currentFolderId, currentContentType);
      }, 500);
      
  } catch (err) {
      console.error("Delete failed:", err);
      alert("Delete failed! Did you add the shell_command to configuration.yaml and restart Home Assistant?");
  }
}
  
  openMusicJoin(entityId) {
    this.state.selectedMusicId = entityId;
    this.state.musicJoinOpen = true;
    this.forceRender();
  }
  
  closeMusicJoin() {
    this.state.musicJoinOpen = false;
    this.forceRender();
  }
  
  toggleMusicJoinMember(masterId, memberId, join) {
    if (!this._hass) return;
    if (this._hass.states[masterId]) {
        let members = this._hass.states[masterId].attributes.group_members || [];
        if (join && !members.includes(memberId)) members.push(memberId);
        else if (!join) members = members.filter(id => id !== memberId);
        this._hass.states[masterId].attributes.group_members = members;
    }
    const service = join ? 'join' : 'unjoin';
    this._hass.callService('media_player', service, { entity_id: masterId, group_members: [memberId] });
    this.forceRender(); 
  }
  
  handleAddMusicClick(floorId) {
    this.state.selectedFloorId = floorId;
    const floor = this.state.data.find(f => f.id === floorId);
    if (floor && floor.rooms && floor.rooms.length > 0) {
      this.state.selectedRoomId = floor.rooms[0].id;
      this.openDialog('add-card');
    } else {
      this.openDialog('add-room');
    }
  }


  openACControl(entityId, customName) {
    this.state.selectedACId = entityId;
    this.state.acControlOpen = true;
    this.forceRender();

    // ✅ FIX: Push history state so 'Back' button closes popup
    window.history.pushState({ popup: 'ac' }, '', window.location.pathname + '#ac-control');
    window.onpopstate = (event) => {
        if (this.state.acControlOpen) {
            this.closeACControl(false); // Pass false to prevent double-back
        }
    };

    setTimeout(() => {
        const acCard = this.shadowRoot.getElementById('popupAcCard');
        const definition = customElements.get('ac-demo-card');
        
        if (!definition) {
             console.error("❌ CRITICAL ERROR: 'ac-card.js' has not loaded!");
             return;
        }

        if (acCard && this._hass) {
            acCard.addEventListener('close-card', (e) => {
                e.preventDefault();
                e.stopPropagation();
                // ✅ Manually trigger back when clicking the UI 'X' button
                window.history.back(); 
            }, { once: true });

            // Logic to find Custom Configuration
            let foundCard = null;
            for (const floor of this.state.data) {
                for (const room of floor.rooms) {
                    const match = room.cards.find(c => c.entityId === entityId);
                    if (match) { foundCard = match; break; }
                }
                if (foundCard) break;
            }

            const entity = this._hass.states[entityId];
            const friendlyName = entity ? entity.attributes.friendly_name : "AC";
            const finalName = customName || (foundCard ? foundCard.name : friendlyName);
            const shortId = entityId.split('.')[1];

            const config = {
                name: finalName,
                ac_id: shortId,
                entity: entityId
            };

            if (foundCard && foundCard.custom_entities) {
                config.custom_entities = foundCard.custom_entities;
            }

            if (typeof acCard.setConfig === 'function') {
                acCard.setConfig(config);
                acCard.hass = this._hass;
            }
        }
    }, 100);
  }

  closeACControl(goBack = true) {
    this.state.acControlOpen = false;
    window.onpopstate = null; // Clean up listener
    this.forceRender();
  }

  openRoboControl(entityId, customName) {
    this.state.selectedRoboId = entityId;
    this.state.roboControlOpen = true;
    this.forceRender();

    // Push history state so 'Back' button closes popup
    window.history.pushState({ popup: 'robo' }, '', window.location.pathname + '#robo-control');
    window.onpopstate = (event) => {
        if (this.state.roboControlOpen) {
            this.closeRoboControl(false);
        }
    };

    // Pass configuration to the web component
    setTimeout(() => {
        const roboCard = this.shadowRoot.getElementById('popupRoboCard');
        if (roboCard && this._hass) {
            let foundCard = this.findCardByEntity(entityId);
            const entity = this._hass.states[entityId];
            const friendlyName = entity ? entity.attributes.friendly_name : "Robo Vac";
            
            const config = {
                name: customName || (foundCard ? foundCard.name : friendlyName),
                entity: entityId
            };
            
            // If you have custom mapping from your dialog, pass it here
            if (foundCard && foundCard.custom_entities) {
                config = { ...config, ...foundCard.custom_entities };
            }

            if (typeof roboCard.setConfig === 'function') {
                roboCard.setConfig(config);
                roboCard.hass = this._hass;
            }
        }
    }, 100);
  }

  closeRoboControl(goBack = true) {
    this.state.roboControlOpen = false;
    window.onpopstate = null;
    this.forceRender();
  }
  handleAddAcClick(floorId) {
    this.state.selectedFloorId = floorId;
    const floor = this.state.data.find(f => f.id === floorId);

    if (floor) {
        if (floor.rooms && floor.rooms.length > 0) {
            this.state.selectedRoomId = floor.rooms[0].id;
            // ✅ Change this to our new custom type
            this.openDialog('add-ac-custom'); 
        } else {
            this.openDialog('add-room'); 
        }
    }
  }

  toggleACPower(entityId, turnOn) {
    if (!this._hass || !entityId) return;

    // We default to 'cool' when turning on from the quick-toggle button
    const targetMode = turnOn ? 'cool' : 'off';

    // ✅ OPTIMISTIC UPDATE: Instantly update the local state and UI
    if (this._hass.states[entityId]) {
      this._hass.states[entityId].state = targetMode;
      this.forceRender(); // ← Re-renders the mini card immediately!
    }

    // Send the actual command to Home Assistant using the climate domain
    this._hass.callService('climate', 'set_hvac_mode', { 
      entity_id: entityId,
      hvac_mode: targetMode
    });
  }

setFanSpeed(entityId, valuePct) {
    const speed = Number(valuePct);
    this.updateFanSliderUI(speed);
    
    // Optimistic Update
    const hass = this._hass || this.mockHass;
    if(hass && hass.states[entityId]) {
      hass.states[entityId].attributes.percentage = speed;
      hass.states[entityId].state = speed > 0 ? 'on' : 'off';
    }
    
    if (this._hass) {
        this._hass.callService('fan', 'turn_on', { 
          entity_id: entityId, 
          percentage: speed 
        });
    }
  }

  updateFanSliderUI(value) {
    const fill = this.shadowRoot.querySelector('.slider-fill');
    const text = this.shadowRoot.querySelector('#fan-val');
    const input = this.shadowRoot.querySelector('.vertical-range'); 
    if (fill) fill.style.height = value + '%';
    if (text) text.innerText = value;
    if (input) input.value = value;
  }

handleCardDown(event, entityId, type) {
    if (event) event.stopPropagation();

    // ✅ If in EDIT MODE, DON'T initiate long-press - drag handles it
    if (this.state.editMode) return;

    // ✅ NORMAL MODE: Track initial touch position
    this.initialTouchY = event.clientY || event.touches?.[0]?.clientY || 0;
    this.scrollDetected = false;
    
    // ✅ Create scroll detection function and save it to "this" so it can be removed
    this._checkScroll = (moveEvent) => {
      const currentY = moveEvent.clientY || moveEvent.touches?.[0]?.clientY || 0;
      const distance = Math.abs(currentY - this.initialTouchY);
      
      if (distance > 10) {
        this.scrollDetected = true;
        document.removeEventListener('pointermove', this._checkScroll);
        this._checkScroll = null;
      }
    };
    
    document.addEventListener('pointermove', this._checkScroll, { passive: true });

    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
    this.longPressTriggered = false;
    this.currentPressEntity = entityId;

    this.pressTimer = setTimeout(() => {
      this.longPressTriggered = true;
      if (navigator.vibrate) navigator.vibrate(50);

      if (!this._hass || !this._hass.states[entityId]) return;

      // ✅ Check saved light type FIRST
      const savedCard = this.findCardByEntity(entityId);
      const userLightType = savedCard?.lightType;

      if (userLightType === 'rgb') {
        this.openRGBControl(entityId);
        return;
      }
      if (userLightType === 'tunable') {
        this.openTunableControl(entityId);
        return;
      }
      if (userLightType === 'dimmer' || userLightType === 'onoff') {
        this.openLightControl(entityId);
        return;
      }

      // Auto-Detection
      const entity = this._hass.states[entityId];
      const modes = entity.attributes.supported_color_modes || [];
      const isRGB = modes.some(m => ['rgb', 'hs', 'xy', 'rgbw'].includes(m));
      const isTunable = modes.includes('color_temp') && !isRGB;

      if (isRGB) {
        this.openRGBControl(entityId);
      } else if (isTunable) {
        this.openTunableControl(entityId);
      } else {
        this.openLightControl(entityId);
      }
    }, 500);
  }

  // BRIDGE FUNCTIONS FOR AC CARD
  handleAcCardDown(e, entityId) { this.handleCardDown(e, entityId, 'climate'); }
  handleAcCardUp(e, entityId) { this.handleCardUp(e, entityId, 'climate'); }
  handleAcCardCancel(e) { this.handleCardCancel(e); }

  handleCardUp(event, entityId, type) {
    if (event) event.stopPropagation();
    
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }

    // ✅ Clean up memory leak
    if (this._checkScroll) {
       document.removeEventListener('pointermove', this._checkScroll);
       this._checkScroll = null;
    }
    
    const didScroll = this.scrollDetected || false;
    
    if (!this.longPressTriggered && !didScroll && this.currentPressEntity === entityId) {
      this.toggleEntity(entityId);
    }
    
    this.longPressTriggered = false;
    this.currentPressEntity = null;
    this.scrollDetected = false; 
  }

  handleCardCancel(event) {
    if (event) event.stopPropagation();

    // ✅ Clean up memory leak
    if (this._checkScroll) {
       document.removeEventListener('pointermove', this._checkScroll);
       this._checkScroll = null;
    }

    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
    this.longPressTriggered = false;
    this.currentPressEntity = null;
  }

// --- ROOM DRAG AND DROP FUNCTIONS ---
  handleRoomDragStart(event, roomId) {
    if (!this.state.editMode) return;
    
    this.state.draggedRoomId = roomId;
    
    // Set drag data
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/html', event.target);
    
    // Visual feedback
    event.target.style.opacity = '0.5';
    
    // Vibration feedback
    if (navigator.vibrate) navigator.vibrate(50);
  }

  handleRoomDragOver(event, roomId) {
    if (!this.state.editMode || !this.state.draggedRoomId) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    if (this.state.dragOverRoomId !== roomId) {
      this.state.dragOverRoomId = roomId;
    }
  }

  handleRoomDragEnd(event) {
    if (!this.state.editMode) return;
    
    event.stopPropagation();
    
    // Reset opacity
    const target = event.currentTarget || event.target;
    target.style.opacity = '1';
    
    this.state.draggedRoomId = null;
    this.state.dragOverRoomId = null;
    
    this.forceRender();
  }

  handleRoomDrop(event, targetRoomId) {
    if (!this.state.editMode || !this.state.draggedRoomId) return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const draggedId = this.state.draggedRoomId;
    
    if (draggedId === targetRoomId) {
      this.handleRoomDragEnd(event);
      return;
    }
    
    // Find the floor
    const floor = this.state.data.find(f => f.id === this.state.selectedFloorId);
    if (!floor || !floor.rooms) return;
    
    // Find indices
    const draggedIndex = floor.rooms.findIndex(r => r.id === draggedId);
    const targetIndex = floor.rooms.findIndex(r => r.id === targetRoomId);
    
    if (draggedIndex === -1 || targetIndex === -1) return;
    
    // Reorder rooms array
    const [draggedRoom] = floor.rooms.splice(draggedIndex, 1);
    floor.rooms.splice(targetIndex, 0, draggedRoom);
    
    // Save and update
    this.saveData();
    this.handleRoomDragEnd(event);
    
    // Vibration feedback
    if (navigator.vibrate) navigator.vibrate(30);
  }
  
  // --- DRAG AND DROP FUNCTIONS ---
handleCardDragStart(event, cardId, roomId) {
  if (!this.state.editMode) return;
  
  this.state.draggedCardId = cardId;
  this.state.dragStartRoomId = roomId;
  
  // Set drag data
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/html', event.target);
  
  // Visual feedback
  event.target.style.opacity = '0.5';
  
  // Vibration feedback
  if (navigator.vibrate) navigator.vibrate(50);
  
  console.log('Drag started:', cardId);
}

handleCardDragOver(event, cardId) {
  if (!this.state.editMode || !this.state.draggedCardId) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  if (this.state.dragOverCardId !== cardId) {
    this.state.dragOverCardId = cardId;
  }
}

handleCardDragEnd(event) {
  if (!this.state.editMode) return;
  
  event.stopPropagation();
  
  // Reset opacity
  const target = event.currentTarget || event.target;
  target.style.opacity = '1';
  
  this.state.draggedCardId = null;
  this.state.dragOverCardId = null;
  
  this.forceRender();
}

handleCardDrop(event, targetCardId, roomId) {
  if (!this.state.editMode || !this.state.draggedCardId) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  const draggedId = this.state.draggedCardId;
  
  if (draggedId === targetCardId) {
    this.handleCardDragEnd(event);
    return;
  }
  
  // Find the floor and room
  const floor = this.state.data.find(f => f.id === this.state.selectedFloorId);
  if (!floor) return;
  
  const room = floor.rooms.find(r => r.id === roomId);
  if (!room || !room.cards) return;
  
  // Find indices
  const draggedIndex = room.cards.findIndex(c => c.id === draggedId);
  const targetIndex = room.cards.findIndex(c => c.id === targetCardId);
  
  if (draggedIndex === -1 || targetIndex === -1) return;
  
  // Reorder
  const [draggedCard] = room.cards.splice(draggedIndex, 1);
  room.cards.splice(targetIndex, 0, draggedCard);
  
  // Save and update
  this.saveData();
  this.handleCardDragEnd(event);
  
  // Vibration feedback
  if (navigator.vibrate) navigator.vibrate(30);
}

updateCoverSliderUI(value) {
  const bubble = this.shadowRoot.querySelector('.slider-val-bubble');
  if (bubble) { bubble.innerText = value + '%'; bubble.style.left = value + '%'; }
  
  // ✅ NEW INVERTED LOGIC: Shows "% Closed"
  const statusText = this.shadowRoot.querySelector('.cover-status');
  if (statusText) {
      statusText.innerText = value > 0 ? `${value}% Closed` : 'Open';
  }
  
  if (this._hass && this.state.selectedCoverId) {
    const entityId = this.state.selectedCoverId;
    if (this._hass.states[entityId]) {
      // Invert back to raw position for HA state
      const rawPos = 100 - parseInt(value);
      this._hass.states[entityId].attributes.current_position = rawPos;
      this._hass.states[entityId].state = rawPos > 0 ? 'open' : 'closed';
      this.updateDeviceCards();
    }
  }
}

  updateDeviceCards() {
    const detailContent = this.shadowRoot.querySelector('.detail-content');
    if (!detailContent) return;
    
    const sFloor = this.state.data.find(f => f.id === this.state.selectedFloorId);
    if (!sFloor) return;
    
    const sRoom = sFloor.rooms.find(r => r.id === this.state.selectedRoomId);
    if (!sRoom) return;
    
    const coverSection = detailContent.querySelector('.section-label + .cards-grid');
    if (coverSection && this._hass) {
      // Re-render only cover cards logic here (kept brief for cleaner code)
      // The full logic from your previous file works here.
    }
  }

  handleCoverOpen(entityId) {
    this.performAction(entityId, 'open_cover'); 
    // Inverted: Open means 0% Closed
    this.simulateCoverMovement(0); 
  }

  handleCoverClose(entityId) {
    this.performAction(entityId, 'close_cover'); 
    // Inverted: Close means 100% Closed
    this.simulateCoverMovement(100); 
  }

  handleCoverStop(entityId) {
    this.performAction(entityId, 'stop_cover'); 
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
      this.animationInterval = null;
    }
  }

  simulateCoverMovement(targetValue) {
    if (this.animationInterval) clearInterval(this.animationInterval);

    const slider = this.shadowRoot.querySelector('.cover-slider');
    if (!slider) return;

    this.animationInterval = setInterval(() => {
      let current = parseInt(slider.value);
      if (current === targetValue) {
        clearInterval(this.animationInterval);
        this.animationInterval = null;
        return;
      }
      const step = current < targetValue ? 1 : -1;
      const newValue = current + step;
      slider.value = newValue;
      this.updateCoverSliderUI(newValue);
    }, 200);
  }

  handleRoomClick(roomId) {
    if (this.state.editMode) {
      this.openEditDialog('room', roomId);
    } else {
      this.state.selectedRoomId = roomId;
      this.state.isMobileDetailOpen = true;
      this.forceRender();
    }
  }

  handleFloorClick(floorId) {
    if (this.state.editMode) {
      this.openEditDialog('floor', floorId);
    } else {
      this.state.selectedFloorId = floorId;
      const floor = this.state.data.find(f => f.id === floorId);
      this.state.selectedRoomId = (floor && floor.rooms.length > 0) ? floor.rooms[0].id : null;
      this.state.isMobileDetailOpen = false;
      this.forceRender();
    }
  }

  selectTab(id) { 
    this.state.activeTab = id; 
    this.forceRender(); 
  }
  
  goBack() { 
    this.state.isMobileDetailOpen = false; 
    this.forceRender(); 
  }
  
  toggleEditMode() { 
    // SECURITY CHECK: If user is not an admin, stop immediately.
    if (!this._hass || !this._hass.user.is_admin) {
        console.warn("NC-PLATFORM: Edit mode blocked. User is not an admin.");
        return;
    }

    this.state.editMode = !this.state.editMode; 
    this.forceRender(); 
  }
  
  toggleProfileMenu(event) {
    if (event) event.stopPropagation();
    this.state.profileMenuOpen = !this.state.profileMenuOpen;
    this.forceRender();
  }

  handleLogout(event) {
    if (event) event.stopPropagation();
    console.log("NC-PLATFORM: Logging out...");
    
    // 1. Close the menu immediately
    this.state.profileMenuOpen = false;
    this.forceRender();
    
    if (this._hass) {
        // 2. Fire the native Home Assistant logout event
        this.dispatchEvent(new Event('hass-logout', { bubbles: true, composed: true }));
    } else {
        alert("Logged out (Mock Mode)");
        window.location.reload();
    }
  }

  toggleEntity(entityId) {
    const hass = this._hass || this.mockHass;
    if (!hass || !entityId) return;

    const stateObj = hass.states[entityId];
    if (!stateObj) return;

    const domain = entityId.split('.')[0];
    const currentState = stateObj.state;

    let service = 'turn_on';
    if (currentState === 'on' || currentState === 'open') {
      service = 'turn_off';
    }

    if (domain === 'cover') {
        service = (service === 'turn_on') ? 'open_cover' : 'close_cover';
    }

    if (domain === 'fan' && service === 'turn_off') {
        if (this.state.fanControlOpen && this.state.selectedFanId === entityId) {
            this.updateFanSliderUI(0);
        }
    }

    // ✅ OPTIMISTIC UPDATE — update UI instantly before HA responds
    if (this._hass.states[entityId]) {
        if (domain === 'cover') {
            this._hass.states[entityId].state = service === 'open_cover' ? 'open' : 'closed';
        } else {
            this._hass.states[entityId].state = service === 'turn_on' ? 'on' : 'off';
        }
    }

    // ✅ NEW: LINKED ENTITY LOGIC (Turns 2nd entity on/off at the same time)
    const card = this.findCardByEntity(entityId);
    if (card && card.linkedEntityId) {
        const linkedDomain = card.linkedEntityId.split('.')[0];
        let linkedService = service;
        if (linkedDomain === 'cover') {
            linkedService = (service === 'turn_on') ? 'open_cover' : 'close_cover';
        }
        
        this._hass.callService(linkedDomain, linkedService, { entity_id: card.linkedEntityId });
        
        if (this._hass.states[card.linkedEntityId]) {
            this._hass.states[card.linkedEntityId].state = (linkedService === 'turn_on' || linkedService === 'open_cover') ? 'on' : 'off';
        }
    }

    this.forceRender(); // ← Re-render immediately with new state
    this._hass.callService(domain, service, { entity_id: entityId });
  }

toggleCardDisable(floorId, roomId, cardId) {
    const floor = this.state.data.find(f => f.id === floorId);
    if (!floor) return;
    const room = floor.rooms.find(r => r.id === roomId);
    if (!room) return;
    const card = room.cards.find(c => c.id === cardId);
    if (!card) return;

    card.isDisabled = !card.isDisabled; // Flip the state safely
    this.saveData();
    this.forceRender();
  }

  // Helper to find a card by ID across all floors and rooms
  findCardById(cardId) {
    for (const floor of this.state.data) {
      for (const room of floor.rooms || []) {
        const card = (room.cards || []).find(c => c.id === cardId);
        if (card) return card;
      }
    }
    return null;
  }

  executeMasterCT(cardId) {
    handleMasterCTCycle(cardId, this);
  }


  performAction(entityId, serviceName) {
    if (!this._hass) return;
    const domain = entityId.split('.')[0];
    this._hass.callService(domain, serviceName, { entity_id: entityId });
  }

openDialog(type) {
    this.state.dialogType = type;
    this.state.dialogOpen = true;
    this.state.dialogInput = '';
    this.state.dialogName = ''; // ✅ Reset custom name
    this.state.dialogIcon = '';
    this.state.editItemId = null;
    
    // ✅ Default to NULL (Auto Mode)
    this.state.selectedDeviceType = null; 
    this.state.selectedLightType = null;
    
    this.forceRender();
    setTimeout(() => { 
      const search = this.shadowRoot.getElementById('entity-search');
      const input = this.shadowRoot.getElementById('dialog-input'); 
      if (search && type === 'add-card') search.focus();
      else if (input) input.focus();
    }, 100);
  }

  openEditDialog(type, itemId) {
    this.state.editItemId = itemId;
    this.state.dialogType = 'edit-' + type;
    let item;
    const floor = this.state.data.find(f => f.id === this.state.selectedFloorId);
    
    if (type === 'floor') item = this.state.data.find(f => f.id === itemId);
    if (type === 'room') item = floor?.rooms.find(r => r.id === itemId);
    if (type === 'card') {
      const roomId = this.state.selectedRoomId || (floor?.rooms.length > 0 ? floor.rooms[0].id : null);
      if (roomId) {
        const room = floor.rooms.find(r => r.id === roomId);
        if (room) {
          item = room.cards.find(c => c.id === itemId);
          this.state.editItemCard = item;  

        }
      }
    }
    
if (item) {
  this.state.dialogInput = item.name;
  this.state.dialogIcon = item.icon || '';
  
  // Load existing device type and light type for cards
if (type === 'card') {
      // ✅ Load saved override OR null (Auto)
      this.state.selectedDeviceType = item.deviceTypeOverride || null; 
      this.state.selectedLightType = item.lightType || null;
      this.state.dialogIcon = item.customIcon || '';
    }
  
  this.state.dialogOpen = true;
  this.forceRender();
}
  }

  filterEntities(searchText, selectId = 'entity-select') {
    const select = this.shadowRoot.getElementById(selectId);
    if (!select) return;
    const term = searchText.toLowerCase();
    Array.from(select.options).forEach(option => {
      option.style.display = option.text.toLowerCase().includes(term) ? 'block' : 'none';
    });
  }

  closeDialog() { 
    this.state.dialogOpen = false;
    this._shouldRender = true;
    this.forceRender(); 
  }
  
setIcon(icon) {
    // 1. Capture current values from the DOM before they get wiped
    const select = this.shadowRoot.getElementById('entity-select');
    const search = this.shadowRoot.getElementById('entity-search');
    const nameInput = this.shadowRoot.getElementById('dialog-name-input');
    
    // Save Entity ID (Priority: Dropdown -> Search box -> Existing State)
    if (select && select.value) {
        this.state.dialogInput = select.value;
    } else if (search && search.value) {
        this.state.dialogInput = search.value;
    }
    
    // Save Custom Name to a new temporary state variable
    if (nameInput) {
        this.state.dialogName = nameInput.value;
    }

    // 2. Set the icon and Re-render
    this.state.dialogIcon = icon;
    this.forceRender();
  }

  saveItem() {
    // --- 1. HANDLE CUSTOM AC DIALOG ---
    if (this.state.dialogType === 'add-ac-custom') {
        const nameVal = this.shadowRoot.getElementById('ac-name')?.value || "AC Unit";
        const selectedEntity = this.shadowRoot.getElementById('ac-entity-id')?.value;
        
        if (!selectedEntity) {
            alert("Please select an AC entity from the list!");
            return;
        }

        const f = this.state.data.find(f => f.id === this.state.selectedFloorId);
        const roomId = this.state.selectedRoomId || (f?.rooms.length > 0 ? f.rooms[0].id : null);
        const r = f?.rooms.find(r => r.id === roomId);

        if (r) {
            r.cards.push({ 
                id: 'c' + Date.now(), 
                entityId: selectedEntity,
                name: nameVal, 
                type: 'climate'
            });
        }
        
        this.saveData();
        this.closeDialog();
        return; 
    }

    // --- 1.5 HANDLE VACUUM DIALOG ---
    if (this.state.dialogType === 'add-vacuum') {
      const nameVal = this.shadowRoot.getElementById('robo-name')?.value || "Vacuum";
      const selectedEntity = this.shadowRoot.getElementById('robo-entity-id')?.value;
      
      if (!selectedEntity) { alert("Please select a Vacuum entity!"); return; }

      const f = this.state.data.find(f => f.id === this.state.selectedFloorId);
      const r = f?.rooms.find(r => r.id === (this.state.selectedRoomId || (f.rooms[0]?.id)));

      if (r) {
          r.cards.push({ 
              id: 'c' + Date.now(), 
              entityId: selectedEntity,
              name: nameVal, 
              type: 'vacuum'
          });
      }
      this.saveData();
      this.closeDialog();
      return; 
    }

    // --- 2. STANDARD LOGIC ---
    const input = this.shadowRoot.getElementById('dialog-input');
    const entitySelect = this.shadowRoot.getElementById('entity-select');
    const searchInput = this.shadowRoot.getElementById('entity-search'); 
    
    let value = '';
    
    if (this.state.dialogType === 'add-card') {
      value = entitySelect ? entitySelect.value : '';
      if (!value && searchInput && searchInput.value) value = searchInput.value.trim();
      if (value && !value.includes('.') && this.state.selectedDeviceType === 'climate') value = `climate.${value}`;
      if (!value && this.state.dialogInput) value = this.state.dialogInput;
      
      // ✅ FIX: Allow Master CT cards to be saved even if no single entity is selected from the dropdown
      if (!value && this.state.selectedDeviceType === 'master_ct') value = 'master_ct_' + Date.now();
    } else {
      value = input ? input.value.trim() : this.state.dialogInput;
    }
    
    const icon = this.state.dialogIcon;
    const type = this.state.dialogType;
    const masterEntity = (type.includes('room') && entitySelect) ? entitySelect.value : null;

    if (!value && type !== 'edit-card') return;

    if (type === 'add-floor') {
      this.state.data.push({ id: 'f' + Date.now(), name: value, icon: '🏢', rooms: [] });
      if (this.state.data.length === 1) this.state.selectedFloorId = this.state.data[0].id;
    }
    else if (type === 'edit-floor') {
      const f = this.state.data.find(f => f.id === this.state.editItemId);
      if (f) f.name = value;
    }
    else if (type === 'add-room') {
      const f = this.state.data.find(f => f.id === this.state.selectedFloorId);
      if (f) f.rooms.push({ id: 'r' + Date.now(), name: value, icon: icon || '🛋️', masterEntity: masterEntity, cards: [] });
    }
    else if (type === 'edit-room') {
      const f = this.state.data.find(f => f.id === this.state.selectedFloorId);
      const r = f?.rooms.find(r => r.id === this.state.editItemId);
      if (r) { r.name = value; r.icon = icon; if (masterEntity !== undefined) r.masterEntity = masterEntity; }
    }
    else if (type === 'add-card') {
      const f = this.state.data.find(f => f.id === this.state.selectedFloorId);
      const roomId = this.state.selectedRoomId || (f?.rooms.length > 0 ? f.rooms[0].id : null);
      const r = f?.rooms.find(r => r.id === roomId);
      
      if (r) {
        const nameInput = this.shadowRoot.getElementById('dialog-name-input');
        const customName = nameInput?.value || '';
        
        const newCard = { 
          id: 'c' + Date.now(), 
          entityId: value, 
          name: customName, 
          type: value.split('.')[0], 
        };
        
        if (this.state.selectedDeviceType) newCard.deviceTypeOverride = this.state.selectedDeviceType;
        
        const effectiveType = this.state.selectedDeviceType || newCard.type;
        if (effectiveType === 'light' && this.state.selectedLightType) newCard.lightType = this.state.selectedLightType;
        
        if (this.state.dialogIcon) newCard.customIcon = this.state.dialogIcon;
        
        const invertCTCheckbox = this.shadowRoot.getElementById('invert-ct-checkbox');
        if (invertCTCheckbox && invertCTCheckbox.checked) newCard.invertColorTemp = true;

        const favCheckbox = this.shadowRoot.getElementById('favorite-checkbox');
        if (favCheckbox && favCheckbox.checked) newCard.isFavorite = true; 

        const sceneCb = this.shadowRoot.getElementById('scene-checkbox');
        if (sceneCb && sceneCb.checked) newCard.isSceneTab = true; 

        const linkedSelect = this.shadowRoot.getElementById('linked-entity-select');
        if (linkedSelect && linkedSelect.value) newCard.linkedEntityId = linkedSelect.value;
        
        // ✅ MASTER CT TARGETS SAVING (ADD)
        const ctTargets = this.shadowRoot.getElementById('master-ct-targets');
        if (ctTargets && ctTargets.value) {
            newCard.targetEntities = ctTargets.value;
        }

        r.cards.push(newCard);
      }
    }
    else if (type === 'edit-card') {
      const f = this.state.data.find(f => f.id === this.state.selectedFloorId);
      const roomId = this.state.selectedRoomId || (f?.rooms.length > 0 ? f.rooms[0].id : null);
      const r = f?.rooms.find(r => r.id === roomId);
      const c = r?.cards.find(c => c.id === this.state.editItemId);
      
      if (c) {
        c.name = value;
        
        if (this.state.selectedDeviceType) c.deviceTypeOverride = this.state.selectedDeviceType;
        else delete c.deviceTypeOverride;
        
        const effectiveType = c.deviceTypeOverride || c.type;
        if (effectiveType === 'light' && this.state.selectedLightType) c.lightType = this.state.selectedLightType;
        else delete c.lightType;
        
        if (this.state.dialogIcon) c.customIcon = this.state.dialogIcon;
        else delete c.customIcon;
        
        const invertCTCheckbox = this.shadowRoot.getElementById('invert-ct-checkbox');
        if (invertCTCheckbox) {
          if (invertCTCheckbox.checked) c.invertColorTemp = true;
          else delete c.invertColorTemp;
        }

        const favCheckbox = this.shadowRoot.getElementById('favorite-checkbox');
        if (favCheckbox) {
          if (favCheckbox.checked) c.isFavorite = true; 
          else delete c.isFavorite; 
        }
        
        const sceneCb = this.shadowRoot.getElementById('scene-checkbox');
        if (sceneCb) {
          if (sceneCb.checked) c.isSceneTab = true; 
          else delete c.isSceneTab; 
        }

        const linkedSelect = this.shadowRoot.getElementById('linked-entity-select');
        if (linkedSelect) {
          if (linkedSelect.value) c.linkedEntityId = linkedSelect.value;
          else delete c.linkedEntityId;
        }

        // ✅ MASTER CT TARGETS SAVING (EDIT)
        const ctTargets = this.shadowRoot.getElementById('master-ct-targets');
        if (ctTargets) {
            if (ctTargets.value) c.targetEntities = ctTargets.value;
            else delete c.targetEntities;
        }
      }
    }
    
    this.saveData();
    this.closeDialog();
  }

  confirmDelete() {
    const type = this.state.dialogType;
    const id = this.state.editItemId;

    if (!id) {
        this.closeDialog();
        return;
    }

    // --- 1. DELETE FLOOR ---
    if (type === 'edit-floor') {
      this.state.data = this.state.data.filter(f => f.id !== id);
      
      // If we deleted the active floor, switch to the first available one
      if (this.state.selectedFloorId === id) {
          this.state.selectedFloorId = this.state.data.length ? this.state.data[0].id : null;
      }
    }
    
    // --- 2. DELETE ROOM ---
    // Search all floors to find the one containing this room
    else if (type === 'edit-room') {
      const floor = this.state.data.find(f => f.rooms.some(r => r.id === id));
      if (floor) {
          floor.rooms = floor.rooms.filter(r => r.id !== id);
      }
    }
    
    // --- 3. DELETE CARD ---
    // Search all floors & rooms to find and remove this card
    else if (type === 'edit-card') {
      for (const floor of this.state.data) {
          for (const room of floor.rooms) {
              // Check if this room has the card
              if (room.cards.some(c => c.id === id)) {
                  room.cards = room.cards.filter(c => c.id !== id);
                  console.log("Deleted card:", id);
                  break; // Stop searching once found
              }
          }
      }
    }
    
    this.saveData();
    this.closeDialog();
  }

  render() {
    if (!this._hass) {
      this.shadowRoot.innerHTML = `
        <style>${styles}</style>
        <div style="display:flex;height:100%;align-items:center;justify-content:center;color:#666;">
           Waiting for connection...
        </div>`;
      return;
    }

    if (this._isRendering) return;
    this._isRendering = true;

    try {


        const isAdmin = this._hass && this._hass.user && this._hass.user.is_admin;
        
        const existingTabs = this.shadowRoot.getElementById('floorTabs');
        if (existingTabs) this.floorTabsScrollLeft = existingTabs.scrollLeft;

        const acContainer = this.shadowRoot.querySelector('.ac-scroll-container');
        if (acContainer) this.acScrollTop = acContainer.scrollTop;
        
        const existingSidebar = this.shadowRoot.querySelector('.left-panel-wrapper');
        if (existingSidebar) this.sidebarScrollTop = existingSidebar.scrollTop;

        const existingDetail = this.shadowRoot.querySelector('.detail-content');
        if (existingDetail) this.detailScrollTop = existingDetail.scrollTop;

        const favContainer = this.shadowRoot.querySelector('.detail-content-wrapper');
        if (favContainer) this.favScrollTop = favContainer.scrollTop;

        const musicDashContainer = this.shadowRoot.querySelector('.music-dashboard-scroll-area');
        if (musicDashContainer) this.musicDashScrollTop = musicDashContainer.scrollTop;

        const musicPopupContainer = this.shadowRoot.querySelector('.music-popup-scroll-area');
        if (musicPopupContainer) this.musicPopupScrollTop = musicPopupContainer.scrollTop;

        const musicJoinContainer = this.shadowRoot.querySelector('.music-join-list');
        if (musicJoinContainer) this.musicJoinScrollTop = musicJoinContainer.scrollTop;

        const isEdit = this.state.editMode;
        const safeData = Array.isArray(this.state.data) ? this.state.data : [];

        // ✅ SMART LOGIC: Only enable infinite scroll if more than 3 floors
        const needsInfiniteScroll = !isEdit && safeData.length > 3;
        const floorsToShow = needsInfiniteScroll ? [...safeData, ...safeData, ...safeData] : safeData;
        const scrollAttr = needsInfiniteScroll ? 'onscroll="window.ncPlatform.handleFloorScroll(this)"' : '';

        let contentHTML = '';
        let editItemName = '';
        
        if (this.state.dialogType === 'edit-card') {
          const floor = safeData.find(f => f.id === this.state.selectedFloorId);
          const room = floor?.rooms?.find(r => r.id === this.state.selectedRoomId);
          const card = room?.cards?.find(c => c.id === this.state.editItemId);
          if (card) editItemName = card.entityId;
        }

        if (this.state.activeTab === 'home') {
          const sFloor = safeData.find(f => f.id === this.state.selectedFloorId);
          let sRoom = null;
          let displayRoom = null;

          if (sFloor && sFloor.rooms) {
             sRoom = sFloor.rooms.find(r => r.id === this.state.selectedRoomId) || sFloor.rooms[0];
             
             // ✅ NEW: Hide Automations from Home Tab (unless in Edit Mode)
             // ✅ NEW: Hide Automations & Media Players from Home Tab (unless in Edit Mode)
             if (sRoom) {
               displayRoom = {
                 ...sRoom,
                 cards: sRoom.cards.filter(c => {
                   if (isEdit) return true; // Show everything when the Gear Icon is active
                   
                   const domain = c.entityId ? c.entityId.split('.')[0] : '';
                   const isAutomation = domain === 'automation' || c.deviceTypeOverride === 'linked_auto';
                   const isMedia = domain === 'media_player'; // <-- Added media check
                   
                   return !isAutomation && !isMedia; // Hide both from the normal view
                 })
               };
             }
          }

          contentHTML = `
          <div class="main-layout ${this.state.isMobileDetailOpen ? 'mobile-view-active' : ''}">
            <div class="content-area" onclick="if(window.ncPlatform.state.profileMenuOpen) { window.ncPlatform.state.profileMenuOpen = false; window.ncPlatform.forceRender(); }">
              <div class="left-panel-wrapper">
                <div class="app-header">
                  <div class="greeting">Hello! ${this.state.userName} 😊</div>
                  <div class="header-actions">
                    
                    ${isAdmin ? `
                      <div class="icon-btn settings-btn ${this.state.editMode ? 'active' : ''}" 
                           onclick="window.ncPlatform.toggleEditMode()">⚙️</div>
                    ` : ''}
                    
                    <div class="profile-wrapper" style="position: relative; cursor: pointer;" onclick="window.ncPlatform.toggleProfileMenu(event)">
                      
                      <div class="profile-pic">
                        <img src="https://i.pravatar.cc/80?img=12" alt="Profile" style="pointer-events: none;">
                      </div>
                      
                      ${this.state.profileMenuOpen ? `
                        <div class="profile-dropdown" 
                             style="position: absolute; top: 55px; right: 0; background: #222; border: 1px solid #444; border-radius: 12px; padding: 5px; z-index: 10000; box-shadow: 0 10px 30px rgba(0,0,0,0.8); min-width: 120px;">
                          
                          <div style="padding: 10px 15px; color: #ff4a4a; font-size: 14px; font-weight: 600; text-align: left; border-radius: 8px;"
     onmouseover="this.style.background='#333'" 
     onmouseout="this.style.background='transparent'"
     onclick="window.ncPlatform.handleLogout(event)">
  Logout
</div>
                          
                        </div>
                      ` : ''}
                    </div>
                  </div>
                </div>

                  <div class="floor-tabs" id="floorTabs" ${scrollAttr}>
                    ${floorsToShow.map(f => `
                      <div class="floor-pill ${f.id === this.state.selectedFloorId ? 'active' : ''}" 
                           onclick="window.ncPlatform.handleFloorClick('${f.id}')">
                        ${f.name} 
                        ${isEdit ? '<span style="font-size:11px; opacity:0.7; margin-left:5px;">✎</span>' : ''}
                      </div>
                    `).join('')}
                    ${isEdit ? `<div class="floor-pill add-btn" onclick="window.ncPlatform.openDialog('add-floor')">+ Floor</div>` : ''}
                  </div>

                  <div class="sidebar">
                    ${renderSidebar(sFloor, sRoom?.id, this.state.editMode, this._hass)}
                    ${sFloor && this.state.editMode ? `
                      <div class="room-card add-card-style" onclick="window.ncPlatform.openDialog('add-room')">
                        <div style="font-size:32px; opacity:0.5;">+</div>
                        <div style="font-size:13px; opacity:0.7; margin-top:8px; font-weight:600;">ADD ROOM</div>
                      </div>
                    ` : ''}
                  </div>
                </div>
                
                <div class="detail-view">
  ${renderDetail(displayRoom, this._hass, this.state.editMode)}
</div>
              </div>
            </div>
          `;
        }         else if (this.state.activeTab === 'ac') {
          // --- [FLOOR-WISE AC VIEW - WITH CRUD] ---
          
          const floorGroups = [];
          let totalActive = 0;
          let totalTemp = 0;
          let tempCount = 0;
          const isEdit = this.state.editMode;

// 1. Data Processing
(this.state.data || []).forEach(floor => {
  const acsOnFloor = [];
  
  (floor.rooms || []).forEach(room => {
    (room.cards || []).forEach(card => {
      // If it's a climate card
      if (card.type === 'climate' || card.type === 'climate_custom' || (card.entityId && card.entityId.startsWith('climate.'))) {
         const acItem = { 
           name: card.name, 
           entityId: card.entityId,
           floorId: floor.id,
           roomId: room.id, 
           cardId: card.id
         };
         acsOnFloor.push(acItem);
         
         // Check Home Assistant state directly
         const stateObj = this._hass.states[card.entityId];
         if (stateObj) {
             if (stateObj.state !== 'off') totalActive++;
             const currentTemp = parseFloat(stateObj.attributes.current_temperature);
             if (!isNaN(currentTemp)) { totalTemp += currentTemp; tempCount++; }
         }
      }
    });
  });
  
  if (acsOnFloor.length > 0 || isEdit) {
    floorGroups.push({ id: floor.id, name: floor.name, acs: acsOnFloor });
  }
});

          const avgTemp = tempCount > 0 ? (totalTemp / tempCount).toFixed(1) : '--';

          // 2. HERO HEADER (Updated Layout)
const heroHTML = `
  <div class="header-container">
      ${isAdmin ? `
        <div class="ac-header-settings ${isEdit ? 'active' : ''}" 
             onclick="window.ncPlatform.toggleEditMode()">
             ⚙️
        </div>
      ` : ''}

                <div class="header-title">
                    AC Units
                </div>

                <div class="status-pill ${totalActive > 0 ? 'active' : ''}">
                    <span class="pill-dot"></span>
                    <span class="pill-text">${totalActive > 0 ? totalActive + ' On' : 'All Off'}</span>
                </div>
            </div>
          `;

          // 3. FLOOR SECTIONS
          const floorsHTML = floorGroups.map(group => `
            <div class="floor-section">
              <div class="floor-header">
                 ${group.name}
                 ${isEdit ? `<span style="font-size:10px; opacity:0.5; margin-left:5px; cursor:pointer;" onclick="window.ncPlatform.openEditDialog('floor', '${group.id}')">✎</span>` : ''}
              </div>
              
              <div class="ac-cards-grid" style="padding:0;"> 
                
              ${group.acs.map(item => {
                let isActive = false;
                let state = 'off';
                let currentTemp = '--';
            
                // Get live data from Home Assistant
                const stateObj = this._hass.states[item.entityId];
                if (stateObj) {
                    state = stateObj.state.toLowerCase();
                    isActive = state !== 'off';
                    const temp = parseFloat(stateObj.attributes.current_temperature);
                    if (!isNaN(temp)) currentTemp = Math.round(temp);
                }
            
                let modeClass = '';
                if (state === 'cool') modeClass = 'cool';
                if (state === 'heat') modeClass = 'heat';
                if (state === 'dry') modeClass = 'dry';
                if (state === 'fan_only') modeClass = 'fan';
            
                const clickAction = isEdit 
                  ? `event.stopPropagation(); window.ncPlatform.state.selectedFloorId = '${item.floorId}'; window.ncPlatform.state.selectedRoomId = '${item.roomId}'; window.ncPlatform.openEditDialog('card', '${item.cardId}');`
                  : `window.ncPlatform.openACControl('${item.entityId}', '${item.name || ''}')`; 
            
                return `
                  <div class="device-card type-climate ${modeClass} ${isActive ? 'active' : ''} ${isEdit ? 'card-edit-mode' : ''}"
                       onclick="${clickAction}">
                    
                    <div class="card-top-row" style="justify-content: space-between; align-items: center;">
                      
                    <div class="room-temp-display" style="font-weight: 800; line-height: 1; color: #32ADE6;">
                      ${currentTemp}°
                    </div>
                      
                      <div class="ac-toggle-btn ${isActive ? 'active' : ''}" 
                           style="font-size: 14px; padding: 4px 10px; border: 1px solid ${isActive ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)'};"
                           onclick="event.stopPropagation(); window.ncPlatform.toggleACPower('${item.entityId}', ${!isActive})">
                        ${isActive ? 'ON' : 'OFF'}
                      </div>
                    </div>
            
                    <div class="card-bottom-row" style="margin-top: auto;">
                      <div class="card-name" style="color: ${isActive ? '#000000' : '#ffffff'};">
                           ${item.name || 'AC Unit'}
                      </div>
                    </div>
                  </div>
                `;
            }).join('')}

                ${isEdit ? `
                  <div class="device-card add-card-style" 
                       onclick="window.ncPlatform.handleAddAcClick('${group.id}')"
                       style="cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; border:2px dashed #444; background:transparent;">
                     <div style="font-size:32px; color:#666;">+</div>
                     <div style="font-size:10px; font-weight:700; color:#666; margin-top:5px;">ADD AC</div>
                  </div>
                ` : ''}

              </div>
            </div>
          `).join('');

          const addFloorHTML = isEdit ? `
            <div class="floor-pill add-btn" 
                 style="width:100%; text-align:center; margin-top:20px; padding:15px; border:2px dashed #444; color:#888; cursor:pointer;"
                 onclick="window.ncPlatform.openDialog('add-floor')">
               + ADD NEW FLOOR
            </div>
          ` : '';

          contentHTML = `
            <div class="main-layout" style="height:100%;">
                <div class="ac-scroll-container" style="padding: 5px; padding-right: 5px width:100%; box-sizing:border-box; overflow-y:auto; padding-bottom: 10px; height:100%;">
                    ${heroHTML}
                    ${floorsHTML}
                    ${addFloorHTML}
                    ${floorGroups.length === 0 && !isEdit ? `<div style="text-align:center; color:#666; margin-top:50px;">No ACs found. Tap ⚙️ to add one.</div>` : ''}
                </div>
            </div>
          `;
        }
        else if (this.state.activeTab === 'fav') {
          contentHTML = renderFavorites(safeData, this._hass, isEdit);
        }

        else if (this.state.activeTab === 'scene') {
          contentHTML = renderScenes(safeData, this._hass, isEdit);
        }

        else if (this.state.activeTab === 'music') {
          contentHTML = renderMusicDashboard(safeData, this._hass, isEdit);
        }

        else {
          contentHTML = `<div style="padding:50px; text-align:center; color:#888;">Tab Coming Soon</div>`;
        }

        this.shadowRoot.innerHTML = `
          <style>${styles}</style>
          <div class="app-container">
            ${renderNavbar(this.state.activeTab)}
            ${contentHTML}
          </div>
          
// Inside render(), replace the popup calls with this:

${renderCoverControl(
    this.state.coverControlOpen, 
    this.state.selectedCoverId, 
    this._hass, 
    this.findCardByEntity(this.state.selectedCoverId) // Pass card config
)}
${renderLightControl(
    this.state.lightControlOpen, 
    this.state.selectedLightId, 
    this._hass, 
    this.findCardByEntity(this.state.selectedLightId) // Pass card config
)}
${renderFanControl(
    this.state.fanControlOpen, 
    this.state.selectedFanId, 
    this._hass, 
    this.findCardByEntity(this.state.selectedFanId) // Pass card config
)}
${renderTunableControl(
    this.state.tunableControlOpen, 
    this.state.selectedTunableId, 
    this._hass, 
    this.findCardByEntity(this.state.selectedTunableId) // Pass card config
)}
          ${renderACControl(this.state.acControlOpen)}
          
          ${renderRoboControl(this.state.roboControlOpen)}
          <!-- 👇 ADD THESE TWO POPUPS 👇 -->
          ${renderMusicPopup(
            this.state.musicControlOpen,
            this.state.selectedMusicId,
            this._hass,
            this.findCardByEntity(this.state.selectedMusicId)
          )}
          ${renderMusicJoinDialog(
            this.state.musicJoinOpen,
            this.state.selectedMusicId,
            this._hass
          )}

          ${renderMediaBrowserDialog(
            this.state.mediaBrowserOpen,
            this.state.selectedMusicId,
            this.state.mediaBrowserData
          )}
          <!-- 👆 END OF POPUPS 👆 -->
          
          <div id="popup-container"></div>
          
          ${this.state.dialogType === 'add-ac-custom' 
            ? renderAcDialog(this.state.dialogOpen, this.state.dialogInput, this._hass)
            : this.state.dialogType === 'add-vacuum'
            ? renderRoboDialog(this.state.dialogOpen, this.state.dialogInput, this._hass)
            : renderDialog(
              this.state.dialogOpen, 
              this.state.dialogType, 
              this.state.dialogInput, 
              this.state.dialogIcon, 
              this._hass, 
              editItemName, 
              this.state.selectedDeviceType, 
              this.state.selectedLightType,
              this.state.dialogName,        
              this.state.editItemCard       
            )
          }       `; 

          const floorTabs = this.shadowRoot.getElementById('floorTabs');
          if (floorTabs) {
            const needsInfiniteScroll = !isEdit && this.state.data.length > 3;
            
            // ✅ Only center-scroll if we have infinite scroll enabled
            if (needsInfiniteScroll && this.floorTabsScrollLeft === 0 && floorTabs.scrollWidth > floorTabs.clientWidth) {
              const middleSet = floorTabs.scrollWidth / 3;
              floorTabs.scrollLeft = middleSet;
              this.floorTabsScrollLeft = middleSet;
            } else {
              floorTabs.scrollLeft = this.floorTabsScrollLeft;
            }
          }
        
        const sidebar = this.shadowRoot.querySelector('.left-panel-wrapper');
        if (sidebar) sidebar.scrollTop = this.sidebarScrollTop || 0;

        const detail = this.shadowRoot.querySelector('.detail-content');
        if (detail) detail.scrollTop = this.detailScrollTop || 0;

        const acContainerRestore = this.shadowRoot.querySelector('.ac-scroll-container');
        if (acContainerRestore) acContainerRestore.scrollTop = this.acScrollTop || 0;

        const favContainerRestore = this.shadowRoot.querySelector('.detail-content-wrapper');
        if (favContainerRestore) favContainerRestore.scrollTop = this.favScrollTop || 0;

        // --- 👇 ADD THESE 3 LINES 👇 ---
        const musicDashRestore = this.shadowRoot.querySelector('.music-dashboard-scroll-area');
        if (musicDashRestore) musicDashRestore.scrollTop = this.musicDashScrollTop || 0;

        const musicPopupRestore = this.shadowRoot.querySelector('.music-popup-scroll-area');
        if (musicPopupRestore) musicPopupRestore.scrollTop = this.musicPopupScrollTop || 0;

        const musicJoinRestore = this.shadowRoot.querySelector('.music-join-list');
        if (musicJoinRestore) musicJoinRestore.scrollTop = this.musicJoinScrollTop || 0;

    } catch (error) {
        console.error("RENDER ERROR:", error);
    } finally {
        this._isRendering = false;
    }
  }
}




// --- CUSTOM DIALOG FOR MULTIPLE AC ENTITIES (With Dropdowns) ---
// --- AUTO-MAPPED SMART AC DIALOG ---
function renderAcDialog(isOpen, inputVal, hass) {
  if (!isOpen) return '';
  const inputStyle = "width:100%; padding:12px; background:#222; border:1px solid #333; color:#fff; border-radius:8px; margin-bottom:10px; box-sizing:border-box;";
  const labelStyle = "font-size:11px; color:#888; margin-bottom:4px; display:block; font-weight:600;";

  // Auto-generate the list of ACs from Home Assistant
  const acOptions = [];
  if (hass && hass.states) {
    Object.keys(hass.states).forEach(entityId => {
      if (entityId.startsWith('climate.')) {
        const name = hass.states[entityId].attributes.friendly_name || entityId;
        acOptions.push(`<option value="${entityId}">${name}</option>`);
      }
    });
  }

  // Sort alphabetically
  acOptions.sort();

  return `
    <div class="dialog-backdrop" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); z-index:10000; display:flex; align-items:center; justify-content:center;">
      <div class="dialog-card" style="background:#111; padding:25px; border-radius:20px; width:90%; max-width:400px; border:1px solid #333; box-shadow:0 20px 50px rgba(0,0,0,0.5);">
        
        <h3 style="margin:0 0 20px 0; color:#fff;">Add Smart AC</h3>

        <label style="${labelStyle}">Display Name</label>
        <input type="text" id="ac-name" placeholder="e.g. Master Bedroom AC" style="${inputStyle}" value="${inputVal || ''}">

        <label style="${labelStyle}">Select Climate Entity</label>
        <select id="ac-entity-id" style="${inputStyle}">
          <option value="" disabled selected>Choose an AC...</option>
          ${acOptions.join('')}
        </select>
        
        <div style="font-size:11px; color:#888; margin-top:10px; margin-bottom: 20px; line-height: 1.4;">
          Select the KNX Climate entity. The system will automatically handle temperature, fan speeds, and power.
        </div>

        <div class="dialog-actions" style="display:flex; justify-content:flex-end; gap:10px;">
          <button onclick="window.ncPlatform.closeDialog()" style="padding:10px 20px; background:transparent; border:none; color:#888; cursor:pointer;">Cancel</button>
          <button onclick="window.ncPlatform.saveItem()" style="padding:10px 25px; background:#00d1ed; border:none; border-radius:8px; color:#000; font-weight:bold; cursor:pointer;">Save</button>
        </div>
      </div>
    </div>
  `;
}

function renderRoboDialog(isOpen, inputVal, hass) {
  if (!isOpen) return '';
  const inputStyle = "width:100%; padding:12px; background:#222; border:1px solid #333; color:#fff; border-radius:8px; margin-bottom:10px; box-sizing:border-box;";
  const labelStyle = "font-size:11px; color:#888; margin-bottom:4px; display:block; font-weight:600;";

  const vacOptions = [];
  if (hass && hass.states) {
    Object.keys(hass.states).forEach(entityId => {
      if (entityId.startsWith('vacuum.')) {
        const name = hass.states[entityId].attributes.friendly_name || entityId;
        vacOptions.push(`<option value="${entityId}">${name}</option>`);
      }
    });
  }

  return `
    <div class="dialog-backdrop" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.8); z-index:10000; display:flex; align-items:center; justify-content:center;">
      <div class="dialog-card" style="background:#111; padding:25px; border-radius:20px; width:90%; max-width:400px; border:1px solid #333; box-shadow:0 20px 50px rgba(0,0,0,0.5);">
        <h3 style="margin:0 0 20px 0; color:#fff;">Add Robot Vacuum</h3>
        <label style="${labelStyle}">Display Name</label>
        <input type="text" id="robo-name" placeholder="e.g. Living Room Robo" style="${inputStyle}" value="${inputVal || ''}">
        <label style="${labelStyle}">Select Vacuum Entity</label>
        <select id="robo-entity-id" style="${inputStyle}">
          <option value="" disabled selected>Choose a Vacuum...</option>
          ${vacOptions.join('')}
        </select>
        <div class="dialog-actions" style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
          <button onclick="window.ncPlatform.closeDialog()" style="padding:10px 20px; background:transparent; border:none; color:#888; cursor:pointer;">Cancel</button>
          <button onclick="window.ncPlatform.saveItem()" style="padding:10px 25px; background:#00d1ed; border:none; border-radius:8px; color:#000; font-weight:bold; cursor:pointer;">Save</button>
        </div>
      </div>
    </div>
  `;
}
// --- UPDATED AC POPUP RENDERER ---
function renderACControl(isOpen) {
  if (!isOpen) return '';
  return `
    <div class="cover-overlay" 
         style="position: fixed; 
                top: 0; 
                left: 0; 
                right: 0; 
                bottom: 0; 
                width: 100%; 
                height: 100%; 
                z-index: 9999; 
                background: #000;" 
         onclick="window.ncPlatform.closeACControl()">
      
      <div class="ac-popup-wrapper" 
           onclick="event.stopPropagation()" 
           style="width: 100%; 
                  height: 100%; 
                  background: #000; 
                  position: relative; 
                  overflow: hidden;">
           
           <ac-demo-card id="popupAcCard" style="width: 100%; height: 100%;"></ac-demo-card>

      </div>
    </div>
  `;
}

function renderRoboControl(isOpen) {
  if (!isOpen) return '';
  return `
    <div class="cover-overlay" 
         style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; z-index: 9999; background: #000;" 
         onclick="window.ncPlatform.closeRoboControl()">
      
      <div class="ac-popup-wrapper" 
           onclick="event.stopPropagation()" 
           style="width: 100%; height: 100%; background: #000; position: relative; overflow: hidden;">
           
           <robo-vac-card id="popupRoboCard" style="width: 100%; height: 100%;"></robo-vac-card>

      </div>
    </div>
  `;
}

if (!customElements.get('nc-platform')) {
  customElements.define('nc-platform', NcPlatform);
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('nc-platform')) {
      const app = document.createElement('nc-platform');
      document.body.appendChild(app);
    }
  });

 
}
