// Decimal literals and arithmetic operators only. No code evaluation.
export function calculate(raw){
 let s=String(raw).trim().replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/\$/g,'').replace(/\b(\d{1,3}(?:,\d{3})+)\b/g,x=>x.replaceAll(',','')).replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g,'($1+$2/$3)').replace(/%$/,'')
 if(s.length>160||/[^0-9.\s+*/()-]/.test(s))return NaN
 const tokens=s.match(/\d*\.\d+|\d+\.?|[^\s]/g)||[]
 let i=0
 function atom(){
  const token=tokens[i++]
  if(token==='('){const x=add();return tokens[i++]===')'?x:NaN}
  if(token==='-')return -atom()
  return Number(token)
 }
 function multiply(){
  let x=atom()
  while(tokens[i]==='*'||tokens[i]==='/')x=tokens[i++]==='*'?x*atom():x/atom()
  return x
 }
 function add(){
  let x=multiply()
  while(tokens[i]==='+'||tokens[i]==='-')x=tokens[i++]==='+'?x+multiply():x-multiply()
  return x
 }
 const x=add()
 return i===tokens.length&&Number.isFinite(x)?x:NaN
}
export function correct(q,value){
 const v=calculate(value)
 return Number.isFinite(v)&&Math.abs(v-q.answer)<1e-7
}
