//Style.js
export const styles = `
@import url('https://fonts.googleapis.com/css2?family=Mulish:wght@400;500;600;700;800;900&display=swap');
  /* ============================================
     MOBILE-FIRST BASE STYLES (320px+)
     ============================================ */
  
  /* --- RESET & BASE --- */
  :host { 
    display: block; 
    width: 100%;
    height: 100vh;
    height: 100dvh; /* Dynamic viewport height for mobile browsers */
    background-color: #000000; 
    font-size: 16px;
    font-family: 'Mulish', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
    color: white; 
    overflow: hidden;
    position: relative;
    --card-radius: 12px;
  }
  
  * {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent; /* Remove tap highlight on mobile */
  }

button,
input,
select,
textarea {
  font-family: inherit;
}
  
  /* --- APP CONTAINER --- */
  .app-container { 
    display: flex;
    flex-direction: column; /* Mobile: Stack vertically */
    height: 100%;
    width: 100%;
    overflow: hidden;
  }
  
  /* ============================================
     1. MAIN CONTENT AREA (Mobile)
     ============================================ */
  
  .main-layout {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    position: relative;
    padding-bottom: 60px; /* Space for floating dock */
    border-radius: 0 0 30px 30px;

  }
  
  .content-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    position: relative;
  }
  
  /* ============================================
     2. APP HEADER (Mobile-First)
     ============================================ */
  
  .app-header {
    flex-shrink: 0;
    padding-top: 10px;
    padding-bottom: 8px;
    padding-left: 8px;
    padding-right: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #000000;
  }
  
  .greeting {
    font-size: 20px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.4px;
  }
  
  .header-actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }
  
  .icon-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #1a1a1a;
    border: 1px solid #2a2a2a;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 18px;
    transition: all 0.2s ease;
  }
  
  .icon-btn:active {
    transform: scale(0.92);
    background: #252525;
  }
  
  .icon-btn.settings-btn.active {
    background: #32ADE6;
    border-color: #32ADE6;
    color: white;
    box-shadow: 0 0 15px rgba(255,152,0,0.4);
  }
  
  .profile-pic {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px solid #2a2a2a;
  }
  
  .profile-pic img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
    /* ============================================
     3. FLOOR TABS (Mobile - EXACTLY 3 VISIBLE)
     ============================================ */
  .floor-tabs {
    flex-shrink: 0;
    display: flex;
    gap: 8px;
    padding-top: 5px;
    padding-bottom: 9px;
    padding-left: 0;
    padding-right: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    -ms-overflow-style: none;
    background: #000000;
  }
  
  .floor-tabs::-webkit-scrollbar {
    display: none;
  }
  
  .floor-pill {
    flex: 0 0 calc((100% - 20px) / 3); /* EXACTLY 3 pills fit */
    min-width: 0; /* Allow shrinking */
    padding: 9px 20px;
    border-radius: 20px;
    background: #1a1a1a;
    border: 1px solid #2a2a2a;
    font-size: 14px;
    font-weight: 700;
    color: #fffdfdff;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
    scroll-snap-align: start;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .floor-pill:active {
    transform: scale(0.95);
    font-weight: 700;
  }
  
  .floor-pill.active {
    background: #ffffff;
    color: #000000;
    border-color: #ffffff;
    font-weight: 700;
  }
  
  .floor-pill.add-btn {
    background: transparent;
    border: 1px dashed #444;
    color: #fffdfdff;
  }

  
/* ============================================
     4. LEFT PANEL (Mobile - Full Width)
     ============================================ */
  
    .left-panel-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-y: auto;       /* <--- THIS IS THE PROBLEM */
    display: block;         /* Note: You have display: flex and display: block. Block overrides flex here */
    background: #000000;
    padding-bottom: 90px;
    padding: 10px 8px;
  }
  
  /* ============================================
     5. ROOM CARDS (EXACTLY 4 VISIBLE ON SCREEN)
     ============================================ */
  
  .sidebar {
    padding-top: 1px;
    padding-bottom: 12px;
    padding-left: 0px;
    padding-right: 0px;
    overflow-y: visible;    /* <--- THIS IS THE PROBLEM */
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    gap: 6px;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  
  .sidebar::-webkit-scrollbar {
    display: none;
  }
  
  .room-card {
    position: relative;
    flex-shrink: 0;
    
    /* CALCULATION: (100vh - header - floor tabs - bottom dock - gaps) / 4 cards */
    /* Approximate: (100vh - 72px - 60px - 90px - 30px) / 4 */
    height: calc((100vh - 240px) / 4);
    min-height: 115px; /* Minimum for small screens */
    max-height: 140px; /* Maximum for large screens */
    
    padding: 16px;
    border-radius: var(--card-radius);
    background: linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: transform 0.2s ease;
    overflow: hidden;
  }
  
  .room-card:active {
    transform: scale(0.97);
  }
  
  .room-icon-corner {
    width: 50px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 35px;
    margin-bottom: auto;
    flex-shrink: 0;
  }
  
  .room-bottom-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    width: 100%;
    margin-top: auto;
  }
  
  .room-name {
    font-size: 16px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.95);
    letter-spacing: -0.3px;
    line-height: 1.2;
  }
  
  .toggle-group {
    display: flex;
    background: rgba(0,0,0,0.4);
    border-radius: 18px;
    padding: 3px;
    gap: 2px;
    flex-shrink: 0;
  }
  
  .toggle-btn {
    font-size: 10px;
    padding: 6px 10px;
    border-radius: 100px;
    font-weight: 600;
    color: #888;
    cursor: pointer;
    transition: all 0.2s;
    background: transparent;
    border: none;
    letter-spacing: 0.5px;
  }
  
  .toggle-btn.active {
    background: rgba(255,255,255,0.25);
    color: white;
  }
  
  .add-card-style {
    border: 2px dashed #444;
    background: transparent !important;
    justify-content: center;
    align-items: center;
  }
  
  /* ============================================
     ROOM CARD GRADIENT BACKGROUNDS (10 Colors)
     ============================================ */
  .bg-0 { background: linear-gradient(135deg, #3A323A 0%, #2F282F 100%); } /* Dark Purple/Gray */
  .bg-1 { background: linear-gradient(135deg, #5A2525 0%, #491C1C 100%); } /* Dark Red/Brown */
  .bg-2 { background: linear-gradient(135deg, #305A5D 0%, #26484B 100%); } /* Dark Teal */
  .bg-3 { background: linear-gradient(135deg, #284770 0%, #1F3758 100%); } /* Dark Blue */
  .bg-4 { background: linear-gradient(135deg, #441F44 0%, #351835 100%); } /* Dark Magenta */
  .bg-5 { background: linear-gradient(135deg, #503A7F 0%, #402E66 100%); } /* Dark Violet */
  .bg-6 { background: linear-gradient(135deg, #384F39 0%, #2C3E2D 100%); } /* Dark Olive */
  .bg-7 { background: linear-gradient(135deg, #5C432E 0%, #4A3525 100%); } /* Dark Rust */
  .bg-8 { background: linear-gradient(135deg, #343D4D 0%, #29303D 100%); } /* Dark Slate */
  .bg-9 { background: linear-gradient(135deg, #2F2E57 0%, #252445 100%); } /* Dark Navy/Purple */
  
  /* ============================================
     6. DETAIL VIEW (Mobile - Slide Over)
     ============================================ */
  
  .detail-view {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 10px; /* Above floating dock */
    z-index: 100;
    background: #000000;
    background-color: #111111;
    background-image: none !important;
    transform: translateX(100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  
  .main-layout.mobile-view-active .detail-view {
    transform: translateX(0);
  }
  
  .mobile-back-btn {
    display: flex;
    position: fixed;
    top: 16px;
    left: 16px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    
    /* ✅ 1. TRANSPARENT BACKGROUND (Glassy) */
    background: rgba(0, 0, 0, 0.25); 
    backdrop-filter: blur(4px);      /* Keeps text readable */
    
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 20px;
    font-weight: bold;
    cursor: pointer;
    z-index: 1000;
    
    /* ✅ 2. LIGHT GREY BORDER */
    border: 1px solid rgba(200, 200, 200, 0.5); 
  }

  /* Optional: Active State */
  .mobile-back-btn:active {
    background: rgba(255, 255, 255, 0.1);
    transform: scale(0.92);
  }
  
  .mobile-back-btn:active {
    transform: scale(0.92);
  }
  
  .detail-content {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 6px;
    padding-bottom: 40px;
    scrollbar-width: none;
  }
  
  .detail-content::-webkit-scrollbar {
    display: none;
  }
  
  /* ============================================
     7. ROOM HEADER (Detail View)
     ============================================ */
  
  .room-header-container {
    position: relative;
    height: 180px;
    width: 100%;
    border-radius: 20px;
    margin-bottom: 24px;
    display: flex;
    align-items: flex-start;
    background-size: cover;
    background-position: center;
    overflow: hidden;
    padding: 200px;
  }
  
  .room-header-container::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0,0,0,0.9), transparent);
    border-radius: 20px;
    z-index: 1;
  }
  
  .header-content-inner {
    position: relative;
    z-index: 2;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  
  .header-title {
    font-size: 18px;
    font-weight: 500;
    color: white;
    letter-spacing: -0.5px;
  }
  
  .master-controls {
    display: flex;
    gap: 8px;
  }
  
  .master-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #1a1a1a;
    border: 1px solid #333;
    color: #888;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 10px;
    cursor: pointer;
    transition: 0.2s;
  }
  
  .master-btn:active {
    transform: scale(0.92);
  }
  
  .master-btn.active {
    background: #32ADE6;
    color: white;
    border-color: #32ADE6;
    box-shadow: 0 0 15px rgba(255,152,0,0.3);
  }
  
  /* ============================================
     8. DEVICE CARDS GRID (Mobile - SQUARE CARDS)
     ============================================ */
  
  .section-label {
    font-size: 11px;
    font-weight: 700;
    color: #fff7f7ff;
    letter-spacing: 1.5px;
    margin-bottom: 10px;
    margin-top: 16px;
    text-transform: uppercase;
    padding-left: 4px;
  }
  
  /* First section label has less top margin */
  .section-label:first-of-type {
    margin-top: 0;
  }
  
  .cards-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr); /* 3 cards per row */
    gap: 8px;
    margin-bottom: 16px; /* Space between sections */
    padding-left: 0px;
    padding-right: 0px;
  }
  
  .device-card {
    position: relative;
    background: #3d3d3dc7;
    border: none;
    border-radius: 16px;
    padding: 12px;
    
    /* SQUARE CARDS: Width = Height */
    aspect-ratio: 1/ 1; /* Modern CSS - forces square */
    width: 100%; /* Takes full grid cell width */
    
    /* Fallback for older browsers */
    min-height: 0;
    
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: all 0.2s ease;
    overflow: hidden;
  }
  
  /* Alternative fallback using padding-bottom trick */
  @supports not (aspect-ratio: 1 / 1) {
    .device-card {
      height: 0;
      padding-bottom: 100%; /* Creates square using padding */
      position: relative;
    }
    
    .device-card > * {
      position: absolute;
      top: 12px;
      left: 12px;
      right: 12px;
      bottom: 12px;
    }
  }
  
  .device-card:active {
    transform: scale(0.95);
    background: #222;
  }
  
  .device-card.active {
    background: #ffffff;
    border-color: none;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  }
  
  .card-top-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-shrink: 0;
  }
  
  .card-icon {
    font-size: 26px;
    color: #32ADE6;
    line-height: 1;
    flex-shrink: 0;
  }
  
  .device-card.active .card-icon {
    color: #000000 !important;
  }
  
  .card-icon svg {
    width: 30px;
    height: 30px;
  }

  /* ✅ Custom SVG Icon Styling */
  .custom-card-icon {
    width: 32px;
    height: 32px;
    object-fit: contain;
    filter: brightness(0) invert(1);
    transition: filter 0.2s ease;
  }

  /* Change icon color when card is active */
  .device-card.active .custom-card-icon {
    filter: brightness(0) invert(0);
  }
  
  .card-state {
    font-size: 14px;
    font-weight: 800;
    color: #666;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    flex-shrink: 0;
  }
  
  .device-card.active .card-state {
    color: #000000;
  }
  
  .card-bottom-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 4px;
    margin-top: auto;
  }
  
  .card-name {
    font-size: 13px;
    font-weight: 700;
    color: #e0e0e0;
    line-height: 1.2;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2; /* Max 2 lines */
    -webkit-box-orient: vertical;
    word-break: break-word;
  }
  
  .device-card.active .card-name {
    color: #000000;
  }
  
  .card-percentage {
    font-size: 12px;
    font-weight: 800;
    color:rgba(255, 255, 255, 1);
    flex-shrink: 0;
  }

  .device-card.active .card-percentage {
    color: #000000 !important;
  }
  
  /* ============================================
     RESPONSIVE ADJUSTMENTS FOR DEVICE CARDS
     ============================================ */
  
  /* Small phones (320px - 375px) */
  @media (max-width: 375px) {
    .cards-grid {
      gap: 8px;
    }
    
    .device-card {
      padding: 10px;
      border-radius: 14px;
    }
    
    .card-icon {
      font-size: 24px;
    }
    
    .card-icon svg {
      width: 38px;
      height: 38px;
    }
    
    .card-state {
      font-size: 14px;
    }
    
    .card-name {
      font-size: 15px;
    }
    
    .card-percentage {
      font-size: 11px;
    }
  }
  
  /* Medium phones (376px - 414px) - iPhone 14, Galaxy S21 */
  @media (min-width: 376px) and (max-width: 414px) {
    .device-card {
      padding: 12px;
    }
    
    .card-icon {
      font-size: 26px;
    }
    
    .card-name {
      font-size: 15px;
    }
  }
  
  /* Large phones (415px - 767px) - iPhone 14 Pro Max, Galaxy S21+ */
  @media (min-width: 415px) and (max-width: 767px) {
    .cards-grid {
      gap: 8px;
    }
    
    .device-card {
      padding: 14px;
    }
    
    .card-icon {
      font-size: 28px;
    }
    
    .card-icon svg {
      width: 40px;
      height: 40px;
    }
    
    .card-name {
      font-size: 15px;
    }
    
    .card-percentage {
      font-size: 13px;
    }
  }
  
  /* ============================================
     DETAIL CONTENT SCROLL OPTIMIZATION
     ============================================ */
  
  .detail-content {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 6px;
    padding-bottom: 100px; /* Extra space at bottom */
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch; /* Smooth iOS scrolling */
  }
  
  .detail-content::-webkit-scrollbar {
    display: none;
  }
  
  /* Ensure room header doesn't take too much space */
  .room-header-container {
    position: relative;
    height: 125px; /* Reduced for mobile */
    width: 100%;
    border-radius: 20px;
    margin-bottom: 10px;
    display: flex;
    align-items: flex-end;
    background-size: cover;
    background-position: center;
    overflow: hidden;
    padding-top: 1px;
    padding: 10px;
    flex-shrink: 0;
  }
  
/* ============================================
   9. FLOATING NAVIGATION DOCK (Mobile)
   ============================================ */

.nav-bar {
  padding-left: 10px;
  position: fixed;
  bottom: 10px;
  left: 10px;
  right: 10px;
  width: auto;
  max-width: none;
  height: 60px;
  
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  align-items: center;
  padding: 0 10px;
  
  /* Glassmorphism Container */
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(200, 200, 200, 0.3);
  
  /* ✅ FIX: Radius is exactly 16px */
  border-radius: 30px; 
  
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5); 
  z-index: 999;
}

/* --- BASE ITEM (INACTIVE STATE) --- */
.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  
  /* ✅ FIX: Smooth Transition for Color & Transform */
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  /* Default State (White, Dimmed) */
  color: #FFFFFF; 
  opacity: 1;
  transform: scale(1);
}

/* --- ACTIVE STATE (CLEAN BLUE) --- */
.nav-item.active {
  opacity: 1;
  
  /* ✅ FIX: No Background, No Border, No Neon Glow */
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  filter: none !important;
  
  /* Just the Blue Color */
  color: #32ADE6 !important; 
  
  /* Slight Scale for emphasis (Smooth due to transition above) */
  transform: scale(1.15);
}

/* Icon Sizing */
.nav-icon {
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease; /* Ensure size changes are smooth too */
}

/* SVG Mask Logic */
.nav-svg-icon {
  width: 100%;
  height: 100%;
  background-color: currentColor; /* Inherits White or Blue */
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: center;
  mask-position: center;
}

/* Clean up old elements */
.nav-item.active::before {
  display: none;
}

.nav-label {
  display: none;
}
  
  /* ============================================
     10. DIALOGS & POPUPS (Mobile-Optimized)
     ============================================ */
  
  .dialog-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.92);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    padding: 20px;
  }
  
.dialog {
  background: #1a1a1a;
  padding: 24px;
  border-radius: 20px;
  width: 100%;
  max-width: 400px;
  max-height: 85vh;  /* ✅ Limit height to 85% of screen */
  border: 1px solid #2a2a2a;
  box-shadow: 0 20px 40px rgba(0,0,0,0.8);
  
  /* ✅ Make it scrollable */
  overflow-y: auto;
  overflow-x: hidden;
  
  /* ✅ Smooth scrolling */
  -webkit-overflow-scrolling: touch;
  
  /* ✅ Hide scrollbar but keep functionality */
  scrollbar-width: thin;
  scrollbar-color: #444 #1a1a1a;
}

/* Optional: Style the scrollbar */
.dialog::-webkit-scrollbar {
  width: 6px;
}

.dialog::-webkit-scrollbar-track {
  background: #1a1a1a;
}

.dialog::-webkit-scrollbar-thumb {
  background: #444;
  border-radius: 3px;
}

.dialog::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Mobile-specific dialog adjustments */
@media (max-height: 667px) {
  .dialog {
    max-height: 80vh;  /* Less height on small phones */
    padding: 16px;     /* Less padding to save space */
  }
  
  .dialog h2 {
    font-size: 18px;   /* Smaller title */
    margin-bottom: 12px;
  }
  
  .dialog-section-title {
    margin-top: 12px;
    margin-bottom: 8px;
  }
  
  .icon-grid {
    max-height: 150px; /* Shorter icon grid */
  }
}
  
  .dialog h2 {
    margin: 0 0 20px 0;
    color: white;
    font-size: 20px;
    font-weight: 700;
  }
  
  .dialog input, .dialog select {
    width: 100%;
    padding: 14px;
    margin-bottom: 16px;
    background: #0a0a0a;
    border: 1px solid #2a2a2a;
    color: white;
    border-radius: 12px;
    font-size: 15px;
    outline: none;
  }
  
  .dialog input:focus {
    border-color: #32ADE6;
  }
  
  .dialog-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
  }
  
  .btn-save {
    background: #32ADE6;
    color: white;
    padding: 12px 24px;
    border-radius: 10px;
    border: none;
    font-weight: 600;
    cursor: pointer;
    transition: 0.2s;
  }
  
  .btn-save:active {
    transform: scale(0.95);
  }
  
  .btn-cancel {
    background: transparent;
    color: #888;
    border: none;
    cursor: pointer;
    font-weight: 600;
    padding: 12px 24px;
  }
  
  .btn-delete {
    color: #ff4444;
    border: none;
    background: transparent;
    cursor: pointer;
    margin-right: auto;
    font-weight: 600;
    padding: 12px 24px;
  }
  
  /* Icon Grid */
  .icon-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    max-height: 200px;
    overflow-y: auto;
    padding: 5px;
    margin-bottom: 16px;
  }
  
  .icon-option {
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    cursor: pointer;
    border-radius: 10px;
    background: #0a0a0a;
    transition: 0.2s;
  }
  
  .icon-option:active {
    transform: scale(0.9);
  }
  
  .icon-option.selected {
    background: #32ADE6;
    color: white;
  }
  


/* ✅ NEW: Card Icon Grid (SVG Icons) */
  .card-icon-grid {
    display: grid;
    
    /* ✅ FIX: Auto-fill allows icons to wrap to the next line instead of squashing */
    grid-template-columns: repeat(auto-fill, minmax(55px, 1fr)); 
    
    gap: 12px; /* Increased gap slightly */
    max-height: 250px;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 8px;
    margin-bottom: 16px;
    background: #0a0a0a;
    border: 1px solid #2a2a2a;
    border-radius: 12px;
    scrollbar-width: thin;
    scrollbar-color: #444 #0a0a0a;
  }

  .card-icon-option {
    aspect-ratio: 1 / 1;
    min-height: 50px; /* Safety fix if aspect-ratio fails */
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8px;
    cursor: pointer;
    border-radius: 10px;
    background: #1a1a1a;
    border: 2px solid #2a2a2a;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }
    
  .card-icon-grid::-webkit-scrollbar {
    width: 6px;
  }

  .card-icon-grid::-webkit-scrollbar-track {
    background: #0a0a0a;
    border-radius: 3px;
  }

  .card-icon-grid::-webkit-scrollbar-thumb {
    background: #444;
    border-radius: 3px;
  }

  .card-icon-grid::-webkit-scrollbar-thumb:hover {
    background: #555;
  }

  .card-icon-option {
    aspect-ratio: 1 / 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8px;
    cursor: pointer;
    border-radius: 10px;
    background: #1a1a1a;
    border: 2px solid #2a2a2a;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }

  .card-icon-option:hover {
    background: #252525;
    border-color: #3a3a3a;
    transform: scale(1.05);
  }

  .card-icon-option:active {
    transform: scale(0.95);
  }

  .card-icon-option.selected {
    background: #32ADE6;
    border-color: #32ADE6;
    box-shadow: 0 0 15px rgba(255, 152, 0, 0.4);
  }

  .card-icon-option.selected img {
    filter: brightness(0) invert(0) !important; /* Black icon on orange background */
  }

  .card-icon-option img {
    width: 70%;
    height: 70%;
    object-fit: contain;
    pointer-events: none;
    transition: filter 0.2s ease;
  }

  /* Mobile Optimization for Icon Grid */
  @media (max-width: 375px) {
    /* ✅ NEW: Card Icon Grid (SVG Icons) */
  .card-icon-grid {
    display: grid;
    
    /* ✅ FIX: Auto-fill allows icons to wrap to the next line instead of squashing */
    grid-template-columns: repeat(auto-fill, minmax(55px, 1fr)); 
    
    gap: 12px; /* Increased gap slightly */
    max-height: 250px;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 8px;
    margin-bottom: 16px;
    background: #0a0a0a;
    border: 1px solid #2a2a2a;
    border-radius: 12px;
    scrollbar-width: thin;
    scrollbar-color: #444 #0a0a0a;
  }
    
    .card-icon-option {
      padding: 6px;
    }
  }
  .dialog-section-title {
    font-size: 11px;
    font-weight: 700;
    color: #666;
    letter-spacing: 1px;
    margin-bottom: 10px;
    margin-top: 16px;
    text-transform: uppercase;
  }
  
  /* ============================================
     11. CONTROL POPUPS (Covers, Lights, Fans)
     ============================================ */
  
 /* ============================================
   FULL SCREEN COVER CONTROL STYLES
   ============================================ */

/* 1. REMOVE PADDING FROM OVERLAY */
.cover-overlay {
  position: fixed;
  inset: 0;
  background: #000000; /* Pure Black Background */
  z-index: 2000;
  display: flex;
  flex-direction: column;
  padding: 0 !important; /* ✅ CRITICAL: Removes the gap */
}

/* 2. FORCE FULL WIDTH & HEIGHT ON MODAL */
.cover-modal {
  width: 100% !important;
  height: 100% !important;
  max-width: none !important; /* ✅ CRITICAL: Removes width limit */
  max-height: none !important;
  border-radius: 0 !important; /* ✅ Optional: Square corners for full screen */
  border: none !important;
  background: #000000;
  padding: 20px;
  display: flex;
  flex-direction: column;
  position: relative;
  box-sizing: border-box;
}

/* 3. CLOSE BUTTON POSITIONING */
.cover-close-btn {
  position: absolute;
  top: 40px;  /* Adjust for safe area status bar */
  left: 20px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #888888;;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
  backdrop-filter: blur(4px);
}

/* 2. INFO SECTION (Centered Upper Half) */
.cover-info {
  margin-top: auto; /* Pushes down from top */
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.cover-title {
  font-size: 24px;
  font-weight: 500;
  color: #ffffff;
  letter-spacing: 0.5px;
}

.cover-status {
  font-size: 16px;
  color: #a0a0a0; /* Light Grey */
  font-weight: 400;
  margin-bottom: 20px;
}

.cover-main-icon {
  margin-top: 10px;
  display: flex;
  justify-content: center;
  /* Icon size controlled inline or by svg/img */
}

/* 3. BUTTONS ROW (Square Buttons) */
.cover-controls-row {
  display: flex;
  justify-content: center;
  gap: 16px; /* Space between squares */
  width: 100%;
  margin-bottom: 40px;
}

.cover-action-btn {
  width: 100px;  /* Fixed Square Size */
  height: 100px;
  background: #1c1c1e; /* Dark Grey Background */
  border-radius: 18px; /* Rounded Corners */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s;
  border: none;
}

.cover-action-btn:active {
  transform: scale(0.95);
  background: #2c2c2e;
}

/* Stop button specific styling if needed */
.cover-action-btn.stop .btn-label {
   /* Stop text color handled in HTML */
}

.btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  /* Icons inside buttons */
}

.btn-label {
  font-size: 13px;
  font-weight: 500;
  color: #ffffff;
}

/* 4. SLIDER SECTION (Bottom) */
.cover-slider-container {
  width: 100%;
  padding: 0 10px;
  margin-bottom: auto; /* Pushes up from bottom */
  position: relative;
  height: 60px; /* Space for bubble */
}

/* The Bubble (Floating above thumb) */
.slider-val-bubble {
  position: absolute;
  top: -35px; /* Above the track */
  transform: translateX(-50%);
  background: #ffffff;
  color: #000000;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
  pointer-events: none;
  min-width: 40px;
  text-align: center;
}

/* The Slider Track */
.cover-slider {
  width: 100%;
  -webkit-appearance: none;
  height: 40px; /* Thicker touch area */
  background: transparent;
  outline: none;
  margin: 0;
  position: relative;
  z-index: 2;
}

/* Slider Track styling for Webkit */
.cover-slider::-webkit-slider-runnable-track {
  width: 100%;
  height: 6px;
  background: #2c2c2e; /* Dark track */
  border-radius: 3px;
}

/* Slider Thumb (The Circle) */
.cover-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  height: 28px;
  width: 28px;
  border-radius: 50%;
  background: #ffffff; /* White Thumb */
  margin-top: -11px; /* Center on track */
  box-shadow: 0 2px 6px rgba(0,0,0,0.5);
  cursor: pointer;
}

/* FIX: Vertical Slider Bubble */
.vertical-slider-container .slider-val-bubble {
  position: absolute;
  /* CHANGE 1: Clamp the bottom value so it doesn't go off the top edge */
  /* We don't set 'bottom' here, JS handles it, but we can add margins */
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: -10px;
  z-index: 20;
  
  /* ✅ FIX: REMOVE TRANSITION for instant drag response */
  transition: none !important; 
  
  /* Optional: Make it look cleaner */
  pointer-events: none;
}


/* === ANIMATIONS === */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ============================================
   UPDATED LIGHT CONTROL STYLES (FULL SCREEN & THICK PILL)
   ============================================ */

/* 1. FORCE FULL SCREEN MODAL */
.light-modal {
  width: 100vw !important;    /* Full Width */
  height: 100vh !important;   /* Full Height */
  max-width: none !important; /* Remove width limit */
  max-height: none !important;/* Remove height limit */
  border-radius: 0 !important;/* No rounded corners on screen edges */
  border: none !important;    /* No border */
  background: #000000;        /* Pure Black */
  
  /* Layout Internals */
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
}

/* 2. Floating Back Button (Top-Left & Transparent) */
.back-icon-floating {
  position: absolute;
  top: 25px;
  left: 20px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background: transparent;
  border: none;
  cursor: pointer;
  z-index: 100;
}

.back-icon-floating:active {
  transform: scale(0.9);
  opacity: 0.7;
}

/* 3. Centered Title */
.light-title-centered {
  font-size: 24px;
  font-weight: 700;
  color: white;
  text-align: center;
  margin-top: 80px;  /* Space from top */
  margin-bottom: 30px;
  width: 100%;
  letter-spacing: 0.5px;
}

/* 4. THE THICK PILL SLIDER (Exact Design Match) */
.vertical-slider-container {
  flex: 0 0 auto;      /* Stop it from stretching, force exact size */
  width: 126px;        /* ✅ Matches Image Width */
  height: 368px;       /* ✅ Matches Image Height */
  max-height: 409px;   /* Ensure it doesn't grow */
  
  margin: 0 auto 40px auto; 
  background: #2a2a2a; 
  border-radius: 40px; /* ✅ Matches Image Radius */
  position: relative;
  overflow: hidden;
  border: none;
  cursor: pointer;
  isolation: isolate;
}

/* The White Fill (Updated Radius) */
.slider-fill {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  /* Smooth but fast height transition */
  transition: height 0.1s ease-out; 
  border-radius: 0 0 40px 40px;
  /* CRITICAL: Allows touch to pass through to the input below */
  pointer-events: none; 
  z-index: 1;
}

/* 5. TEXT & ICON OVERLAY (Centered Inside Slider) */
.slider-content-overlay {
  position: absolute;
  bottom: 30px; /* Position from bottom of pill */
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: none; 
  z-index: 10;
  
  /* ✅ MAGIC TRICK: Inverts text color on white background */
  mix-blend-mode: difference;
  color: #fff; 
}



.slider-icon-bottom {
  position: static; 
  width: auto;
  font-size: 28px;
}

/* ============================================
   NEW: SLIDER HANDLE BAR (Top Indicator)
   ============================================ */
/* Find this section in style.js and update the transform property */

.slider-handle-bar {
  position: absolute;
  left: 50%;
  
  transform: translate(-50%) translateY(200%); 

  width: 70px;          
  height: 8px;          
  
  background-color: #ffffff; 
  border-radius: 10px;  
  
  z-index: 3;           
  pointer-events: none; 
  mix-blend-mode: difference; 
  opacity: 0.9;
  
  transition: bottom 0.1s ease-out; 
}
  
/* 6. Controls Container */
.rgb-controls, 
.light-modal > div[style*="display:flex"] {
  margin-top: auto; 
  width: 100%;
  max-width: 500px;
  justify-content: space-between;
  padding-bottom: 40px;
  background: transparent;
  border: none;
}
.light-header {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 30px;
    padding: 0 10px;
  }
  
  .back-icon {
    position: absolute;
    left: 20px;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: #888;
    cursor: pointer;
  }
  
  .light-title-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .light-name {
    font-size: 16px;
    font-weight: 700;
    color: white;
  }
  
  

.vertical-range {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  /* Keeps the hit-box but hides the default browser UI */
  opacity: 0; 
  cursor: pointer;
  -webkit-appearance: slider-vertical;
  appearance: slider-vertical;
  /* CRITICAL: Must be on top of the fill/text */
  z-index: 5; 
  /* Prevents mobile browser from scrolling while dragging */
  touch-action: none; 
}
  
.brightness-text {
  position: absolute;
  bottom: 70px;
  width: 100%;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  color: #888;
  /* Inverts color based on background for visibility */
  mix-blend-mode: difference; 
  pointer-events: none;
  z-index: 2;
}

.slider-icon-bottom {
  position: absolute;
  bottom: 20px;
  width: 100%;
  text-align: center;
  font-size: 20px;
  mix-blend-mode: difference;
  pointer-events: none;
  z-index: 2;
}

/* Fix for the slider value bubble if you use it */
.vertical-slider-container .slider-val-bubble {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 6;
}
  
  /* RGB Controls */
  .rgb-controls {
    display: flex;
    gap: 10px;
    align-items: center;
    backdrop-filter: blur(15px);
    border-radius: 50px;
    margin-top: auto; /* Push to bottom */
  width: 100%;
  justify-content: space-between;
  padding: 10px;
  background: transparent;
  border: none;
  }
  
  .color-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.1);
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .color-btn:active {
    transform: scale(0.9);
  }
  
  .color-picker-btn {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: conic-gradient(from 180deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);
    border: 2px solid rgba(255, 255, 255, 0.2);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .native-color-input {
    position: absolute;
    inset: -10px;
    opacity: 0;
    cursor: pointer;
  }
  
  /* Fan Control */
  @keyframes spin {
    100% { transform: rotate(360deg); }
  }
  
  .spin-icon {
    animation: spin 2s linear infinite;
    transform-origin: center;
  }



/* ============================================
     12. AC CONTROL POPUP (Mobile)
     ============================================ */
  
  .ac-modal {
    width: 100%;
    max-width: 380px;
    background: #000;
    border: 1px solid #333;
    border-radius: 24px;
    padding: 24px;
    max-height: 85vh;
    overflow-y: auto;
    position: relative;
  }
  
  .ac-mode-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 20px;
  }
  
  .ac-mode-btn {
    background: #1a1a1a;
    border: 1px solid #333;
    border-radius: 12px;
    padding: 10px 4px;
    text-align: center;
    font-size: 11px;
    color: #888;
    cursor: pointer;
    transition: 0.2s;
    font-weight: 600;
  }
  
  .ac-mode-btn:active {
    transform: scale(0.95);
  }
  
  .ac-mode-btn.active {
    background: #333;
    color: #fff;
    border-color: #fff;
  }
  
  .ac-temp-display {
    text-align: center;
    font-size: 48px;
    font-weight: 700;
    color: white;
    margin: 20px 0;
  }
  
  .ac-temp-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 30px;
    margin-bottom: 24px;
  }
  
  .ac-temp-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: #1a1a1a;
    border: 1px solid #333;
    color: #fff;
    font-size: 28px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: 0.1s;
  }
  
  .ac-temp-btn:active {
    background: #333;
    transform: scale(0.95);
  }
  
  .ac-settings-container {
    background: #111;
    border: 1px solid #222;
    border-radius: 16px;
    padding: 16px;
    margin-top: 16px;
  }
  
  .ac-section-title {
    font-size: 11px;
    font-weight: 700;
    color: #666;
    text-transform: uppercase;
    margin-bottom: 10px;
    letter-spacing: 1px;
  }
  
  .ac-btn-row {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
  }
  
  .ac-btn-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  
  .ac-pill-btn {
    background: #1a1a1a;
    border: 1px solid #333;
    color: #888;
    padding: 12px;
    border-radius: 10px;
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  
  .ac-pill-btn:active {
    transform: scale(0.95);
  }
  
  .ac-pill-btn.active {
    background: #333;
    color: #fff;
    border-color: #fff;
  }
  
  /* ============================================
     13. EDIT MODE INDICATORS
     ============================================ */
  
  .room-card.edit-mode-indicator {
    border: 2px solid #32ADE6;
    box-shadow: 0 0 15px rgba(255,152,0,0.2);
  }
  
  .device-card.card-edit-mode {
    border: 2px dashed #32ADE6;
    background: rgba(255,152,0,0.05);
  }
  
  /* ============================================
     14. UTILITY CLASSES
     ============================================ */
  
  .mobile-settings-btn {
  display: flex; 
  position: fixed;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(10px);
  align-items: center;
  justify-content: center;
  z-index: 1000; /* Must be higher than header-container z-index */
  border: 1px solid rgba(255,255,255,0.1);
  color: white;
  font-size: 20px;
  cursor: pointer;
}
  .mobile-settings-btn.active {
  background: #32ADE6;
  border-color: #32ADE6;
  color: white;
  box-shadow: 0 0 15px rgba(255,152,0,0.4);
}

/* ============================================
   15. FAN & COVER QUICK ACTIONS
   ============================================ */

.cover-quick-actions {
  display: flex;
  flex-direction: row;        /* Align in a row */
  justify-content: center;    /* Center them */
  gap: 15px;                  /* Space between buttons */
  width: 100%;
  margin-top: auto;           /* Push to bottom of container */
  padding-bottom: 10px;
}

.quick-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;         /* Make them perfect circles */
  background: #222;
  border: 1px solid #333;
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: 0.2s;
}

.quick-btn:active {
  background: #32ADE6;
  color: white;
  transform: scale(0.9);
}

.quick-btn.stop {
  color: #ff4444;
  border-color: #ff4444;
}
  /* ============================================
   FIX: VERTICAL SLIDER BUBBLE
   ============================================ */
.vertical-slider-container .slider-val-bubble {
  top: auto;          /* Stop it from floating at the top */
  bottom: 0;          /* Start from the bottom */
  left: 50%;          
  transform: translateX(-50%); 
  margin-bottom: -10px; 
  z-index: 20;        /* Ensure it sits on top of the slider */
  transition: none !important; /* Remove lag */
  pointer-events: none;
}
  /* Hide desktop-only elements on mobile */
  @media (max-width: 767px) {
    .desktop-only {
      display: none !important;
    }
  }



/* 1. Glassmorphism Hero Header */
.ac-hero-glass {
  background: rgba(20, 20, 20, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 25px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
}

.hero-title { font-size: 14px; color: #888; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 5px; }
.hero-main-stat { font-size: 28px; font-weight: 700; color: #fff; }
.hero-sub-stat { font-size: 13px; color: #aaa; margin-top: 4px; }

.hero-action-btn {
  background: rgba(255, 69, 58, 0.2);
  border: 1px solid rgba(255, 69, 58, 0.5);
  color: #ff453a;
  padding: 10px 20px;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}
.hero-action-btn:active { background: rgba(255, 69, 58, 0.4); transform: scale(0.95); }

/* 2. Floor Grouping */
.floor-section { margin-bottom: 10px; }
.floor-header {
  font-size: 13px;
  color: #ffffffff;
  font-weight: 700;
  margin-bottom: 2px;
  padding-left: 5px;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding-bottom: 10px;
}

/* 3. The AC Smart Button */
.ac-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.ac-smart-card {
  background: #1a1a1a;
  border: 1px solid #333;
  border-radius: 18px;
  padding: 16px;
  position: relative;
  overflow: hidden;
  transition: all 0.2s ease;
  user-select: none;
  touch-action: manipulation;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.ac-smart-card:active { transform: scale(0.96); }

/* Dynamic States */
.ac-smart-card.cool {
  background: linear-gradient(135deg, rgba(0, 209, 237, 0.15) 0%, rgba(0, 209, 237, 0.05) 100%);
  border-color: #00d1ed;
}
.ac-smart-card.heat {
  background: linear-gradient(135deg, rgba(255, 149, 0, 0.15) 0%, rgba(255, 149, 0, 0.05) 100%);
  border-color: #ff9500;
}

.ac-card-top { display: flex; justify-content: space-between; align-items: flex-start; }
.ac-temp-big { font-size: 26px; font-weight: 700; color: #fff; }
.ac-mode-icon { font-size: 18px; opacity: 0.7; }

.ac-card-bottom { margin-top: auto; }
.ac-room-name { font-size: 13px; color: #fff; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ac-state-text { font-size: 11px; color: #888; margin-top: 2px; }

.ac-smart-card.cool .ac-state-text { color: #00d1ed; }
.ac-smart-card.heat .ac-state-text { color: #ff9500; }

/* --- AC TAB UPDATES --- */

/* Allow Room Name to wrap to 2 lines */
.ac-room-name { 
  font-size: 13px; 
  color: #fff; 
  font-weight: 600; 
  white-space: normal; /* Allow wrapping */
  display: -webkit-box;
  -webkit-line-clamp: 2; /* Max 2 lines */
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
  margin-right: 35px; /* Make space for target temp */
}

/* Bottom Right Target Temp Badge */
.ac-target-badge {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 2px;
}

.ac-target-badge small {
  font-size: 9px;
  opacity: 0.7;
  font-weight: 400;
  margin-right: 2px;
}

/* Edit Button in AC Header */
.ac-hero-top-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  margin-bottom: 15px;
}

.ac-settings-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255,255,255,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #fff;
  border: 1px solid rgba(255,255,255,0.1);
  transition: 0.2s;
}
.ac-settings-btn.active {
  background: #32ADE6;
  color: #000;
  border-color: #32ADE6;
}
/* --- AC SPECIFIC UPDATES FOR STANDARD CARDS --- */

/* 1. Multi-line Room Name for Square Cards */
.device-card .card-name {
  white-space: normal; /* Allow text to wrap */
  line-height: 1.1;
  max-height: 2.4em; /* Limit to 2 lines */
  margin-right: 2px;
  font-size: 13px; /* Slightly smaller to fit */
}

/* 2. Target Temp Badge (Bottom Right) */
.device-card .card-target-temp {
  font-size: 13px;
  font-weight: 800;
  background: rgba(0,0,0,0.1);
  padding: 2px 6px;
  border-radius: 6px;
  color: #000; /* Dark text on active white card */
  flex-shrink: 0;
}

/* 3. AC Mode Colors (Overrides standard Orange) */
/* Cooling: Cyan/Blue */
.device-card.type-climate.cool.active {
  background: #e0f7fa; 
  box-shadow: 0 4px 15px rgba(0, 200, 255, 0.15);
  border-color: #00bcd4 !important;
}
.device-card.type-climate.cool.active .card-icon { 
  color: #00bcd4 !important; 
}
.device-card.type-climate.cool.active .card-percentage { color: #00bcd4; }

/* Heating: Orange (Standard is fine, but lets ensure it pops) */
.device-card.type-climate.heat.active {
  background: #fff3e0;
  border-color: #32ADE6 !important;
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.15) !important;
}


  .device-card.type-climate.dry.active {
  background: #f3e5f5;
  border-color: #9c27b0;
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15) !important;
}
.device-card.type-climate.dry.active .card-icon { color: #9c27b0; }

/* 🌀 FAN MODE - Blue (Air circulation) */
.device-card.type-climate.fan.active,
.device-card.type-climate.fan_only.active {
  background: #e3f2fd !important; /* Light blue */
  border-color: #2196f3 !important; /* Material Blue */
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.15) !important;
}

.device-card.type-climate.fan.active .card-icon,
.device-card.type-climate.fan_only.active .card-icon {
  color: #2196f3 !important;
}


/* 🤖 AUTO MODE - Green (Smart/Eco) */
.device-card.type-climate.auto.active {
  background: #e8f5e9 !important; /* Light green */
  border-color: #4caf50 !important; /* Material Green */
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.15) !important;
}
.device-card.type-climate.auto.active .card-icon {
  color: #4caf50 !important;
}

/* Text color fix for all active AC cards */
.device-card.type-climate.active .card-name, 
.device-card.type-climate.active .card-status-text {
  color: #000000 !important;
}

/* 4. Edit Mode Shaking (Optional Polish) */
.device-card.card-edit-mode {
  border: 2px dashed #32ADE6 !important;
  opacity: 0.8;
}

/* --- AC EDIT MODE STYLES --- */

/* Shake Animation for Edit Mode */
@keyframes shake {
  0% { transform: rotate(0deg); }
  25% { transform: rotate(1deg); }
  75% { transform: rotate(-1deg); }
  100% { transform: rotate(0deg); }
}

.device-card.card-edit-mode {
  border: 2px dashed #32ADE6 !important;
  animation: shake 0.3s infinite paused; /* Paused by default, running when active if desired */
  opacity: 1;
  cursor: alias !important; /* Visual cue for editing */
}

.device-card.card-edit-mode:hover {
  animation-play-state: running;
}

/* Optional: Add a small pencil icon overlay in edit mode */
.device-card.card-edit-mode::after {
  content: "✎";
  position: absolute;
  top: 5px;
  right: 5px;
  background: #32ADE6;
  color: black;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}


/* ============================================
   DRAG AND DROP STYLES
   ============================================ */

/* Card being dragged */
.device-card[draggable="true"] {
  cursor: move;
  transition: all 0.2s ease;
}

.device-card[draggable="true"]:active {
  opacity: 0.6;
  transform: scale(1.05) rotate(2deg);
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  z-index: 1000;
}

/* Drag-over indicator */
.device-card.drag-over {
  border: 2px dashed #00d1ed !important;
  background: rgba(0, 209, 237, 0.1) !important;
}

/* Smooth transitions for reordering */
.cards-grid {
  transition: all 0.3s ease;
}

/* --- AC CARD LAYOUT UPDATES --- */

/* Top Right: Current Room Temp */
.device-card .card-current-temp {
  font-size: 16px;
  font-weight: 700;
  opacity: 0.9;
  text-align: right;
  color: #32ADE6;
}

/* Adjust Icon size for Emojis */
.device-card .card-icon {
  font-size: 26px; /* Bigger for emojis */
  line-height: 1;
  color: #ffffff !important;
  transition: color 0.2s ease;
}

/* Ensure Bottom Right Target Temp is positioned correctly */
.device-card .card-target-temp {
  margin-left: auto; /* Pushes it to the right */
  font-size: 14px;
  font-weight: 700;
  background: rgba(0,0,0,0.1);
  padding: 2px 6px;
  border-radius: 6px;
}


/* ============================================
   NEW AC HEADER (Image Background Style)
   ============================================ */

.header-container {
    position: relative;
    height: 125px; /* Reduced for mobile */
    width: 100%;
    border-radius: 16px;
    margin-bottom: 15px;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    background-size: cover;
    background-position: center;
    overflow: hidden;
    padding-top: 1px;
    padding: 10px;
    flex-shrink: 0;

   
   /* THE AC BACKGROUND IMAGE */
   /* A clean, dark, modern air-conditioned room vibe */
   background-image: url('https://images.pexels.com/photos/7019013/pexels-photo-7019013.jpeg'); 
}

/* The Dark Gradient Overlay (So text is readable) */
.header-container::after {
   content: '';
   position: absolute;
   inset: 0;
   z-index: 1;
   background: linear-gradient(to top, rgba(0,0,0,0.9), transparent);
   border-radius: 16px;
}

/* Ensure Text & Buttons sit ON TOP of the overlay */
.header-container > * {
   position: relative;
   z-index: 2;
}

.header-title h2 {
   margin: 0;
   font-size: 18px;      /* Larger title */
   font-weight: 500;
   color: white;
   letter-spacing: -0.5px;
   text-shadow: 0 2px 10px rgba(0,0,0,0.5);
}

/* Adjust the pills to look good on the image */
.status-pill {
   background-color: rgba(0, 0, 0, 0.5); /* Darker background */
   backdrop-filter: blur(10px);
   border: 1px solid rgba(255, 255, 255, 0.15);
}

/* --- 1. SETTINGS BUTTON (Top Right) --- */
.ac-header-settings {
   position: absolute;
   top: 3px;
   right: 16px;
   
   width: 36px;
   height: 36px;
   border-radius: 50%;
   background: rgba(0, 0, 0, 0.4); /* Dark semi-transparent */
   backdrop-filter: blur(8px);
   border: 1px solid rgba(255, 255, 255, 0.15);
   
   display: flex;
   align-items: center;
   justify-content: center;
   cursor: pointer;
   color: #fff;
   transition: 0.2s;
}

.ac-header-settings.active {
   background: #32ADE6;
   border-color: #32ADE6;
   color: #000;
}

/* --- 2. TITLE (Bottom Left) --- */
.header-title h2 {
   margin: 0;
   font-size: 18px;
   font-weight: 500;
   color: white;
   text-shadow: 0 2px 10px rgba(0,0,0,0.5);
}

/* ============================================
   STATUS PILL (High-Contrast "Clean" Design)
   ============================================ */

.status-pill {
   /* Base State (OFF) - Dark Glass */
   background: rgba(0, 0, 0, 0.6);
   backdrop-filter: blur(12px);
   -webkit-backdrop-filter: blur(12px);
   border: 1px solid rgba(255, 255, 255, 0.1);
   
   padding: 10px 20px;
   border-radius: 30px;
   
   display: flex;
   align-items: center;
   gap: 12px;
   
   transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* Text Base */
.status-pill .pill-text {
   font-size: 14px;
   font-weight: 700;
   color: rgba(255, 255, 255, 0.6); 
   letter-spacing: 0.5px;
   text-transform: uppercase;
}

/* Dot Base */
.pill-dot {
   width: 8px;
   height: 8px;
   border-radius: 50%;
   background-color: #555;
   transition: all 0.3s;
}

/* --- ACTIVE STATE (ON) --- */
.status-pill.active {
   /* Bright White Pop */
   background: #ffffff;
   border-color: #ffffff;
   
   /* subtle shadow to lift it off the image */
   box-shadow: 0 5px 15px rgba(0,0,0,0.3);
   
   transform: scale(1.05); /* Grows slightly */
}

/* Text turns Black for max contrast */
.status-pill.active .pill-text {
   color: #ffffffff;
   font-weight: 800;
}

/* Dot turns Red */
.status-pill.active .pill-dot {
   background-color: #ff3b30; /* Apple System Red */
   box-shadow: 0 0 0 2px rgba(255, 59, 48, 0.2);
   animation: pulse-dot 2s infinite;
}

@keyframes pulse-dot {
   0% { box-shadow: 0 0 0 0 rgba(255, 59, 48, 0.4); }
   70% { box-shadow: 0 0 0 4px rgba(255, 59, 48, 0); }
   100% { box-shadow: 0 0 0 0 rgba(255, 59, 48, 0); }
}

.icon-btn.settings-btn {
   background: rgba(0, 0, 0, 0.5) !important;
   backdrop-filter: blur(10px);
}
.pill-icon {
    font-size: 14px;
    opacity: 0.7;
}

/* The Active State (When ACs are ON) */
.status-pill.active {
    background-color: rgba(33, 150, 243, 0.15); /* Light Blue background */
    color: #2196f3; /* Blue text */
    border: 1px solid rgba(33, 150, 243, 0.3);
    box-shadow: 0 0 10px rgba(33, 150, 243, 0.15);
}

.status-pill.active .pill-icon {
    opacity: 1;
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.1); opacity: 0.7; }
    100% { transform: scale(1); opacity: 1; }
}

/* ============================================
   AC TAB SPECIFIC UPDATES (2 Columns & Button)
   ============================================ */

.ac-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* ✅ Exactly 3 cards per row */
  gap: 8px; /* ✅ MATCH Home tab gap */
  margin-bottom: 16px;
  padding: 0;
}

/* 2. The AC Card Shape - MATCH HOME TAB */
.ac-cards-grid .device-card {
  padding: 12px !important;      /* ✅ SAME as Home tab */
  aspect-ratio: 1 / 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* 3. AC Card Text - MATCH HOME TAB */
.ac-cards-grid .device-card .card-name {
  font-size: 13px !important;    /* ✅ SAME as Home tab */
  line-height: 1.2;
  font-weight: 700;              /* ✅ SAME as Home tab */
  white-space: normal;
  max-height: 2.2em;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-right: 0;
}

/* 4. AC Card Status Text - MATCH HOME TAB */
.ac-cards-grid .device-card .card-status-text {
  font-size: 14px !important;    /* ✅ SAME as Home tab */
  font-weight: 700;              /* ✅ SAME as Home tab */
  opacity: 0.7;
  text-transform: uppercase;
}

/* 5. AC Card Icon - MATCH HOME TAB */
.ac-cards-grid .device-card .card-icon {
  font-size: 24px !important;    /* ✅ SAME as Home tab */
  margin-bottom: 0px;            /* ✅ SAME as Home tab */
  line-height: 1;
}

/* 6. AC Bottom Row (Tight layout for Pills) */
.ac-cards-grid .device-card .card-bottom-row {
  margin-top: auto;
  gap: 4px;
  align-items: center;
}

/* 7. AC Specific Pills (Temp & Toggle) */
/* These only exist in AC cards, but we scope them anyway to be safe */
.ac-cards-grid .ac-temp-pill, 
.ac-cards-grid .ac-toggle-btn {
  padding: 2px 6px !important;
  font-size: 15px !important;
  min-width: unset !important;
  font-weight: 700 !important;   /* Allow them to shrink */
  height: auto;
  border-radius: 6px;
}


/* =================================================================
   AC TAB COLOR OVERRIDES (Scoped)
   ================================================================= */

/* Cool Mode (Cyan) - ONLY in AC Tab */
.ac-cards-grid .device-card.type-climate.cool.active {
  background: #e0f7fa !important; 
  box-shadow: 0 2px 8px rgba(0, 200, 255, 0.15) !important;
  border: none !important;
}
.ac-cards-grid .device-card.type-climate.cool.active .card-icon { 
  color: #00bcd4 !important; 
}

/* Heat Mode (Orange) - ONLY in AC Tab */
.ac-cards-grid .device-card.type-climate.heat.active {
  background: #fff3e0 !important;
  box-shadow: 0 2px 8px rgba(255, 152, 0, 0.15) !important;
  border: none !important;
}
.ac-cards-grid .device-card.type-climate.heat.active .card-icon { 
  color: #32ADE6 !important; 
}

/* Text Color Fix for Active Cards in AC Tab */
.ac-cards-grid .device-card.active .card-name, 
.ac-cards-grid .device-card.active .card-status-text {
  color: #000000 !important;
}

/* Dark Pills on Light Backgrounds */
.ac-cards-grid .device-card.active .ac-temp-pill,
.ac-cards-grid .device-card.active .ac-toggle-btn {
   background: rgba(0,0,0,0.1) !important;
   color: #000 !important;
}

/* The New On/Off Toggle Button */
.ac-toggle-btn {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 14px;
    padding: 6px 14px;
    font-size: 11px;
    font-weight: 700;
    color: #ffffff;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: center;
    letter-spacing: 0.5px;
    min-width: 50px;
    flex-shrink: 0;
    margin-left: auto; /* Pushes button to right */
    z-index: 5; /* Ensures it sits above card click */
}

.ac-toggle-btn:active {
    transform: scale(0.92);
}

/* Active State (Bright White) */
.ac-toggle-btn.active {
    background: #ffffff;
    color: #000000;
    border-color: #ffffff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}


/* ============================================
   AC CARD STYLE UPDATES (Image Match)
   ============================================ */



/* 2. Card Backgrounds */
/* OFF State */
.device-card.type-climate {
  background: #3d3d3dc7; 
  border: none;
  color: #fff; /* Default text white */
}

.device-card.type-climate.active {
  background: #ffffff;
  border: none;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.device-card.type-climate.active .card-name,
.device-card.type-climate.active .card-status-text,
.device-card.type-climate.active .card-state {
  color: #000000 !important;
}



.device-card.type-climate.heat.active .card-icon { 
  color: #32ADE6; 
}
/* 3. The On/Off Pill Button (Bottom Right) */
.ac-toggle-btn {
  background: rgba(255, 255, 255, 0.15); 
  border-radius: 8px; 
  padding: 6px 12px;
  font-size: 11px;
  font-weight: 800;
  color: #aaa; 
  cursor: pointer;
  min-width: 45px;
  text-align: center;
  border: none;
  transition: all 0.2s;
  margin-left: auto;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  z-index: 10; /* Ensures it sits above card click */
}

/* 3. The Temp Pill (Bottom Right) */
/* This matches the grey badge in your image */
.ac-temp-pill {
  background: rgba(255, 255, 255, 0.15); 
  border-radius: 6px; 
  padding: 4px 8px;
  font-size: 13px;
  font-weight: 800;
  color: #aaa; 
  min-width: 40px;
  text-align: center;
  margin-left: auto;
  letter-spacing: -0.5px;
}

.device-card.type-climate.active .ac-temp-pill {
  background: rgba(0, 0, 0, 0.1); 
  color: #000;
}

.device-card.type-climate.active .ac-temp-pill.active {
  background: rgba(0, 0, 0, 0.1); 
  color: #000;
}
.device-card.type-climate.active .ac-toggle-btn {
  background: rgba(0, 0, 0, 0.1);
  color: #000;
}

/* Temp Pill when Card is Active (Dark text on transparent dark bg) */
.ac-temp-pill.active {
    background: rgba(0, 0, 0, 0.1); 
    color: #000;
}

/* Button when Card is Active (Dark text on Light bg) */
.ac-toggle-btn.active {
  background: rgba(0, 0, 0, 0.1);
  color: #000;
  font-weight: 900;
}

.ac-toggle-btn:active {
    transform: scale(0.92);
}


/* ============================================
   DEVICE TYPE & LIGHT TYPE SELECTORS
   ============================================ */

.device-type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.device-type-btn {
  background: #0a0a0a;
  border: 2px solid #2a2a2a;
  border-radius: 12px;
  padding: 12px 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-height: 70px;
}

.device-type-btn:active {
  transform: scale(0.95);
}

.device-type-btn.selected {
  background: #32ADE6;
  border-color: #32ADE6;
  box-shadow: 0 0 15px rgba(255, 152, 0, 0.3);
}

.device-type-icon {
  font-size: 28px;
  line-height: 1;
}

.device-type-btn.selected .device-type-icon {
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
}

.device-type-label {
  font-size: 11px;
  font-weight: 700;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.device-type-btn.selected .device-type-label {
  color: #000;
}

/* Light Type Selector */
.light-type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.light-type-btn {
  background: #0a0a0a;
  border: 2px solid #2a2a2a;
  border-radius: 12px;
  padding: 12px 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-height: 70px;
}

.light-type-btn:active {
  transform: scale(0.95);
}

.light-type-btn.selected {
  background: #4a9eff;
  border-color: #4a9eff;
  box-shadow: 0 0 15px rgba(74, 158, 255, 0.3);
}

.light-type-icon {
  font-size: 28px;
  line-height: 1;
}

.light-type-btn.selected .light-type-icon {
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
}

.light-type-label {
  font-size: 11px;
  font-weight: 700;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.light-type-btn.selected .light-type-label {
  color: #fff;
}


/* ✅ NEW: This makes the external SVG visible and colored */
  .nav-svg-icon {
    width: 100%;
    height: 100%;
    background-color: currentColor; /* Inherits White/Orange color */
    -webkit-mask-size: contain;
    mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
  }


  .detail-content-wrapper {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 6px;
  padding-bottom: 100px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.detail-content-wrapper::-webkit-scrollbar {
  display: none;
}


/* Drag wrapper styles */
.drag-wrapper {
  transition: all 0.2s ease;
}

.drag-wrapper[draggable="true"] {
  cursor: move;
}

.drag-wrapper.drag-over {
  border: 2px dashed #00d1ed !important;
  background: rgba(0, 209, 237, 0.1) !important;
  border-radius: 16px;
}


/* ============================================
   FAVOURITES TAB & WEATHER CARD
   ============================================ */

.weather-card {
  background: #1e1e1e;
  border-radius: 20px;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.weather-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.weather-icon {
  font-size: 32px;
  line-height: 1;
}

.weather-info {
  display: flex;
  flex-direction: column;
}

.weather-state {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
}

.weather-name {
  font-size: 12px;
  color: #888;
  margin-top: 2px;
}

.weather-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.weather-temp {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
}

.weather-humidity {
  font-size: 11px;
  color: #aaa;
  margin-top: 4px;
}

.fav-floor-header {
  font-size: 13px;
  color: #ffffff;
  font-weight: 700;
  margin-top: 15px;      /* Keeps the spacing between different floors */
  margin-bottom: 2px;
  padding-left: 5px;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding-bottom: 2px;
  border-bottom: none;   /* Removed the blue border to match AC tab */
}

`;
