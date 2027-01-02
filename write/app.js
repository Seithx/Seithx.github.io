'use strict';
{
let TAGS=[];
const $=i=>document.getElementById(i),KEY='column-drafts-unsaved',ed=$('text');
const id=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fresh=()=>({id:id(),title:'',subtitle:'',text:'',summary:'',tags:[],newTags:'',pics:[],sources:[{what:'',name:'',link:''}],address:'',ai:'assisted',audio:true,quotes:[],seo:'',desc:'',note:'',created:Date.now(),updated:0});
let docs=new Map(),jobs=new Map(),pending=new Map(),cur=fresh(),db=null,assets=null,offline=false,busy=false,timer=0,first=true,arm='',range=null,jobSeen=0;
const say=t=>{$('state').textContent=t};
const copy=o=>JSON.parse(JSON.stringify(o));
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify([...pending.values()]))}catch{}};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
// Pictures come from the private repo, so each one is fetched and then shown
const photo=(pic,props)=>{const e=el('img',props);store.assets.url(pic).then(u=>{e.src=u},()=>{e.alt='התמונה לא נטענה'});return e};
const plain=()=>ed.innerText.replace(/\u00a0/g,' ').trim();
const words=h=>{const d=new DOMParser().parseFromString(h,'text/html');return d.body.textContent.trim()};
const name=d=>d.title.trim()||words(d.text).slice(0,30)||'בלי כותרת';

/* text */
function clean(html){
  const d=new DOMParser().parseFromString(html,'text/html');
  for(const e of [...d.querySelectorAll('b,strong,span,i,em')]){
    const s=e.style,w=s.fontWeight,heavy=w==='bold'||+w>=600,light=/^(b|strong)$/i.test(e.tagName)&&(w==='normal'||(w&&+w<600)),wrap=[];
    if(e.tagName==='SPAN'||light){if(e.tagName==='SPAN'&&heavy)wrap.push('strong');if(e.tagName==='SPAN'&&s.fontStyle==='italic')wrap.push('em');
      let into=d.createDocumentFragment(),inner=into;for(const t of wrap){const n=d.createElement(t);inner.append(n);inner=n}inner.append(...e.childNodes);e.replaceWith(into)}
  }
  d.querySelectorAll('h1,h3,h4,h5,h6').forEach(h=>{const n=d.createElement('h2');n.append(...h.childNodes);h.replaceWith(n)});
  d.querySelectorAll('div').forEach(x=>{if(!x.querySelector('p,div,ul,ol,h2,blockquote,figure')){const n=d.createElement('p');n.append(...x.childNodes);x.replaceWith(n)}});
  if(!window.DOMPurify)return d.body.innerText.split(/\n+/).map(t=>el('p',{textContent:t}).outerHTML).join('');
  return DOMPurify.sanitize(d.body.innerHTML,{ALLOWED_TAGS:['p','br','b','strong','i','em','h2','blockquote','ul','ol','li','a','figure'],ALLOWED_ATTR:['href','data-pic'],ALLOWED_URI_REGEXP:/^(https?:|mailto:|\/)/i});
}
function figures(){ed.querySelectorAll('figure').forEach(f=>{const p=cur.pics.find(p=>p.id===f.dataset.pic);if(!p){f.remove();return}if(!f.firstElementChild){f.contentEditable='false';f.replaceChildren(photo(p.id,{alt:p.alt||'תמונה'}))}})}
function blocks(){const c=ed.cloneNode(true);let p=null;for(const n of [...c.childNodes]){if(n.nodeType===1&&/^(P|H2|BLOCKQUOTE|UL|OL|FIGURE|DIV)$/.test(n.nodeName)){p=null;continue}if(!p){p=el('p');n.before(p)}p.append(n)}return c}
function stored(){const c=blocks();c.querySelectorAll('figure').forEach(f=>{f.replaceChildren();f.removeAttribute('contenteditable')});return c.textContent.trim()||c.querySelector('figure')?c.innerHTML:''}
function markdown(){
  const t=new TurndownService({headingStyle:'atx',emDelimiter:'*',bulletListMarker:'-',blankReplacement:(c,n)=>n.nodeName==='FIGURE'?'\n\n![](pic:'+n.dataset.pic+')\n\n':n.isBlock?'\n\n':''});
  t.addRule('br',{filter:'br',replacement:()=>'  \n'});
  return t.turndown(stored()||'').replace(/\u00a0/g,' ').replace(/^>?[ \t]+$/gm,m=>m[0]==='>'?'>':'').replace(/(\n>)+(?=\n(?!>))/g,'').replace(/(^|\n)>\n(?!>)/g,'$1').replace(/\n{3,}/g,'\n\n').trim();
}
try{document.execCommand('defaultParagraphSeparator',false,'p')}catch{}
const inside=()=>{const s=getSelection();return s.rangeCount&&ed.contains(s.anchorNode)};
const back=()=>{if(inside()){ed.focus();return}ed.focus();const s=getSelection();if(range&&ed.contains(range.startContainer)){s.removeAllRanges();s.addRange(range)}else if(!inside()){s.selectAllChildren(ed);s.collapseToEnd()}};
const block=()=>{let n=getSelection().anchorNode;while(n&&n!==ed){if(/^(H2|BLOCKQUOTE)$/.test(n.nodeName))return n.nodeName.toLowerCase();n=n.parentNode}return'p'};
// The current line leaves the quote and becomes a paragraph after it
function leave(){const s=getSelection();let n=s.anchorNode,q=n;while(q&&q.nodeName!=='BLOCKQUOTE')q=q.parentNode;if(!q||!ed.contains(q))return;while(n!==q&&n.parentNode!==q)n=n.parentNode;
  const p=el('p');if(n===q||n.nodeName==='#text'||n.nodeName==='BR'){p.append(...q.childNodes)}else{p.append(...n.childNodes);n.remove()}if(!p.childNodes.length)p.append(el('br'));q.after(p);if(!q.textContent.trim())q.remove();s.selectAllChildren(p);s.collapseToEnd()}
ed.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey||block()!=='blockquote')return;let n=getSelection().anchorNode;if(n.nodeType===3)n=n.parentNode;if(!n.textContent.trim()){e.preventDefault();leave();typed()}});
document.addEventListener('selectionchange',()=>{if(!inside())return;range=getSelection().getRangeAt(0).cloneRange();
  document.querySelectorAll('#tools [data-c=bold],#tools [data-c=italic],#tools [data-c=insertUnorderedList]').forEach(b=>b.setAttribute('aria-pressed',document.queryCommandState(b.dataset.c)));
  const k=block();document.querySelectorAll('#tools [data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===k))});
function act(c){
  if(c==='undo'||c==='redo'){step(c==='undo'?-1:1);return}
  back();if(c==='quote')quote();else if(c==='h2'){const k=block();if(k==='blockquote')leave();document.execCommand('formatBlock',false,k==='h2'?'p':'h2')}else document.execCommand(c);
  typed('act');
}
for(const bar of [$('tools'),$('back')]){bar.addEventListener('mousedown',e=>e.preventDefault());
bar.addEventListener('click',e=>{const b=e.target.closest('button'),c=b&&(b.dataset.c||(b.dataset.b==='blockquote'?'quote':b.dataset.b));if(c)act(c)})}
// By the place of the key and not by its letter, so that they work in a Hebrew keyboard too
ed.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;
  const c=e.altKey?{Digit2:'h2'}[e.code]:e.shiftKey?{Digit9:'quote',Digit8:'insertUnorderedList',KeyZ:'redo'}[e.code]:{KeyB:'bold',KeyI:'italic',KeyZ:'undo',KeyY:'redo',KeyK:'link',KeyU:'none',KeyS:'save'}[e.code];
  if(!c)return;e.preventDefault();if(c==='link')$('link').click();else if(c==='save')save();else if(c!=='none')act(c)});
ed.addEventListener('beforeinput',e=>{if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){e.preventDefault();act(e.inputType==='historyUndo'?'undo':'redo')}});

/* undo: pictures of the text, because quotes are not made by the browser's own commands */
let hist=[],at=-1;const refuse=new Set();
const path=(n,o)=>{const p=[o];for(;n!==ed;n=n.parentNode)p.unshift([...n.parentNode.childNodes].indexOf(n));return p};
const spot=p=>{let n=ed;for(const i of p.slice(0,-1)){if(!n.childNodes[i])break;n=n.childNodes[i]}return[n,Math.min(p.at(-1),n.nodeType===3?n.length:n.childNodes.length)]};
const where=()=>{const s=getSelection();return inside()&&ed.contains(s.focusNode)?[path(s.anchorNode,s.anchorOffset),path(s.focusNode,s.focusOffset)]:null};
function snap(kind,auto){const html=ed.innerHTML,now=Date.now(),l=hist[at];if(l&&l.html===html)return;hist.length=at+1;
  if(kind==='type'&&l?.kind==='type'&&now-l.since<1200)hist[at]={...l,html,sel:where()};else hist.push({html,sel:where(),kind,auto,since:now});if(hist.length>150)hist.shift();at=hist.length-1}
function step(d){const from=hist[at],h=hist[at+d];if(!h)return;if(d<0)(from.auto||[]).forEach(t=>refuse.add(t));at+=d;ed.innerHTML=h.html;ground();ed.focus();
  if(h.sel)try{getSelection().setBaseAndExtent(...spot(h.sel[0]),...spot(h.sel[1]))}catch{}cur.text=stored();change();pictures()}

/* quotes */
const MARK='["\u05f4\u201c\u201d\u201e]';
const inner=(n,stop)=>{while(n&&n.parentNode!==stop)n=n.parentNode;return n};
const empty=n=>!n.textContent.trim()&&!n.querySelector?.('img');
// Loose text at the top gets its own paragraph. The same nodes stay, so the cursor is put back where it was
function tidy(){const s=getSelection(),k=s.rangeCount?[s.anchorNode,s.anchorOffset,s.focusNode,s.focusOffset]:null;let p=null,did=false;
  for(const n of [...ed.childNodes]){if(n.nodeType===1&&/^(P|H2|BLOCKQUOTE|UL|OL|FIGURE|DIV)$/.test(n.nodeName)){p=null;continue}if(!p){p=el('p');n.before(p)}p.append(n);did=true}
  if(did&&k&&k[0]!==ed&&k[2]!==ed)s.setBaseAndExtent(...k)}
// Takes the marks at the two ends off, since the design draws them. A full stop after the last mark stays
function bare(p){const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),t=[];while(w.nextNode())if(w.currentNode.data.trim())t.push(w.currentNode);if(!t.length)return;
  const full=p.textContent.trim();if(!new RegExp('^'+MARK+'[^]*'+MARK+'[.,!?]?$').test(full)||full.length<3)return;
  t[0].data=t[0].data.replace(new RegExp('^\\s*'+MARK+'\\s*'),'');for(let i=t.length-1;i>=0;i--){const x=t[i].data.replace(new RegExp('\\s*'+MARK+'(?=[.,!?]?\\s*$)'),'');if(x!==t[i].data){t[i].data=x;break}if(!/^[.,!?]?\s*$/.test(t[i].data))break}}
// Only the marked words become a quote, or stop being one. With nothing marked, the whole line
function quote(){
  tidy();const s=getSelection();let r=s.getRangeAt(0);if(r.startContainer===ed||r.endContainer===ed){if(!ed.firstElementChild)ed.append(el('p',{},el('br')));if(s.isCollapsed)s.selectAllChildren(ed.children[Math.min(r.startOffset,ed.children.length-1)]),s.collapseToEnd();r=s.getRangeAt(0)}
  const box=n=>{const t=inner(n===ed?ed.firstChild:n,ed);return t.nodeName==='BLOCKQUOTE'?t:ed},off=box(r.startContainer)!==ed,home=box(r.startContainer);
  let a=inner(r.startContainer,home)||home.firstElementChild,z=ed.contains(r.endContainer)&&box(r.endContainer)===home&&inner(r.endContainer,home)||a;
  if(a.nodeName==='FIGURE')return;
  if(!s.isCollapsed&&a===z&&a.nodeName==='P'){
    const after=document.createRange();after.setStart(r.endContainer,r.endOffset);after.setEnd(a,a.childNodes.length);const tail=el('p');tail.append(after.extractContents());
    const mid=el('p'),m=document.createRange();m.setStart(r.startContainer,r.startOffset);m.setEnd(a,a.childNodes.length);mid.append(m.extractContents());
    a.after(mid,tail);for(const p of [a,tail])if(empty(p))p.remove();a=z=mid;
    for(const p of [mid.previousElementSibling,mid,mid.nextElementSibling])if(p){p.querySelectorAll('strong,b,em,i,a').forEach(x=>{if(empty(x))x.remove()});p.normalize();if(p.firstChild?.nodeType===3)p.firstChild.data=p.firstChild.data.trimStart();if(p.lastChild?.nodeType===3)p.lastChild.data=p.lastChild.data.trimEnd()}
  }
  const chosen=[];for(let n=a;n;n=n.nextElementSibling){chosen.push(n);if(n===z)break}
  if(off){const rest=el('blockquote');while(z.nextSibling)rest.append(z.nextSibling);home.after(...chosen);if(!empty(rest))chosen.at(-1).after(rest);if(empty(home))home.remove()}
  else{const q=el('blockquote');a.before(q);for(let n of chosen){if(n.nodeName==='FIGURE')continue;if(n.nodeName==='BLOCKQUOTE'){q.append(...n.childNodes);n.remove();continue}if(n.nodeName==='H2'){const p=el('p');p.append(...n.childNodes);n.remove();n=p}q.append(n);bare(n)}if(!q.nextElementSibling)q.after(el('p',{},el('br')))}
  const last=chosen.filter(n=>n.isConnected).at(-1)||home;s.selectAllChildren(last);s.collapseToEnd();
}
// A finished line that starts and ends with quote marks becomes a quote by itself. Undo brings the marks back, and it stays that way
function auto(all){
  tidy();const here=!all&&inside()?inner(getSelection().anchorNode,ed):null,did=[];
  for(const p of [...ed.children]){if(p.nodeName!=='P'||p===here)continue;const t=p.textContent.replace(/\u00a0/g,' ').trim(),m=new RegExp('^'+MARK+'([^]+)'+MARK+'[.,!?]?$').exec(t);
    if(!m||refuse.has(t)||m[1].trim().split(/\s+/).length<2||new RegExp(MARK).test(m[1].replace(new RegExp('([\u05d0-\u05ea])'+MARK+'(?=[\u05d0-\u05ea])','g'),'$1')))continue;
    const q=el('blockquote');p.before(q);q.append(p);bare(p);did.push(t)}
  if(did.length){if(!ed.lastElementChild||ed.lastElementChild.nodeName==='BLOCKQUOTE')ed.append(el('p',{},el('br')));cur.text=stored();snap('auto',did);change()}
}
let line=null;
document.addEventListener('selectionchange',()=>{if(!inside()||!getSelection().isCollapsed)return;const n=inner(getSelection().anchorNode,ed);if(n!==line){line=n;setTimeout(auto,0)}});
ed.addEventListener('blur',()=>auto(true));
const linkAt=()=>{const n=range?.startContainer,a=(n?.nodeType===1?n:n?.parentElement)?.closest?.('a');return a&&ed.contains(a)?a:null};
$('link').onclick=()=>{const box=$('linkbox');if(!box.hidden){box.hidden=true;return}
  const a=linkAt(),t=a?a.textContent:range&&!range.collapsed?range.toString().trim():'';
  $('linkhead').textContent=a?'קישור קיים, על המילים: '+t:t?'הקישור יהיה על המילים: '+t:'לא סומנו מילים, אז כותבים אותן כאן:';
  $('linkwordbox').hidden=!!t;$('linkword').value='';$('linkno').hidden=!a;$('linkurl').value=a?.getAttribute('href')||'';box.hidden=false;(t?$('linkurl'):$('linkword')).focus()};
$('linkclose').onclick=()=>{$('linkbox').hidden=true};
$('linkok').onclick=()=>{let u=$('linkurl').value.trim();if(!u){$('linkurl').focus();return}if(!/^(https?:\/\/|\/)/i.test(u))u='https://'+u;
  try{u=encodeURI(decodeURI(u))}catch{}u=u.replace(/\(/g,'%28').replace(/\)/g,'%29').replace(/ /g,'%20');
  const a=linkAt();if(a){a.setAttribute('href',u)}else{const typedWord=$('linkword').value.trim();back();if(getSelection().isCollapsed)document.execCommand('insertHTML',false,el('a',{href:u,textContent:typedWord||u}).outerHTML);else document.execCommand('createLink',false,u)}
  $('linkbox').hidden=true;typed()};
$('linkno').onclick=()=>{const a=linkAt();if(a)a.replaceWith(...a.childNodes);$('linkbox').hidden=true;typed()};
ed.addEventListener('paste',e=>{const c=e.clipboardData,f=[...c.files].filter(f=>f.type.startsWith('image/'));e.preventDefault();
  const h=c.getData('text/html'),t=c.getData('text/plain');if(!h&&!t&&f.length){add(f);return}snap('act');
  const out=h?clean(h):t.split(/\n\s*\n/).map(p=>{const n=el('p');p.split('\n').forEach((l,i)=>{if(i)n.append(el('br'));n.append(l)});return n.outerHTML}).join('');
  document.execCommand('insertHTML',false,!h&&!/\n/.test(t)?el('i',{textContent:t}).innerHTML:out);typed()});
ed.addEventListener('drop',e=>{const f=[...(e.dataTransfer?.files||[])].filter(f=>f.type.startsWith('image/'));if(f.length){e.preventDefault();add(f);return}
  // Text that is dragged in goes through the same cleaning as text that is pasted
  const h=e.dataTransfer?.getData('text/html'),t=e.dataTransfer?.getData('text/plain');if(!h&&!t)return;e.preventDefault();if(!e.dataTransfer.types.includes('text/html')&&!t)return;
  const r=document.caretRangeFromPoint?.(e.clientX,e.clientY);if(r&&ed.contains(r.startContainer)){const s=getSelection();s.removeAllRanges();s.addRange(r)}snap('act');document.execCommand('insertHTML',false,h?clean(h):el('i',{textContent:t}).innerHTML);typed()});
// Always a paragraph to write in, also in an empty column
function ground(){if(!ed.firstElementChild||(ed.children.length===1&&ed.firstChild.nodeName==='BR'&&!ed.textContent)){const had=inside(),p=el('p',{},el('br'));if(!ed.textContent){ed.replaceChildren(p);if(had){getSelection().collapse(p,0)}}}
  ed.classList.toggle('none',!ed.textContent.trim()&&ed.children.length===1&&ed.firstChild.nodeName==='P')}
function typed(kind){ground();cur.text=stored();snap(kind||'act');change()}
ed.addEventListener('input',()=>typed('type'));

/* pictures */
$('pic').onclick=()=>$('file').click();
$('file').onchange=()=>{add([...$('file').files]);$('file').value=''};
async function small(file){
  const url=URL.createObjectURL(file);
  try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=el('canvas',{width:Math.round(im.naturalWidth*k),height:Math.round(im.naturalHeight*k)}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('empty')),'image/jpeg',.88))}finally{URL.revokeObjectURL(url)}
}
async function add(files){
  if(!assets){say('אי אפשר להעלות תמונות כרגע');return}
  const target=cur.id;
  for(const f of files){
    let up;say('מעלה תמונה...');
    try{up=await assets.upload(await small(f))}catch{say('התמונה לא עלתה. לנסות שוב, או קובץ אחר');continue}
    if(cur.id!==target){say('התמונה עלתה, אבל עברת לטור אחר. לבחור אותה שוב');return}
    const n=Math.max(0,...cur.pics.map(p=>p.n||0))+1;cur.pics.push({id:up.id,n,from:'own',kind:'photo',alt:'',caption:'',link:'',rights:''});place(up.id);pictures();$('d-pics').open=true;typed();
  }
}
function place(pic){back();const s=getSelection();let n=s.rangeCount?s.getRangeAt(0).endContainer:null;while(n&&n!==ed&&n.parentNode!==ed)n=n.parentNode;
  const f=el('figure');f.dataset.pic=pic;if(n&&n!==ed&&ed.contains(n))n.after(f);else ed.append(f);figures();if(!f.nextElementSibling)f.after(el('p',{},el('br')));const q=f.nextElementSibling;if(q.nodeName!=='FIGURE'){s.selectAllChildren(q);s.collapseToStart();range=s.getRangeAt(0).cloneRange()}}
const field=(o,k,label,more={})=>{const i='f'+Math.random().toString(36).slice(2),n=more.long?'textarea':more.options?'select':'input',e=el(n,{id:i});if(more.url)e.type='url';if(more.hint)e.placeholder=more.hint;
  (more.options||[]).forEach(([v,t])=>e.append(el('option',{value:v,textContent:t})));e.value=o[k]||more.options?.[0][0]||'';e.oninput=()=>{o[k]=e.value;change();more.after?.()};return[el('label',{htmlFor:i,textContent:label}),e]};
function pictures(){
  $('pics').replaceChildren(...cur.pics.map((p,i)=>{
    const c=el('div',{className:'card'},photo(p.id,{alt:''}),...field(p,'alt','מה רואים בתמונה',{hint:'לעיוורים ולגוגל. תינוק בתיבה על הנילוס'}),...field(p,'caption','הכיתוב מתחת',{hint:'גוסטב דורה, משה בתיבה, 1866'}),...field(p,'from','מאיפה התמונה',{options:[['own','צילמתי בעצמי'],['web','מהאינטרנט'],['ai','נוצרה ב-AI, ואני מאשר']],after:pictures}));
    if(p.from==='web')c.append(...field(p,'kind','איזו תמונה',{options:[['photo','צילום'],['art','ציור או תחריט'],['document','מסמך']]}),...field(p,'link','קישור לדף שלה',{url:1,hint:'https://commons.wikimedia.org/...'}),...field(p,'rights','למה מותר להשתמש',{hint:'public domain'}));
    const r=el('div',{className:'row'}),here=!!ed.querySelector('figure[data-pic="'+CSS.escape(p.id)+'"]');
    if(!here)r.append(el('button',{type:'button',textContent:'להכניס לטקסט',onclick:()=>{place(p.id);typed();pictures()}}));
    if(i)r.append(el('button',{type:'button',textContent:'להפוך לראשונה',onclick:()=>{cur.pics.splice(i,1);cur.pics.unshift(p);change();pictures()}}));
    r.append(el('button',{type:'button',textContent:'להסיר',onclick:()=>{cur.pics.splice(cur.pics.indexOf(p),1);figures();typed();pictures()}}));c.append(r);return c}));
}

/* tags, sources, quotes */
function tags(){$('tags').replaceChildren(...[...new Set([...TAGS,...cur.tags])].map(t=>{const b=el('button',{type:'button',textContent:t});b.setAttribute('aria-pressed',cur.tags.includes(t));b.onclick=()=>{cur.tags=cur.tags.includes(t)?cur.tags.filter(x=>x!==t):[...cur.tags,t];b.setAttribute('aria-pressed',cur.tags.includes(t));change()};return b}))}
function sources(){$('sources').replaceChildren(...cur.sources.map((s,i)=>el('div',{className:'card'},...field(s,'what','על מה',{hint:'כמה חוגגים נובי גוד'}),...field(s,'name','שם המקור',{hint:'המכון הישראלי לדמוקרטיה, 2023'}),...field(s,'link','קישור, אם יש',{url:1,hint:'https://'}),el('div',{className:'row'},el('button',{type:'button',textContent:'להסיר',onclick:()=>{cur.sources.splice(i,1);change();sources()}})))))}
$('addsource').onclick=()=>{cur.sources.push({what:'',name:'',link:''});change();sources()};
// The same rule as scripts/check.py of the blog: every number, and every quote of 3 words or more
function claims(){
  const c=blocks();c.querySelectorAll('figure').forEach(f=>f.remove());const out=[];
  const flat=t=>t.replace(/[״“”„«»]/g,'"').replace(/[׳‘’]/g,"'").replace(/\s+/g,' ').trim();
  for(const b of c.querySelectorAll('p,li,h2,blockquote,div')){if(b.querySelector('p,li,div'))continue;const t=flat(b.textContent),spans=[];
    if(b.closest('blockquote')&&t.split(' ').length>=3){out.push({text:t,quote:true});continue}
    for(const m of t.matchAll(/(?<![א-ת])[ובהכלמש]{0,2}"([^"]{2,})"/g))if(m[1].split(/\s+/).length>=3){const a=m.index+m[0].indexOf('"')+1;spans.push([a,a+m[1].length]);out.push({text:m[1],quote:true})}
    for(const m of t.matchAll(/\d[\d,.:/]*\d|\d/g)){const a=m.index,z=a+m[0].length;if(spans.some(([x,y])=>x<=a&&z<=y))continue;const more=/^[%₪]?( [^\s"]+){0,2}/.exec(t.slice(z))[0].replace(/[.,;:!?]+$/,'');spans.push([a,z+more.length]);out.push({text:t.slice(a,z+more.length)})}}
  return out.filter((x,i)=>out.findIndex(y=>y.text===x.text)===i);
}
let shown='';
function quotes(force){
  const found=claims(),sign=cur.id+JSON.stringify(found);if(sign===shown&&!force)return;if(!force&&$('quotes').contains(document.activeElement))return;shown=sign;
  const old=cur.quotes;cur.quotes=found.map(f=>({who:'',source:'',says:'',own:false,...old.find(q=>q.text===f.text),text:f.text,quote:!!f.quote}));
  $('quotes').replaceChildren(...(cur.quotes.length?cur.quotes.map(q=>{const more=el('div',{hidden:q.own}),t=el('input',{type:'checkbox',checked:q.own});t.onchange=()=>{q.own=t.checked;more.hidden=q.own;change()};
    if(q.quote)more.append(...field(q,'who','מי אמר',{hint:'אבן עזרא'}));more.append(...field(q,'source','מאיפה זה',{hint:'קישור, או שם הספר והדף'}),...field(q,'says','המשפט שם שמוכיח את זה',{long:1,hint:'מעתיקים מהמקור'}));
    return el('div',{className:'card'},el('b',{textContent:q.text}),el('label',{className:'tick'},t,'זה שלי, מהחיים או מהראש'),more)}):[el('p',{textContent:'אין בטור מספרים או ציטוטים ארוכים.'})]));
}

/* what is missing */
const what=()=>document.querySelector('[name=what]:checked').value;
function lacks(){
  const c=cur,m=[],no=(bad,t,i)=>{if(bad)m.push([t,i])};
  no(!c.title.trim(),'כותרת','title');no(!c.subtitle.trim(),'כותרת משנה','subtitle');no(!plain(),'הטור עצמו','text');
  no(!c.pics.length,'תמונה אחת לפחות','pic');
  c.pics.forEach((p,i)=>{no(p.alt.trim().length<5,'תמונה '+(i+1)+': מה רואים בה','pics');no(!p.caption.trim(),'תמונה '+(i+1)+': כיתוב','pics');no(p.from==='web'&&(!/^https?:\/\/\S+$/.test(p.link.trim())||!p.rights.trim()),'תמונה '+(i+1)+': קישור וזכויות','pics');
    no(i&&!ed.querySelector('figure[data-pic="'+CSS.escape(p.id)+'"]'),'תמונה '+(i+1)+' לא נמצאת בתוך הטור','pics')});
  no(!c.summary.trim(),'הטור בקצרה','summary');no(!c.tags.length&&!c.newTags.trim(),'תגיות','tags');
  no(!c.sources.some(s=>s.name.trim()||s.link.trim()),'מקור אחד לפחות','sources');no(c.sources.some(s=>s.link.trim()&&!/^https?:\/\/\S+$/.test(s.link.trim())),'קישור תקין במקורות','sources');
  no(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.address.trim()),'כתובת באנגלית','address');
  if(what()==='readers')c.quotes.forEach(q=>no(!q.own&&(!q.source.trim()||q.says.trim().length<8||(q.quote&&!q.who.trim())),'מקור ל"'+q.text.slice(0,40)+'"','quotes'));
  return m;
}
function goTo(i){const e=$(i);for(let d=e.closest('details');d;d=d.parentElement.closest('details'))d.open=true;e.scrollIntoView({block:'center'});if(e.matches('input,textarea,[contenteditable]'))e.focus({preventScroll:true})}
// On the site, or on its way there or off it
const isUp=j=>!!j&&(j.what==='remove'?j.state!=='removed':/^(sent|live)$/.test(j.state)||isUp(j.before));
const REMOVING={waiting:'ממתין למחיקה. זה קורה בערך פעם בשעה, מ-6 בבוקר עד 10 בערב.',missing:'הטור לא נמחק:',removed:'הטור נמחק מהאתר ומטלגרם. הטיוטה נשארה כאן, ואפשר למחוק גם אותה.',failed:'המחיקה נכשלה, הטור עוד באתר.'};
const STATES={waiting:'ממתין לעלייה. האתר לוקח טורים בערך פעם בשעה, מ-6 בבוקר עד 10 בערב.',missing:'הטור לא עלה, חסר:',sent:'עבר את הבדיקה ובדרך לאתר. זה לוקח כמה דקות.',live:'הטור באתר.',failed:'משהו נכשל, הטור לא עלה.'};
function side(){
  const n=plain()?plain().split(/\s+/).length:0;$('count').textContent=n?n.toLocaleString('he')+' מילים':'';
  const m=lacks(),job=jobs.get(cur.id),up=isUp(job);
  $('missing').replaceChildren(...(m.length?[el('p',{className:'hint',textContent:'עוד חסר:'}),el('ul',{},...m.map(([t,i])=>el('li',{},el('a',{href:'#'+i,textContent:t,onclick:e=>{e.preventDefault();goTo(i)}}))))]:[]));
  const wait=job&&job.state==='waiting';
  $('publish').disabled=!!m.length||!db||wait;if(arm!=='publish')$('publish').textContent=up?'לעדכן את הטור באתר':'לפרסם';
  $('address').readOnly=!!up;$('address-hint').textContent=up?'הטור כבר באתר, ולכן הכתובת קבועה.':'אותיות קטנות ומקף. אחרי הפרסום אי אפשר לשנות.';
  if(!arm.startsWith('del'))$('del').textContent=up?'מחיקת הטור מהאתר ומטלגרם':'מחיקת הטיוטה';$('del').disabled=!cur.updated||wait;$('help').disabled=!plain();
}
function result(){
  const job=jobs.get(cur.id),r=$('result');if(!job){if(!r.dataset.keep)r.replaceChildren();return}delete r.dataset.keep;
  const k=[el('p',{},el('b',{textContent:(job.what==='remove'?REMOVING:STATES)[job.state]||''}))];
  if(job.state==='missing')k.push(el('ul',{},...(job.missing||[]).map(x=>el('li',{textContent:x}))));
  if(job.why)k.push(el('p',{textContent:job.why}));
  if(/^(sent|live)$/.test(job.state)&&/^https:\/\/[\w-]+\.github\.io\/[\w-]+\/$/.test(job.link||''))k.push(el('p',{},el('a',{href:job.link,target:'_blank',rel:'noopener',textContent:'פתיחת הטור'})));
  if(job.state==='waiting')k.push(el('button',{type:'button',textContent:job.what==='remove'?'לבטל את המחיקה':'לבטל את הפרסום',onclick:async e=>{e.target.disabled=true;try{await db.refresh('jobs');if(jobs.get(cur.id)?.state!=='waiting'){say('כבר מאוחר לבטל, הטור בדרך');return}const was=jobs.get(cur.id);if(was.before)await db.doc('jobs/'+cur.id).set(was.before,{over:true});else await db.doc('jobs/'+cur.id).delete();say(was.what==='remove'?'המחיקה בוטלה':'הפרסום בוטל')}catch{say('לא בוטל, לנסות שוב');e.target.disabled=false}}}));
  r.replaceChildren(...k);
}
function message(t){const b=el('button',{type:'button',textContent:'העתקת ההודעה'});b.onclick=async()=>{try{await navigator.clipboard.writeText(t);b.textContent='הועתק'}catch{b.textContent='לא הועתק, אפשר לסמן ולהעתיק'}};return[el('p',{textContent:'לשלוח ל-Claude בשיחה:'}),el('p',{},el('b',{textContent:t})),b]}
$('help').onclick=()=>{$('result').dataset.keep='1';$('result').replaceChildren(...message('הטור "'+name(cur)+'" מוכן בדף הכתיבה, תשלים. מזהה: '+cur.id))};
const sure=(b,key,ask,rest)=>{if(arm===key)return arm='',true;arm=key;$(b).textContent=ask;setTimeout(()=>{if(arm===key){arm='';$(b).textContent=rest;side()}},5000);return false};
const slim=j=>{const{before,...rest}=copy(j);return rest};
$('publish').onclick=async()=>{
  const w=what();if(!window.TurndownService){say('חלק מהדף לא נטען. לרענן');return}
  if(!sure('publish','publish',w==='readers'?'בטוח? יישלח לכל הקוראים':'בטוח? יעלה לאתר','לפרסם'))return;
  quotes(true);if(lacks().length){side();return}
  $('publish').disabled=true;say('שולח...');
  const had=jobs.get(cur.id),job={what:w,state:'waiting',...(isUp(had)?{before:slim(had)}:{}),at:Date.now(),missing:[],link:'',why:'',draft:{...copy(cur),md:markdown()}};
  try{while(busy)await new Promise(r=>setTimeout(r,200));await save();await db.doc('jobs/'+cur.id).set(job,{over:true})}catch{say('לא נשלח, לנסות שוב');side();return}
  jobs.set(cur.id,job);
  say('נשמר');side();result();
};
document.querySelectorAll('[name=what]').forEach(r=>r.onchange=()=>{arm='';if(what()==='readers'){quotes(true);$('d-send').open=true}side()});

/* drafts: open, save, delete */
function list(){const all=new Map(docs);for(const[k,v]of pending)all.set(k,v);
  $('list').replaceChildren($('new'),...[...all.values()].sort((a,b)=>b.updated-a.updated).map(d=>{const j=jobs.get(d.id),b=el('button',{type:'button',textContent:(isUp(j)?'✓ ':'')+name(d)});b.setAttribute('aria-current',d.id===cur.id);b.onclick=()=>open(d);return b}))}
function open(d){cur={...fresh(),...copy(d)};range=null;arm='';delete $('result').dataset.keep;
  document.querySelectorAll('[data-f]').forEach(e=>{e.type==='checkbox'?e.checked=cur[e.dataset.f]:e.value=cur[e.dataset.f]});
  ed.innerHTML=clean(cur.text);figures();ground();hist=[];at=-1;line=null;snap('open');$('w-site').checked=true;$('linkbox').hidden=true;$('del').textContent='מחיקת הטיוטה';pictures();tags();sources();quotes(true);side();list();result()}
let slow=0;
function change(){cur.updated=Date.now();pending.set(cur.id,copy(cur));keep();say(offline?'נשמר במכשיר':'נשמר במכשיר, עוד רגע ב-GitHub');clearTimeout(timer);timer=setTimeout(save,6000);clearTimeout(slow);slow=setTimeout(()=>{quotes();side();list()},250)}
document.querySelectorAll('[data-f]').forEach(e=>e.addEventListener('input',()=>{cur[e.dataset.f]=e.type==='checkbox'?e.checked:e.value;change()}));
$('title').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('subtitle').focus()}});
async function save(){
  if(!db||busy||!pending.size)return;busy=true;
  try{for(const[i,d]of[...pending]){const{id:_,...rest}=d;
    try{await db.doc('drafts/'+i).set(rest)}catch(e){if(e.kind!=='changed')throw e;
      // The same column was changed on another device: this one is kept beside it
      const c={...pending.get(i)||d,id:id(),title:name(d)+' (עותק מהמכשיר הזה)',up:false,address:''};pending.delete(i);pending.set(c.id,c);if(cur.id===i)open(c);say('הטור השתנה במכשיר אחר, אז נשמר גם עותק');continue}
    docs.set(i,d);if(pending.get(i)===d)pending.delete(i)}keep();if(!pending.size)say('נשמר ב-GitHub')}
  catch(e){say(e.kind==='key'?'המפתח כבר לא עובד. לנתק את המכשיר ולהדביק מפתח חדש. הטקסט שמור במכשיר':'לא נשמר ב-GitHub, מנסה שוב. הטקסט שמור במכשיר');clearTimeout(timer);timer=setTimeout(save,15000);busy=false;return}
  busy=false;if(pending.size){clearTimeout(timer);timer=setTimeout(save,300)}
}
function arrived(s){
  if(s.metadata?.fromCache&&first)return;docs=new Map(s.docs.map(x=>[x.id,{...fresh(),...copy(x.data()),id:x.id}]));
  if(first){first=false;
    for(const[i,p]of[...pending]){const o=docs.get(i);if(o&&o.updated>p.updated&&o.text!==p.text){pending.delete(i);const c={...p,id:id(),title:name(p)+' (עותק מהמכשיר)'};pending.set(c.id,c);if(cur.id===i)open(c)}}
    if(!cur.updated&&!document.activeElement?.closest?.('main')){const d=[...docs.values()].sort((a,b)=>b.updated-a.updated)[0];if(d)open(d)}
    say(pending.size?'שומר...':docs.size?'הכול שמור ב-GitHub':'אפשר להתחיל לכתוב');save()
  }else if(!pending.has(cur.id)){const d=docs.get(cur.id);if(d&&d.updated>cur.updated)open(d)}
  list();side();
}
$('new').onclick=()=>{open(fresh());$('title').focus()};
$('del').onclick=async()=>{
  const had=jobs.get(cur.id);
  if(isUp(had)){
    if(!sure('del','del-site','הטור יימחק מהאתר ומטלגרם. בטוח?','מחיקת הטור מהאתר ומטלגרם'))return;$('del').disabled=true;
    try{await db.refresh('jobs');const now=jobs.get(cur.id);if(now?.state==='waiting'){say('הטור מחכה לטיפול. לבטל קודם');return}
      await db.doc('jobs/'+cur.id).set({what:'remove',state:'waiting',at:Date.now(),missing:[],link:now.link||'',why:'',before:slim(now),draft:{id:cur.id}},{over:true});say('נשלח למחיקה')}catch{say('לא נשלח, לנסות שוב')}side();return}
  if(!sure('del','del','למחוק לתמיד?','מחיקת הטיוטה'))return;const i=cur.id;$('del').textContent='מחיקת הטיוטה';
  if(busy){say('רגע, שומר. לנסות שוב');return}if(!db&&docs.has(i)){say('אין חיבור, לא נמחק');return}
  busy=true;try{if(db){await db.doc('drafts/'+i).delete();if(jobs.has(i))await db.doc('jobs/'+i).delete();for(const p of cur.pics)await assets.delete(p.id).catch(()=>{})}pending.delete(i);docs.delete(i);jobs.delete(i);keep();open(fresh());say('נמחק כאן. טור שכבר באתר נשאר באתר')}catch{say('לא נמחק, לנסות שוב')}busy=false;save()};
function page(){document.title='כתיבת טור';$('nothing').hidden=true;$('top').hidden=false}
async function start(){
  $('door').hidden=true;$('desk').hidden=false;page();db=store.db;assets=store.assets;
  try{for(const d of JSON.parse(localStorage.getItem(KEY)||'[]'))pending.set(d.id,{...fresh(),...d})}catch{}
  open([...pending.values()].sort((a,b)=>b.updated-a.updated)[0]||cur);
  if(store.daysLeft<=30){$('renew').hidden=false;$('renew').textContent='המפתח של הדף נגמר בקרוב'+(store.daysLeft>0?', בעוד '+store.daysLeft+' ימים בערך':'')+'. יוצרים חדש ב-GitHub, ואז לוחצים כאן למטה "לנתק את המכשיר הזה" ומדביקים אותו.'}
  const bad=e=>say(e?.kind==='key'?'המפתח כבר לא עובד. לנתק את המכשיר ולהדביק מפתח חדש':'הטיוטות לא נטענו. אפשר לכתוב, זה נשמר במכשיר');
  db.collection('drafts').onSnapshot(arrived,bad);
  db.collection('jobs').onSnapshot(s=>{jobs=new Map(s.docs.map(d=>[d.id,copy(d.data())]));side();result();list();watch()},()=>{});
  try{TAGS=(await store.settings()).tags||[];tags()}catch{}
}
// While a column is on its way, look again every minute. When it passed the checks, look for it on the site itself
let looking=0;
function watch(){clearTimeout(looking);const on=[...jobs].filter(([,j])=>j.state==='waiting'||j.state==='sent');if(!on.length)return;
  looking=setTimeout(async()=>{if(document.visibilityState==='visible'){
    for(const[i,j]of on)if(j.state==='sent'&&Date.now()-j.at>240000&&/^https:\/\/[\w-]+\.github\.io\/[\w-]+\/$/.test(j.link||''))try{if((await fetch(j.link,{cache:'no-store'})).ok){await db.doc('jobs/'+i).set({...j,state:'live'},{over:true})}}catch{}
    await db.refresh('jobs').catch(()=>{})}watch()},60000)}
document.addEventListener('visibilitychange',()=>{if(!db)return;if(document.visibilityState==='hidden')save();else if(!first){db.refresh('drafts').catch(()=>{});db.refresh('jobs').catch(()=>{})}});
addEventListener('beforeunload',e=>{if(db&&busy)e.preventDefault()});
$('leave').onclick=async()=>{if(!sure('leave','leave','לנתק? צריך יהיה להדביק מפתח שוב','לנתק את המכשיר הזה'))return;clearTimeout(timer);await save();if(pending.size){say('יש טקסט שעוד לא נשמר ב-GitHub, אז לא נותק');$('leave').textContent='לנתק את המכשיר הזה';return}store.close();location.hash='#enter:'+store.repo};
const WRONG={key:'המפתח לא נכון, או שפג התוקף שלו.',none:'המפתח לא מגיע למחסן הזה. לבדוק ש-drafts נבחר.',refused:'GitHub לא מרשה. לבדוק את ההרשאות של המפתח.',read:'המפתח יכול רק לקרוא. צריך Contents: Read and write.',wide:'המפתח מגיע ליותר מדי מקומות. ליתר ביטחון צריך מפתח ל-drafts בלבד.',public:'המחסן הזה פתוח לכולם. צריך מחסן פרטי.',repo:'שם המחסן נראה כך: owner/drafts',offline:'אין חיבור ל-GitHub.'};
$('enter').onsubmit=async e=>{e.preventDefault();$('bad').textContent='בודק...';try{await store.open($('repo').value.trim(),$('key').value);$('key').value='';$('bad').textContent='';start()}catch(x){$('bad').textContent=WRONG[x.kind]||'משהו לא עבד, לנסות שוב.'}};
if(self!==top)document.body.replaceChildren('הדף הזה נפתח רק לבד, ולא בתוך דף אחר.');
else if(store.ready)start();
// Without a key there is nothing to see here. The way in is an address that only he has, and it is taken off the address bar at once
else{const h=/^#enter:([\w.-]+\/[\w.-]+)$/.exec(location.hash);if(h){page();say('');$('door').hidden=false;$('repo').value=h[1]}}
history.replaceState(null,'',location.pathname);
addEventListener('hashchange',()=>{if(location.hash.startsWith('#enter:'))location.reload()});
}
