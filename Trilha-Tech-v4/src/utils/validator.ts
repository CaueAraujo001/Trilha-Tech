import type { Question } from "../data/catalog";
const aspas=(s:string)=>s.replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
// Ignora diferenças de espaços, tipo de aspas e ponto e vírgula final
export const limpar=(s:string)=>aspas(s).replace(/'/g,'"').replace(/\s+/g," ").trim().replace(/;+$/,"").replace(/ ?([(),=<>\[\]{}+*]) ?/g,"$1").trim();
function erroBasico(s:string){
  let q="";const p:string[]=[];
  for(const c of s){
    if(q){if(c===q)q="";}
    else if(c==='"'||c==="'")q=c;
    else if("([{".includes(c))p.push(c);
    else if(")]}".includes(c)&&p.pop()!=="([{"[")]}".indexOf(c)])return "Confira parênteses, colchetes ou chaves.";
  }
  return q?"Há aspas sem fechar.":p.length?"Falta fechar parênteses, colchetes ou chaves.":"";
}
export function corrigir([,padrao,modelo]:Question,v:string):[boolean,string]{
  if(!v.trim())return[false,"Digite uma resposta primeiro."];
  const basico=erroBasico(aspas(modelo).trim().endsWith("{")&&aspas(v).trim().endsWith("{")?aspas(v)+"}":aspas(v));
  if(basico)return[false,"✗ Erro de sintaxe: "+basico];
  const r=limpar(v),m=limpar(modelo);
  if(padrao.test(r))return[true,"✓ Correto! A resposta atende ao que a questão pede."];
  const partes=(s:string)=>s.match(/[^\s(),=<>\[\]{}+*:]+|\S/g)||[];
  const ci=padrao.flags.includes("i"),a=partes(r),b=partes(m);
  const igual=(x:string,y:string)=>ci?x.toLowerCase()===(y||"").toLowerCase():x===y;
  let k=0;while(k<a.length&&igual(a[k],b[k]))k++;
  const dica=r.toLowerCase()===m.toLowerCase()?"Atenção a maiúsculas e minúsculas.":k===a.length?"O começo está certo, mas falta alguma parte.":"Revise a partir de “"+a[k]+"”.";
  return[false,"✗ Ainda não atende ao pedido. "+dica];
}
