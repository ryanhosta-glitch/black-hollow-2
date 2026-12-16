const giftScenes=[
 'A chukar partridge beside a living pear tree',
 'A pair of turtle doves at a snowy dovecote',
 'French hens beside a timber henhouse',
 'Canaries in a festive Victorian aviary',
 'Gold rings on a velvet tray at the goldsmith',
 'Geese beside their winter nesting shelter',
 'Swans on a pond surrounded by snowy trees',
 'Dairy workers milking cows in a winter barn',
 'Dancers rehearsing in the Christmas dance hall',
 'Performers leaping across a decorated theater stage',
 'Bagpipers playing under a snowy bandstand',
 'Drummers performing in the Christmas courtyard'
]

export function giftArtwork(day){
 const tile=(day-1)%4
 const sheet=Math.floor((day-1)/4)+1
 return `<div class="gift-artwork gift-sheet-${sheet} gift-tile-${tile}" role="img" aria-label="${giftScenes[day-1]}"></div>`
}

export function parlorArtwork(reward=false){
 return `<img class="parlor-artwork" src="assets/holly-parlor.jpg" alt="Victorian Christmas parlor with a decorated fir, firelit hearth and snowy bay window" width="1280" height="720">
 <span class="parlor-tree-glow${reward?' parlor-tree-reward':''}" aria-hidden="true"></span>`
}

export function parcelArtwork(day){
 const tile=day-1
 const column=tile%4
 const row=Math.floor(tile/4)
 return `<span class="parcel-art" style="background-position:${column*100/3}% ${row*50}%"></span>`
}
