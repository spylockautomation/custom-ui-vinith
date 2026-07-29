//components/ac-card.js
class SmartAcDemoCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
  
      this.state = {
        on: true,
        mode: "cool",
        targetTemp: 24,
        currentTemp: 26.5,
        minTemp: 16,
        maxTemp: 30,
        fanFeature: "Auto",
        fanDirection: "Fixed",
        isDragging: false,
        errorCode: 0,
        errorMessage: ""
      };
  
      // ✅ Per-property interaction locks — each property has its own 2-min guard
      this._locks = {
        on: 0,
        mode: 0,
        targetTemp: 0,
        fanFeature: 0,
        fanDirection: 0,
      };
  
      this._LOCK_DURATION = 2 * 60 * 1000; // 2 minutes in ms
    }
  
    // ✅ Call this whenever the user touches a specific control
    _lock(property) {
      this._locks[property] = Date.now();
    }
  
    // ✅ Check if a specific property is still locked
    _isLocked(property) {
      return this.state.isDragging || (Date.now() - (this._locks[property] || 0) < this._LOCK_DURATION);
    }
  
    setConfig(config) {
      if (!config.entity || config.entity.split('.')[0] !== 'climate') {
        throw new Error("Please define a valid climate entity.");
      }
      this._config = config;
      this._entity = config.entity;
      
      // If you still have a separate error sensor, you can keep it in config
      this._errorEntity = config.error_sensor; 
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
      if (!this.$ || !this._entity) return;
  
      const stateObj = hass.states[this._entity];
      if (!stateObj) return;
  
      const hvacMode = stateObj.state; // 'off', 'cool', 'dry', 'fan_only', 'heat', 'auto'
      const attrs = stateObj.attributes;
  
      // 1. Sync Power & Mode
      if (!this._isLocked('on') && !this._isLocked('mode')) {
        this.state.on = hvacMode !== "off";
        
        if (hvacMode !== "off") {
          // Map Home Assistant's 'fan_only' to your UI's 'fan'
          this.state.mode = hvacMode === "fan_only" ? "fan" : hvacMode;
        }
      }
  
      // 2. Sync Room Temp (usually 'current_temperature')
      if (attrs.current_temperature !== undefined) {
        this.state.currentTemp = parseFloat(attrs.current_temperature);
      }
  
      // 3. Sync Target Temp
      if (!this._isLocked('targetTemp') && attrs.temperature !== undefined) {
        this.state.targetTemp = parseFloat(attrs.temperature);
      }
  
      // 4. Sync Fan Speed
      if (!this._isLocked('fanFeature') && attrs.fan_mode !== undefined) {
        this.state.fanFeature = attrs.fan_mode;
      }
  
      // 5. Sync Fan Direction (Swing Mode)
      if (!this._isLocked('fanDirection') && attrs.swing_mode !== undefined) {
        this.state.fanDirection = attrs.swing_mode;
      }
  
      // 6. Sync Error Code (If you still use a separate sensor for this)
      if (this._errorEntity && hass.states[this._errorEntity]) {
        const errorVal = parseInt(hass.states[this._errorEntity].state);
        if (!isNaN(errorVal)) {
          this.state.errorCode = errorVal;
          this.state.errorMessage = errorVal > 0 ? this.getErrorMessage(errorVal) : "";
        }
      }
  
      this.updateUI();
    }
  
    render() {
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: block; height: 100%; width: 100%; }
          * { box-sizing: border-box; user-select: none; -webkit-tap-highlight-color: transparent; }
          .theme-cool { --primary: #00d1ed; }
          .theme-heat { --primary: #ff9500; }
          .theme-dry  { --primary: #bf5af2; }
          .theme-fan  { --primary: #0a84ff; }
          .theme-off  { --primary: #555555; }
          .phone { background: #000; display: flex; flex-direction: column; color: #fff; width: 100%; height: 100%; margin: 0; position: relative; touch-action: pan-y; cursor: default; }
          .content { flex: 1; padding: 20px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; background: #000000; position: relative; }
          .header { display: flex; align-items: center; justify-content: space-between; margin-top: 5px; margin-bottom: 10px; }
          .header-left { display: flex; align-items: center; gap: 10px; }
          .back-btn { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; cursor: pointer; background: transparent; color: #888888; transition: all 0.2s ease; z-index: 10; border: none; box-shadow: none; }
          .back-btn svg { width: 32px; height: 32px; }
          .title { font-size: 24px; font-weight: 500; color: #fff; }
          .power-toggle { display: inline-flex; background: #1d1d22; padding: 4px; border-radius: 20px; gap: 4px; font-size: 12px; }
          .power-chip { padding: 4px 12px; border-radius: 16px; cursor: pointer; color: #888; transition: 0.3s; }
          .power-chip.active { background: var(--primary); color: #000; font-weight: 700; }
          .room-temp-card { background: #141417; border-radius: 20px; padding: 16px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; margin-top: 20px; margin-bottom: 40px; }
          .room-temp-label { font-size: 15px; color: #ffffff; }
          .room-temp-value { font-size: 24px; font-weight: 600; }
          .mode-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; flex-shrink: 0; margin-top: 15px; margin-bottom: 20px; }
          .mode-btn { background: #141417; border-radius: 16px; padding: 12px 0; text-align: center; font-size: 13px; color: #ffffff; cursor: pointer; border: 1px solid transparent; transition: 0.2s; display: flex; flex-direction: column; align-items: center; gap: 6px; }
          .mode-btn span.icon { font-size: 20px; }
          .mode-btn.active { color: #fff; background: rgba(255,255,255,0.05); border-color: var(--primary); }
          .theme-cool .mode-btn.active[data-mode="cool"] { color: #00d1ed; }
          .theme-dry  .mode-btn.active[data-mode="dry"]  { color: #bf5af2; }
          .theme-fan  .mode-btn.active[data-mode="fan"]  { color: #0a84ff; }
          .dial-section { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; min-height: 280px; position: relative; }
          .disabled-dial { opacity: 0.4; pointer-events: none; filter: grayscale(100%); transition: all 0.3s ease; }
          .dial-wrapper { position: relative; width: 260px; height: 260px; cursor: grab; touch-action: none; z-index: 5; flex-shrink: 0; }
          .dial-svg { width: 100%; height: 100%; transform: rotate(135deg); overflow: visible; }
          circle { fill: none; stroke-linecap: round; transition: stroke 0.1s linear; }
          .track { stroke: #2c2c2e; stroke-width: 24; }
          .progress { stroke: var(--primary); stroke-width: 24; stroke-dasharray: 0, 1000; transition: stroke-dasharray 0.1s linear; filter: drop-shadow(0 0 8px var(--primary)); }
          .dial-center { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; pointer-events: none; }
          .dial-label { font-size: 12px; color: var(--primary); text-transform: uppercase; font-weight: 700; margin-bottom: 4px; }
          .dial-temp { font-size: 56px; font-weight: 500; line-height: 1; color: #fff; letter-spacing: -2px; }
          .temp-buttons { display: flex; gap: 40px; position: relative; z-index: 20; margin-top: -20px; padding-bottom: 10px; }
          .pill-btn { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #2e2e33; background: #141417; display: flex; align-items: center; justify-content: center; font-size: 28px; cursor: pointer; color: #fff; transition: 0.1s; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
          .fan-layout { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 25px; padding: 10px 5px; }
          .fan-setting-group { width: 100%; max-width: 320px; display: flex; flex-direction: column; gap: 10px; }
          .fan-features-title { font-size: 14px; color: #aaa; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
          .custom-select-wrapper { position: relative; width: 100%; }
          .custom-select-display { background: #141417; border: 2px solid #2e2e33; color: #fff; padding: 16px 20px; border-radius: 16px; font-size: 16px; font-weight: 500; cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
          .custom-select-display:hover { border-color: var(--primary); }
          .custom-select-options { position: absolute; top: calc(100% + 8px); left: 0; right: 0; background: #1d1d22; border-radius: 16px; overflow: hidden; z-index: 100; opacity: 0; visibility: hidden; transform: translateY(-10px); transition: all 0.2s ease; box-shadow: 0 10px 30px rgba(0,0,0,0.6); border: 1px solid #2e2e33; }
          .custom-select-options.open { opacity: 1; visibility: visible; transform: translateY(0); }
          .custom-select-option { padding: 16px 20px; color: #aaa; cursor: pointer; transition: all 0.2s ease; font-size: 15px; border-bottom: 1px solid rgba(255,255,255,0.05); }
          .custom-select-option:last-child { border-bottom: none; }
          .custom-select-option:hover { background: rgba(255,255,255,0.05); color: #fff; }
          .custom-select-option.active { color: var(--primary); font-weight: 600; background: rgba(255,255,255,0.02); }
          .arrow-icon { transition: transform 0.3s ease; }
          .open .arrow-icon { transform: rotate(180deg); }
          .frozen { opacity: 0.5; pointer-events: none; }
        </style>
  
        <div class="phone theme-cool" id="appFrame">
          <div class="content">
            <div id="view-ac" style="display:flex; flex-direction:column; height:100%;">
  
              <div id="errorBanner" style="display:none; background:#ff3b30; color:#fff; padding:12px; border-radius:12px; margin-bottom:10px; font-size:13px; font-weight:700; text-align:center;">
                ⚠️ <span id="errorText">Error</span>
              </div>
  
              <div class="header">
                <div class="header-left">
                  <div class="back-btn" id="backBtn">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M15 18l-6-6 6-6"/>
                    </svg>
                  </div>
                  <div class="title" id="acName">AC Control</div>
                </div>
                <div class="power-toggle" id="powerToggle">
                  <div class="power-chip active" data-state="on">On</div>
                  <div class="power-chip" data-state="off">Off</div>
                </div>
              </div>
  
              <div id="controlsWrapper" style="display:flex; flex-direction:column; flex:1;">
                <div class="room-temp-card">
                  <div class="room-temp-label">Room temperature</div>
                  <div class="room-temp-value" id="roomTemp">--°C</div>
                </div>
  
                <div class="mode-row" id="modeRow">
                  <div class="mode-btn active" data-mode="cool"><span class="icon">❄️</span>Cool</div>
                  <div class="mode-btn" data-mode="dry"><span class="icon">💧</span>Dry</div>
                  <div class="mode-btn" data-mode="fan"><span class="icon">🌀</span>Fan</div>
                </div>
  
                <div id="screenTemp" class="dial-section">
                  <div class="dial-wrapper" id="dialWrapper">
                    <svg class="dial-svg" viewBox="0 0 260 260">
                      <circle cx="130" cy="130" r="110" class="track" stroke-dasharray="518 1000"></circle>
                      <circle cx="130" cy="130" r="110" class="progress" id="progressArc"></circle>
                    </svg>
                    <div class="dial-center">
                      <div class="dial-label" id="dialModeLabel">Cooling</div>
                      <div class="dial-temp"><span id="dialTempValue">24</span><span>°C</span></div>
                    </div>
                  </div>
                  <div class="temp-buttons">
                    <div class="pill-btn" id="btnDec">−</div>
                    <div class="pill-btn" id="btnInc">+</div>
                  </div>
                </div>
  
                <div id="screenFan" class="fan-layout" style="display:none;">
                  <div class="fan-setting-group">
                    <div class="fan-features-title">Fan Speed</div>
                    <div class="custom-select-wrapper" id="speedWrapper">
                      <div class="custom-select-display" id="speedDisplay">
                        <span id="speedText">Auto</span>
                        <svg class="arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                      </div>
                      <div class="custom-select-options" id="speedOptions">
                        <div class="custom-select-option" data-val="auto">Auto</div>
                        <div class="custom-select-option" data-val="1">Quiet (LL)</div>
                        <div class="custom-select-option" data-val="2">Low (L)</div>
                        <div class="custom-select-option" data-val="3">Medium (M)</div>
                        <div class="custom-select-option" data-val="4">High (H)</div>
                        <div class="custom-select-option" data-val="5">Turbo (HH)</div>
                      </div>
                    </div>
                  </div>
  
                  <div class="fan-setting-group">
                    <div class="fan-features-title">Air Direction</div>
                    <div class="custom-select-wrapper" id="directionWrapper">
                      <div class="custom-select-display" id="directionDisplay">
                        <span id="directionText">Fixed</span>
                        <svg class="arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                      </div>
                      <div class="custom-select-options" id="directionOptions">
                        <div class="custom-select-option" data-val="P0">→ Horizontal (P0)</div>
                        <div class="custom-select-option" data-val="P1">↘ Slight Down (P1)</div>
                        <div class="custom-select-option" data-val="P2">↘ Medium Down (P2)</div>
                        <div class="custom-select-option" data-val="P3">↙ Downward (P3)</div>
                        <div class="custom-select-option" data-val="P4">↓ Vertical (P4)</div>
                        <div class="custom-select-option" data-val="Swing">↕️ Swing</div>
                      </div>
                    </div>
                  </div>
                </div>
  
              </div>
            </div>
          </div>
        </div>
      `;
    }
  
    cacheElements() {
      const root = this.shadowRoot;
      this.$ = {
        appFrame:        root.getElementById("appFrame"),
        viewAc:          root.getElementById("view-ac"),
        controlsWrapper: root.getElementById("controlsWrapper"),
        powerChips:      root.querySelectorAll(".power-chip"),
        progressArc:     root.getElementById("progressArc"),
        dialTempValue:   root.getElementById("dialTempValue"),
        dialModeLabel:   root.getElementById("dialModeLabel"),
        roomTemp:        root.getElementById("roomTemp"),
        acName:          root.getElementById("acName"),
        btnDec:          root.getElementById("btnDec"),
        btnInc:          root.getElementById("btnInc"),
        backBtn:         root.getElementById("backBtn"),
        modeRow:         root.getElementById("modeRow"),
        screenTemp:      root.getElementById("screenTemp"),
        screenFan:       root.getElementById("screenFan"),
        dialWrapper:     root.getElementById("dialWrapper"),
        speedDisplay:    root.getElementById("speedDisplay"),
        speedText:       root.getElementById("speedText"),
        speedOptions:    root.getElementById("speedOptions"),
        directionDisplay: root.getElementById("directionDisplay"),
        directionText:    root.getElementById("directionText"),
        directionOptions: root.getElementById("directionOptions"),
        errorBanner:     root.getElementById("errorBanner"),
        errorText:       root.getElementById("errorText")
      };
    }
  
    getErrorMessage(code) {
      const errors = { 1: "U4 - System Malfunction", 2: "E7 - Fan Motor Error", 3: "P4 - Sensor Error", 4: "L5 - Compressor Overload" };
      return errors[code] || `Error Code: ${code}`;
    }
  
    setupEvents() {
      const stopProp = (e) => e.stopPropagation();
      
      this.$.appFrame.addEventListener("click", (e) => {
        this.$.speedOptions.classList.remove("open");
        this.$.speedDisplay.classList.remove("open");
        this.$.directionOptions.classList.remove("open");
        this.$.directionDisplay.classList.remove("open");
      });
  
      this.$.backBtn.addEventListener("click", (e) => {
        stopProp(e);
        e.preventDefault();
        if (window.ncPlatform && typeof window.ncPlatform.closeACControl === "function") {
          window.ncPlatform.closeACControl();
        }
      });
  
      // ✅ POWER — Update inside setupEvents()
      this.$.powerChips.forEach((chip) => {
        chip.addEventListener("click", (e) => {
          stopProp(e);
          const turningOn = chip.dataset.state === "on";
  
          this.state.on = turningOn;
          this.updateUI();
          this._lock('on');
  
          if (this._entity && this._hass) {
            // If turning on, restore previous mode (or default to cool). If off, send 'off'.
            let targetMode = turningOn ? this.state.mode : "off";
            if (targetMode === "fan") targetMode = "fan_only"; // Map UI back to HA format
            
            this._hass.callService("climate", "set_hvac_mode", { 
              entity_id: this._entity, 
              hvac_mode: targetMode 
            });
          }
        });
      });
  
      // ✅ TEMP BUTTONS — optimistic update immediately, lock 'targetTemp'
      this.$.btnDec.addEventListener("click", (e) => { stopProp(e); this.handleTempChange(-1); });
      this.$.btnInc.addEventListener("click", (e) => { stopProp(e); this.handleTempChange(1); });
  
      // ✅ MODE — Update inside setupEvents()
      this.$.modeRow.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          stopProp(e);
          if (!this.state.on) return;
  
          const mode = btn.dataset.mode;
          this.state.mode = mode;
          this.updateUI();
          this._lock('mode');
  
          if (this._entity && this._hass) {
            let haMode = mode === "fan" ? "fan_only" : mode;
            this._hass.callService("climate", "set_hvac_mode", { 
              entity_id: this._entity, 
              hvac_mode: haMode 
            });
          }
        });
      });
  
      // ✅ FAN SPEED — optimistic update immediately, lock 'fanFeature'
      this.$.speedDisplay.addEventListener("click", (e) => {
        stopProp(e);
        this.$.directionOptions.classList.remove("open");
        this.$.directionDisplay.classList.remove("open");
        this.$.speedOptions.classList.toggle("open");
        this.$.speedDisplay.classList.toggle("open");
      });
  
      this.$.speedOptions.querySelectorAll(".custom-select-option").forEach((opt) => {
        opt.addEventListener("click", (e) => {
          stopProp(e);
          this.$.speedOptions.classList.remove("open");
          this.$.speedDisplay.classList.remove("open");
  
          const feat = opt.dataset.val;
  
          // 1. Update UI immediately
          this.state.fanFeature = feat;
          this.updateUI();
  
          // 2. Lock this property
          this._lock('fanFeature');
  
          // 3. Send command to HA
          if (this._entity && this._hass) {
            this._hass.callService("climate", "set_fan_mode", { 
              entity_id: this._entity, 
              fan_mode: feat 
            });
          }
        });
      });
  
      // ✅ FAN DIRECTION — optimistic update immediately, lock 'fanDirection'
      this.$.directionDisplay.addEventListener("click", (e) => {
        stopProp(e);
        this.$.speedOptions.classList.remove("open");
        this.$.speedDisplay.classList.remove("open");
        this.$.directionOptions.classList.toggle("open");
        this.$.directionDisplay.classList.toggle("open");
      });
  
      this.$.directionOptions.querySelectorAll(".custom-select-option").forEach((opt) => {
        opt.addEventListener("click", (e) => {
          stopProp(e);
          this.$.directionOptions.classList.remove("open");
          this.$.directionDisplay.classList.remove("open");
  
          const dir = opt.dataset.val;
  
          // 1. Update UI immediately
          this.state.fanDirection = dir;
          this.updateUI();
  
          // 2. Lock this property
          this._lock('fanDirection');
  
          // 3. Send command to HA
          if (this._entity && this._hass) {
            this._hass.callService("climate", "set_swing_mode", { 
              entity_id: this._entity, 
              swing_mode: dir 
            });
          }
        });
      });
  
      // ✅ DIAL — locks 'targetTemp' during drag and on release
      const handleDialDrag = (e) => {
        e.preventDefault(); e.stopPropagation();
        const rect = this.$.dialWrapper.getBoundingClientRect();
        const x = (e.touches ? e.touches[0].clientX : e.clientX) - (rect.left + rect.width / 2);
        const y = (e.touches ? e.touches[0].clientY : e.clientY) - (rect.top + rect.height / 2);
        let angle = Math.atan2(y, x) * (180 / Math.PI);
        if (angle < 0) angle += 360;
        let relAngle = angle - 135;
        if (relAngle < 0) relAngle += 360;
        if (relAngle > 270) relAngle = relAngle > 315 ? 0 : 270;
        const pct = relAngle / 270;
        const newTemp = Math.round(this.state.minTemp + (this.state.maxTemp - this.state.minTemp) * pct);
        if (newTemp !== this.state.targetTemp) {
          this.state.targetTemp = newTemp;
          this.updateUI();
        }
      };
  
      const startDialDrag = (e) => {
        if (!this.state.on || this.state.mode === "dry") return;
        this.state.isDragging = true;
        handleDialDrag(e);
  
        const stopDrag = () => {
          this.state.isDragging = false;
          this.handleTempChange(0); // Sends to HA + locks targetTemp
          window.removeEventListener("mousemove", handleDialDrag);
          window.removeEventListener("touchmove", handleDialDrag);
          window.removeEventListener("mouseup", stopDrag);
          window.removeEventListener("touchend", stopDrag);
        };
  
        window.addEventListener("mousemove", handleDialDrag);
        window.addEventListener("touchmove", handleDialDrag);
        window.addEventListener("mouseup", stopDrag);
        window.addEventListener("touchend", stopDrag);
      };
  
      this.$.dialWrapper.addEventListener("mousedown", startDialDrag);
      this.$.dialWrapper.addEventListener("touchstart", startDialDrag, { passive: false });
    }
  
    handleTempChange(delta) {
      if (!this.state.on || this.state.mode === "dry") return;
  
      this.state.targetTemp = Math.max(this.state.minTemp, Math.min(this.state.maxTemp, this.state.targetTemp + delta));
      this.updateUI();
  
      this._lock('targetTemp');
  
      if (this._hass && this._entity) {
        this._hass.callService("climate", "set_temperature", {
          entity_id: this._entity, 
          temperature: this.state.targetTemp
        });
      }
    }
    updateUI() {
      const s = this.state;
      this.$.appFrame.className = "phone";
      this.$.appFrame.classList.add(s.on ? `theme-${s.mode}` : "theme-off");
      
      if (s.on) this.$.controlsWrapper.classList.remove("frozen");
      else this.$.controlsWrapper.classList.add("frozen");
  
      if (this._config && this._config.name) this.$.acName.textContent = this._config.name;
      this.$.roomTemp.textContent = `${s.currentTemp !== undefined ? s.currentTemp : "--"}°C`;
      this.$.dialTempValue.textContent = s.targetTemp;
      this.$.dialModeLabel.textContent = s.on ? s.mode.toUpperCase() : "OFF";
  
      this.$.powerChips.forEach((chip) => { chip.classList.toggle("active", (chip.dataset.state === "on") === s.on); });
  
      const pct = (s.targetTemp - s.minTemp) / (s.maxTemp - s.minTemp);
      this.$.progressArc.style.strokeDasharray = `${518 * pct} 1000`;
  
      this.$.modeRow.querySelectorAll(".mode-btn").forEach((btn) => { btn.classList.toggle("active", btn.dataset.mode === s.mode); });
  
      const currentMode = s.mode.toLowerCase();
      if (currentMode === "fan") {
        this.$.screenTemp.style.display = "none";
        this.$.screenFan.style.display = "flex";
      } else {
        this.$.screenTemp.style.display = "flex";
        this.$.screenFan.style.display = "none";
      }
  
      if (currentMode === "dry") this.$.screenTemp.classList.add("disabled-dial");
      else this.$.screenTemp.classList.remove("disabled-dial");
  
      if (this.$.speedOptions && this.$.speedText) {
        const activeOpt = Array.from(this.$.speedOptions.children).find(opt => opt.dataset.val === s.fanFeature);
        if (activeOpt) {
          this.$.speedText.textContent = activeOpt.textContent;
          this.$.speedOptions.querySelectorAll('.custom-select-option').forEach(opt => opt.classList.remove('active'));
          activeOpt.classList.add('active');
        }
      }
      
      if (this.$.directionOptions && this.$.directionText) {
        const activeOpt = Array.from(this.$.directionOptions.children).find(opt => opt.dataset.val === s.fanDirection);
        if (activeOpt) {
          this.$.directionText.textContent = activeOpt.textContent;
          this.$.directionOptions.querySelectorAll('.custom-select-option').forEach(opt => opt.classList.remove('active'));
          activeOpt.classList.add('active');
        }
      }
  
      if (s.errorCode > 0) {
        this.$.errorBanner.style.display = "block";
        this.$.errorText.textContent = s.errorMessage;
      } else {
        this.$.errorBanner.style.display = "none";
      }
    }
  }
  
  if (!customElements.get("ac-demo-card")) customElements.define("ac-demo-card", SmartAcDemoCard);
