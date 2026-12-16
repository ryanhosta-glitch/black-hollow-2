import {manage} from './exchange.mjs'

const editions=[
 {event:'Blizzard',headline:'Snow crews call for extra sleighs',weather:'Heavy snow and drifting roads',
  outlook:'Lake Road could reopen when the wind drops.',dispatch:'Sleigh Freight has more deliveries. Christmas Costume Co. has fewer outdoor bookings.'},
 {event:'Harvest',headline:'A record harvest fills the feed barns',weather:'Cold and clear',
  outlook:'Clouds may return by evening.',dispatch:'Extra grain can lower feed prices. The nursery has more trees ready for delivery.'},
 {event:'Parade',headline:'The parade adds a second band',weather:'Light snow with clear spells',
  outlook:'Skies should clear for the lantern walk.',dispatch:'The parade needs more music and costumes. Which companies supply them?'},
 {event:'Rush',headline:'Jewelers find a new vein of gold',weather:'Sunny with frost',
  outlook:'Watch for icy lanes through the morning.',dispatch:'The Gazette reports new orders at Golden Goose Jewelers. Compare its new price with the previous quote.'},
 {event:'Shortage',headline:'The lumber cart arrives half full',weather:'Low clouds and flurries',
  outlook:'More trucks are expected after roads clear.',dispatch:'Hardware has fewer boards for the same number of builders. What might happen to its quote?'},
 {event:'Thaw',headline:'Pond crews report an early thaw',weather:'Drizzle with a thaw by noon',
  outlook:'Check for icy paths after dark.',dispatch:'Pond repairs and birdwatching are picking up. Fewer deliveries need sleighs.'},
 {event:'Quiet',headline:'Shops restock on a quiet winter day',weather:'Still and clear',
  outlook:'A light dusting is possible overnight.',dispatch:'No big orders came in. Some prices are moving back toward where they started.'}
]

export function dailyGazette(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
 return {...editions[((day%editions.length)+editions.length)%editions.length],day,
  date:date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}
}

export function applyDailyMarket(room,edition=dailyGazette()){
 if(room.practiceEdition>=edition.day)return false
 manage(room,{op:'event',event:edition.event,revision:room.revision})
 room.practiceEdition=edition.day
 return true
}

export function dailyGazetteArticle(edition){
 return `<article class="daily-gazette">
 <p class="eyebrow">Fictional daily edition · ${edition.date}</p>
 <h2>${edition.headline}</h2>
 <p><strong>Village weather</strong> · ${edition.weather}. ${edition.outlook}</p>
 <p><strong>Practice market watch</strong> · ${edition.dispatch}</p>
 </article>`
}
