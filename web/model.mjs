export const decade = year => Math.floor(year/10)*10;
export const normal = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’']/gu,'');
export const modelKey = m => JSON.stringify([normal(m.title),normal(m.maker),m.year]);

export function uniqueModels(rows) {
  const seen = new Map();
  for (const row of rows) {
    const key = modelKey(row);
    if (!seen.has(key)) seen.set(key, {...row, records:[]});
    seen.get(key).records.push(row);
  }
  return [...seen.values()];
}

export function matches(rows, {query='', place='', maker='', era='', shared=false}={}) {
  const terms=normal(query).split(/\s+/);
  const filtered=rows.filter(r=>(
    (!place || (place==='ca' ? r.country==='Canada' : 'p:'+r.place===place)) &&
    (!maker || r.maker===maker) &&
    (!era || decade(r.year)===Number(era)) &&
    terms.every(word=>normal([r.title,r.maker,r.year,r.place,r.country].join(' ')).includes(word))
  ));
  if (!shared) return filtered;
  const common=new Set(uniqueModels(filtered).filter(m=>new Set(m.records.map(r=>r.place)).size>1).map(modelKey));
  return filtered.filter(row=>common.has(modelKey(row)));
}

export function distribution(rows) {
  const counts=new Map();
  for (const {year} of rows) {
    const dec=decade(year);
    counts.set(dec,(counts.get(dec)||0)+1);
  }
  return Array.from(counts).sort(([a],[b])=>a-b);
}

export function question(rows, previous=[], random=Math.random) {
  const all=uniqueModels(rows);
  const pick=options=>options[Math.floor(random()*options.length)];
  if (!all.length) return [];
  const fresh=all.filter(x=>!previous.some(p=>modelKey(p)===modelKey(x)));
  const first=pick(fresh.length?fresh:all);
  const others=all.filter(x=>x.year!==first.year);
  if (!others.length) return [];
  const answer=[first,pick(others)];
  return random()<.5 ? answer.reverse() : answer;
}

export const fileLimit=2*1024*1024;
export function parseCSV(text) {
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const lines=[];
  let quoted=false, closed=false, value='', row=[];
  for (let i=0;i<=text.length;i++) {
    const c=text[i]??'\n';
    if (quoted) {
      if(c==='"') {
        if(text[i+1]==='"'){value+='"';i++;}
        else {quoted=false;closed=true;}
      } else value+=c;
    } else if (c===',' || c==='\n') {
      row.push(value.trim());
      if (row.length>4) throw new Error('Use four columns. Put a location containing a comma in double quotes.');
      value='';closed=false;
      if (c==='\n') {
        if(row.length>1 || row[0]) lines.push(row);
        row=[];
      }
    } else if(c==='"' && !value && !closed) quoted=true;
    else if (closed || c==='"') throw new Error('Check the quotation marks in record '+(lines.length+1)+'.');
    else value+=c;
    if (lines.length>10001) throw new Error('Choose up to 10,000 listings at a time.');
    if (value.length>180) throw new Error('Each field can contain up to 180 characters.');
  }
  if (quoted) throw new Error('Close the final double quote in the CSV.');
  const header=(lines.shift()||[]).map(v=>v.toLowerCase());
  const columns=['title','manufacturer','year','location'].map(key=>header.indexOf(key));
  if (columns.includes(-1)) throw new Error('Use the header title,manufacturer,year,location.');
  if (!lines.length) throw new Error('Add a listing below the column names.');
  return lines.map((line,i)=>{
    const [title,maker,year,place]=columns.map(j=>line[j]);
    if (line.length!==4 || ![title,maker,year,place].every(Boolean))
      throw new Error('Fill in all four fields in record '+(i+2)+'.');
    if (!/^\d{4}$/.test(year) || Number(year)<1000)
      throw new Error('Enter a four-digit year in record '+(i+2)+'.');
    return {title,maker,place,year:Number(year),country:'',name:'Local CSV · record '+(i+2)};
  });
}
