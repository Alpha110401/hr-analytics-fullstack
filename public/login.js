// Client login submit handler
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorBox = document.getElementById('login-error-msg');
  
  errorBox.style.display = 'none';

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      // Login successful, redirect to Dashboard
      window.location.href = '/index.html';
    } else {
      // Show server returned validation error
      errorBox.innerText = data.error || 'Failed to authenticate.';
      errorBox.style.display = 'block';
    }
  } catch (error) {
    console.error('Login request failed:', error);
    errorBox.innerText = 'Network error. Please try again.';
    errorBox.style.display = 'block';
  }
});

// Initialize Lucide icons if any
if (typeof lucide !== 'undefined') {
  lucide.createIcons();
}
