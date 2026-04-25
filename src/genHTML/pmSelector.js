import { normalizeForSearch } from "../utils";
import { makeMultiLangHTML, getCurrentLang } from "../langSwitch";

function getSpriteClass(idnum, formId) {
    const paddedId = String(idnum).padStart(4, '0');
    const paddedForm = String(formId).padStart(2, '0');
    return `sprite-poke-ui_PokeIcon_02_${paddedId}_${paddedForm}_0`;
}

export function generatePmSelector(regulation, slotName, onUpdate) {

    let currentSpecies;
    let currentForm;

    const container = document.createElement('div');
    container.className = `pm-selector ${slotName}`;

    const dropdownContainer = document.createElement('div');
    dropdownContainer.className = 'custom-dropdown';

    const trigger = document.createElement('div');
    trigger.className = 'dropdown-trigger';
    trigger.innerHTML = `
        <span class="species-name-placeholder"> ---- </span>
        <span class="arrow">▼</span>
    `;

    const optionsList = document.createElement('ul');
    optionsList.className = 'dropdown-options';
    optionsList.style.display = 'none';
    optionsList.innerHTML = '';

    const filterLi = document.createElement('li');
    filterLi.className = 'dropdown-filter';
    const filterInput = document.createElement('input');
    filterInput.type = 'text';
    filterInput.placeholder = '🔍';
    filterLi.appendChild(filterInput);
    optionsList.appendChild(filterLi);
    const allItems = [];
    filterInput.addEventListener('input', (e) => {
        const keyword = normalizeForSearch(e.target.value);
        allItems.forEach(li => {
            const name = li.dataset.name;
            if (name.includes(keyword)) {
                li.style.display = '';
            } else {
                li.style.display = 'none';
            }
        });
    });
    filterInput.addEventListener('click', (e) => e.stopPropagation());
    regulation.forEach(pm => {
        const li = document.createElement('li');
        let formId = pm.forms[0].formId;
        li.dataset.id = pm.id;
        const searchWords = `${pm.nameInfo['CHS']}
${pm.nameInfo['ENG']}
${pm.nameInfo['CHT']}
${pm.nameInfo['JPN']}`.toLowerCase();
        li.dataset.name = normalizeForSearch(searchWords);
        const spriteClass = getSpriteClass(pm.idnum, formId);
        li.innerHTML = `
<span class="sprite-poke-container">
<span class="sprite-poke ${spriteClass}"></span>
</span>
${makeMultiLangHTML(pm.nameInfo, getCurrentLang())}
`;
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            setSpecies(pm);
            if (onUpdate) {
                onUpdate({
                    species: currentSpecies,
                    form: currentForm
                });
            }
            optionsList.style.display = 'none';
        });
        optionsList.appendChild(li);
        allItems.push(li);
    });




    trigger.addEventListener('click', () => {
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

    dropdownContainer.appendChild(trigger);
    dropdownContainer.appendChild(optionsList);
    container.appendChild(dropdownContainer);

    // ---------- form selection ----------
    const formsContainer = document.createElement('div');
    formsContainer.className = 'forms-buttons';
    container.appendChild(formsContainer);
    function renderFormButtons() {
        formsContainer.innerHTML = '';
        if (!currentSpecies) {
            return;
        }
        const forms = currentSpecies.forms;
        formsContainer.classList.remove('item-6');
        formsContainer.classList.remove('item-3');
        formsContainer.classList.remove('item-10');
        if (forms.length > 9) {
            formsContainer.classList.add('item-10');
        }
        if (forms.length > 5) {
            formsContainer.classList.add('item-6');
        }
        if (forms.length > 2) {
            formsContainer.classList.add('item-3');
        }
        forms.forEach(form => {
            const spriteClass = getSpriteClass(currentSpecies.idnum, form.formId);
            const btn = document.createElement('div');
            btn.className = `sprite-poke ${spriteClass}`;
            btn.title = form.internalName;
            if (form.formId === currentForm.id) btn.classList.add('active');
            btn.addEventListener('click', () => {
                setForm(form, btn);
                if (onUpdate) {
                    onUpdate({
                        species: currentSpecies,
                        form: currentForm
                    });
                }
            });
            formsContainer.appendChild(btn);
        });
    }

    function setSpecies(pm, form = null) {
        currentSpecies = pm;
        if (form) { currentForm = form; }
        else { currentForm = pm.forms[0]; }

        const nameSpan = trigger.querySelector('.species-name-placeholder');
        nameSpan.innerHTML = makeMultiLangHTML(pm.nameInfo, getCurrentLang());
        renderFormButtons();
        const formIndex = pm.forms.findIndex(x => x.formId == currentForm.formId);
        setForm(pm.forms[formIndex], formsContainer.children[formIndex]);
    }
    function setForm(form, btn) {
        currentForm = form;
        Array.from(formsContainer.children).forEach(child => child.classList.remove('active'));
        btn.classList.add('active');


    }

    return {
        setSpecies: setSpecies,
        setForm: setForm,
        element: container
    };
}
