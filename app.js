/* Replace these temporary URLs with your real resources. Keep the names so the page can render them automatically. */
const tmpLinks = {
  calculator: 'https://docs.google.com/spreadsheets/',
  childcareReferral: 'https://www.cde.ca.gov/sp/cd/re/montereyrr.asp',
  childcareSalinas: 'https://www.salinachildcare.org',
  childcareMontereyCounty: 'https://montereycountychildcare.org',
  childcareCampus: '#'
};

const childcareLinkData = [
  ['Monterey County Resource & Referral', 'Recursos y referencias del condado de Monterey', tmpLinks.childcareReferral, 'California Department of Education childcare resource and referral', 'Recursos y referencias del Departamento de Educación de California'],
  ['Salinas childcare & local resources', 'Cuidado infantil y recursos locales de Salinas', tmpLinks.childcareSalinas, 'Local childcare information and resources', 'Información y recursos locales de cuidado infantil'],
  ['Monterey County childcare', 'Cuidado infantil del condado de Monterey', tmpLinks.childcareMontereyCounty, 'Monterey County childcare information', 'Información de cuidado infantil del condado de Monterey'],
  ['Campus childcare resources', 'Recursos de cuidado infantil del campus', tmpLinks.childcareCampus, 'Replace with a verified CSUMB link', 'Reemplaza con un enlace verificado de CSUMB']
];

const languageToggle = document.getElementById('languageToggle');
let currentLanguage = 'en';
function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.querySelectorAll('[data-en][data-es]').forEach((element) => {
    element.textContent = element.dataset[language];
  });
  document.querySelectorAll('option[data-en][data-es]').forEach((option) => {
    option.textContent = option.dataset[language];
  });
  const placeholders = language === 'en'
    ? {postName:'First name or nickname', postBody:'What would you like other parents to know?'}
    : {postName:'Nombre o apodo', postBody:'¿Qué te gustaría compartir con otros padres?'};
  if (document.getElementById('postName')) document.getElementById('postName').placeholder = placeholders.postName;
  if (document.getElementById('postBody')) document.getElementById('postBody').placeholder = placeholders.postBody;
  if (postsElement) renderPosts();
  if (childcareLinks) renderChildcareLinks();
  if (languageToggle) languageToggle.textContent = language === 'en' ? 'Español' : 'English';
}
if (languageToggle) languageToggle.addEventListener('click', () => setLanguage(currentLanguage === 'en' ? 'es' : 'en'));

const calculatorLink = document.getElementById('calculatorLink');
if (calculatorLink) calculatorLink.href = tmpLinks.calculator;
const childcareLinks = document.getElementById('childcareLinks');
function renderChildcareLinks() {
  if (childcareLinks) childcareLinks.innerHTML = childcareLinkData.map(([label, labelEs, href, note, noteEs]) => `<a class="temp-link" href="${href}" target="_blank" rel="noopener">${currentLanguage === 'en' ? label : labelEs} <span>${currentLanguage === 'en' ? note : noteEs} ↗</span></a>`).join('');
}
renderChildcareLinks();
const showCalculator = document.getElementById('showCalculator');
if (showCalculator) showCalculator.addEventListener('click', () => {
  const preview = document.getElementById('calculatorPreview');
  preview.innerHTML = `<iframe title="Embedded budgeting spreadsheet" src="${tmpLinks.calculator}" style="width:100%;height:100%;min-height:360px;border:0"></iframe>`;
  showCalculator.textContent = 'Spreadsheet embedded';
  showCalculator.disabled = true;
});

const postsElement = document.getElementById('posts');
const postForm = document.getElementById('postForm');
const categoryFilter = document.getElementById('categoryFilter');
const starterPosts = [
  {name:'Maya', category:'childcare', body:'Has anyone found a part-time care option that works with evening classes?', date:'Today'},
  {name:'Jordan', category:'products', body:'We have had good luck buying gently used clothing bundles instead of purchasing everything new.', date:'Yesterday'},
  {name:'Alex', category:'campus', body:'The best student-parent tip I have learned: put all campus deadlines and childcare dates in one shared calendar.', date:'2 days ago'}
];
let posts = JSON.parse(localStorage.getItem('otterFamilyPosts') || 'null') || starterPosts;
const categoryLabels = {
  childcare: {en:'Childcare', es:'Cuidado infantil'},
  products: {en:'Products & brands', es:'Productos y marcas'},
  campus: {en:'Campus life', es:'Vida en el campus'}
};
function renderPosts() {
  if (!postsElement) return;
  const filter = categoryFilter ? categoryFilter.value : 'all';
  const visible = posts.filter((post) => filter === 'all' || post.category === filter);
  postsElement.innerHTML = visible.length ? visible.map((post) => `<article class="post"><div class="post-meta"><strong>${escapeHtml(post.name)}</strong><span class="tag">${escapeHtml(categoryLabels[post.category]?.[currentLanguage] || post.category)}</span> · ${escapeHtml(post.date)}</div><p>${escapeHtml(post.body)}</p></article>`).join('') : `<p class="post">${currentLanguage === 'en' ? 'No posts in this topic yet.' : 'Todavía no hay publicaciones sobre este tema.'}</p>`;
}
function escapeHtml(text) { return String(text).replace(/[&<>'"]/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;', '"':'&quot;'}[char])); }
if (categoryFilter) categoryFilter.addEventListener('change', renderPosts);
if (postForm) postForm.addEventListener('submit', (event) => {
  event.preventDefault();
  posts.unshift({name:document.getElementById('postName').value, category:document.getElementById('postCategory').value, body:document.getElementById('postBody').value, date:'Just now'});
  localStorage.setItem('otterFamilyPosts', JSON.stringify(posts));
  postForm.reset(); renderPosts();
});
renderPosts();
