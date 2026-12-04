export const languages = {
  zh: {name:'Mandarin', native:'普通話', code:'ZH', locale:'zh-CN', flag:'🇨🇳', badge:'官', forms:['Traditional','Simplified','Both']},
  yue: {name:'Cantonese', native:'廣東話', code:'YUE', locale:'yue-HK', flag:'🇭🇰', badge:'廣', forms:['Traditional','Simplified','Both']},
  ko: {name:'Korean', native:'한국어', code:'KO', locale:'ko-KR', flag:'🇰🇷', badge:'韓', forms:['Mixed Hangul–Hanja','Hangul only','Both']},
  ja: {name:'Japanese', native:'日本語', code:'JA', locale:'ja-JP', flag:'🇯🇵', badge:'日', forms:['Kyūjitai','Shinjitai','Both']},
  vi: {name:'Vietnamese', native:'Tiếng Việt', code:'VI', locale:'vi-VN', flag:'🇻🇳', badge:'越', forms:['Mixed Latin–Chữ Hán','Latin only','Both']}
};
export const frequencySources = {
  zh:{name:'TUBELEX Mandarin subtitles',source:'tubelex',script:'Chinese as published by TUBELEX'},
  yue:{name:'Cifu Hong Kong adult speech',source:'cifu',script:'Traditional Chinese transcriptions'},
  ko:{name:'OpenSubtitles 2018 Korean',source:'opensubtitles',script:'Korean subtitle spelling'},
  ja:{name:'TUBELEX Japanese subtitles',source:'tubelex',script:'Modern Japanese mixed script'},
  vi:{name:'UD Vietnamese VTB',source:'vtb',script:'Vietnamese Latin script'}
};
export const sources = {
  cedict:{name:'CC-CEDICT Mandarin dictionary',detail:'CC-CEDICT contributors and MDBG. Traditional and simplified forms, Pinyin, and English glosses for frequent Mandarin words. HANKAN selects the first available short glosses and formats Pinyin with tone marks.',license:'CC BY-SA 4.0',url:'https://www.mdbg.net/chinese/dictionary?page=cc-cedict'}, 
  tubelex:{name:'TUBELEX Mandarin and Japanese',detail:'NAIST TUBELEX contributors. Published word-form counts from YouTube subtitle tracks. Character counts are derived by weighting written forms by their token counts. Japanese reading assignments are limited to documented forms in the HANKAN lexicon; the corpus counts pool homographs.',license:'BSD 3-Clause',url:'https://github.com/naist-nlp/tubelex'},
  cifu:{name:'Cifu Hong Kong Cantonese',detail:'Regine Lai and Grégoire Winterstein (2020). Published adult speech occurrence counts from the Cifu Hong Kong Cantonese frequency lexicon, version 1. Cifu also supplies some Cantonese Jyutping and glosses.',license:'GPL v3',url:'https://github.com/gwinterstein/Cifu'},
  opensubtitles:{name:'OpenSubtitles 2018 Korean',detail:'OpenSubtitles contributors, processed by Hermit Dave for FrequencyWords. Counts are for published subtitle tokens, with Korean inflection and spelling retained.',license:'CC BY-SA 4.0',url:'https://github.com/hermitdave/FrequencyWords/tree/master/content/2018/ko'},
  vtb:{name:'UD Vietnamese VTB',detail:'Universal Dependencies Vietnamese VTB contributors. Counts from annotated word tokens in its train, development, and test files, including multi-syllable words. The corpus consists of news text.',license:'CC BY-SA 4.0',url:'https://universaldependencies.org/treebanks/vi_vtb/'},
  wiktextract:{name:'Kaikki Wiktextract dictionary extracts',detail:'Tatu Ylönen and Wiktionary contributors. English Wiktionary extracts supply glosses and attested pronunciations for frequent corpus forms. HANKAN filters and shortens the imported entries.',license:'CC BY-SA 4.0',url:'https://kaikki.org/dictionary/'},
  starter:{name:'HANKAN starter passages',detail:'Original example sentences and short narrative passages created for HANKAN, 3 December 2026. The starter corpus is contemporary learner prose. Passages supply examples for the built-in Reader.', license:'CC BY 4.0',url:'https://creativecommons.org/licenses/by/4.0/'},
  unihan:{name:'Unicode Unihan Database',detail:'Unicode Consortium contributors. Character readings and variant reference, Unicode 17.0.',license:'Unicode License v3',url:'https://www.unicode.org/reports/tr38/'},
  wiktionary:{name:'Wiktionary',detail:'Wikimedia contributors. Entry-level links accompany the starter glossary and character notes. Imported glosses retain their project attribution.',license:'CC BY-SA 4.0',url:'https://en.wiktionary.org/'},
  jisho:{name:'JMdict via Jisho',detail:'Electronic Dictionary Research and Development Group. Japanese entry reference.',license:'CC BY-SA 4.0',url:'https://www.edrdg.org/jmdict/j_jmdict.html'},
  icu:{name:'ICU / Unicode text segmentation',detail:'ICU and Unicode contributors. Intl.Segmenter supplies word boundaries for unmatched text, with lexicon matching for known forms.',license:'Unicode License v3',url:'https://unicode-org.github.io/icu/userguide/boundaryanalysis/'},
  fonts:{name:'Noto CJK and system fonts',detail:'Google and Adobe contributors. Region-tagged text uses installed CJK fonts when available.',license:'SIL Open Font License 1.1 (Noto)',url:'https://github.com/notofonts/noto-cjk'}
};
const rawCharacters = `館|hall, public building|馆||guǎn|gun2|관|カン:on,たて:kun,やかた:kun,たち:kun|quán
圖|picture, plan|图|図|tú|tou4|도|ズ:on,ト:on|đồ
書|book, writing|书||shū|syu1|서|ショ:on,かく:kun|thư
人|person|||rén|jan4|인|ジン:on,ニン:on,ひと:kun|nhân
日|sun, day|||rì|jat6|일|ニチ:on,ジツ:on,ひ:kun,か:kun|nhật
月|moon, month|||yuè|jyut6|월|ゲツ:on,ガツ:on,つき:kun|nguyệt
來|come|来|来|lái|loi4|래,내|ライ:on,くる:kun|lai
水|water|||shuǐ|seoi2|수|スイ:on,みず:kun|thủy
山|mountain|||shān|saan1|산|サン:on,やま:kun|sơn
大|big, great|||dà|daai6|대|ダイ:on,タイ:on,おお:kun|đại
學|study, learning|学|学|xué|hok6|학|ガク:on,まなぶ:kun|học
中|middle, inside|||zhōng|zung1|중|チュウ:on,なか:kun|trung
國|country|国|国|guó|gwok3|국|コク:on,くに:kun|quốc
時|time, hour|时||shí|si4|시|ジ:on,とき:kun|thời
間|interval, space|间||jiān|gaan1,gaan3|간|カン:on,ケン:on,あいだ:kun|gian
友|friend|||yǒu|jau5|우|ユウ:on,とも:kun|hữu
今|now|||jīn|gam1|금|コン:on,いま:kun|kim
天|sky, heaven|||tiān|tin1|천|テン:on,あめ:kun|thiên
明|bright, clear|||míng|ming4|명|メイ:on,ミョウ:on,あかるい:kun|minh
看|look, see|||kàn|hon3|간|カン:on|khán
洗|wash|||xǐ|sai2|세|セン:on,あらう:kun|tẩy
車|vehicle|车||chē|ce1|차|シャ:on,くるま:kun|xa
濯|rinse|||zhuó|zok6|탁|タク:on|trạc
先|before, ahead|||xiān|sin1|선|セン:on,さき:kun|tiên
生|life, birth|||shēng|saang1|생|セイ:on,ショウ:on,いきる:kun|sinh
食|eat, food|||shí|sik6|식|ショク:on,たべる:kun|thực
語|language, words|语||yǔ|jyu5|어|ゴ:on,かたる:kun|ngữ
電|electricity|电||diàn|din6|전|デン:on|điện
話|speech, talk|话||huà|waa6|화|ワ:on,はなし:kun|thoại
文|writing, text|||wén|man4|문|ブン:on,モン:on|văn
化|change, transform|||huà|faa3|화|カ:on,ケ:on,ばける:kun|hóa
城|city, castle|||chéng|sing4|성|ジョウ:on,しろ:kun|thành
市|city, market|||shì|si5|시|シ:on,いち:kun|thị
前|front, before|||qián|cin4|전|ゼン:on,まえ:kun|tiền
後|after, behind|后||hòu|hau6|후|ゴ:on,あと:kun|hậu
小|small|||xiǎo|siu2|소|ショウ:on,ちいさい:kun|tiểu
去|go, leave|||qù|heoi3|거|キョ:on,さる:kun|khứ
雨|rain|||yǔ|jyu5|우|ウ:on,あめ:kun|vũ
聽|listen|听|聴|tīng|teng1,ting1|청|チョウ:on,きく:kun|thính
朝|morning, dynasty|||zhāo|ziu1|조|チョウ:on,あさ:kun|triều
訪|visit|访||fǎng|fong2|방|ホウ:on,たずねる:kun|phỏng
方|direction, way|||fāng|fong1|방|ホウ:on,かた:kun|phương
東|east|东||dōng|dung1|동|トウ:on,ひがし:kun|đông
京|capital|||jīng|ging1|경|キョウ:on,ケイ:on|kinh
開|open|开||kāi|hoi1|개|カイ:on,ひらく:kun|khai
見|see|见||jiàn|gin3|견|ケン:on,みる:kun|kiến
百|hundred|||bǎi|baak3|백|ヒャク:on|bách
家|home, family|||jiā|gaa1|가|カ:on,ケ:on,いえ:kun|gia
海|sea|||hǎi|hoi2|해|カイ:on,うみ:kun|hải
名|name|||míng|ming4|명|メイ:on,な:kun|danh
星|star|||xīng|sing1|성|セイ:on,ほし:kun|tinh
期|period|||qī|kei4|기|キ:on,ゴ:on|kỳ
作|make, work|||zuò|zok3|작|サク:on,つくる:kun|tác
住|live, reside|||zhù|zyu6|주|ジュウ:on,すむ:kun|trú
好|good, like|||hǎo|hou2|호|コウ:on,すき:kun|hảo
田|field|||tián|tin4|전|デン:on,た:kun|điền
空|sky, empty|||kōng|hung1|공|クウ:on,そら:kun|không
道|road, way|||dào|dou6|도|ドウ:on,みち:kun|đạo
花|flower|||huā|faa1|화|カ:on,はな:kun|hoa
木|tree, wood|||mù|muk6|목|モク:on,き:kun|mộc
本|root, book|||běn|bun2|본|ホン:on,もと:kun|bản
安|peace, safety|||ān|on1|안|アン:on,やすい:kun|an
為|do, for|为||wéi|wai4|위|イ:on|vi
裏|inside, reverse|里||lǐ|leoi5|리|リ:on,うら:kun|lý
里|village, unit of distance|||lǐ|lei5|리|リ:on,さと:kun|lý`;
const etymologies = {
  館:['食','飠, 官','Phonosemantic compound. 食 supplies the semantic component and 官 supplies the sound. Its meanings include lodging and buildings devoted to a public or institutional purpose.'],
  來:['人','來','An early form depicts a cereal plant, traditionally interpreted as wheat. The graph was borrowed to write the verb “come.” 麥 later served as the ordinary graph for wheat.'],
  洗:['水','氵, 先','Phonosemantic compound. 水, written 氵 here, supplies the meaning associated with water. 先 supplies the sound.'],
  月:['月','月','Pictograph of a crescent moon. The graph also represents the calendar month.'],
  日:['日','日','Pictograph of the sun, with an interior mark. It also represents a day.']
};
export const chars = rawCharacters.split('\n').map(row=>{
  const [id,gloss,simplified,japanese,zh,yue,ko,ja,vi] = row.split('|');
  const regional = id==='為'?{default:'爲'}:id==='裏'?{taiwan:'裡'}:{};
  return {id,gloss,simplified,japanese,regional,etymology:etymologies[id],readings:Object.fromEntries(Object.entries({zh,yue,ko,ja,vi}).map(([lang,list])=>[lang,list.split(',').map(r=>{const [text,type]=r.split(':');return {text,type}})]))};
});
const rawWords = `zh|圖書館|图书馆|túshūguǎn|library|library|noun|圖書館
zh|書|书|shū|book|book|noun|書
zh|來|来|lái|come|to come|verb|來
zh|來日|来日|láirì|zh-future|a future day; the days to come|noun · literary|來日
zh|中國|中国|Zhōngguó|china|China|proper noun|中國
zh|大學|大学|dàxué|university|university|noun|大學
zh|時間|时间|shíjiān|time|time|noun|時間
zh|今天||jīntiān|today|today|time noun|今天
zh|明天||míngtiān|tomorrow|tomorrow|time noun|明天
zh|學生|学生|xuéshēng|student|student|noun|學生
zh|看書|看书|kànshū|reading|to read books|verb|看書
zh|城市||chéngshì|city|city|noun|城市
zh|電話|电话|diànhuà|telephone|telephone|noun|電話
zh|文化||wénhuà|culture|culture|noun|文化
zh|洗車|洗车|xǐchē|wash-car|to wash a car|verb|洗車
zh|下雨||xiàyǔ|rain|to rain|verb|
zh|水||shuǐ|water|water|noun|水
zh|去||qù|go|to go|verb|去
zh|在||zài|zh-at|to be at; at|verb · preposition|
zh|我||wǒ|zh-i|I; me|pronoun|
zh|和||hé|zh-and|and; with|conjunction|
zh|朋友||péngyou|friend|friend|noun|友
zh|東京|东京|Dōngjīng|tokyo|Tokyo|proper noun|東京
zh|人||rén|person|person|noun|人
zh|山||shān|mountain|mountain|noun|山
zh|月||yuè|moon|moon|noun|月
zh|日本||Rìběn|japan|Japan|proper noun|日本
zh|開門|开门|kāimén|open-door|to open the door|verb|開
yue|圖書館|图书馆|tou4 syu1 gun2|library|library|noun|圖書館
yue|書|书|syu1|book|book|noun|書
yue|睇書|睇书|tai2 syu1|reading|to read books|verb · colloquial|書
yue|今日||gam1 jat6|today|today|time noun|今日
yue|聽日|听日|ting1 jat6|tomorrow|tomorrow|time noun · colloquial|聽日
yue|聽朝|听朝|ting1 ziu1|tomorrow-morning|tomorrow morning|time noun · colloquial|聽朝
yue|大學|大学|daai6 hok6|university|university|noun|大學
yue|學生|学生|hok6 saang1|student|student|noun|學生
yue|電話|电话|din6 waa6|telephone|telephone|noun|電話
yue|文化||man4 faa3|culture|culture|noun|文化
yue|洗車|洗车|sai2 ce1|wash-car|to wash a car|verb|洗車
yue|水||seoi2|water|water|noun|水
yue|我||ngo5|yue-i|I; me|pronoun|
yue|去||heoi3|go|to go|verb|去
yue|朋友||pang4 jau5|friend|friend|noun|友
yue|時間|时间|si4 gaan3|time|time|noun|時間
ko|도서관|圖書館|도서관|library|library|noun|圖書館|도서과네:도서관에
ko|내일|來日|내일|tomorrow|tomorrow|noun|來日
ko|대학|大學|대학|university|university|noun|大學
ko|학생|學生|학생|student|student|noun|學生
ko|시간|時間|시간|time|time|noun|時間
ko|전화|電話|전화|telephone|telephone|noun|電話
ko|문화|文化|문화|culture|culture|noun|文化
ko|도시|都市|도시|city|city|noun|市
ko|세탁|洗濯|세탁|laundry|laundry; washing clothes|noun|洗濯
ko|세차|洗車|세차|wash-car|car washing|noun|洗車
ko|읽다||읽다|read|to read|verb||읽어요,읽었어요,읽습니다
ko|가다||가다|go|to go|verb||가요,갔어요,갑니다
ko|책|冊|책|book|book|noun|
ko|친구|親舊|친구|friend|friend|noun|
ko|오늘||오늘|today|today|noun|
ko|물||물|water|water|noun|
ko|산|山|산|mountain|mountain|noun|山
ko|일본|日本|일본|japan|Japan|proper noun|日本
ja|図書館|圖書館|としょかん|library|library|noun|圖書館| |圖:ズ,書:ショ,館:カン
ja|来る|來る|くる|come|to come|verb|來|来た,来ます,来ない,來た|來:くる
ja|来日|來日|らいにち|ja-visit|coming to Japan; a visit to Japan|noun · suru verb|來日|来日した,来日する,来日します|來:ライ,日:ニチ
ja|大学|大學|だいがく|university|university|noun|大學||大:ダイ,學:ガク
ja|学生|學生|がくせい|student|student|noun|學生||學:ガク,生:セイ
ja|時間||じかん|time|time|noun|時間||時:ジ,間:カン
ja|今日||きょう|today|today|noun|今日
ja|明日||あした|tomorrow|tomorrow|noun|明日
ja|電話||でんわ|telephone|telephone|noun|電話||電:デン,話:ワ
ja|文化||ぶんか|culture|culture|noun|文化||文:ブン,化:カ
ja|洗濯||せんたく|laundry|laundry; washing clothes|noun|洗濯||洗:セン,濯:タク
ja|洗車||せんしゃ|wash-car|car washing|noun|洗車||洗:セン,車:シャ
ja|車||くるま|vehicle|car, vehicle|noun|車||車:くるま
ja|水||みず|water|water|noun|水||水:みず
ja|月||つき|moon|moon|noun|月||月:つき
ja|山||やま|mountain|mountain|noun|山||山:やま
ja|本||ほん|book|book|noun|本||本:ホン
ja|読む||よむ|read|to read|verb||読みます,読んだ,読んで
ja|行く||いく|go|to go|verb||行った,行きます
ja|友達||ともだち|friend|friend|noun|友||友:とも
ja|ありがとう||ありがとう|thanks|thank you|interjection|
ja|ラジオ||ラジオ|radio|radio|noun|
ja|東京||とうきょう|tokyo|Tokyo|proper noun|東京||東:トウ,京:キョウ
ja|日本||にほん|japan|Japan|proper noun|日本||日:ニチ,本:ホン
ja|する||する|do|to do|verb|
ja|です||です|copula|to be|copula|
ja|と||と|ja-and|and; with|particle|
ja|に||に|ja-to|to; at|particle|
ja|で||で|ja-at|at; by means of|particle|
ja|を||を|ja-object|object marker|particle|
ja|の||の|ja-genitive|possessive and linking particle|particle|
ja|は||は|ja-topic|topic marker|particle|
ja|が||が|ja-subject|subject marker|particle|
vi|thư viện|書院|thư viện|library|library|noun|書
vi|đại học|大學|đại học|university|university|noun|大學
vi|sinh viên|生員|sinh viên|university-student|university student|noun|生
vi|thời gian|時間|thời gian|time|time|noun|時間
vi|điện thoại|電話|điện thoại|telephone|telephone|noun|電話
vi|văn hóa|文化|văn hóa|culture|culture|noun|文化
vi|thành phố||thành phố|city|city|noun|城
vi|Nhật Bản|日本|Nhật Bản|japan|Japan|proper noun|日本
vi|hôm nay||hôm nay|today|today|adverb|
vi|ngày mai||ngày mai|tomorrow|tomorrow|noun|
vi|đọc||đọc|read|to read|verb|
vi|sách||sách|book|book|noun|
vi|nước||nước|water|water|noun|
vi|bạn||bạn|friend|friend|noun|
vi|xin chào||xin chào|hello|hello|interjection|
vi|cảm ơn||cảm ơn|thanks|thank you|interjection|
vi|đi||đi|go|to go|verb|
vi|tôi||tôi|vi-i|I; me|pronoun|
vi|và||và|vi-and|and|conjunction|`;
export const words = rawWords.split('\n').map(row=>{
  const [lang,form,alternate,reading,sense,gloss,pos,han='',extra='',mapping=''] = row.split('|');
  return {id:lang+'-'+form,lang,form,alternate,reading,sense,gloss,pos,han,extra:lang==='ko'&&form==='도서관'?[]:extra.trim().split(',').filter(Boolean),mapping:Object.fromEntries(mapping.split(',').filter(Boolean).map(x=>x.split(':')))};
});
export const passages = [
  {id:'zh-library',lang:'zh',title:'A day at the library',native:'圖書館的一天',script:'Traditional Chinese',category:'Everyday life',sentences:[
    ['今天我和朋友去圖書館。','Today I’m going to the library with a friend.'],['圖書館在大學旁邊。','The library is next to the university.'],['學生在圖書館看書。','The students read books at the library.'],['我在圖書館看書，也看日本文化的書。','I read at the library, including a book about Japanese culture.'],['明天我也去圖書館。','I’m going to the library tomorrow too.']]},
  {id:'zh-city',lang:'zh',title:'After the rain',native:'雨後',script:'Traditional Chinese',category:'Everyday life',sentences:[
    ['今天下雨，朋友沒有時間洗車。','It rained today, and my friend had no time to wash the car.'],['明天他來這個城市。','He is coming to this city tomorrow.'],['我在電話裡說，來日還長。','I said on the phone that there are many days ahead.'],['大學的學生去圖書館看書。','The university students go to the library to read.'],['下雨後，山上看得見月亮。','After the rain, the moon is visible over the mountain.']]},
  {id:'yue-library',lang:'yue',title:'See you tomorrow',native:'聽日見',script:'Traditional Chinese',category:'Everyday life',sentences:[
    ['今日我去圖書館睇書。','Today I’m going to the library to read.'],['我個朋友喺大學讀書。','My friend studies at the university.'],['聽日我哋一齊去圖書館。','Tomorrow we’ll go to the library together.'],['我買咗支水，聽朝再打電話畀你。','I bought some water. I’ll call you again tomorrow morning.'],['大學啲學生喺圖書館睇書。','The university students are reading in the library.']]},
  {id:'ko-library',lang:'ko',title:'A quiet afternoon',native:'조용한 오후',script:'Mixed Hangul–Hanja',category:'Everyday life',sentences:[
    ['오늘 圖書館에 가요.','I’m going to the library today.'],['圖書館에서 친구와 책을 읽어요.','I read books with a friend at the library.'],['來日은 大學에서 學生을 만나요.','Tomorrow I’m meeting a student at the university.'],['時間이 있으면 洗濯을 해요.','If I have time, I do the laundry.'],['來日 아침에는 洗車를 해요.','Tomorrow morning I’ll wash the car.'],['친구에게 電話를 하고 물을 마셔요.','I call a friend and drink some water.']]},
  {id:'ja-library',lang:'ja',title:'The library after class',native:'放課後の図書館',script:'Japanese mixed script',category:'Everyday life',sentences:[
    ['今日は大学の図書館で本を読みます。','Today I’m reading a book at the university library.'],['友達が図書館に来ます。','My friend is coming to the library.'],['日本の文化の本です。','It’s a book about Japanese culture.'],['明日は学生が来日します。','Tomorrow a student will come to Japan.'],['月が見える時間に車で来た。','I came by car when the moon was visible.'],['ありがとう。ラジオで日本の文化の話を聞いた。','Thanks. I heard a program about Japanese culture on the radio.']]},
  {id:'vi-library',lang:'vi',title:'A morning in the city',native:'Buổi sáng ở thành phố',script:'Mixed Latin–Chữ Hán',category:'Everyday life',sentences:[
    ['Hôm nay tôi đi 書院 để đọc sách.','Today I go to the library to read.'],['Bạn tôi học ở trường 大學.','My friend studies at a university.'],['Nếu có 時間, ngày mai tôi sẽ đi 書院.','If I have time, I’ll go to the library tomorrow.'],['Tôi đọc sách về 文化 日本.','I read a book about Japanese culture.'],['Tôi để 電話 ở nhà và đi bộ.','I leave my phone at home and walk.'],['Xin chào, cảm ơn bạn đã cho tôi nước.','Hello, and thank you for giving me some water.']]}
];
