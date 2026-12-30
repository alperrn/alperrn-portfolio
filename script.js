(() => {
  'use strict';

  /* 1. Yıl güncelleme */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
  }

  /* 2. Navbar scroll durumu & aktif bölüm takibi */
  const navbar = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const onScroll = () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    }

    const scrollPos = window.scrollY + 140;
    let currentId = 'anasayfa';
    for (const sec of sections) {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    }
    for (const link of navLinks) {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 3. Mobil menü kontrolü */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const closeMobileMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMobileMenu();
    });
  }

  /* 4. Kopyalama butonları & Toast bildirimi */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast('E-posta adresi panoya kopyalandı.');
      } catch {
        const input = document.createElement('input');
        input.value = text;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('E-posta adresi panoya kopyalandı.');
      }
    });
  });

  document.querySelectorAll('[data-here-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast('Zaten buradasınız 😄');
    });
  });

  /* 5. Scroll Reveal Animasyonu */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* 6. Masaüstü 3D Tilt Kart Efekti (dokunmatik cihazlarda kapalı) */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none)').matches;

  if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* 7. Hafif 3D Arka Plan Wireframe & Parçacık Ağı (HTML5 Canvas) */
  const canvas = document.getElementById('bg-3d');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let mouseX = 0;
    let mouseY = 0;
    let angleX = 0.2;
    let angleY = 0.4;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (!isTouchDevice) {
      window.addEventListener(
        'mousemove',
        (e) => {
          mouseX = (e.clientX / Math.max(width, 1) - 0.5) * 0.6;
          mouseY = (e.clientY / Math.max(height, 1) - 0.5) * 0.6;
        },
        { passive: true }
      );
    }

    // 3D küre üzerinde eşit dağılımlı düğümler (Fibonacci Sphere)
    const pointCount = width < 768 ? 42 : 68;
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < pointCount; i++) {
      const y = 1 - (i / (pointCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY
      });
    }

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const radius = Math.min(width, height) * (width < 768 ? 0.34 : 0.36);
      const centerX = width < 768 ? width * 0.5 : width * 0.72;
      const centerY = width < 768 ? height * 0.28 : height * 0.48;
      const fov = 680;

      const cosX = Math.cos(angleX + mouseY * 0.4);
      const sinX = Math.sin(angleX + mouseY * 0.4);
      const cosY = Math.cos(angleY + mouseX * 0.4);
      const sinY = Math.sin(angleY + mouseX * 0.4);

      const projected = points.map((p) => {
        // Y ekseni dönüşü
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        // X ekseni dönüşü
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const scale = fov / (fov + z2 * radius + radius);
        return {
          x: centerX + x1 * radius * scale,
          y: centerY + y2 * radius * scale,
          z: z2,
          scale
        };
      });

      // Yakın düğümleri birleştiren 3D kafes çizgileri
      const maxDist = radius * 0.55;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.16;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      // 3D düğüm noktaları
      for (const pt of projected) {
        const alpha = Math.max(0.12, Math.min(0.65, (1 - pt.z) * 0.35));
        ctx.fillStyle = pt.z < 0
          ? `rgba(16, 185, 129, ${alpha.toFixed(3)})`
          : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(1.3, pt.scale * 2.4), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        angleY += 0.0022;
        angleX += 0.0009;
        requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
  }
})();
