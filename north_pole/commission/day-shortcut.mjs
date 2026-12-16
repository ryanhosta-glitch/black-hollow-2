export const codePattern=String.raw`[a-zA-Z0-9_\-]{3,32}`
export const shortcutDays=Array.from({length:12},(_,i)=>i+1)
export const shortcutKey=day=>'dayShortcut'+day
const validCode=new RegExp('^'+codePattern+'$')

export function shortcutCodes(classroom){
 const codes=new Map()
 for(const day of shortcutDays){
  const code=classroom[shortcutKey(day)]?.trim()
  if(!code)continue
  if(!validCode.test(code))throw Error('Day '+day+' shortcut needs 3–32 letters, numbers, dashes or underscores.')
  const key=code.toLowerCase()
  if(codes.has(key))throw Error('Give Days '+codes.get(key)+' and '+day+' different shortcut codes.')
  codes.set(key,day)
 }
 return codes
}

export function assignedDay(classroom,code){
 const day=shortcutCodes(classroom).get(code.trim().toLowerCase())
 if(!day)throw Error('That day shortcut code did not match. Check the code your teacher gave you.')
 if(classroom.closed==='yes'||classroom['off'+day]==='yes')throw Error('Day '+day+' is closed. Ask your teacher which day to open.')
 return day
}

export function shortcutCreditDays(s){
 if(!s.shortcutCredits)return []
 const days=s.shortcutCredits.split(',').map(Number)
 if(days.some(day=>!shortcutDays.includes(day)||day===12)||new Set(days).size!==days.length)
  throw Error('Invalid day shortcut credit history')
 return days
}
