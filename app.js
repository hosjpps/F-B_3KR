// ===== DOM Elements =====
const contentDiv = document.getElementById('app-content');
const homeBtn = document.getElementById('home-btn');
const aboutBtn = document.getElementById('about-btn');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const menuToggle = document.getElementById('menu-toggle');

// ===== WebSocket (Практика 16) =====
const socket = io('http://localhost:3001');

// Статус подключения
socket.on('connect', () => {
  updateConnectionStatus(true);
  console.log('WebSocket: подключено');
});

socket.on('disconnect', () => {
  updateConnectionStatus(false);
  console.log('WebSocket: отключено');
});

function updateConnectionStatus(online) {
  const statusEl = document.getElementById('connection-status');
  const mobileStatus = document.getElementById('mobile-status');

  if (statusEl) {
    const dot = statusEl.querySelector('.status-dot');
    const text = statusEl.querySelector('span');
    dot.className = 'status-dot ' + (online ? 'online' : 'offline');
    text.textContent = online ? 'Онлайн' : 'Офлайн';
  }

  if (mobileStatus) {
    const dot = mobileStatus.querySelector('.status-dot');
    dot.className = 'status-dot ' + (online ? 'online' : 'offline');
  }
}

// Получение события от других клиентов (Практика 16)
socket.on('taskAdded', (task) => {
  console.log('Новая задача от сервера:', task);
  showToast('Новая заметка', task.text);
});

// ===== Toast уведомления =====
function showToast(title, body) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast-title">${escapeHtml(title)}</div>
    <div class="toast-body">${escapeHtml(body)}</div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('leaving');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== Mobile menu =====
menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  sidebarOverlay.classList.toggle('active');
});

sidebarOverlay.addEventListener('click', () => {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('active');
});

// ===== Navigation (App Shell — Практика 15) =====
function setActiveButton(activeId) {
  [homeBtn, aboutBtn].forEach(btn => btn.classList.remove('active'));
  document.getElementById(activeId).classList.add('active');
}

async function loadContent(page) {
  try {
    const response = await fetch(`/content/${page}.html`);
    const html = await response.text();
    contentDiv.innerHTML = html;

    if (page === 'home') {
      initNotes();
    }

    // Закрываем мобильное меню
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
  } catch (err) {
    contentDiv.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <h3>Ошибка загрузки</h3>
        <p>Не удалось загрузить страницу</p>
      </div>
    `;
    console.error(err);
  }
}

homeBtn.addEventListener('click', () => {
  setActiveButton('home-btn');
  loadContent('home');
});

aboutBtn.addEventListener('click', () => {
  setActiveButton('about-btn');
  loadContent('about');
});

// Загружаем главную при старте
loadContent('home');

// ===== Notes functionality (Практика 13 — localStorage) =====
function initNotes() {
  const form = document.getElementById('note-form');
  const input = document.getElementById('note-input');
  const list = document.getElementById('notes-list');
  const countEl = document.getElementById('note-count');

  function loadNotes() {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');

    if (countEl) {
      countEl.textContent = notes.length;
    }

    if (notes.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <h3>Пока пусто</h3>
          <p>Добавьте вашу первую заметку</p>
        </div>
      `;
      return;
    }

    list.innerHTML = notes.map((note, index) => `
      <li class="note-item" data-index="${index}">
        <div class="note-bullet"></div>
        <span class="note-text">${escapeHtml(typeof note === 'object' ? note.text : note)}</span>
        ${typeof note === 'object' && note.time ? `<span class="note-time">${note.time}</span>` : ''}
        <button class="note-delete" onclick="deleteNote(${index})" title="Удалить">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </li>
    `).join('');
  }

  function addNote(text) {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    const now = new Date();
    const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const newNote = { text, time, id: Date.now() };
    notes.push(newNote);
    localStorage.setItem('notes', JSON.stringify(notes));
    loadNotes();

    // Отправляем событие на сервер (Практика 16 — WebSocket)
    socket.emit('newTask', { text, timestamp: Date.now() });
  }

  // Делаем deleteNote глобальной
  window.deleteNote = function(index) {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    notes.splice(index, 1);
    localStorage.setItem('notes', JSON.stringify(notes));
    loadNotes();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (text) {
      addNote(text);
      input.value = '';
      input.focus();
    }
  });

  loadNotes();
}

// ===== Push-уведомления (Практика 16) =====
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// VAPID public key — замените на свой после генерации: npx web-push generate-vapid-keys
const VAPID_PUBLIC_KEY = 'BK3itRFWo_AR9MqOK7qymlU8rCBo49RdVbPTLUq9qwF-fG2MYfarQAsfkOvvgwcpWtcbsXXe3IDKpCYTFbnLQZI';

async function subscribeToPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });
    await fetch('http://localhost:3001/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription)
    });
    console.log('Push: подписка отправлена');
  } catch (err) {
    console.error('Push: ошибка подписки:', err);
  }
}

async function unsubscribeFromPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    await fetch('http://localhost:3001/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint })
    });
    await subscription.unsubscribe();
    console.log('Push: отписка выполнена');
  }
}

// ===== Service Worker Registration (Практика 13) =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      console.log('ServiceWorker: зарегистрирован, scope:', reg.scope);

      // Push-кнопки
      const enableBtn = document.getElementById('enable-push');
      const disableBtn = document.getElementById('disable-push');

      if (enableBtn && disableBtn) {
        const subscription = await reg.pushManager.getSubscription();
        if (subscription) {
          enableBtn.style.display = 'none';
          disableBtn.style.display = 'flex';
        }

        enableBtn.addEventListener('click', async () => {
          if (Notification.permission === 'denied') {
            alert('Уведомления запрещены в настройках браузера.');
            return;
          }
          if (Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
              alert('Необходимо разрешить уведомления.');
              return;
            }
          }
          await subscribeToPush();
          enableBtn.style.display = 'none';
          disableBtn.style.display = 'flex';
        });

        disableBtn.addEventListener('click', async () => {
          await unsubscribeFromPush();
          disableBtn.style.display = 'none';
          enableBtn.style.display = 'flex';
        });
      }
    } catch (err) {
      console.error('ServiceWorker: ошибка регистрации:', err);
    }
  });
}
