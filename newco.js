/* New customer company vs. new contact at an existing company (used by index.html and scan.html).
   keyOf = the page's bid() / bId(), so companies are matched by the same coKey rules as the buyer list. */
(function(root){
  const RETURNING=/回頭客|tekrar gelen|returning|\bEBS\b/i; // returning-customer sources always count as existing
  const SLACK=10*60*1000;
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const firstSource=x=>String(x.firstSrc||'').trim()||String(x.source||'').split(' · ')[0].trim();
  const firstTime=x=>Date.parse((has(x,'firstSrc')?x.firstAt:x.at)||'')||0; // 0 = old record with no date

  // key -> the earliest buyer record of that company
  function companies(docs,keyOf){
    const map=new Map();
    for(const x of docs){
      const name=String(x.company||'').trim(); if(!name) continue;
      const k=keyOf(name), at=firstTime(x), cur=map.get(k);
      if(!cur||at<cur.at) map.set(k,{at,src:firstSource(x),rec:x});
    }
    return map;
  }
  // 'new' = new customer company, 'contact' = new contact at an existing company, '' = card has no company
  function cardKind(card,map,keyOf){
    const name=String(card.company||'').trim(); if(!name) return '';
    const co=map.get(keyOf(name));
    if(!co) return RETURNING.test(card.source||'')?'contact':'new';
    if(RETURNING.test(co.src)) return 'contact';
    return co.at&&co.at>=Date.parse(card.at)-SLACK?'new':'contact';
  }
  // companies first entered in the calendar month of `now` (local time), returning customers left out
  function newThisMonth(map,now){
    return [...map.values()].filter(co=>{
      if(!co.at||RETURNING.test(co.src)) return false;
      const d=new Date(co.at); return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth();
    }).map(co=>co.rec);
  }
  const api={companies,cardKind,newThisMonth};
  if(typeof module!=='undefined') module.exports=api; else root.NewCo=api;
})(this);
