export type Slot='avatar'|'banner'|'theme';
export type Item={id:string;slot:Slot;price:number;name:string};
// Os preços aqui só servem para exibição; o servidor usa a própria tabela.
export const ITEMS:Item[]=[
 {id:'av-ninja',slot:'avatar',price:50,name:'Ninja das sombras'},{id:'av-slime',slot:'avatar',price:50,name:'Gosminha'},
 {id:'av-robot',slot:'avatar',price:150,name:'Robô neon'},{id:'av-astro',slot:'avatar',price:150,name:'Astronauta'},
 {id:'av-wizard',slot:'avatar',price:400,name:'Mago do código'},{id:'av-dragon',slot:'avatar',price:1000,name:'Dragão jade'},
 {id:'bn-forest',slot:'banner',price:50,name:'Floresta'},{id:'bn-ninja',slot:'banner',price:150,name:'Lua ninja'},
 {id:'bn-neon',slot:'banner',price:150,name:'Cidade neon'},{id:'bn-space',slot:'banner',price:400,name:'Galáxia'},
 {id:'th-forest',slot:'theme',price:150,name:'Bosque encantado'},{id:'th-space',slot:'theme',price:400,name:'Espaço profundo'},
 {id:'th-cyber',slot:'theme',price:1000,name:'Cyberpunk'}
];
export const rarity=(price:number)=>price>=1000?'Lendário':price>=400?'Épico':price>=150?'Raro':'Comum';

// Arte própria em pixel: cada letra é uma cor, ponto é transparente.
export const AVATARS:Record<string,{colors:Record<string,string>;rows:string[]}>={
 'av-ninja':{colors:{a:'#1f2937',b:'#f2c9a0',c:'#ef4444',e:'#0b0f19'},rows:['..aaaa..','.aaaaaa.','cccccccc','abebbeba','abbbbbba','aaaaaaaa','.aaaaaa.','..a..a..']},
 'av-slime':{colors:{a:'#4ade80',b:'#bbf7d0',e:'#064e3b'},rows:['........','...aa...','..abaa..','.abaaaa.','.aeaaea.','aaaaaaaa','aaaeeaaa','.aaaaaa.']},
 'av-robot':{colors:{a:'#94a3b8',b:'#22d3ee',c:'#f472b6',e:'#0f172a'},rows:['...cc...','...aa...','.aaaaaa.','aebbebba','aebbebba','aaaaaaaa','.aecece.','.aaaaaa.']},
 'av-astro':{colors:{a:'#e2e8f0',b:'#1e3a8a',c:'#93c5fd',d:'#f97316'},rows:['..aaaa..','.aaaaaa.','aabbbbaa','abcbbbba','abbbbbba','aabbbbaa','.aaddaa.','aaaaaaaa']},
 'av-wizard':{colors:{a:'#7c3aed',b:'#facc15',c:'#f2c9a0',d:'#e5e7eb',e:'#111827'},rows:['...a....','..aaa...','..aba...','.aaaaab.','aaaaaaaa','.cecec..','.ddddd..','..ddd...']},
 'av-dragon':{colors:{a:'#10b981',b:'#065f46',c:'#facc15',d:'#fef3c7',e:'#111827'},rows:['c......c','cc.aa.cc','.aaaaaa.','aceaaeca','aaaaaaaa','.abaaba.','.adddda.','..a..a..']}
};
