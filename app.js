{
const KEY='goldLedger.v1';
const TYPES=[['cash','Cash'],['crypto','Crypto'],['realestate','Real estate'],['vehicle','Vehicle'],['other','Other']];
const ACCTS=[['roth','Roth IRA'],['k401','401(k)'],['indiv','Individual']];
const MODES=[['shares','Shares × price'],['value','Total value']];
const BASIS=[['all','All assets'],['invest','Cash + stocks only']];
const PAL=['#ffcf33','#d4af37','#8a6d1c','#f6f1e1','#b88a2e','#5c5a52','#ffe9a3','#7d7764'];
const INFO={
 roth:'<b>Roth IRA:</b> a retirement account. You put in money you already paid tax on, and it can grow and come out tax-free in retirement. You need income from a job to put money in. Under 18, a parent opens it as a custodial Roth.',
 k401:'<b>401(k):</b> a retirement account you get through an employer. Money usually goes in from your paycheck before taxes, and some employers add a match, which is basically free money.',
 indiv:'<b>Individual:</b> a regular brokerage account. There are no special tax breaks, but you can take money out anytime. Under 18, it\'s a custodial account a parent manages until you\'re an adult.'
};
const EMPTY={next:1,key:'',assets:[],stocks:[]};
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||structuredClone(EMPTY)}catch(e){S=structuredClone(EMPTY)}
// Older versions saved made-up sample entries on first open; drop them.
if(S.sample){S={...structuredClone(EMPTY),key:S.key,goal:S.goal&&S.goal.name!=='$25,000 by graduation'?S.goal:null}}
S.goal=S.goal||{name:'My first $10,000',amt:10000,basis:'all'};S.key=S.key||'';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const r2=n=>Math.round(n*100)/100;
const sval=s=>s.shares!=null?r2(s.shares*s.price):s.value;
const sum=a=>a.reduce((t,x)=>t+x.value,0);
const ssum=a=>a.reduce((t,s)=>t+sval(s),0);
const hasCost=s=>s.cost!=null&&s.cost>=0;
const sgn=n=>(n>0?'+':n<0?'−':'')+money(Math.abs(n));
const pctf=(g,c)=>c>0?(g>0?'+':g<0?'−':'')+Math.abs(g/c*100).toFixed(1)+'%':'';
const gcls=n=>n>0?'up':n<0?'down':'';
function glOf(list){const w=list.filter(hasCost),cost=w.reduce((t,s)=>t+s.cost,0),val=ssum(w);return {cost,val,g:r2(val-cost),n:w.length,miss:list.length-w.length}}
const label=(list,k)=>list.find(x=>x[0]===k)[1];
const isTicker=n=>/^[A-Z][A-Z.\-]{0,5}$/.test(n);
const pick=n=>document.querySelector(`input[name=${n}]:checked`).value;
const setPick=(n,v)=>{const r=document.querySelector(`input[name=${n}][value="${v}"]`);if(r)r.checked=true};

const radios=(el,name,list)=>{el.innerHTML=list.map(([v,t],i)=>`<label><input type="radio" name="${name}" value="${v}" ${i?'':'checked'}><span>${t}</span></label>`).join('')};
radios($('aType'),'atype',TYPES);radios($('sAcct'),'sacct',ACCTS);radios($('sMode'),'smode',MODES);radios($('gBasis'),'gbasis',BASIS);
$('key').value=S.key;

function pie(el,data){
 data=data.filter(d=>d.value>0);
 const tot=data.reduce((t,d)=>t+d.value,0);
 if(!tot){el.innerHTML='<div class="empty">Nothing here yet. Add one to see the chart.</div>';return}
 const R=100,C=110;let a=-Math.PI/2,paths='',labels='';
 data.forEach((d,i)=>{
  const f=d.value/tot,col=PAL[i%PAL.length],a2=a+f*2*Math.PI;
  if(f>=.9999)paths+=`<circle cx="${C}" cy="${C}" r="${R}" fill="${col}"/>`;
  else{const x1=C+R*Math.cos(a),y1=C+R*Math.sin(a),x2=C+R*Math.cos(a2),y2=C+R*Math.sin(a2);
   paths+=`<path d="M${C} ${C}L${x1.toFixed(2)} ${y1.toFixed(2)}A${R} ${R} 0 ${f>.5?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z" fill="${col}" stroke="#151513" stroke-width="2"/>`}
  if(f>=.07){const m=(a+a2)/2,lx=C+R*.62*Math.cos(m),ly=C+R*.62*Math.sin(m),dark=['#5c5a52','#8a6d1c','#7d7764'].includes(col);
   labels+=`<text x="${lx.toFixed(1)}" y="${(ly+5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="${dark?'#f6f1e1':'#1a1400'}">${Math.round(f*100)}%</text>`}
  d.col=col;d.f=f;a=a2;
 });
 el.innerHTML=`<svg class="pie" viewBox="0 0 220 220" role="img" aria-label="Pie chart">${paths}${labels}</svg><ul class="legend">${data.map(d=>`<li><i style="background:${d.col}"></i><span>${esc(d.label)}</span><span class="amt">${money(d.value)}</span><span class="pct">${(d.f*100).toFixed(1)}%</span></li>`).join('')}</ul>`;
}

function render(){
 const cash=S.assets.filter(a=>a.type==='cash'),cashT=sum(cash),stockT=ssum(S.stocks),otherT=sum(S.assets)-cashT,all=cashT+stockT+otherT;
 const tg=glOf(S.stocks);$('oGain').textContent=tg.n?sgn(tg.g):'—';$('oGain').className=gcls(tg.g);
 $('oTotal').textContent=money(all);$('oCash').textContent=money(cashT);$('oStocks').textContent=money(stockT);$('oOther').textContent=money(otherT);
 $('cashTot').textContent=money(cashT);$('allTot').textContent=money(all);
 // goal
 const have=S.goal.basis==='invest'?cashT+stockT:all,pct=Math.min(100,have/S.goal.amt*100);
 $('goalName').textContent=S.goal.name;$('goalFill').style.width=pct+'%';$('goalPct').textContent=Math.floor(pct)+'%';
 $('goalTxt').textContent=`${money(have)} of ${money(S.goal.amt)}${have>=S.goal.amt?' · Goal reached!':` · ${money(S.goal.amt-have)} to go`}`;
 pie($('cashPie'),cash.map(a=>({label:a.name,value:a.value})));
 pie($('allPie'),[{label:'Cash',value:cashT},{label:'Stocks',value:stockT},...TYPES.filter(t=>t[0]!=='cash').map(([k,t])=>({label:t,value:sum(S.assets.filter(a=>a.type===k))}))]);
 $('aList').innerHTML=S.assets.length?S.assets.map(a=>`<li><span class="n">${esc(a.name)}<span class="tag">${label(TYPES,a.type)}</span></span><span class="v">${money(a.value)}</span><span></span><span class="acts"><button data-edit="a${a.id}">Edit</button><button class="del" data-del="a${a.id}">Delete</button></span></li>`).join(''):'<li class="muted">No assets yet.</li>';
 // stocks
 const byAcct=ACCTS.map(([k,t])=>({label:t,value:ssum(S.stocks.filter(s=>s.acct===k))}));
 $('sTotal').textContent=money(stockT);$('acctTot').textContent=money(stockT);
 $('sSub').innerHTML=byAcct.map(d=>`<span>${d.label} <b>${money(d.value)}</b></span>`).join('');
 pie($('acctPie'),byAcct);
 renderGL();
 $('sList').innerHTML=S.stocks.length?S.stocks.map(s=>{
  let det='Total value entered';
  if(s.shares!=null){det=`${+s.shares} shares × ${money(s.price)}`;
   if(s.prev!=null&&s.prev!==s.price){const ch=s.price-s.prev;det+=` <span class="${ch>0?'up':'down'}">${ch>0?'▲':'▼'} ${money(Math.abs(ch))} today</span>`}}
  if(hasCost(s)){const g=r2(sval(s)-s.cost);det+=` · invested ${money(s.cost)} · <span class="${gcls(g)}">${sgn(g)} (${pctf(g,s.cost)||'0%'})</span>`}
  return `<li><span class="n">${esc(s.name)}<span class="tag">${label(ACCTS,s.acct)}</span></span><span class="v">${money(sval(s))}</span><span class="d">${det}</span><span class="acts"><button data-edit="s${s.id}">Edit</button><button class="del" data-del="s${s.id}">Delete</button></span></li>`}).join(''):'<li class="muted">No holdings yet.</li>';
 const note=S.undo?`Deleted “${esc(S.undo.item.name)}”. <button data-undo>Undo</button>`:'';
 $('aNote').innerHTML=note;$('sNote').innerHTML=note;
 if(S.updated&&!$('status').dataset.busy)$('status').textContent='Last updated '+new Date(S.updated).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 save();
}

function renderGL(){
 const t=glOf(S.stocks);
 if(!t.n){$('glHead').textContent='—';$('glHead').className='headline';$('glSub').textContent='Add "Total you invested" to a holding to see gains and losses.';$('glRows').innerHTML='';return}
 $('glHead').textContent=`${sgn(t.g)} ${pctf(t.g,t.cost)?'('+pctf(t.g,t.cost)+')':''}`;$('glHead').className='headline '+gcls(t.g);
 $('glSub').textContent=`Invested ${money(t.cost)} · worth ${money(t.val)} now${t.miss?` · ${t.miss} holding${t.miss>1?'s':''} without an invested amount not counted`:''}`;
 const rows=ACCTS.map(([k,l])=>({l,...glOf(S.stocks.filter(s=>s.acct===k))})).filter(r=>r.n);
 const mx=Math.max(...rows.map(r=>Math.abs(r.g)),1);
 $('glRows').innerHTML=rows.map(r=>{const w=Math.abs(r.g)/mx*50;return `<div class="r"><span>${r.l}</span><span class="nums ${gcls(r.g)}">${sgn(r.g)} ${pctf(r.g,r.cost)}</span>
  <span class="track"><i style="left:${r.g>=0?50:50-w}%;width:${w}%;background:${r.g>=0?'var(--green)':'var(--red)'}"></i><i style="left:50%;width:1px;background:var(--soft)"></i></span>
  <span class="sm">Invested ${money(r.cost)} → ${money(r.val)}</span></div>`}).join('');
}

// ----- editing state -----
let editA=null,editS=null;
function stopEditA(){editA=null;$('assetForm').classList.remove('editing');$('aTitle').textContent='Add an asset';$('aBtn').textContent='Add asset';$('aCancel').hidden=true;$('aName').value='';$('aVal').value='';$('aErr').textContent=''}
function stopEditS(){editS=null;$('stockForm').classList.remove('editing');$('sTitle').textContent='Add a stock holding';$('sBtn').textContent='Add holding';$('sCancel').hidden=true;['sName','sShares','sPrice','sVal','sCost'].forEach(i=>$(i).value='');$('sErr').textContent='';updCalc()}
$('aCancel').onclick=stopEditA;$('sCancel').onclick=stopEditS;

$('assetForm').addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('aName').value.trim(),val=parseFloat($('aVal').value),type=pick('atype');
 if(!name){$('aErr').textContent='Give it a name.';$('aName').focus();return}
 if(!(val>=0)||$('aVal').value===''){$('aErr').textContent='Enter a value of $0 or more.';$('aVal').focus();return}
 const item={name:name.slice(0,40),value:r2(val),type};
 if(editA!=null){Object.assign(S.assets.find(a=>a.id===editA),item)}
 else{S.assets.push({id:S.next++,...item})}
 S.undo=null;stopEditA();render();
});

function mode(){const m=pick('smode');$('byShares').hidden=m!=='shares';$('byValue').hidden=m!=='value';updCalc()}
function updCalc(){
 if(pick('smode')==='shares'){const sh=parseFloat($('sShares').value),p=parseFloat($('sPrice').value);
  $('sCalc').innerHTML=sh>0&&p>0?`${sh} × ${money(p)} = <b>${money(r2(sh*p))}</b>`:'Shares × price per share = total value'}
 else $('sCalc').textContent='';
}
$('sMode').addEventListener('change',mode);['sShares','sPrice'].forEach(i=>$(i).addEventListener('input',updCalc));
const showInfo=()=>{$('acctInfo').innerHTML=INFO[pick('sacct')]};
$('sAcct').addEventListener('change',showInfo);

$('stockForm').addEventListener('submit',e=>{
 e.preventDefault();
 let name=$('sName').value.trim();const acct=pick('sacct'),m=pick('smode');
 if(!name){$('sErr').textContent='Enter a ticker or fund name.';$('sName').focus();return}
 if(isTicker(name.toUpperCase())&&name.length<=6)name=name.toUpperCase();
 const cv=$('sCost').value,cost=parseFloat(cv);
 if(cv!==''&&!(cost>=0)){$('sErr').textContent='Invested amount should be $0 or more.';$('sCost').focus();return}
 let item={name:name.slice(0,40),acct,cost:cv===''?null:r2(cost)};
 if(m==='shares'){const sh=parseFloat($('sShares').value),p=parseFloat($('sPrice').value);
  if(!(sh>0)){$('sErr').textContent='Enter how many shares.';$('sShares').focus();return}
  if(!(p>0)){$('sErr').textContent='Enter the price per share.';$('sPrice').focus();return}
  Object.assign(item,{shares:sh,price:r2(p),value:undefined})}
 else{const v=parseFloat($('sVal').value);if(!(v>=0)||$('sVal').value===''){$('sErr').textContent='Enter the total value.';$('sVal').focus();return}
  Object.assign(item,{value:r2(v),shares:null,price:undefined})}
 if(editS!=null){const s=S.stocks.find(x=>x.id===editS);Object.assign(s,item);delete s.prev}
 else{S.stocks.push({id:S.next++,...item})}
 S.undo=null;stopEditS();render();
});

// goal
$('goalEdit').onclick=()=>{$('goalForm').hidden=false;$('gName').value=S.goal.name;$('gAmt').value=S.goal.amt;setPick('gbasis',S.goal.basis||'all');$('gName').focus()};
$('gCancel').onclick=()=>{$('goalForm').hidden=true};
$('goalForm').addEventListener('submit',e=>{e.preventDefault();const n=$('gName').value.trim(),a=parseFloat($('gAmt').value);
 if(n)S.goal.name=n.slice(0,40);if(a>0)S.goal.amt=r2(a);S.goal.basis=pick('gbasis');$('goalForm').hidden=true;render()});

// list clicks
document.addEventListener('click',e=>{
 const d=e.target.closest('[data-del]'),ed=e.target.closest('[data-edit]');
 if(d){const k=d.dataset.del[0]==='a'?'assets':'stocks',id=+d.dataset.del.slice(1),i=S[k].findIndex(x=>x.id===id);
  if(i>-1){S.undo={k,i,item:S[k][i]};S[k].splice(i,1);if(editA===id)stopEditA();if(editS===id)stopEditS();render()}}
 if(ed){const t=ed.dataset.edit[0],id=+ed.dataset.edit.slice(1);
  if(t==='a'){const a=S.assets.find(x=>x.id===id);editA=id;$('aName').value=a.name;$('aVal').value=a.value;setPick('atype',a.type);
   $('assetForm').classList.add('editing');$('aTitle').textContent='Edit asset';$('aBtn').textContent='Save changes';$('aCancel').hidden=false;
   $('assetForm').scrollIntoView({behavior:'smooth',block:'center'});$('aVal').focus({preventScroll:true})}
  else{const s=S.stocks.find(x=>x.id===id);editS=id;$('sName').value=s.name;setPick('sacct',s.acct);
   if(s.shares!=null){setPick('smode','shares');$('sShares').value=s.shares;$('sPrice').value=s.price}else{setPick('smode','value');$('sVal').value=s.value}
   $('sCost').value=hasCost(s)?s.cost:'';mode();showInfo();$('stockForm').classList.add('editing');$('sTitle').textContent='Edit holding';$('sBtn').textContent='Save changes';$('sCancel').hidden=false;
   $('stockForm').scrollIntoView({behavior:'smooth',block:'center'})}}
 if(e.target.closest('[data-undo]')&&S.undo){S[S.undo.k].splice(S.undo.i,0,S.undo.item);S.undo=null;render()}
});

// live prices (Finnhub)
$('key').addEventListener('change',()=>{S.key=$('key').value.trim();save()});
async function refresh(){
 const key=$('key').value.trim(),st=$('status');S.key=key;
 if(!key){st.textContent='Paste your Finnhub API key first.';return}
 const list=S.stocks.filter(s=>s.shares!=null&&isTicker(s.name));
 if(!list.length){st.textContent='No holdings with a ticker and share count to update.';return}
 st.dataset.busy=1;$('refresh').disabled=true;let ok=0,bad=[];
 for(const s of list){
  st.textContent=`Updating ${s.name}… (${ok+bad.length+1} of ${list.length})`;
  try{
   const r=await fetch('https://finnhub.io/api/v1/quote?symbol='+encodeURIComponent(s.name)+'&token='+encodeURIComponent(key));
   if(r.status===401||r.status===403)throw new Error('key');
   if(r.status===429)throw new Error('limit');
   const q=await r.json();
   if(q&&q.c>0){s.price=r2(q.c);s.prev=q.pc>0?r2(q.pc):null;ok++}else bad.push(s.name);
  }catch(err){
   delete st.dataset.busy;$('refresh').disabled=false;
   st.textContent=err.message==='key'?'Finnhub didn\'t accept that key. Double-check it.':err.message==='limit'?'Hit the free limit (60 per minute). Wait a minute and try again.':'Couldn\'t reach Finnhub. Live prices only work once the app is hosted on your own site, not inside the Claude preview.';
   render();return}
 }
 delete st.dataset.busy;$('refresh').disabled=false;S.updated=Date.now();render();
 st.textContent=`Updated ${ok} holding${ok===1?'':'s'} just now.${bad.length?` No price found for ${bad.join(', ')}.`:''}`;
}
$('refresh').onclick=refresh;

// brokerage sync (SnapTrade via the private proxy in /worker)
$('syncUrl').value=S.syncUrl||'';$('syncPass').value=S.syncPass||'';
$('syncUrl').addEventListener('change',()=>{S.syncUrl=$('syncUrl').value.trim().replace(/\/+$/,'');save()});
$('syncPass').addEventListener('change',()=>{S.syncPass=$('syncPass').value;save()});
const acctOf=t=>/roth/i.test(t)?'roth':/401/.test(t)?'k401':'indiv';
async function sync(){
 const url=$('syncUrl').value.trim().replace(/\/+$/,''),pass=$('syncPass').value,st=$('syncStatus');
 S.syncUrl=url;S.syncPass=pass;
 if(!url||!pass){st.textContent='Enter the proxy address and passphrase first.';return}
 $('sync').disabled=true;st.textContent='Syncing…';
 try{
  const r=await fetch(url+'/holdings',{headers:{Authorization:'Bearer '+pass}});
  if(r.status===401)throw new Error('pass');
  if(!r.ok)throw new Error('http');
  const {accounts}=await r.json();
  const fresh=[];
  for(const a of accounts)for(const p of a.positions){
   const cost=p.avgCost>0?r2(p.avgCost*p.units):null;
   fresh.push({name:p.symbol.slice(0,40),acct:acctOf(a.type+' '+a.name),shares:p.units,price:r2(p.price),cost,src:'st'});
  }
  S.stocks=S.stocks.filter(s=>s.src!=='st');
  for(const f of fresh)S.stocks.push({id:S.next++,...f});
  S.updated=Date.now();S.undo=null;save();render();
  st.textContent=`Synced ${fresh.length} holding${fresh.length===1?'':'s'} from ${accounts.length} account${accounts.length===1?'':'s'}.`;
 }catch(err){
  st.textContent=err.message==='pass'?'The proxy didn\'t accept that passphrase.':err.message==='http'?'The proxy answered with an error. Check the keys saved on it.':'Couldn\'t reach the proxy. Check the address.';
 }
 $('sync').disabled=false;
}
$('sync').onclick=sync;

function route(){
 const s=location.hash==='#stocks';
 $('pageO').hidden=s;$('pageS').hidden=!s;
 $('navO').classList.toggle('on',!s);$('navS').classList.toggle('on',s);
 scrollTo(0,0);
}
addEventListener('hashchange',route);
mode();showInfo();route();render();
// auto-refresh when opened, at most every 15 minutes
if(S.key&&(!S.updated||Date.now()-S.updated>9e5))refresh();
}
