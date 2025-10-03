/* ====== Swiper init ====== */
const swiper = new Swiper('.swiper', {
  loop: true,
  navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  pagination: { el: '.swiper-pagination', clickable: true },
});

/* ====== Enhanced Dragging System ====== */
let pointerDown = false;
let pointerMoved = false;
let startX = 0, startY = 0;
let dragOffsetX = 0, dragOffsetY = 0;
let draggingBlock = null;
let candidateBlock = null;
const THRESHOLD = 6;

document.addEventListener('pointerdown', (ev) => {
  const block = ev.target.closest('.text-block');
  if (!block) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;

  candidateBlock = block;
  pointerDown = true;
  pointerMoved = false;
  startX = ev.clientX;
  startY = ev.clientY;

  try { block.setPointerCapture && block.setPointerCapture(ev.pointerId); } catch(e){}
  ev.preventDefault();
});

document.addEventListener('pointermove', (ev) => {
  if (!pointerDown || !candidateBlock) return;

  const dx = ev.clientX - startX;
  const dy = ev.clientY - startY;
  
  if (!pointerMoved && Math.hypot(dx, dy) > THRESHOLD) {
    pointerMoved = true;
    draggingBlock = candidateBlock;
    draggingBlock.classList.add('active');

    const rect = draggingBlock.getBoundingClientRect();
    dragOffsetX = ev.clientX - rect.left;
    dragOffsetY = ev.clientY - rect.top;

    swiper.allowTouchMove = false;
  }

  if (pointerMoved && draggingBlock) {
    const slide = draggingBlock.closest('.swiper-slide');
    const slideRect = slide.getBoundingClientRect();

    let x = ev.clientX - slideRect.left - dragOffsetX;
    let y = ev.clientY - slideRect.top - dragOffsetY;

    x = Math.max(0, Math.min(x, slideRect.width - draggingBlock.offsetWidth));
    y = Math.max(0, Math.min(y, slideRect.height - draggingBlock.offsetHeight));

    draggingBlock.style.left = x + 'px';
    draggingBlock.style.top = y + 'px';
  }
});

document.addEventListener('pointerup', (ev) => {
  if (!pointerDown) return;

  try { candidateBlock && candidateBlock.releasePointerCapture && candidateBlock.releasePointerCapture(ev.pointerId); } catch(e){}

  if (pointerMoved && draggingBlock) {
    draggingBlock.classList.remove('active');
    draggingBlock = null;
    swiper.allowTouchMove = true;
  } else if (candidateBlock && !pointerMoved) {
    document.querySelectorAll('.text-block').forEach(b => b.classList.remove('active'));
    candidateBlock.classList.add('active');
    candidateBlock.focus && candidateBlock.focus();
    editorInput.value = candidateBlock.textContent.trim();
    updateSidebarWithBlock(candidateBlock);
  }

  pointerDown = false;
  pointerMoved = false;
  candidateBlock = null;
});

/* ====== Enhanced Editor Controls ====== */
const editorInput = document.getElementById('editor');
const fontSelect = document.getElementById('font-selector');
const languageSelect = document.getElementById('language-selector');
const addBtn = document.getElementById('add-btn');
const deleteBtn = document.getElementById('delete-btn');
const resetBtn = document.getElementById('reset-btn');
const entranceAnimationSelect = document.getElementById('entrance-animation');
const exitAnimationSelect = document.getElementById('exit-animation');

// Compact Controls Elements
let colorIcon, colorPicker;
let fontSizeIcon, fontSizeSelector, fontSizeOptions;
let lineHeightIcon, lineHeightSelector, lineHeightOptions;
let alignmentIcon, alignmentSelector, alignmentOptions;

// Initialize compact controls after DOM is loaded
function initializeCompactControls() {
  // Color Picker
  colorIcon = document.getElementById('color-icon');
  colorPicker = document.getElementById('color-picker');

  colorIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    hideAllSelectors();
    colorPicker.style.display = (colorPicker.style.display === 'block') ? 'none' : 'block';
  });

  colorPicker.addEventListener('input', (e) => {
    const block = document.querySelector('.text-block.active');
    if (block) {
      block.style.color = e.target.value;
    }
  });

  // Font Size Control
  fontSizeIcon = document.getElementById('font-size-icon');
  fontSizeSelector = document.getElementById('font-size-selector');

  generateFontSizeOptions();
  fontSizeOptions = document.querySelectorAll('.font-size-option');

  fontSizeIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    hideAllSelectors();
    fontSizeSelector.style.display = (fontSizeSelector.style.display === 'flex') ? 'none' : 'flex';
  });

  fontSizeOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      fontSizeOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      const block = document.querySelector('.text-block.active');
      if (block) block.style.fontSize = option.getAttribute('data-size') + 'px';
      fontSizeSelector.style.display = 'none';
    });
  });

  // Line Height Control
  lineHeightIcon = document.getElementById('line-height-icon');
  lineHeightSelector = document.getElementById('line-height-selector');

  generateLineHeightOptions();
  lineHeightOptions = document.querySelectorAll('.line-height-option');

  lineHeightIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    hideAllSelectors();
    lineHeightSelector.style.display = (lineHeightSelector.style.display === 'flex') ? 'none' : 'flex';
  });

  lineHeightOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      lineHeightOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      const block = document.querySelector('.text-block.active');
      if (block) block.style.lineHeight = option.getAttribute('data-height');
      lineHeightSelector.style.display = 'none';
    });
  });

  // Alignment Control
  alignmentIcon = document.getElementById('alignment-icon');
  alignmentSelector = document.getElementById('alignment-selector');
  alignmentOptions = document.querySelectorAll('.alignment-option');

  alignmentIcon.addEventListener('click', (e) => {
    e.stopPropagation();
    hideAllSelectors();
    alignmentSelector.style.display = (alignmentSelector.style.display === 'grid') ? 'none' : 'grid';
  });

  alignmentOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      alignmentOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      const block = document.querySelector('.text-block.active');
      if (block) block.style.textAlign = option.getAttribute('data-align');
      const align = option.getAttribute('data-align');
      alignmentIcon.innerHTML = `<i class="fas fa-align-${align}"></i>`;
      alignmentSelector.style.display = 'none';
    });
  });
}

// Generate font size options (8 to 50)
function generateFontSizeOptions() {
  if (!fontSizeSelector) return;
  fontSizeSelector.innerHTML = '';
  for (let i = 8; i <= 50; i += 2) {
    const option = document.createElement('div');
    option.className = 'font-size-option';
    option.setAttribute('data-size', i);
    option.textContent = `${i}px`;
    if (i === 16) option.classList.add('active');
    fontSizeSelector.appendChild(option);
  }
}

// Generate line height options
function generateLineHeightOptions() {
  if (!lineHeightSelector) return;
  lineHeightSelector.innerHTML = '';
  const lineHeights = [0.8,1.0,1.2,1.4,1.6,1.8,2.0,2.2,2.4,2.6,2.8,3.0];
  lineHeights.forEach(height => {
    const option = document.createElement('div');
    option.className = 'line-height-option';
    option.setAttribute('data-height', height);
    option.textContent = height;
    if (height === 1.4) option.classList.add('active');
    lineHeightSelector.appendChild(option);
  });
}

// Hide all selectors
function hideAllSelectors() {
  if (colorPicker) colorPicker.style.display = 'none';
  if (fontSizeSelector) fontSizeSelector.style.display = 'none';
  if (lineHeightSelector) lineHeightSelector.style.display = 'none';
  if (alignmentSelector) alignmentSelector.style.display = 'none';
}

// Editor input
editorInput.addEventListener('input', (e) => {
  const block = document.querySelector('.text-block.active');
  if (!block) return;
  block.textContent = e.target.value;
  if (!block.hasAttribute('data-original')) block.setAttribute('data-original', e.target.value.trim());
});

// Font family
fontSelect.addEventListener('change', () => {
  const block = document.querySelector('.text-block.active');
  if (block) block.style.fontFamily = fontSelect.value;
});

// Animations
entranceAnimationSelect.addEventListener('change', () => {
  const block = document.querySelector('.text-block.active');
  if (!block) return;
  block.classList.remove('animate-fadeIn','animate-slideIn','animate-bounceIn','animate-zoomIn');
  const anim = entranceAnimationSelect.value;
  if(anim !== 'none') block.classList.add(`animate-${anim}`);
});

exitAnimationSelect.addEventListener('change', () => {
  const block = document.querySelector('.text-block.active');
  if (!block) return;
  block.classList.remove('animate-fadeOut','animate-slideOut','animate-bounceOut','animate-zoomOut');
  const anim = exitAnimationSelect.value;
  if(anim !== 'none') block.classList.add(`animate-${anim}`);
});

// Add new text block
addBtn.addEventListener('click', () => {
  const slide = swiper.slides[swiper.activeIndex];
  const container = slide.querySelector('.card-content');
  const div = document.createElement('div');
  div.className = 'text-block';
  div.setAttribute('contenteditable','true');
  div.setAttribute('data-original','New Text');
  div.style.left = '24px';
  div.style.top = '80px';
  div.style.fontFamily = fontSelect.value;
  div.style.fontSize = '16px';
  div.style.color = colorPicker.value;
  div.style.lineHeight = '1.4';
  div.textContent = 'New Text';
  
  const entranceAnim = entranceAnimationSelect.value;
  if(entranceAnim !== 'none') div.classList.add(`animate-${entranceAnim}`);

  container.appendChild(div);

  setTimeout(() => {
    div.focus();
    document.querySelectorAll('.text-block').forEach(b => b.classList.remove('active'));
    div.classList.add('active');
    editorInput.value = div.textContent;
    updateSidebarWithBlock(div);
  },50);
});

// Delete selected
deleteBtn.addEventListener('click', () => {
  const block = document.querySelector('.text-block.active');
  if(!block) return;
  const exitAnim = exitAnimationSelect.value;
  if(exitAnim !== 'none') {
    block.classList.add(`animate-${exitAnim}`);
    block.classList.add('animating');
    setTimeout(()=>{block.remove(); editorInput.value='';},600);
  } else {
    block.remove();
    editorInput.value='';
  }
});

// Reset card
resetBtn.addEventListener('click', () => {
  const slide = swiper.slides[swiper.activeIndex];
  const container = slide.querySelector('.card-content');
  if(container && confirm('Clear all text blocks on this card?')) {
    container.innerHTML = '';
    editorInput.value = '';
  }
});

/* ====== Language Translation ====== */
const translations = {
  "Haldi Ceremony": { 
    en: "Haldi Ceremony", 
    hi: "हल्दी समारोह", 
    mr: "हळदी समारंभ", 
    te: "పసుపు వేడుక", 
    ta: "மஞ்சள் விழா", 
    gu: "હળદી સમારંભ", 
    bn: "হলুদের অনুষ্ঠান", 
    pa: "ਹਲਦੀ ਸਮਾਗਮ", 
    kn: "ಹಳದಿ ಸಮಾರಂಭ" 
  },
  "SAMIRA AND VIRAT": { 
    en: "SAMIRA AND VIRAT", 
    hi: "समिरा और विराट", 
    mr: "समिरा आणि विराट", 
    te: "సమీరా మరియు విరాట్", 
    ta: "சமீரா மற்றும் விராட்", 
    gu: "સમિરા અને વિરાટ", 
    bn: "সামীরা এবং বিরাট", 
    pa: "ਸਮੀਰਾ ਅਤੇ ਵਿਸ਼ਾਲ", 
    kn: "ಸಮೀರಾ ಮತ್ತು ವಿರಾಟ್" 
  }
};

languageSelect.addEventListener('change', () => {
  const block = document.querySelector('.text-block.active');
  if(!block){ alert('Please select a text block first!'); return; }
  const originalText = block.getAttribute('data-original') || block.textContent.trim();
  const lang = languageSelect.value;
  if(translations[originalText] && translations[originalText][lang]){
    block.textContent = translations[originalText][lang];
    editorInput.value = block.textContent;
  } else alert(`No translation available for "${originalText}"`);
});

// Update sidebar - MODIFIED FOR DESELECTION
function updateSidebarWithBlock(block){
  if(!block) {
    // No block selected - clear the sidebar
    editorInput.value = '';
    return;
  }
  
  editorInput.value = block.textContent.trim();
  fontSelect.value = block.style.fontFamily || 'Arial, sans-serif';
  colorPicker.value = block.style.color || '#ffffff';
  
  // Font Size
  if(fontSizeOptions){
    const size = parseInt(block.style.fontSize) || 16;
    fontSizeOptions.forEach(opt => opt.classList.toggle('active', parseInt(opt.getAttribute('data-size'))===size));
  }
  
  // Line Height
  if(lineHeightOptions){
    const lh = parseFloat(block.style.lineHeight) || 1.4;
    lineHeightOptions.forEach(opt => opt.classList.toggle('active', parseFloat(opt.getAttribute('data-height'))===lh));
  }
  
  // Alignment
  if(alignmentOptions){
    const align = block.style.textAlign || 'left';
    alignmentOptions.forEach(opt => opt.classList.toggle('active', opt.getAttribute('data-align')===align));
    if(alignmentIcon) alignmentIcon.innerHTML = `<i class="fas fa-align-${align}"></i>`;
  }

  // Animations
  const entranceAnim = Array.from(block.classList).find(cls => cls.startsWith('animate-') && ['fadeIn','slideIn','bounceIn','zoomIn'].some(a=>cls===`animate-${a}`));
  entranceAnimationSelect.value = entranceAnim ? entranceAnim.replace('animate-','') : 'none';

  const exitAnim = Array.from(block.classList).find(cls => cls.startsWith('animate-') && ['fadeOut','slideOut','bounceOut','zoomOut'].some(a=>cls===`animate-${a}`));
  exitAnimationSelect.value = exitAnim ? exitAnim.replace('animate-','') : 'none';
}

// Close selectors on outside click
document.addEventListener('click', e=>{
  if(!e.target.closest('.compact-control')) hideAllSelectors();
});

// NEW: Deselect all blocks when clicking outside text blocks and editor controls
document.addEventListener('click', e=>{
  // Check if click is on elements that should NOT trigger deselection
  const isTextBlock = e.target.closest('.text-block');
  const isEditorControl = e.target.closest('.editor-panel') || 
                         e.target.closest('.action-btn') ||
                         e.target.closest('.select-control') ||
                         e.target.closest('.animation-select') ||
                         e.target.closest('.text-input') ||
                         e.target.closest('.swiper-button-prev') ||
                         e.target.closest('.swiper-button-next') ||
                         e.target.closest('.swiper-pagination');
  
  // If click is NOT on a text block and NOT on editor controls, deselect all
  if (!isTextBlock && !isEditorControl) {
    document.querySelectorAll('.text-block').forEach(b=>b.classList.remove('active'));
    updateSidebarWithBlock(null); // Clear sidebar
  }
});

// Click to select block - MODIFIED to prevent conflict
document.addEventListener('click', e=>{
  const block = e.target.closest('.text-block');
  if(block){
    document.querySelectorAll('.text-block').forEach(b=>b.classList.remove('active'));
    block.classList.add('active');
    updateSidebarWithBlock(block);
    e.stopPropagation(); // Prevent the deselection handler from running
  }
});

// Initialize - MODIFIED to not auto-select first block
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(()=>{
    initializeCompactControls();
  },100);
});