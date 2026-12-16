// SPDX-License-Identifier: GPL-3.0-only
// Ingredient review helper, added 2026-12-16. Original text is never mutated.
const fractions = { '¼':'1/4','½':'1/2','¾':'3/4','⅐':'1/7','⅑':'1/9','⅒':'1/10','⅓':'1/3','⅔':'2/3','⅕':'1/5','⅖':'2/5','⅗':'3/5','⅘':'4/5','⅙':'1/6','⅚':'5/6','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8' };
const units = {
  cup:['cups','cup','c.'], tablespoon:['tablespoons','tablespoon','tbsp','tbs'], teaspoon:['teaspoons','teaspoon','tsp'],
  gram:['grams','gram','g'], kilogram:['kilograms','kilogram','kg'], milliliter:['milliliters','milliliter','millilitres','millilitre','ml'], liter:['liters','liter','litres','litre','l'],
  ounce:['ounces','ounce','oz'], pound:['pounds','pound','lbs','lb'], 'fluid ounce':['fluid ounces','fluid ounce','fl oz'],
  clove:['cloves','clove'], slice:['slices','slice'], piece:['pieces','piece'], pinch:['pinches','pinch'], dash:['dashes','dash'],
  can:['cans','can'], package:['packages','package','packets','packet'], stick:['sticks','stick'], bunch:['bunches','bunch'],
};
const aliases = Object.entries(units).flatMap(([unit, names]) => names.map(name => [name, unit])).sort((a,b)=>b[0].length-a[0].length);
const normalize = text => text.toLowerCase().trim().replace(/\.$/, '').replace(/\s+/g,' ');
const numberToken = /^(?:(\d+)\s+(\d+)\s*\/\s*(\d+)|(\d+)\s*\/\s*(\d+)|(\d+(?:\.\d+)?|\.\d+))(?=\s|[-–—]|$|[a-zA-Z(])/;
export function parseIngredient(raw) {
  const original = String(raw);
  let text = original.trim().replace(/\u2044/g,'/').replace(/[\u00a0\u202f]/g,' ');
  text = text.replace(/[¼½¾⅐⅑⅒⅓⅔⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g,(c,i,s)=> (/\d/.test(s[i-1]??'')?' ':'')+fractions[c]);
  const result = {original, amount:null, unit:null, name:text, review:null};
  // "To taste" is a user-defined recipe convention, not a measured conversion.
  if (/\bto\s+taste\b/i.test(text)) {
    const cleaned = text.replace(/\(\s*to\s+taste\s*\)|\bto\s+taste\b/gi, ' ')
      .replace(/\s+/g, ' ').replace(/^[\s,;:–—-]+|[\s,;:–—.-]+$/g, '');
    const base = parseIngredient(cleaned);
    result.amount = 1;
    result.unit = 'dash';
    result.name = base.name;
    result.review = result.name ? null : 'Ingredient name requires review';
    return result;
  }
  const m = numberToken.exec(text);
  if (!m) {result.review='Quantity requires review';return result;}
  const tail = text.slice(m[0].length).trim();
  if (/^(?:[-–—]|to\b|or\b|\/|,\d)/i.test(tail)) {result.review='Quantity range or ambiguous number';return result;}
  const amount = m[1] ? Number(m[1])+Number(m[2])/Number(m[3]) : m[4] ? Number(m[4])/Number(m[5]) : Number(m[6]);
  if (!Number.isFinite(amount) || amount<=0) {result.review='Invalid quantity';return result;}
  result.amount=amount;
  const lower=tail.toLowerCase();
  const match=aliases.find(([name])=>lower.startsWith(name)&&(!lower[name.length]||/[\s.,(]/.test(lower[name.length])));
  if (match) {result.unit=match[1];result.name=tail.slice(match[0].length).replace(/^\.?\s*/, '');} else {result.name=tail;result.review='Confirm count or unrecognized unit';}
  if (/^\(?\s*\d|\b(?:can|package|stick)\b/.test(result.name) || ['can','package','stick'].includes(result.unit)) result.review='Confirm package size and unit';
  result.name = result.name.replace(/^of\s+/i, '').trim();
  if (!result.name) result.review='Ingredient name requires review';
  return result;
}
export function suggestUnit(parsed, available) {
  if (!parsed.unit || parsed.review) return null;
  const candidates=available.filter(item=>{const n=normalize(item.name);return n===parsed.unit || (units[parsed.unit]??[]).some(alias=>normalize(alias)===n);});
  return candidates.length===1?String(candidates[0].id):null;
}
export function suggestProduct(parsed, available) {
  if (!parsed.name || parsed.review) return null;
  const candidates=available.filter(item=>normalize(item.name)===normalize(parsed.name));
  return candidates.length===1?String(candidates[0].id):null;
}
