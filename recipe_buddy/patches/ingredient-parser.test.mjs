import test from 'node:test';
import assert from 'node:assert/strict';
import {parseIngredient,suggestUnit,suggestProduct} from './ingredient-parser.mjs';
const cases=[['1/2 cup milk',.5,'cup','milk'],['1 1/2 cups oats',1.5,'cup','oats'],['1½ cups oats',1.5,'cup','oats'],['¼ teaspoon salt',.25,'teaspoon','salt'],['0.75 tsp salt',.75,'teaspoon','salt'],['.5 tsp salt',.5,'teaspoon','salt'],['250g flour',250,'gram','flour'],['2 fl oz milk',2,'fluid ounce','milk'],['2 eggs',2,null,'eggs']];
for(const [raw,amount,unit,name] of cases) test(raw,()=>{const r=parseIngredient(raw);assert.equal(r.amount,amount);assert.equal(r.unit,unit);assert.equal(r.name,name);assert.equal(r.original,raw);});
for(const raw of ['1-2 cups flour','1 to 2 cups flour','1/0 cup milk','0 cups milk','1,5 cups flour']) test('review '+raw,()=>{const r=parseIngredient(raw);assert.equal(r.amount,null);assert.ok(r.review);});
test('package ambiguity',()=>assert.ok(parseIngredient('2 cans tomatoes').review));
test('unique unit match',()=>assert.equal(suggestUnit(parseIngredient('½ cup milk'),[{id:1,name:'Cups'}]),'1'));
test('duplicate unit names need review',()=>assert.equal(suggestUnit(parseIngredient('½ cup milk'),[{id:1,name:'Cup'},{id:2,name:'Cups'}]),null));
test('exact product only',()=>{const r=parseIngredient('½ cup milk');assert.equal(suggestProduct(r,[{id:2,name:'Milk'}]),'2');assert.equal(suggestProduct(r,[{id:3,name:'Whole Milk'}]),null);});

for (const [raw,name] of [
  ['salt to taste','salt'],
  ['Black pepper, to taste','Black pepper'],
  ['Cayenne (TO TASTE)','Cayenne'],
  ['To taste, garlic powder','garlic powder'],
  ['1/2 teaspoon salt, to taste','salt'],
  ['salt to  taste','salt'],
]) test('to taste: '+raw,()=>{const r=parseIngredient(raw);assert.equal(r.amount,1);assert.equal(r.unit,'dash');assert.equal(r.name,name);assert.equal(r.original,raw);assert.equal(r.review,null);});
test('to taste without ingredient needs review',()=>assert.ok(parseIngredient('to taste').review));
test('to taste matches Grocy Dash',()=>{const r=parseIngredient('salt to taste');assert.equal(suggestUnit(r,[{id:7,name:'Dash'}]),'7');assert.equal(suggestProduct(r,[{id:8,name:'Salt'}]),'8');});
test('missing Dash does not substitute another unit',()=>assert.equal(suggestUnit(parseIngredient('salt to taste'),[{id:3,name:'Pinch'}]),null));
test('ambiguous Dash units require selection',()=>assert.equal(suggestUnit(parseIngredient('salt to taste'),[{id:3,name:'Dash'},{id:4,name:'Dashes'}]),null));

test('remove connecting of after an explicit unit',()=>{const r=parseIngredient('1 pinch of salt');assert.equal(r.name,'salt');assert.equal(r.amount,1);assert.equal(r.unit,'pinch');});
