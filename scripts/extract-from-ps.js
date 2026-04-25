// run from repo root

const showdownPath = '../../pokemon-showdown-master';
// build pokemon-showdown, then: 
const { Dex } = require(showdownPath + '/dist/sim/dex');


const fs = require('fs');
const rawRegulationMA = fs.readFileSync('./src/data/Regulation_M-A.txt', 'utf-8');
const rawForms = fs.readFileSync('./src/data/forms.txt', 'utf-8');
const rawPmNames = fs.readFileSync('./src/data/pm_names.txt', 'utf-8');
const regulationMA = new Map();
rawRegulationMA.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const idnum = parseInt(parts[0]);
    const formIds = parts.slice(1);
    regulationMA.set(idnum, formIds);
});
const pmNames = new Map();
rawPmNames.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const id = parseInt(parts[0]);
    const CHS = parts[1];
    const CHT = parts[2];
    const JPN = parts[3];
    const ENG = parts[4];
    pmNames.set(id, { CHS, CHT, JPN, ENG });
});
const formSuffix = new Map();
rawForms.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const id = parseInt(parts[0]);
    const formMap = new Map();
    for (let i = 1; i < parts.length; i++) {
        const partsArray = parts[i].split('-');
        const formId = partsArray[0];
        const suffix = partsArray.slice(1).join('-');
        formMap.set(formId, suffix);
    }
    formSuffix.set(id, formMap);
});

const regulation = [];
for (const [idnum, formIds] of regulationMA.entries()) {
    const nameInfo = pmNames.get(idnum);
    const formMap = formSuffix.get(idnum);
    const forms = [];
    for (const formId of formIds) {
        let suffix = '';
        if (formMap && formMap.has(formId)) {
            suffix = formMap.get(formId);
        }
        forms.push({ formId, suffix });
    }
    regulation.push({
        idnum: idnum,
        nameInfo: nameInfo,
        forms: forms
    });
}


async function main() {
    const dex = Dex.mod("champions");

    const result = {};

    for (const entry of regulation) {
        const name = entry.nameInfo.ENG;
        for (const form of entry.forms) {
            let internalName = "";
            let needMovePool = true;
            if (!form.suffix) {
                internalName = name;
            }
            else {
                internalName = name + "-" + form.suffix;
                if (form.suffix.includes("Mega")) {
                    needMovePool = false;
                }
            }
            if (!result[internalName]) { result[internalName] = {}; }

            if (needMovePool && !result[internalName].movePool) {
                const pm = dex.species.get(internalName);
                // const learnset = dex.species.getLearnsetData(pm.id);
                const movePool = dex.species.getMovePool(pm.id); // Set类型，内容是招式的id
                const movePoolNames = [];

                for (const moveId of movePool) {
                    const move = dex.moves.get(moveId);
                    if (!move) { throw moveId }
                    movePoolNames.push(move.name);
                }
                result[internalName].movePool = movePoolNames;
            }

            if (!result[internalName].abilities) {
                const pm = dex.species.get(internalName);
                result[internalName].abilities = pm.abilities;
            }

        }
    }

    fs.writeFileSync(`extracted.json`, JSON.stringify(result, null, 2));

}
main();
