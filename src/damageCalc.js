import { calculate, Generations, Pokemon, Move } from '@smogon/calc';

import { gen } from './data';
function formatDamageHTML(damageMin, damageMax, hp) {
    const percentMin = (damageMin / hp) * 100;
    const percentMax = (damageMax / hp) * 100;
    return `<span class="damage" title="${damageMin} - ${damageMax}">${percentMin.toFixed(1).padStart(4)}% - ${percentMax.toFixed(1).padStart(4)}%</span>`;
}
function formatEffectHTML(effect) {
    return `×<span>${effect}</span>`
}
function formatResultHTML(basePower, effects, damageHTML, totalDamageHTML = null) {
    return `<p class="result-line">威力 ${basePower} ${effects ? effects.map(formatEffectHTML).join("") : ""} ➟ 
<span class="item">伤害 ${damageHTML}</span><span class="item">${totalDamageHTML ? "&#x3000;累计 " + totalDamageHTML : ""}</span></p>`
}

export function calcResultHTML(attacker, defender, moveName) {
    if (!attacker || !defender || !moveName) {
        return "";
    }
    const move = new Move(gen, moveName);


    const calcResult = calculate(gen, attacker, defender, move);
    const defenderHP = calcResult.defender.maxHP();
    console.log(calcResult);
    let resultHTML = "";
    if (calcResult.move.hits == 1) {
        const basePower = calcResult.move.bp;
        const effects = null;//to-do
        const damageRange = calcResult.damage;

        const damageHTML = formatDamageHTML(damageRange[0], damageRange[15], defenderHP);;
        resultHTML += formatResultHTML(basePower, effects, damageHTML);

    } else if (calcResult.move.hits > 1) {
        let totalDamageMin = 0, totalDamageMax = 0;
        {
            const basePower = calcResult.move.bp;
            const effects = null;//to-do
            const damageRange = calcResult.damage[0];
            totalDamageMin += damageRange[0];
            totalDamageMax += damageRange[15];
            const damageHTML = formatDamageHTML(damageRange[0], damageRange[15], defenderHP);
            resultHTML += formatResultHTML(basePower, effects, damageHTML);
        }
        for (let hit = 1; hit < calcResult.move.hits; hit++) {
            let basePower = calcResult.move.bp;
            if (calcResult.move.originalName == "Triple Axel") {
                basePower = basePower * (hit + 1);
            }
            const effects = null;//to-do
            const damageRange = calcResult.damage[hit];
            totalDamageMin += damageRange[0];
            totalDamageMax += damageRange[15];
            const damageHTML = formatDamageHTML(damageRange[0], damageRange[15], defenderHP);
            const totalDamageHTML = formatDamageHTML(totalDamageMin, totalDamageMax, defenderHP);
            resultHTML += formatResultHTML(basePower, effects, damageHTML, totalDamageHTML);

        }
    }

    return resultHTML;
}
