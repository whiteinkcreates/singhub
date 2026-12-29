import test from 'node:test';
import assert from 'node:assert/strict';
import {marketSearch,metroPage} from '../src/lib/markets.ts';

test('metro includes member cities, even without a text match',()=>{
  for(const q of ['Phoenix','Phoenix Metro','metro phoenix','Phoenix, AZ']){
    const match=marketSearch('phoenix',q);
    for(const city of ['Phoenix','Glendale','Mesa','Tempe','Scottsdale','Chandler']) assert(match(city,''));
    assert(!match('Tucson','Phoenix'));
  }
});
test('city narrows results even when another venue mentions it',()=>{
  const match=marketSearch('phoenix','Glendale, AZ');
  assert(match('Glendale',''));
  assert(!match('Phoenix','glendale road'));
  assert(!marketSearch('san-diego','Vista')('Chula Vista','chula vista'));
  assert(marketSearch('san-diego','San Diego')('La Mesa',''));
  assert(!marketSearch('san-diego','City of San Diego')('La Mesa','san diego'));
});
test('free text, KJs and room types still match',()=>{
  for(const q of ['','Niko','private rooms']) assert(marketSearch('san-diego',q)('San Diego','niko private rooms'));
});
test('preserve San Diego canonical and reserve Phoenix without indexing',()=>{
  assert.equal(metroPage('san-diego').path,'/san-diego-karaoke');
  assert.equal(metroPage('phoenix').path,'/karaoke/az/phoenix');
  assert.equal(metroPage('phoenix').indexable,false);
  assert.equal(metroPage('unknown'),undefined);
});
