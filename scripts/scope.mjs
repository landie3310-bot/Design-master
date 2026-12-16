// Keep literal filenames intact. Normalize only the text used for matching.
const protection = /(?:не (?:меняй|изменяй|трогай|редактируй)|без (?:изменений|правок) в|(?:don't|do not) (?:change|edit|modify|touch))\s+(.+?)(?=[,;!?\n]|\.(?:\s|$)|\s+(?:и|но|and|but)\s+(?:добавь|обнови|используй|сделай|поменяй|измени|создай|не |add\b|build\b|use\b|update\b|change\b|do not\b|don't\b)|$)/gi;
const features = '3d|3д|webgl|three\\.?js|gsap|гсап|анимаци[а-я]*|моушен[а-я]*|motion|animations?|lighthouse';
const feature = term => /^(3д|3d)$/.test(term)?'3d':/^(анимаци|моушен|motion|animation)/.test(term)?'motion':
  term==='гсап'?'gsap':term.replace('.','');
const areas = 'мобильн[а-я]*|телефон[а-я]*|десктоп[а-я]*|планшет[а-я]*|шапк[а-я]*|подвал[а-я]*|перв[а-я]* экран[а-я]*|mobile|phones?|desktop|tablets?|header|footer|hero';
const localRule = new RegExp(
  '(?:(без|не используй|не добавляй|without|no|do not use|don\'t use|avoid|skip)\\s+)?('+features+')\\s+'+
  '(?:(только|кроме|only|except)\\s+)?(?:(?:в|на|для|on|in|for)\\s+)?(?:the\\s+)?('+areas+')(?=$|[^\\p{L}\\d])','giu');

export function parseScope(brief) {
  const preserve=[], scopes=[], migrations=[], topics=[];
  let text=brief.replace(/[’‘]/g,"'").replace(/\bgsop\b/ig,'GSAP');
  text=text.replace(protection,(all,target)=>{
    const value=target.trim().replace(/^(?:файл|file|the file)\s+/i,'').replace(/^[\x60"«]|[\x60"»]$/g,'');
    if(!value || /^(?:код|файлы?|ничего|(?:the )?(?:code|files?|anything|project))$/i.test(value)) return all;
    preserve.push(value);
    return ' ';
  }).toLowerCase().normalize('NFC').replaceAll('ё','е');
  // A platform in the subject of a website is content, not a native target.
  if(/(?:лендинг|сайт|\blanding\b|\bwebsite\b|\bsite\b)/.test(text)){
    text=text.replace(/(?:\s(?:про|о|об|about)\s+)[^,;!?\n.]+/g,part=>
      part.replace(/\b(?:android|ios)\b|андроид[а-я]*|айос/g,platform=>{
        topics.push(platform);
        return ' ';
      }));
  }
  text=text.replace(/(?:с|from)\s+(gsap|three\.?js|webgl|css)\s+(?:на|to)\s+(css|gsap|three\.?js|webgl|waapi)\b/g,
    (_,from,to)=>{migrations.push({from,to});return 'without '+from+' with '+to;});
  text=text.replace(new RegExp('('+features+')\\s+(?:не нуж(?:ен|на|ны|но)|не требуется|(?:is |are )?not (?:needed|required))(?=$|[^\\p{L}])','gu'),
    (_,name)=>'без '+name);
  text=text.replace(new RegExp('('+features+')\\s*,\\s*(кроме|except)\\s+','gu'),'$1 $2 ');
  // A named exception narrows a prohibition to the rest of the page.
  text=text.replace(/(без|without|no)\s+(motion|animations?|анимаци[а-я]*|3d|3д)\s+(кроме|except)\s+(?:(?:for|a|the|в|на)\s+)*(gsap|гсап|three\.?js)\s+(logo|логотип[а-я]*|hero|header|footer|шапк[а-я]*|подвал[а-я]*)/gu,
    (_,negative,category,except,term,area)=>{
      scopes.push({feature:feature(term),rule:'only',area});
      return negative+' '+category+' '+except+' '+term;
    });
  text=text.replace(localRule,(_,negative,term,qualifier,area)=>{
    const rule=negative||qualifier==='кроме'||qualifier==='except'?'exclude':
      qualifier?'only':'include';
    scopes.push({feature:feature(term),rule,area});
    return negative?' ':term;
  });
  return {text,scopes,preserve,migrations,topics};
}

export function conflicts(words,excluded,forced,scopes) {
  const tags=arr=>new Set(arr.join(' ').replace(/\bthree js\b/g,'threejs').split(' ')
    .filter(w=>new RegExp('^(?:'+features+')$','u').test(w)).map(feature));
  const allow=tags(words), deny=tags(excluded);
  const clashes=[...allow].filter(v=>deny.has(v));
  for(const [category,specific] of [['motion','gsap'],['3d','threejs']]){
    if(deny.has(category)&&allow.has(specific)&&!scopes.some(a=>a.feature===specific&&a.rule==='only')) clashes.push(specific+' vs '+category);
  }
  for (const a of scopes) {
    if (a.rule!=='exclude' && deny.has(a.feature)) clashes.push(a.feature);
    if (a.rule==='exclude' && scopes.some(b=>a.feature===b.feature&&a.area===b.area&&b.rule!=='exclude'))
      clashes.push(a.feature+' @ '+a.area);
  }
  for(const [tag,id] of [['3d','R32'],['motion','R14'],['motion','R20']]){
    if(deny.has(tag) && forced?.includes(id)) clashes.push(tag+' vs '+id);
  }
  return [...new Set(clashes)];
}
