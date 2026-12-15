const imageBase = './';
const artworks = [
  {
    id: 'tidal-memory', title: 'Tidal Memory', artist: 'Chen Zhiwei', category: 'Painting', year: '2026',
    medium: 'Oil and mineral pigments on canvas', size: '80 × 100 cm', image: imageBase + 'image-2.webp',
    description: 'When the sea recedes, more than a tide line remains. Layering deep blues and coral reds, Chen Zhiwei traces how memory returns to the body and quietly changes shape. The painting feels like a breathing coastline, moving between clarity and blur.',
    bio: 'Chen Zhiwei works with color and landscape, exploring coastal memory and embodied perception. Her paintings return like the tide, letting personal experience mingle with the rhythms of nature.'
  },
  {
    id: 'glass-study', title: 'A Study of Light', artist: "Xu Ting'an", category: 'Sculpture', year: '2025',
    medium: 'Blown glass and metal', size: 'Dimensions vary by site', image: imageBase + 'image-3.webp',
    description: 'A group of clear, irregular glass forms refracts light into quiet color. The work seems to shift as the viewer moves. Glass cannot hold light, yet it makes light unmistakably present.',
    bio: 'Xu Ting’an experiments with space through glass, metal, and light. Starting from familiar objects, she invites everyday materials to reveal another scale.'
  },
  {
    id: 'paper-garden', title: 'The Paper Garden', artist: 'Lin Yuqing', category: 'Mixed media', year: '2026',
    medium: 'Handmade paper, botanical dyes, and collage', size: '42 × 59.4 cm', image: imageBase + 'image-4.webp',
    description: 'Layers of handmade paper form a garden with no need to arrive. Cuts, fibers, and botanical dyes hold traces of time; each layer feels like a careful approach.',
    bio: 'Lin Yuqing works with paper, botanical dyes, and hand processes, asking what time a material can carry. Gathering, waiting, and folding again are all part of her practice.'
  },
  {
    id: 'afterimage', title: 'Shapes Left by Light', artist: 'Zhou Yicheng', category: 'Digital art', year: '2025',
    medium: 'Single-channel video and generative imagery', size: 'Video loop · 06:24', image: imageBase + 'image-5.webp',
    description: 'Color seems to appear just as it begins to fade. Zhou Yicheng shapes a moving-image study of memory’s afterimage: when the eye turns away, does the form still exist?',
    bio: 'Zhou Yicheng creates moving images and digital installations, exploring how technology preserves, translates, and forgets memory. Slowly shifting light invites viewers to notice the time of looking.'
  }
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const savedKey = 'stillroom-saved-artworks-v1';
let saved = new Set(JSON.parse(localStorage.getItem(savedKey) || '[]'));
let activeCategory = 'All';
let favoritesOnly = false;
let searchText = '';
let toastTimer;
const grid = $('#artworkGrid');
const modalBackdrop = $('#modalBackdrop');
const modalContent = $('#modalContent');

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function render() {
  const visible = artworks.filter(work =>
    (activeCategory === 'All' || work.category === activeCategory) &&
    (!favoritesOnly || saved.has(work.id)) &&
    (!searchText || `${work.title} ${work.artist} ${work.category} ${work.medium}`.toLowerCase().includes(searchText.toLowerCase()))
  );

  grid.innerHTML = visible.map(work => `
    <article class="art-card">
      <div class="art-visual" data-open-work="${work.id}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(work.title)}">
        <img src="${work.image}" alt="${escapeHtml(work.title)}, ${escapeHtml(work.category)} by ${escapeHtml(work.artist)}" loading="lazy">
        <span class="work-number">SR — 0${artworks.indexOf(work) + 1}</span>
        <button class="favorite-button ${saved.has(work.id) ? 'is-saved' : ''}" data-save="${work.id}" aria-label="${saved.has(work.id) ? 'Remove from saved' : 'Save'} ${escapeHtml(work.title)}" aria-pressed="${saved.has(work.id)}">${saved.has(work.id) ? '♥' : '♡'}</button>
      </div>
      <div class="art-info">
        <div class="art-topline"><span class="art-category">${escapeHtml(work.category)}</span><span class="art-year">${escapeHtml(work.year)}</span></div>
        <h3 class="art-title" data-open-work="${work.id}">${escapeHtml(work.title)}</h3>
        <p class="artist-name" data-open-artist="${escapeHtml(work.artist)}">${escapeHtml(work.artist)}</p>
    <p class="art-medium">${escapeHtml(work.medium)}</p>
  </div>
  </article>`).join('');

  $('#emptyState').hidden = visible.length > 0;
  const workNoun = visible.length === 1 ? 'work' : 'works';
  $('#resultStatus').textContent = favoritesOnly ? `Saved works · ${visible.length}` : `Showing ${visible.length} ${workNoun}`;
  $('#savedCount').textContent = saved.size;
  $('#savedToggle').setAttribute('aria-pressed', favoritesOnly);
  $('#savedToggle .saved-heart').textContent = favoritesOnly ? '♥' : '♡';
  $('#clearFilters').hidden = activeCategory === 'All' && !searchText && !favoritesOnly;
  $$('.filter-chip').forEach(button => button.classList.toggle('selected', button.dataset.category === activeCategory));
}

function showToast(text) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
}

function toggleSaved(id) {
  if (saved.has(id)) {
    saved.delete(id);
    showToast('Removed from saved works');
  } else {
    saved.add(id);
    showToast('Added to saved works');
  }
  localStorage.setItem(savedKey, JSON.stringify([...saved]));
  render();
}

function openModal(html) {
  modalContent.innerHTML = html;
  modalBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#modalClose').focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = '';
}

function openWork(id) {
  const work = artworks.find(item => item.id === id);
  if (!work) return;
  openModal(`
    <img class="modal-art-image" src="${work.image}" alt="${escapeHtml(work.title)}">
    <div class="modal-copy">
      <p class="modal-kicker">${escapeHtml(work.category)} / ${escapeHtml(work.year)}</p>
      <h2 id="modalTitle">${escapeHtml(work.title)}</h2>
      <p class="modal-artist" data-open-artist="${escapeHtml(work.artist)}">${escapeHtml(work.artist)} <span style="color:var(--accent)">↗</span></p>
      <p class="modal-description">${escapeHtml(work.description)}</p>
      <div class="modal-facts"><span><strong>Medium</strong>${escapeHtml(work.medium)}</span><span><strong>Dimensions</strong>${escapeHtml(work.size)}</span></div>
      <button class="modal-save" data-save="${work.id}">${saved.has(work.id) ? '♥　Saved' : '♡　Save artwork'}</button>
    </div>`);
}

function openArtist(name) {
  const artistWorks = artworks.filter(work => work.artist === name);
  const bio = artistWorks[0]?.bio || 'An artist exploring the ways we look and feel.';
  openModal(`
    <div class="artist-modal-copy">
      <p class="modal-kicker">ARTIST PROFILE</p>
      <h2 id="modalTitle">${escapeHtml(name)}</h2>
      <p class="modal-artist">Artist in the online exhibition <em>The Edge of Perception</em></p>
      <p class="modal-description">${escapeHtml(bio)}</p>
      <div class="artist-works"><p class="artist-works-title">Works on view</p>${artistWorks.map(work => `<button class="artist-work-chip" data-open-work="${work.id}">${escapeHtml(work.title)} ↗</button>`).join('')}</div>
    </div>`);
}

function openExhibition() {
  openModal(`
    <div class="exhibition-modal">
      <img class="exhibit-image" src="${imageBase}image-1.webp" alt="Installation from The Edge of Perception">
      <p class="modal-kicker">ONLINE EXHIBITION / 2026–2027</p>
      <h2 id="modalTitle">The Edge of Perception</h2>
      <p class="modal-artist">Curated by Lin Yi-An</p>
      <p class="modal-description">When we touch a material, memory takes shape. Through light, paper, and traces of everyday life, four artists invite us to notice the small moments that often go unseen. This exhibition looks at how seeing begins. There is no need to rush toward an answer; bring your own sensations and begin with the first work.</p>
      <div class="modal-facts"><span><strong>On view</strong>Now through March 31, 2027</span><span><strong>Works</strong>Painting · Sculpture · Mixed media · Digital art</span><span><strong>Access</strong>Free online viewing</span></div>
      <button class="modal-save" data-scroll-artworks>Browse the artworks ↗</button>
    </div>`);
}

function resetFilters() {
  activeCategory = 'All';
  favoritesOnly = false;
  searchText = '';
  $('#artSearch').value = '';
  render();
}

grid.addEventListener('click', event => {
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    event.stopPropagation();
    toggleSaved(saveButton.dataset.save);
    return;
  }
  const work = event.target.closest('[data-open-work]');
  if (work) openWork(work.dataset.openWork);
  const artist = event.target.closest('[data-open-artist]');
  if (artist) openArtist(artist.dataset.openArtist);
});

grid.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-work]')) {
    event.preventDefault();
    openWork(event.target.dataset.openWork);
  }
});

modalContent.addEventListener('click', event => {
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    toggleSaved(saveButton.dataset.save);
    const activeSaveButton = document.querySelector('.modal-save');
    if (activeSaveButton) activeSaveButton.textContent = saved.has(saveButton.dataset.save) ? '♥　Saved' : '♡　Save artwork';
    return;
  }
  const work = event.target.closest('[data-open-work]');
  if (work) {
    openWork(work.dataset.openWork);
    return;
  }
  const artist = event.target.closest('[data-open-artist]');
  if (artist) {
    openArtist(artist.dataset.openArtist);
    return;
  }
  if (event.target.closest('[data-scroll-artworks]')) {
    closeModal();
    $('#artworks').scrollIntoView({ behavior: 'smooth' });
  }
});

$$('.filter-chip').forEach(button => button.addEventListener('click', () => {
  activeCategory = button.dataset.category;
  favoritesOnly = false;
  render();
}));
$('#artSearch').addEventListener('input', event => {
  searchText = event.target.value.trim();
  favoritesOnly = false;
  render();
});
$('#savedToggle').addEventListener('click', () => {
  favoritesOnly = !favoritesOnly;
  activeCategory = 'All';
  render();
  $('#artworks').scrollIntoView({ behavior: 'smooth' });
});
$('#clearFilters').addEventListener('click', resetFilters);
$('#resetSearch').addEventListener('click', resetFilters);
$('#featuredExhibition').addEventListener('click', event => {
  if (!event.target.closest('a')) openExhibition();
});
$('#featuredExhibition').addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('a,button')) {
    event.preventDefault();
    openExhibition();
  }
});
$('#modalClose').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', event => {
  if (event.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !modalBackdrop.hidden) closeModal();
  if (event.key === '/' && !event.target.matches('input,textarea')) {
    event.preventDefault();
    $('#artSearch').focus();
  }
});
$('#menuToggle').addEventListener('click', () => {
  const nav = $('.main-nav');
  const open = nav.classList.toggle('open');
  $('#menuToggle').setAttribute('aria-expanded', open);
});
$$('.main-nav a').forEach(link => link.addEventListener('click', () => {
  $('.main-nav').classList.remove('open');
  $('#menuToggle').setAttribute('aria-expanded', 'false');
}));
$('.search-open').addEventListener('click', () => {
  $('#artSearch').focus();
  $('#artworks').scrollIntoView({ behavior: 'smooth' });
});

$('#artistList').innerHTML = [...new Set(artworks.map(work => work.artist))].map((name, index) => {
  const work = artworks.find(item => item.artist === name);
  return `<article class="artist-row" data-open-artist="${escapeHtml(name)}" role="button" tabindex="0"><span class="artist-index">0${index + 1}</span><div><h3>${escapeHtml(name)}</h3><p>${escapeHtml(work.category)} · ${escapeHtml(work.medium)}</p></div><span class="artist-arrow" aria-hidden="true">↗</span></article>`;
}).join('');
$('#artistList').addEventListener('click', event => {
  const row = event.target.closest('[data-open-artist]');
  if (row) openArtist(row.dataset.openArtist);
});
$('#artistList').addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-artist]')) {
    event.preventDefault();
    openArtist(event.target.dataset.openArtist);
  }
});
render();

// Exhibition image gallery inspired by the referenced chapter-detail structure.
const chapterSlides = [
  { src: './banana-logo-white.png', alt: 'Banana logo on a white background', caption: '', logo: true },
  { src: imageBase + 'image-1.webp', alt: 'Light falls across an installation made of sheer fabric, paper, and glass', caption: 'The Edge of Perception · Gallery view' },
  { src: imageBase + 'image-2.webp', alt: 'Tidal Memory, an oil painting by Chen Zhiwei', caption: 'Chen Zhiwei · Tidal Memory' },
  { src: imageBase + 'image-3.webp', alt: 'A Study of Light, a blown-glass sculpture by Xu Ting’an', caption: 'Xu Ting’an · A Study of Light' },
  { src: imageBase + 'image-4.webp', alt: 'The Paper Garden, a handmade paper collage by Lin Yuqing', caption: 'Lin Yuqing · The Paper Garden' }
];
let chapterSlideIndex = 0;
const galleryImage = $('#galleryImage');
const galleryRatio = $('#galleryRatio');
const galleryCaption = $('#galleryCaption');
const galleryThumbs = $('#galleryThumbs');
const chapterGallery = $('#chapterGallery');

let slideRequestId = 0;

function showChapterSlide(index) {

Skip to main content























































Auto



Web search is on. Responses may include current web-based insights when they improve relevance and accuracy.
Turn off


const imageBase = '/manus-storage/public/async-images/vtBDn3hPbNKRYf5TgYmiL0/';
const artworks = [
 {
 id: 'tidal-memory', title: 'Tidal Memory', artist: 'Chen Zhiwei', category: 'Painting', year: '2026',
 medium: 'Oil and mineral pigments on canvas', size: '80 × 100 cm', image: imageBase + 'image-2.webp',
 description: 'When the sea recedes, more than a tide line remains. Layering deep blues and coral reds, Chen Zhiwei traces how memory returns to the body and quietly changes shape. The painting feels like a breathing coastline, moving between clarity and blur.',
 bio: 'Chen Zhiwei works with color and landscape, exploring coastal memory and embodied perception. Her paintings return like the tide, letting personal experience mingle with the rhythms of nature.'
 },
 {
 id: 'glass-study', title: 'A Study of Light', artist: "Xu Ting'an", category: 'Sculpture', year: '2025',
 medium: 'Blown glass and metal', size: 'Dimensions vary by site', image: imageBase + 'image-3.webp',
 description: 'A group of clear, irregular glass forms refracts light into quiet color. The work seems to shift as the viewer moves. Glass cannot hold light, yet it makes light unmistakably present.',
 bio: 'Xu Ting’an experiments with space through glass, metal, and light. Starting from familiar objects, she invites everyday materials to reveal another scale.'
 },
 {
 id: 'paper-garden', title: 'The Paper Garden', artist: 'Lin Yuqing', category: 'Mixed media', year: '2026',
 medium: 'Handmade paper, botanical dyes, and collage', size: '42 × 59.4 cm', image: imageBase + 'image-4.webp',
 description: 'Layers of handmade paper form a garden with no need to arrive. Cuts, fibers, and botanical dyes hold traces of time; each layer feels like a careful approach.',
 bio: 'Lin Yuqing works with paper, botanical dyes, and hand processes, asking what time a material can carry. Gathering, waiting, and folding again are all part of her practice.'
 },
 {
 id: 'afterimage', title: 'Shapes Left by Light', artist: 'Zhou Yicheng', category: 'Digital art', year: '2025',
 medium: 'Single-channel video and generative imagery', size: 'Video loop · 06:24', image: imageBase + 'image-5.webp',
 description: 'Color seems to appear just as it begins to fade. Zhou Yicheng shapes a moving-image study of memory’s afterimage: when the eye turns away, does the form still exist?',
 bio: 'Zhou Yicheng creates moving images and digital installations, exploring how technology preserves, translates, and forgets memory. Slowly shifting light invites viewers to notice the time of looking.'
 }
];
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const savedKey = 'stillroom-saved-artworks-v1';
let saved = new Set(JSON.parse(localStorage.getItem(savedKey) || '[]'));
let activeCategory = 'All';
let favoritesOnly = false;
let searchText = '';
let toastTimer;
const grid = $('#artworkGrid');
const modalBackdrop = $('#modalBackdrop');
const modalContent = $('#modalContent');
function escapeHtml(value) {
 return String(value).replace(/[&<>"']/g, char => ({
 '&': '&', '<': '<', '>': '>', '"': '"', "'": '''
 }[char]));
}
function render() {
 const visible = artworks.filter(work =>
 (activeCategory === 'All' || work.category === activeCategory) &&
 (!favoritesOnly || saved.has(work.id)) &&
 (!searchText || `${work.title} ${work.artist} ${work.category} ${work.medium}`.toLowerCase().includes(searchText.toLowerCase()))
 );
 grid.innerHTML = visible.map(work => `
 <article class="art-card">
 <div class="art-visual" data-open-work="${work.id}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(work.title)}">
 <img src="${work.image}" alt="${escapeHtml(work.title)}, ${escapeHtml(work.category)} by ${escapeHtml(work.artist)}" loading="lazy">
 <span class="work-number">SR — 0${artworks.indexOf(work) + 1}</span>
 <button class="favorite-button ${saved.has(work.id) ? 'is-saved' : ''}" data-save="${work.id}" aria-label="${saved.has(work.id) ? 'Remove from saved' : 'Save'} ${escapeHtml(work.title)}" aria-pressed="${saved.has(work.id)}">${saved.has(work.id) ? '♥' : '♡'}</button>
 </div>
 <div class="art-info">
 <div class="art-topline"><span class="art-category">${escapeHtml(work.category)}</span><span class="art-year">${escapeHtml(work.year)}</span></div>
 <h3 class="art-title" data-open-work="${work.id}">${escapeHtml(work.title)}</h3>
 <p class="artist-name" data-open-artist="${escapeHtml(work.artist)}">${escapeHtml(work.artist)}</p>
 <p class="art-medium">${escapeHtml(work.medium)}</p>
 </div>
 </article>`).join('');
 $('#emptyState').hidden = visible.length > 0;
 const workNoun = visible.length === 1 ? 'work' : 'works';
 $('#resultStatus').textContent = favoritesOnly ? `Saved works · ${visible.length}` : `Showing ${visible.length} ${workNoun}`;
 $('#savedCount').textContent = saved.size;
 $('#savedToggle').setAttribute('aria-pressed', favoritesOnly);
 $('#savedToggle .saved-heart').textContent = favoritesOnly ? '♥' : '♡';
 $('#clearFilters').hidden = activeCategory === 'All' && !searchText && !favoritesOnly;
 $$('.filter-chip').forEach(button => button.classList.toggle('selected', button.dataset.category === activeCategory));
}
function showToast(text) {
 const toast = $('#toast');
 toast.textContent = text;
 toast.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
}
function toggleSaved(id) {
 if (saved.has(id)) {
 saved.delete(id);
 showToast('Removed from saved works');
 } else {
 saved.add(id);
 showToast('Added to saved works');
 }
 localStorage.setItem(savedKey, JSON.stringify([...saved]));
 render();
}
function openModal(html) {
 modalContent.innerHTML = html;
 modalBackdrop.hidden = false;
 document.body.style.overflow = 'hidden';
 $('#modalClose').focus();
}
function closeModal() {
 modalBackdrop.hidden = true;
 document.body.style.overflow = '';
}
function openWork(id) {
 const work = artworks.find(item => item.id === id);
 if (!work) return;
 openModal(`
 <img class="modal-art-image" src="${work.image}" alt="${escapeHtml(work.title)}">
 <div class="modal-copy">
 <p class="modal-kicker">${escapeHtml(work.category)} / ${escapeHtml(work.year)}</p>
 <h2 id="modalTitle">${escapeHtml(work.title)}</h2>
 <p class="modal-artist" data-open-artist="${escapeHtml(work.artist)}">${escapeHtml(work.artist)} <span style="color:var(--accent)">↗</span></p>
 <p class="modal-description">${escapeHtml(work.description)}</p>
 <div class="modal-facts"><span>Medium${escapeHtml(work.medium)}</span><span>Dimensions${escapeHtml(work.size)}</span></div>
 <button class="modal-save" data-save="${work.id}">${saved.has(work.id) ? '♥　Saved' : '♡　Save artwork'}</button>
 </div>`);
}
function openArtist(name) {
 const artistWorks = artworks.filter(work => work.artist === name);
 const bio = artistWorks[0]?.bio || 'An artist exploring the ways we look and feel.';
 openModal(`
 <div class="artist-modal-copy">
 <p class="modal-kicker">ARTIST PROFILE</p>
 <h2 id="modalTitle">${escapeHtml(name)}</h2>
 <p class="modal-artist">Artist in the online exhibition The Edge of Perception</p>
 <p class="modal-description">${escapeHtml(bio)}</p>
 <div class="artist-works"><p class="artist-works-title">Works on view</p>${artistWorks.map(work => `<button class="artist-work-chip" data-open-work="${work.id}">${escapeHtml(work.title)} ↗</button>`).join('')}</div>
 </div>`);
}
function openExhibition() {
 openModal(`
 <div class="exhibition-modal">
 <img class="exhibit-image" src="${imageBase}image-1.webp" alt="Installation from The Edge of Perception">
 <p class="modal-kicker">ONLINE EXHIBITION / 2026–2027</p>
 <h2 id="modalTitle">The Edge of Perception</h2>
 <p class="modal-artist">Curated by Lin Yi-An</p>
 <p class="modal-description">When we touch a material, memory takes shape. Through light, paper, and traces of everyday life, four artists invite us to notice the small moments that often go unseen. This exhibition looks at how seeing begins. There is no need to rush toward an answer; bring your own sensations and begin with the first work.</p>
 <div class="modal-facts"><span>On viewNow through March 31, 2027</span><span>WorksPainting · Sculpture · Mixed media · Digital art</span><span>AccessFree online viewing</span></div>
 <button class="modal-save" data-scroll-artworks>Browse the artworks ↗</button>
 </div>`);
}
function resetFilters() {
 activeCategory = 'All';
 favoritesOnly = false;
 searchText = '';
 $('#artSearch').value = '';
 render();
}
grid.addEventListener('click', event => {
 const saveButton = event.target.closest('[data-save]');
 if (saveButton) {
 event.stopPropagation();
 toggleSaved(saveButton.dataset.save);
 return;
 }
 const work = event.target.closest('[data-open-work]');
 if (work) openWork(work.dataset.openWork);
 const artist = event.target.closest('[data-open-artist]');
 if (artist) openArtist(artist.dataset.openArtist);
});
grid.addEventListener('keydown', event => {
 if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-work]')) {
 event.preventDefault();
 openWork(event.target.dataset.openWork);
 }
});
modalContent.addEventListener('click', event => {
 const saveButton = event.target.closest('[data-save]');
 if (saveButton) {
 toggleSaved(saveButton.dataset.save);
 const activeSaveButton = document.querySelector('.modal-save');
 if (activeSaveButton) activeSaveButton.textContent = saved.has(saveButton.dataset.save) ? '♥　Saved' : '♡　Save artwork';
 return;
 }
 const work = event.target.closest('[data-open-work]');
 if (work) {
 openWork(work.dataset.openWork);
 return;
 }
 const artist = event.target.closest('[data-open-artist]');
 if (artist) {
 openArtist(artist.dataset.openArtist);
 return;
 }
 if (event.target.closest('[data-scroll-artworks]')) {
 closeModal();
 $('#artworks').scrollIntoView({ behavior: 'smooth' });
 }
});
$$('.filter-chip').forEach(button => button.addEventListener('click', () => {
 activeCategory = button.dataset.category;
 favoritesOnly = false;
 render();
}));
$('#artSearch').addEventListener('input', event => {
 searchText = event.target.value.trim();
 favoritesOnly = false;
 render();
});
$('#savedToggle').addEventListener('click', () => {
 favoritesOnly = !favoritesOnly;
 activeCategory = 'All';
 render();
 $('#artworks').scrollIntoView({ behavior: 'smooth' });
});
$('#clearFilters').addEventListener('click', resetFilters);
$('#resetSearch').addEventListener('click', resetFilters);
$('#featuredExhibition').addEventListener('click', event => {
 if (!event.target.closest('a')) openExhibition();
});
$('#featuredExhibition').addEventListener('keydown', event => {
 if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('a,button')) {
 event.preventDefault();
 openExhibition();
 }
});
$('#modalClose').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', event => {
 if (event.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && !modalBackdrop.hidden) closeModal();
 if (event.key === '/' && !event.target.matches('input,textarea')) {
 event.preventDefault();
 $('#artSearch').focus();
 }
});
$('#menuToggle').addEventListener('click', () => {
 const nav = $('.main-nav');
 const open = nav.classList.toggle('open');
 $('#menuToggle').setAttribute('aria-expanded', open);
});
$$('.main-nav a').forEach(link => link.addEventListener('click', () => {
 $('.main-nav').classList.remove('open');
 $('#menuToggle').setAttribute('aria-expanded', 'false');
}));
$('.search-open').addEventListener('click', () => {
 $('#artSearch').focus();
 $('#artworks').scrollIntoView({ behavior: 'smooth' });
});
$('#artistList').innerHTML = [...new Set(artworks.map(work => work.artist))].map((name, index) => {
 const work = artworks.find(item => item.artist === name);
 return `<article class="artist-row" data-open-artist="${escapeHtml(name)}" role="button" tabindex="0"><span class="artist-index">0${index + 1}</span><div><h3>${escapeHtml(name)}</h3><p>${escapeHtml(work.category)} · ${escapeHtml(work.medium)}</p></div><span class="artist-arrow" aria-hidden="true">↗</span></article>`;
}).join('');
$('#artistList').addEventListener('click', event => {
 const row = event.target.closest('[data-open-artist]');
 if (row) openArtist(row.dataset.openArtist);
});
$('#artistList').addEventListener('keydown', event => {
 if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-artist]')) {
 event.preventDefault();
 openArtist(event.target.dataset.openArtist);
 }
});
render();
// Exhibition image gallery inspired by the referenced chapter-detail structure.
const chapterSlides = [
 { src: './banana-logo-white.png', alt: 'Banana logo on a white background', caption: '', logo: true },
 { src: imageBase + 'image-1.webp', alt: 'Light falls across an installation made of sheer fabric, paper, and glass', caption: 'The Edge of Perception · Gallery view' },
 { src: imageBase + 'image-2.webp', alt: 'Tidal Memory, an oil painting by Chen Zhiwei', caption: 'Chen Zhiwei · Tidal Memory' },
 { src: imageBase + 'image-3.webp', alt: 'A Study of Light, a blown-glass sculpture by Xu Ting’an', caption: 'Xu Ting’an · A Study of Light' },
 { src: imageBase + 'image-4.webp', alt: 'The Paper Garden, a handmade paper collage by Lin Yuqing', caption: 'Lin Yuqing · The Paper Garden' }
];
let chapterSlideIndex = 0;
const galleryImage = $('#galleryImage');
const galleryRatio = $('#galleryRatio');
const galleryCaption = $('#galleryCaption');
const galleryThumbs = $('#galleryThumbs');
const chapterGallery = $('#chapterGallery');
let slideRequestId = 0;
function showChapterSlide(index) {
 const newIndex =
 (index + chapterSlides.length) % chapterSlides.length;
 const slide = chapterSlides[newIndex];
 const isLogoSlide = Boolean(slide.logo);
 const requestId = ++slideRequestId;
 // Hide the previous image immediately
 galleryImage.style.visibility = 'hidden';
 // Preload the next image
 const nextImage = new Image();
 nextImage.onload = function () {
 if (requestId !== slideRequestId) return;
 // Update the layout
 galleryImage.closest('.gallery-stage')
 .classList.toggle('is-logo-slide', isLogoSlide);
 chapterGallery.classList.toggle(
 'is-logo-slide', isLogoSlide
 );
 $('.hero').classList.toggle(
 'is-logo-slide', isLogoSlide
 );
 // Display the new image
 galleryImage.src = slide.src;
 galleryImage.alt = slide.alt;
 galleryImage.style.visibility = 'visible';
 chapterSlideIndex = newIndex;
 // Update counter and caption
 galleryRatio.textContent =
 `${chapterSlideIndex + 1} / ${chapterSlides.length}`;
 galleryCaption.textContent = slide.caption;
 // Update thumbnails
 $$('.gallery-thumb').forEach((button, itemIndex) => {
 button.classList.toggle(
 'active',
 itemIndex === chapterSlideIndex
 );
 button.setAttribute(
 'aria-current',
 itemIndex === chapterSlideIndex ? 'true' : 'false'
 );
 });
 };
 nextImage.onerror = function () {
 if (requestId !== slideRequestId) return;
 galleryImage.style.visibility = 'visible';
 console.error('Unable to load:', slide.src);
 };
 nextImage.src = slide.src;
}
if (galleryImage) {
 galleryThumbs.innerHTML = chapterSlides.map((slide, index) => {
 const label = slide.logo ? 'Show Banana logo' : `Show image ${index + 1}`;
 return `<button class="gallery-thumb ${index === 0 ? 'active' : ''}" data-gallery-index="${index}" aria-label="${label}" aria-current="${index === 0 ? 'true' : 'false'}"><img src="${slide.src}" alt loading="lazy"><span>0${index + 1}</span></button>`;
 }).join('');
 $('#galleryPrev').addEventListener('click', () => showChapterSlide(chapterSlideIndex - 1));
 $('#galleryNext').addEventListener('click', () => showChapterSlide(chapterSlideIndex + 1));
 galleryThumbs.addEventListener('click', event => {
 const button = event.target.closest('[data-gallery-index]');
 if (button) showChapterSlide(Number(button.dataset.galleryIndex));
 });
 $('#galleryViewAll').addEventListener('click', () => {
 galleryThumbs.hidden = false;
 $('#galleryViewAll').hidden = true;
 $('#galleryViewAll').setAttribute('aria-expanded', 'true');
 $('#galleryClose').hidden = false;
 $('#galleryClose').setAttribute('aria-expanded', 'true');
 $('#galleryClose').focus();
 });
 $('#galleryClose').addEventListener('click', () => {
 galleryThumbs.hidden = true;
 $('#galleryViewAll').hidden = false;
 $('#galleryViewAll').setAttribute('aria-expanded', 'false');
 $('#galleryClose').setAttribute('aria-expanded', 'false');
 $('#galleryClose').hidden = true;
 $('#galleryViewAll').focus();
 });
 $('#chapterGallery').addEventListener('keydown', event => {
 if (event.key === 'ArrowLeft') showChapterSlide(chapterSlideIndex - 1);
 if (event.key === 'ArrowRight') showChapterSlide(chapterSlideIndex + 1);
 });
}

我已經仔細檢查你貼出嘅完整 app.js。

✅ 好消息：你之前重複嘅 showChapterSlide 函數已經修正。

但我發現另一個重要問題，可能正正係 Slideshow 停留喺 1/5 嘅原因。

🔴 問題：圖片仍然使用 Manus 路徑
你目前第一行係：



const imageBase = '/manus-storage/public/async-images/vtBDn3hPbNKRYf5TgYmiL0/';
 
呢個係原本 Manus 網站嘅圖片路徑。

但你而家使用 GitHub Pages 發佈 Banana Art 網站。

當你按右箭嘴切換到 2/5，程式會嘗試載入：



/manus-storage/public/async-images/vtBDn3hPbNKRYf5TgYmiL0/image-1.webp
如果 GitHub Pages 冇呢個路徑，圖片就會載入失敗。

而你嘅程式只有喺圖片成功載入後，先更新 chapterSlideIndex 同 galleryRatio。

因此，圖片載入失敗就會令 Slideshow 一直停留喺 1/5。

✅ 第一步：修改圖片路徑
如果你嘅圖片檔案已經放喺 GitHub 儲存庫根目錄，例如：

image-1.webp
image-2.webp
image-3.webp
image-4.webp
image-5.webp
banana-logo-white.png
請打開 app.js。

找到第一行：



const imageBase = '/manus-storage/public/async-images/vtBDn3hPbNKRYf5TgYmiL0/';
 
將佢替換成：



const imageBase = './';
其他程式暫時唔需要修改。

修改後會點樣？
Slideshow	圖片
1/5	banana-logo-white.png
2/5	image-1.webp
3/5	image-2.webp
4/5	image-3.webp
5/5	image-4.webp
呢個修改亦會同步修正 Artworks 使用嘅圖片路徑。

✅ 第二步：儲存並測試
點擊 GitHub Commit changes。
等待 GitHub Pages 更新。
打開 bananaart.net。
按 Ctrl + Shift + R。
測試 1/5 → 2/5 → 3/5。
📌 我需要你確認一件事
喺 GitHub ginymat/bananaartgallery 入面，你有冇見到以下圖片檔案？



banana-logo-white.png
image-1.webp
image-2.webp
image-3.webp
image-4.webp
image-5.webp
A. 有，全部圖片都喺 GitHub。

B. 只有部分圖片。

C. 唔知道點樣檢查。

你答我 A、B 或 C 就可以。

確認圖片位置之後，我哋再處理 Banana Logo 閃到左邊嘅問題，避免同時修改太多程式而造成新錯誤。






A. 有，全部圖片都喺 GitHub。
好！✅ 既然你確認 6 張圖片全部都喺 GitHub，我哋可以繼續修復 Banana Art Slideshow。

✅ 第一步：確認圖片路徑
打開 GitHub → ginymat/bananaartgallery → app.js。

確認第一行已經改成：



const imageBase = './';
 
如果未修改，請改好並點擊 Commit changes。

✅ 第二步：測試 Slideshow
打開 bananaart.net。
按 Ctrl + Shift + R 重新載入。
點擊 Slideshow 右箭嘴 ›。
正常應該係：

1/5：Banana Logo
2/5：The Edge of Perception
3/5：Tidal Memory
4/5：A Study of Light
5/5：The Paper Garden
📌 請告訴我測試結果
A. ✅ 1/5 至 5/5 全部可以正常切換。

B. ❌ 仍然停留喺 1/5。

C. ⚠️ 可以切換，但 Banana Logo 仍然閃到左邊或消失。

你答我 A、B 或 C 就可以。

我哋下一步會根據結果修復 Logo 顯示問題，盡量保留你原本嘅網站設計。






const imageBase = './';
const artworks = [
 {
 id: 'tidal-memory', title: 'Tidal Memory', artist: 'Chen Zhiwei', category: 'Painting', year: '2026',
 medium: 'Oil and mineral pigments on canvas', size: '80 × 100 cm', image: imageBase + 'image-2.webp',
 description: 'When the sea recedes, more than a tide line remains. Layering deep blues and coral reds, Chen Zhiwei traces how memory returns to the body and quietly changes shape. The painting feels like a breathing coastline, moving between clarity and blur.',
 bio: 'Chen Zhiwei works with color and landscape, exploring coastal memory and embodied perception. Her paintings return like the tide, letting personal experience mingle with the rhythms of nature.'
 },
 {
 id: 'glass-study', title: 'A Study of Light', artist: "Xu Ting'an", category: 'Sculpture', year: '2025',
 medium: 'Blown glass and metal', size: 'Dimensions vary by site', image: imageBase + 'image-3.webp',
 description: 'A group of clear, irregular glass forms refracts light into quiet color. The work seems to shift as the viewer moves. Glass cannot hold light, yet it makes light unmistakably present.',
 bio: 'Xu Ting’an experiments with space through glass, metal, and light. Starting from familiar objects, she invites everyday materials to reveal another scale.'
 },
 {
 id: 'paper-garden', title: 'The Paper Garden', artist: 'Lin Yuqing', category: 'Mixed media', year: '2026',
 medium: 'Handmade paper, botanical dyes, and collage', size: '42 × 59.4 cm', image: imageBase + 'image-4.webp',
 description: 'Layers of handmade paper form a garden with no need to arrive. Cuts, fibers, and botanical dyes hold traces of time; each layer feels like a careful approach.',
 bio: 'Lin Yuqing works with paper, botanical dyes, and hand processes, asking what time a material can carry. Gathering, waiting, and folding again are all part of her practice.'
 },
 {
 id: 'afterimage', title: 'Shapes Left by Light', artist: 'Zhou Yicheng', category: 'Digital art', year: '2025',
 medium: 'Single-channel video and generative imagery', size: 'Video loop · 06:24', image: imageBase + 'image-5.webp',
 description: 'Color seems to appear just as it begins to fade. Zhou Yicheng shapes a moving-image study of memory’s afterimage: when the eye turns away, does the form still exist?',
 bio: 'Zhou Yicheng creates moving images and digital installations, exploring how technology preserves, translates, and forgets memory. Slowly shifting light invites viewers to notice the time of looking.'
 }
];
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const savedKey = 'stillroom-saved-artworks-v1';
let saved = new Set(JSON.parse(localStorage.getItem(savedKey) || '[]'));
let activeCategory = 'All';
let favoritesOnly = false;
let searchText = '';
let toastTimer;
const grid = $('#artworkGrid');
const modalBackdrop = $('#modalBackdrop');
const modalContent = $('#modalContent');
function escapeHtml(value) {
 return String(value).replace(/[&<>"']/g, char => ({
 '&': '&', '<': '<', '>': '>', '"': '"', "'": '''
 }[char]));
}
function render() {
 const visible = artworks.filter(work =>
 (activeCategory === 'All' || work.category === activeCategory) &&
 (!favoritesOnly || saved.has(work.id)) &&
 (!searchText || `${work.title} ${work.artist} ${work.category} ${work.medium}`.toLowerCase().includes(searchText.toLowerCase()))
 );
 grid.innerHTML = visible.map(work => `
 <article class="art-card">
 <div class="art-visual" data-open-work="${work.id}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(work.title)}">
 <img src="${work.image}" alt="${escapeHtml(work.title)}, ${escapeHtml(work.category)} by ${escapeHtml(work.artist)}" loading="lazy">
 <span class="work-number">SR — 0${artworks.indexOf(work) + 1}</span>
 <button class="favorite-button ${saved.has(work.id) ? 'is-saved' : ''}" data-save="${work.id}" aria-label="${saved.has(work.id) ? 'Remove from saved' : 'Save'} ${escapeHtml(work.title)}" aria-pressed="${saved.has(work.id)}">${saved.has(work.id) ? '♥' : '♡'}</button>
 </div>
 <div class="art-info">
 <div class="art-topline"><span class="art-category">${escapeHtml(work.category)}</span><span class="art-year">${escapeHtml(work.year)}</span></div>
 <h3 class="art-title" data-open-work="${work.id}">${escapeHtml(work.title)}</h3>
 <p class="artist-name" data-open-artist="${escapeHtml(work.artist)}">${escapeHtml(work.artist)}</p>
 <p class="art-medium">${escapeHtml(work.medium)}</p>
 </div>
 </article>`).join('');
 $('#emptyState').hidden = visible.length > 0;
 const workNoun = visible.length === 1 ? 'work' : 'works';
 $('#resultStatus').textContent = favoritesOnly ? `Saved works · ${visible.length}` : `Showing ${visible.length} ${workNoun}`;
 $('#savedCount').textContent = saved.size;
 $('#savedToggle').setAttribute('aria-pressed', favoritesOnly);
 $('#savedToggle .saved-heart').textContent = favoritesOnly ? '♥' : '♡';
 $('#clearFilters').hidden = activeCategory === 'All' && !searchText && !favoritesOnly;
 $$('.filter-chip').forEach(button => button.classList.toggle('selected', button.dataset.category === activeCategory));
}
function showToast(text) {
 const toast = $('#toast');
 toast.textContent = text;
 toast.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
}
function toggleSaved(id) {
 if (saved.has(id)) {
 saved.delete(id);
 showToast('Removed from saved works');
 } else {
 saved.add(id);
 showToast('Added to saved works');
 }
 localStorage.setItem(savedKey, JSON.stringify([...saved]));
 render();
}
function openModal(html) {
 modalContent.innerHTML = html;
 modalBackdrop.hidden = false;
 document.body.style.overflow = 'hidden';
 $('#modalClose').focus();
}
function closeModal() {
 modalBackdrop.hidden = true;
 document.body.style.overflow = '';
}
function openWork(id) {
 const work = artworks.find(item => item.id === id);
 if (!work) return;
 openModal(`
 <img class="modal-art-image" src="${work.image}" alt="${escapeHtml(work.title)}">
 <div class="modal-copy">
 <p class="modal-kicker">${escapeHtml(work.category)} / ${escapeHtml(work.year)}</p>
 <h2 id="modalTitle">${escapeHtml(work.title)}</h2>
 <p class="modal-artist" data-open-artist="${escapeHtml(work.artist)}">${escapeHtml(work.artist)} <span style="color:var(--accent)">↗</span></p>
 <p class="modal-description">${escapeHtml(work.description)}</p>
 <div class="modal-facts"><span>Medium${escapeHtml(work.medium)}</span><span>Dimensions${escapeHtml(work.size)}</span></div>
 <button class="modal-save" data-save="${work.id}">${saved.has(work.id) ? '♥　Saved' : '♡　Save artwork'}</button>
 </div>`);
}
function openArtist(name) {
 const artistWorks = artworks.filter(work => work.artist === name);
 const bio = artistWorks[0]?.bio || 'An artist exploring the ways we look and feel.';
 openModal(`
 <div class="artist-modal-copy">
 <p class="modal-kicker">ARTIST PROFILE</p>
 <h2 id="modalTitle">${escapeHtml(name)}</h2>
 <p class="modal-artist">Artist in the online exhibition The Edge of Perception</p>
 <p class="modal-description">${escapeHtml(bio)}</p>
 <div class="artist-works"><p class="artist-works-title">Works on view</p>${artistWorks.map(work => `<button class="artist-work-chip" data-open-work="${work.id}">${escapeHtml(work.title)} ↗</button>`).join('')}</div>
 </div>`);
}
function openExhibition() {
 openModal(`
 <div class="exhibition-modal">
 <img class="exhibit-image" src="${imageBase}image-1.webp" alt="Installation from The Edge of Perception">
 <p class="modal-kicker">ONLINE EXHIBITION / 2026–2027</p>
 <h2 id="modalTitle">The Edge of Perception</h2>
 <p class="modal-artist">Curated by Lin Yi-An</p>
 <p class="modal-description">When we touch a material, memory takes shape. Through light, paper, and traces of everyday life, four artists invite us to notice the small moments that often go unseen. This exhibition looks at how seeing begins. There is no need to rush toward an answer; bring your own sensations and begin with the first work.</p>
 <div class="modal-facts"><span>On viewNow through March 31, 2027</span><span>WorksPainting · Sculpture · Mixed media · Digital art</span><span>AccessFree online viewing</span></div>
 <button class="modal-save" data-scroll-artworks>Browse the artworks ↗</button>
 </div>`);
}
function resetFilters() {
 activeCategory = 'All';
 favoritesOnly = false;
 searchText = '';
 $('#artSearch').value = '';
 render();
}
grid.addEventListener('click', event => {
 const saveButton = event.target.closest('[data-save]');
 if (saveButton) {
 event.stopPropagation();
 toggleSaved(saveButton.dataset.save);
 return;
 }
 const work = event.target.closest('[data-open-work]');
 if (work) openWork(work.dataset.openWork);
 const artist = event.target.closest('[data-open-artist]');
 if (artist) openArtist(artist.dataset.openArtist);
});
grid.addEventListener('keydown', event => {
 if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-work]')) {
 event.preventDefault();
 openWork(event.target.dataset.openWork);
 }
});
modalContent.addEventListener('click', event => {
 const saveButton = event.target.closest('[data-save]');
 if (saveButton) {
 toggleSaved(saveButton.dataset.save);
 const activeSaveButton = document.querySelector('.modal-save');
 if (activeSaveButton) activeSaveButton.textContent = saved.has(saveButton.dataset.save) ? '♥　Saved' : '♡　Save artwork';
 return;
 }
 const work = event.target.closest('[data-open-work]');
 if (work) {
 openWork(work.dataset.openWork);
 return;
 }
 const artist = event.target.closest('[data-open-artist]');
 if (artist) {
 openArtist(artist.dataset.openArtist);
 return;
 }
 if (event.target.closest('[data-scroll-artworks]')) {
 closeModal();
 $('#artworks').scrollIntoView({ behavior: 'smooth' });
 }
});
$$('.filter-chip').forEach(button => button.addEventListener('click', () => {
 activeCategory = button.dataset.category;
 favoritesOnly = false;
 render();
}));
$('#artSearch').addEventListener('input', event => {
 searchText = event.target.value.trim();
 favoritesOnly = false;
 render();
});
$('#savedToggle').addEventListener('click', () => {
 favoritesOnly = !favoritesOnly;
 activeCategory = 'All';
 render();
 $('#artworks').scrollIntoView({ behavior: 'smooth' });
});
$('#clearFilters').addEventListener('click', resetFilters);
$('#resetSearch').addEventListener('click', resetFilters);
$('#featuredExhibition').addEventListener('click', event => {
 if (!event.target.closest('a')) openExhibition();
});
$('#featuredExhibition').addEventListener('keydown', event => {
 if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('a,button')) {
 event.preventDefault();
 openExhibition();
 }
});
$('#modalClose').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', event => {
 if (event.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && !modalBackdrop.hidden) closeModal();
 if (event.key === '/' && !event.target.matches('input,textarea')) {
 event.preventDefault();
 $('#artSearch').focus();
 }
});
$('#menuToggle').addEventListener('click', () => {
 const nav = $('.main-nav');
 const open = nav.classList.toggle('open');
 $('#menuToggle').setAttribute('aria-expanded', open);
});
$$('.main-nav a').forEach(link => link.addEventListener('click', () => {
 $('.main-nav').classList.remove('open');
 $('#menuToggle').setAttribute('aria-expanded', 'false');
}));
$('.search-open').addEventListener('click', () => {
 $('#artSearch').focus();
 $('#artworks').scrollIntoView({ behavior: 'smooth' });
});
$('#artistList').innerHTML = [...new Set(artworks.map(work => work.artist))].map((name, index) => {
 const work = artworks.find(item => item.artist === name);
 return `<article class="artist-row" data-open-artist="${escapeHtml(name)}" role="button" tabindex="0"><span class="artist-index">0${index + 1}</span><div><h3>${escapeHtml(name)}</h3><p>${escapeHtml(work.category)} · ${escapeHtml(work.medium)}</p></div><span class="artist-arrow" aria-hidden="true">↗</span></article>`;
}).join('');
$('#artistList').addEventListener('click', event => {
 const row = event.target.closest('[data-open-artist]');
 if (row) openArtist(row.dataset.openArtist);
});
$('#artistList').addEventListener('keydown', event => {
 if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-artist]')) {
 event.preventDefault();
 openArtist(event.target.dataset.openArtist);
 }
});
render();
// Exhibition image gallery inspired by the referenced chapter-detail structure.
const chapterSlides = [
 { src: './banana-logo-white.png', alt: 'Banana logo on a white background', caption: '', logo: true },
 { src: imageBase + 'image-1.webp', alt: 'Light falls across an installation made of sheer fabric, paper, and glass', caption: 'The Edge of Perception · Gallery view' },
 { src: imageBase + 'image-2.webp', alt: 'Tidal Memory, an oil painting by Chen Zhiwei', caption: 'Chen Zhiwei · Tidal Memory' },
 { src: imageBase + 'image-3.webp', alt: 'A Study of Light, a blown-glass sculpture by Xu Ting’an', caption: 'Xu Ting’an · A Study of Light' },
 { src: imageBase + 'image-4.webp', alt: 'The Paper Garden, a handmade paper collage by Lin Yuqing', caption: 'Lin Yuqing · The Paper Garden' }
];
let chapterSlideIndex = 0;
const galleryImage = $('#galleryImage');
const galleryRatio = $('#galleryRatio');
const galleryCaption = $('#galleryCaption');
const galleryThumbs = $('#galleryThumbs');
const chapterGallery = $('#chapterGallery');
let slideRequestId = 0;
function showChapterSlide(index) {
 const newIndex =
 (index + chapterSlides.length) % chapterSlides.length;
 const slide = chapterSlides[newIndex];
 const isLogoSlide = Boolean(slide.logo);
 const requestId = ++slideRequestId;
 // Hide the previous image immediately
 galleryImage.style.visibility = 'hidden';
 // Preload the next image
 const nextImage = new Image();
 nextImage.onload = function () {
 if (requestId !== slideRequestId) return;
 // Update the layout
 galleryImage.closest('.gallery-stage')
 .classList.toggle('is-logo-slide', isLogoSlide);
 chapterGallery.classList.toggle(
 'is-logo-slide', isLogoSlide
 );
 $('.hero').classList.toggle(
 'is-logo-slide', isLogoSlide
 );
 // Display the new image
 galleryImage.src = slide.src;
 galleryImage.alt = slide.alt;
 galleryImage.style.visibility = 'visible';
 chapterSlideIndex = newIndex;
 // Update counter and caption
 galleryRatio.textContent =
 `${chapterSlideIndex + 1} / ${chapterSlides.length}`;
 galleryCaption.textContent = slide.caption;
 // Update thumbnails
 $$('.gallery-thumb').forEach((button, itemIndex) => {
 button.classList.toggle(
 'active',
 itemIndex === chapterSlideIndex
 );
 button.setAttribute(
 'aria-current',
 itemIndex === chapterSlideIndex ? 'true' : 'false'
 );
 });
 };
 nextImage.onerror = function () {
 if (requestId !== slideRequestId) return;
 galleryImage.style.visibility = 'visible';
 console.error('Unable to load:', slide.src);
 };
 nextImage.src = slide.src;
}
if (galleryImage) {
 galleryThumbs.innerHTML = chapterSlides.map((slide, index) => {
 const label = slide.logo ? 'Show Banana logo' : `Show image ${index + 1}`;
 return `<button class="gallery-thumb ${index === 0 ? 'active' : ''}" data-gallery-index="${index}" aria-label="${label}" aria-current="${index === 0 ? 'true' : 'false'}"><img src="${slide.src}" alt loading="lazy"><span>0${index + 1}</span></button>`;
 }).join('');
 $('#galleryPrev').addEventListener('click', () => showChapterSlide(chapterSlideIndex - 1));
 $('#galleryNext').addEventListener('click', () => showChapterSlide(chapterSlideIndex + 1));
 galleryThumbs.addEventListener('click', event => {
 const button = event.target.closest('[data-gallery-index]');
 if (button) showChapterSlide(Number(button.dataset.galleryIndex));
 });
 $('#galleryViewAll').addEventListener('click', () => {
 galleryThumbs.hidden = false;
 $('#galleryViewAll').hidden = true;
 $('#galleryViewAll').setAttribute('aria-expanded', 'true');
 $('#galleryClose').hidden = false;
 $('#galleryClose').setAttribute('aria-expanded', 'true');
 $('#galleryClose').focus();
 });
 $('#galleryClose').addEventListener('click', () => {
 galleryThumbs.hidden = true;
 $('#galleryViewAll').hidden = false;
 $('#galleryViewAll').setAttribute('aria-expanded', 'false');
 $('#galleryClose').setAttribute('aria-expanded', 'false');
 $('#galleryClose').hidden = true;
 $('#galleryViewAll').focus();
 });
 $('#chapterGallery').addEventListener('keydown', event => {
 if (event.key === 'ArrowLeft') showChapterSlide(chapterSlideIndex - 1);
 if (event.key === 'ArrowRight') showChapterSlide(chapterSlideIndex + 1);
 });
}

我已經檢查你提供嘅完整 app.js。✅

好消息：你之前重複嘅 function showChapterSlide(index) 問題已經修正。

而家 Slideshow 嘅主要程式結構係正確嘅，但仍然有一個地方值得修改。

🔍 發現問題
你目前嘅程式會等下一張圖片載入成功，先更新 Slideshow。

如果圖片載入失敗：

圖片可能停留喺上一張。
數字可能一直顯示 1 / 5。
使用者會覺得右箭嘴冇反應。
另外，Logo 閃到左邊亦可能同 styles.css 嘅圖片定位或過渡效果有關。

✅ 第一步：修改 showChapterSlide
請喺 app.js 搵到：



function showChapterSlide(index) {
將整個函數替換成以下版本。

由 function showChapterSlide(index) { 開始，直到 nextImage.src = slide.src; 後面嘅 } 為止。



function showChapterSlide(index) {
  const newIndex =
    (index + chapterSlides.length) % chapterSlides.length;
 
  const slide = chapterSlides[newIndex];
  const isLogoSlide = Boolean(slide.logo);
 
  const requestId = ++slideRequestId;
 
  // Update slide index immediately
  chapterSlideIndex = newIndex;
 
  // Hide previous image
  galleryImage.style.visibility = 'hidden';
 
  // Update layout
  galleryImage.closest('.gallery-stage')
    .classList.toggle('is-logo-slide', isLogoSlide);
 
  chapterGallery.classList.toggle(
    'is-logo-slide', isLogoSlide
  );
 
  $('.hero').classList.toggle(
    'is-logo-slide', isLogoSlide
  );
 
  // Update counter
  galleryRatio.textContent =
    `${chapterSlideIndex + 1} / ${chapterSlides.length}`;
 
  // Update caption
  galleryCaption.textContent = slide.caption;
 
  // Update thumbnails
  $$('.gallery-thumb').forEach((button, itemIndex) => {
    button.classList.toggle(
      'active',
      itemIndex === chapterSlideIndex
    );
 
    button.setAttribute(
      'aria-current',
      itemIndex === chapterSlideIndex ? 'true' : 'false'
    );
  });
 
  // Preload next image
  const nextImage = new Image();
 
  nextImage.onload = function () {
    if (requestId !== slideRequestId) return;
 
    galleryImage.src = slide.src;
    galleryImage.alt = slide.alt;
    galleryImage.style.visibility = 'visible';
  };
 
  nextImage.onerror = function () {
    if (requestId !== slideRequestId) return;
 
    galleryImage.style.visibility = 'visible';
 
    console.error('Unable to load:', slide.src);
  };
 
  nextImage.src = slide.src;
}

if (galleryImage) {
  galleryThumbs.innerHTML = chapterSlides.map((slide, index) => {
    const label = slide.logo ? 'Show Banana logo' : `Show image ${index + 1}`;
    return `<button class="gallery-thumb ${index === 0 ? 'active' : ''}" data-gallery-index="${index}" aria-label="${label}" aria-current="${index === 0 ? 'true' : 'false'}"><img src="${slide.src}" alt="" loading="lazy"><span>0${index + 1}</span></button>`;
  }).join('');
  $('#galleryPrev').addEventListener('click', () => showChapterSlide(chapterSlideIndex - 1));
  $('#galleryNext').addEventListener('click', () => showChapterSlide(chapterSlideIndex + 1));
  galleryThumbs.addEventListener('click', event => {
    const button = event.target.closest('[data-gallery-index]');
    if (button) showChapterSlide(Number(button.dataset.galleryIndex));
  });
  $('#galleryViewAll').addEventListener('click', () => {
    galleryThumbs.hidden = false;
    $('#galleryViewAll').hidden = true;
    $('#galleryViewAll').setAttribute('aria-expanded', 'true');
    $('#galleryClose').hidden = false;
    $('#galleryClose').setAttribute('aria-expanded', 'true');
    $('#galleryClose').focus();
  });
  $('#galleryClose').addEventListener('click', () => {
    galleryThumbs.hidden = true;
    $('#galleryViewAll').hidden = false;
    $('#galleryViewAll').setAttribute('aria-expanded', 'false');
    $('#galleryClose').setAttribute('aria-expanded', 'false');
    $('#galleryClose').hidden = true;
    $('#galleryViewAll').focus();
  });
  $('#chapterGallery').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showChapterSlide(chapterSlideIndex - 1);
    if (event.key === 'ArrowRight') showChapterSlide(chapterSlideIndex + 1);
  });
}
