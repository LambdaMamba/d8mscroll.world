// d8mscroll.world: language switch, the binary drift behind the logo, the phone's screens, the era belt and reveals.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // ── English / Japanese: remembered, and Japanese by default on a Japanese browser.
  const setLang = (l) => {
    if (root.lang !== l) document.querySelectorAll('.trailer-frame iframe').forEach((f) => f.remove()); // stop the other language's trailer
    root.lang = l;
    document.querySelectorAll('.langs button').forEach((b) => b.classList.toggle('on', b.dataset.lang === l));
    try { localStorage.setItem('lang', l); } catch (e) {}
  };
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  setLang(saved || ((navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en'));
  document.querySelectorAll('.langs button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  // ── Trailer: the picture is swapped for YouTube's player on click, so nothing loads from YouTube before that.
  document.querySelectorAll('.play-trailer').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // open on YouTube in a new tab as usual
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0&playsinline=1&hl=${root.lang}`;
    f.title = a.getAttribute('aria-label');
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube refuses to play without it
    a.parentNode.append(f);
    f.focus();
  }));

  // ── The bar turns solid once the page scrolls.
  const bar = document.querySelector('.bar');
  const onScroll = () => bar.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ── 0s and 1s drifting up behind the logo, as the ∞ comes apart on the icon.
  const cv = document.getElementById('digits');
  const cx = cv.getContext('2d');
  let W = 0, H = 0, bits = [];
  const size = () => {
    const r = devicePixelRatio || 1;
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * r; cv.height = H * r;
    cx.setTransform(r, 0, 0, r, 0, 0);
    bits = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
      x: Math.random() * W, y: Math.random() * H, v: 0.15 + Math.random() * 0.55,
      s: 10 + Math.random() * 12, c: Math.random() < 0.5 ? '0' : '1', a: 0.15 + Math.random() * 0.6,
    }));
  };
  size();
  addEventListener('resize', size);
  const draw = () => {
    cx.clearRect(0, 0, W, H);
    for (const b of bits) {
      b.y -= b.v;
      if (b.y < -20) { b.y = H + 20; b.x = Math.random() * W; }
      if (Math.random() < 0.004) b.c = b.c === '0' ? '1' : '0';
      cx.globalAlpha = b.a * Math.min(1, b.y / (H * 0.4));
      cx.fillStyle = b.a > 0.6 ? '#ffffff' : '#9bbdf9';
      cx.font = `700 ${b.s}px "Courier New", monospace`;
      cx.fillText(b.c, b.x, b.y);
    }
    if (!still) requestAnimationFrame(draw);
  };
  draw();

  // ── The phone: one era's feed after another.
  const shots = [...document.querySelectorAll('.shot')];
  const dots = [...document.querySelectorAll('.dots li')];
  let i = 0;
  if (!still) setInterval(() => {
    shots[i].classList.remove('on'); dots[i].classList.remove('on');
    i = (i + 1) % shots.length;
    shots[i].classList.add('on'); dots[i].classList.add('on');
  }, 4200);

  // ── The era belt loops: a second copy of the cards follows the first.
  const belt = document.querySelector('.belt');
  [...belt.children].forEach((c) => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); belt.appendChild(d); });

  // ── Sections slide in when they come into view.
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();
