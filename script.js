const reels = document.querySelectorAll('.reel');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let angle = 0, lastY = scrollY, boost = 0;
  addEventListener('scroll', () => { boost += Math.abs(scrollY - lastY) * 0.6; lastY = scrollY; }, { passive: true });
  (function spin(){
    const step = 0.6 + Math.min(boost, 40) * 0.25;
    boost *= 0.9; angle = (angle + step) % 360;
    reels.forEach(r => r.style.transform = `rotate(${angle}deg)`);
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
  box.addEventListener('close', () => { media.innerHTML = ''; });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.addEventListener('click', e => { if (e.target === box || e.target === box.querySelector('.lb-inner')) close(); });

  cards.forEach(card => {
    const tile = card.querySelector('.work-media');
    const title = card.querySelector('h3')?.textContent || '';
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    tile.setAttribute('aria-label', 'Ouvrir en grand : ' + title);
    const open = () => {
      const v = tile.querySelector('video');
      const img = tile.querySelector('img');
      if (v) {
        const big = document.createElement('video');
        big.src = v.getAttribute('src').split('#')[0];
        if (v.poster) big.poster = v.poster;
        big.controls = true; big.autoplay = true; big.playsInline = true;
        media.appendChild(big);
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
