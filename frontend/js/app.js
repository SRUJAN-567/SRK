const API_URL = 'http://localhost:5000/api';

// State management
let currentUser = null;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  // Register Service Worker for PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => {
          console.log('SW registered: ', registration);
        })
        .catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }

  // Check if token exists
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  if (token && userStr) {
    currentUser = JSON.parse(userStr);
    
    // Redirect away from login if authenticated
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
      window.location.href = 'dashboard.html';
    }

    // Populate common UI elements
    updateCommonUI();
  } else {
    // Redirect to login if not authenticated and not already on login page
    if (!window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') {
      window.location.href = 'index.html';
    }
  }

  // Global Logout handler
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'index.html';
    });
  }
});

function updateCommonUI() {
  const topUserInfo = document.getElementById('topUserInfo');
  if (topUserInfo && currentUser) {
    topUserInfo.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <i class="fas fa-user-circle" style="font-size: 1.5rem; color: var(--primary-color)"></i>
        <div>
          <span style="font-weight: 600; display: block; font-size: 0.875rem;">${currentUser.fullName}</span>
          <span style="color: var(--text-muted); font-size: 0.75rem;">${currentUser.usn}</span>
        </div>
      </div>
    `;
  }
}

// Helper to make API calls with Auth
async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If not FormData, set Content-Type to JSON
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  } else {
    // Remove Content-Type so browser sets boundary for FormData
    delete headers['Content-Type'];
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Generate item card HTML
function generateItemCard(item, currentUserId, showActions = true) {
  const isOwner = item.postedBy._id === currentUserId;
  const isClaimedOrResolved = item.status !== 'active';
  
  let actionsHtml = '';
  
  if (showActions) {
    if (isOwner) {
      if (!isClaimedOrResolved) {
        actionsHtml = `<button class="btn btn-success btn-block" onclick="markAsFound('${item._id}')">Mark as Found/Resolved</button>`;
      } else {
        actionsHtml = `<button class="btn btn-secondary btn-block" disabled>Resolved</button>`;
      }
    } else {
      if (!isClaimedOrResolved) {
        actionsHtml = `<button class="btn btn-primary btn-block" onclick="claimItem('${item._id}')">Claim Item</button>`;
      } else {
        actionsHtml = `<button class="btn btn-secondary btn-block" disabled>Claimed</button>`;
      }
    }
  }

  const imageUrl = item.image ? `http://localhost:5000${item.image}` : '';
  const imageHtml = imageUrl ? `<img src="${imageUrl}" alt="${item.name}" class="item-img">` : `<div class="item-img"><i class="fas fa-image fa-2x"></i></div>`;

  return `
    <div class="item-card">
      ${imageHtml}
      <div class="item-content">
        <div class="badge-wrapper">
          <span class="badge ${item.status === 'active' ? item.type : item.status}">
            ${item.status === 'active' ? item.type : item.status}
          </span>
        </div>
        <h3 class="item-title">${item.name}</h3>
        <p class="item-desc">${item.description}</p>
        <div class="item-meta">
          <span><i class="fas fa-map-marker-alt"></i> ${item.location}</span>
          <span><i class="fas fa-calendar-alt"></i> ${new Date(item.date).toLocaleDateString()}</span>
          <span><i class="fas fa-user"></i> ${item.postedBy.fullName}</span>
        </div>
        <div class="item-actions">
          ${actionsHtml}
        </div>
      </div>
    </div>
  `;
}

// Global actions
window.markAsFound = async (id) => {
  try {
    if(confirm('Are you sure you want to mark this item as resolved?')) {
      await apiCall(`/items/${id}/found`, { method: 'PUT' });
      alert('Item marked as resolved!');
      window.location.reload();
    }
  } catch (error) {
    alert(error.message);
  }
};

window.claimItem = async (id) => {
  try {
    if(confirm('Are you sure you want to claim this item? This will open a chat with the owner.')) {
      const res = await apiCall(`/items/${id}/claim`, { method: 'POST' });
      alert('Item claimed! Redirecting to chat...');
      window.location.href = 'chat.html';
    }
  } catch (error) {
    alert(error.message);
  }
};
