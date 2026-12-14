const reels = document.querySelectorAll('.reel');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let angle = 0, lastY = scrollY, boost = 0;
  addEventListener('scroll', () => { boost += Math.abs(scrollY - lastY) * 0.6; lastY = scrollY; }, { passive: true });
  (function spin(){
    const step = 0.6 + Math.min(boost, 40) * 0.25;
    boost *= 0.9; angle = (angle + step) % 360;
    if (!document.documentElement.classList.contains('motion-paused')) reels.forEach(r => r.style.transform = `rotate(${angle}deg)`);
    requestAnimationFrame(spin);
  })();
}
document.getElementById('y').textContent = new Date().getFullYear();
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const header = document.querySelector('.top');
const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = header.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});

// créations : ouverture en grand (visionneuse)
const cards = document.querySelectorAll('.work-gal');
if (cards.length) {
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Projet en grand');
  box.innerHTML = '<button class="lb-close" type="button" aria-label="Fermer">×</button><figure class="lb-inner"><div class="lb-media"></div><figcaption class="lb-cap"></figcaption></figure>';
  document.body.appendChild(box);
  const media = box.querySelector('.lb-media');
  const cap = box.querySelector('.lb-cap');

  const close = () => box.close();
  box.addEventListener('close', () => { media.querySelectorAll('video').forEach(v => v.pause()); });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.addEventListener('click', e => { if (e.target === box || e.target === box.querySelector('.lb-inner')) close(); });

  cards.forEach(card => {
    const tile = card.querySelector('.work-media');
    const title = card.querySelector('h2,h3')?.textContent || '';
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.setAttribute('aria-label', 'Ouvrir en grand : ' + title);
    const open = () => {
      media.innerHTML = '';
      const v = tile.querySelector('video');
      const img = tile.querySelector('img');
      if (v) {
        const big = document.createElement('video');
        big.src = v.getAttribute('src').split('#')[0];
        if (v.poster) big.poster = v.poster;
        big.controls = true; big.autoplay = true; big.playsInline = true;
        if (!v.hasAttribute('data-soustitres-incrustes')) v.querySelectorAll('track').forEach(t => { const c = t.cloneNode(); c.default = true; big.appendChild(c); });
        media.appendChild(big);
        // sous-titres affichés sous la vidéo (et non par-dessus)
        if (big.querySelector('track')) {
          const subs = document.createElement('p');
          subs.className = 'lb-subs';
          media.appendChild(subs);
          const hook = () => {
            const tr = big.textTracks[0]; if (!tr) return;
            tr.mode = 'hidden';
            tr.oncuechange = () => { subs.textContent = [...(tr.activeCues || [])].map(c => c.text).join(' '); };
          };
          hook(); big.textTracks.addEventListener('addtrack', hook);
        }
      } else if (img) {
        const big = img.cloneNode();
        big.removeAttribute('loading');
        media.appendChild(big);
      }
      const meta = card.querySelector('.jcard-band span:last-child')?.textContent.trim() || '';
      cap.innerHTML = '<span></span><strong></strong>';
      cap.querySelector('span').textContent = meta;
      cap.querySelector('strong').textContent = title;
      box.showModal();
    };
    tile.addEventListener('click', open);
    tile.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}

// contact : message de confirmation après envoi du formulaire
const sent = document.querySelector('.cform-sent');
if (sent && new URLSearchParams(location.search).has('envoye')) sent.hidden = false;

// contact : envoi du formulaire en arrière-plan (la page ne reste pas bloquée)
const cform = document.querySelector('.cform');
if (cform) {
  const btn = cform.querySelector('.btn-send');
  const label = btn.textContent;
  const note = cform.querySelector('.cform-note');
  cform.addEventListener('submit', async e => {
    e.preventDefault();
    if (cform.querySelector('.cform-honey').checked) return;   // robot
    const data = Object.fromEntries(new FormData(cform));
    delete data.redirect;
    const url = cform.action;                                    // Web3Forms
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';
    cform.classList.add('is-sending');
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 45000);
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data), signal: ctrl.signal });
      clearTimeout(timer);
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === false || out.success === 'false') throw new Error(out.message || res.status);
      cform.reset();
      sent.hidden = false;
      sent.scrollIntoView({ behavior: 'smooth', block: 'center' });
      btn.textContent = 'Message envoyé ✓';
    } catch (err) {
      btn.disabled = false;
      btn.textContent = label;
      note.innerHTML = 'Oups, l’envoi n’a pas abouti. Réessayez, ou écrivez-moi directement : <a href="mailto:aurelie.magontier@loreedesign.com">aurelie.magontier@loreedesign.com</a>';
    } finally {
      cform.classList.remove('is-sending');
    }
  });
}

// accessibilité : boutons pause des animations (tous synchronisés)
const motionBtns = document.querySelectorAll('.motion-toggle');
motionBtns.forEach(b => b.addEventListener('click', () => {
  const paused = document.documentElement.classList.toggle('motion-paused');
  motionBtns.forEach(x => {
    x.setAttribute('aria-pressed', paused);
    x.setAttribute('aria-label', paused ? 'Relancer les animations' : 'Mettre en pause les animations');
  });
}));
