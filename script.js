// Плавный скролл к секциям при клике (если добавите ссылки в меню в будущем)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Profile editor logic
const editBtn = document.getElementById('edit-profile-btn');
const modal = document.getElementById('editor-modal');
const profileForm = document.getElementById('profile-form');
const btnCancel = document.getElementById('btn-cancel');

// helper: find element safely
function $(id) { return document.getElementById(id); }

// Avatar preview element management
function ensureAvatarPreview() {
  const modalContent = modal.querySelector('.modal-content');
  let preview = modalContent.querySelector('#avatar-preview');
  if (!preview) {
    preview = document.createElement('img');
    preview.id = 'avatar-preview';
    preview.alt = 'Preview';
    preview.style.width = '92px';
    preview.style.height = '92px';
    preview.style.objectFit = 'cover';
    preview.style.borderRadius = '50%';
    preview.style.display = 'block';
    preview.style.margin = '0 auto 12px';
    modalContent.insertBefore(preview, modalContent.querySelector('form'));
  }
  return preview;
}

function setAvatarPreview(src) {
  const preview = ensureAvatarPreview();
  if (!src) {
    preview.src = '';
    preview.style.opacity = '0.35';
    return;
  }
  // try loading to check validity
  const img = new Image();
  img.onload = () => {
    preview.src = src;
    preview.style.opacity = '1';
    $('input-avatar').classList.remove('invalid');
  };
  img.onerror = () => {
    preview.src = src; // still show broken link icon
    preview.style.opacity = '0.35';
    $('input-avatar').classList.add('invalid');
  };
  img.src = src;
}

function getProfileFromDOM() {
  const profile = {};
  profile.name = $('profile-name') ? $('profile-name').textContent.trim() : '';
  profile.subtitle = $('profile-subtitle') ? $('profile-subtitle').textContent.trim() : '';
  profile.avatar = $('profile-avatar') ? $('profile-avatar').src : '';
  profile.about = $('profile-about') ? $('profile-about').innerHTML : '';
  try { profile.email = $('contact-email') ? $('contact-email').getAttribute('href').replace('mailto:','') : ''; } catch(e){ profile.email = ''; }
  try { profile.telegram = $('contact-telegram') ? $('contact-telegram').getAttribute('href') : ''; } catch(e){ profile.telegram = ''; }
  try { profile.phone = $('contact-phone') ? $('contact-phone').getAttribute('href').replace('tel:','') : ''; } catch(e){ profile.phone = ''; }
  return profile;
}

function applyProfile(profile) {
  if (profile.name) document.getElementById('profile-name').textContent = profile.name;
  if (profile.subtitle) document.getElementById('profile-subtitle').textContent = profile.subtitle;
  if (profile.avatar) document.getElementById('profile-avatar').src = profile.avatar;
  if (profile.about) document.getElementById('profile-about').innerHTML = profile.about;
  if (profile.email) {
    const el = document.getElementById('contact-email');
    el.href = 'mailto:' + profile.email;
    el.textContent = '📧 ' + profile.email;
  }
  if (profile.telegram) {
    const el = document.getElementById('contact-telegram');
    // allow either @handle or full url
    if (profile.telegram.startsWith('@')) {
      el.href = 'https://t.me/' + profile.telegram.replace('@','');
      el.textContent = '✈️ ' + profile.telegram;
    } else if (profile.telegram.startsWith('http')) {
      el.href = profile.telegram;
      el.textContent = '✈️ ' + profile.telegram.replace(/https?:\/\/(www\.)?/,'');
    } else {
      el.href = 'https://t.me/' + profile.telegram;
      el.textContent = '✈️ ' + profile.telegram;
    }
  }
  if (profile.phone) {
    const el = document.getElementById('contact-phone');
    el.href = 'tel:' + profile.phone.replace(/[^+0-9]/g,'');
    el.textContent = '📱 ' + profile.phone;
  }
}

function openEditor() {
  // fill inputs from saved profile or DOM
  const saved = JSON.parse(localStorage.getItem('profile') || 'null');
  const profile = saved || getProfileFromDOM();
  document.getElementById('input-name').value = profile.name || '';
  document.getElementById('input-subtitle').value = profile.subtitle || '';
  document.getElementById('input-avatar').value = profile.avatar || '';
  document.getElementById('input-about').value = profile.about ? profile.about.replace(/<br>/g,'\n') : '';
  document.getElementById('input-email').value = profile.email || '';
  // show raw telegram value (either @handle or link)
  document.getElementById('input-telegram').value = profile.telegram || '';
  document.getElementById('input-phone').value = profile.phone || '';
  // show avatar preview
  setAvatarPreview(profile.avatar || '');
  modal.setAttribute('aria-hidden','false');
}

function closeEditor() {
  modal.setAttribute('aria-hidden','true');
}

editBtn.addEventListener('click', openEditor);
btnCancel.addEventListener('click', closeEditor);

// live preview & validation on avatar URL change
const avatarInput = document.getElementById('input-avatar');
if (avatarInput) {
  avatarInput.addEventListener('input', (e) => {
    const url = e.target.value.trim();
    setAvatarPreview(url);
  });
}

profileForm.addEventListener('submit', function(e){
  e.preventDefault();
  const profile = {
    name: document.getElementById('input-name').value.trim(),
    subtitle: document.getElementById('input-subtitle').value.trim(),
    avatar: document.getElementById('input-avatar').value.trim(),
    about: document.getElementById('input-about').value.trim().replace(/\n/g,'<br>'),
    email: document.getElementById('input-email').value.trim(),
    telegram: document.getElementById('input-telegram').value.trim(),
    phone: document.getElementById('input-phone').value.trim()
  };

  // basic avatar URL check (must be empty or start with http(s))
  if (profile.avatar && !/^https?:\/\//i.test(profile.avatar)) {
    alert('Пожалуйста, укажите корректную ссылку на изображение, начинающуюся с http:// или https://');
    return;
  }

  applyProfile(profile);
  localStorage.setItem('profile', JSON.stringify(profile));
  closeEditor();
});

// Apply saved profile on load
document.addEventListener('DOMContentLoaded', () => {
  const saved = JSON.parse(localStorage.getItem('profile') || 'null');
  if (saved) applyProfile(saved);
});
