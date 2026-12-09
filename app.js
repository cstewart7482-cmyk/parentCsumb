/* Site resource URLs */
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
const boardStatus = document.getElementById('boardStatus');

const SUPABASE_URL = 'https://tjidxztmfuoktsoplumg.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_vSrsfJ1GGHe-e-Vm3NiEbg_9DrF6z3_';
const supabaseClient = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
let posts = [];

const categoryLabels = {
  childcare: {en:'Childcare', es:'Cuidado infantil'},
  products: {en:'Products & brands', es:'Productos y marcas'},
  campus: {en:'Campus life', es:'Vida en el campus'}
};

function setBoardStatus(message, isError = false) {
  if (!boardStatus) return;
  boardStatus.textContent = message;
  boardStatus.classList.toggle('error', isError);
}

function formatPostDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(currentLanguage === 'es' ? 'es-US' : 'en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

function renderPosts() {
  if (!postsElement) return;
  const filter = categoryFilter ? categoryFilter.value : 'all';
  const visible = posts.filter((post) => filter === 'all' || post.category === filter);
  postsElement.innerHTML = visible.length
    ? visible.map((post) => `<article class="post"><div class="post-meta"><strong>${escapeHtml(post.name)}</strong><span class="tag">${escapeHtml(categoryLabels[post.category]?.[currentLanguage] || post.category)}</span> · ${escapeHtml(formatPostDate(post.created_at))}</div><p>${escapeHtml(post.body)}</p></article>`).join('')
    : `<p class="post">${currentLanguage === 'en' ? 'No posts in this topic yet.' : 'Todavía no hay publicaciones sobre este tema.'}</p>`;
}

async function loadPosts() {
  if (!supabaseClient) {
    setBoardStatus(currentLanguage === 'en' ? 'The chatboard could not connect to its database.' : 'El tablero no pudo conectarse a su base de datos.', true);
    return;
  }
  const { data, error } = await supabaseClient
    .from('posts')
    .select('id, name, category, body, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) {
    const details = [error.message, error.details, error.hint].filter(Boolean).join(' ');
    setBoardStatus(
      currentLanguage === 'en'
        ? `Database error: ${details}`
        : `Error de base de datos: ${details}`,
      true
    );
    return;
  }
  posts = data || [];
  setBoardStatus('');
  renderPosts();
}

function subscribeToPosts() {
  if (!supabaseClient) return;
  supabaseClient
    .channel('public-posts')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => loadPosts())
    .subscribe();
}

function escapeHtml(text) {
  return String(text).replace(/[&<>'"]/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;', '"':'&quot;'}[char]));
}

if (categoryFilter) categoryFilter.addEventListener('change', renderPosts);
if (postForm) postForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('postName').value.trim();
  const category = document.getElementById('postCategory').value;
  const body = document.getElementById('postBody').value.trim();
  const submitButton = postForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  const { error } = await supabaseClient.from('posts').insert({ name, category, body });
  submitButton.disabled = false;
  if (error) {
    const details = [error.message, error.details, error.hint].filter(Boolean).join(' ');
    setBoardStatus(
      currentLanguage === 'en'
        ? `Database error: ${details}`
        : `Error de base de datos: ${details}`,
      true
    );
    return;
  }
  postForm.reset();
  await loadPosts();
});

renderChildcareLinks();
loadPosts();
subscribeToPosts();
