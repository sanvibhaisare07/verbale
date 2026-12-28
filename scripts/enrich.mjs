import {readFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8').trim()
const authored=new Map(read('content/first-day.txt').split(/\r?\n/).map(line=>{const [word,...fields]=line.split('|');return [word,fields]}))
const samples=JSON.parse(read('.cache/examples.json'))
const near=(a,b)=>{const x=new Set(a.toLowerCase().split(/\W+/)),y=new Set(b.toLowerCase().split(/\W+/));return [...x].filter(w=>y.has(w)).length/Math.min(x.size,y.size)>.72}
const excluded=/^(?:synonym|alternative|see |antonym|hypernym|near-synonym|related term|compare|coordinate term|hyponym|collocation)|thesaurus:|\b(?:fuck|shit|sex|sexy|bitch|cock|nigger|penis|vagina|asshole|porn|pornography|sexually|slut|piss)\b/i
export function enrich(rows){
 const pairs=rows.filter(v=>v.kind==='pair')
 const oral={anathema:'uh-NATH-uh-muh',epitome:'ih-PIT-uh-mee',synecdoche:'sih-NEK-duh-kee',sesquipedalian:'ses-kwi-pih-DAY-lee-un',perspicacious:'pur-spih-KAY-shus',obsequious:'ub-SEE-kwee-us',inchoate:'in-KOH-ut',lachrymose:'LAK-ri-mohs',quixotic:'kwik-SOT-ik',vicissitude:'vy-SIS-i-tood',idiosyncrasy:'id-ee-oh-SING-kruh-see',machination:'mak-ih-NAY-shun',concomitant:'kun-KOM-i-tunt',esoteric:'es-uh-TER-ik',ubiquitous:'yoo-BIK-wih-tus',deleterious:'del-ih-TEER-ee-us',equivocate:'ih-KWIV-uh-kayt',chicanery:'shi-KAY-nuh-ree',denouement:'day-noo-MAHN',hegemony:'hih-GEM-uh-nee'}
 for(const v of rows){
 if(!['vocab','pron','idiom','pair'].includes(v.kind))continue
 const x=authored.get(v.term)
 if(x){
 v.examples=x.slice(0,2);v.collocations=[x[2]];v.misuse=x[3]
 v.source+=' · Verbalé usage notes'
 }else{
 const examples=[],credits=[]
 const add=e=>{if(!e||excluded.test(e)||examples.some(a=>near(e,a)))return false;examples.push(e);return true}
 for(const e of v.examples||[])if(/[.!?]$/.test(e)&&e.split(' ').length>3)add(e)
 for(const e of samples[v.term]||[]){
 if(examples.length>=2)break
 if(add(e.sentence))credits.push(e.user+' #'+e.id)
 }
 if(credits.length)v.source+=' · Tatoeba '+credits.join(', ')
 const fragments=(v.examples||[]).filter(e=>!excluded.test(e)&&!/[.?!]$/.test(e)&&e.split(' ').length<=5&&e.toLowerCase().split(' ').includes(v.term))
 v.examples=examples.slice(0,3)
 if(v.kind==='vocab'){
 const partners=[...new Set([...pairs.filter(p=>p.term.split(' ').includes(v.term)).map(p=>p.term),...fragments])]
 if(partners.length)v.collocations=partners.slice(0,4)
 }
 }
 if(v.ipa&&oral[v.term])v.guide='Approximate reading · '+oral[v.term]
 if(v.kind==='idiom'||v.kind==='vocab'){
 if(v.forms)v.forms=v.forms.filter(w=>!excluded.test(w)&&!w.includes('¹'))
 if(v.syn)v.syn=v.syn.filter(w=>!excluded.test(w))
 }
 }
}
