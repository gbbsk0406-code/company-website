// ===== Navigation =====
const navbar = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');

function updateNavbar() {
  const isHero = document.querySelector('.hero') || document.querySelector('.page-hero') || document.querySelector('.contact-hero');
  const scrolled = window.scrollY > 20;
  if (scrolled) {
    navbar.classList.add('scrolled');
    navbar.classList.remove('on-dark');
  } else if (isHero) {
    navbar.classList.remove('scrolled');
    navbar.classList.add('on-dark');
  }
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

if (hamburger) {
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', open);
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    }
  });
}

// Active nav link
const path = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .mobile-menu a[href]').forEach(a => {
  const href = a.getAttribute('href');
  if (href === path || (path === '' && href === 'index.html')) {
    a.classList.add('active');
  }
});

// ===== Scroll Reveal =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-up, .fade-in, .slide-left, .slide-right, .stagger').forEach(el => {
  revealObserver.observe(el);
});

// ===== Counter Animation =====
function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const duration = 2000;
  const start = performance.now();
  const isFloat = target % 1 !== 0;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = isFloat ? (eased * target).toFixed(1) : Math.round(eased * target);
    el.textContent = prefix + value + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-target]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.stats-grid').forEach(el => counterObserver.observe(el));

// ===== Hero scroll =====
const scrollHint = document.querySelector('.hero-scroll');
if (scrollHint) {
  scrollHint.addEventListener('click', () => {
    const next = document.querySelector('.hero')?.nextElementSibling;
    if (next) next.scrollIntoView({ behavior: 'smooth' });
  });
}

// ===== Contact Form Validation =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const rules = {
    name:    { required: true, minLen: 2, msg: 'お名前を2文字以上でご入力ください' },
    company: { required: false },
    email:   { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: '有効なメールアドレスをご入力ください' },
    phone:   { required: false, pattern: /^[0-9\-\+\(\)\s]*$/, msg: '電話番号の形式が正しくありません' },
    subject: { required: true, msg: 'お問い合わせ種別を選択してください' },
    message: { required: true, minLen: 10, msg: 'お問い合わせ内容を10文字以上でご入力ください' },
  };

  function validateField(name, value) {
    const rule = rules[name];
    if (!rule) return '';
    if (rule.required && !value.trim()) return rule.msg || 'この項目は必須です';
    if (value.trim() && rule.minLen && value.trim().length < rule.minLen) return rule.msg;
    if (value.trim() && rule.pattern && !rule.pattern.test(value)) return rule.msg;
    return '';
  }

  function showError(fieldName, msg) {
    const field = contactForm.querySelector(`[name="${fieldName}"]`);
    const errEl = contactForm.querySelector(`[data-error="${fieldName}"]`);
    if (field) field.classList.toggle('error', !!msg);
    if (errEl) errEl.textContent = msg;
  }

  contactForm.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', () => {
      showError(field.name, validateField(field.name, field.value));
    });
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) {
        showError(field.name, validateField(field.name, field.value));
      }
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(rules).forEach(name => {
      const field = contactForm.querySelector(`[name="${name}"]`);
      if (!field) return;
      const err = validateField(name, field.value);
      showError(name, err);
      if (err) valid = false;
    });

    if (!valid) {
      const firstError = contactForm.querySelector('.error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const btn = contactForm.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.textContent = '送信中…';

    setTimeout(() => {
      contactForm.style.display = 'none';
      const success = document.getElementById('formSuccess');
      if (success) {
        success.classList.add('show');
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 1200);
  });
}
