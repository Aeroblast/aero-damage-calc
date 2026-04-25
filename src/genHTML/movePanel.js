import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";
import { moveInfoMap, moveNames, sortedMoveInfoList } from "../data";

// const MOVE_SLOT_COUNT = 4;
// const DEFAULT_MOVES = ["Dragon Claw"]
// const movesContainer = document.getElementById('moves-container');
// let moveSelects = [];
// export function generateMovePanel(onMoveChange) {
//     let html = '';
//     for (let i = 0; i < MOVE_SLOT_COUNT; i++) {
//         html += `
//             <div class="move-slot">
//                 <div class="move-header">
//                     <select class="move-select" data-move-index="${i}">
//                         ${DEFAULT_MOVES.map(move => `<option value="${move}">${move}</option>`).join('')}
//                     </select>
//                     <div class="move-stats" data-stats-for="${i}">威力: --</div>
//                 </div>
//                 <div class="move-result" data-result-for="${i}">等待计算...</div>
//             </div>
//         `;
//     }
//     movesContainer.innerHTML = html;
//     moveSelects = Array.from(document.querySelectorAll('.move-select'));
//     moveSelects.forEach(select => {
//         select.removeEventListener('change', onMoveChange); // 避免重复绑定
//         select.addEventListener('change', onMoveChange);
//     });

//     return moveSelects;
// }


import { makeCategorySpanHTML, makeTypeSpanHTML, normalizeForSearch } from "../utils";


export function generateMovePanel(
    slotName, onUpdate) {
    const container = document.createElement('div');
    const hr = document.createElement('hr');
    container.appendChild(hr);
    const dropdownContainer = document.createElement('div');
    dropdownContainer.className = 'custom-dropdown move-dropdown';
    container.appendChild(dropdownContainer);

    const trigger = document.createElement('div');
    trigger.className = 'dropdown-trigger';
    trigger.innerHTML = `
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

    let moveOptionMap = {};
    let currentMoveInfo = null;

    function setMove(moveName, _moveInfo = null) {
        if (!moveName) {
            selectedSpan.textContent = "---";
            return;
        }
        if (currentMoveInfo && moveName === currentMoveInfo.ENG) return;
        const moveInfo = _moveInfo ? _moveInfo : moveInfoMap[moveName]
        currentMoveInfo = moveInfo;
        const selectedSpan = trigger.querySelector('.selected-value');
        selectedSpan.innerHTML = moveOptionMap[moveName].innerHTML;

    }
    function powerHTML(bp) {
        return `<span class="power">威力: ${bp}</span>`;
    }
    function makeLi(moveInfo) {
        const li = document.createElement('li');
        li.dataset.value = moveInfo.nameInfo.ENG;
        li.dataset.search = normalizeForSearch(
            `${moveInfo.nameInfo.CHS} 
    ${moveInfo.nameInfo.CHT} 
    ${moveInfo.nameInfo.ENG} 
    ${moveInfo.nameInfo.JPN}
    ${moveInfo.type}
    `);
        li.innerHTML = `
${makeMultiLangHTML(moveInfo.nameInfo, getCurrentLang())}
${makeTypeSpanHTML(moveInfo.type)}
${makeCategorySpanHTML(moveInfo.category)}
${moveInfo.bp ? powerHTML(moveInfo.bp) : ""}    
         `
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            setMove(moveInfo.nameInfo.ENG, moveInfo);
            if (onUpdate) onUpdate(moveInfo.nameInfo.ENG);
            optionsList.style.display = 'none';
            filterInput.value = '';
            Object.entries(moveOptionMap).forEach(([name, li]) => {
                li.style.display = '';
            });
        });
        return li;
    }
    const emptyLi = document.createElement('li');
    emptyLi.innerHTML = "---";
    emptyLi.addEventListener('click', (e) => {
        e.stopPropagation();
        setMove(null);
        if (onUpdate) onUpdate(null);
        optionsList.style.display = 'none';
        filterInput.value = '';
    });
    optionsList.appendChild(emptyLi);
    sortedMoveInfoList.forEach(moveInfo => {
        const li = makeLi(moveInfo);
        optionsList.appendChild(li);
        moveOptionMap[moveInfo.nameInfo.ENG] = li;
    });

    filterInput.oninput = (e) => {
        const keyword = normalizeForSearch(e.target.value);
        Object.entries(moveOptionMap).forEach(([name, li]) => {
            if (li.dataset.search && li.dataset.search.includes(keyword)) {
                li.style.display = '';
            } else {
                li.style.display = 'none';
            }
        });
    };

    function updateMoveList(movePool) {
        const moveSet = new Set(movePool);
        const top = [];
        const bottom = [];
        for (const { nameInfo: { ENG } } of sortedMoveInfoList) {
            const li = moveOptionMap[ENG];
            li.classList.remove('learnable');
            if (moveSet.has(ENG)) {
                li.classList.add('learnable');
                top.push(li);
            } else {
                bottom.push(li);
            }
        }
        optionsList.replaceChildren(filterLi, emptyLi, ...top, ...bottom);
    }

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = optionsList.style.display === 'block';
        optionsList.style.display = isVisible ? 'none' : 'block';
        if (!isVisible && filterInput) {
            filterInput.focus();
        }
    });
    document.addEventListener('click', (e) => {
        if (!dropdownContainer.contains(e.target)) {
            optionsList.style.display = 'none';
        }
    });
    filterInput.addEventListener('click', (e) => e.stopPropagation());
    dropdownContainer.appendChild(trigger);
    dropdownContainer.appendChild(optionsList);
    dropdownContainer.dataset.selected = '';

    const resultContainer = document.createElement("div");
    resultContainer.className = "result-container";
    container.appendChild(resultContainer);
    function setResultHTML(html) {
        resultContainer.innerHTML = html;
    }
    function getMoveName() {
        if (!currentMoveInfo) return null;
        return currentMoveInfo.nameInfo.ENG;
    }
    return {
        element: container,
        setMove, getMoveName, updateMoveList, setResultHTML
    }
}



