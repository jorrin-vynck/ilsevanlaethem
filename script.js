const html = document.documentElement;
const knop = document.querySelector('.knop-menu');
const menu = open => { html.classList.toggle('open', open); knop.setAttribute('aria-expanded', open); };
knop.onclick = () => menu(!html.classList.contains('open'));

// Menu: kleur het deel waar je bent
const links = [...document.querySelectorAll('nav a')];
const delen = links.map(a => document.querySelector(a.hash));
const kleur = () => {
  const lijn = innerHeight * .35;
  let nu = 0;
  delen.forEach((d, i) => { if (d.getBoundingClientRect().top <= lijn) nu = i; });
  if (scrollY + innerHeight >= html.scrollHeight - 2) nu = delen.length - 1;
  links.forEach((a, i) => a.classList.toggle('hier', i === nu));
};
// De kaarten kunnen een lopende sprong afbreken terwijl ze laden: stuur dan bij
let sprong = 0;
const stop = () => { sprong++; };
['wheel', 'touchstart', 'keydown'].forEach(e => addEventListener(e, stop, { passive: true }));
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
  menu(false);
  const deze = ++sprong, doel = document.querySelector(a.hash);
  let vorig = null, keer = 0;
  const kijk = () => {
    if (deze !== sprong || keer++ > 12) return;
    if (scrollY === vorig) doel.scrollIntoView();   // staat stil: al juist, of opnieuw
    vorig = scrollY;
    setTimeout(kijk, 250);
  };
  setTimeout(kijk, 250);
}));
addEventListener('scroll', kleur, { passive: true });
kleur();

// Galerij
const rij = document.querySelector('.rij');
const vorige = document.querySelector('.vorige'), volgende = document.querySelector('.volgende');
const stap = () => rij.children[1].offsetLeft - rij.children[0].offsetLeft;
const pijlen = () => {
  vorige.hidden = rij.scrollLeft < 5;
  volgende.hidden = rij.scrollLeft > rij.scrollWidth - rij.clientWidth - 5;
};
let naar = null;   // waar de lopende schuif heen gaat, zodat snelle klikken optellen
const schuif = r => {
  const n = Math.max(1, Math.floor(rij.clientWidth / stap()) - 1);
  const nu = naar ?? Math.round(rij.scrollLeft / stap());
  naar = Math.min(rij.children.length - 1, Math.max(0, nu + r * n));
  // snap uit tijdens het schuiven, anders houdt die de klik soms tegen
  rij.style.scrollSnapType = 'none';
  rij.scrollTo({ left: naar * stap(), behavior: 'smooth' });
};
rij.addEventListener('scrollend', () => { naar = null; rij.style.scrollSnapType = ''; });
vorige.onclick = () => schuif(-1);
volgende.onclick = () => schuif(1);
rij.addEventListener('scroll', pijlen, { passive: true });
pijlen();

addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
