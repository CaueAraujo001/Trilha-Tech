// Agrupamento das aulas em módulos. Só organiza a exibição: os índices apontam
// para as aulas de studyLessons e não mudam questões, XP ou progresso.
export type StudyModule = { title: string; lessons: number[] };

const pair = (first:string,second:string):StudyModule[] => [{title:first,lessons:[0,1]},{title:second,lessons:[2,3]}];

export const studyModules: Record<string, StudyModule[][]> = {
  sql:[[...pair("Consultas e filtros","Ordenação e alteração de dados"),{title:"Condições e cálculos",lessons:[4,5]}],[...pair("Análise e junção de tabelas","Dados ausentes e estrutura"),{title:"Consultas avançadas",lessons:[4,5]}]],
  git:[pair("Repositório e commits","Remoto e branches"),pair("Branches e trabalho pausado","Correções e sincronização")],
  python:[pair("Variáveis e listas","Lógica e funções"),pair("Coleções de dados","Arquivos, textos e importações")],
  js:[pair("Valores e arrays","Decisões e objetos"),pair("Transformação de dados","JSON, assincronismo e coleções")],
  docker:[pair("Primeiros contêineres","Ciclo de vida e imagens"),pair("Volumes e redes","Compose e Dockerfile")],
  ansible:[pair("Inventário e comandos","Playbooks e validação"),pair("Roles e segredos","Execução controlada")],
  terraform:[pair("Inicialização e ciclo básico","Validação e ambientes"),pair("State e planos","Variáveis e workspaces")],
};
