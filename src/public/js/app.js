// src/public/js/app.js
console.log('✅ app.js cargado');

const api = {
  signUp: '/api/auth/signUp',
  signIn: '/api/auth/signIn',
  me: '/api/users/me',
  users: '/api/users'
};

// 🔸 Logout (navbar)
document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'btn-logout') {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('roles');
    location.href = '/signIn';
  }
});

document.addEventListener('DOMContentLoaded', () => {
  // ========= SIGNIN =========
  const signInForm = document.getElementById('form-signin');
  if (signInForm) {
    console.log('🟦 form-signin detectado');
    signInForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('msg');
      msg.textContent = '';

      const email = document.getElementById('email')?.value.trim();
      const password = document.getElementById('password')?.value;

      if (!email || !password) {
        msg.textContent = 'Completa email y password';
        return;
      }

      try {
        console.log('POST /api/auth/signIn');
        const res = await fetch(api.signIn, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const text = await res.text();
        console.log('SignIn status:', res.status);

        if (!res.ok) {
          let data;
          try { data = JSON.parse(text); } catch { data = {}; }
          msg.textContent = data.message || 'Credenciales inválidas';
          return;
        }

        // Si llega HTML en vez de JSON => error en backend o router
        if (text.trim().startsWith('<')) {
          console.error('❌ Respuesta inesperada (HTML):', text.slice(0, 80));
          msg.textContent = 'Error en la respuesta del servidor';
          return;
        }

        const { token } = JSON.parse(text);
        console.log('Token recibido:', token?.slice(0, 20) + '...');
        sessionStorage.setItem('token', token);

        // Consulta perfil para ver roles
        const meRes = await fetch(api.me, {
          headers: { Authorization: 'Bearer ' + token }
        });
        const me = await meRes.json();
        const roles = me.roles || [];
        sessionStorage.setItem('roles', JSON.stringify(roles));

        location.href = roles.includes('admin') ? '/admin' : '/dashboard';
      } catch (err) {
        console.error('Error al iniciar sesión:', err);
        msg.textContent = 'Error de red o servidor';
      }
    });
  }

  // ========= SIGNUP =========
  const signUpForm = document.getElementById('form-signup');
  if (signUpForm) {
    signUpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('msg');
      msg.textContent = '';

      const body = {
        name: document.getElementById('name')?.value.trim(),
        lastName: document.getElementById('lastName')?.value.trim(),
        phoneNumber: document.getElementById('phoneNumber')?.value.trim(),
        birthdate: document.getElementById('birthdate')?.value,
        email: document.getElementById('email')?.value.trim(),
        password: document.getElementById('password')?.value
      };

      try {
        console.log('POST /api/auth/signUp');
        const res = await fetch(api.signUp, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        const text = await res.text();
        if (!res.ok) {
          let data;
          try { data = JSON.parse(text); } catch { data = {}; }
          msg.textContent = data.message || 'Error al registrar';
          return;
        }

        msg.classList.remove('red-text');
        msg.classList.add('green-text');
        msg.textContent = '✅ Usuario creado. Ahora inicia sesión.';
        setTimeout(() => location.href = '/signIn', 800);
      } catch (err) {
        console.error('Error en registro:', err);
        msg.textContent = 'Error de red o servidor';
      }
    });
  }
});
