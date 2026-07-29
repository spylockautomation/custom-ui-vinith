class SmartRoboCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
  
      // Initial state blueprint
      this.state = {
        status: "unknown",
        battery: 100,
        area: "--",
        duration: "--",
        fanSpeed: "Normal",
        waterLevel: 2,
        workMode: "Vacuum & mop",
        filterLife: 100,
        mainBrushLife: 100,
        sideBrushLife: 100,
        mapUrl: ""
      };
  
      // Interaction locks to prevent stuttering/vanishing during UI updates
      this._locks = {
        action: 0,
        fanSpeed: 0,
        waterLevel: 0,
        workMode: 0
      };
      this._LOCK_DURATION = 2000; // 2 seconds
    }
  
    _lock(property) {
      this._locks[property] = Date.now();
    }
  
    _isLocked(property) {
      return (Date.now() - (this._locks[property] || 0) < this._LOCK_DURATION);
    }
  
    setConfig(config) {
      if (!config.entity || config.entity.split('.')[0] !== 'vacuum') {
        throw new Error("Please define a valid vacuum entity.");
      }
      this._config = config;
      
      // Core Entities
      this._vacEntity = config.entity; // vacuum.robo
      const base = config.entity.split('.')[1];
      
      this._mapEntity = config.map_entity || `image.${base}_map`;
      this._fanSelect = config.fan_entity || `select.${base}_fan_speed`;
      this._waterNumber = config.water_entity || `number.${base}_water_flow_level`;
      this._workModeSelect = config.mode_entity || `select.${base}_work_mode`;
      
      // Stats & Maintenance
      this._areaSensor = config.area_entity || `sensor.${base}_area_cleaned`;
      this._timeSensor = config.time_entity || `sensor.${base}_cleaning_duration`;
      this._filterSensor = config.filter_entity || `sensor.${base}_filter_lifespan`;
      this._mainBrushSensor = config.main_brush_entity || `sensor.${base}_main_brush_lifespan`;
      this._sideBrushSensor = config.side_brush_entity || `sensor.${base}_side_brush_lifespan`;
    }
  
    connectedCallback() {
      if (!this._rendered) {
        this.render();
        this.cacheElements();
        this.setupEvents();
        this.updateUI();
        this._rendered = true;
      }
    }
  
    set hass(hass) {
      this._hass = hass;
      if (!this.$ || !this._vacEntity) return;
  
      const vacState = hass.states[this._vacEntity];
      if (vacState && !this._isLocked('action')) {
        this.state.status = vacState.state; 
        if (vacState.attributes.battery_level !== undefined) {
          this.state.battery = vacState.attributes.battery_level;
        }
        // CRITICAL FIX: Pull Fan Speed from the main vacuum entity attributes
        if (!this._isLocked('fanSpeed') && vacState.attributes.fan_speed) {
            this.state.fanSpeed = vacState.attributes.fan_speed;
        }
      }
  
      if (this._mapEntity && hass.states[this._mapEntity]) {
        const mapState = hass.states[this._mapEntity];
        if (mapState.attributes.entity_picture) {
          this.state.mapUrl = mapState.attributes.entity_picture;
        }
      }
  
      if (hass.states[this._areaSensor]) this.state.area = hass.states[this._areaSensor].state;
      if (hass.states[this._timeSensor]) this.state.duration = hass.states[this._timeSensor].state;
  
      // Only grab standalone backend states if the user IS NOT currently clicking them
      if (!this._isLocked('fanSpeed') && hass.states[this._fanSelect]) {
        this.state.fanSpeed = hass.states[this._fanSelect].state;
      }
      if (!this._isLocked('waterLevel') && hass.states[this._waterNumber]) {
        this.state.waterLevel = hass.states[this._waterNumber].state;
      }
      if (!this._isLocked('workMode') && hass.states[this._workModeSelect]) {
        this.state.workMode = hass.states[this._workModeSelect].state;
      }
  
      if (hass.states[this._filterSensor]) this.state.filterLife = parseFloat(hass.states[this._filterSensor].state);
      if (hass.states[this._mainBrushSensor]) this.state.mainBrushLife = parseFloat(hass.states[this._mainBrushSensor].state);
      if (hass.states[this._sideBrushSensor]) this.state.sideBrushLife = parseFloat(hass.states[this._sideBrushSensor].state);
  
      this.updateUI();
    }
  
    render() {
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: block; height: 100%; width: 100%; font-family: sans-serif; }
          * { box-sizing: border-box; user-select: none; -webkit-tap-highlight-color: transparent; }
          
          .panel { background: #000; color: #fff; width: 100%; height: 100%; display: flex; flex-direction: column; overflow-y: auto; }
          
          /* Header */
          .header { display: flex; justify-content: space-between; align-items: center; padding: 20px; z-index: 10; }
          .header-left { display: flex; align-items: center; gap: 12px; }
          .back-btn { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #888888; transition: all 0.2s ease; margin-left: -10px; }
          .back-btn svg { width: 32px; height: 32px; }
          .title-area { display: flex; flex-direction: column; }
          .robo-name { font-size: 24px; font-weight: 600; }
          .robo-status { font-size: 13px; color: #00d1ed; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; }
          .battery-pill { background: #1a1a1a; padding: 6px 12px; border-radius: 20px; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px; border: 1px solid #333; }
          
          /* Map Image Fixes */
          .map-container { position: relative; width: calc(100% - 40px); height: 35vh; margin: 0 auto; background: #111; border-radius: 24px; overflow: hidden; border: 1px solid #222; box-shadow: 0 10px 30px rgba(0,0,0,0.5); cursor: pointer; }
          .map-image { width: 100%; height: 100%; background-size: contain; background-position: center; background-repeat: no-repeat; transition: opacity 0.3s; }
          .map-hint { position: absolute; top: 15px; right: 15px; background: rgba(0,0,0,0.6); backdrop-filter: blur(10px); padding: 6px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; pointer-events: none; }
          .map-hint svg { width: 16px; height: 16px; }
  
          /* Lightbox / Fullscreen Map Popup */
          .lightbox { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.9); z-index: 100000; display: none; flex-direction: column; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s ease; }
          .lightbox.active { display: flex; opacity: 1; }
          .lightbox-img { max-width: 95vw; max-height: 80vh; object-fit: contain; border-radius: 12px; box-shadow: 0 20px 50px rgba(0,0,0,0.8); }
          .lightbox-close { position: absolute; top: 30px; right: 30px; width: 44px; height: 44px; background: rgba(255,255,255,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #fff; backdrop-filter: blur(10px); }
          .lightbox-close svg { width: 24px; height: 24px; }
          
          /* Glassmorphism Stat Pills on Map */
          .stat-pill { position: absolute; bottom: 15px; background: rgba(0,0,0,0.6); backdrop-filter: blur(10px); padding: 8px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; border: 1px solid rgba(255,255,255,0.1); }
          .stat-area { left: 15px; }
          .stat-time { right: 15px; }
  
          /* Primary Controls */
          .controls-row { display: flex; justify-content: space-evenly; padding: 25px 20px; }
          .btn-circle { width: 64px; height: 64px; border-radius: 50%; background: #141417; border: 2px solid #2e2e33; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; transition: 0.2s; color: #fff; }
          .btn-circle svg { width: 24px; height: 24px; margin-bottom: 4px; }
          .btn-circle span { font-size: 10px; font-weight: 600; color: #888; }
          .btn-circle:active { transform: scale(0.95); }
          .btn-circle.active { background: rgba(0, 209, 237, 0.1); border-color: #00d1ed; color: #00d1ed; }
          .btn-circle.active span { color: #00d1ed; }
  
          /* Settings Lists & Premium Dropdowns */
          .settings-container { padding: 0 20px 20px 20px; display: flex; flex-direction: column; gap: 12px; }
          .setting-row { background: #141417; border-radius: 16px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; border: 1px solid #222; }
          .setting-label { font-size: 15px; font-weight: 500; display: flex; align-items: center; gap: 8px; }
          
          /* Custom Premium Dropdown Styles */
          .custom-dropdown-wrapper { position: relative; width: 160px; }
          .dropdown-display { color: #00d1ed; font-size: 15px; font-weight: 600; display: flex; justify-content: flex-end; align-items: center; gap: 8px; cursor: pointer; padding: 5px; }
          .dropdown-menu { position: absolute; top: 120%; right: 0; background: #222; border: 1px solid #333; border-radius: 12px; padding: 8px; display: none; flex-direction: column; min-width: 180px; box-shadow: 0 10px 40px rgba(0,0,0,0.9); z-index: 100; }
          .dropdown-menu.show { display: flex; }
          .dropdown-item { padding: 12px 16px; font-size: 14px; font-weight: 500; color: #fff; cursor: pointer; border-radius: 8px; transition: background 0.2s; white-space: nowrap; }
          .dropdown-item:hover { background: #333; }
          .dropdown-item.active { color: #00d1ed; background: rgba(0, 209, 237, 0.1); }
          
          /* Water Slider */
          .custom-slider { accent-color: #00d1ed; cursor: pointer; width: 120px; }
  
          /* Maintenance Section */
          .maintenance-container { padding: 0 20px 40px 20px; }
          .section-title { font-size: 13px; color: #666; text-transform: uppercase; font-weight: 700; letter-spacing: 1px; margin-bottom: 15px; margin-left: 5px; }
          .m-item { display: flex; flex-direction: column; gap: 8px; margin-bottom: 15px; }
          .m-header { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; }
          .m-track { width: 100%; height: 8px; background: #222; border-radius: 4px; overflow: hidden; }
          .m-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease, background 0.3s; }
          .fill-good { background: #00d1ed; }
          .fill-warn { background: #ff9500; }
          .fill-bad { background: #ff3b30; }
        </style>
  
        <div class="panel" id="mainPanel">
          
          <div class="header">
            <div class="header-left">
              <div class="back-btn" id="backBtn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M15 18l-6-6 6-6"/>
                </svg>
              </div>
              <div class="title-area">
                <div class="robo-name" id="roboName">Robo</div>
                <div class="robo-status" id="roboStatus">Connecting...</div>
              </div>
            </div>
            <div class="battery-pill">
              <span id="batteryVal">--</span>% ⚡
            </div>
          </div>
  
          <div class="map-container" id="mapContainer">
            <div class="map-image" id="mapImage"></div>
            <div class="map-hint">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            </div>
            <div class="stat-pill stat-area">Area: <span id="areaVal">--</span> m²</div>
            <div class="stat-pill stat-time">Time: <span id="timeVal">--</span> m</div>
          </div>
  
          <div class="controls-row">
            <div class="btn-circle" id="btnPlay">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              <span>START</span>
            </div>
            <div class="btn-circle" id="btnPause">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              <span>PAUSE</span>
            </div>
            <div class="btn-circle" id="btnDock">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
              <span>DOCK</span>
            </div>
          </div>
  
          <div class="settings-container">
            
            <!-- Custom Work Mode Dropdown -->
              <div class="setting-row">
                <div class="setting-label">Work Mode</div>
                <div class="custom-dropdown-wrapper" id="modeWrapper">
                  <div class="dropdown-display" id="valModeDisplay">-- <span style="font-size:10px;">▼</span></div>
                  <div class="dropdown-menu" id="modeMenu">
                    <!-- The data-value MUST match the select entity options perfectly -->
                    <div class="dropdown-item" data-value="vacuum">Vacuum</div>
                    <div class="dropdown-item" data-value="vacuum_and_mop">Vacuum & mop</div>
                    <div class="dropdown-item" data-value="mop_after_vacuum">Mop after vacuum</div>
                  </div>
                </div>
              </div>
  
              <!-- Custom Fan Speed Dropdown -->
              <div class="setting-row">
                <div class="setting-label">Fan Speed</div>
                <div class="custom-dropdown-wrapper" id="fanWrapper">
                  <div class="dropdown-display" id="valFanDisplay">-- <span style="font-size:10px;">▼</span></div>
                  <div class="dropdown-menu" id="fanMenu">
                     <!-- The data-value MUST match the vacuum attributes exactly -->
                    <div class="dropdown-item" data-value="Quiet">Quiet</div>
                    <div class="dropdown-item" data-value="Normal">Normal</div>
                    <div class="dropdown-item" data-value="Max">Max</div>
                    <div class="dropdown-item" data-value="max_plus">Max+</div>
                  </div>
                </div>
              </div>
  
            <!-- Native Range Slider for Water -->
            <div class="setting-row">
              <div class="setting-label">Water Flow <span style="font-size:12px; color:#888;">(<span id="waterLabel">30</span>)</span></div>
              <input type="range" class="custom-slider" id="valWater" min="1" max="100" step="1">
            </div>
  
          </div>
  
          <!-- Map Lightbox -->
          <div class="lightbox" id="mapLightbox">
            <div class="lightbox-close" id="closeLightbox">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </div>
            <img src="" class="lightbox-img" id="lightboxImg" alt="Live Map">
          </div>
  
          <div class="maintenance-container">
            <div class="section-title">Maintenance Data</div>
            <div class="m-item">
              <div class="m-header"><span>Filter</span><span id="txtFilter">--%</span></div>
              <div class="m-track"><div class="m-fill" id="barFilter" style="width: 0%"></div></div>
            </div>
            <div class="m-item">
              <div class="m-header"><span>Main Brush</span><span id="txtMainBrush">--%</span></div>
              <div class="m-track"><div class="m-fill" id="barMainBrush" style="width: 0%"></div></div>
            </div>
            <div class="m-item">
              <div class="m-header"><span>Side Brush</span><span id="txtSideBrush">--%</span></div>
              <div class="m-track"><div class="m-fill" id="barSideBrush" style="width: 0%"></div></div>
            </div>
          </div>
  
        </div>
      `;
    }
  
    cacheElements() {
      const root = this.shadowRoot;
      this.$ = {
        mainPanel: root.getElementById('mainPanel'),
        backBtn: root.getElementById('backBtn'),
        name: root.getElementById('roboName'),
        status: root.getElementById('roboStatus'),
        battery: root.getElementById('batteryVal'),
        mapContainer: root.getElementById('mapContainer'), 
        mapImage: root.getElementById('mapImage'),
        mapLightbox: root.getElementById('mapLightbox'), 
        lightboxImg: root.getElementById('lightboxImg'), 
        closeLightbox: root.getElementById('closeLightbox'),
        area: root.getElementById('areaVal'),
        time: root.getElementById('timeVal'),
        btnPlay: root.getElementById('btnPlay'),
        btnPause: root.getElementById('btnPause'),
        btnDock: root.getElementById('btnDock'),
        
        // Custom Controls
        modeDisplay: root.getElementById('valModeDisplay'),
        modeMenu: root.getElementById('modeMenu'),
        fanDisplay: root.getElementById('valFanDisplay'),
        fanMenu: root.getElementById('fanMenu'),
        valWater: root.getElementById('valWater'),
        waterLabel: root.getElementById('waterLabel'),
        
        barFilter: root.getElementById('barFilter'),
        txtFilter: root.getElementById('txtFilter'),
        barMainBrush: root.getElementById('barMainBrush'),
        txtMainBrush: root.getElementById('txtMainBrush'),
        barSideBrush: root.getElementById('barSideBrush'),
        txtSideBrush: root.getElementById('txtSideBrush')
      };
    }
  
    setupEvents() {
      // 1. BACK BUTTON
      this.$.backBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        window.history.back(); 
        setTimeout(() => {
          if (window.ncPlatform && typeof window.ncPlatform.closeRoboControl === 'function') {
             window.ncPlatform.closeRoboControl();
          }
        }, 50);
      });
  
      // 2. MAP LIGHTBOX
      this.$.mapContainer.addEventListener("click", () => {
        if (this.state.mapUrl) {
           this.$.lightboxImg.src = this.state.mapUrl;
           this.$.mapLightbox.classList.add("active");
        }
      });
      this.$.closeLightbox.addEventListener("click", (e) => {
         e.stopPropagation();
         this.$.mapLightbox.classList.remove("active");
      });
      this.$.mapLightbox.addEventListener("click", (e) => {
         if (e.target === this.$.mapLightbox) this.$.mapLightbox.classList.remove("active");
      });
  
      // 3. EXPLICIT WORK MODE LOGIC (Calls select.select_option)
      this.$.modeDisplay.addEventListener("click", (e) => {
          e.stopPropagation();
          this.$.fanMenu.classList.remove('show');
          this.$.modeMenu.classList.toggle('show');
      });
  
      this.$.modeMenu.querySelectorAll('.dropdown-item').forEach(item => {
          item.addEventListener('click', (e) => {
              e.stopPropagation();
              const machineValue = item.getAttribute('data-value'); 
              const displayValue = item.textContent; 
              
              this._lock('workMode');
              this.$.modeDisplay.innerHTML = `${displayValue} <span style="font-size:10px;">▼</span>`;
              this.$.modeMenu.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
              item.classList.add('active');
              this.$.modeMenu.classList.remove('show'); 
  
              if (this._hass) {
                  this._hass.callService("select", "select_option", {
                      entity_id: this._workModeSelect,
                      option: machineValue
                  }).catch(err => console.error("HA Work Mode Error:", err));
              }
          });
      });
  
      // 4. EXPLICIT FAN SPEED LOGIC (Calls vacuum.set_fan_speed)
      this.$.fanDisplay.addEventListener("click", (e) => {
          e.stopPropagation();
          this.$.modeMenu.classList.remove('show');
          this.$.fanMenu.classList.toggle('show');
      });
  
      this.$.fanMenu.querySelectorAll('.dropdown-item').forEach(item => {
          item.addEventListener('click', (e) => {
              e.stopPropagation();
              const machineValue = item.getAttribute('data-value'); 
              const displayValue = item.textContent; 
              
              this._lock('fanSpeed');
              this.$.fanDisplay.innerHTML = `${displayValue} <span style="font-size:10px;">▼</span>`;
              this.$.fanMenu.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
              item.classList.add('active');
              this.$.fanMenu.classList.remove('show'); 
  
              if (this._hass) {
                  // Fan speed uses the MAIN VACUUM entity and the set_fan_speed service
                  this._hass.callService("vacuum", "set_fan_speed", {
                      entity_id: this._vacEntity,
                      fan_speed: machineValue
                  }).catch(err => console.error("HA Fan Speed Error:", err));
              }
          });
      });
  
      // Close dropdowns if clicking anywhere else
      this.$.mainPanel.addEventListener('click', () => {
          this.$.modeMenu.classList.remove('show');
          this.$.fanMenu.classList.remove('show');
      });
  
      // 5. WATER LEVEL SLIDER
      this.$.valWater.addEventListener("input", (e) => {
         this.$.waterLabel.textContent = e.target.value; 
      });
      this.$.valWater.addEventListener("change", (e) => {
        this._lock('waterLevel');
        if (this._hass) {
          this._hass.callService("number", "set_value", {
            entity_id: this._waterNumber,
            value: Number(e.target.value)
          }).catch(err => console.error("HA Water Level Error:", err));
        }
      });
  
      // 6. PRIMARY VACUUM CONTROLS
      this.$.btnPlay.addEventListener("click", () => {
        this.state.status = "cleaning";
        this.updateUI();
        this._lock('action');
        if (this._hass) this._hass.callService("vacuum", "start", { entity_id: this._vacEntity });
      });
      this.$.btnPause.addEventListener("click", () => {
        this.state.status = "paused";
        this.updateUI();
        this._lock('action');
        if (this._hass) this._hass.callService("vacuum", "pause", { entity_id: this._vacEntity });
      });
      this.$.btnDock.addEventListener("click", () => {
        this.state.status = "returning";
        this.updateUI();
        this._lock('action');
        if (this._hass) this._hass.callService("vacuum", "return_to_base", { entity_id: this._vacEntity });
      });
    }
  
    _getBarClass(percentage) {
      if (percentage > 25) return 'm-fill fill-good';
      if (percentage > 10) return 'm-fill fill-warn';
      return 'm-fill fill-bad';
    }
  
    updateUI() {
      const s = this.state;
      if (this._config && this._config.name) this.$.name.textContent = this._config.name;
      this.$.status.textContent = s.status;
      this.$.battery.textContent = s.battery;
      this.$.area.textContent = s.area;
      this.$.time.textContent = s.duration;
  
      if (s.mapUrl) this.$.mapImage.style.backgroundImage = `url('${s.mapUrl}')`;
  
      this.$.btnPlay.classList.toggle('active', s.status === 'cleaning');
      this.$.btnPause.classList.toggle('active', s.status === 'paused');
      this.$.btnDock.classList.toggle('active', s.status === 'docked' || s.status === 'returning');
  
      // Helper function to format snake_case to Title Case safely
      const formatString = (str) => {
          if (!str || str === "--") return str;
          let formatted = str.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          return formatted.replace('And', '&'); 
      };
  
      // Update Work Mode safely
      if (!this._isLocked('workMode') && s.workMode && s.workMode !== "--") {
         const formattedMode = formatString(s.workMode);
         
         this.$.modeDisplay.innerHTML = `${formattedMode} <span style="font-size:10px;">▼</span>`;
         
         this.$.modeMenu.querySelectorAll('.dropdown-item').forEach(i => {
             const dataValue = i.getAttribute('data-value');
             i.classList.toggle('active', dataValue.toLowerCase() === s.workMode.toLowerCase());
         });
      }
      
      // Update Fan Speed safely
      if (!this._isLocked('fanSpeed') && s.fanSpeed && s.fanSpeed !== "--") {
         const formattedFan = formatString(s.fanSpeed);
         
         this.$.fanDisplay.innerHTML = `${formattedFan} <span style="font-size:10px;">▼</span>`;
         
         this.$.fanMenu.querySelectorAll('.dropdown-item').forEach(i => {
             const dataValue = i.getAttribute('data-value');
             i.classList.toggle('active', dataValue.toLowerCase() === s.fanSpeed.toLowerCase());
         });
      }
      
      // Update Water Slider safely
      if (!this._isLocked('waterLevel')) {
         this.$.valWater.value = s.waterLevel;
         this.$.waterLabel.textContent = s.waterLevel;
      }
  
      // Progress Bars
      this.$.txtFilter.textContent = `${s.filterLife}%`;
      this.$.barFilter.style.width = `${s.filterLife}%`;
      this.$.barFilter.className = this._getBarClass(s.filterLife);
  
      this.$.txtMainBrush.textContent = `${s.mainBrushLife}%`;
      this.$.barMainBrush.style.width = `${s.mainBrushLife}%`;
      this.$.barMainBrush.className = this._getBarClass(s.mainBrushLife);
  
      this.$.txtSideBrush.textContent = `${s.sideBrushLife}%`;
      this.$.barSideBrush.style.width = `${s.sideBrushLife}%`;
      this.$.barSideBrush.className = this._getBarClass(s.sideBrushLife);
    }
  }
  
  if (!customElements.get("robo-vac-card")) customElements.define("robo-vac-card", SmartRoboCard);