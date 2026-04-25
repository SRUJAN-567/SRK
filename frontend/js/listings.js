document.addEventListener('DOMContentLoaded', () => {
  if (!window.location.pathname.endsWith('listings.html')) return;

  loadListings();

  // Modal logic
  const modal = document.getElementById('postModal');
  const btn = document.getElementById('newPostBtn');
  const span = document.getElementsByClassName('close-modal')[0];

  btn.onclick = () => modal.classList.add('active');
  span.onclick = () => modal.classList.remove('active');
  window.onclick = (event) => {
    if (event.target == modal) {
      modal.classList.remove('active');
    }
  }

  // Handle Post form
  document.getElementById('postForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('type', document.getElementById('postType').value);
    formData.append('name', document.getElementById('postName').value);
    formData.append('description', document.getElementById('postDesc').value);
    formData.append('location', document.getElementById('postLocation').value);
    formData.append('date', document.getElementById('postDate').value);
    
    const imageFile = document.getElementById('postImage').files[0];
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      await apiCall('/items', {
        method: 'POST',
        body: formData
      });
      alert('Item posted successfully!');
      modal.classList.remove('active');
      e.target.reset();
      loadListings();
    } catch (error) {
      alert(error.message);
    }
  });

  // Filters
  const filterBtns = document.querySelectorAll('.tab-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      loadListings(e.target.dataset.type);
    });
  });
});

async function loadListings(type = 'all') {
  try {
    let url = '/items';
    if (type !== 'all') {
      url += `?type=${type}`;
    }
    
    const items = await apiCall(url);
    const container = document.getElementById('allListingsGrid');
    
    if (items.length === 0) {
      container.innerHTML = '<p style="color: var(--text-muted); grid-column: 1 / -1;">No listings available.</p>';
      return;
    }

    container.innerHTML = items.map(item => generateItemCard(item, currentUser.id)).join('');
  } catch (error) {
    console.error('Failed to load listings:', error);
  }
}
