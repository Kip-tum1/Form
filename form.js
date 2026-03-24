const $ = id => document.getElementById(id);

  function setGroup(id, state, message, isError = true) {
    const grp = $(`grp-${id}`);
    const msg = $(`msg-${id}`);
    const icon = $(`icon-${id}`);

    grp.classList.remove('valid', 'invalid');
    msg.className = 'msg hidden';
    if (icon) icon.textContent = '';

    if (state === 'valid') {
      grp.classList.add('valid');
      if (icon) icon.textContent = '✓';
    } else if (state === 'invalid') {
      grp.classList.add('invalid');
      if (icon) icon.textContent = '✕';
      msg.textContent = message;
      msg.className = `msg ${isError ? 'error' : 'hint'}`;
    }
  }

  function clearGroup(id) {
    const grp = $(`grp-${id}`);
    const msg = $(`msg-${id}`);
    const icon = $(`icon-${id}`);
    grp.classList.remove('valid', 'invalid');
    msg.className = 'msg hidden';
    if (icon) icon.textContent = '';
  }

  /* ── Validators ── */
  function validateName(val) {
    if (!val.trim()) return { ok: false, msg: 'Full name is required.' };
    if (val.trim().length < 2) return { ok: false, msg: 'Name must be at least 2 characters.' };
    if (!/^[A-Za-z\s'\-]+$/.test(val.trim())) return { ok: false, msg: 'Name may only contain letters, spaces, hyphens, or apostrophes.' };
    return { ok: true };
  }

  function validateEmail(val) {
    if (!val.trim()) return { ok: false, msg: 'Email address is required.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())) return { ok: false, msg: 'Please enter a valid email address.' };
    return { ok: true };
  }

  function validatePhone(val) {
    const clean = val.replace(/[\s\-()]/g, '');
    if (!clean) return { ok: false, msg: 'Phone number is required.' };
    if (!/^\+?[0-9]{7,15}$/.test(clean)) return { ok: false, msg: 'Enter a valid phone number (7–15 digits).' };
    return { ok: true };
  }

  function validatePassword(val) {
    if (!val) return { ok: false, msg: 'Password is required.' };
    if (val.length < 8) return { ok: false, msg: 'Password must be at least 8 characters.' };
    if (!/[A-Z]/.test(val)) return { ok: false, msg: 'Include at least one uppercase letter.' };
    if (!/[0-9]/.test(val)) return { ok: false, msg: 'Include at least one number.' };
    if (!/[^A-Za-z0-9]/.test(val)) return { ok: false, msg: 'Include at least one special character (e.g. @, #, !).' };
    return { ok: true };
  }

  function validateConfirm(val) {
    const pw = $('password').value;
    if (!val) return { ok: false, msg: 'Please confirm your password.' };
    if (val !== pw) return { ok: false, msg: 'Passwords do not match.' };
    return { ok: true };
  }

  /* ── Password strength ── */
  const bars = [$('sb1'), $('sb2'), $('sb3'), $('sb4')];
  const strengthColors = ['#e74c3c', '#e67e22', '#f1c40f', '#2a6b4f'];
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

  function calcStrength(val) {
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    return score;
  }

  function updateStrength(val) {
    const score = val ? calcStrength(val) : 0;
    const label = $('strengthLabel');
    bars.forEach((b, i) => {
      b.style.background = i < score ? strengthColors[score - 1] : 'var(--border)';
    });
    if (!val) { label.textContent = 'Enter a password'; label.style.color = 'var(--muted)'; return; }
    label.textContent = strengthLabels[score - 1] || 'Very weak';
    label.style.color = strengthColors[score - 1] || '#e74c3c';
  }

  /* ── Attach real-time events ── */
  function attachField(id, validator) {
    const input = $(id);

    input.addEventListener('input', () => {
      const result = validator(input.value);
      if (input.value === '') { clearGroup(id); return; }
      result.ok ? setGroup(id, 'valid') : setGroup(id, 'invalid', result.msg);
    });

    input.addEventListener('blur', () => {
      if (!input.value) { setGroup(id, 'invalid', validator('').msg); return; }
      const result = validator(input.value);
      result.ok ? setGroup(id, 'valid') : setGroup(id, 'invalid', result.msg);
    });

    input.addEventListener('focus', () => {
      if ($(`grp-${id}`).classList.contains('invalid')) clearGroup(id);
    });
  }

  attachField('name',    validateName);
  attachField('email',   validateEmail);
  attachField('phone',   validatePhone);
  attachField('confirm', validateConfirm);

  /* Password has extra strength bar logic */
  const pwInput = $('password');
  pwInput.addEventListener('input', () => {
    updateStrength(pwInput.value);
    const result = validatePassword(pwInput.value);
    if (pwInput.value === '') { clearGroup('password'); return; }
    result.ok ? setGroup('password', 'valid') : setGroup('password', 'invalid', result.msg);
    // Re-validate confirm if already touched
    const cv = $('confirm').value;
    if (cv) {
      const cr = validateConfirm(cv);
      cr.ok ? setGroup('confirm', 'valid') : setGroup('confirm', 'invalid', cr.msg);
    }
  });
  pwInput.addEventListener('blur', () => {
    const result = validatePassword(pwInput.value);
    if (!pwInput.value) { setGroup('password', 'invalid', result.msg); return; }
    result.ok ? setGroup('password', 'valid') : setGroup('password', 'invalid', result.msg);
  });
  pwInput.addEventListener('focus', () => {
    if ($('grp-password').classList.contains('invalid')) clearGroup('password');
  });

  /* ── Password show/hide toggle ── */
  $('pwToggle').addEventListener('click', () => {
    const pw = $('password');
    const icon = $('eyeIcon');
    if (pw.type === 'password') {
      pw.type = 'text';
      icon.innerHTML = `
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>`;
    } else {
      pw.type = 'password';
      icon.innerHTML = `
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>`;
    }
  });

  /* ── Submit ── */
  $('regForm').addEventListener('submit', e => {
    e.preventDefault();

    const fields = [
      { id: 'name',     fn: validateName },
      { id: 'email',    fn: validateEmail },
      { id: 'phone',    fn: validatePhone },
      { id: 'password', fn: validatePassword },
      { id: 'confirm',  fn: validateConfirm },
    ];

    let allValid = true;
    fields.forEach(({ id, fn }) => {
      const val = $(id).value;
      const result = fn(val);
      if (result.ok) {
        setGroup(id, 'valid');
      } else {
        setGroup(id, 'invalid', result.msg);
        allValid = false;
      }
    });

    if (!allValid) {
      // Shake the button
      const btn = $('submitBtn');
      btn.style.animation = 'none';
      btn.style.transform = 'translateX(0)';
      void btn.offsetWidth; // reflow
      btn.style.animation = 'shake 0.4s ease';
      return;
    }

    // Ripple effect
    const btn = $('submitBtn');
    const circle = document.createElement('span');
    circle.className = 'ripple';
    const rect = btn.getBoundingClientRect();
    circle.style.width = circle.style.height = Math.max(rect.width, rect.height) + 'px';
    circle.style.left = '50%'; circle.style.top = '50%';
    circle.style.marginLeft = circle.style.marginTop = `-${Math.max(rect.width, rect.height) / 2}px`;
    btn.appendChild(circle);

    setTimeout(() => {
      $('formView').style.display = 'none';
      const sv = $('successView');
      sv.classList.add('show');
    }, 400);
  });

  /* ── Reset ── */
  $('resetBtn').addEventListener('click', () => {
    $('regForm').reset();
    ['name','email','phone','password','confirm'].forEach(clearGroup);
    updateStrength('');
    $('successView').classList.remove('show');
    $('formView').style.display = '';
  });

  /* Shake keyframe injected via JS */
  const style = document.createElement('style');
  style.textContent = `@keyframes shake {
    0%,100%{transform:translateX(0)}
    20%{transform:translateX(-6px)}
    40%{transform:translateX(6px)}
    60%{transform:translateX(-4px)}
    80%{transform:translateX(4px)}
  }`;
  document.head.appendChild(style);

  <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
     <link rel="stylesheet" href="form.css">
    <title>Registration Form</title>
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet"/>
</head>
<body>
    <div class="card">
        <div class="card-stripe"></div>

    <!-- FORM VIEW -->
     <div class="card-body" id="formView">
        <div class="card-header">
            <h1>Create Account</h1>
            <p>Fill in the details below to get started.</p>
        </div>
        
        <form id="regForm" novalidate autocomplete="off">
        <!-- Name -->
        <div class="form-group" id="grp-name">
            <label for="name">Full Name</label>
            <div class="input-wrap">
                <input type="text" id="name" placeholder="e.g. Jane Doe" />
                <span class="status-icon" id="icon-name"></span>
            </div>
            <div class="msg hidden" id="msg-name"></div>
        </div>

      <!-- Email -->
      <div class="form-group" id="grp-email">
        <label for="email">Email Address</label>
        <div class="input-wrap">
          <input type="email" id="email" placeholder="you@example.com" />
          <span class="status-icon" id="icon-email"></span>
        </div>
        <div class="msg hidden" id="msg-email"></div>
      </div>

      <!-- Phone -->
      <div class="form-group" id="grp-phone">
        <label for="phone">Phone Number
          <span class="label-hint">e.g. +254 7XX XXX XXX</span>
        </label>
        <div class="input-wrap">
          <input type="tel" id="phone" placeholder="+254 700 000 000" />
          <span class="status-icon" id="icon-phone"></span>
        </div>
        <div class="msg hidden" id="msg-phone"></div>
      </div>

      <!-- Password -->
      <div class="form-group" id="grp-password">
        <label for="password">Password</label>
        <div class="input-wrap">
          <input type="password" id="password" placeholder="At least 8 characters" />
          <button type="button" class="pw-toggle" id="pwToggle" aria-label="Toggle password visibility">
            <svg id="eyeIcon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none"
              viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
        <div class="strength-bar">
          <span id="sb1"></span>
          <span id="sb2"></span>
          <span id="sb3"></span>
          <span id="sb4"></span>
        </div>
        <div class="strength-label" id="strengthLabel">Enter a password</div>
        <div class="msg hidden" id="msg-password"></div>
      </div>

      <!-- Confirm Password -->
      <div class="form-group" id="grp-confirm">
        <label for="confirm">Confirm Password</label>
        <div class="input-wrap">
          <input type="password" id="confirm" placeholder="Repeat your password" />
          <span class="status-icon" id="icon-confirm"></span>
        </div>
        <div class="msg hidden" id="msg-confirm"></div>
      </div>

      <button type="submit" class="btn-submit" id="submitBtn">Create Account</button>
    </form>

    <div class="divider"></div>
    <p class="form-footer">Already have an account? <a href="#">Sign in</a></p>
  </div>

  <!-- SUCCESS VIEW -->
  <div class="success-overlay" id="successView">
    <div class="success-icon">
      <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
    </div>
    <h2>You're all set!</h2>
    <p>Your account has been created successfully. Welcome aboard.</p>
    <button class="btn-reset" id="resetBtn">← Back to form</button>
  </div>
</div>
<script src="form.js"></script>
</body>
</html>