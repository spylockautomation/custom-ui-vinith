// components/master-ct.js

const masterCTStates = {};

export function renderMasterCTCard(card, isEditMode) {
    const currentState = masterCTStates[card.id] || 'warm';
    
    let bg = '';
    let emoji = '';
    let label = '';
    
    if (currentState === 'warm') {
        bg = 'linear-gradient(135deg, #ff9a44 0%, #fc6076 100%)';
        emoji = '🔥';
        label = 'Warm White';
    } else if (currentState === 'neutral') {
        bg = 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)';
        emoji = '⛅';
        label = 'Neutral White';
    } else {
        bg = 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)';
        emoji = '❄️';
        label = 'Cool White';
    }

    const interaction = isEditMode 
        ? `onclick="event.stopPropagation(); window.ncPlatform.openEditDialog('card', '${card.id}')"`
        : `onclick="event.stopPropagation(); window.ncPlatform.executeMasterCT('${card.id}')"`;

    const editClass = isEditMode ? 'card-edit-mode' : '';

    return `
        <div class="device-card ${editClass}" ${interaction}
             style="background: ${bg}; color: #000; border: none; cursor: pointer; transition: all 0.3s ease;">
            <div class="card-top-row">
                <div class="card-icon" style="font-size: 24px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2)); pointer-events: none;">${emoji}</div>
                <!-- Issue 4 Fix: Changed to CT -->
                <div class="card-state" style="color: rgba(0,0,0,0.7); font-weight: 800; pointer-events: none; text-shadow: none;">CT</div> 
            </div>
            <div class="card-bottom-row" style="margin-top: auto;">
                <!-- Issue 4 Fix: Removed bottom left name -->
                <div class="card-name" style="color: #000; font-weight: 700; pointer-events: none; text-shadow: none;"></div>
                <div class="card-percentage" style="color: rgba(0,0,0,0.8); pointer-events: none;">${label}</div>
            </div>
        </div>
    `;
}

// The core logic that cycles the lights and sends the commands
export function handleMasterCTCycle(cardId, ncPlatform) {
    const card = ncPlatform.findCardById(cardId);
    
    if (!card || !card.targetEntities) {
        alert("No target entities configured for this Master CT card.");
        return;
    }

    let current = masterCTStates[cardId] || 'warm';
    let next = 'warm';
    let kelvin = 2700;

    if (current === 'warm') { 
        next = 'neutral'; 
        kelvin = 4000; 
    } else if (current === 'neutral') { 
        next = 'cool'; 
        kelvin = 6500; 
    } else if (current === 'cool') { 
        next = 'warm'; 
        kelvin = 2700; 
    }

    masterCTStates[cardId] = next;

    // Issue 3 Fix: Apply Invert Color Temp Logic
    let finalKelvin = kelvin;
    if (card.invertColorTemp) {
        if (kelvin === 4000) {
            finalKelvin = 4000; // Neutral stays exact
        } else {
            finalKelvin = 2700 + 6500 - kelvin; // Flip warm/cool
        }
    }

    // Send the command to all linked entities
    const entities = card.targetEntities.split(',').map(e => e.trim());
    entities.forEach(entityId => {
        if (entityId && ncPlatform.hass) {
            
            // Issue 1 Fix: Only push the Kelvin change. 
            ncPlatform.hass.callService('light', 'turn_on', {
                entity_id: entityId,
                kelvin: finalKelvin
            });

            // Optimistic update: ONLY update the kelvin state, DO NOT force state to 'on'
            if (ncPlatform.hass.states[entityId]) {
                ncPlatform.hass.states[entityId].attributes.color_temp_kelvin = finalKelvin;
            }
        }
    });

    ncPlatform.forceRender();
}