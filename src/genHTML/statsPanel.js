import { statNamesMap, natureEffectData } from "../data";
import { getCurrentLang, makeMultiLangHTML } from "../langSwitch";
import { Pokemon } from "@smogon/calc";


export function generateStatsPanel(onChange) {
    const stats = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

    const table = document.createElement('table');
    table.className = 'stats-table';


    // head
    const statNameThMap = {};
    const thead = document.createElement('thead');
    table.appendChild(thead);
    const headerRow = document.createElement('tr');
    thead.appendChild(headerRow);
    const emptyTh = document.createElement('th'); // 左上角空白
    headerRow.appendChild(emptyTh);
    stats.forEach(stat => {
        const th = document.createElement('th');
        th.innerHTML = makeMultiLangHTML(statNamesMap[stat]);
        th.className = "stat-name";
        headerRow.appendChild(th);
        statNameThMap[stat] = th;
    });
    const templateTh = document.createElement('th');
    const templateBtn = document.createElement('button');
    templateBtn.textContent = '模板';
    templateBtn.className = 'sp-template-btn';
    templateTh.appendChild(templateBtn);
    headerRow.appendChild(templateTh);



    const tbody = document.createElement('tbody');
    table.appendChild(tbody);

    // 种族值
    const baseSpanMap = {};
    const baseRow = document.createElement('tr');
    tbody.appendChild(baseRow);
    const baseLabel = document.createElement('th');
    baseLabel.innerHTML = '种族';
    baseRow.appendChild(baseLabel);
    stats.forEach(stat => {
        const td = document.createElement('td');
        td.textContent = "?";
        baseRow.appendChild(td);
        baseSpanMap[stat] = td;
    });
    {
        const emptyTd = document.createElement('td');
        baseRow.appendChild(emptyTd);
    }

    // 分配 StatPoints SPs
    const spInputMap = {};
    const spRow = document.createElement('tr');
    const spLabel = document.createElement('th');
    spLabel.textContent = '分配';
    spRow.appendChild(spLabel);
    const collectSPs = () => {
        let sps = {};
        stats.forEach(stat => sps[stat] = parseInt(spInputMap[stat].value));

        return sps;
    }
    const setSPs = (sps) => {
        // console.log(spInputMap)
        stats.forEach(stat => spInputMap[stat].value = sps[stat] ? sps[stat] : 0);
        setSpTotal();
    }

    stats.forEach(stat => {
        const td = document.createElement('td');
        const input = document.createElement('input');
        input.type = 'number';
        input.value = 0;
        input.min = 0;
        input.max = 32;
        input.step = 1;
        input.name = stat;
        input.addEventListener('change', () => {
            setSpTotal();
            if (onChange) onChange({ sps: collectSPs() });
        });
        spInputMap[stat] = input;
        td.appendChild(input);
        spRow.appendChild(td);
    });
    const spTotalTd = document.createElement('td');
    spTotalTd.className = "sp-total";
    spRow.appendChild(spTotalTd);
    tbody.appendChild(spRow);
    const setSpTotal = () => {
        let total = 0;
        stats.forEach(stat => total += parseInt(spInputMap[stat].value));
        if (total > 66) {
            spTotalTd.innerHTML = `<span style="color:red">${total}&emsp14;/&emsp14;66</span>`
        } else {
            spTotalTd.innerHTML = `${total}&emsp14;/&emsp14;66`
        }
    };
    setSpTotal();


    // 实值
    const actualSpanMap = {};
    const actualRow = document.createElement('tr');
    const actualLabel = document.createElement('th');
    actualLabel.textContent = '实值';
    actualRow.appendChild(actualLabel);
    stats.forEach(stat => {
        const td = document.createElement('td');
        const span = document.createElement('span');
        span.innerHTML = "?";
        actualSpanMap[stat] = span;
        td.appendChild(span);
        actualRow.appendChild(td);
    });
    {
        const emptyTd = document.createElement('td');
        actualRow.appendChild(emptyTd);
    }
    tbody.appendChild(actualRow);

    // 能力变化
    const boostSelectMap = {};
    const boostRow = document.createElement('tr');
    const boostLabel = document.createElement('th');
    boostLabel.textContent = '变化';
    boostRow.appendChild(boostLabel);
    const collectBoosts = () => {
        let boosts = {};
        stats.forEach(stat => {
            if (stat == 'hp') return;
            const v = boostSelectMap[stat].getValue();
            boosts[stat] = v;
        });
        //即使全为0，也要发送更新
        return boosts;
    }
    stats.forEach(stat => {
        if (stat == 'hp') {
            const emptyTd = document.createElement('td');
            boostRow.appendChild(emptyTd);
            return;
        }
        const td = document.createElement('td');
        const select = generateBoostSelect(() => {
            const boosts = collectBoosts();
            onChange({ boosts });
        });
        boostSelectMap[stat] = select;
        td.appendChild(select.element);
        boostRow.appendChild(td);
    });
    {
        const emptyTd = document.createElement('td');
        boostRow.appendChild(emptyTd);
    }
    tbody.appendChild(boostRow);

    const menu = document.createElement('div');
    menu.className = 'sp-template-menu';
    const templates = [
        {
            label: '极速物攻手',
            sps: { hp: 2, atk: 32, spe: 32 },
            nature: "Jolly"
        },
        {
            label: '极速特攻手',
            sps: { hp: 2, spa: 32, spe: 32 },
            nature: "Timid"
        },
        {
            label: '耐久物攻手',
            sps: { hp: 32, atk: 32, spe: 2 },
            nature: "Adamant"
        },
        {
            label: '耐久特攻手',
            sps: { hp: 32, spa: 32, spe: 2 },
            nature: "Modest"
        },


    ];

    templates.forEach(tpl => {
        const item = document.createElement('div');
        item.textContent = tpl.label;
        let desc = []; // showdown 风格描述
        const natureDesc = natureEffectData.find(x => x.name == tpl.nature);
        stats.forEach(stat => {
            if (tpl.sps[stat] && tpl.sps[stat] > 2) {
                let plus = "";
                if (natureDesc) {
                    if (natureDesc.increase == stat) plus = "+"
                    else if (natureDesc.decrease == stat) plus = "-"
                }

                desc.push(`${tpl.sps[stat]}${plus} ${statNamesMap[stat]['ENG']}`)
            }

        })

        item.title = desc.join(", ");
        item.addEventListener('click', () => {
            setSPs(tpl.sps);
            onChange(tpl);
            menu.remove();
            closeTemplateMenu();
        });
        menu.appendChild(item);
    });
    const closeTemplateMenu = () => {
        menu.style.display = 'none';
        document.removeEventListener('click', closeTemplateMenu);
        templateBtn.addEventListener('click', openTemplateMenu);
    };
    const openTemplateMenu = (e) => {
        e.stopPropagation();
        templateBtn.removeEventListener('click', openTemplateMenu);

        const rect = templateBtn.getBoundingClientRect();
        menu.style.display = 'block';
        menu.style.position = 'absolute';
        menu.style.top = `${rect.bottom + window.scrollY}px`;
        menu.style.right = `5px`;
        document.body.appendChild(menu);

        setTimeout(() => document.addEventListener('click', closeTemplateMenu), 0);
    };
    templateBtn.addEventListener('click', openTemplateMenu);


    function updateStatDisplay(info) {
        //console.log(info)
        const natureDesc = natureEffectData.find(x => x.name == info.nature);
        stats.forEach(stat => {

            if (info.nature == "Serious") {
                statNameThMap[stat].classList.remove("decrease");
                statNameThMap[stat].classList.remove("increase");
            } else if (stat == natureDesc.increase) {
                statNameThMap[stat].classList.remove("decrease");
                statNameThMap[stat].classList.add("increase");
            } else if (stat == natureDesc.decrease) {
                statNameThMap[stat].classList.add("decrease");
                statNameThMap[stat].classList.remove("increase");
            } else {
                statNameThMap[stat].classList.remove("decrease");
                statNameThMap[stat].classList.remove("increase");
            }
            baseSpanMap[stat].innerText = info.pokemon.species.baseStats[stat];
            actualSpanMap[stat].innerText = info.pokemon.stats[stat];
        });


    }
    return {
        element: table,
        updateStatDisplay,
        setStatPoints:setSPs
    };
}

function generateBoostSelect(onChange) {
    const container = document.createElement('div');
    container.className = 'custom-boost-select';

    const trigger = document.createElement('div');
    trigger.className = 'boost-trigger';
    trigger.textContent = 0;

    const optionsList = document.createElement('ul');
    optionsList.className = 'boost-options';
    optionsList.style.display = 'none';

    const boostValues = [6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6];
    let selectedValue = 0;

    function levelToString(v) {
        return v > 0 ? "+" + v : v;
    }
    function levelToStyleTop(v) {
        return ((v - 6) * 1.5 - 0.2) + "em";
    }
    function updateTrigger() {
        trigger.textContent = levelToString(selectedValue);
    }

    optionsList.innerHTML = '';
    levelToStyleTop
    boostValues.forEach(value => {
        const li = document.createElement('li');
        li.textContent = levelToString(value);
        li.dataset.value = value;
        li.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedValue = value;
            updateTrigger();
            if (onChange) onChange(value);
            optionsList.style.display = 'none';
        });
        optionsList.appendChild(li);
    });


    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = optionsList.style.display === 'block';
        optionsList.style.display = isVisible ? 'none' : 'block';
        optionsList.style.top = levelToStyleTop(selectedValue);
    });

    document.addEventListener('click', (e) => {
        if (!container.contains(e.target)) {
            optionsList.style.display = 'none';
        }
    });

    container.appendChild(trigger);
    container.appendChild(optionsList);

    return {
        element: container,
        setValue: (value) => {
            if (boostValues.includes(value)) {
                selectedValue = value;
                updateTrigger();
            } else {
                throw value;
            }
        },
        getValue: () => selectedValue
    };
}