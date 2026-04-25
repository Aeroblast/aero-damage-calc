import { generatePmSelector } from "./pmSelector";
import { generateAbilitySelector } from "./abilitySelector";
import { generateNatureSelector } from "./natureSelector";
import { generateStatsPanel } from "./statsPanel";
import { Pokemon } from "@smogon/calc";
import { gen } from "../data";
import { generateItemSelector } from "./itemSelector";
import { generateStatusSelector } from "./statusSelector";
import { generateEffectSelector } from "./effectSelector";

// shaderdInfo/initData format:
// species (refer to regulation[i])
// form (refer to regulation[i].form[j])
// ability (string)
// nature (string)

export function generatePmPanel(
    regulation,
    containerElement,
    slotName,
    onUpdate,
    initData = null) {

    let panel = null;
    let sharedInfo = null;
    function makePokemon() {
        sharedInfo.pokemon = new Pokemon(gen, sharedInfo.form.internalName, {
            level: 50,
            ability: sharedInfo.ability,
            nature: sharedInfo.nature,
            evs: sharedInfo.sps,
            boosts: sharedInfo.boosts,
            status: sharedInfo.status
        })
    }
    function queueChange(field) {
        if (!sharedInfo.changes) sharedInfo.changes = [];
        sharedInfo.changes.push(field);
    }

    const pmSelector = generatePmSelector(regulation, slotName,
        (info) => {
            //info.species
            //info.form
            sharedInfo.species = info.species;
            sharedInfo.form = info.form;
            sharedInfo.ability = info.form.dex.abilities[0]
            panel.updateAbilityList(info.form);
            makePokemon();
            panel.updateStatDisplay(sharedInfo);
            queueChange('form');
            onUpdate(sharedInfo);
        }
    );
    containerElement.appendChild(pmSelector.element);

    // row for ability and nature
    const row = document.createElement('div');
    row.className = 'splited-row';

    const abilitySelector = generateAbilitySelector(slotName,
        (ability) => {
            sharedInfo.ability = ability;
            makePokemon();
            queueChange('ability');
            onUpdate(sharedInfo);
        }
    );

    const natureSelector = generateNatureSelector(slotName,
        (nature) => {
            sharedInfo.nature = nature;
            makePokemon();
            panel.updateStatDisplay(sharedInfo);
            queueChange('nature');
            onUpdate(sharedInfo);
        }
    );

    row.appendChild(abilitySelector.element);
    row.appendChild(natureSelector.element);
    containerElement.appendChild(row);

    const statsPanel = generateStatsPanel((info) => {
        if (info.sps) {
            sharedInfo.sps = info.sps;
        }
        if (info.nature) {
            sharedInfo.nature = info.nature;
            panel.setNature(info.nature);
        }
        if (info.boosts) {
            sharedInfo.boosts = info.boosts;
        }
        makePokemon();
        panel.updateStatDisplay(sharedInfo);
        queueChange('stats');
        onUpdate(sharedInfo);
    });
    containerElement.appendChild(statsPanel.element)

    // row for item and status
    const row2 = document.createElement('div');
    row2.className = 'splited-row';
    const itemSelector = generateItemSelector(slotName,
        (itemName) => {
            sharedInfo.item = itemName;
            makePokemon();
            queueChange('item');
            onUpdate(sharedInfo);
        });
    itemSelector.element.classList.add("half");
    row2.appendChild(itemSelector.element);
    containerElement.appendChild(row2);
    const statusSelector = generateStatusSelector(slotName,
        (status) => {
            sharedInfo.status = status;
            makePokemon();
            queueChange('item');
            onUpdate(sharedInfo);
        }
    );
    statusSelector.element.classList.add("quat");
    row2.appendChild(statusSelector.element)
    const effectSelector = generateEffectSelector(
        (effectList) => {
        //to-do: handle Helping Hand or Charge.
    });
    effectSelector.element.classList.add("quat");
    row2.appendChild(effectSelector.element)


    panel = {
        setSpecies: pmSelector.setSpecies,
        setForm: pmSelector.setForm,
        setAbility: abilitySelector.setAbility,
        updateAbilityList: abilitySelector.updateAbilityList,
        setNature: natureSelector.setNature,
        updateStatDisplay: statsPanel.updateStatDisplay,
        setStatPoints: statsPanel.setStatPoints,
        setItem: itemSelector.setItem,
        setStatus: statusSelector.setStatus,
        addEffect: effectSelector.addEffect,
        removeEffect: effectSelector.removeEffect
    }
    if (initData) {
        sharedInfo = initData;
    } else {
        sharedInfo = {
            species: regulation[0],
            form: regulation[0].forms[0],
            ability: regulation[0].forms[0].dex.abilities[0],
            nature: 'Jolly',
            sps: {},
            item: "",
        }
    }

    panel.setSpecies(sharedInfo.species, sharedInfo.form);
    panel.updateAbilityList(sharedInfo.form);
    panel.setAbility(sharedInfo.ability);
    panel.setNature(sharedInfo.nature);
    panel.setStatPoints(sharedInfo.sps);
    panel.setItem(sharedInfo.item);
    makePokemon();
    panel.updateStatDisplay(sharedInfo);
    queueChange("form");
    onUpdate(sharedInfo);
    return panel;
}


