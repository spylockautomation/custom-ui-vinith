//components/navbar.js

export function renderNavbar(activeTab) {
  // 1. Define filenames exactly as they are in your folder
  const items = [
    { id: 'fav', label: 'Favourites', icon: 'fav.svg' },
    { id: 'scene', label: 'Scene', icon: 'scene.svg' },
    { id: 'home', label: 'Home', icon: 'home.svg' },
    { id: 'music', label: 'Music', icon: 'music.svg' },
    { id: 'ac', label: 'AC', icon: 'ac.svg' }
  ];
  
  // 2. Helper to generate the masked icon
  const getNavIcon = (filename) => {
    // ✅ HA maps '/config/www/' to '/local/'
    const path = `/local/no_code_platform/icons/${filename}`; 
    return `<div class="nav-svg-icon" style="-webkit-mask-image: url('${path}'); mask-image: url('${path}');"></div>`;
  };

  return `
    <div class="nav-bar">
      ${items.map(item => `
        <div class="nav-item ${activeTab === item.id ? 'active' : ''}" 
             onclick="window.ncPlatform.selectTab('${item.id}')">
          <div class="nav-icon">${getNavIcon(item.icon)}</div>
          </div>
      `).join('')}
    </div>
  `;
}