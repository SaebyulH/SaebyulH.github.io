import { languages, chars } from './catalog.js';

export const hanPattern = /\p{Script=Han}/u;
const letter = /[\p{L}\p{N}]/u;
const letterStart = /^[\p{L}\p{N}]/u;
const charForms = new Map();
for (const c of chars) {
  for (const form of new Set([c.id,c.simplified,c.japanese,...Object.values(c.regional)].filter(Boolean))) {
    const ids = charForms.get(form) || [];
    charForms.set(form,[...ids,c.id]);
  }
}
export function characterId(glyph, word) {
  const candidates = charForms.get(glyph) || [];
  const contextual = candidates.filter(id=>word?.han.includes(id));
  if (contextual.length===1) return contextual[0];
  return candidates.length===1 ? candidates[0] : null;
}

const caches = new WeakMap();
const segmenters = Object.fromEntries(Object.entries(languages).map(([id,l])=>[id,new Intl.Segmenter(l.locale,{granularity:'word'})]));
const fold = text => text.toLowerCase();
function lexicon(words,lang) {
  if (!caches.has(words)) caches.set(words,{});
  const cache = caches.get(words);
  if (cache[lang]) return cache[lang];
  const index = new Map();
  for (const word of words.filter(w=>w.lang===lang)) {
    for (const form of new Set([word.form,word.alternate,...word.extra].filter(Boolean))) {
      const entries = index.get(fold(form[0])) || [];
      entries.push({form:fold(form),word});
      index.set(fold(form[0]),entries);
    }
  }
  for (const entries of index.values()) entries.sort((a,b)=>b.form.length-a.form.length);
  return cache[lang]=index;
}

const jpInflections = {
  '来た':['きた','くる'],'來た':['きた','くる'],'来ます':['きます','くる'],'来ない':['こない','くる'],
  '来日した':['らいにちした','らいにち'],'来日する':['らいにちする','らいにち'],'来日します':['らいにちします','らいにち'],
  '読みます':['よみます','よむ'],'読んだ':['よんだ','よむ'],'読んで':['よんで','よむ'],
  '行った':['いった','いく'],'行きます':['いきます','いく']
};
const contextualCharacters={
  'yue-聽日':{聽:'ting1'},'yue-聽朝':{聽:'ting1'},'yue-時間':{間:'gaan3'},'ko-내일':{來:'내'}
};
export function characterReading(id,lang,word){
  if(lang==='ja')return word?.mapping[id];
  if(!word)return undefined;
  const readings=chars.find(c=>c.id===id)?.readings[lang];
  return contextualCharacters[word.id]?.[id] || (readings?.length===1?readings[0].text:undefined);
}
const particles = /^(?:으로는|에서는|에게서|으로|에서|에게|까지|부터|에는|에도|한테|은|는|이|가|을|를|에|와|과|도|의|만|로)(?![가-힣])/u;
export function tokenize(text,lang,words) {
  const index = lexicon(words,lang);
  const lower = fold(text);
  const segments = Array.from(segmenters[lang].segment(text));
  const starts = new Set(segments.map(s=>s.index));
  const result = [];
  let cursor=0;
  let segmentIndex=0;
  while (cursor<text.length) {
    while (segmentIndex<segments.length-1 && segments[segmentIndex+1].index<=cursor) segmentIndex++;
    const segment=segments[segmentIndex];
    const entries=index.get(lower[cursor]) || [];
    const match=entries.find(({form})=>{
      if (!lower.startsWith(form,cursor)) return false;
      if (lang==='ko' && /[가-힣]/u.test(lower[cursor+form.length] || '')) return particles.test(lower.slice(cursor+form.length,cursor+form.length+5));
      if (lang==='vi') return !letter.test(lower[cursor-1] || '') && !letter.test(lower[cursor+form.length] || '');
      if (lang==='ja' && /^[ぁ-ゖ]+$/u.test(form) && !starts.has(cursor)) return false;
      return true;
    });
    const end = match ? cursor+match.form.length : segment.index+segment.segment.length;
    const raw = text.slice(cursor,end);
    const inflection = lang==='ja' ? jpInflections[raw] : undefined;
    const word = match?.word;
    result.push({start:cursor,end,raw,word:word?.id,isWord:!!word || letterStart.test(raw),reading:inflection?.[0] || word?.reading,readingKey:inflection?.[1] || word?.reading,
      phonetic:lang==='ko' && word?.id==='ko-도서관' && /^(?:에|에서)/.test(text.slice(end)) ? text.slice(end).startsWith('에서')?'도서과네서':'도서과네' : undefined});
    cursor=end;
  }
  return result;
}

export function passageFromText(id, title, lang, text) {
  const script = {zh:'Original Chinese script',yue:'Original Cantonese script',ja:'Original Japanese script',ko:'Original Hangul / Hanja',vi:'Original Latin / Chữ Hán'}[lang];
  const sentences=[],spans=[];
  for(const match of text.matchAll(/[^\r\n。！？!?]+[。！？!?]*|[。！？!?]+|(?:\r\n|\n|\r)+/gu)){
    const raw=match[0];
    if(/^\r|^\n/u.test(raw)){
      const breaks=raw.match(/\r\n|\n|\r/gu);
      for(let i=1;i<breaks.length;i++){sentences.push(['']);spans.push(null);}
    }else{
      sentences.push([raw]);spans.push({start:match.index,end:match.index+raw.length});
    }
  }
  return {id,title,native:title,lang,script,category:'Custom dataset',sentences,spans,original:text};
}

function add(bucket,key,n=1) { bucket[key]=(bucket[key]||0)+n; }

export function analyze(passages,lang,words,mode='all') {
  const wordIndex=new Map(words.map(w=>[w.id,w]));
  const data={characters:{},annotated:{},hanWord:{},word:{},wordReadings:{},charReadings:{},uses:{},letters:0,han:0,wordTotal:0,hanWordTotal:0,unmatched:0,examples:{}};
  for (const passage of passages.filter(p=>p.lang===lang)) {
    for (const [line,translation] of passage.sentences) {
      const tokens=tokenize(line,lang,words);
      const exampleWords=new Set();
      for (const token of tokens) {
        const word=wordIndex.get(token.word);
        const types=Object.entries(word?.mapping||{}).map(([id,reading])=>chars.find(c=>c.id===id)?.readings.ja.find(r=>r.text===reading)?.type);
        const accepted=mode==='all'||(word&&types.includes(mode));
        if (token.isWord && accepted) {
          data.wordTotal++;
          if (word) {
            add(data.word,word.id);
            add(data.wordReadings[word.id] ??= {},token.readingKey || '?');
            if (word.han || word.alternate && hanPattern.test(word.alternate)) {
              add(data.hanWord,word.id); data.hanWordTotal++;
            }
          } else data.unmatched++;
        }
        if (word && !exampleWords.has(word.id)) {
          (data.examples[word.id] ??= []).push({line,translation,passage:passage.id,title:passage.title,custom:passage.category==='Custom dataset'});
          exampleWords.add(word.id);
        }
        for (const glyph of token.raw) {
          if (mode==='all' && /\p{L}/u.test(glyph)) data.letters++;
          if (!hanPattern.test(glyph)) continue;
          const id=characterId(glyph,word);
          const reading=characterReading(id,lang,word);
          const type=chars.find(c=>c.id===id)?.readings.ja.find(r=>r.text===reading)?.type;
          if (mode!=='all' && type!==mode) continue;
          data.han++;
          if (!id) continue;
          add(data.characters,id);
          add(data.charReadings[id] ??= {},reading || '?');
          const standalone=word && Array.from(word.form).length===1 && word.han===id;
          add(data.uses[id] ??= {},standalone?'standalone:'+word.id:word?.id || '?');
        }
        if ((lang==='ko'||lang==='vi') && word && !hanPattern.test(token.raw)) {
          for (const id of word.han) add(data.annotated,id);
        }
      }
    }
  }
  return data;
}

export function ranked(counts) {
  let last=Infinity, rank=0;
  return Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([id,count],index)=>{
    if (last!==count) rank=index+1;
    last=count;
    return {id,count,rank};
  });
}

export function kanaLatin(input) {
  const syllables = {
    あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',
    さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',
    だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',
    ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'o',ん:'n',
    きゃ:'kya',きゅ:'kyu',きょ:'kyo',しゃ:'sha',しゅ:'shu',しょ:'sho',ちゃ:'cha',ちゅ:'chu',ちょ:'cho',じゃ:'ja',じゅ:'ju',じょ:'jo',りゃ:'rya',りゅ:'ryu',りょ:'ryo',にゃ:'nya',にゅ:'nyu',にょ:'nyo'
  };
  const text=hira(input);
  let output='', geminate=false;
  for (let i=0;i<text.length;i++) {
    const ch=text[i];
    if (ch==='っ') {geminate=true;continue;}
    if (ch==='ー') {output+=output.match(/[aeiou]$/)?.[0]||'';continue;}
    const pair=syllables[text.slice(i,i+2)];
    if (pair && i+1<text.length) i++;
    const sound=pair || syllables[ch] || ch;
    output+=(geminate?sound.startsWith('ch')?'t':sound[0]:'')+sound;
    geminate=false;
  }
  return output;
}
export const hira = input => input.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
