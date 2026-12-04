// Members are attested forms. Shared spelling or a matching English gloss
// does not, on its own, establish a shared entry.
const families = {
  library: ['zh-圖書館', 'yue-圖書館', 'ko-도서관', 'ja-図書館', 'vi-thư viện'],
  university: ['zh-大學', 'yue-大學', 'ko-대학', 'ja-大学', 'vi-đại học'],
  time: ['zh-時間', 'yue-時間', 'ko-시간', 'ja-時間', 'vi-thời gian'],
  student: ['zh-學生', 'yue-學生', 'ko-학생', 'ja-学生'],
  telephone: ['zh-電話', 'yue-電話', 'ko-전화', 'ja-電話', 'vi-điện thoại'],
  culture: ['zh-文化', 'yue-文化', 'ko-문화', 'ja-文化', 'vi-văn hóa'],
  'coming-days': ['zh-來日', 'ko-내일', 'ja-来日'],
  'car-wash': ['zh-洗車', 'yue-洗車', 'ko-세차', 'ja-洗車'],
  laundry: ['ja-洗濯', 'ko-세탁'],
  book: ['zh-書', 'yue-書'],
  today: ['yue-今日', 'ja-今日'],
  water: ['zh-水', 'yue-水', 'ja-水'],
  go: ['zh-去', 'yue-去'],
  mountain: ['zh-山', 'ko-산', 'ja-山'],
  moon: ['zh-月', 'ja-月'],
  friends: ['zh-朋友', 'yue-朋友'],
  tokyo: ['zh-東京', 'ja-東京'],
  japan: ['zh-日本', 'ko-일본', 'ja-日本', 'vi-Nhật Bản'],
  'first-person': ['zh-我', 'yue-我']
};

const entriesByForm = new Map(Object.entries(families).flatMap(([entry,forms])=>forms.map(form=>[form,entry])));

export function entryId(word) {
  return entriesByForm.get(word.id) || word.sharedEntry || word.id;
}

export function indexEntries(words) {
  const forms = new Map(words.map(word=>[word.id,word]));
  const entries = new Map(Object.entries(families).map(([id,members])=>[id,members.map(member=>forms.get(member)).filter(Boolean)]));
  for(const word of words) {
    if(entriesByForm.has(word.id))continue;
    const id=entryId(word), existing=entries.get(id);
    if(existing)existing.push(word);
    else entries.set(id,[word]);
  }
  return entries;
}

export function entrySense(word) {
  if(entryId(word)==='first-person')return 'i';
  if(word.id==='ko-세차'||word.id==='ja-洗車')return 'car-washing';
  return word.sharedSense || word.sense;
}

export function meaningKey(word) {
  return entryId(word)+'::'+entrySense(word);
}

export function standaloneCharacter(members) {
  const first=members[0]?.han;
  return first && Array.from(first).length===1 && members.every(word=>word.han===first &&
    [word.form,word.alternate].some(form=>/^\p{Script=Han}$/u.test(form))) ? first : null;
}
