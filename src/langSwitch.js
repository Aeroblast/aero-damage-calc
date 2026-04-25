const langSelect = document.getElementById('lang-select');
const STORAGE_KEY = 'pokemon-calc-language';

let currentLang = '';

function getFirstLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && ['CHS', 'CHT', 'JPN', 'ENG'].includes(saved)) return saved;

    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('zh')) {
        if (browserLang.includes('tw') || browserLang.includes('hk')) return 'CHT';
        return 'CHS';
    }
    if (browserLang.startsWith('ja')) return 'JPN';
    return 'CHS';
}
const lang2iso = {
    CHS: "zh",
    CHT: "zh",
    JPN: "ja",
    ENG: "en"
};

function applyLanguage(lang) {
    const elements = document.querySelectorAll('[data-lang-chs]');
    elements.forEach(el => {
        const key = `data-lang-${lang.toLowerCase()}`;
        const translation = el.getAttribute(key);

        el.innerText = translation;
        el.setAttribute("lang", lang2iso[lang])
    });
    if (langSelect.value !== lang) langSelect.value = lang;
}
export function makeMultiLangHTML(info) {
    return `
<span data-lang-CHS="${info['CHS']}"
data-lang-ENG="${info['ENG']}"
data-lang-CHT="${info['CHT']}"
data-lang-JPN="${info['JPN']}"
lang="${lang2iso[currentLang]}"
  >
  ${info[currentLang]}</span>`
}
export function getCurrentLang(){
    return currentLang;
}

export function initLanguage() {
    currentLang = getFirstLanguage();
    applyLanguage(currentLang);
    langSelect.value = currentLang;
    langSelect.addEventListener('change', (e) => {
        const newLang = e.target.value;
        localStorage.setItem(STORAGE_KEY, newLang);
        applyLanguage(newLang);
    });
    return;
}


