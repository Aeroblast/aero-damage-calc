import { normalizeForSearch } from "../utils";
import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";
import { abilityNames } from "../data";
const abilityFieldNames = {
    CHS: '特性',
    CHT: '特性',
    JPN: 'とくせい',
    ENG: 'Ability'
}

export function generateAbilitySelector(
    slotName, onUpdate) {
    const abilityContainer = document.createElement('div');
    abilityContainer.className = 'custom-dropdown ability-dropdown';

    const trigger = document.createElement('div');
    trigger.className = 'dropdown-trigger';
    trigger.innerHTML = `
            <span class="dropdown-label">
            ${makeMultiLangHTML(abilityFieldNames, getCurrentLang())}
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
    let currentAbility = null;

    function setAbility(abilityName, abilityInfo = null) {
        if (!abilityName) {
            selectedSpan.textContent = "---";
            return;
        }

        if (currentAbility && abilityName === currentAbility.ENG) return;
        if (!abilityInfo)
            abilityInfo = abilityNames.find(x => x.ENG == abilityName)
        currentAbility = abilityInfo;
        const selectedSpan = trigger.querySelector('.selected-value');

        selectedSpan.innerHTML = makeMultiLangHTML(abilityInfo);

    }
    function makeLi(abilityInfo) {
        const li = document.createElement('li');
        li.dataset.value = abilityInfo.ENG;
        li.dataset.search = normalizeForSearch(`${abilityInfo.CHS} ${abilityInfo.CHT} ${abilityInfo.ENG} ${abilityInfo.JPN}`);
        li.innerHTML = makeMultiLangHTML(abilityInfo, getCurrentLang());
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            setAbility(abilityInfo.ENG, abilityInfo);
            if (onUpdate) onUpdate(abilityInfo.ENG);
            optionsList.style.display = 'none';
            filterInput.value = '';
            fullOptionItems.forEach(li => {
                li.style.display = '';
            });
        });
        return li;
    }
    const sortedAbilities =
        abilityNames
        // [...abilityNames].sort((a, b) => a.CHS.localeCompare(b.chs))
        ;
    sortedAbilities.forEach(abilityInfo => {
        const li = makeLi(abilityInfo);
        optionsList.appendChild(li);
        fullOptionItems.push(li);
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

    let speciesAbilitiesLi = [];
    function updateAbilityList(form, initValue = null) {
        speciesAbilitiesLi.forEach(x => x.remove());
        speciesAbilitiesLi = [];

        const commonAbilities = Object.values(form.dex.abilities);
        if (commonAbilities.length > 0) {
            commonAbilities.forEach(abilityEng => {
                const abilityInfo = abilityNames.find(a => a.ENG === abilityEng);
                if (!abilityInfo) { throw abilityEng }
                const li = makeLi(abilityInfo);
                if (!initValue) {
                    setAbility(abilityInfo.ENG);
                    initValue = abilityInfo;
                }
                optionsList.appendChild(li);
                speciesAbilitiesLi.push(li);
                optionsList.insertBefore(li, filterLi);
            });

        } else {
            throw { msg: "should have ability", form };
        }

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
        if (!abilityContainer.contains(e.target)) {
            optionsList.style.display = 'none';
        }
    });
    filterInput.addEventListener('click', (e) => e.stopPropagation());
    abilityContainer.appendChild(trigger);
    abilityContainer.appendChild(optionsList);

    abilityContainer.dataset.selected = '';
    return {
        element: abilityContainer,
        setAbility, updateAbilityList
    }
}



