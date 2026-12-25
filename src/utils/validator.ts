import type { Question } from "../data/catalog";
const aspas=(s:string)=>s.replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
// Ignora diferenças de espaços, tipo de aspas e ponto e vírgula final
export const limpar=(s:string)=>aspas(s).replace(/'/g,'"').replace(/\s+/g," ").trim().replace(/;+$/,"").replace(/ ?([(),=<>\[\]{}+*]) ?/g,"$1").trim();
function erroBasico(s:string){
  let quote="",escaped=false;
  const stack:string[]=[];
  for(const c of s){
    if(quote){
      if(escaped){escaped=false;continue}
      if(c==='\\'){escaped=true;continue}
      if(c===quote)quote="";
    } else if(c==='"'||c==="'")quote=c;
    else if("([{".includes(c))stack.push(c);
    else if(")]}".includes(c)&&stack.pop()!=="([{"[")]}".indexOf(c)])return "Confira a ordem de abertura e fechamento de parênteses, colchetes ou chaves.";
  }
  return quote?"Você abriu uma aspa e não fechou.":stack.length?"Falta fechar um parêntese, colchete ou chave.":"";
}

// Uma comparação com o modelo é usada apenas para orientar; a regra original decide o acerto.
const tokens=(s:string)=>s.match(/"[^"]*"|'[^']*'|[\wÀ-ÿ][\wÀ-ÿ.%-]*|--?[\w-]+|===|!==|==|!=|>=|<=|=>|\?\?|\?\.|\*\*|\S/g)||[];
export function corrigir([,padrao,modelo,hint]:Question,v:string,tentativa=1):[boolean,string]{
  if(!v.trim())return[false,"Digite uma resposta primeiro. Leia o pedido e tente escrever o comando ou código."];
  const basico=erroBasico(aspas(modelo).trim().endsWith("{")&&aspas(v).trim().endsWith("{")?aspas(v)+"}":aspas(v));
  const r=limpar(v),m=limpar(modelo);
  if(!basico&&padrao.test(r))return[true,"✓ Correto! A resposta atende ao que a questão pede."];
  const dica=hint||"Compare os nomes, valores e operação solicitados no enunciado.";
  if(basico)return[false,"Confira a sintaxe: "+basico+"\n\n💡 Dica: "+dica];
  const ci=padrao.flags.includes("i");
  const a=tokens(ci?r.toLowerCase():r),b=tokens(ci?m.toLowerCase():m);
  let k=0;while(k<a.length&&k<b.length&&a[k]===b[k])k++;
  let observacao="Releia o resultado pedido e confira se o comando ou código inclui todos os elementos necessários.";
  if(!ci&&r!==m&&r.toLowerCase()===m.toLowerCase())observacao="Atenção às maiúsculas e minúsculas: alguns nomes e comandos precisam estar escritos exatamente como solicitado.";
  else if(k>0&&k===a.length&&k<b.length)observacao="O início está de acordo com uma forma válida, mas falta completar alguma parte.";
  else if(k>0&&k===b.length&&a.length>b.length)observacao="Uma forma possível termina antes desse trecho extra. Confira se você adicionou algo que não foi pedido.";
  else if(k>0&&k<a.length)observacao="Você está no caminho certo. Revise a partir do trecho “"+a[k].slice(0,60)+"” e confira a dica.";
  let extra="";
  if(tentativa>=2&&b.length>=3&&k===0)extra="\n\nPróximo passo: uma forma válida começa com “"+tokens(m)[0]+"”. Pense no que vem depois.";
  else if(tentativa>=2&&k>0&&k<b.length&&b.length>=3){
    const expected=tokens(m)[k];
    extra="\n\nPróximo passo: em uma forma válida, depois da parte que coincide, aparece “"+expected.slice(0,60)+"”. Confira sua posição e o que mais falta.";
  }
  return[false,observacao+"\n\n💡 Dica: "+dica+extra];
}
