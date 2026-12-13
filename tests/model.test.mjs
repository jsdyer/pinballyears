import test from 'node:test';
import assert from 'node:assert/strict';
import {example,collections} from '../web/collection.mjs';
import {matches,distribution,uniqueModels,question,parseCSV} from '../web/model.mjs';
import {readFileSync} from 'node:fs';

test('sources attach a year and an original public collection to every title',()=>{
  for(const row of example) {
    assert.match(row.url,/^https:\/\//);
    assert.ok(!row.url.includes('pinballmap'));
    assert.ok(Number.isInteger(row.year) && row.maker && row.title);
  }
  for (const {listings} of collections) assert.equal(new Set(listings.map(v=>v.join(' '))).size,listings.length);
  assert.equal(distribution(example).reduce((sum,[,n])=>sum+n,0),example.length);
});
test('Canadian example separates model from list entries and folds search terms',()=>{
  const selected=matches(example,{place:'ca',query:'Deluxe eight',maker:'Bally',era:'1980'});
  assert.equal(selected.length,2);
  assert.equal(uniqueModels(selected).length,1);
  assert.deepEqual(selected.map(m=>m.place),['Alfred, ON','Fredericton, NB']);
  assert.equal(matches(example,{query:"Bóbby ORR's"})[0].year,1978);
  assert.equal(matches(selected,{place:'p:Alfred, ON',shared:true}).length,0);
  assert.equal(matches(selected,{era:'1970'}).length,0);
});
test('future decades and new locations work without predeclared choices',()=>{
  const source='\uFEFFManufacturer,year,location,title\r\nMy Maker,2035,"Langley, BC","Foo ""bar"""\r\n';
  const [entry]=parseCSV(source);assert.equal(entry.title,'Foo "bar"');
  assert.deepEqual(distribution([entry]),[[2030,1]]);
  assert.deepEqual(matches([...example,entry],{maker:'My Maker',place:'p:Langley, BC'}),[entry]);
  assert.deepEqual(matches([entry,entry],{shared:true}),[]);
  assert.equal(matches([entry,{...entry,place:'Moncton'}],{shared:true}).length,2);
});
test('quiz only offers distinct years and handles narrow selections',()=>{
  const same=matches(example,{query:'1981'});
  assert.deepEqual(question(same),[]);
  assert.deepEqual(question([]),[]);
  for (const random of [()=>0,()=>.95]) {
    const first=question(example,[],random);
    const second=question(example,first,random);
    for (const pair of [first,second]) {
      assert.notEqual(pair[0].year,pair[1].year);
      assert.ok(pair.every(m=>m.records.length>0));
    }
    assert.notDeepEqual(first,second);
  }
});
test('reject broken CSV, malformed records, truncated quotes and oversized selections',()=>{
  const header='title,manufacturer,year,location\n';
  for(const bad of ['one,two\n','Y,Z,1990,A,B','Y,Z,1990,','Y,Z,x4,B','Y,Z,1990,"A','Q"y,Z,1990,B','Y,Z,1990,"A"B','Y,Z,1990,'+'x'.repeat(181),'Y,Z,1990,B\n'.repeat(10001),'']) {
    assert.throws(()=>parseCSV(header+bad));
  }
  assert.throws(()=>parseCSV('titl,manufacturer,year,location\nY,Z,1990,A'));
  assert.equal(parseCSV(readFileSync(new URL('../web/example.csv',import.meta.url),'utf8')).length,3);
});
