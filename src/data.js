import rawRegulationMA from './data/Regulation_M-A.txt';
import rawForms from './data/forms.txt';
import rawPmNames from './data/pm_names.txt';
import rawMoveNames from './data/move_names.txt'
import rawAbilityNames from './data/ability_names.txt'
import rawNatureNames from './data/nature_names.txt'
import rawItemData from './data/item_data.txt'
import rawTypeNames from './data/type_names.txt'

import rawItemsRegulationMA from './data/Regulation_M-A_item.txt'
import dexRegulationMA from './data/Regulation_M-A_dex.json'

import { Generations } from '@smogon/calc';

const regulationMAMap = new Map();
rawRegulationMA.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const idnum = parseInt(parts[0]);
    const formIds = parts.slice(1);
    regulationMAMap.set(idnum, formIds);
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

const abilityNames = [];
rawAbilityNames.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const CHS = parts[0];
    const CHT = parts[1];
    const JPN = parts[2];
    const ENG = parts[3];
    const FRA = parts[4];
    const DEU = parts[5];
    const ITA = parts[6];
    const ES_ES = parts[7];
    const KOR = parts[8];
    abilityNames.push({ CHS, CHT, JPN, ENG, FRA, DEU, ITA, ES_ES, KOR });
});

const itemInfoList = [];
const groupedItemInfoList = [];
let currentItemGroup;
rawItemData.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    if (line.startsWith('[')) {
        const name = line.substring(1, line.length - 1);
        currentItemGroup = { name: name, list: [] };
        groupedItemInfoList.push(currentItemGroup);
        return;
    }
    const parts = line.split('\t');
    const CHS = parts[0];
    const CHT = parts[1] ? parts[1] : CHS;
    const JPN = parts[2];
    const ENG = parts[3];
    const tags = parts.length > 3 ? parts[4] : null;
    const item = { CHS, CHT, JPN, ENG, tags, groupName: currentItemGroup.name };
    itemInfoList.push(item);
    currentItemGroup.list.push(item);
});

const statNamesMap = {};
`hp HP HP HP HP
atk 攻击 攻擊 攻撃 Atk
def 防御 防禦 防御 Def
spa 特攻 特攻 特攻 SpA
spd 特防 特防 特防 SpD
spe 速度 速度 素早さ Spe`.split('\n').forEach(line => {
    const parts = line.split(' ');
    const key = parts[0];
    const CHS = parts[1];
    const CHT = parts[2];
    const JPN = parts[3];
    const ENG = parts[4];
    statNamesMap[key] = { CHS, CHT, JPN, ENG }
});

const statusNamesMap = {};
`brn|Burn|灼伤|灼傷|やけど
par|Paralysis|麻痹|麻痺|まひ
psn|Poison|中毒|中毒|どく
tox|Toxic|剧毒|劇毒|もうどく
slp|Sleep|睡眠|睡眠|ねむり
frz|Freeze|冰冻|冰凍|こおり
`.split("\n").forEach(e => {
    const line = e.trim();
    if (!line) return;
    const parts = line.split("|");
    statusNamesMap[parts[0]] = {
        ENG: parts[1],
        CHS: parts[2],
        CHT: parts[3],
        JPN: parts[4],
    }
});

const natureEffectData = [
    //{ name: 'Hardy', increase: '', decrease: '' },
    { name: 'Lonely', increase: 'atk', decrease: 'def' },
    { name: 'Brave', increase: 'atk', decrease: 'spe' },
    { name: 'Adamant', increase: 'atk', decrease: 'spa' },
    { name: 'Naughty', increase: 'atk', decrease: 'spd' },
    { name: 'Bold', increase: 'def', decrease: 'atk' },
    // { name: 'Docile', increase: '', decrease: '' },
    { name: 'Relaxed', increase: 'def', decrease: 'spe' },
    { name: 'Impish', increase: 'def', decrease: 'spa' },
    { name: 'Lax', increase: 'def', decrease: 'spd' },
    { name: 'Timid', increase: 'spe', decrease: 'atk' },
    { name: 'Hasty', increase: 'spe', decrease: 'def' },
    { name: 'Serious', increase: 'atk', decrease: 'atk' }, // keep this for no change
    { name: 'Jolly', increase: 'spe', decrease: 'spa' },
    { name: 'Naive', increase: 'spe', decrease: 'spd' },
    { name: 'Modest', increase: 'spa', decrease: 'atk' },
    { name: 'Mild', increase: 'spa', decrease: 'def' },
    { name: 'Quiet', increase: 'spa', decrease: 'spe' },
    //{ name: 'Bashful', increase: '', decrease: '' },
    { name: 'Rash', increase: 'spa', decrease: 'spd' },
    { name: 'Calm', increase: 'spd', decrease: 'atk' },
    { name: 'Gentle', increase: 'spd', decrease: 'def' },
    { name: 'Sassy', increase: 'spd', decrease: 'spe' },
    { name: 'Careful', increase: 'spd', decrease: 'spa' },
    //{ name: 'Quirky', increase: '', decrease: '' }
];

const typeNamesMap = {}
const typeList = [];
rawTypeNames.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    let CHS = parts[0];
    let CHS_alter = null;
    let CHS_check = CHS.split('/');
    if (CHS_check.length > 1) {
        CHS = CHS_check[0];
        CHS_alter = CHS_check[1];
    }
    const CHT = parts[1];
    let JPN = parts[2];
    let JPN_alter = null;
    let JPN_check = JPN.split('/');
    if (JPN_check.length > 1) {
        JPN = JPN_check[0];
        JPN_alter = JPN_check[1];
    }
    const ENG = parts[3];
    typeList.push(ENG);
    typeNamesMap[ENG] = { CHS, CHS_alter, CHT, JPN, JPN_alter, ENG };
});

const natureNamesMap = {};
rawNatureNames.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const CHS = parts[0];
    const CHT = parts[1];
    const JPN = parts[2];
    const ENG = parts[3];
    const FRA = parts[4];
    const DEU = parts[5];
    const ITA = parts[6];
    const ES_ES = parts[7];
    const KOR = parts[8];
    natureNamesMap[ENG] = { CHS, CHT, JPN, ENG, FRA, DEU, ITA, ES_ES, KOR };
});


const moveNames = [];
rawMoveNames.split('\n').forEach(line => {
    line = line.trim();
    if (!line) return;
    const parts = line.split('\t');
    const CHS = parts[0];
    const CHT = parts[1];
    const JPN = parts[2];
    const ENG = parts[3];
    const FRA = parts[4];
    const DEU = parts[5];
    const ITA = parts[6];
    const ES_ES = parts[7];
    const KOR = parts[8];
    moveNames.push({
        CHS, CHT, JPN, ENG,
        // FRA, DEU, ITA, ES_ES, KOR 
    });
});


import { MOVES } from '@smogon/calc';
const moveInfoMap = MOVES[0];
Object.entries(moveInfoMap).forEach(
    ([key, value]) => {
        if (key == "(No Move)") { value.name = "(No Move)"; return; }
        const nameInfo = moveNames.find(m => m.ENG == key);
        if (!nameInfo) { throw "cannot find move info: " + key; }
        value.nameInfo = nameInfo;
    })
// console.log(moveInfoMap)
const sortedMoveInfoList = Object.entries(moveInfoMap)
    .map(([k, v]) => v).filter(v => v.name != "(No Move)")
    .sort((a, b) => {
        const isStatusA = a.category == "Status" || !a.category;
        const isStatusB = b.category == "Status" || !b.category;
        if (!isStatusA && isStatusB) return -1;
        if (!isStatusB && isStatusA) return 1;
        const typeValueA = typeList.indexOf(a.type);
        const typeValueB = typeList.indexOf(b.type);
        if (typeValueA !== typeValueB) return typeValueA - typeValueB;

        const powerA = a.bp ? a.bp : 0;
        const powerB = b.bp ? b.bp : 0;
        if (powerA != powerB) {
            return -(a.bp - b.bp);
        }
        return a.nameInfo.ENG.localeCompare(b.nameInfo.ENG);
    });


const regulationMA = [];
for (const [idnum, formIds] of regulationMAMap.entries()) {
    const nameInfo = pmNames.get(idnum);
    const formMap = formSuffix.get(idnum);
    const forms = [];
    const formByInternal = {};
    for (const formId of formIds) {
        let suffix = '';
        if (formMap && formMap.has(formId)) {
            suffix = formMap.get(formId);
        }
        let internalName = nameInfo.ENG;
        if (suffix) internalName += '-' + suffix;
        const dex = dexRegulationMA[internalName];
        if (!dex) throw internalName + " does not have dex entry";
        const formInfo = {
            formId,
            suffix,
            internalName,
            dex
        };
        if (suffix.includes("Mega")) {
            formInfo.referForm = formInfo[0];
        }
        // 去除无意义形态，彩粉蝶啥的
        if (!formByInternal[internalName]) {
            formByInternal[internalName] = formInfo;
            forms.push(formInfo);
        }
    }
    regulationMA.push({
        idnum: idnum,
        nameInfo: nameInfo,
        forms: forms
    });
}


const itemList_regulationMA = rawItemsRegulationMA.split('\n')
    .map(x => x.trim()).filter(x => x);
const groupedItemInfoList_regulationMA = [];
groupedItemInfoList.forEach(group => {
    const newList = group.list.filter(item => itemList_regulationMA.includes(item.ENG))

    if (newList.length > 0)
        groupedItemInfoList_regulationMA.push({
            name: group.name,
            list: newList
        });
})

const gen = Generations.get(0);
export {
    pmNames,
    moveNames,
    moveInfoMap,
    sortedMoveInfoList,
    abilityNames,
    typeNamesMap,
    natureNamesMap,
    natureEffectData,
    statNamesMap,
    statusNamesMap,
    itemInfoList,
    groupedItemInfoList,
    groupedItemInfoList_regulationMA,
    regulationMA,
    gen
}