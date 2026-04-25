import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";

const effectFieldNames = {
    CHS: '异常状态',
    CHT: '異常狀態',
    JPN: '状態異常',
    ENG: 'Condition'
}


export function generateEffectSelector(
    slotName, onUpdate) {
    const effectContainer = document.createElement('div');
    effectContainer.className = 'custom-dropdown effect-dropdown';

    const trigger = document.createElement('div');
    trigger.className = 'dropdown-trigger';
    trigger.innerHTML = `
            <span class="selected-value"> Add </span>
            <span class="arrow">▼</span>
        `;

    const optionsList = document.createElement('ul');
    optionsList.className = 'dropdown-options';
    optionsList.style.display = 'none';

    let effectOptionMap = {};
    let currentEffectInfoList = [];


    function addEffect(effect, effectInfo) {
        if (!effectInfo) {
            if (effect) {
                effectInfo = effectNamesMap[effect];
            }
        }
        const exist = currentEffectInfoList.find(x => x.ENG == effect);
        if (!exist) {
            currentEffectInfoList.push(effectInfo);
        }
    }
    function removeEffect(effect, effectInfo) {
        if (!effectInfo) {
            if (effect) {
                effectInfo = effectNamesMap[effect];
            }
        }
        currentEffectInfoList = currentEffectInfoList.filter(x => x.ENG == effect);

    }
    function makeLi(value, effectInfo) {
        const li = document.createElement('li');
        li.dataset.value = value;
        li.innerHTML = makeMultiLangHTML(effectInfo, getCurrentLang());
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            addEffect(value, effectInfo);
            if (onUpdate) onUpdate(currentEffectInfoList);
            optionsList.style.display = 'none';
        });
        return li;
    }
    [["Confuse", { CHS: "混乱", ENG: "Confuse", CHT: "混乱", JPN: "こんらん" }]].forEach(
        ([key, value]) => {
            const li = makeLi(key, value);
            optionsList.appendChild(li)
            effectOptionMap[key] = li;

        }
    );

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = optionsList.style.display === 'block';
        optionsList.style.display = isVisible ? 'none' : 'block';
    });
    document.addEventListener('click', (e) => {
        if (!effectContainer.contains(e.target)) {
            optionsList.style.display = 'none';
        }
    });
    effectContainer.appendChild(trigger);
    effectContainer.appendChild(optionsList);

    effectContainer.dataset.selected = '';
    return {
        element: effectContainer,
        addEffect, removeEffect
    }
}



