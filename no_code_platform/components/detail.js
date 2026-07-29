//components/detail.js
import { renderCard } from './cards.js';

export function renderDetail(room, hass, isEditMode) {
  if (!room) return `<div style="padding:40px; opacity:0.5; color:#888; text-align:center;">Select a room to view details</div>`;
  
  const isAdmin = hass && hass.user && hass.user.is_admin;
  const bgImage = "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1600&auto=format&fit=crop";

  // --- MASTER SWITCH LOGIC ---
  let masterControls = '';
  if (room.masterEntity && hass.states[room.masterEntity]) {
    const state = hass.states[room.masterEntity].state;
    const isOn = state === 'on';
    
    masterControls = `
      <div class="master-controls">
        <div class="master-btn ${isOn ? 'active' : ''}" 
             onclick="window.ncPlatform.performAction('${room.masterEntity}', 'turn_on')">ON</div>
        <div class="master-btn ${!isOn ? 'active' : ''}" 
             onclick="window.ncPlatform.performAction('${room.masterEntity}', 'turn_off')">OFF</div>
      </div>
    `;
  }

  // --- SMART CATEGORIZATION LOGIC ---
  const getEffectiveType = (c) => {
      if (c.deviceTypeOverride) return c.deviceTypeOverride;
      if (c.type) return c.type;
      return c.entityId ? c.entityId.split('.')[0] : 'other';
  };

  const visibleCards = (room.cards || []).filter(c => 
    getEffectiveType(c) !== 'climate' && 
    getEffectiveType(c) !== 'climate_custom' && 
    (!c.entityId || !c.entityId.startsWith('climate.')) &&
    (!c.entityId || !c.entityId.startsWith('ac_custom.'))
);

const lightCards = visibleCards.filter(c => 
  getEffectiveType(c) === 'light' || 
  getEffectiveType(c) === 'master_ct' // <-- Add this condition
);
const switchCards = visibleCards.filter(c => ['switch', 'input_boolean', 'group', 'input_button', 'button'].includes(getEffectiveType(c)));
  const fanCards    = visibleCards.filter(c => getEffectiveType(c) === 'fan');
  const coverCards  = visibleCards.filter(c => getEffectiveType(c) === 'cover');
  const vacuumCards = visibleCards.filter(c => getEffectiveType(c) === 'vacuum');
  const otherCards  = visibleCards.filter(c => {
    const t = getEffectiveType(c);
    return !['light', 'switch', 'input_boolean', 'group', 'fan', 'cover', 'climate', 'vacuum', 'master_ct', 'input_button', 'button'].includes(t);
  });

  // ✅ HELPER: Wrap card with drag functionality in edit mode
  const wrapWithDrag = (card, cardHTML) => {
    if (!isEditMode) return cardHTML;
    
    return `
      <div class="drag-wrapper"
           draggable="true"
           ondragstart="window.ncPlatform.handleCardDragStart(event, '${card.id}', '${room.id}')"
           ondragover="window.ncPlatform.handleCardDragOver(event, '${card.id}')"
           ondragend="window.ncPlatform.handleCardDragEnd(event)"
           ondrop="window.ncPlatform.handleCardDrop(event, '${card.id}', '${room.id}')"
           style="cursor: move;">
        ${cardHTML}
      </div>
    `;
  };

  return `
    <style> .detail-view { background-image: url('${bgImage}'); } </style>
    
    <button class="mobile-back-btn" 
            onclick="window.ncPlatform.goBack()"
            style="position: absolute !important; top: 16px; left: 16px; z-index: 100;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 18l-6-6 6-6"/>
      </svg>
    </button>

    ${isAdmin ? `
      <div class="mobile-settings-btn ${isEditMode ? 'active' : ''}" 
           onclick="window.ncPlatform.toggleEditMode()"
           style="position: absolute !important; top: 16px; right: 16px; z-index: 100;">
        ⚙️
      </div>
    ` : ''}

    <div class="detail-content">
      
      <div class="room-header-container" style="background-image: url('${bgImage}');">
        <div class="header-content-inner">
           <div class="header-title">${room.name}</div>
           ${masterControls}
        </div>
      </div>

      ${lightCards.length > 0 ? `
        <div class="section-label">LIGHTS</div>
        <div class="cards-grid">
          ${lightCards.map(card => wrapWithDrag(card, renderCard(card, hass, isEditMode))).join('')}
        </div>
      ` : ''}

      ${switchCards.length > 0 ? `
        <div class="section-label">SWITCHES</div>
        <div class="cards-grid">
          ${switchCards.map(card => wrapWithDrag(card, renderCard(card, hass, isEditMode))).join('')}
        </div>
      ` : ''}

      ${fanCards.length > 0 ? `
        <div class="section-label">FANS</div> 
        <div class="cards-grid">
          ${fanCards.map(card => wrapWithDrag(card, renderCard(card, hass, isEditMode))).join('')}
        </div>
      ` : ''}

      ${coverCards.length > 0 ? `
        <div class="section-label">CURTAINS</div>
        <div class="cards-grid">
          ${coverCards.map(card => wrapWithDrag(card, renderCard(card, hass, isEditMode))).join('')}
        </div>
      ` : ''}

      ${vacuumCards.length > 0 ? `
        <div class="section-label">ROBOTS</div>
        <div class="cards-grid">
          ${vacuumCards.map(card => wrapWithDrag(card, renderCard(card, hass, isEditMode))).join('')}
        </div>
      ` : ''}

      ${otherCards.length > 0 ? `
        <div class="section-label">DEVICES</div>
        <div class="cards-grid">
          ${otherCards.map(card => wrapWithDrag(card, renderCard(card, hass, isEditMode))).join('')}
        </div>
      ` : ''}
      
      ${isEditMode ? `
        <div class="section-label">ADD NEW</div>
        <div class="cards-grid" style="grid-template-columns: repeat(2, 1fr);">
          
          <div class="device-card" style="border: 1px dashed #444; background:transparent; justify-content:center; align-items:center;" onclick="window.ncPlatform.openDialog('add-card')">
            <div style="font-size:28px; color:#666;">+</div>
            <div style="font-size:11px; color:#666; margin-top:8px; font-weight:600;">DEVICE</div>
          </div>
          
          <div class="device-card" style="border: 1px dashed #444; background:transparent; justify-content:center; align-items:center;" onclick="window.ncPlatform.openDialog('add-vacuum')">
            <div style="font-size:28px; color:#666;">+</div>
            <div style="font-size:11px; color:#666; margin-top:8px; font-weight:600;">VACUUM</div>
          </div>
          
        </div>
      ` : ''}
      
      ${!isEditMode && lightCards.length === 0 && switchCards.length === 0 && fanCards.length === 0 && coverCards.length === 0 && otherCards.length === 0 ? `
        <div style="text-align:center; padding:60px 20px; opacity:0.5; color:#888;">
          <div style="font-size:48px; margin-bottom:15px;">💡</div>
          <div style="font-size:16px;">No devices added yet</div>
          <div style="font-size:12px; margin-top:10px;">Click the gear icon ⚙️ to add devices</div>
        </div>
      ` : ''}
    </div>
  `;
}
