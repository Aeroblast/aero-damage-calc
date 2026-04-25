import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";
import { natureNamesMap, statNamesMap, natureEffectData } from "../data";
const natureFieldNames = {
    CHS: '性格',
    CHT: '性格',
    JPN: '性格',
    ENG: 'Nature'
};



export function generateNatureSelector(slotName, onUpdate) {
    const natureContainer = document.createElement('div');
    natureContainer.className = 'custom-dropdown nature-dropdown';

    const natureTrigger = document.createElement('div');
    natureTrigger.className = 'dropdown-trigger';
    natureTrigger.innerHTML = `
        <span class="dropdown-label">
        ${makeMultiLangHTML(natureFieldNames, getCurrentLang())}
        </span>
        <span class="selected-value">---</span>
        <span class="arrow">▼</span>
    `;

    const optionsPanel = document.createElement('div');
    optionsPanel.className = 'dropdown-options nature-options';
    optionsPanel.style.display = 'none';
    optionsPanel.appendChild(buildNatureTable());




    let currentNature = '';

    function setNature(natureName) {
        if (currentNature === natureName) return;
        currentNature = natureName;
        const selectedSpan = natureTrigger.querySelector('.selected-value');
        selectedSpan.innerHTML = makeMultiLangHTML(natureNamesMap[natureName])

    }

    natureTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = optionsPanel.style.display === 'block';
        optionsPanel.style.display = isVisible ? 'none' : 'block';
    });
    document.addEventListener('click', (e) => {
        if (!natureContainer.contains(e.target)) {
            optionsPanel.style.display = 'none';
        }
    });
    function buildNatureTable() {
        const table = document.createElement('table');
        table.className = 'nature-table';

        const stats = ['atk', 'def', 'spa', 'spd', 'spe'];
        const colHeaders = [];
        const rowHeaders = [];
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        const cornerTh = document.createElement('th');
        cornerTh.textContent = '';
        headerRow.appendChild(cornerTh);

        stats.forEach(stat => {
            const th = document.createElement('th');
            th.innerHTML = makeMultiLangHTML(statNamesMap[stat]) + '⤵︎';
            headerRow.appendChild(th);
            colHeaders.push(th);
        });
        thead.appendChild(headerRow);
        table.appendChild(thead);


        const tbody = document.createElement('tbody');
        stats.forEach((increase, rowIdx) => {
            const row = document.createElement('tr');
            const rowHeader = document.createElement('th');
            rowHeader.innerHTML = makeMultiLangHTML(statNamesMap[increase]) + '⤴︎'
            row.appendChild(rowHeader);
            rowHeaders.push(rowHeader);
            stats.forEach((decrease, colIdx) => {
                const cell = document.createElement('td');
                let nature = natureEffectData.find(n => n.increase === increase && n.decrease === decrease);

                if (nature) {
                    cell.innerHTML = makeMultiLangHTML(natureNamesMap[nature.name]);
                    cell.classList.add('clickable');
                    cell.addEventListener('click', (e) => {
                        e.stopPropagation();
                        setNature(nature.name);
                        if (onUpdate) onUpdate(nature.name);
                        optionsPanel.style.display = 'none';
                    });
                    cell.addEventListener('mouseenter', () => {
                        if (rowHeader) rowHeader.classList.add('hover-highlight');
                        if (colHeaders[colIdx]) colHeaders[colIdx].classList.add('hover-highlight');
                    });
                    cell.addEventListener('mouseleave', () => {
                        if (rowHeader) rowHeader.classList.remove('hover-highlight');
                        if (colHeaders[colIdx]) colHeaders[colIdx].classList.remove('hover-highlight');
                    });
                } else {
                    cell.textContent = '';
                    cell.classList.add('empty');
                }
                row.appendChild(cell);
            });
            tbody.appendChild(row);
        });
        table.appendChild(tbody);

        return table;
    }


    natureContainer.appendChild(natureTrigger);
    natureContainer.appendChild(optionsPanel);

    return {
        element: natureContainer,
        setNature

    }
}

