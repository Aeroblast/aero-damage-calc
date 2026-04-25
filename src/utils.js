import { typeNamesMap } from "./data";

function katakanaToHiragana(str) {
    return str.replace(/[\u30A1-\u30F6]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0x60);
    });
}

export function normalizeForSearch(str) {
    return katakanaToHiragana(str.toLowerCase());
}

export function makeTypeSpanHTML(type) {
    return `<span class="sprite-type-bg sprite-type-bg-${type}">  
<span class="sprite-type sprite-type-${type}"></span>    
</span>  
    `;
}

export function makeCategorySpanHTML(type) {
    return `<span class="sprite-category-bg sprite-category-bg-category">  
<span class="sprite-category sprite-category-${type?type:"Status"}"></span>    
</span>  
    `;
}