// A small Victorian paper theatre. All geometry is local.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const bow='<path fill="#b22b3e" stroke="#771634" d="M0 0Q-30-25-20 5L-5 4L-16 30L-4 24L0 8L8 29L16 26L5 4Q32 12 20-12Z"/>'+dot(0,0,5,'#ffb459')
const bulbs=['#ffe380','#f87359','#fff3c5','#efbd57']
const garland=repeat(25,i=>at(i*8,25*Math.sin(i*Math.PI/24),1,dot(0,0,11,i%2?'#185343':'#103930')+dot(0,6,3,bulbs[i%4])))+bow+at(192,0,1,bow)
function tree(snow){
 return rect(-9,-40,18,40,'#482931')+repeat(6,i=>at(0,-28-i*38,1-i*.115,`<path d="M-103 8L0-132L103 8Q0 52-103 8" fill="${i%2?'#125244':'#0d4037'}"/><path d="M-97 4Q0 44 97 4" fill="none" stroke="${snow?'#cce1ef':'#ebae4d'}" stroke-width="${snow?13:4}"/>`+repeat(11,j=>dot(j*16-80,10-((j-5)**2)*1.2,5,bulbs[(j+i)%4]))+dot(-32,-24,10,'#be3843')+dot(24,-36,9,'#ffcc74')))+'<path fill="#ffe097" d="M0-307L7-284L30-284L11-270L18-248L0-262L-19-248L-12-270L-30-284H-7Z"/>'
}
const gifts=repeat(5,i=>at(37*i,-(i%2)*15,.85+i%3*.2,rect(-22,-40,44,40,['#af3039','#de983d','#226655'][i%3])+rect(-4,-40,8,40,'#ffda86')+rect(-25,-43,50,8,'#f2bb60')+at(0,-44,.5,bow)))
const windowArt='<path d="M-34 52V-20A34 34 0 0 1 34-20V52Z" stroke="#643444" stroke-width="10" fill="url(#light)"/><path d="M0-54V52M-34-18H34M-34 15H34" stroke="#773c33" stroke-width="5"/>'+rect(-44,52,88,8,'#fffbeb')+dot(0,0,94,'url(#glow)')
const wreath='<circle r="30" stroke="#103f34" stroke-width="14" fill="none"/>'+repeat(20,i=>dot(Math.sin(i*.314)*30,Math.cos(i*.314)*30,i%2?4:6,i%2?'#f9cb67':'#216146'))+at(0,-28,.8,bow)
const exterior=rect(0,0,1200,540,'url(#sky)')+dot(887,117,165,'url(#glow)')+dot(887,117,70,'#ffefd1')+
repeat(21,i=>at(i*68-40,450,.65+(i*7%11)*.048,tree(true)))+
'<path d="M0 422Q250 370 600 436T1200 396V540H0" fill="#cee0ef"/>'+
rect(305,245,590,201,'#843849')+rect(760,89,50,146,'#713040')+rect(752,86,66,13,'white')+
'<g class="smoke" fill="#fff" opacity=".32"><circle cx="785" cy="63" r="17"/><circle cx="805" cy="40" r="22"/><circle cx="842" cy="18" r="27"/></g><path fill="#29304a" stroke="#eaf5ff" stroke-width="14" d="M270 253L368 133H832L930 253Z"/>'+
repeat(4,i=>at([366,464,736,834][i],344,.91,windowArt))+
repeat(2,i=>at(408+i*384,182,.62,windowArt))+
at(313,260,1,garland)+at(695,260,1,garland)+
'<path fill="#9c4750" stroke="#5e2634" stroke-width="9" d="M496 444V188L600 65L704 188V444Z"/><path stroke="#fff" stroke-width="18" fill="none" d="M468 200L600 52L732 200"/>'+
at(600,159,1,wreath)+rect(540,280,120,166,'#452437')+rect(551,289,98,157,'url(#light)')+rect(562,320,76,126,'#134238')+at(600,362,.65,wreath)+dot(629,399,5,'gold')+dot(600,390,155,'url(#glow)')+
'<path d="M546 446L380 540H820L654 446Z" fill="#ffc586" opacity=".72"/>'+
repeat(2,i=>at(509+i*181,445,1,'<path id="c'+i+'" d="M0 0V-75q0-32 24-19q10 6 5 18" fill="none" stroke="white" stroke-width="11"/><path d="M0 0V-75q0-32 24-19q10 6 5 18" fill="none" stroke="#bc2142" stroke-width="11" stroke-dasharray="9 9"/>'))+
at(190,495,1.45,tree(true))+at(997,490,1.35,tree(true))+at(206,493,1,gifts)+at(860,507,.92,gifts)+
rect(342,211,516,57,'#133931')+'<rect x="347" y="216" width="506" height="47" stroke="#ffc874" fill="none"/><text x="600" y="248" text-anchor="middle" fill="#ffe9b0" font-size="25" font-family="Georgia,serif">Department of Christmas Procurement</text>'+
'<g class="snow">'+repeat(190,i=>dot(i*137%1200,i*79%635-88,i%3+1,'#fff'))+'</g>'
const books=repeat(4,j=>at(0,j*45,1,repeat(11,i=>rect(i*14,i%3*4,12,40-i%3*4,['#903442','#2b6151','#ac7436','#514153'][(i+j)%4])+rect(i*14,25,12,2,'#efb95e'))+rect(-6,40,165,5,'#b27b4b')))
const interior=rect(0,0,1200,360,'#103c34')+repeat(60,i=>rect(i*20,0,2,320,'#20483b'))+rect(0,300,1200,60,'#703b2f')+
rect(490,0,220,308,'#944835')+rect(522,169,156,132,'#321a21')+
repeat(9,i=>at(540+i*15,290,.7+i%3*.16,'<path class="flame" fill="#ff962e" d="M0 0q-22-19 0-78q4 36 14 46Q28 0 0 0"/>'+dot(0,-12,12,'#ffeb81')))+dot(600,243,221,'url(#glow)')+
rect(462,140,276,17,'#e1ae69')+at(487,150,1.17,garland)+at(600,74,1.45,wreath)+
at(754,65,1.25,books)+at(254,122,1.6,windowArt)+at(1038,171,1.6,windowArt)+at(355,326,1.03,tree(false))+at(192,339,1,gifts)+at(12,83,1.2,books)+
rect(701,267,436,93,'#4b2926')+rect(686,255,466,18,'#b67341')+repeat(3,i=>rect(719+i*135,286,124,60,'#79412a')+dot(781+i*135,315,6,'#edb960'))+
repeat(4,i=>rect(778+i%2*8,243-i*13,111,12,i%2?'#9a2637':'#163934')+rect(787+i%2*8,245-i*13,101,7,'#f8d482'))+
'<path fill="#ffe8b7" d="M910 248l21-33h103l15 33Z"/><path stroke="#321a21" stroke-width="4" d="M984 234l55-87"/><path fill="#ffd492" d="M1000 205q-4-61 54-84q-6 63-54 84"/>'+at(520,12,1,'')+repeat(6,i=>at(i*200,2,1.04,garland))
export function art(room=false){
 return `<svg role="img" aria-label="${room?'The procurement desk, research library and hearth':'Snowy Christmas house with a wreath and lighted doorway'}" viewBox="0 0 1200 ${room?360:540}" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101931"/><stop offset="1" stop-color="#7e7192"/></linearGradient>
 <linearGradient id="light" x2="0" y2="1"><stop stop-color="#fff4bc"/><stop offset="1" stop-color="#ff932e"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#ffb442" stop-opacity=".54"/><stop offset="1" stop-color="#ffbe54" stop-opacity="0"/></radialGradient></defs>${room?interior:exterior}</svg>`
}
