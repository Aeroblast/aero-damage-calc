import { statusNamesMap } from "../data";
import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";

// const statusFieldNames = {
//     CHS: '异常状态',
//     CHT: '異常狀態',
//     JPN: '状態異常',
//     ENG: 'Condition'
// }
const statusFieldNames = {
    CHS: '异常',
    CHT: '異常',
    JPN: '異常',
    ENG: 'Cdt'
}

const status2ColorMap = {
    slp: "#549cdf",
    brn: "#ff927d",
    psn: "#c689ba",
    frz: "#77ddff",
    par: "#e3c54a",
    tox: "#aa5599",
}

export function generateStatusSelector(
    slotName, onUpdate) {
    const statusContainer = document.createElement('div');
    statusContainer.className = 'custom-dropdown status-dropdown';

    const trigger = document.createElement('div');
    trigger.className = 'dropdown-trigger';
    trigger.innerHTML = `
            <span class="selected-value"> --- </span>
            <span class="arrow">▼</span>
        `;

    const optionsList = document.createElement('ul');
    optionsList.className = 'dropdown-options';
    optionsList.style.display = 'none';

    let statusOptionMap = {};
    let currentStatusInfo = null;

    // brn psn ...
    function setStatus(status, statusInfo) {
        if (!statusInfo) {
            if (status) {
                statusInfo = statusNamesMap[status];
            }
        }
        if (currentStatusInfo && status === currentStatusInfo.ENG) return;
        currentStatusInfo = statusInfo;
        const selectedSpan = trigger.querySelector('.selected-value');
        if (statusInfo) {
            selectedSpan.innerHTML = statusOptionMap[status].innerHTML;
        } else {
            selectedSpan.innerHTML =
                `<span style="color:#757575;font-size:0.8em;">
${makeMultiLangHTML(statusFieldNames, getCurrentLang())}
 </span>`

        }
    }
    function makeLi(value, statusInfo) {
        const li = document.createElement('li');
        li.dataset.value = value;
        li.innerHTML = `
        <span class="status" style="color:white; background-color:${status2ColorMap[value]}">
         ${makeMultiLangHTML(statusInfo, getCurrentLang())}
         </span>`
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            setStatus(value, statusInfo);
            if (onUpdate) onUpdate(value);
            optionsList.style.display = 'none';
        });
        return li;
    }
    const noStatusLi = document.createElement('li');
    noStatusLi.dataset.value = '';
    noStatusLi.innerHTML = '---';
    noStatusLi.addEventListener('click', (e) => {
        e.stopPropagation();
        setStatus('');
        if (onUpdate) onUpdate('');
        optionsList.style.display = 'none';
    });
    setStatus('');
    optionsList.appendChild(noStatusLi)
    Object.entries(statusNamesMap).forEach(
        ([key, value]) => {
            const li = makeLi(key, value);
            optionsList.appendChild(li)
            statusOptionMap[key] = li;

        }
    );

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = optionsList.style.display === 'block';
        optionsList.style.display = isVisible ? 'none' : 'block';
    });
    document.addEventListener('click', (e) => {
        if (!statusContainer.contains(e.target)) {
            optionsList.style.display = 'none';
        }
    });
    statusContainer.appendChild(trigger);
    statusContainer.appendChild(optionsList);

    statusContainer.dataset.selected = '';
    return {
        element: statusContainer,
        setStatus
    }
}



