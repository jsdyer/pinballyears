import {example, collections, reviewed} from './collection.mjs';
import {matches, distribution, uniqueModels, question, parseCSV, fileLimit} from './model.mjs';
const $=id=>document.getElementById(id);
function make(tag, text, cls) {
  const node=document.createElement(tag);
  if (text!==undefined) node.textContent=text;
  if (cls) node.className=cls;
  return node;
}
function link(label,url) {
  const a=make('a',label);
  a.href=url; a.rel='noreferrer';
  return a;
}
const count=(n,what)=>n.toLocaleString('en-CA')+' '+what+(n===1?'':'s');
const asText=(a,b)=>a.localeCompare(b,'en-CA',{numeric:true});
let rows=example, local=false, playing=false, current=[], models=[], pair=[], tried=0, wins=0, offset=0;
const ids=['location','maker','era','sort'];
const choices=(id,all,options)=>$(id).replaceChildren(new Option(all,''),...options.map(([label,value])=>new Option(label,value)));
const distinct=key=>[...new Set(rows.map(item=>item[key]))].sort(asText);

function loadCollection(data, privateFile) {
  rows=data; local=privateFile;
  // Drop hidden entries as soon as the underlying collection changes.
  for (const id of ['cards','choices','answer','proof','hint','chart','total']) $(id).replaceChildren();
  models=[];
  $('restore').hidden=!local;
  $('share').hidden=local;
  $('credits').hidden=local;
  $('external').hidden=local;
  $('description').textContent=local
    ? 'Your local CSV · '+count(data.length,'listing')+'.'
    : 'Selected listings · Reviewed '+reviewed.replaceAll('-', '‑')+'. Current availability may differ.';
  $('source-note').textContent=local
    ? 'All results and quiz answers use the rows you supplied. Location labels come from your file. Record numbers include the header and skip blank lines.'
    : 'Model years come from selected entries in these lists. They describe the design year as listed, regardless of when a particular cabinet was built. This sample cannot tell us how many machines survive.';
  $('references').replaceChildren();
  if (!local) for (const c of collections) {
    const li=make('li');
    li.append(link(c.name,c.url),' · '+c.place+' · '+count(c.listings.length,'selection'));
    $('references').append(li);
  }
  choices('location','All locations',[
    ...(!local?[['Canada only','ca']]:[]),
    ...distinct('place').map(p=>[p,'p:'+p])
  ]);
  choices('maker','All makers',distinct('maker').map(m=>[m,m]));
  choices('era','All decades',distribution(rows).map(([d])=>[d+'s',String(d)]));
  $('problem').textContent='';
  $('import').hidden=true;
  $('upload').setAttribute('aria-expanded','false');
  resetFields();
  if(!local) readHash();
  render();
}
function resetFields() {
  for (const id of ids) $(id).selectedIndex=0;
  $('search').value='';
  $('shared').checked=false;
  wins=tried=0;pair=[];
}
function readHash() {
  const params=new URLSearchParams(location.hash.slice(1));
  for (const id of ids) {
    $(id).value=params.get(id)??'';
    if($(id).selectedIndex<0) $(id).selectedIndex=0;
  }
  $('search').value=(params.get('q')||'').slice(0,180);
  $('shared').checked=params.has('shared');
  playing=params.has('quiz');
}
function updateHash() {
  const params=new URLSearchParams();
  if (!local) {
    for (const id of ids) if ($(id).selectedIndex>0) params.set(id,$(id).value);
    if ($('search').value) params.set('q',$('search').value);
    if ($('shared').checked) params.set('shared','1');
    if (playing) params.set('quiz','1');
  }
  const url=new URL(location.href);
  url.hash=params.toString();
  if (url.href!==location.href) history.replaceState(null,'',url);
}
function entries(record) {
  const host=make('div',undefined,'entries');
  for (const r of record.records) {
    const name=r.place+(r.url?'':' · '+r.name);
    const el=r.url?link(name,r.url):make('span',name);
    if (r.url) el.setAttribute('aria-label',r.title+' in '+r.place+' · '+r.name);
    host.append(el);
  }
  return host;
}
function showMore() {
  for (const m of models.slice(offset,offset+12)) {
    const item=make('article');
    item.append(make('span',String(m.year),'stamp'),make('h3',m.title),make('p',m.maker),entries(m));
    $('cards').append(item);
  }
  offset=$('cards').childElementCount;
  $('more').hidden=offset>=models.length;
  $('more').textContent='Show more · '+offset+' of '+models.length;
}
function drawChart(context,era) {
  const distributionEntries=distribution(context);
  const peak=Math.max(1,...distributionEntries.map(([,n])=>n));
  const chart=$('chart');
  chart.replaceChildren();
  $('total').textContent=count(current.length,'listing')+' · '+count(models.length,'model');
  for (const [d,n] of distributionEntries) {
    const btn=make('button');
    btn.type='button';
    btn.setAttribute('aria-pressed',era===String(d));
    btn.setAttribute('aria-label',d+'s · '+count(n,'listing'));
    const track=make('span',undefined,'track');
    const bar=make('span',undefined,'bar');
    bar.style.height=n/peak*100+'%';
    track.append(bar);
    btn.append(make('b',n),track,make('span',d+'s'));
    btn.onclick=()=>{
      $('era').value=era===String(d)?'':String(d);
      render();
      chart.querySelectorAll('button')[distributionEntries.findIndex(([t])=>t===d)]?.focus({preventScroll:true});
    };
    chart.append(btn);
  }
  chart.hidden=!context.length;
  const note=$('hint');
  if (!context.length) {
    note.textContent='No matches for these filters.';
  } else if (era) {
    note.textContent=era+'s · '+count(current.length,'listing')+' of '+context.length+' ('+
      (100*current.length/context.length).toFixed(1)+'%). Select the same decade to clear it.';
    if(!current.length) note.textContent+=' Try another decade.';
  } else {
    const leaders=distributionEntries.filter(([,n])=>n===peak);
    note.textContent=leaders.length===1
      ? 'The '+leaders[0][0]+'s lead with '+count(peak,'listing')+' out of '+context.length+'. '
      : '';
    note.append('Select a decade to narrow the list.');
  }
}
function nextQuestion() {
  pair=question(current,pair);
  $('score').textContent=wins+' / '+tried+' correct';
  $('choices').replaceChildren();
  $('proof').replaceChildren();
  $('answer').textContent='';
  $('next').hidden=true;
  if (!pair.length) {
    $('answer').textContent='This selection needs at least two model years. Try clearing a filter.';
    return;
  }
  for (const model of pair) {
    const btn=make('button');
    btn.append(make('span',model.maker),make('strong',model.title));
    btn.onclick=()=>reveal(model);
    $('choices').append(btn);
  }
}
function reveal(selected) {
  const [early,late]=[...pair].sort((a,b)=>a.year-b.year);
  const right=selected===early;
  tried++;
  if (right) wins++;
  $('score').textContent=wins+' / '+tried+' correct';
  $('answer').textContent=(right?'Correct! ':'The earlier model was ')+early.title+' ('+early.year+'), '+count(late.year-early.year,'year')+' before '+late.title+' ('+late.year+').';
  for (const [index,button] of [...$('choices').children].entries()) {
    button.disabled=true;
    const model=pair[index];
    button.classList.toggle('correct',model===early);
    button.append(make('b',model.year+(model===early?' · Earlier':'')));
    $('proof').append(entries(model));
  }
  $('next').hidden=false;
  $('next').focus({preventScroll:true});
}
function render() {
  $('saved').textContent='';
  updateHash();
  $('explorer').hidden=playing;
  $('game').hidden=!playing;
  $('explore').setAttribute('aria-pressed',!playing);
  $('play').setAttribute('aria-pressed',playing);
  const filters={query:$('search').value,place:$('location').value,maker:$('maker').value,shared:$('shared').checked};
  const context=matches(rows,filters);
  const era=$('era').value;
  current=era?matches(context,{era}):context;
  if (playing) return nextQuestion();
  models=uniqueModels(current);
  const order=$('sort').value;
  models.sort((a,b)=>{
    const primary=order==='alpha'?0:order==='new'?b.year-a.year:order==='many'?b.records.length-a.records.length:a.year-b.year;
    return primary || asText(a.title,b.title);
  });
  drawChart(context,era);
  $('empty').hidden=!!current.length;
  $('cards').replaceChildren();
  offset=0;
  showMore();
}

function reset(){resetFields();render();}
$('clear').onclick=$('reset').onclick=reset;
$('play').onclick=()=>{if(!playing){playing=true;render();}};
$('explore').onclick=()=>{if(playing){playing=false;render();}};
$('more').onclick=()=>{
  const i=offset;
  showMore();
  const h=$('cards').children[i]?.querySelector('h3');
  if(h){h.tabIndex=-1;h.focus();}
};
$('next').onclick=()=>{nextQuestion();$('choices').firstElementChild?.focus();};
for (const id of [...ids,'shared']) $(id).onchange=render;
$('search').oninput=render;
$('upload').onclick=()=>{
  $('import').hidden=!$('import').hidden;
  $('upload').setAttribute('aria-expanded',!$('import').hidden);
  if (!$('import').hidden) $('file').focus();
};
$('restore').onclick=()=>{loadCollection(example,false);$('explore').focus();};
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if (!file) return;
  $('file').value='';
  try {
    if(file.size>fileLimit) throw new Error('Choose a UTF-8 CSV file up to 2 MB.');
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
    const ready=parseCSV(text);
    loadCollection(ready,true);
    $('location').focus();
  } catch (error) {
    $('problem').textContent='File not loaded. '+(error instanceof TypeError?'Check the UTF-8 encoding.':error.message)+' Previous data kept.';
  }
};
$('share').onclick=async()=>{
  if(local)return;
  try {
    await navigator.clipboard.writeText(location.href);
    $('saved').textContent=playing?'Quiz filters copied. A new pair will be drawn.':'View link copied.';
  } catch {
    $('saved').textContent='Copy this address from your browser.';
  }
};
// Keep public filters in the fragment when following same-page shortcuts.
for (const anchor of document.querySelectorAll('a[href^="#"]')) {
  anchor.onclick=e=>{
    e.preventDefault();
    const section=document.getElementById(anchor.hash.slice(1));
    section.focus({preventScroll:true});
    section.scrollIntoView();
  };
}
loadCollection(example,false);
