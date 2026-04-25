import './css/body.css';
import './css/dropdown.css'
import './css/type_icon.css'
import { calculate, Generations, Pokemon, Move } from '@smogon/calc';


import { initLanguage } from './langSwitch';
import { generatePmPanel } from './genHTML/pmPanel';
import { generateMovePanel } from './genHTML/movePanel';
import { calcResultHTML } from './damageCalc';


import { regulationMA, gen } from './data';



function loadSpriteCSS(regulation = 'M-A') {
    const linkId = 'sprite-css';
    let existingLink = document.getElementById(linkId);
    if (existingLink) existingLink.remove();

    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = `sprite_regulation_${regulation}.css`;
    document.head.appendChild(link);
}

const attackerContainer = document.getElementById('attacker0-container');
const defenderContainer = document.getElementById('defender0-container');
const attackerMovesContainer = document.getElementById("attacker0-moves-container")
let attacker0Info, defender0Info;
const movePanels = [];
function init() {
    loadSpriteCSS();
    initLanguage();


    const onUpdate_attacker0 = (info) => {
        attacker0Info = info;
        // console.log(`attacker0 updated`, info)
        if (info.changes.indexOf("form") >= 0) {
            movePanels.forEach(p => {
                p.updateMoveList(info.form.dex.movePool);
            })
        }
        info.changes = [];
        updateAllResults();
    };
    const onUpdate_defender0 = (info) => {
        defender0Info = info;
        // console.log(`defender0 updated`, info)
        updateAllResults();
    };
    generatePmPanel(regulationMA,
        attackerContainer, "attacker0", onUpdate_attacker0);
    generatePmPanel(regulationMA,
        defenderContainer, "defender0", onUpdate_defender0);

    for (let i = 0; i < 4; i++) {
        const movePanel = generateMovePanel("slot" + i, (moveName) => {
            console.log(moveName)
            const html = calcResultHTML(
                attacker0Info.pokemon,
                defender0Info.pokemon,
                moveName
            );
            movePanel.setResultHTML(html);
        });
        attackerMovesContainer.appendChild(movePanel.element);
        movePanels.push(movePanel);
        movePanel.updateMoveList(attacker0Info.form.dex.movePool);
    }

    function updateAllResults() {
        movePanels.forEach(movePanel => {
            const html = calcResultHTML(
                attacker0Info.pokemon,
                defender0Info.pokemon,
                movePanel.getMoveName()
            );
            movePanel.setResultHTML(html);
        });
    }
    updateAllResults();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
