import { normalizeForSearch } from "../utils";
import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";
import { groupedItemInfoList_regulationMA } from "../data";
const itemFieldNames = {
    CHS: '持有物',
    CHT: '持有物',
    JPN: '持ち物',
    //ENG: 'Held Item'
    ENG: 'Item'
}

export function generateItemSelector(
    slotName, onUpdate) {
    const itemContainer = document.createElement('div');
    itemContainer.className = 'custom-dropdown item-dropdown';

    const trigger = document.createElement('div');
    trigger.className = 'dropdown-trigger';
    trigger.innerHTML = `
            <span class="dropdown-label">
            ${makeMultiLangHTML(itemFieldNames, getCurrentLang())}
            </span>
            <span class="selected-value"> --- </span>
            <span class="arrow">▼</span>
        `;

    const optionsList = document.createElement('ul');
    optionsList.className = 'dropdown-options';
    optionsList.style.display = 'none';

    const filterLi = document.createElement('li');
    filterLi.className = 'dropdown-filter';
    const filterInput = document.createElement('input');
    filterInput.type = 'text';
    filterInput.placeholder = '🔍';
    filterLi.appendChild(filterInput);
    optionsList.appendChild(filterLi);

    let fullOptionItems = [];
    let currentItemInfo = null;


    function findInfo(itemName) {
        for (const group of groupedItemInfoList_regulationMA) {
            for (const info of group.list) {
                if (info.ENG == itemName) return info;
            }
        }
        return null
    }
    function setItem(item) {
        const selectedSpan = trigger.querySelector('.selected-value');
        if (!item) {
            selectedSpan.textContent = "---";
            return;
        }
        if (currentItemInfo && item === currentItemInfo.ENG) return;
        const itemInfo = findInfo(item);
        currentItemInfo = itemInfo;
        selectedSpan.innerHTML = makeMultiLangHTML(itemInfo, getCurrentLang());
    }
    function makeLi(itemInfo) {
        const li = document.createElement('li');
        li.dataset.value = itemInfo.ENG;
        li.dataset.search = normalizeForSearch(
            `${itemInfo.CHS} ${itemInfo.CHT} ${itemInfo.ENG} ${itemInfo.JPN} 
            ${itemInfo.groupName} ${itemInfo.tags ? itemInfo.tags : ""}`
        );
        li.innerHTML = makeMultiLangHTML(itemInfo, getCurrentLang());
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            setItem(itemInfo.ENG);
            if (onUpdate) onUpdate(itemInfo.ENG);
            optionsList.style.display = 'none';
            filterInput.value = '';
            fullOptionItems.forEach(li => {
                li.style.display = '';
            });
        });
        return li;
    }

    groupedItemInfoList_regulationMA.forEach(group => {
        const groupLi = document.createElement('li');
        groupLi.innerHTML = group.name;
        groupLi.className = "group";
        optionsList.appendChild(groupLi);
        fullOptionItems.push(groupLi);
        group.list.forEach(itemInfo => {
            const li = makeLi(itemInfo);
            optionsList.appendChild(li);
            fullOptionItems.push(li);
        })

    });

    filterInput.oninput = (e) => {
        const keyword = normalizeForSearch(e.target.value);
        fullOptionItems.forEach(li => {
            if (li.dataset.search && li.dataset.search.includes(keyword)) {
                li.style.display = '';
            } else {
                li.style.display = 'none';
            }
        });
    };


    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = optionsList.style.display === 'block';
        optionsList.style.display = isVisible ? 'none' : 'block';
        if (!isVisible && filterInput) {
            filterInput.focus();
        }
    });
    document.addEventListener('click', (e) => {
        if (!itemContainer.contains(e.target)) {
            optionsList.style.display = 'none';
        }
    });
    filterInput.addEventListener('click', (e) => e.stopPropagation());
    itemContainer.appendChild(trigger);
    itemContainer.appendChild(optionsList);

    itemContainer.dataset.selected = '';
    return {
        element: itemContainer,
        setItem
    }
}



