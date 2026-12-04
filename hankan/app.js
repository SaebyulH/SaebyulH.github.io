import {languages, frequencySources, sources, chars, words as seedWords, passages} from './catalog.js';
import {analyze, ranked, tokenize, characterId, characterReading, passageFromText, hanPattern, kanaLatin, hira} from './linguistics.js';
import { api, appLocation, clearSession, finishSignIn, markURL, pagesMode, setAppLocation, signIn, storageKey } from './runtime.js';
import { entryId, entrySense, indexEntries, meaningKey, standaloneCharacter } from './word-entries.js';
import { corpora, frequencyWords } from './frequency-data.js';
const root=document.querySelector('#app');
const announce=document.querySelector('#announce');
const noticesURL=new URL('./data-notices.txt',import.meta.url).href;
const allLanguages=Object.keys(languages);
const defaults={enabled:[...allLanguages],sort:'zh',tab:'characters',measure:'meaning',theme:'mineral',badge:'flags',badgePreferenceSet:false,heading:'default',definition:['en'],interface:'en',forms:{},knowledge:{chars:{},words:{},senses:{}},reader:{},datasets:[],positions:{},onboarded:false};
const copy=value=>structuredClone(value);
let state=copy(defaults), words=[...seedWords,...frequencyWords], wordMap=new Map(words.map(w=>[w.id,w])), wordEntries=indexEntries(words);
const charMap=new Map(chars.map(c=>[c.id,c]));
let account=null, google=false, profileVersion=0, saves=Promise.resolve(), syncError='', authError='';
let query='', readerFilter='all', limit=24, uploadFile, editorId, datasetMessage='', datasetError=false, previewId='', previewTimer, charModes={}, welcomeMore=false;
const readerCache=new Map(),customCache=new Map();
const ranksFor=(data,kind)=>ranked(data[kind]).map(row=>({...row,rank:(kind==='word'?data.wordRanks:data.characterRanks)?.[row.id]??row.rank}));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=esc;
const percent=(a,b)=>b?+(a*100/b).toFixed(1):0;
const number=n=>(n||0).toLocaleString();
const encoded=encodeURIComponent;
const formAnchor=id=>'form-'+encoded(id).replaceAll('%','_');
const study=()=> state.enabled;
const site=title=>document.title=title+' · HANKAN';
const icons={
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  reader:'<path d="M12 6c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v15"/>',
  datasets:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m10 2-.6 2.4-2 .9-2.1-1.2-2.8 2.8 1.2 2.1-.9 2L1 12l1.8 1 .9 2-1.2 2.1 2.8 2.8 2.1-1.2 2 .9L10 22h4l.6-2.4 2-.9 2.1 1.2 2.8-2.8-1.2-2.1.9-2L23 12l-1.8-1-.9-2 1.2-2.1-2.8-2.8-2.1 1.2-2-.9L14 2z"/>',
  sources:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6 6-6-6 6-6"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  book:'<path d="M5 3h14v18H6a2 2 0 0 1 0-4h13M5 3a2 2 0 0 0-2 2v14m5-11h8m-8 4h6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18"/>',
  chart:'<path d="M4 19V5m0 14h16m-11-4v-4m5 4V7m5 8V4"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12m-12 0L18 6"/>',
  external:'<path d="M13 5h6v6m0-6-8 8m6 0v6H5V7h6"/>'
};
const icon=(id,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
const paths={dashboard:'/dashboard',reader:'/reader',datasets:'/datasets',settings:'/settings',sources:'/sources'};
const navLabels={dashboard:'Dashboard',reader:'Reader',datasets:'Custom Datasets',settings:'Settings',sources:'Sources & Credits'};
const interfaceNames={en:'English',zh:'Mandarin',yue:'Cantonese',ko:'Korean',ja:'Japanese',vi:'Vietnamese',es:'Spanish',fr:'French',de:'German',ru:'Russian',ar:'Arabic'};
const navTranslations={
  zh:['總覽','閱讀器','自訂資料集','設定','來源與致謝'],yue:['總覽','閱讀器','自訂資料集','設定','來源同鳴謝'],ko:['대시보드','읽기','사용자 데이터셋','설정','출처 및 저작권'],ja:['ダッシュボード','リーダー','カスタムデータセット','設定','出典とクレジット'],vi:['Tổng quan','Trình đọc','Bộ dữ liệu tùy chỉnh','Cài đặt','Nguồn và ghi công'],
  es:['Panel','Lector','Conjuntos de datos','Configuración','Fuentes y créditos'],fr:['Tableau de bord','Lecteur','Jeux de données','Paramètres','Sources et crédits'],de:['Übersicht','Leser','Eigene Datensätze','Einstellungen','Quellen und Mitwirkende'],ru:['Панель','Читалка','Наборы данных','Настройки','Источники и авторы'],ar:['لوحة التحكم','القارئ','مجموعات بيانات مخصصة','الإعدادات','المصادر والإسناد']
};
function navText(id){return navTranslations[state.interface]?.[Object.keys(navLabels).indexOf(id)] || navLabels[id];}
const charHref=(id,lang)=>'/character/'+encoded(id)+'?lang='+lang;
const definitionFlags={en:'🇺🇸',es:'🇪🇸',fr:'🇫🇷',de:'🇩🇪',ru:'🇷🇺',ar:'🇸🇦'};
const badge=lang=>{
  const name=interfaceNames[lang], flag=languages[lang]?.flag||definitionFlags[lang];
  const useFlag=state.badge==='flags'||!languages[lang];
  return '<span class="badge '+lang+(useFlag?' flag':'')+'" aria-hidden="true" title="'+name+'">'+(useFlag?flag:languages[lang].badge)+'</span>';
};
const brand=(href='/')=>'<a class="brand" href="'+href+'"><img src="'+e(markURL)+'" width="38" height="38" alt=""><span>HANKAN<small>LANGUAGE STUDIO</small></span></a>';
const selectOptions=(choices,current)=>choices.map(([value,label])=>'<option value="'+e(value)+'"'+(value===current?' selected':'')+'>'+e(label)+'</option>').join('');
const option=(key,label,checked)=>'<label class="check-row"><input type="checkbox" data-option="'+e(key)+'" '+(checked?'checked':'')+'><span>'+e(label)+'</span></label>';
const sourceLink=(id,label)=>'<a class="ref" href="'+e(sources[id].url)+'" target="_blank" rel="noopener">'+e(label||sources[id].name)+' '+icon('external',13)+'</a>';
function wiki(form,label,lang) { const sections={zh:'Chinese',yue:'Chinese',ja:'Japanese',ko:'Korean',vi:'Vietnamese'};return '<a class="ref" href="https://en.wiktionary.org/wiki/'+encoded(form)+(lang?'#'+sections[lang]:'')+'" target="_blank" rel="noopener">'+e(label||'Wiktionary')+' '+icon('external',13)+'</a>';}
function definition(gloss, labelled=false){
  if(!gloss)return '<span class="muted">Definition unavailable</span>';
  return (labelled?badge('en')+' <span class="sr-only">English </span>':'')+'<span lang="en">'+e(gloss)+'</span>'+
    (!state.definition.includes('en')?' <span class="language-label" lang="en">English</span>':'');
}
function headingForm(c) {
  const styles={default:c.regional.default,taiwan:c.regional.taiwan,mainland:c.id==='為'?'為':null,shinjitai:c.japanese,simplified:c.simplified};
  return styles[state.heading]||c.id;
}
function wordHeading(w) {
  if (!hanPattern.test(w.form)) return w.form;
  return Array.from(w.form,g=>{const c=charMap.get(characterId(g,w));return c?headingForm(c):g;}).join('');
}
function wordForms(w) {
  const forms=languages[w.lang].forms, setting=state.forms[w.lang]||'Both';
  if (!w.alternate) return [w.form];
  if (setting==='Both') return [w.form,w.alternate];
  const alternateFirst=w.lang==='ja'||w.lang==='ko'||w.lang==='vi';
  return [w[(setting===forms[0])===alternateFirst?'alternate':'form']];
}
function charForms(c,lang) {
  const setting=state.forms[lang]||'Both';
  const form=lang==='ja'?c.japanese:lang==='zh'||lang==='yue'?c.simplified:null;
  if (!form||form===c.id) return [c.id];
  if (setting==='Both') return lang==='ja'?[form,c.id]:[c.id,form];
  return [setting===languages[lang].forms[0]?c.id:form];
}
function merge(saved) {
  return {...copy(defaults),...saved,badge:saved?.badgePreferenceSet?saved.badge:defaults.badge,knowledge:{...copy(defaults.knowledge),...saved?.knowledge}};
}
let queued=false;
function save() {
  if (!account) {
    try {localStorage.setItem(storageKey,JSON.stringify(state));syncError='';}
    catch {syncError='Browser storage is full. Changes will last only for this visit.';}
    return;
  }
  if (queued) return;
  queued=true;
  saves=saves.then(async()=>{
    queued=false;
    const response=await api('/api/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({state,version:profileVersion})});
    const result=await response.json();
    if (!response.ok) throw Error(result.error);
    profileVersion=result.version;
    syncError='';
    document.querySelector('#sync-error')?.replaceChildren();
  }).catch(error=>{syncError=error.message||'Sync failed. Try again.'; const target=document.querySelector('#sync-error');if(target)target.textContent=syncError;});
}
function show(message){announce.textContent=message;}
function route(path,replace=false) {
  const url=new URL(path,appLocation());
  setAppLocation(url,replace);
  previewId=''; previewLocked=false; query=''; limit=24; render(false);window.scrollTo(0,0);
  document.querySelector('#main')?.focus({preventScroll:true});
}
function current(){const [,page,id]=appLocation().pathname.split('/');return {page:page||'welcome',id:id?decodeURIComponent(id):''};}
function activeContext() {
  const {page,id}=current();
  if(page==='reader'&&id) {
    const lang=(passages.find(p=>p.id===id)||state.datasets.find(d=>d.id===id))?.lang;
    if(lang)return lang;
  }
  const l=new URLSearchParams(appLocation().search).get('lang');
  return l&&languages[l]?l:sortInfo().lang;
}
function sortInfo(key=state.sort) {
  if (key==='ja-on'||key==='ja-kun') return {lang:'ja',mode:key.slice(3),...frequencySources.ja,label:key==='ja-on'?'Japanese on’yomi':'Japanese kun’yomi'};
  const d=state.datasets.find(d=>'ds-'+d.id===key);
  if(d) return {lang:d.lang,mode:'all',dataset:d,name:d.title,label:d.title};
  const lang=languages[key]?key:state.enabled[0];
  return {lang,mode:'all',...frequencySources[lang],label:languages[lang].name+' frequency'};
}
function sortSelect() {
  const choices=study().map(lang=>[lang,languages[lang].name+' frequency']);
  if(study().includes('ja')) choices.push(['ja-kun','Japanese kun’yomi frequency'],['ja-on','Japanese on’yomi frequency']);
  choices.push(...state.datasets.map(d=>['ds-'+d.id,d.title+' · '+languages[d.lang].name]));
  return '<label class="sort-control"><span>Frequency</span><select data-setting="sort" aria-label="Sort by frequency">'+selectOptions(choices,state.sort)+'</select></label>';
}
function dataFor(info) {
  if(info.dataset) {
    if(!customCache.has(info.dataset.id)) customCache.set(info.dataset.id,analyze([datasetPassage(info.dataset)],info.lang,words));
    return customCache.get(info.dataset.id);
  }
  return corpora[info.lang][info.mode];
}
const datasetPassage=d=>passageFromText(d.id,d.title,d.lang,d.text);
function chKnow(id,lang,reading) {
  const entry=state.knowledge.chars[id]||{};
  const r=entry.readings?.[lang]||{};
  return {m:!!entry.meaning,p:reading?!!r[reading]:Object.values(r).some(Boolean)};
}
function wKnow(w,reading) {
  const entry=state.knowledge.words[w.id]?.readings||{};
  return {m:!!(state.knowledge.senses[meaningKey(w)] ?? state.knowledge.senses[w.sense]),p:reading?!!entry[reading]:Object.values(entry).some(Boolean)};
}
function intuitiveChar(id) {return !state.knowledge.chars[id]?.meaning && words.some(w=>w.han.includes(id)&&wKnow(w).m);}
function intuitiveWord(w) {const glyphs=Array.from(w.form);return !wKnow(w).m && !!w.han && glyphs.every(g=>hanPattern.test(g)) && glyphs.length===Array.from(w.han).length && Array.from(w.han).every(id=>state.knowledge.chars[id]?.meaning);}
const level=(known)=> (known.m?' is-meaning':'')+(known.p?' is-reading':'');
const levelText=known=>[known.m?'meaning learned':'meaning unmarked',known.p?'pronunciation learned':'pronunciation unmarked'].join(', ');
function buttonKnowledge(type,id,lang,key,label,on){
  return '<button class="knowledge'+(on?' on':'')+'" data-knowledge="'+type+'" data-id="'+e(id)+'" data-lang="'+lang+'" data-key="'+e(key)+'" aria-pressed="'+on+'">'+(on?icon('check',15):'<span class="knowledge-dot"></span>')+e(label)+'</button>';
}
function charControls(c,lang) {
  const known=chKnow(c.id,lang), readings=c.readings[lang], learned=readings.filter(r=>chKnow(c.id,lang,r.text).p).length;
  return '<div class="controls"><span class="control-language">'+badge(lang)+' '+languages[lang].name+(readings.length>1?' <span>· '+learned+' of '+readings.length+' readings learned</span>':'')+'</span>'+buttonKnowledge('cm',c.id,lang,'','Meaning–character linked',known.m)+readings.map(r=>buttonKnowledge('cp',c.id,lang,r.text,r.text+(r.type?' · '+r.type:'')+' · Pronounceable',chKnow(c.id,lang,r.text).p)).join('')+(intuitiveChar(c.id)?'<span class="intuitable">Intuitable</span>':'')+'</div>';
}
function wordControls(w,reading=w.reading) {
  const known=wKnow(w,reading);
  return '<div class="controls"><span class="control-language">'+badge(w.lang)+' '+languages[w.lang].name+'</span>'+buttonKnowledge('wm',w.id,w.lang,'','Meaning–word linked',known.m)+(reading?buttonKnowledge('wp',w.id,w.lang,reading,reading+' · Pronounceable',known.p):'')+(intuitiveWord(w)?'<span class="intuitable">Intuitable</span>':'')+'</div>';
}
function sidebar(active) {
  return '<aside class="sidebar">'+brand('/dashboard')+'<div class="sidebar-main"><div class="nav-label">WORKSPACE</div><nav aria-label="Primary">'+['dashboard','reader','datasets','settings'].map(id=>'<a href="'+paths[id]+'" '+(active===id?'class="selected" aria-current="page"':'')+'>'+icon(id,19)+'<span>'+navText(id)+'</span></a>').join('')+'</nav><div class="sidebar-languages"><div class="nav-label">STUDY LANGUAGES</div><div>'+study().map(l=>'<a href="/settings" title="'+languages[l].name+'">'+badge(l)+'</a>').join('')+'</div></div></div><div class="sidebar-bottom"><a href="/sources" class="'+(active==='sources'?'selected':'')+'">'+icon('sources',19)+navText('sources')+'</a><div class="account"><span class="avatar">'+e(account?account.name.slice(0,1).toUpperCase():'學')+'</span><span><strong>'+e(account?account.name:'Guest learner')+'</strong><small>'+(account?'Synced account':'Local progress')+'</small></span>'+(account?'<button data-action="logout" class="quiet" title="Sign out" aria-label="Sign out">'+icon('external',16)+'</button>':'')+'</div></div></aside>';
}
function shell(active,title,description,content,actions='') {
  return '<div class="shell">'+sidebar(active)+'<div class="workspace"><div class="topbar"><span>My workspace</span><span class="top-separator">/</span><strong>'+navText(active)+'</strong><div class="top-end"><span class="status-dot"></span>'+(account?'Account library':'Personal library')+'</div></div><main id="main" tabindex="-1"><div id="sync-error" class="sync-error" role="status">'+e(syncError)+'</div><header class="page-title"><div><h1>'+e(title)+'</h1>'+(description?'<p>'+e(description)+'</p>':'')+'</div>'+actions+'</header>'+content+'</main></div></div>';
}
function googleButton(){
  if(google&&!pagesMode)return '<a class="btn google" href="/auth/google"><span class="google-g" aria-hidden="true">G</span> Sign in with Google</a>';
  if(google)return '<button class="btn google" data-action="google-signin"><span class="google-g" aria-hidden="true">G</span> Sign in with Google</button>';
  return pagesMode?'':'<button class="btn google" data-action="google-info"><span class="google-g" aria-hidden="true">G</span> Sign in with Google</button>';
}
function welcome() {
  const notes=()=>allLanguages.map(l=>{
    const data=dataFor(sortInfo(l));
    const entry=ranksFor(data,'characters').find(x=>x.id==='館');
    return '<div>'+badge(l)+'<span>'+languages[l].name+'</span><strong>'+e(charMap.get('館').readings[l].map(r=>r.text).join(', '))+'<small>'+(entry?'#'+entry.rank+' · '+number(entry.count)+' · '+e(sortInfo(l).name):'No measured Han occurrences')+'</small></strong></div>';
  }).join('');
  site('A field guide to shared characters');
  return '<header class="public-nav"><div class="public-nav-inner">'+brand()+'<nav aria-label="Welcome"><a href="#example">How it works</a><a href="/sources">Sources & Credits</a></nav><a class="btn btn-outline" href="/dashboard">Open workspace '+icon('arrow',16)+'</a></div></header>'+
  '<main id="main" tabindex="-1" class="welcome"><section class="hero"><div class="hero-copy"><div class="hero-kicker"><span></span> THE SINO-XENIC LANGUAGE STUDIO</div><h1>One character.<br><em>Five languages.</em></h1><p class="hero-lede">Follow the characters that connect Mandarin, Cantonese, Korean, Japanese, and Vietnamese, from their first meanings to the sentences you’ll read today.</p><div class="hero-actions"><a class="btn btn-primary" href="/dashboard">Explore HANKAN '+icon('arrow',18)+'</a>'+googleButton()+'</div><p class="hero-foot" id="google-status" role="status">'+(authError?e(authError):appLocation().search.includes('auth=failed')?'Google sign-in couldn’t be completed. Please try again.':(google?'Start exploring as a guest, or sign in to keep your progress across devices.':'Start exploring as a guest. Your progress stays in this browser.'))+'</p></div>'+
  '<div class="hero-study" id="example"><div class="specimen"><div class="specimen-top"><span><span class="specimen-dot"></span> CHARACTER STUDY</span><span>U+9928</span></div><div class="specimen-grid"><span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span><div lang="zh-Hant" class="specimen-glyph">館</div></div><div class="specimen-caption"><div><strong>A hall or public building</strong><small>Traditional reference form</small></div><span class="specimen-variant" lang="zh-Hans">馆</span></div></div>'+
  '<div class="worked"><div class="worked-top"><span>'+icon('book',16)+' FROM CHARACTER TO SENTENCE</span><span class="worked-lang">Mandarin</span></div><div class="worked-word"><a href="'+wordDestination('zh-圖書館','zh')+'" lang="zh-Hant">圖書館</a><span>túshūguǎn <i>·</i> library</span></div><p lang="zh-Hant">今天我和朋友去<mark>圖書館</mark>。</p><small>Today I’m going to the library with a friend.</small><button class="text-btn" data-action="welcome-more" aria-expanded="'+welcomeMore+'">'+(welcomeMore?'Hide language notes':'Compare all five readings')+' '+icon('chevron',15)+'</button>'+(welcomeMore?'<div class="comparison">'+notes()+'<p class="worked-note">飠 (food) supplies the meaning component and 官 supplies the sound. Mandarin and Cantonese use 圖書館 for “library,” while Vietnamese uses thư viện (書院).</p>'+'<a href="'+charHref('館','zh')+'">See etymology and corpus counts '+icon('arrow',14)+'</a></div>':'')+'</div></div></section>'+
  '<section class="language-band" aria-label="Languages">'+allLanguages.map(l=>'<a href="/dashboard?lang='+l+'">'+badge(l)+'<span><strong>'+languages[l].name+'</strong><small lang="'+languages[l].locale+'">'+languages[l].native+'</small></span></a>').join('')+'</section>'+
  '<section class="welcome-features"><div><span class="overline">THE LEARNING WORKSPACE</span><h2>From recognition to reading.</h2></div><div class="feature-grid"><a href="/dashboard">'+icon('dashboard',26)+'<strong>Explore the inventory</strong><span>Compare readings and follow familiar characters into new words.</span></a><a href="/reader">'+icon('reader',26)+'<strong>Read in context</strong><span>Browse short passages and turn on pronunciation support when you need it.</span></a><a href="/datasets">'+icon('datasets',26)+'<strong>Bring your own text</strong><span>Measure your coverage against the material you want to read.</span></a></div></section></main><footer class="public-footer">'+brand()+'<a href="/sources">Sources & Credits</a></footer>';
}
function coverage(data,info,characters) {
  const pronunciation=state.measure==='pronunciation';
  const sum=entries=>Object.entries(entries).reduce((n,[id,count])=>{
    if(characters) {
      if (!pronunciation) return n+(chKnow(id,info.lang).m?count:0);
      return n+Object.entries(data.charReadings[id]||{}).reduce((s,[r,c])=>s+(r!=='?'&&chKnow(id,info.lang,r).p?c:0),0);
    }
    const w=wordMap.get(id);
    if (!w) return n;
    return n+(pronunciation?Object.entries(data.wordReadings[id]||{}).reduce((s,[r,c])=>s+(r!=='?'&&wKnow(w,r).p?c:0),0):wKnow(w).m?count:0);
  },0);
  const tracked=characters?sum(data.characters):sum(data.word), total=characters?data.han:data.wordTotal;
  const amount=percent(tracked,total), extra=['ja','ko','vi'].includes(info.lang)&&info.mode==='all';
  const smaller=characters?data.letters:data.hanWordTotal, smallerTracked=characters?tracked:sum(data.hanWord);
  const script=info.dataset?datasetPassage(info.dataset).script:info.script;
  return '<aside class="coverage panel"><div class="panel-title"><span class="square-icon">'+icon('chart',18)+'</span><div><h2>Reading coverage</h2><p>'+e(info.name)+'</p></div></div><div class="segmented measure"><button data-measure="meaning" aria-pressed="'+!pronunciation+'">Meaning</button><button data-measure="pronunciation" aria-pressed="'+pronunciation+'">Pronunciation</button></div><div class="donut" style="--coverage:'+amount+'%" role="img" aria-label="'+(total?amount+' percent covered':'No eligible occurrences')+'"><div><strong>'+(total?amount+'%':'—')+'</strong><span>'+ (pronunciation?'pronounceable':'recognized')+'</span></div></div><p class="coverage-caption">'+(total?'You can '+(pronunciation?'pronounce':'recognize')+' <strong>'+number(tracked)+' of '+number(total)+'</strong> '+(characters?'Han-character':'word')+' occurrences.':'No eligible occurrences')+'</p>'+
  (extra?'<div class="metric"><span>'+ (characters?'Contribution to whole text':'Words with identified Han forms or origins')+'<small>'+(characters?e(script):number(smallerTracked)+' of '+number(smaller)+' occurrences')+'</small></span><strong>'+(smaller?percent(smallerTracked,smaller)+'%':'—')+'</strong></div>':'')+
  (!characters?'<div class="metric"><span>'+(info.dataset?'Unmatched word tokens':'Tokens outside the indexed vocabulary')+'</span><strong>'+number(data.unmatched)+'</strong></div>':'')+
  '<div class="coverage-note">'+icon('sources',15)+'<span>'+(info.mode!=='all'?'Reading-type counts use dictionary-aligned forms. Ambiguous and unclassified readings remain in the overall sort.':'Based on confirmed learning marks and occurrences in this material.')+'</span></div>'+(info.source?sourceLink(info.source,'Corpus source'):'')+'</aside>';
}
function inventoryResults(){
  const info=sortInfo(), data=dataFor(info), characters=state.tab==='characters', ranking=ranksFor(data,characters?'characters':'word'), map=characters?charMap:wordMap;
  const needle=query.trim().toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  const matches=entry=>[entry.id,entry.form,entry.alternate,entry.simplified,entry.japanese,entry.gloss,...(characters?Object.values(entry.readings).flat().map(r=>r.text):[entry.reading])].filter(Boolean).some(s=>s.toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(needle));
  const seen=new Set(ranking.map(x=>x.id));
  let results=ranking.filter(x=>!needle||matches(map.get(x.id)));
  if(needle)results=results.concat([...map.values()].filter(x=>!seen.has(x.id)&&(characters||study().includes(x.lang))&&matches(x)).map(x=>({id:x.id})));
  if(!characters){
    const shownEntries=new Set();
    results=results.filter(row=>{
      const key=entryId(map.get(row.id));
      if(shownEntries.has(key))return false;
      shownEntries.add(key);
      return true;
    });
  }
  const language=info.lang;
  const html=results.slice(0,limit).map(({id,count,rank})=>{
    const item=map.get(id), lang=characters?language:item.lang;
    const shown=characters?charForms(item,lang):wordForms(item), known=characters?chKnow(id,lang):wKnow(item);
    const reading=characters?item.readings[lang].map(r=>r.text).slice(0,2).join(' · '):item.reading || 'Reading unavailable';
    const intuitive=characters?intuitiveChar(id):intuitiveWord(item);
    return '<article class="inventory-card '+(characters?'character-card':'word-card')+'"><a href="'+(characters?charHref(id,lang):wordDestination(id,language))+'" '+(characters?'':'data-preview="'+e(id)+'" aria-keyshortcuts="ArrowDown"')+' aria-label="'+e(shown[0]+', '+(item.gloss||'Definition unavailable')+', '+levelText(known)+(intuitive?', Intuitable':''))+'"><div class="card-meta"><span title="'+e(rank?number(count)+' occurrences · '+info.name:characters||item.lang===info.lang?'0 occurrences · '+info.name:'No frequency data for '+info.name)+'">'+(rank?'#'+rank:'—')+'</span>'+(shown[1]?'<span lang="'+languages[lang].locale+'">'+e(shown[1])+'</span>':'')+'</div><div class="card-glyph '+(characters?'':'word-outline')+level(known)+'" lang="'+languages[lang].locale+'">'+e(shown[0])+'</div><div class="card-reading">'+e(reading)+'</div><div class="card-gloss">'+definition(item.gloss)+'</div>'+(intuitive?'<span class="intuitable">Intuitable</span>':'')+'</a></article>';
  }).join('');
  return '<div class="inventory-meta"><span><strong>'+number(results.length)+'</strong> '+(characters?'characters':'words')+(needle?' match your search':' in this corpus')+'</span><span>'+badge(language)+' '+languages[language].name+'</span></div>'+
    (html?'<div class="inventory-grid '+(characters?'':'words-grid')+'">'+html+'</div>':'<div class="empty"><strong>No matching entries</strong><p>Try a different spelling, reading, or definition.</p></div>')+
    (results.length>limit?'<button class="btn btn-outline more" data-action="more">Show more '+icon('chevron',16)+'</button>':'');
}
function dashboard(){
  site('Dashboard');
  const info=sortInfo(),data=dataFor(info),characters=state.tab==='characters';
  return shell('dashboard','Language dashboard','Explore characters and words across your study languages.',
  '<section class="dashboard-banner"><div><span class="overline">THE HANKAN LIBRARY</span><h2>Meet the characters<br>behind the words.</h2><p>Look up a form, compare its readings, and see where it appears.</p></div><div class="banner-glyph" aria-hidden="true" lang="zh-Hant">館</div></section>'+
  '<div class="dashboard-grid"><section class="inventory"><div class="inventory-toolbar"><div class="tabs" aria-label="Inventory"><button data-tab="characters" aria-pressed="'+characters+'">Characters</button><button data-tab="words" aria-pressed="'+!characters+'">Words</button></div>'+sortSelect()+'</div><label class="search">'+icon('search',19)+'<input id="search" placeholder="Search by character, reading, or meaning" aria-label="Search the inventory" value="'+e(query)+'"></label><div id="inventory-results">'+inventoryResults()+'</div></section>'+coverage(data,info,characters)+'</div>');
}
function section(title,content,extra=''){return '<section class="panel detail-panel '+extra+'"><h2>'+title+'</h2>'+content+'</section>';}
function knownSpan(g,w,lang,context=false) {
  const id=characterId(g,w);
  if(!id) return e(g);
  const reading=characterReading(id,lang,w);
  const k=chKnow(id,lang,context?(reading||'?'):undefined);
  return '<span class="han-highlight'+level(k)+'" aria-label="'+e(g+', '+levelText(k))+'">'+e(g)+'</span>';
}
function wordLink(w,context=activeContext(),form=w.form,reading){
  const known=wKnow(w,reading);
  return '<a class="word-outline inline-word'+level(known)+'" data-preview="'+e(w.id)+'" aria-keyshortcuts="ArrowDown"'+(reading?' data-reading="'+e(reading)+'"':'')+' href="'+wordDestination(w.id,context)+'" lang="'+languages[w.lang].locale+'" aria-label="'+e(form+', '+levelText(known))+'">'+Array.from(form,g=>knownSpan(g,w,w.lang,!!reading)).join('')+'</a>';
}
function rankLabel(rank,info) {
  return rank?'<strong>#'+rank.rank+'</strong><small>'+number(rank.count)+' occurrences · '+e(info.name)+'</small>':'<strong class="unavailable">No measured occurrences</strong>';
}
function wordRows(items,lang) {
  if(!items.length)return '<p class="muted">No entries with measured frequency in this material.</p>';
  return '<div class="table-list">'+items.map(({w,count,rank})=>'<div>'+wordLink(w,lang,wordForms(w)[0])+'<span>'+definition(w.gloss)+'</span><span>'+(rank?'#'+rank+' · '+number(count):'No frequency data')+'</span></div>').join('')+'</div>';
}
function charDetail(id) {
  const c=charMap.get(id); if(!c)return missing('Character');
  site(c.id);
  const lang=activeContext(),info=sortInfo(),useInfo=info.lang===lang?info:sortInfo(lang),data=dataFor(useInfo);

  const ordered=ranksFor(data,'word').map(r=>({...r,w:wordMap.get(r.id)})).filter(x=>x.w?.han.includes(id));
  const uses=ranked(data.uses[id]||{}).map(r=>({...r,w:wordMap.get(r.id.replace(/^standalone:/,'')),standalone:r.id.startsWith('standalone:')}));
  const useTotal=uses.reduce((n,x)=>n+x.count,0);
  const shareColors=['#4b8f67','#8dbb85','#bacd85','#bdded1','#789991','#d9e8e0','#e9eee9'];
  const chartParts=uses.slice(0,6).map(x=>x.count);
  if(uses.length>6)chartParts.push(uses.slice(6).reduce((n,x)=>n+x.count,0));
  let start=0;
  const gradient=chartParts.map((n,i)=>{const end=start+n*100/useTotal;const stop=shareColors[i]+' '+start+'% '+end+'%';start=end;return stop;}).join(',');
  const shareRow=r=>'<div><span>'+(r.w?(r.standalone?'Standalone · ':'')+wordLink(r.w,lang):'Unresolved')+'</span><span>'+percent(r.count,useTotal)+'% · '+number(r.count)+'</span></div>';
  const overview='<section class="entry-hero panel"><div class="entry-glyph han-highlight'+level(chKnow(id,lang))+'" lang="'+(state.heading==='shinjitai'?'ja':state.heading==='simplified'?'zh-Hans':state.heading==='taiwan'?'zh-TW':'zh-Hant')+'">'+e(headingForm(c))+'</div><div><span class="overline">CHARACTER ENTRY</span><h2>'+definition(c.gloss)+'</h2><p class="variant-line">'+[c.id,c.simplified,c.japanese,...Object.values(c.regional)].filter((x,i,a)=>x&&x!==headingForm(c)&&a.indexOf(x)===i).map(x=>'<span lang="zh-Hant">'+e(x)+'</span>').join('')+(c.simplified==='里'?'<a href="'+charHref('里',lang)+'">里 also has its own entry</a>':'')+'</p>'+charControls(c,lang)+'</div></section>';
  const etymology=section('Radical, components &amp; etymology',c.etymology?'<div class="entry-facts"><div><small>Indexing radical</small><strong>'+e(c.etymology[0])+'</strong></div><div><small>Components</small><strong>'+e(c.etymology[1])+'</strong></div></div><p>'+e(c.etymology[2])+'</p>'+wiki(c.id):'<p class="muted">An editorial note is unavailable for this character.</p>'+wiki(c.id));
  const readings=section('Readings and frequency','<div class="character-readings">'+study().map(l=>{
    const li=useInfo.lang===l&&useInfo.mode==='all'?useInfo:sortInfo(l), d=dataFor(li), rank=ranksFor(d,'characters').find(x=>x.id===id);
    const breakdown=l==='ja'?'<div class="japanese-breakdown"><h4>Japanese reading breakdown</h4>'+(li.dataset?'':'<p class="muted">Estimated from dictionary-aligned word forms. The corpus does not separate homograph readings.</p>')+'<div class="table-list">'+[...c.readings.ja,{text:'?',type:''}].map(r=>({r,n:d.charReadings[id]?.[r.text]||0})).sort((a,b)=>b.n-a.n).map(({r,n})=>'<div><strong>'+(r.text==='?'?'Unresolved':e(r.text))+'</strong><span>'+e(r.type||'')+'</span><span>'+(rank?percent(n,rank.count)+'% · '+number(n):'—')+'</span></div>').join('')+'</div></div>':'';
    return '<section class="character-language" aria-labelledby="char-language-'+l+'"><h3 id="char-language-'+l+'">'+badge(l)+' '+languages[l].name+'</h3><div class="character-language-meta"><span lang="'+languages[l].locale+'">'+c.readings[l].map(r=>e(r.text)).join(' · ')+(id==='館'&&l==='ja'?'<small>たて and たち are restricted historical readings.</small>':'')+'</span><div>'+rankLabel(rank,li)+(l==='ko'||l==='vi'?'<small>'+number(d.characters[id])+' original-script · '+number(d.annotated[id])+' annotation-derived</small>':'')+(li.source?sourceLink(li.source,'Corpus source'):'')+'</div></div>'+breakdown+'</section>';
  }).join('')+'</div>'+sourceLink('unihan'));
  const differences=section('Differences in meaning or use',id==='聽'?'<p>'+badge('yue')+' In colloquial Cantonese, 聽日 (ting1 jat6, “tomorrow”) and 聽朝 (ting1 ziu1, “tomorrow morning”) use 聽 as a phonetic borrowing.</p><div class="related-links">'+wordLink(wordMap.get('yue-聽日'),'yue')+wordLink(wordMap.get('yue-聽朝'),'yue')+'</div><a class="text-btn" href="/reader/yue-library#s-2">Read the example '+icon('arrow',15)+'</a>':'<p class="muted">Language-specific usage notes are unavailable for this entry.</p>');
  const compound=section('Compounds and standalone use','<div class="section-tools"><div class="segmented"><button data-char-mode="'+e(id)+'" data-mode="frequency" aria-pressed="'+(charModes[id]!=='share')+'">Frequency rank</button><button data-char-mode="'+e(id)+'" data-mode="share" aria-pressed="'+(charModes[id]==='share')+'">Share of uses</button></div>'+sortSelect()+'</div><p class="muted">'+e(useInfo.name)+' · '+languages[lang].name+'</p>'+(charModes[id]==='share'?(useTotal?'<div class="share-layout"><div class="donut share" style="background:conic-gradient('+gradient+')" role="img" aria-label="Distribution by word"><div><strong>'+useTotal+'</strong><span>character uses</span></div></div><div class="share-list">'+uses.slice(0,6).map(shareRow).join('')+(uses.length>6?'<details><summary>Other · '+percent(chartParts.at(-1),useTotal)+'%</summary>'+uses.slice(6).map(shareRow).join('')+'</details>':'')+'</div></div>':'<p class="muted">No eligible occurrences</p>'):wordRows(ordered,lang)));
  const standalone=[...wordEntries.values()].filter(members=>standaloneCharacter(members)===id);
  return shell('dashboard','Character study','', '<a class="back-link" href="/dashboard">'+icon('back',16)+' Back to inventory</a><div class="detail-stack">'+overview+etymology+readings+differences+compound+standalone.map(members=>renderWordEntry(members,lang,true)).join('')+'</div>');
}
function readerData(lang){
  if(!readerCache.has(lang))readerCache.set(lang,analyze(passages,lang,words));
  return readerCache.get(lang);
}
function examplesFor(w) {
  const built=readerData(w.lang).examples[w.id]||[];
  const custom=state.datasets.filter(d=>d.examples!==false&&d.lang===w.lang).flatMap(d=>dataFor(sortInfo('ds-'+d.id)).examples[w.id]||[]);
  const published=(w.examples||[]).map(([line,translation])=>({line,translation,reference:true}));
  return [...built.slice(0,2),...published,...custom.slice(0,4)];
}
function wordExamples(w){
  const examples=examplesFor(w);
  return '<section class="word-examples"><h4>Example sentences</h4>'+(examples.length?'<div class="example-list">'+examples.map(({line,translation,title,passage,custom,reference})=>'<div><div class="example-line" dir="auto" lang="'+languages[w.lang].locale+'">'+renderTokens(line,w.lang,{},w.id)+'</div>'+(translation?'<p lang="en" dir="auto">'+badge('en')+' '+e(translation)+'</p>':'')+(reference?wiki(w.form,'Wiktionary example',w.lang):custom&&state.datasets.find(d=>d.id===passage)?.reader===false?'<small>'+e(title)+'</small>':'<a class="ref" href="/reader/'+encoded(passage)+'">'+e(title)+' '+icon('arrow',13)+'</a>')+'</div>').join('')+'</div>':'<p class="muted">No examples available for this form.</p>')+'</section>';
}
function wordComponents(w,lang) {
  const links=[...new Set(w.han)].filter(g=>charMap.has(g)).map(g=>'<a class="btn btn-outline" href="'+charHref(g,lang)+'">'+e(g)+' <span>'+definition(charMap.get(g).gloss)+'</span></a>');
  return links.length?'<div class="related-links">'+links.join('')+'</div>':'';
}
function wordTranslations(w,lang) {
  if(!w.gloss)return '';
  const synonyms=words.filter(other=>other.lang!==w.lang&&entryId(other)!==entryId(w)&&other.sense===w.sense);
  if(!synonyms.length)return '';
  return '<div class="word-translations"><h4>Translations</h4><div class="related-links">'+synonyms.map(other=>'<span>'+badge(other.lang)+' <span class="sr-only">'+languages[other.lang].name+'</span>'+wordLink(other,lang)+'</span>').join('')+'</div></div>';
}
function wordLanguage(w,lang) {
  const sort=sortInfo(), info=sort.lang===w.lang&&sort.mode==='all'?sort:sortInfo(w.lang);
  const data=dataFor(info), rank=ranksFor(data,'word').find(row=>row.id===w.id);
  const forms=wordForms(w), known=wKnow(w);
  const readingCounts=data.wordReadings[w.id]||{};
  const breakdown=w.lang==='ja'&&info.dataset&&rank&&Object.keys(readingCounts).length?'<div class="word-reading-breakdown">'+Object.entries(readingCounts).map(([reading,n])=>'<small>'+e(reading==='?'?'Unresolved':reading)+' · '+percent(n,rank.count)+'% of occurrences</small>').join('')+'</div>':'';
  return '<section class="word-language" id="'+formAnchor(w.id)+'" aria-labelledby="language-'+formAnchor(w.id)+'"><div class="word-language-header"><h3 id="language-'+formAnchor(w.id)+'">'+badge(w.lang)+' '+languages[w.lang].name+'</h3><div class="word-frequency">'+rankLabel(rank,info)+'</div></div>'+
    '<div class="word-form-line"><strong lang="'+languages[w.lang].locale+'">'+e(forms[0])+'</strong>'+forms.slice(1).map(form=>'<span class="variant" lang="'+languages[w.lang].locale+'">'+e(form)+'</span>').join('')+'<span class="muted">'+e(w.pos)+'</span></div>'+
    '<div class="word-pronunciation"><span>Pronunciation</span> <strong lang="'+languages[w.lang].locale+'">'+e(w.reading||'Unavailable')+'</strong>'+breakdown+'</div>'+
    '<div class="controls">'+(w.reading?buttonKnowledge('wp',w.id,w.lang,w.reading,'Pronounceable',known.p):'')+(intuitiveWord(w)?'<span class="intuitable">Intuitable</span>':'')+'</div>'+
    wordExamples(w)+wordComponents(w,lang)+wordTranslations(w,lang)+
    (w.id==='ja-来日'?'<p class="muted">來 / 来 (“come”) + 日, an abbreviation for 日本 (“Japan”).</p>':'')+wiki(w.form,'Dictionary source',w.lang)+'</section>';
}
function renderWordEntry(members,lang,embedded=false) {
  const selected=appLocation().hash.slice(1);
  const visible=members.filter(w=>study().includes(w.lang)||formAnchor(w.id)===selected);
  const shown=visible.length?visible:members;
  const senses=Map.groupBy(shown,entrySense);
  const meanings='<div class="entry-senses">'+Array.from(senses.values(),group=>{
    const w=group[0];
    return '<div><p>'+definition(w.sharedSense||w.gloss,true)+'</p><div class="sense-languages">'+group.map(x=>'<a href="#'+formAnchor(x.id)+'" title="'+languages[x.lang].name+'">'+badge(x.lang)+'<span class="sr-only">'+languages[x.lang].name+'</span></a>').join('')+'</div>'+
      (w.gloss?buttonKnowledge('wm',w.id,w.lang,'','Meaning–word linked',wKnow(w).m):'')+'</div>';
  }).join('')+'</div>';
  const head=members[0];
  const glyph=wordHeading(head);
  const title=embedded?'Word entry · '+e(glyph)+(members.length===1?' · '+languages[head.lang].name:''):'Meanings';
  const overview='<section class="entry-hero panel"'+(embedded?' id="word-'+e(entryId(head))+'"':'')+'><div class="entry-glyph" lang="'+(hanPattern.test(glyph)&&members.length>1?'zh-Hant':languages[head.lang].locale)+'">'+e(glyph)+'</div><div><h2>'+title+'</h2>'+meanings+'</div></section>';
  return overview+'<div class="panel detail-panel word-languages">'+shown.map(w=>wordLanguage(w,lang)).join('')+'</div>';
}
function wordDetail(id) {
  const members=wordEntries.get(id)||wordEntries.get(entryId(wordMap.get(id)||{id}));
  if(!members?.length)return missing('Word');
  const head=members[0],lang=activeContext();
  site(wordHeading(head));
  const related=[...new Set(members.flatMap(w=>Array.from(w.han)))];
  const d=dataFor(sortInfo());
  const groups=related.length>=2?section('Related words','<div class="section-tools">'+sortSelect()+'</div>'+related.map(g=>'<h3>Other words with <a href="'+charHref(g,lang)+'">'+e(g)+'</a></h3>'+wordRows(ranksFor(d,'word').map(r=>({...r,w:wordMap.get(r.id)})).filter(r=>r.w&&entryId(r.w)!==entryId(head)&&r.w.han.includes(g)).slice(0,25),lang)).join('')):'';
  return shell('dashboard','Word study','', '<a class="back-link" href="/dashboard">'+icon('back',16)+' Back to inventory</a><div class="detail-stack">'+renderWordEntry(members,lang)+groups+'</div>');
}
function passageList(){
  const visible=[...passages,...state.datasets.filter(d=>d.reader!==false).map(datasetPassage)].filter(p=>p.category==='Custom dataset'||study().includes(p.lang));
  const filtered=readerFilter==='all'?visible:visible.filter(p=>p.lang===readerFilter);
  return shell('reader','Reader library','Read in context and turn on the annotations you need.',
    '<div class="filter-pills"><button data-filter="all" aria-pressed="'+(readerFilter==='all')+'">All languages</button>'+study().map(l=>'<button data-filter="'+l+'" aria-pressed="'+(readerFilter===l)+'">'+badge(l)+' '+languages[l].name+'</button>').join('')+'</div>'+
    (filtered.length?'<div class="story-grid">'+filtered.map(p=>'<a class="story panel '+p.lang+'" href="/reader/'+encoded(p.id)+'"><div class="story-cover"><span lang="'+languages[p.lang].locale+'">'+e({zh:'閱',yue:'讀',ko:'書',ja:'文',vi:'學'}[p.lang])+'</span><small>'+e(p.category)+'</small></div><div class="story-body"><span class="source-tag">'+badge(p.lang)+' '+languages[p.lang].name+'</span><h2>'+e(p.title)+'</h2><p lang="'+languages[p.lang].locale+'">'+e(p.native)+'</p><span class="text-btn">'+(state.positions[p.id]>0?'Continue reading':'Read passage')+' '+icon('arrow',16)+'</span></div></a>').join('')+'</div>':'<div class="empty">No passages for this language.</div>'));
}
const modes={
  ko:[['mixed','Mixed script only'],['mixed-ruby','Mixed script with Hangul above Hanja'],['plain-ruby','Hangul with Hanja above Hangul'],['plain','Hangul only']],
  vi:[['mixed','Mixed script only'],['mixed-ruby','Mixed script with Latin above Chữ Hán'],['plain-ruby','Latin with Chữ Hán above Latin'],['plain','Latin only']]
};
const readerOptions=lang=>({script:lang==='ko'?'mixed-ruby':'plain-ruby',pinyinMarks:true,jyutNumbers:true,...state.reader[lang]});
const optionGroups={
  ja:[['furigana','Show furigana'],['romaji','Show rōmaji']],
  ko:[['phonetic','Show phonetic Hangul']],
  zh:[['pinyin','Show Pinyin'],['bopomofo','Show Bopomofo']],
  yue:[['jyutping','Show Jyutping']]
};
const toneMarks={'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4};
function pinyinSyllables(text){
  const syllable=/(?:[bpmfdtnlgkhjqxrzcswy]?h?)[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng(?=$|[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔù])|[nr](?=$|[^aeiouüāáǎàēéěèīíǐìōóǒòūúǔù]))?/giu;
  const pieces=text.match(syllable);
  if(!pieces||pieces.join('')!==text)return [];
  return pieces.map(piece=>{
    const tone=Array.from(piece.normalize('NFD'),mark=>toneMarks[mark]).find(Boolean)||5;
    return {tone,base:piece.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC')};
  });
}
function pinyinTones(text,ipa=false){
  return pinyinSyllables(text).map(({tone,base})=>base+(ipa?['','˥','˧˥','˨˩˦','˥˩',''][tone]:tone)).join(' ');
}
function toBopomofo(text){
  const initials={b:'ㄅ',p:'ㄆ',m:'ㄇ',f:'ㄈ',d:'ㄉ',t:'ㄊ',n:'ㄋ',l:'ㄌ',g:'ㄍ',k:'ㄎ',h:'ㄏ',j:'ㄐ',q:'ㄑ',x:'ㄒ',zh:'ㄓ',ch:'ㄔ',sh:'ㄕ',r:'ㄖ',z:'ㄗ',c:'ㄘ',s:'ㄙ'};
  const finals={a:'ㄚ',o:'ㄛ',e:'ㄜ',ai:'ㄞ',ei:'ㄟ',ao:'ㄠ',ou:'ㄡ',an:'ㄢ',en:'ㄣ',ang:'ㄤ',eng:'ㄥ',er:'ㄦ',i:'ㄧ',u:'ㄨ',ü:'ㄩ',ia:'ㄧㄚ',io:'ㄧㄛ',ie:'ㄧㄝ',iao:'ㄧㄠ',iu:'ㄧㄡ',ian:'ㄧㄢ',in:'ㄧㄣ',iang:'ㄧㄤ',ing:'ㄧㄥ',iong:'ㄩㄥ',ua:'ㄨㄚ',uo:'ㄨㄛ',uai:'ㄨㄞ',ui:'ㄨㄟ',uan:'ㄨㄢ',un:'ㄨㄣ',uang:'ㄨㄤ',ueng:'ㄨㄥ',ong:'ㄨㄥ',üe:'ㄩㄝ',üan:'ㄩㄢ',ün:'ㄩㄣ'};
  const replacements={yi:'i',ya:'ia',yo:'io',ye:'ie',yao:'iao',you:'iu',yan:'ian',yin:'in',yang:'iang',ying:'ing',yong:'iong',wu:'u',wa:'ua',wo:'uo',wai:'uai',wei:'ui',wan:'uan',wen:'un',wang:'uang',weng:'ueng',yu:'ü',yue:'üe',yuan:'üan',yun:'ün'};
  return pinyinSyllables(text).map(({tone,base})=>{
    let syllable=base.toLowerCase();
    syllable=replacements[syllable]||syllable;
    const initial=syllable.match(/^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/u)?.[0]||'';
    let final=syllable.slice(initial.length);
    if (['j','q','x'].includes(initial))final=final.replace(/^u/,'ü');
    if (final==='i'&&['zh','ch','sh','r','z','c','s'].includes(initial))final='';
    const body=(initials[initial]||'')+(finals[final]||'');
    if(final&&!finals[final])return '';
    return tone===5?'˙'+body:body+['','','ˊ','ˇ','ˋ'][tone];
  }).filter(Boolean).join(' ');
}
function renderTokens(line,lang,opts={},target='') {
  return tokenize(line,lang,words).map(t=>{
    const w=wordMap.get(t.word);
    if(!w)return Array.from(t.raw,g=>knownSpan(g,null,lang,true)).join('');
    let text=t.raw;
    const above=[],below=[];
    const han=hanPattern.test(t.raw);
    if(modes[lang]&&opts.script){
      const documented=w.alternate&&hanPattern.test(w.alternate);
      if(documented && (opts.convert||han)) {
        if(opts.script.startsWith('plain'))text=han?w.form:t.raw;
        else if(opts.script.startsWith('mixed'))text=han?t.raw:w.alternate;
        if(opts.script==='mixed-ruby')above.push(w.form);
        if(opts.script==='plain-ruby')above.push(w.alternate);
      }
      if(opts.phonetic&&t.phonetic)below.push(t.phonetic);
    }
    if(lang==='ja') {
      if(opts.furigana&&(han||opts.katakana&&/\p{Script=Katakana}/u.test(text))) above.push(hira(t.reading));
      if(opts.romaji)below.push(kanaLatin(t.reading));
    }
    if(lang==='zh'){
      if(opts.pinyin&&opts.pinyinMarks)above.push(t.reading);
      if(opts.pinyin&&opts.pinyinNumbers)above.push(pinyinTones(t.reading));
      if(opts.pinyin&&opts.pinyinIpa)above.push(pinyinTones(t.reading,true));
      if(opts.bopomofo)below.push(toBopomofo(t.reading));
    }
    if(lang==='yue'&&opts.jyutping) {
      if(opts.jyutNumbers)above.push(t.reading);
      if(opts.jyutIpa)above.push(t.reading.replace(/[1-6]/g,tone=>['','˥','˧˥','˧','˨˩','˩˧','˨'][tone]));
    }
    const base=wordLink(w,lang,text,t.readingKey);
    const lineWrap=values=>values.filter(Boolean).map(value=>'<small>'+e(value)+'</small>').join('');
    return '<span class="token-wrap'+(target===w.id?' target-token':'')+'">'+(above.some(Boolean)?'<span class="token-above">'+lineWrap(above)+'</span>':'')+base+(below.some(Boolean)?'<span class="token-below">'+lineWrap(below)+'</span>':'')+'</span>';
  }).join('');
}
function reader(id) {
  site('Reader');
  if(!id)return passageList();
  const p=passages.find(x=>x.id===id)||state.datasets.filter(d=>d.reader!==false).map(datasetPassage).find(d=>d.id===id);
  if(!p)return missing('Passage');
  const opts=readerOptions(p.lang);
  const at=Number(appLocation().hash.replace('#s-',''))||state.positions[p.id]||0;
  const aboveLines=p.lang==='zh'&&opts.pinyin?[opts.pinyinMarks,opts.pinyinNumbers,opts.pinyinIpa].filter(Boolean).length:p.lang==='yue'&&opts.jyutping?[opts.jyutNumbers,opts.jyutIpa].filter(Boolean).length:opts.furigana&&p.lang==='ja'||modes[p.lang]&&opts.script.endsWith('-ruby')?1:0;
  const belowLines=Number(!!(p.lang==='ja'&&opts.romaji||p.lang==='zh'&&opts.bopomofo||p.lang==='ko'&&opts.phonetic));
  const readerStyle=' style="--above:'+aboveLines+';--below:'+belowLines+'"';
  const settings=(optionGroups[p.lang]||[]).map(([key,label])=>option(key,label,opts[key])).join('');
  const variants=p.lang==='ja'&&opts.furigana?[['katakana','Include katakana']]:p.lang==='zh'&&opts.pinyin?[['pinyinMarks','Standard diacritics'],['pinyinNumbers','Tone numbers'],['pinyinIpa','IPA tone contours']]:p.lang==='yue'&&opts.jyutping?[['jyutNumbers','Standard Jyutping tones'],['jyutIpa','IPA tone contours']]:[];
  return shell('reader',p.title,p.native,'<a class="back-link" href="/reader">'+icon('back',16)+' Back to reader library</a><div class="reader-layout"><section class="panel passage"><div class="panel-title"><span class="square-icon">'+icon('reader',19)+'</span><div><h2>'+languages[p.lang].name+'</h2><p>'+e(p.script)+' · '+e(p.category)+'</p></div></div><div lang="'+languages[p.lang].locale+'" dir="ltr">'+p.sentences.map(([line,translation],i)=>line.trim()?'<div id="s-'+i+'" class="sentence '+(i===at?'current-sentence':'')+'"><button class="position" data-position="'+i+'" title="Save reading position" aria-label="Save position at sentence '+(i+1)+'">'+(i+1)+'</button><div><div class="reader-line"'+readerStyle+'>'+renderTokens(line,p.lang,{...opts,convert:p.category!=='Custom dataset'})+'</div>'+(translation?'<details class="translation"><summary>Translation</summary><p lang="en" dir="auto">'+e(translation)+'</p></details>':'')+'</div></div>':'<div class="paragraph-gap"></div>').join('')+'</div><p class="muted">'+(p.category==='Custom dataset'?'From your dataset · original text preserved':sourceLink('starter','HANKAN starter passage'))+'</p>'+(p.original?'<details class="original-text"><summary>View original text</summary><pre dir="auto">'+e(p.original)+'</pre></details>':'')+'</section>'+
  '<aside class="panel reader-settings" data-passage-language="'+p.lang+'"><div class="panel-title"><span class="square-icon">'+icon('settings',18)+'</span><div><h2>Display options</h2><p>'+languages[p.lang].name+'</p></div></div>'+
  (modes[p.lang]?'<label class="field">Written form<select data-option="script">'+selectOptions(modes[p.lang],opts.script)+'</select></label>':'')+settings+(variants.length?'<div class="nested-options">'+variants.map(([key,label])=>option(key,label,opts[key])).join('')+'</div>':'')+
  '<div class="coverage-note">'+icon('sources',16)+'<span>Annotations appear where a reading or alternate form is documented.</span></div></aside></div>');
}
function datasets() {
  site('Custom Datasets');
  const editing=state.datasets.find(d=>d.id===editorId);
  const content='<div class="dataset-layout"><section class="panel detail-panel"><h2>'+ (editing?'Edit dataset':'Add a text dataset')+'</h2><p class="muted">Upload a UTF-8 text file. HANKAN will count its characters and identify words it can link to the dictionary.</p>'+
    '<form id="dataset-form"><label class="field">Dataset name<input required maxlength="100" name="title" value="'+e(editing?.title||'')+'" placeholder="e.g. My reading notes"></label><label class="field">Language<select name="lang" aria-label="Language">'+selectOptions(allLanguages.map(l=>[l,languages[l].name]),editing?.lang||sortInfo().lang)+'</select></label><label id="drop-zone" class="drop-zone"><input id="dataset-file" type="file" accept=".txt,text/plain">'+icon('upload',24)+'<strong id="file-label">'+e(uploadFile?.name||(editing?'Choose replacement text':'Drop a .txt file or browse'))+'</strong><span>UTF-8 text · up to 350,000 characters</span></label>'+
    '<label class="check-row"><input name="examples" type="checkbox" '+(editing?.examples!==false?'checked':'')+'> Show matching sentences in word examples</label><label class="check-row"><input name="reader" type="checkbox" '+(editing?.reader!==false?'checked':'')+'> Show this dataset in the Reader</label><div class="form-actions"><button class="btn btn-primary" type="submit">'+(editing?'Save changes':'Process dataset')+' '+icon('arrow',16)+'</button>'+(editing?'<button class="btn btn-outline" type="button" data-action="cancel-edit">Cancel</button>':'')+'</div><p class="dataset-message '+(datasetError?'error':'')+'" role="status">'+e(datasetMessage)+'</p></form></section>'+
    '<section class="panel detail-panel"><h2>Your datasets</h2>'+(state.datasets.length?'<div class="dataset-list">'+state.datasets.map(d=>{
      const counts=dataFor(sortInfo('ds-'+d.id));
      return '<article><div><span class="source-tag">'+badge(d.lang)+' '+languages[d.lang].name+'</span><h3>'+e(d.title)+'</h3><p>'+number(counts.han)+' Han characters · '+number(counts.wordTotal-counts.unmatched)+' recognized words · '+number(counts.unmatched)+' unmatched tokens</p><p class="muted">'+(d.reader!==false?'Visible in Reader':'Hidden in Reader')+' · '+(d.examples!==false?'Examples enabled':'Examples hidden')+'</p><div class="dataset-actions">'+(d.reader!==false?'<a class="text-btn" href="/reader/'+encoded(d.id)+'">Read '+icon('arrow',14)+'</a>':'')+'<button class="text-btn" data-edit="'+e(d.id)+'">Edit</button><button class="text-btn danger" data-delete="'+e(d.id)+'">Delete</button></div></div></article>';
    }).join('')+'</div>':'<div class="empty"><strong>No text datasets yet</strong><p>Your processed texts and their counts will appear here.</p></div>')+'</section></div>';
  return shell('datasets','Custom datasets','Build a private reading library from your own texts.',content);
}
const themes=[['mineral','Mineral Light'],['paper','Paper Light'],['slate','Slate Dark'],['contrast','High Contrast Dark']];
function settings(){
  site('Settings');
  const field=(label,id,choices,value)=>'<label class="field">'+label+'<select data-setting="'+id+'" aria-label="'+e(label)+'">'+selectOptions(choices,value)+'</select></label>';
  return shell('settings','Settings','Choose how HANKAN looks and which languages you study.','<div class="settings-grid">'+
    section('Study languages','<p class="muted">Choose at least one. A language you already speak can help you recognize shared meanings.</p><div class="settings-languages">'+allLanguages.map(l=>'<label class="check-row"><input type="checkbox" data-study="'+l+'" '+(study().includes(l)?'checked':'')+'>'+badge(l)+' '+languages[l].name+'</label>').join('')+'</div>')+
    section('Appearance',field('Theme','theme',themes,state.theme)+field('Language badges','badge',[['characters','Characters'],['flags','Flags']],state.badge)+'<p class="muted">HANKAN is US-based. Its flag choices follow US conventions for recognition of countries and territories.</p>')+
    section('Written forms',field('Reference heading style','heading',[['default','Kangxi-style reference'],['taiwan','Taiwan Traditional'],['mainland','Mainland China Traditional'],['shinjitai','Japanese shinjitai'],['simplified','Mainland China Simplified']],state.heading)+allLanguages.map(l=>field(languages[l].name,'form-'+l,languages[l].forms.map(x=>[x,x]),state.forms[l]||'Both')).join(''))+
    section('Interface and definitions',field('Interface language','interface',Object.entries(interfaceNames),state.interface)+'<fieldset class="definitions"><legend>Definition languages</legend>'+Object.entries(interfaceNames).map(([id,name])=>'<label class="check-row"><input type="checkbox" data-definition="'+id+'" '+(state.definition.includes(id)?'checked':'')+'>'+name+'</label>').join('')+'</fieldset><p class="muted">Navigation is available in each interface language. Study content uses an English fallback where a translation is unavailable.</p>')+
    section('Knowledge notation','<div class="notation"><span class="han-highlight is-meaning" lang="zh-Hant">館</span><p>Green behind a character marks meaning on the lower half and pronunciation on the upper half.</p><span class="word-outline is-reading" lang="zh-Hant">圖書館</span><p>Green on a word outline marks meaning on the lower half and pronunciation on the upper half.</p></div><p class="muted">Intuitable is inferred from related entries. It does not count toward coverage.</p>')+
    section('Account',account?'<p>Signed in as <strong>'+e(account.name)+'</strong>.</p><button class="btn btn-outline" data-action="logout">Sign out</button>':'<p class="muted">Guest data stays in this browser. Signing in opens your account library.</p>'+googleButton()+'<p class="muted" id="google-status" role="status"></p>')+'</div>');
}
function credits(){
  site('Sources & Credits');
  return shell('sources','Sources & Credits','The dictionaries, passages, and typography behind HANKAN.','<div class="credits-grid">'+Object.entries(sources).map(([id,s])=>section(e(s.name),'<span class="license">'+e(s.license)+'</span><p>'+e(s.detail)+'</p>'+sourceLink(id,'Visit source'))).join('')+'</div><p><a class="ref" href="'+e(noticesURL)+'">Data license notices</a></p>');
}
function missing(label){site(label+' unavailable');return shell('dashboard',label+' unavailable','', '<div class="empty"><a href="/dashboard">Return to the dashboard</a></div>');}
function onboarding(){
  if(!account||state.onboarded)return '';
  return '<dialog id="onboarding" class="onboarding"><form method="dialog"><img src="'+e(markURL)+'" width="46" height="46" alt=""><h2>Choose your study languages</h2><p>Start with any of the five, including languages you already speak.</p>'+allLanguages.map(l=>'<label class="check-row"><input type="checkbox" name="onboard-lang" value="'+l+'" checked>'+badge(l)+' '+languages[l].name+'</label>').join('')+'<button class="btn btn-primary" type="submit">Continue '+icon('arrow',16)+'</button></form></dialog>';
}
function render(preserve=true) {
  const prev=preserve&&document.activeElement?.dataset;
  const active=prev ? [...Object.entries(prev)] : [];
  const r=current();
  document.documentElement.dataset.theme=state.theme;
  document.documentElement.dir=state.interface==='ar'?'rtl':'ltr';
  document.documentElement.lang=state.interface==='zh'?'zh-Hant':state.interface;
  const views={welcome,dashboard,reader,datasets,settings,sources:credits,character:charDetail,word:wordDetail};
  root.innerHTML=(views[r.page]||(()=>missing('Page')))(r.id)+onboarding()+'<div id="preview" hidden></div>';
  const dialog=document.querySelector('#onboarding');
  if(dialog) dialog.showModal();
  if (active.length) {
    const next=[...root.querySelectorAll('button, select, input')].find(el=>active.every(([key,val])=>el.dataset[key]===val));
    next?.focus({preventScroll:true});
  }
  if(previewId) renderPreview();
}
function renderPreview() {
  const node=document.querySelector('#preview');
  if(!node)return;
  const w=wordMap.get(previewId);
  if(!w){node.hidden=true;return;}
  const lang=activeContext(), example=examplesFor(w)[0];
  node.hidden=false;
  node.className='preview panel';
  node.innerHTML='<div class="preview-header"><div><span class="source-tag">'+badge(w.lang)+' '+languages[w.lang].name+'</span><h2 lang="'+languages[w.lang].locale+'">'+e(w.form)+'</h2></div><button class="quiet" data-action="close-preview" aria-label="Close preview">'+icon('close',20)+'</button></div><p>'+e(w.reading)+' · '+definition(w.gloss)+'</p>'+
    wordControls(w,previewReading||w.reading)+(example?'<p class="preview-example" lang="'+languages[w.lang].locale+'">'+e(example.line)+(example.translation?'<small lang="en">'+e(example.translation)+'</small>':'')+'</p>':'')+
    '<div class="preview-characters">'+[...new Set(w.han)].map(id=>'<details><summary>'+e(id)+' · '+definition(charMap.get(id)?.gloss)+'</summary>'+charControls(charMap.get(id),w.lang)+'<a class="text-btn" href="'+charHref(id,lang)+'">Open character '+icon('arrow',14)+'</a></details>').join('')+'</div><a class="btn btn-outline" href="'+wordDestination(w.id,lang)+'">Open word entry '+icon('arrow',15)+'</a>';
}
function wordDestination(id,lang) {
  const w=wordMap.get(id);
  const entry=w?entryId(w):id;
  const members=wordEntries.get(entry)||[];
  const standalone=standaloneCharacter(members);
  const path=standalone?charHref(standalone,lang):'/word/'+encoded(entry)+'?lang='+lang;
  const anchor=w&&(members.length>1||standalone)?'#'+formAnchor(id):standalone?'#word-'+encoded(entry):'';
  return path+anchor;
}
function jump(){const h=appLocation().hash.slice(1);if(h) setTimeout(()=>document.getElementById(decodeURIComponent(h))?.scrollIntoView({block:'start'}),20);
  else if(current().page==='reader'&&state.positions[current().id]>0)setTimeout(()=>document.getElementById('s-'+state.positions[current().id])?.scrollIntoView({block:'center'}),30);
}
let previewReading='', previewAnchor, previewLocked=false, lastTouch=0;
function openPreview(anchor,lock=false) {
  clearTimeout(previewTimer);
  if (previewLocked&&!lock)return;
  previewLocked=lock;
  if(previewId===anchor.dataset.preview&&previewReading===(anchor.dataset.reading||'')) return;
  previewAnchor=anchor;previewId=anchor.dataset.preview;previewReading=anchor.dataset.reading||'';renderPreview();
}
function closePreview(restore=false) {
  clearTimeout(previewTimer);
  previewId='';previewLocked=false;renderPreview();
  if(restore&&previewAnchor?.isConnected) {
    const previous=previewAnchor;previewAnchor=null;
    previous.dataset.skipFocus='true';previous.focus({preventScroll:true});delete previous.dataset.skipFocus;
  }
}
function deferClose() {if(!previewLocked)previewTimer=setTimeout(()=>{if(!document.querySelector('#preview:hover')&&!document.activeElement?.closest('#preview'))closePreview();},500);}
document.addEventListener('pointerover', event=>{
  const a=event.target.closest('[data-preview]');
  if(event.pointerType!=='touch'&&a&&!a.contains(event.relatedTarget))openPreview(a);
  if(event.target.closest('#preview'))clearTimeout(previewTimer);
});
document.addEventListener('pointerout',event=>{
  const a=event.target.closest('[data-preview], #preview');
  if(a&&!a.contains(event.relatedTarget))deferClose();
});
document.addEventListener('pointerdown',event=>{if(event.pointerType==='touch')lastTouch=Date.now();if(previewLocked&&!event.target.closest('#preview,[data-preview]'))closePreview();});
document.addEventListener('focusin',event=>{
  const a=event.target.closest('[data-preview]');
  if(a&&!a.dataset.skipFocus&&Date.now()-lastTouch>700)openPreview(a);
  else if(!event.target.closest('#preview')&&!a)deferClose();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&previewId)closePreview(true);
  if(event.key==='ArrowDown'&&event.target.closest('[data-preview]')) {
    event.preventDefault();openPreview(event.target.closest('[data-preview]'),true);document.querySelector('#preview button')?.focus();
  }
});
function updateKnowledge(button){
  const {knowledge:type,id,lang,key}=button.dataset;
  const k=state.knowledge;
  if(type==='cm') {const entry=k.chars[id]??={};entry.meaning=!entry.meaning;}
  if(type==='cp') {const entry=k.chars[id]??={};const readings=(entry.readings??={})[lang]??={};readings[key]=!readings[key];}
  if(type==='wm') {const word=wordMap.get(id);k.senses[meaningKey(word)]=!wKnow(word).m;}
  if(type==='wp') {const entry=k.words[id]??={};const readings=entry.readings??={};readings[key]=!readings[key];}
  const activeAnchorIndex=Array.from(document.querySelectorAll('[data-preview]')).indexOf(previewAnchor);
  const opened=Array.from(document.querySelectorAll('#preview details'),x=>x.open);
  save(); render();
  if(activeAnchorIndex>=0)previewAnchor=document.querySelectorAll('[data-preview]')[activeAnchorIndex];
  document.querySelectorAll('#preview details').forEach((el,i)=>el.open=opened[i]||false);
  const replacement=Array.from(document.querySelectorAll(button.closest('#preview')?'#preview [data-knowledge]':'main [data-knowledge]')).find(el=>el.dataset.knowledge===type&&el.dataset.id===id&&el.dataset.key===key);
  replacement?.focus({preventScroll:true});show('Knowledge updated.');
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(button?.dataset.knowledge){updateKnowledge(button);return;}
  if(button?.dataset.tab){state.tab=button.dataset.tab;limit=24;save();render();return;}
  if(button?.dataset.measure){state.measure=button.dataset.measure;save();render();return;}
  if(button?.dataset.filter){readerFilter=button.dataset.filter;render();return;}
  if(button?.dataset.charMode){charModes[button.dataset.charMode]=button.dataset.mode;render();return;}
  if(button?.dataset.edit){editorId=button.dataset.edit;uploadFile=null;datasetMessage='';render();document.querySelector('[name=title]')?.focus();return;}
  if(button?.dataset.delete){
    const d=state.datasets.find(x=>x.id===button.dataset.delete);
    if(!d||!confirm('Delete “'+d.title+'” and its derived counts and examples?'))return;
    state.datasets=state.datasets.filter(x=>x!==d);customCache.delete(d.id);delete state.positions[d.id];if(state.sort==='ds-'+d.id)state.sort=study()[0];
    if(editorId===d.id){editorId=null;uploadFile=null;}datasetError=false;datasetMessage='Dataset deleted.';save();render();return;
  }
  if(button?.dataset.position!==undefined){
    const position=Number(button.dataset.position);
    state.positions[current().id]=position;setAppLocation(new URL('#s-'+position,appLocation()),true);
    save();render();show('Reading position saved.');return;
  }
  switch(button?.dataset.action){
    case 'more':limit+=24;render();return;
    case 'google-signin':
      try {await signIn();}
      catch {document.querySelector('#google-status').textContent='Google sign-in could not start. Please try again.';}
      return;
    case 'google-info':document.querySelector('#google-status').textContent='Google sign-in is available once the host has configured Google OAuth. Guest mode is available now.';return;
    case 'welcome-more':welcomeMore=!welcomeMore;render();return;
    case 'cancel-edit':editorId=null;uploadFile=null;datasetMessage='';render();return;
    case 'close-preview':closePreview(true);return;
    case 'logout':
      await saves;
      try {const res=await api('/api/logout',{method:'POST'});if(!res.ok)throw Error('Sign-out failed. Please try again.');clearSession();if(pagesMode){setAppLocation(new URL('/',appLocation()),true);location.reload();}else location.href='/';}
      catch(error){syncError=error.message;render();}return;
  }
  const link=event.target.closest('a[href]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target)return;
  const destination=link.getAttribute('href');
  if(destination.startsWith('#')&&(!pagesMode||!destination.startsWith('#/'))){
    if(pagesMode){
      const anchor=document.getElementById(decodeURIComponent(destination.slice(1)));
      if(anchor){event.preventDefault();anchor.scrollIntoView();}
    }
    return;
  }
  const url=new URL(pagesMode&&destination.startsWith('#/')?destination.slice(1):destination,appLocation());
  if(url.origin!==location.origin||url.pathname.startsWith('/auth/'))return;
  if(link.dataset.preview&&Date.now()-lastTouch<1000&&!previewLocked){event.preventDefault();openPreview(link,true);return;}
  event.preventDefault();
  const nextLang=url.searchParams.get('lang');
  if(url.pathname==='/dashboard'&&nextLang&&study().includes(nextLang)){state.sort=nextLang;save();}
  if(url.pathname.startsWith('/word/')&&!url.hash)route(wordDestination(decodeURIComponent(url.pathname.split('/')[2]),nextLang||activeContext()));else route(url);
  jump();
});
document.addEventListener('input',event=>{
  if(event.target.id==='search') {query=event.target.value;limit=24;document.querySelector('#inventory-results').innerHTML=inventoryResults();}
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.id==='dataset-file'){setFile(el.files[0]);return;}
  if(el.dataset.setting){
    const key=el.dataset.setting;
    if(key.startsWith('form-'))state.forms[key.slice(5)]=el.value;
    else state[key]=el.value;
    if(key==='sort'&&['character','word'].includes(current().page)) {
      const url=appLocation();url.searchParams.set('lang',sortInfo().lang);setAppLocation(url,true);
    }
    if(key==='sort')limit=24;
    if(key==='badge')state.badgePreferenceSet=true;
    save();render();return;
  }
  const studyId=el.dataset.study, definitionId=el.dataset.definition;
  if(studyId || definitionId) {
    const key=studyId?'enabled':'definition',id=studyId||definitionId;
    if(!el.checked&&state[key].length===1){el.checked=true;show('Keep at least one language selected.');return;}
    state[key]=el.checked?[...state[key],id]:state[key].filter(x=>x!==id);
    if(studyId&&!state.sort.startsWith('ds-')&&!study().includes(sortInfo().lang)) state.sort=study()[0];
    save();render();return;
  }
  const key=el.dataset.option;
  if(key){
    const lang=el.closest('[data-passage-language]').dataset.passageLanguage;
    (state.reader[lang]??={})[key]=el.type==='checkbox'?el.checked:el.value;save();render();return;
  }
});
function setFile(file){if(!file)return;uploadFile=file;document.querySelector('#file-label').textContent=file.name;}
document.addEventListener('dragover',event=>{const zone=event.target.closest('#drop-zone');if(zone){event.preventDefault();zone.classList.add('drag');}});
document.addEventListener('dragleave',event=>{const zone=event.target.closest('#drop-zone');if(zone&&!zone.contains(event.relatedTarget))zone.classList.remove('drag');});
document.addEventListener('drop',event=>{const zone=event.target.closest('#drop-zone');if(zone){event.preventDefault();zone.classList.remove('drag');setFile(event.dataTransfer.files[0]);}});
document.addEventListener('submit',async event=>{
  const form=event.target;
  if(form.closest('#onboarding')){
    event.preventDefault();
    const selected=new FormData(form).getAll('onboard-lang');
    state.enabled=selected.length?selected:[...allLanguages];state.sort=state.enabled[0];state.onboarded=true;save();render();return;
  }
  if(form.id!=='dataset-form')return;
  event.preventDefault();
  const submit=form.querySelector('[type=submit]'), status=form.querySelector('.dataset-message');
  const editing=state.datasets.find(x=>x.id===editorId),fields=new FormData(form);
  const title=String(fields.get('title')).trim(),lang=fields.get('lang');
  submit.disabled=true;status.textContent='Processing text…';status.classList.remove('error');
  try {
    if(!title)throw Error('Enter a dataset name.');
    if(!editing&&state.datasets.length>=25)throw Error('You can save up to 25 datasets.');
    let content=editing?.text||'';
    if(uploadFile){
      if(!/\.txt$/i.test(uploadFile.name))throw Error('Choose a .txt file.');
      if(uploadFile.size>1_400_000)throw Error('This file is too large.');
      try{content=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await uploadFile.arrayBuffer());}
      catch{throw Error('The file is not valid UTF-8. Save it as UTF-8 and retry.');}
    }
    if(!content.trim())throw Error('Choose a text file containing readable text.');
    if(content.includes('\0'))throw Error('This file contains binary data.');
    if(content.length>350000)throw Error('The text exceeds 350,000 characters.');
    const ds={id:editing?.id||crypto.randomUUID(),title,lang,text:content,reader:fields.has('reader'),examples:fields.has('examples')};
    await new Promise(resolve=>setTimeout(resolve,30));
    const parsed=analyze([datasetPassage(ds)],lang,words);
    if(editing&&(editing.text!==ds.text||editing.lang!==ds.lang))delete state.positions[ds.id];
    state.datasets=editing?state.datasets.map(d=>d.id===ds.id?ds:d):[...state.datasets,ds];
    customCache.set(ds.id,parsed);datasetMessage=(editing?'Saved':'Processed')+' “'+title+'”.';datasetError=false;uploadFile=null;editorId=null;
    save();render();
  } catch(error) {datasetMessage=error.message;datasetError=true;status.textContent=datasetMessage;status.classList.add('error');submit.disabled=false;}
});
function normalizeWordRoute() {
  const {page,id}=current();
  if(page!=='word'||appLocation().hash)return;
  const destination=wordDestination(id,activeContext());
  if(destination.split(/[?#]/)[0]!==appLocation().pathname) {
    setAppLocation(new URL(destination,appLocation()),true);
  }
}
window.addEventListener('popstate',()=>{query='';closePreview();normalizeWordRoute();render(false);jump();});
async function init(){
  try {const saved=localStorage.getItem(storageKey);if(saved)state=merge(JSON.parse(saved));}catch{}
  try { await finishSignIn(); }
  catch(error) {authError=error.message;}
  const [session,dictionary]=await Promise.allSettled([api('/api/session').then(r=>r.json()),api('/api/dictionary').then(r=>r.json())]);
  if(session.status==='fulfilled'){
    const s=session.value;google=s.google;account=s.account;
    if(account){profileVersion=s.version;state=merge(s.state);}
  }
  if(dictionary.status==='fulfilled'&&Array.isArray(dictionary.value)){
    const existing=new Set(words.map(w=>w.id));
    words=[...words,...dictionary.value.filter(w=>!existing.has(w.id))];
    wordMap=new Map(words.map(w=>[w.id,w]));
    wordEntries=indexEntries(words);
  }
  const {page}=current();
  const l=new URLSearchParams(appLocation().search).get('lang');
  if(page==='dashboard'&&l&&study().includes(l)){state.sort=l;save();}
  if(account&&page==='welcome')route('/dashboard',true);
  else {
    normalizeWordRoute();
    render(false);
  }
  jump();
}
init();
