/**
 * RAWR! XD - SCENE / Y2K COUPLE'S WISHLIST SPA
 * Features:
 *  - Glitter Canvas Background with physics/sparkles
 *  - Procedural 8-bit Synth Audio (SFX + MySpace BGM)
 *  - Base64 & Direct URL image support with local compression
 *  - URL Hash Sync (#list=...) for instant link sharing
 *  - Native HTML5 Polaroid / Story snapshot generator with download
 *  - Dynamic LocalStorage persistence
 */

(function () {
  'use strict';

  // --- Constantes & Estado Inicial ---
  const STORAGE_KEY = 'scene_wishlist_couple_data_v1';
  const SFX_STORAGE_KEY = 'scene_wishlist_sfx_v1';

  // Colección de deseos demo por defecto con vibra Scene 2008
  const DEFAULT_ITEMS = [
    {
      id: 'demo-1',
      title: 'Botas de Plataforma Demonia Sinister',
      detail: 'Talla 38 o 39, hebillas de calavera cromadas. ¡Para ir a conciertos juntos y medir 1.90m! x3',
      category: 'Ropa & Zapatos',
      priority: 'Ultra Necesario (Must Have!)',
      imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
      link: 'https://demoniacult.com',
      completed: false,
      createdAt: Date.now() - 3600000 * 24
    },
    {
      id: 'demo-2',
      title: 'Cámara Digital Compacta Y2K (Sony CyberShot)',
      detail: 'Con sensor CCD para sacar fotos quemadas con flash en el espejo para nuestro MySpace ★',
      category: 'Tech & Retro',
      priority: 'Me Haría Muy Feliz',
      imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
      link: 'https://ebay.com',
      completed: true,
      createdAt: Date.now() - 3600000 * 12
    },
    {
      id: 'demo-3',
      title: 'Cinturón Doble Tachuelas & Pirámides',
      detail: 'Color fucsia neón con tachuelas negras mates. Talla M.',
      category: 'Accesorios & Joyería',
      priority: 'Ultra Necesario (Must Have!)',
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
      link: '',
      completed: false,
      createdAt: Date.now() - 3600000 * 6
    },
    {
      id: 'demo-4',
      title: 'Tinte de Pelo Manic Panic Hot Hot Pink & Cotton Candy',
      detail: '¡Doble pack para hacernos mechas de mapache (coontails) juntos en casa el viernes! XD',
      category: 'Maquillaje & Pelu',
      priority: 'Capricho Emo',
      imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
      link: 'https://manicpanic.com',
      completed: false,
      createdAt: Date.now() - 3600000 * 2
    }
  ];

  let state = {
    coupleTitle: "♥ Vicky & Alex's Wishlist ♥",
    coupleSubtitle: "“i love u more than studded belts, monster energy & black eyeliner x3”",
    items: [],
    filter: 'all',
    searchQuery: '',
    sfxEnabled: true,
    bgmPlaying: false
  };

  // --- Elementos del DOM ---
  const coupleTitleEl = document.getElementById('coupleTitle');
  const coupleSubtitleEl = document.getElementById('coupleSubtitle');
  const editTitleBtn = document.getElementById('editTitleBtn');
  const statTotalCountEl = document.getElementById('statTotalCount');
  const statCompletedCountEl = document.getElementById('statCompletedCount');
  const countAllEl = document.getElementById('countAll');
  const countPendingEl = document.getElementById('countPending');
  const countCompletedEl = document.getElementById('countCompleted');
  const wishlistGridEl = document.getElementById('wishlistGrid');
  const emptyStateEl = document.getElementById('emptyState');
  const searchInputEl = document.getElementById('searchInput');

  // Modales
  const itemModalOverlay = document.getElementById('itemModalOverlay');
  const openModalBtn = document.getElementById('openModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  const wishForm = document.getElementById('wishForm');
  const editItemIdInput = document.getElementById('editItemId');
  const itemNameInput = document.getElementById('itemName');
  const itemDetailInput = document.getElementById('itemDetail');
  const itemCategoryInput = document.getElementById('itemCategory');
  const itemPriorityInput = document.getElementById('itemPriority');
  const itemLinkInput = document.getElementById('itemLink');

  // Imagen Tabs en Modal
  const tabUploadBtn = document.getElementById('tabUploadBtn');
  const tabUrlBtn = document.getElementById('tabUrlBtn');
  const tabUploadContent = document.getElementById('tabUploadContent');
  const tabUrlContent = document.getElementById('tabUrlContent');
  const itemFileInput = document.getElementById('itemFileInput');
  const itemUrlInput = document.getElementById('itemUrlInput');
  const imagePreviewImg = document.getElementById('imagePreviewImg');
  const imagePreviewPlaceholder = document.getElementById('imagePreviewPlaceholder');
  const removeImgBtn = document.getElementById('removeImgBtn');

  // Modal Polaroid / Historia
  const polaroidModalOverlay = document.getElementById('polaroidModalOverlay');
  const openPolaroidModalBtn = document.getElementById('openPolaroidModalBtn');
  const closePolaroidModalBtn = document.getElementById('closePolaroidModalBtn');
  const closePolaroidBtn2 = document.getElementById('closePolaroidBtn2');
  const polaroidCanvas = document.getElementById('polaroidCanvas');
  const downloadSnapshotBtn = document.getElementById('downloadSnapshotBtn');
  const nativeShareImgBtn = document.getElementById('nativeShareImgBtn');

  // Botones Generales
  const shareLinkBtn = document.getElementById('shareLinkBtn');
  const resetDemoBtn = document.getElementById('resetDemoBtn');
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxStatusEl = document.getElementById('sfxStatus');
  const sceneToastEl = document.getElementById('sceneToast');
  const toastTextEl = document.getElementById('toastText');

  // Reproductor BGM 8-bit
  const bgmToggleBtn = document.getElementById('bgmToggleBtn');
  const trackProgressEl = document.getElementById('trackProgress');
  const trackTimeDisplayEl = document.getElementById('trackTimeDisplay');
  const myspacePlayerWidget = document.querySelector('.myspace-player-widget');

  let currentWorkingImageBase64 = '';

  // ==========================================================================
  // WEB AUDIO SYNTHESIZER (RETRO SFX & CHIPTUNE BGM SIN ARCHIVOS EXTERNOS)
  // ==========================================================================
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(freq, type = 'square', duration = 0.1, gainVal = 0.15) {
    if (!state.sfxEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gainNode.gain.setValueAtTime(gainVal, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio sin interacción previa o no disponible
    }
  }

  function playSparkleSound() {
    if (!state.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => playTone(freq, 'triangle', 0.12, 0.12), idx * 60);
    });
  }

  function playSuccessSound() {
    if (!state.sfxEnabled) return;
    playTone(440, 'square', 0.08, 0.15);
    setTimeout(() => playTone(880, 'square', 0.15, 0.2), 90);
  }

  function playDeleteSound() {
    if (!state.sfxEnabled) return;
    playTone(300, 'sawtooth', 0.1, 0.15);
    setTimeout(() => playTone(180, 'sawtooth', 0.15, 0.15), 80);
  }

  // Chiptune BGM Loop Engine
  let bgmInterval = null;
  let bgmStep = 0;
  const melodyMelodic = [
    330, 0, 392, 440, 0, 493, 440, 392,
    330, 0, 293, 330, 0, 392, 330, 261,
    293, 0, 330, 392, 0, 440, 392, 330,
    261, 293, 330, 392, 493, 523, 440, 0
  ];

  function toggleBGM() {
    const ctx = getAudioContext();
    if (!state.bgmPlaying) {
      state.bgmPlaying = true;
      bgmToggleBtn.textContent = '⏸ PAUSE BGM';
      myspacePlayerWidget.classList.add('playing');
      showToast('♫ Reproduciendo Chiptune Scene 8-Bit...');
      bgmStep = 0;
      bgmInterval = setInterval(() => {
        const freq = melodyMelodic[bgmStep % melodyMelodic.length];
        if (freq > 0 && state.sfxEnabled) {
          playTone(freq, 'pulse' in ctx ? 'pulse' : 'square', 0.15, 0.08);
          // Línea de bajo complementaria
          if (bgmStep % 4 === 0) {
            playTone(freq / 2, 'triangle', 0.25, 0.1);
          }
        }
        bgmStep++;
        const pct = ((bgmStep % melodyMelodic.length) / melodyMelodic.length) * 100;
        trackProgressEl.style.width = pct + '%';
        const secs = Math.floor((bgmStep * 0.2) % 45);
        trackTimeDisplayEl.textContent = `0:${secs < 10 ? '0' : ''}${secs} / 0:45`;
      }, 200);
    } else {
      stopBGM();
    }
  }

  function stopBGM() {
    state.bgmPlaying = false;
    if (bgmInterval) {
      clearInterval(bgmInterval);
      bgmInterval = null;
    }
    bgmToggleBtn.textContent = '▶ PLAY BGM (8-BIT)';
    myspacePlayerWidget.classList.remove('playing');
  }

  // ==========================================================================
  // GLITTER & SPARKLES CANVAS BACKGROUND
  // ==========================================================================
  function initGlitterCanvas() {
    const canvas = document.getElementById('glitterCanvas');
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const sparkles = [];
    const count = 45;
    const colors = ['#ff1493', '#ff69b4', '#00ffff', '#ffffff', '#faff00'];

    for (let i = 0; i < count; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 4 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random(),
        speedAlpha: (Math.random() * 0.02 + 0.01) * (Math.random() > 0.5 ? 1 : -1),
        vy: Math.random() * 0.6 + 0.2,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.05
      });
    }

    function drawStar(cx, cy, spikes, outerRadius, innerRadius, color, alpha) {
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      const step = Math.PI / spikes;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);

      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      sparkles.forEach((s) => {
        s.y -= s.vy;
        if (s.y < -10) s.y = height + 10;
        s.alpha += s.speedAlpha;
        if (s.alpha > 1 || s.alpha < 0.1) s.speedAlpha *= -1;
        s.rotation += s.vRot;

        drawStar(s.x, s.y, 4, s.size * 2, s.size * 0.8, s.color, s.alpha);
      });

      requestAnimationFrame(animate);
    }
    animate();
  }

  // ==========================================================================
  // SERIALIZACIÓN & PERSISTENCIA (LOCALSTORAGE + URL HASH)
  // ==========================================================================
  function saveToLocalStorage() {
    const payload = {
      coupleTitle: state.coupleTitle,
      coupleSubtitle: state.coupleSubtitle,
      items: state.items
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }

  function loadFromStorageOrHash() {
    // 1. Cargar preferencia de SFX
    const savedSfx = localStorage.getItem(SFX_STORAGE_KEY);
    if (savedSfx !== null) {
      state.sfxEnabled = savedSfx === 'true';
      updateSfxUI();
    }

    // 2. Comprobar si hay hash en la URL (#list=...)
    let loadedFromHash = false;
    const hash = window.location.hash;
    if (hash && hash.startsWith('#list=')) {
      try {
        const rawB64 = hash.replace('#list=', '');
        const jsonStr = decodeURIComponent(escape(atob(rawB64)));
        const parsed = JSON.parse(jsonStr);
        if (parsed && Array.isArray(parsed.items)) {
          state.coupleTitle = parsed.coupleTitle || state.coupleTitle;
          state.coupleSubtitle = parsed.coupleSubtitle || state.coupleSubtitle;
          state.items = parsed.items;
          loadedFromHash = true;
          showToast('★ ¡Lista cargada mágicamente desde el enlace compartido! ★');
        }
      } catch (err) {
        console.error('Error parseando hash:', err);
      }
    }

    // 3. Si no hay hash, cargar de LocalStorage
    if (!loadedFromHash) {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          state.coupleTitle = parsed.coupleTitle || state.coupleTitle;
          state.coupleSubtitle = parsed.coupleSubtitle || state.coupleSubtitle;
          state.items = Array.isArray(parsed.items) ? parsed.items : DEFAULT_ITEMS;
        } catch (e) {
          state.items = [...DEFAULT_ITEMS];
        }
      } else {
        state.items = [...DEFAULT_ITEMS];
      }
    }

    renderCoupleHeader();
    renderWishlist();
  }

  function generateShareableHash() {
    const exportData = {
      coupleTitle: state.coupleTitle,
      coupleSubtitle: state.coupleSubtitle,
      items: state.items
    };
    const jsonStr = JSON.stringify(exportData);
    const b64 = btoa(unescape(encodeURIComponent(jsonStr)));
    return `#list=${b64}`;
  }

  function updateUrlHash(silent = false) {
    const newHash = generateShareableHash();
    if (silent) {
      window.history.replaceState(null, '', newHash);
    } else {
      window.location.hash = newHash;
    }
  }

  // ==========================================================================
  // RENDERIZADO & UI
  // ==========================================================================
  function renderCoupleHeader() {
    coupleTitleEl.textContent = state.coupleTitle;
    coupleSubtitleEl.textContent = state.coupleSubtitle;
  }

  function renderWishlist() {
    const filtered = state.items.filter((item) => {
      // Filtro de estado
      if (state.filter === 'pending' && item.completed) return false;
      if (state.filter === 'completed' && !item.completed) return false;

      // Filtro de búsqueda
      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase();
        const inTitle = (item.title || '').toLowerCase().includes(q);
        const inDetail = (item.detail || '').toLowerCase().includes(q);
        const inCat = (item.category || '').toLowerCase().includes(q);
        if (!inTitle && !inDetail && !inCat) return false;
      }
      return true;
    });

    // Actualizar conteos
    const totalCount = state.items.length;
    const completedCount = state.items.filter((i) => i.completed).length;
    const pendingCount = totalCount - completedCount;

    statTotalCountEl.textContent = totalCount;
    statCompletedCountEl.textContent = completedCount;
    countAllEl.textContent = totalCount;
    countPendingEl.textContent = pendingCount;
    countCompletedEl.textContent = completedCount;

    wishlistGridEl.innerHTML = '';

    if (filtered.length === 0) {
      emptyStateEl.classList.remove('hidden');
    } else {
      emptyStateEl.classList.add('hidden');
    }

    filtered.forEach((item) => {
      const card = createCardElement(item);
      wishlistGridEl.appendChild(card);
    });
  }

  function createCardElement(item) {
    const card = document.createElement('article');
    card.className = `wish-card ${item.completed ? 'is-completed' : ''}`;
    card.setAttribute('data-id', item.id);

    // Sticker decorativo aleatorio
    const emoStickers = ['★ RAWR ★', '♥ EMO ♥', '☠ SCENE ☠', '⚡ x3 ⚡', '🎀 CUTE 🎀', '💔 GOTH 💔'];
    const stickerText = emoStickers[Math.abs(item.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)) % emoStickers.length];

    // Contenido de la imagen
    let imageMarkup = '';
    if (item.imageUrl) {
      imageMarkup = `
        <div class="card-image-wrap">
          <span class="card-sticker">${stickerText}</span>
          ${item.completed ? '<div class="card-completed-stamp">🖤 CONSEGUIDO / SORPRESA 🖤</div>' : ''}
          <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\'image-fallback\'><span class=\'fallback-emoji\'>💔</span><span>IMAGEN NO DISPONIBLE</span></div>'">
        </div>
      `;
    } else {
      imageMarkup = `
        <div class="card-image-wrap">
          <span class="card-sticker">${stickerText}</span>
          ${item.completed ? '<div class="card-completed-stamp">🖤 CONSEGUIDO / SORPRESA 🖤</div>' : ''}
          <div class="image-fallback">
            <span class="fallback-emoji">${item.completed ? '🖤' : '⚡'}</span>
            <span>✦ ${escapeHtml(item.category || 'SCENE VIBE')} ✦</span>
          </div>
        </div>
      `;
    }

    // Enlace de compra si existe
    let linkMarkup = '';
    if (item.link && item.link.trim()) {
      linkMarkup = `
        <div class="card-link-box">
          <a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" class="shop-link-btn">
            ↗ Ver / Comprar x3
          </a>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="card-top-strip"></div>
      <div class="card-inner">
        ${imageMarkup}

        <div class="card-badges-row">
          <span class="category-tag">★ ${escapeHtml(item.category || 'General')}</span>
          <span class="priority-tag">${escapeHtml(item.priority || 'Deseo')}</span>
        </div>

        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-desc">${escapeHtml(item.detail)}</p>

        ${linkMarkup}

        <div class="card-actions">
          <button class="card-toggle-btn ${item.completed ? 'mark-undone' : 'mark-done'}" data-action="toggle">
            ${item.completed ? '💔 Desmarcar' : '🖤 ¡Sorpresa / Conseguido!'}
          </button>
          <button class="card-edit-btn" data-action="edit" title="Editar deseo">✎</button>
          <button class="card-del-btn" data-action="delete" title="Eliminar deseo">✕</button>
        </div>
      </div>
    `;

    // Listeners de la tarjeta
    card.querySelector('[data-action="toggle"]').addEventListener('click', () => {
      toggleItemCompletion(item.id);
    });

    card.querySelector('[data-action="edit"]').addEventListener('click', () => {
      openEditModal(item.id);
    });

    card.querySelector('[data-action="delete"]').addEventListener('click', () => {
      deleteItem(item.id);
    });

    return card;
  }

  // ==========================================================================
  // OPERACIONES CRUD DE DESEOS
  // ==========================================================================
  function toggleItemCompletion(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    item.completed = !item.completed;
    saveToLocalStorage();
    updateUrlHash(true);
    renderWishlist();

    if (item.completed) {
      playSuccessSound();
      showToast('🖤 ¡Deseo marcado como sorpresa reservada / conseguido!');
    } else {
      playTone(350, 'triangle', 0.1);
      showToast('💔 Deseo vuelto a poner en la lista activa');
    }
  }

  function deleteItem(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    if (confirm(`¿Seguro que quieres borrar "${item.title}" de la lista? XD`)) {
      state.items = state.items.filter((i) => i.id !== id);
      saveToLocalStorage();
      updateUrlHash(true);
      renderWishlist();
      playDeleteSound();
      showToast('✕ Deseo eliminado de la lista');
    }
  }

  function openCreateModal() {
    playSparkleSound();
    editItemIdInput.value = '';
    wishForm.reset();
    currentWorkingImageBase64 = '';
    resetImagePreview();
    itemModalOverlay.classList.remove('hidden');
    document.querySelector('.modal-titlebar span').textContent = '♥ [Añadir Deseo Emo / Wish] ♥';
    setTimeout(() => itemNameInput.focus(), 100);
  }

  function openEditModal(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    playSparkleSound();

    editItemIdInput.value = item.id;
    itemNameInput.value = item.title || '';
    itemDetailInput.value = item.detail || '';
    itemCategoryInput.value = item.category || 'Ropa & Zapatos';
    itemPriorityInput.value = item.priority || 'Ultra Necesario (Must Have!)';
    itemLinkInput.value = item.link || '';

    currentWorkingImageBase64 = item.imageUrl || '';
    if (currentWorkingImageBase64) {
      setImagePreview(currentWorkingImageBase64);
      if (currentWorkingImageBase64.startsWith('http')) {
        itemUrlInput.value = currentWorkingImageBase64;
        selectImageTab('url');
      } else {
        selectImageTab('upload');
      }
    } else {
      resetImagePreview();
      selectImageTab('upload');
    }

    document.querySelector('.modal-titlebar span').textContent = '✎ [Editar Deseo Emo]';
    itemModalOverlay.classList.remove('hidden');
  }

  function closeItemModal() {
    itemModalOverlay.classList.add('hidden');
  }

  function handleWishFormSubmit(e) {
    e.preventDefault();
    const name = itemNameInput.value.trim();
    const detail = itemDetailInput.value.trim();
    if (!name || !detail) return;

    // Determinar imagen: base64 subida o URL ingresada
    let finalImageUrl = currentWorkingImageBase64;
    if (!finalImageUrl && itemUrlInput.value.trim()) {
      finalImageUrl = itemUrlInput.value.trim();
    }

    const editId = editItemIdInput.value;
    if (editId) {
      // Edición
      const item = state.items.find((i) => i.id === editId);
      if (item) {
        item.title = name;
        item.detail = detail;
        item.category = itemCategoryInput.value;
        item.priority = itemPriorityInput.value;
        item.link = itemLinkInput.value.trim();
        item.imageUrl = finalImageUrl;
      }
      showToast('★ ¡Deseo actualizado con éxito!');
    } else {
      // Creación
      const newItem = {
        id: 'scene_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        title: name,
        detail: detail,
        category: itemCategoryInput.value,
        priority: itemPriorityInput.value,
        link: itemLinkInput.value.trim(),
        imageUrl: finalImageUrl,
        completed: false,
        createdAt: Date.now()
      };
      state.items.unshift(newItem);
      showToast('♥ ¡Nuevo deseo emo añadido a la lista! x3');
    }

    saveToLocalStorage();
    updateUrlHash(true);
    renderWishlist();
    closeItemModal();
    playSuccessSound();
  }

  // ==========================================================================
  // GESTIÓN DE IMÁGENES (LOCAL FILE / URL & COMPRESIÓN LIVIANA)
  // ==========================================================================
  function selectImageTab(tab) {
    if (tab === 'upload') {
      tabUploadBtn.classList.add('active');
      tabUrlBtn.classList.remove('active');
      tabUploadContent.classList.remove('hidden');
      tabUrlContent.classList.add('hidden');
    } else {
      tabUrlBtn.classList.add('active');
      tabUploadBtn.classList.remove('active');
      tabUrlContent.classList.remove('hidden');
      tabUploadContent.classList.add('hidden');
    }
  }

  function handleFileSelected(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('¡Por favor selecciona un archivo de imagen válido!');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      const img = new Image();
      img.onload = function () {
        // Redimensionar suavemente a máx 600px para que quepa bien en localStorage y hash
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 500;
        const MAX_HEIGHT = 500;
        let w = img.width;
        let h = img.height;

        if (w > h) {
          if (w > MAX_WIDTH) {
            h *= MAX_WIDTH / w;
            w = MAX_WIDTH;
          }
        } else {
          if (h > MAX_HEIGHT) {
            w *= MAX_HEIGHT / h;
            h = MAX_HEIGHT;
          }
        }

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);

        currentWorkingImageBase64 = compressedBase64;
        setImagePreview(compressedBase64);
        playSparkleSound();
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  function handleUrlInput() {
    const url = itemUrlInput.value.trim();
    if (url) {
      currentWorkingImageBase64 = url;
      setImagePreview(url);
    } else {
      currentWorkingImageBase64 = '';
      resetImagePreview();
    }
  }

  function setImagePreview(src) {
    imagePreviewImg.src = src;
    imagePreviewImg.classList.remove('hidden');
    imagePreviewPlaceholder.classList.add('hidden');
    removeImgBtn.classList.remove('hidden');
  }

  function resetImagePreview() {
    imagePreviewImg.src = '';
    imagePreviewImg.classList.add('hidden');
    imagePreviewPlaceholder.classList.remove('hidden');
    removeImgBtn.classList.add('hidden');
    itemFileInput.value = '';
    itemUrlInput.value = '';
    currentWorkingImageBase64 = '';
  }

  // ==========================================================================
  // COMPARTIR MEDIANTE ENLACE & CLIPBOARD
  // ==========================================================================
  function handleShareLink() {
    playSparkleSound();
    const shareUrl = window.location.origin + window.location.pathname + generateShareableHash();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => {
          showToast('🔗 ¡Enlace de la wishlist copiado al portapapeles!');
        })
        .catch(() => {
          prompt('Copia tu enlace mágico para compartir:', shareUrl);
        });
    } else {
      prompt('Copia tu enlace mágico para compartir:', shareUrl);
    }
  }

  // ==========================================================================
  // GENERADOR DE POSTAL POLAROID / MYSPACE CANVAS SNAPSHOT
  // ==========================================================================
  async function generatePolaroidSnapshot() {
    playSparkleSound();
    polaroidModalOverlay.classList.remove('hidden');

    const canvas = polaroidCanvas;
    const ctx = canvas.getContext('2d');
    const width = (canvas.width = 900);
    const height = (canvas.height = 1200);

    // Fondo gradiente rosa/negro
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#1c0326');
    bgGrad.addColorStop(0.5, '#0b0110');
    bgGrad.addColorStop(1, '#2b0018');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Borde Checkerboard estilo Scene
    const checkSize = 18;
    for (let x = 0; x < width; x += checkSize) {
      for (let y = 0; y < 36; y += checkSize) {
        ctx.fillStyle = (x / checkSize + y / checkSize) % 2 === 0 ? '#ff1493' : '#000000';
        ctx.fillRect(x, y, checkSize, checkSize);
      }
      for (let y = height - 36; y < height; y += checkSize) {
        ctx.fillStyle = (x / checkSize + y / checkSize) % 2 === 0 ? '#ff1493' : '#000000';
        ctx.fillRect(x, y, checkSize, checkSize);
      }
    }

    // Marco exterior neón
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    // Encabezado
    ctx.fillStyle = '#ff1493';
    ctx.font = 'bold 36px "VT323", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff1493';
    ctx.shadowBlur = 15;
    ctx.fillText('★ SCENE QUEEN & EMO LOVERS WISHLIST ★', width / 2, 85);
    ctx.shadowBlur = 0;

    // Título de la pareja
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px "VT323", monospace, sans-serif';
    ctx.fillText(state.coupleTitle, width / 2, 135);

    // Subtítulo
    ctx.fillStyle = '#ff69b4';
    ctx.font = 'italic 22px "Space Grotesk", sans-serif';
    ctx.fillText(state.coupleSubtitle, width / 2, 175);

    // Dibujar lista de items destacados (máximo los 4 primeros para formato postal elegante)
    const itemsToDraw = state.items.slice(0, 4);
    const startY = 220;
    const cardHeight = 190;
    const cardGap = 20;

    for (let i = 0; i < itemsToDraw.length; i++) {
      const item = itemsToDraw[i];
      const y = startY + i * (cardHeight + cardGap);

      // Tarjeta Polaroid mini contenedor
      ctx.fillStyle = '#0f0412';
      ctx.fillRect(50, y, width - 100, cardHeight);
      ctx.strokeStyle = item.completed ? '#39ff14' : '#ff1493';
      ctx.lineWidth = 3;
      ctx.strokeRect(50, y, width - 100, cardHeight);

      // Marco para imagen o icono
      const imgBoxSize = 150;
      const imgX = 70;
      const imgY = y + 20;

      ctx.fillStyle = '#000';
      ctx.fillRect(imgX, imgY, imgBoxSize, imgBoxSize);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(imgX, imgY, imgBoxSize, imgBoxSize);

      if (item.imageUrl) {
        try {
          const imgElem = await loadImage(item.imageUrl);
          ctx.drawImage(imgElem, imgX, imgY, imgBoxSize, imgBoxSize);
        } catch (err) {
          drawFallbackEmoArt(ctx, imgX, imgY, imgBoxSize);
        }
      } else {
        drawFallbackEmoArt(ctx, imgX, imgY, imgBoxSize);
      }

      // Textos del Deseo
      const textX = imgX + imgBoxSize + 25;
      const maxTextWidth = width - textX - 70;

      // Estado badge
      ctx.fillStyle = item.completed ? '#39ff14' : '#faff00';
      ctx.font = 'bold 16px "Press Start 2P", monospace, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.completed ? '🖤 ¡CONSEGUIDO / SORPRESA!' : '💔 POR CONSEGUIR', textX, y + 45);

      // Nombre del objeto
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "VT323", monospace, sans-serif';
      const truncatedTitle = truncateText(ctx, item.title, maxTextWidth);
      ctx.fillText(truncatedTitle, textX, y + 80);

      // Detalle
      ctx.fillStyle = '#cccccc';
      ctx.font = '18px "Space Grotesk", sans-serif';
      wrapText(ctx, item.detail, textX, y + 115, maxTextWidth, 22, 2);

      // Categoría
      ctx.fillStyle = '#00ffff';
      ctx.font = 'bold 15px "Silkscreen", monospace, sans-serif';
      ctx.fillText(`★ ${item.category || 'Vibe'}`, textX, y + cardHeight - 20);
    }

    // Pie de la Postal Polaroid
    const footerY = height - 70;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#faff00';
    ctx.font = 'bold 20px "VT323", monospace, sans-serif';
    ctx.fillText('♥ RAWR MEANS I LOVE YOU IN DINOSAUR XD ♥ CREATED WITH SCENECORE WISHLIST ♥', width / 2, footerY);

    ctx.fillStyle = '#888888';
    ctx.font = '14px "Silkscreen", monospace, sans-serif';
    ctx.fillText('myspace.com/scene_couples_forever ★ 2008-2025', width / 2, footerY + 25);
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = src;
    });
  }

  function drawFallbackEmoArt(ctx, x, y, size) {
    ctx.fillStyle = '#22042d';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#ff69b4';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚡🖤⚡', x + size / 2, y + size / 2 + 15);
  }

  function truncateText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 0 && ctx.measureText(t + '...').width > maxWidth) {
      t = t.substring(0, t.length - 1);
    }
    return t + '...';
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
    const words = text.split(' ');
    let line = '';
    let lineCount = 0;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, y);
        line = words[n] + ' ';
        y += lineHeight;
        lineCount++;
        if (lineCount >= maxLines - 1) {
          const remaining = words.slice(n).join(' ');
          ctx.fillText(truncateText(ctx, remaining, maxWidth), x, y);
          return;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, y);
  }

  function downloadSnapshotPNG() {
    playSuccessSound();
    const link = document.createElement('a');
    link.download = `scene-wishlist-${Date.now()}.png`;
    link.href = polaroidCanvas.toDataURL('image/png');
    link.click();
    showToast('💾 ¡Postal Polaroid descargada en alta resolución!');
  }

  async function shareSnapshotNative() {
    if (navigator.share && polaroidCanvas.toBlob) {
      polaroidCanvas.toBlob(async (blob) => {
        try {
          const file = new File([blob], 'scene-wishlist.png', { type: 'image/png' });
          await navigator.share({
            title: state.coupleTitle,
            text: `¡Mira nuestra lista de deseos Scene/Emo x3! ${state.coupleSubtitle}`,
            files: [file]
          });
          showToast('📲 ¡Compartido con éxito!');
        } catch (err) {
          // Si el usuario cancela o no soporta compartir archivo
          downloadSnapshotPNG();
        }
      });
    } else {
      downloadSnapshotPNG();
    }
  }

  // ==========================================================================
  // FEEDBACK VISUAL TOAST
  // ==========================================================================
  let toastTimeout = null;
  function showToast(msg) {
    toastTextEl.textContent = msg;
    sceneToastEl.classList.remove('hidden');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      sceneToastEl.classList.add('hidden');
    }, 3200);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function updateSfxUI() {
    sfxStatusEl.textContent = state.sfxEnabled ? 'ON' : 'OFF';
  }

  // ==========================================================================
  // EVENT LISTENERS & INICIALIZACIÓN
  // ==========================================================================
  function setupEventListeners() {
    // Título y Subtítulo editables
    coupleTitleEl.addEventListener('blur', () => {
      state.coupleTitle = coupleTitleEl.textContent.trim() || "♥ Vicky & Alex's Wishlist ♥";
      saveToLocalStorage();
      updateUrlHash(true);
      showToast('★ ¡Título de pareja guardado!');
    });

    coupleSubtitleEl.addEventListener('blur', () => {
      state.coupleSubtitle = coupleSubtitleEl.textContent.trim() || '“rawr means i love you in dinosaur x3”';
      saveToLocalStorage();
      updateUrlHash(true);
    });

    editTitleBtn.addEventListener('click', () => {
      coupleTitleEl.focus();
      playSparkleSound();
    });

    // SFX toggle
    sfxToggleBtn.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      localStorage.setItem(SFX_STORAGE_KEY, state.sfxEnabled ? 'true' : 'false');
      updateSfxUI();
      if (state.sfxEnabled) playSuccessSound();
    });

    // BGM player toggle
    bgmToggleBtn.addEventListener('click', toggleBGM);

    // Botones de modales
    openModalBtn.addEventListener('click', openCreateModal);
    closeModalBtn.addEventListener('click', closeItemModal);
    cancelModalBtn.addEventListener('click', closeItemModal);

    // Image Tabs
    tabUploadBtn.addEventListener('click', () => selectImageTab('upload'));
    tabUrlBtn.addEventListener('click', () => selectImageTab('url'));
    itemFileInput.addEventListener('change', handleFileSelected);
    itemUrlInput.addEventListener('input', handleUrlInput);
    removeImgBtn.addEventListener('click', resetImagePreview);

    // Form submit
    wishForm.addEventListener('submit', handleWishFormSubmit);

    // Filtros de categoría
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        state.filter = e.currentTarget.getAttribute('data-filter');
        playTone(400, 'square', 0.05);
        renderWishlist();
      });
    });

    // Búsqueda en tiempo real
    searchInputEl.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderWishlist();
    });

    // Botón de Compartir enlace
    shareLinkBtn.addEventListener('click', handleShareLink);

    // Botón Polaroid
    openPolaroidModalBtn.addEventListener('click', generatePolaroidSnapshot);
    closePolaroidModalBtn.addEventListener('click', () => polaroidModalOverlay.classList.add('hidden'));
    closePolaroidBtn2.addEventListener('click', () => polaroidModalOverlay.classList.add('hidden'));
    downloadSnapshotBtn.addEventListener('click', downloadSnapshotPNG);
    nativeShareImgBtn.addEventListener('click', shareSnapshotNative);

    // Reset demo
    resetDemoBtn.addEventListener('click', () => {
      if (confirm('¿Deseas restaurar los regalos de ejemplo Scene / Emo?')) {
        state.items = JSON.parse(JSON.stringify(DEFAULT_ITEMS));
        saveToLocalStorage();
        updateUrlHash(true);
        renderWishlist();
        playSuccessSound();
        showToast('★ ¡Lista restaurada con ejemplos emo! ★');
      }
    });

    // Cerrar modales con tecla Escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        itemModalOverlay.classList.add('hidden');
        polaroidModalOverlay.classList.add('hidden');
      }
    });

    // Cerrar al hacer clic fuera de la ventana
    itemModalOverlay.addEventListener('click', (e) => {
      if (e.target === itemModalOverlay) closeItemModal();
    });

    polaroidModalOverlay.addEventListener('click', (e) => {
      if (e.target === polaroidModalOverlay) polaroidModalOverlay.classList.add('hidden');
    });

    // Reaccionar a cambios externos en hash
    window.addEventListener('hashchange', () => {
      loadFromStorageOrHash();
    });
  }

  // --- Inicio de la SPA ---
  function init() {
    initGlitterCanvas();
    loadFromStorageOrHash();
    setupEventListeners();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();