document.addEventListener('DOMContentLoaded', () => {
  if (!window.location.pathname.endsWith('profile.html')) return;

  loadProfile();
  loadMyItems();
});

async function loadProfile() {
  try {
    const user = await apiCall('/auth/profile');
    const detailsContainer = document.getElementById('profileDetails');
    
    detailsContainer.innerHTML = `
      <h2>${user.fullName}</h2>
      <p><i class="fas fa-id-card"></i> USN: ${user.usn}</p>
      <p><i class="fas fa-envelope"></i> ${user.email}</p>
      <p><i class="fas fa-university"></i> ${user.department} - ${user.yearSem}</p>
      <p><i class="fas fa-calendar"></i> Member since: ${new Date(user.createdAt).toLocaleDateString()}</p>
    `;
  } catch (error) {
    console.error('Failed to load profile:', error);
  }
}

async function loadMyItems() {
  try {
    const items = await apiCall('/items'); // We'll filter on client for simplicity, though better done on backend
    const myItems = items.filter(item => item.postedBy._id === currentUser.id);
    
    const container = document.getElementById('myItemsGrid');
    if (myItems.length === 0) {
      container.innerHTML = '<p style="color: var(--text-muted); grid-column: 1 / -1;">You haven\'t posted any items yet.</p>';
      return;
    }

    container.innerHTML = myItems.map(item => generateItemCard(item, currentUser.id, false)).join('');
  } catch (error) {
    console.error('Failed to load my items:', error);
  }
}
