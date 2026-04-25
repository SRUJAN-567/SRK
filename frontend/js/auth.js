document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  
  if (!loginForm || !registerForm) return;

  const showRegister = document.getElementById('showRegister');
  const showLogin = document.getElementById('showLogin');
  const loginWrapper = document.getElementById('loginWrapper');
  const registerWrapper = document.getElementById('registerWrapper');

  // Toggle Forms
  showRegister.addEventListener('click', () => {
    loginWrapper.classList.add('hidden');
    registerWrapper.classList.remove('hidden');
  });

  showLogin.addEventListener('click', () => {
    registerWrapper.classList.add('hidden');
    loginWrapper.classList.remove('hidden');
  });

  // Login
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
      const data = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({
        id: data._id,
        fullName: data.fullName,
        email: data.email,
        usn: data.usn
      }));

      window.location.href = 'dashboard.html';
    } catch (error) {
      alert(error.message);
    }
  });

  // Register
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const usn = document.getElementById('regUsn').value;
    const department = document.getElementById('regDept').value;
    const yearSem = document.getElementById('regYear').value;
    const password = document.getElementById('regPassword').value;

    try {
      const data = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, usn, department, yearSem, password })
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({
        id: data._id,
        fullName: data.fullName,
        email: data.email,
        usn: data.usn
      }));

      window.location.href = 'dashboard.html';
    } catch (error) {
      alert(error.message);
    }
  });
});
