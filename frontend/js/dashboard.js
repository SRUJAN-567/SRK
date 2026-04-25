document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.endsWith('dashboard.html')) {
    loadDashboard();
  }
});

async function loadDashboard() {
  try {
    const data = await apiCall('/items/dashboard');
    
    // Update Stats
    document.getElementById('statLost').textContent = data.stats.lost;
    document.getElementById('statFound').textContent = data.stats.found;
    document.getElementById('statResolved').textContent = data.stats.resolved;

    // Render Grids
    renderGrid('todayItemsGrid', data.todayItems);
    renderGrid('yesterdayItemsGrid', data.yesterdayItems);
    renderGrid('upcomingItemsGrid', data.upcomingItems);
  } catch (error) {
    console.error('Failed to load dashboard:', error);
  }
}

function renderGrid(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = '<p style="color: var(--text-muted); grid-column: 1 / -1;">No items found in this category.</p>';
    return;
  }

  container.innerHTML = items.map(item => generateItemCard(item, currentUser.id)).join('');
}
