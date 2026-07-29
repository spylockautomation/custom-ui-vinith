// components/cards.js
import { renderMasterCTCard } from './master-ct.js';

export function renderCard(card, hass, isEditMode) {
  // ==================================================
  // NEW: MASTER CT INTERCEPTOR (Handles it BEFORE checking entity)
  // ==================================================
  if (card.type === 'master_ct' || card.deviceTypeOverride === 'master_ct') {
    return renderMasterCTCard(card, isEditMode);
  }

  const entity = hass.states[card.entityId];

  // ==================================================
  // 1. HANDLE OFFLINE / DELETED ENTITIES (The Fix)
  // ==================================================
  if (!entity) {
    const interaction = isEditMode 
        ? `onclick="event.stopPropagation(); window.ncPlatform.openEditDialog('card', '${card.id}')"` 
        : `onclick="alert('Entity ${card.entityId} not found.')"`;

    const editClass = isEditMode ? 'card-edit-mode' : '';

    return `
      <div class="device-card error ${editClass}" ${interaction}
           style="justify-content:center; align-items: center; flex-direction: column; color:#ff4444; font-size:11px; font-weight:600; border: 1px dashed #444; background: #1a1a1a; cursor: pointer;">
           <div style="font-size: 18px; margin-bottom: 4px;">⚠️</div>
           <div>OFFLINE</div>
           <div style="font-size: 9px; color: #666; margin-top: 2px;">${card.name || 'Unknown'}</div>
      </div>`;
  }

  // ==================================================
  // 2. NORMAL ENTITY RENDERING
  // ==================================================

  const type = card.deviceTypeOverride || card.type || entity.entity_id.split('.')[0];
  const editClass = isEditMode ? 'card-edit-mode' : '';

  // **INTERACTION HANDLING**
  let interactionAttrs = '';

  if (isEditMode) {
      interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.openEditDialog('card', '${card.id}')"`;
  } 
  else if (type === 'light') {
      if (card.lightType === 'onoff') {
          interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.toggleEntity('${card.entityId}')" style="cursor: pointer;"`;
      } else {
          interactionAttrs = `
            onpointerdown="window.ncPlatform.handleCardDown(event, '${card.entityId}', 'light')" 
            onpointerup="window.ncPlatform.handleCardUp(event, '${card.entityId}', 'light')" 
            onpointerleave="window.ncPlatform.handleCardCancel(event)" 
            oncontextmenu="return false;"
            style="cursor: pointer; touch-action: pan-y; user-select: none;"
          `;
      }
  }
  else if (type === 'fan') {
      interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.openFanControl('${card.entityId}')" style="cursor: pointer;"`;
  }
  else if (type === 'cover') {
    interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.openCoverControl('${card.entityId}')" style="cursor: pointer;"`;
  } 
  else if (type === 'climate') {
    interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.openACControl('${card.entityId}')" style="cursor: pointer;"`;
  }
  else if (type === 'vacuum') {
    interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.openRoboControl('${card.entityId}', '${card.name}')" style="cursor: pointer;"`;
  }

  else if (type === 'input_button' || type === 'button') {
    interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.performAction('${card.entityId}', 'press')" style="cursor: pointer;"`;
  }

  else {
      interactionAttrs = `onclick="event.stopPropagation(); window.ncPlatform.toggleEntity('${card.entityId}')" style="cursor: pointer;"`;
  }

  // **STATE LOGIC** - Determine active state and icon
  let isActive = false;
  let stateLabel = entity.state;
  let iconHTML = '⚡'; 
  let showPercentage = false;
  let percentageValue = '';

  if (card.customIcon) {
    const iconPath = `/local/no_code_platform/icons/${card.customIcon}`;
    iconHTML = `<img src="${iconPath}" alt="icon" class="custom-card-icon">`;
  }

  if (type === 'light') {
    isActive = entity.state === 'on';
    stateLabel = isActive ? 'ON' : 'OFF';
    if (!card.customIcon) {
      iconHTML = `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2v1"/><path d="M12 7a5 5 0 1 0-4.9 6A6 6 0 0 1 12 18a6 6 0 0 1 4.9-5A5 5 0 1 0 12 7"/></svg>`;
    }
  } 
  else if (type === 'switch') {
    isActive = entity.state === 'on';
    stateLabel = isActive ? 'ON' : 'OFF';
    if (!card.customIcon) {
      iconHTML = `<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7v6a5 5 0 0 0 5 5h2a5 5 0 0 0 5-5V7"/><path d="M9 3v4"/><path d="M15 3v4"/></svg>`;
    }
  } 
  else if (type === 'cover') {
    const rawPos = entity.attributes.current_position !== undefined ? entity.attributes.current_position : 0;
    const closedPos = 100 - rawPos;
    isActive = rawPos > 0;
    stateLabel = closedPos > 0 ? 'CLOSED' : 'OPEN'; 
    showPercentage = true;
    percentageValue = closedPos + '%';
    if (!card.customIcon) {
      if (isActive) {
        iconHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff9800" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16"/><path d="M4 20h16"/><path d="M4 4v16"/><path d="M20 4v16"/><path d="M10 4v8c0 2.2-1.8 4-4 4"/><path d="M14 4v8c0 2.2 1.8 4 4 4"/></svg>`;
      } else {
        iconHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="8" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="16" y2="21"/></svg>`;
      }
    }
  } 
  else if (type === 'fan') {
    isActive = entity.state === 'on';
    stateLabel = isActive ? 'ON' : 'OFF';
    const spinClass = isActive ? 'spin-icon' : ''; 
    if (!card.customIcon) {
      iconHTML = `<svg class="${spinClass}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
        <path d="M12 2c0 3 2.5 5 5 5a5 5 0 1 0-5-5" />
        <path d="M12 22c0-3-2.5-5-5-5a5 5 0 1 0 5 5" />
        <path d="M2 12c3 0 5-2.5 5-5a5 5 0 1 0-5 5" />
        <path d="M22 12c-3 0-5 2.5-5 5a5 5 0 1 0 5-5" />
      </svg>`;
    }
  } 
  else if (type === 'climate') {
    isActive = entity.state !== 'off';
    stateLabel = isActive ? `${entity.attributes.temperature}°C` : 'OFF';
    if (!card.customIcon) {
      if (entity.state === 'heat') iconHTML = '🔥';
      else if (entity.state === 'dry') iconHTML = '💧';
      else iconHTML = '❄️';
    }
  } 
  else if (type === 'vacuum') {
    const status = entity.state.toLowerCase();
    isActive = ['cleaning', 'returning'].includes(status);
    stateLabel = status.charAt(0).toUpperCase() + status.slice(1);
    if (entity.attributes && entity.attributes.battery_level !== undefined) {
        showPercentage = true;
        percentageValue = entity.attributes.battery_level + '% ⚡';
    }
    if (!card.customIcon) {
        iconHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 10 10"/><circle cx="12" cy="12" r="2"/></svg>`;
    }
  }

  else if (type === 'button' || type === 'input_button') {
    isActive = true; // <--- CHANGE THIS TO TRUE!
    stateLabel = 'PUSH';
    if (!card.customIcon) {
      iconHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/></svg>`;
    }
  }
  
  else {
    isActive = entity.state === 'on';
  }
  
  if (isEditMode) stateLabel = 'EDIT';

  // --- NEW CODE: CUSTOM RED STYLING FOR BUTTONS ---
  let customCardStyle = '';
  if (type === 'button' || type === 'input_button') {
      // Creates a bold red card with white text
      customCardStyle = 'background-color: #d32f2f !important; border: 1px solid #ff5252 !important; color: #ffffff !important;';
  }
  // ------------------------------------------------

  return `
    <div class="device-card type-${type} ${entity.state} ${isActive ? 'active' : ''} ${editClass}" 
         ${interactionAttrs} style="${customCardStyle}"> 
      <div class="card-top-row">
        <div class="card-icon" style="display:flex; align-items:center; pointer-events: none;">${iconHTML}</div>
        <div class="card-state" style="pointer-events: none;">${stateLabel}</div>
      </div>
      <div class="card-bottom-row">
         <div class="card-name" style="pointer-events: none;">${card.name || entity.attributes.friendly_name}</div>
         ${showPercentage ? `<div class="card-percentage" style="pointer-events: none;">${percentageValue}</div>` : ''}
      </div>
    </div>
  `;
}
