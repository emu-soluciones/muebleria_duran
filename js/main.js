/* DURÁN — interacciones: nav, reveals, contadores, galería perezosa y lightbox */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Año en el footer ---------- */
  document.getElementById('anio').textContent = new Date().getFullYear();

  /* ---------- Navegación ---------- */
  const nav = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const links = document.getElementById('navLinks');

  const alScroll = () => nav.classList.toggle('nav--solida', window.scrollY > 40);
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  burger.addEventListener('click', () => {
    const abierta = nav.classList.toggle('nav--abierta');
    burger.setAttribute('aria-expanded', abierta);
    document.body.style.overflow = abierta ? 'hidden' : '';
  });
  links.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      nav.classList.remove('nav--abierta');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  /* ---------- Reveals por scroll ---------- */
  const io = new IntersectionObserver(entradas => {
    entradas.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('reveal--visto');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- Contadores ---------- */
  const ioNum = new IntersectionObserver(entradas => {
    entradas.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const fin = +el.dataset.contar;
      const sufijo = el.dataset.sufijo || '';
      const t0 = performance.now();
      const dur = 1600;
      const tick = t => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))) + sufijo;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      ioNum.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-contar]').forEach(el => ioNum.observe(el));

  /* ============================================================
     Galería — las fotos de cada categoría se descargan solo
     cuando la persona la elige (o cuando la sección se acerca).
     ============================================================ */
  const CATEGORIAS = {
    cocinas: 'Cocinas',
    closets: 'Clósets',
    puertas: 'Puertas',
    piezas_especiales: 'Piezas especiales',
    hotel: 'Hotelería',
    desayunadores: 'Desayunadores',
    dormitorio: 'Dormitorios',
    entretenimiento: 'Entretenimiento',
    oficina: 'Oficina'
  };

  const chipsCont = document.getElementById('galeriaChips');
  const grid = document.getElementById('galeriaGrid');
  let catActiva = null;
  let listaActual = [];

  // Chips
  Object.entries(CATEGORIAS).forEach(([clave, nombre]) => {
    if (!GALLERY_DATA[clave]) return;
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.setAttribute('role', 'tab');
    chip.innerHTML = `${nombre}<small>${GALLERY_DATA[clave].length}</small>`;
    chip.addEventListener('click', () => mostrarCategoria(clave));
    chip.dataset.cat = clave;
    chipsCont.appendChild(chip);
  });

  function mostrarCategoria(clave) {
    if (clave === catActiva) return;
    catActiva = clave;
    chipsCont.querySelectorAll('.chip').forEach(c =>
      c.classList.toggle('chip--activa', c.dataset.cat === clave));

    grid.innerHTML = '';
    listaActual = GALLERY_DATA[clave];
    listaActual.forEach((foto, i) => {
      const btn = document.createElement('button');
      btn.className = 'galeria__item';
      btn.style.setProperty('--d', `${Math.min(i * 0.06, 0.5)}s`);
      btn.setAttribute('aria-label', `Ampliar foto ${i + 1} de ${CATEGORIAS[clave]}`);
      const img = document.createElement('img');
      img.src = `img/galeria/${clave}/${foto.n}_thumb.webp`;
      img.alt = `${CATEGORIAS[clave]} — trabajo ${i + 1} de Durán`;
      img.width = foto.w;
      img.height = foto.h;
      img.loading = 'lazy';
      img.decoding = 'async';
      btn.appendChild(img);
      btn.addEventListener('click', () => abrirLightbox(i));
      grid.appendChild(btn);
    });
  }

  // La primera categoría se carga sola cuando la sección se acerca al viewport
  const ioGaleria = new IntersectionObserver(entradas => {
    if (entradas[0].isIntersecting) {
      if (!catActiva) mostrarCategoria('cocinas');
      ioGaleria.disconnect();
    }
  }, { rootMargin: '600px' });
  ioGaleria.observe(grid);

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  let idx = 0;

  function cargarFoto(i) {
    idx = (i + listaActual.length) % listaActual.length;
    const foto = listaActual[idx];
    lb.classList.add('lightbox--cargando');
    lbImg.classList.remove('cargada');
    const alta = new Image();
    alta.src = `img/galeria/${catActiva}/${foto.n}.webp`;
    alta.onload = () => {
      lbImg.src = alta.src;
      lbImg.alt = `${CATEGORIAS[catActiva]} — trabajo ${idx + 1} de Durán`;
      lbImg.classList.add('cargada');
      lb.classList.remove('lightbox--cargando');
    };
    lbCaption.textContent = `${CATEGORIAS[catActiva]} · ${idx + 1} / ${listaActual.length}`;
  }

  function abrirLightbox(i) {
    lb.hidden = false;
    setTimeout(() => lb.classList.add('lightbox--visible'), 20);
    document.body.style.overflow = 'hidden';
    cargarFoto(i);
  }

  function cerrarLightbox() {
    lb.classList.remove('lightbox--visible');
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; lbImg.src = ''; }, 350);
  }

  document.getElementById('lbCerrar').addEventListener('click', cerrarLightbox);
  document.getElementById('lbPrev').addEventListener('click', () => cargarFoto(idx - 1));
  document.getElementById('lbNext').addEventListener('click', () => cargarFoto(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) cerrarLightbox(); });

  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') cerrarLightbox();
    if (e.key === 'ArrowLeft') cargarFoto(idx - 1);
    if (e.key === 'ArrowRight') cargarFoto(idx + 1);
  });

  // Gestos táctiles en el lightbox
  let toqueX = null;
  lb.addEventListener('touchstart', e => { toqueX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 50) cargarFoto(dx > 0 ? idx - 1 : idx + 1);
    toqueX = null;
  }, { passive: true });
});
