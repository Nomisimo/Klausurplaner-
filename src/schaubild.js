import { formulaByKey } from './data/formulas.js';

// Schaubild der Aufgabe: eigenes oder das der Formel.
export const schaubildVon = (it) => it.diagram || (it.formula && formulaByKey[it.formula] ? formulaByKey[it.formula].diagram : null) || null;
