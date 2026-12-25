// Conteúdo didático separado do banco de questões. Os índices apontam para
// os exercícios existentes; não criam novos identificadores nem modificam XP.
export type StudyLesson = {
  title: string; goal: string; theory: string; analogy: string; code: string;
  steps: string[]; mistake: string; application: string; exercises: number[];
};
const lesson = (title:string,goal:string,theory:string,analogy:string,code:string,steps:string[],mistake:string,application:string,exercises:number[]):StudyLesson =>
  ({title,goal,theory,analogy,code,steps,mistake,application,exercises});

export const studyLessons: Record<string, StudyLesson[][]> = {
sql:[[
lesson('Consultar tabelas', 'Escolher os dados que aparecem no resultado.',
'Uma tabela guarda registros (linhas) e atributos (colunas). SELECT escolhe quais colunas você quer ver; FROM informa de qual tabela elas vêm. O asterisco traz todas as colunas, mas selecionar apenas as necessárias torna a consulta mais clara. DISTINCT remove combinações de valores repetidas. COUNT(*) conta linhas.',
'Imagine uma planilha de clientes: você pode ler só as colunas necessárias, fazer uma lista de cidades sem repetição ou contar quantos cadastros existem.',
`-- Escolhe duas colunas
SELECT nome, email FROM clientes;
-- Lista cidades diferentes
SELECT DISTINCT cidade FROM clientes;
-- Conta os registros
SELECT COUNT(*) FROM clientes;`,
['Comece identificando a tabela que contém os dados.','Escolha os campos a exibir ou a função que calcula o resultado.','Observe que SELECT não modifica os registros.'],
'Não use DISTINCT tentando remover registros da tabela: ele só elimina duplicidades no resultado. COUNT(coluna) ignora valores nulos; COUNT(*) conta linhas.',
'Relatórios de clientes, produtos e pedidos de um ERP começam com consultas desse tipo.',[0,3,4]),
lesson('Filtrar registros', 'Selecionar somente os registros que atendem a uma condição.',
'WHERE avalia uma condição para cada linha. Você pode comparar números com =, > ou >=, verificar padrões de texto com LIKE e testar uma lista de possibilidades com IN. Textos geralmente ficam entre aspas simples; números não precisam delas.',
'Como o filtro de uma planilha: em vez de ler todos os produtos, você seleciona apenas os que correspondem ao critério.',
`-- Preço estritamente maior que 100
SELECT * FROM produtos WHERE preco > 100;
-- Nomes que começam com A
SELECT * FROM clientes WHERE nome LIKE 'A%';
-- Duas cidades possíveis
SELECT nome FROM clientes
WHERE cidade IN ('Recife', 'Natal');`,
['Escolha a coluna a filtrar.','Escreva a comparação e o valor; > não inclui o limite, >= inclui.','No LIKE, % representa zero ou mais caracteres.'],
'Não coloque o filtro antes de FROM. Usar = com um padrão contendo % não tem o mesmo efeito de LIKE.',
'Filtrar cadastros por cidade, selecionar itens acima de um valor ou localizar clientes pelo começo do nome.',[1,6,8,12]),
lesson('Ordenar e limitar', 'Organizar uma consulta e controlar o número de linhas.',
'ORDER BY define a ordem do resultado: ASC é crescente e DESC é decrescente. LIMIT restringe quantas linhas serão devolvidas em bancos como PostgreSQL, MySQL e SQLite. Combine a ordenação com o limite quando precisar obter os primeiros ou maiores registros de forma previsível.',
'Como ordenar uma lista de preços do maior para o menor e depois pegar apenas os cinco primeiros.',
`SELECT nome, preco
FROM produtos
ORDER BY preco DESC
LIMIT 5;

-- Ordem alfabética
SELECT nome, preco FROM produtos
ORDER BY nome ASC;`,
['Escolha a coluna que determina a ordem.','Use DESC para os maiores primeiro e ASC para os menores primeiro.','Aplique LIMIT no final quando quiser uma quantidade máxima de linhas.'],
'LIMIT sem ORDER BY não garante quais cinco produtos aparecem. No SQL Server, TOP ou OFFSET/FETCH substituem LIMIT.',
'Criar um ranking dos produtos mais caros ou páginas de resultados de uma consulta.',[5,7,9]),
lesson('Inserir, atualizar e excluir', 'Alterar dados com atenção ao registro correto.',
'INSERT adiciona linhas, UPDATE modifica valores de registros existentes e DELETE remove linhas. Para UPDATE e DELETE, a condição WHERE é fundamental para atingir apenas os registros desejados. Em um ambiente real, faça uma consulta de conferência antes de alterar dados.',
'Pense no cadastro de um cliente: criar, corrigir um telefone ou remover um cadastro são operações diferentes.',
`-- Exemplos em tabela de treino
INSERT INTO clientes (nome) VALUES ('Ana');
-- Confira o registro antes
SELECT * FROM clientes WHERE id = 5;
UPDATE clientes SET nome = 'Ana Silva' WHERE id = 5;
DELETE FROM clientes WHERE id = 5;`,
['Em INSERT, siga a mesma ordem das colunas e dos valores.','Em UPDATE, SET informa os novos valores.','Use WHERE em alterações específicas e verifique o resultado antes de confirmar.'],
'UPDATE ou DELETE sem WHERE pode afetar todas as linhas. Não execute comandos destrutivos em produção sem revisão e autorização.',
'Manutenção de cadastro de clientes, produtos e correções controladas em sistemas corporativos.',[2,10,11]),
lesson("Combinar condições","Filtrar com mais de uma regra ao mesmo tempo.","AND exige que todas as condições sejam verdadeiras, OR aceita pelo menos uma e NOT inverte o resultado de uma condição. Quando misturar AND e OR, use parênteses para deixar clara a ordem, porque AND é avaliado antes de OR. O operador <> significa diferente.","Como escolher um filme: ser de comédia E durar pouco é mais exigente do que ser de comédia OU durar pouco.","-- As duas regras precisam valer\nSELECT * FROM produtos WHERE preco > 50 AND estoque > 0;\n-- Basta uma delas\nSELECT nome FROM clientes WHERE cidade = 'Recife' OR idade > 60;",["Escreva cada condição separadamente.", "Decida se todas precisam valer (AND) ou apenas uma (OR).", "Use parênteses quando misturar os dois."],"Sem parênteses, A OR B AND C é lido como A OR (B AND C), o que pode trazer linhas inesperadas.","Telas de busca de lojas combinam preço, estoque, cidade e categoria dessa forma.",[13, 14, 15]),
lesson("Apelidos e cálculos","Calcular valores e nomear as colunas do resultado.","Uma consulta pode calcular valores com +, -, * e / usando colunas de cada linha. AS dá um apelido à coluna do resultado, deixando o relatório mais legível. O cálculo e o apelido valem apenas para a resposta da consulta e não alteram os dados gravados na tabela.","Como em uma planilha, onde você cria uma coluna de total a partir de preço e quantidade e coloca um título nela.","-- Coluna calculada com apelido\nSELECT nome, preco * estoque AS valor_estoque\nFROM produtos;",["Escolha as colunas que entram no cálculo.", "Escreva a operação na lista do SELECT.", "Dê um nome claro com AS."],"Um SELECT com cálculo não atualiza o preço na tabela; para alterar dados é preciso usar UPDATE.","Relatórios de estoque e de faturamento calculam totais direto na consulta.",[16, 17, 18])
],[
lesson('Agregação e grupos', 'Transformar várias linhas em totais, médias e contagens.',
'COUNT conta, SUM soma, AVG calcula média e MAX encontra o maior valor. GROUP BY agrupa linhas por valores iguais; cada grupo produz uma linha de resumo. WHERE filtra registros antes da agregação; HAVING filtra os grupos depois de agregar.',
'Um relatório de vendas por vendedor soma os pedidos de cada pessoa. O total não é o valor de um só pedido.',
`SELECT cidade, COUNT(*) AS total
FROM clientes
GROUP BY cidade;

-- Somente grupos com mais de três pedidos
SELECT cliente_id, SUM(total) AS faturamento
FROM pedidos
GROUP BY cliente_id
HAVING COUNT(*) > 3;`,
['Identifique o campo pelo qual deseja agrupar.','Escolha a função de agregação.','Use HAVING para condições sobre contagens ou somas dos grupos.'],
'Evite misturar colunas sem agregação e sem GROUP BY. WHERE COUNT(*) > 3 não é a forma correta de filtrar grupos.',
'Produzir relatórios de faturamento, contagem de clientes por cidade e análise de preços.',[0,2,3,8,11]),
lesson('Relacionar tabelas com JOIN', 'Combinar clientes e pedidos por chaves relacionadas.',
'Uma chave primária identifica uma linha e uma chave estrangeira referencia outra tabela. JOIN usa ON para estabelecer a relação. INNER JOIN retorna somente correspondências; LEFT JOIN mantém também as linhas da tabela da esquerda sem correspondência e preenche os dados ausentes com NULL.',
'Imagine uma lista de clientes e uma lista de pedidos: você junta as duas pelo código do cliente.',
`SELECT c.nome, p.total
FROM clientes c
INNER JOIN pedidos p ON p.cliente_id = c.id;

-- Inclui clientes sem pedidos
SELECT c.nome, p.total
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id;`,
['Use apelidos curtos para evitar nomes repetitivos.','Relacione a chave primária à chave estrangeira no ON.','Escolha LEFT quando quiser preservar clientes sem pedidos.'],
'Relacionar colunas que não correspondem pode gerar duplicidades ou resultados errados. Um cliente com vários pedidos pode aparecer várias vezes.',
'Cruzar vendas, clientes, estoque e pagamentos em relatórios de sistemas de gestão.',[1,9]),
lesson('Valores ausentes e intervalos', 'Consultar NULL e selecionar valores dentro de faixas.',
'NULL representa uma informação desconhecida ou ausente, não um texto vazio. Use IS NULL ou IS NOT NULL. BETWEEN verifica um intervalo inclusivo, incluindo os dois limites; para datas com horário, intervalos semiabertos podem ser mais adequados.',
'Um telefone não informado em um formulário não equivale ao número zero. Uma faixa de preços inclui valores entre os extremos.',
`SELECT * FROM clientes WHERE email IS NULL;
SELECT * FROM produtos
WHERE preco BETWEEN 10 AND 50;
-- Somente clientes com e-mail conhecido
SELECT * FROM clientes WHERE email IS NOT NULL;`,
['Identifique se o campo pode conter NULL.','Use IS NULL em vez de = NULL.','Em BETWEEN, informe limite inferior, AND e limite superior.'],
'Não compare NULL com =, <> ou a palavra entre aspas. BETWEEN 10 AND 50 inclui 10 e 50.',
'Localizar cadastros incompletos e selecionar produtos por faixa de preço.',[5,6]),
lesson('Estrutura e desempenho', 'Entender como alterações de esquema e índices funcionam.',
'ALTER TABLE modifica a estrutura de uma tabela. DROP TABLE remove a estrutura e os dados. Índices ajudam o banco a localizar registros sem percorrer toda a tabela em certas consultas; eles têm custo de armazenamento e manutenção em escritas.',
'Alterar a estrutura é como adicionar uma coluna a uma planilha; um índice se parece com o índice remissivo de um livro.',
`-- Somente em banco de treino
ALTER TABLE clientes ADD COLUMN telefone TEXT;
CREATE INDEX idx_cliente_email ON clientes (email);

-- Remove a tabela de treino inteira
DROP TABLE temporaria;`,
['Escolha cuidadosamente a tabela e a coluna.','Crie índices quando houver consultas que se beneficiem deles.','Diferencie excluir uma linha de excluir a própria tabela.'],
'Não confunda DROP TABLE com DELETE. Antes de alterações estruturais em produção, revise dependências, migrações e plano de recuperação.',
'Evoluir o banco de dados de um aplicativo e melhorar consultas frequentes.',[4,7,10]),
lesson("Subconsultas","Usar o resultado de uma consulta dentro de outra.","Uma subconsulta é um SELECT entre parênteses dentro de outra consulta. Ela pode devolver um único valor, como uma média, para ser comparado com = ou >, ou uma lista de valores para ser usada com IN. Assim você evita copiar números manualmente e o resultado acompanha os dados atuais.","Primeiro você descobre a nota média da turma e só depois separa quem ficou acima dela.","-- Produtos acima da média\nSELECT * FROM produtos\nWHERE preco > (SELECT AVG(preco) FROM produtos);",["Escreva e entenda a consulta de dentro.", "Verifique se ela devolve um valor ou uma lista.", "Use-a na condição da consulta de fora."],"Comparar com = uma subconsulta que devolve várias linhas causa erro em muitos bancos; para listas, use IN.","Análises de vendas comparam cada item com médias e máximos calculados na hora.",[12, 13, 14]),
lesson("CASE e UNION","Classificar valores e unir resultados de consultas.","CASE cria uma coluna com valores diferentes conforme condições, usando WHEN, THEN, ELSE e END. UNION empilha os resultados de duas consultas com a mesma quantidade de colunas e tipos compatíveis, removendo repetições. UNION ALL mantém todas as linhas e costuma ser mais rápido.","CASE é como colar etiquetas em caixas; UNION é como juntar duas listas de convidados em uma só.","-- Classifica cada produto\nSELECT nome, CASE WHEN preco > 100 THEN 'caro' ELSE 'barato' END AS faixa\nFROM produtos;\n-- Une duas listas\nSELECT cidade FROM clientes\nUNION\nSELECT cidade FROM fornecedores;",["Defina as regras da classificação e o caso restante.", "Feche o CASE com END e dê um apelido.", "No UNION, mantenha as mesmas colunas nas duas consultas."],"Esquecer o END do CASE ou unir consultas com quantidades diferentes de colunas gera erro.","Painéis classificam pedidos por faixa de valor e juntam cadastros de origens diferentes.",[15, 16, 17])
]],
git:[[
lesson('Repositórios e histórico', 'Começar um projeto versionado ou copiar um existente.',
'Git registra alterações em arquivos ao longo do tempo. Um repositório contém o projeto e seu histórico. git init cria um repositório na pasta atual; git clone copia um repositório existente. O histórico permite consultar commits e suas alterações.',
'É como um arquivo de revisões do projeto em que cada versão tem autoria, mensagem e conteúdo.',
`# Para iniciar um projeto novo
git init
# Ou copie um repositório existente
git clone https://github.com/exemplo/projeto.git
# Consulte o histórico
git log --oneline
git show HEAD`,
['Escolha init para projeto novo e clone para projeto existente.','Use git log para ver os commits.','HEAD indica o commit atualmente selecionado.'],
'Não execute git init dentro de uma pasta aleatória sem verificar onde está. git clone cria uma nova pasta por padrão.',
'Criar e manter o histórico de projetos pessoais ou de uma equipe.',[0,4,8,12]),
lesson('Preparar e registrar mudanças', 'Entender área de trabalho, stage e commit.',
'Arquivos modificados estão na área de trabalho. git add envia alterações selecionadas ao stage, a área de preparação. git commit registra o que está preparado. git status mostra o estado atual e git diff mostra diferenças ainda não preparadas.',
'Pense em selecionar fotos para um álbum: editar uma foto não significa que ela já foi incluída no álbum final.',
`git status
git diff
# Prepare apenas este arquivo
git add index.html
# Registre o que está no stage
git commit -m "Ajusta página inicial"`,
['Consulte status e diff antes de adicionar.','Escolha arquivos específicos ou use git add . se quiser tudo da pasta atual.','Escreva uma mensagem que explique o objetivo da mudança.'],
'git commit -m não adiciona todos os arquivos automaticamente. Não inclua senhas, arquivos .env ou alterações sem revisão.',
'Entregar correções pequenas e rastreáveis sem misturar muitas mudanças.',[1,2,3,7,9]),
lesson('Sincronizar com o remoto', 'Enviar e receber commits pela internet.',
'Um remoto é uma referência a outro repositório, como o GitHub. git remote -v mostra seus endereços. git push envia commits locais; git pull busca e integra mudanças remotas na branch atual.',
'O Git local é sua cópia de trabalho e o remoto é a referência compartilhada pela equipe.',
`git remote -v
# Traga e integre as novidades
git pull
# Envie seus commits
git push`,
['Confirme o remoto e a branch antes de enviar.','Traga mudanças da equipe quando necessário.','Envie apenas os commits que deseja compartilhar.'],
'Push não envia arquivos ainda não commitados. Pull pode exigir resolução de conflitos; não ignore mensagens do Git.',
'Publicar alterações do NextCode e colaborar com outros desenvolvedores.',[5,6,10]),
lesson('Navegar pelas branches', 'Selecionar uma linha de trabalho existente.',
'Uma branch é uma referência móvel a um commit. Ela permite separar tarefas enquanto cada uma evolui. git switch seleciona uma branch existente; antes de mudar, confira alterações locais.',
'É como escolher qual versão de trabalho de um documento você está editando, sem precisar duplicar toda a pasta.',
`git status
# Lista as branches locais
git branch
# Seleciona uma branch existente
git switch main`,
['Verifique se há mudanças não salvas.','Liste as branches para confirmar o nome.','Selecione a branch com switch.'],
'Mudar de branch não cria automaticamente uma branch nova. Uma mudança local pode impedir a troca se houver conflito.',
'Alternar entre manutenção de uma versão e desenvolvimento de outra funcionalidade.',[11])
],[
lesson('Branches, merge e exclusão', 'Criar linhas de trabalho e integrar mudanças.',
'git branch nome cria uma branch sem mudar de contexto; git switch -c cria e seleciona. git merge incorpora a branch indicada à atual. Após a integração, git branch -d remove uma branch local de forma segura quando ela está mesclada.',
'Uma equipe cria caminhos separados para login e cadastro, depois reúne as mudanças na versão principal.',
`git branch cadastro
git switch -c login
# Após implementar e criar os commits:
git switch main
git merge login
git branch -d login`,
['Escolha a branch base antes de criar outra.','No merge, a branch atual recebe as mudanças.','Resolva conflitos e só remova a branch quando não precisar dela.'],
'Não use -D para forçar remoção sem conferir. Merge na branch errada pode integrar alterações no destino indesejado.',
'Desenvolver funcionalidades isoladas e integrar após revisão.',[0,1,3,4,8]),
lesson('Stash e trabalho temporário', 'Guardar alterações sem criar um commit definitivo.',
'git stash guarda mudanças rastreadas do stage e da área de trabalho temporariamente. git stash list lista as entradas. git stash pop aplica a entrada mais recente e a remove quando a aplicação dá certo; apply permite mantê-la.',
'É uma gaveta para guardar um trabalho pela metade enquanto você atende uma tarefa urgente.',
`git stash
git stash list
# Trabalhe em outra tarefa
git stash pop`,
['Guarde as mudanças que ainda não estão prontas.','Consulte a lista para saber quais entradas existem.','Retome o trabalho; resolva conflitos se surgirem.'],
'Arquivos novos não rastreados não entram no stash padrão; -u inclui esses arquivos. Stash não substitui backup ou commits compartilhados.',
'Interromper uma tarefa para corrigir um problema urgente em outra branch.',[5,6,11]),
lesson('Desfazer sem perder trabalho', 'Reverter alterações ou retirar arquivos do stage.',
'git revert cria um novo commit que inverte as alterações de um commit anterior, preservando o histórico. git restore --staged retira mudanças do stage sem apagar as edições locais. A opção --staged é importante: restore sem ela pode descartar alterações da área de trabalho.',
'Você pode corrigir um erro registrando uma nova revisão, sem apagar as revisões anteriores.',
`# Retira o arquivo do stage, mas mantém as edições
git restore --staged index.html
# Reverte um commit pelo identificador
git revert a1b2c3d`,
['Identifique se você quer reverter um commit ou apenas mudar a preparação.','Use revert em histórico compartilhado quando apropriado.','Verifique status e diff após a operação.'],
'Evite reset --hard e restore sem --staged se precisa preservar mudanças locais. Revert pode gerar conflitos.',
'Corrigir uma alteração publicada sem reescrever o histórico da equipe.',[2,9]),
lesson('Fetch e upstream', 'Controlar melhor a sincronização de branches.',
'git fetch busca referências remotas sem mesclar à branch atual. A opção -u de git push associa uma branch local à remota correspondente, chamada upstream. Isso permite usar push e pull sem repetir todos os argumentos depois.',
'É como consultar o que mudou na versão compartilhada antes de decidir quando incorporar as novidades.',
`git fetch origin
# Na branch login local, configure seu upstream
git push -u origin login
git status`,
['Busque os commits remotos com fetch.','Confira a branch e o remoto de destino.','Defina upstream no primeiro envio da nova branch.'],
'Fetch não atualiza automaticamente os arquivos da branch atual. Upstream não concede permissão de escrita no remoto.',
'Publicar uma branch de funcionalidade e acompanhar atualizações de outros colaboradores.',[7,10])
]],
python:[[
lesson('Variáveis e conversões', 'Guardar números e textos e converter valores quando necessário.',
'Uma variável é um nome associado a um valor. Python determina o tipo em tempo de execução. int converte valores compatíveis em inteiros; str converte um valor em texto. print mostra valores, e + soma números quando os dois operandos são numéricos.',
'Pense em caixas com etiquetas: idade guarda um número, nome guarda um texto; cada tipo permite operações diferentes.',
`idade = 20
s = "35"
n = int(s)       # texto para inteiro
total = idade + n
texto = str(total)
print(texto)     # 55`,
['Escreva o nome da variável, = e o valor.','Use aspas para textos e não para números inteiros.','Converta antes de somar quando a entrada estiver em texto.'],
'int("abc") gera ValueError. Somar um número e um texto diretamente também não funciona.',
'Ler dados de formulários, calcular valores e construir mensagens de um sistema.',[0,1,5,9,12]),
lesson('Listas', 'Organizar coleções e acessar ou adicionar elementos.',
'Listas são sequências ordenadas e mutáveis escritas com colchetes. O índice do primeiro elemento é 0. len retorna a quantidade de elementos; append acrescenta um item ao final. Alterar uma lista não exige criar outra.',
'Uma lista de compras tem itens em determinada ordem e pode receber um novo produto no final.',
`itens = [7, 8, 9]
print(itens[0])   # primeiro elemento
itens.append(3)
print(len(itens)) # 4
notas = [7, 8, 9]`,
['Use colchetes para criar a lista.','Acesse posições com colchetes e índices.','Chame append para acrescentar e len para contar.'],
'O índice len(itens) fica fora da lista; o último índice positivo é len(itens)-1. append altera a lista e retorna None.',
'Armazenar resultados de uma pesquisa, registros de um arquivo ou valores a processar.',[3,4,8,11]),
lesson('Condições e laços', 'Executar código apenas quando necessário ou repetidamente.',
'if testa uma condição booleana. for percorre uma sequência de itens. As linhas que pertencem ao bloco precisam de indentação consistente; os dois-pontos introduzem o corpo. >= inclui o valor de referência.',
'Uma catraca verifica se uma condição foi atendida; uma rotina verifica cada cadastro da fila.',
`idades = [15, 18, 22]
for idade in idades:
    if idade >= 18:
        print(idade, "maior de idade")
    else:
        print(idade, "menor de idade")`,
['Escreva a condição depois de if e termine com dois-pontos.','Em for, use uma variável para cada elemento.','Indente o corpo dos blocos.'],
'Não confunda =, que atribui, com ==, que compara. Uma indentação errada muda o bloco ou gera erro.',
'Verificar regras de negócio, analisar listas de dados e automatizar tarefas repetitivas.',[7,10]),
lesson('Funções e módulos', 'Reutilizar código e importar ferramentas da biblioteca padrão.',
'Uma função reúne instruções e pode receber parâmetros. def cria a função; return devolve um resultado ao chamador. import carrega um módulo; por exemplo, math oferece ferramentas matemáticas.',
'Uma função é como uma pequena máquina: recebe entradas, realiza uma tarefa e entrega um resultado.',
`import math

def dobro(n):
    return n * 2

print(dobro(5))      # 10
print(math.sqrt(16)) # 4.0`,
['Defina a função com def e parâmetros entre parênteses.','Use return para devolver um valor em vez de apenas imprimir.','Importe módulos antes de usá-los.'],
'Uma função sem return explícito devolve None. Não esqueça os parênteses ao chamar a função.',
'Separar regras de negócio em partes reutilizáveis e usar recursos prontos do Python.',[2,6])
],[
lesson('Compreensões e processamento de listas', 'Transformar, filtrar e calcular dados com menos código.',
'Uma compreensão de lista combina uma expressão com um laço e, opcionalmente, uma condição. sum soma os elementos numéricos; sort ordena a lista no próprio lugar e reverse=True determina ordem decrescente.',
'Imagine processar uma planilha inteira: aplicar uma fórmula a cada linha, selecionar apenas os registros válidos e somar resultados.',
`nums = [1, 2, 3, 4, 5]
quadrados = [n**2 for n in nums]
pares = [n for n in nums if n % 2 == 0]
total = sum(nums)
nums.sort(reverse=True)`,
['Escolha a expressão que será produzida.','Defina a sequência no for e, se necessário, o filtro no if.','Diferencie operações que devolvem valor de métodos que alteram a lista.'],
'Não faça nums = nums.sort(): sort altera a lista e retorna None. Use sorted(nums) para uma nova lista.',
'Tratamento de dados, análise de resultados e automação de relatórios.',[0,4,8,9]),
lesson('Dicionários e conjuntos', 'Organizar dados por chave e eliminar duplicidades.',
'Dicionários armazenam pares chave: valor. get consulta uma chave e permite informar um valor padrão se ela não existir. Conjuntos armazenam elementos únicos e não garantem ordem de apresentação.',
'Um dicionário é parecido com um cadastro de informações por nome; um conjunto é uma lista de presença sem duplicados.',
`produto = {"nome": "Teclado", "preco": 120}
valor = produto.get("preco", 0)
print(produto.get("estoque", 0))
nomes = ["Ana", "Ana", "Bia"]
unicos = set(nomes)`,
['Escolha chaves descritivas e separe chave e valor com dois-pontos.','Prefira get quando a chave pode faltar.','Use set quando importa a unicidade e não a ordem.'],
'Um dicionário vazio é {}; um conjunto vazio é set(). Não acesse diretamente uma chave que talvez não exista sem tratar KeyError.',
'Estruturar resultados de APIs e eliminar entradas duplicadas em listas.',[3,10,11]),
lesson('Arquivos e tratamento de erros', 'Ler arquivos e lidar com falhas sem interromper todo o programa.',
'with cria um contexto que fecha o arquivo ao sair do bloco. try envolve uma operação que pode falhar, e except captura um tipo de exceção específico. ZeroDivisionError ocorre em divisão numérica por zero.',
'Um processo de leitura deve fechar o documento mesmo se houver erro. Um tratamento de falha é como prever um caminho alternativo para continuar.',
`try:
    with open("dados.txt", "r", encoding="utf-8") as f:
        print(f.read())
except FileNotFoundError:
    print("Arquivo não encontrado")

try:
    resultado = 10 / 0
except ZeroDivisionError:
    print("Divisor inválido")`,
['Use with para garantir o fechamento do arquivo.','Escolha o modo r para leitura.','Capture exceções específicas e forneça uma orientação útil.'],
'Evite except genérico que esconde todos os problemas. Verifique caminhos e permissões antes de acessar arquivos reais.',
'Importar arquivos de sistemas, processar relatórios e lidar com entradas inválidas.',[1,2]),
lesson('Textos, lambdas e importações específicas', 'Compor textos e usar pequenas funções em tarefas pontuais.',
'join pertence à string separadora e une strings de uma sequência. lambda cria uma função curta com uma expressão. from módulo import nome permite importar somente um objeto específico, como date de datetime.',
'Como montar uma frase a partir de várias palavras e usar uma calculadora rápida sem construir uma máquina inteira.',
`from datetime import date

nomes = ["Ana", "Bia"]
s = ", ".join(nomes)
f = lambda x: x + 1
print(f(4))       # 5
print(date.today())`,
['Escolha a string que separa os elementos.','Defina parâmetros e expressão de uma lambda.','Use from e import quando precisar de um nome específico.'],
'join exige elementos que sejam strings; converta números antes de juntar. lambda suporta uma expressão, não um bloco de instruções.',
'Formatar relatórios, preparar registros de texto e executar pequenas transformações.',[5,6,7])
]],
js:[[
lesson('Variáveis, tipos e cálculos', 'Declarar valores, escolher const ou let e converter textos.',
'const impede reatribuir a variável, mas não torna automaticamente um objeto imutável. let permite reatribuição. JavaScript possui números, strings e booleanos. Number converte valores compatíveis em números; + soma números, mas também concatena textos.',
'Imagine etiquetas para guardar informações. Algumas etiquetas sempre apontam para o mesmo valor; outras mudam enquanto o programa funciona.',
`const nome = "Ana";
let total = 0;
let ativo = true;
const s = "25";
const n = Number(s);
total = n + 10;
console.log(nome, total, ativo);`,
['Escolha const quando não pretende reatribuir e let quando pretende.','Use aspas para strings e true ou false para booleanos.','Converta dados de entrada antes de operações numéricas.'],
'Number("abc") resulta em NaN. "5" + 2 vira "52", não 7.',
'Calcular preços e pontuações, guardar estados da tela e ler campos de formulários.',[0,3,6,9,11]),
lesson('Arrays e seus métodos', 'Guardar coleções e incluir ou retirar elementos.',
'Um array é uma lista de elementos em uma ordem. length informa a quantidade; push insere no fim, pop remove do fim e unshift insere no início. Esses métodos modificam o array existente.',
'Uma fila de tarefas possui posições, pode ganhar um novo item no início ou no final e permite contar o que falta.',
`const numeros = [10, 20, 30];
numeros.push(5);
numeros.pop();
numeros.unshift(1);
console.log(numeros.length); // 4`,
['Crie arrays usando colchetes.','Escolha o método de acordo com a extremidade a alterar.','Use length sem parênteses: é uma propriedade.'],
'pop de um array vazio devolve undefined. Não use length() nem espere que push devolva o array: ele devolve o novo tamanho.',
'Gerenciar listas de produtos, carrinhos de compra e tarefas na interface.',[2,4,5,8,12]),
lesson('Decisões e comparações', 'Controlar quando uma ação deve acontecer.',
'if executa um bloco quando a condição é verdadeira. === compara sem converter automaticamente os tipos; !== verifica diferença estrita. A condição fica entre parênteses e o bloco entre chaves.',
'Uma regra de acesso decide se o usuário pode entrar: o resultado é verdadeiro ou falso.',
`const idade = 18;
if (idade === 18) {
  console.log("A idade é exatamente 18");
} else {
  console.log("Outro valor");
}`,
['Escreva o teste dentro dos parênteses.','Use === quando precisar comparar valor e tipo.','Abra e feche as chaves corretamente.'],
'Não use = para comparar: ele atribui um valor. "18" === 18 é falso porque os tipos são diferentes.',
'Validar formulários e mostrar mensagens diferentes conforme uma condição.',[7]),
lesson('Objetos e saída no console', 'Acessar propriedades e investigar resultados.',
'Objetos agrupam informações relacionadas usando pares chave: valor. Você lê uma propriedade com objeto.chave ou objeto["chave"]. console.log ajuda a observar valores e acompanhar o que o programa está fazendo.',
'Um objeto é uma ficha de cadastro que agrupa nome, cidade e outros atributos de uma mesma pessoa.',
`const usuario = {
  nome: "Ana",
  cidade: "Recife"
};
console.log(usuario.nome);
console.log(usuario["cidade"]);`,
['Crie o objeto com chaves e valores.','Use o ponto para um nome de propriedade conhecido.','Mostre a variável no console, sem aspas se quiser seu conteúdo.'],
'console.log("usuario.nome") mostra texto literal, não a propriedade. Acessar uma propriedade inexistente retorna undefined se o objeto existir.',
'Inspecionar informações retornadas por APIs e depurar componentes de uma página.',[1,10])
],[
lesson('Transformar e selecionar com arrays', 'Usar map, filter e find para resolver tarefas diferentes.',
'map devolve um novo array transformando cada elemento; filter conserva os elementos cuja condição é verdadeira; find retorna o primeiro elemento que satisfaz o teste, ou undefined. Funções de seta são formas compactas de escrever essas regras.',
'Em uma lista de pedidos, você pode dobrar os valores, selecionar alguns pedidos ou procurar um único pedido específico.',
`const nums = [1, 2, 3, 4];
const dobros = nums.map(n => n * 2);
const pares = nums.filter(n => n % 2 === 0);
const users = [{ id: 1, nome: "Ana" }];
const u = users.find(item => item.id === 1);
const nomes = users.map(item => item.nome);`,
['Defina o que deve acontecer com cada elemento.','Escolha map, filter ou find conforme o retorno desejado.','Considere o caso em que find não encontra nada.'],
'Não use map quando precisar apenas filtrar. Uma arrow function com chaves exige return explícito para devolver o valor.',
'Preparar listas e renderizar resultados de uma consulta na interface.',[0,1,3,11]),
lesson('Desestruturação, spread e valores ausentes', 'Extrair propriedades e combinar dados sem acessos repetitivos.',
'Desestruturação extrai propriedades de um objeto. Spread (...) copia elementos de arrays ou propriedades de objetos de forma superficial. O encadeamento opcional ?. evita falhas em acessos sobre null ou undefined; ?? usa a alternativa somente nesses dois casos.',
'Pegue de uma ficha apenas os campos necessários e combine listas sem perder os elementos originais.',
`const usuario = { nome: "Ana", cidade: "Recife" };
const { nome, cidade } = usuario;
const a = [1, 2], b = [3, 4];
const c = [...a, ...b];
const visitante = null;
const local = visitante?.cidade ?? "desconhecida";`,
['Coloque os nomes das propriedades entre chaves.','Use spread na ordem em que pretende combinar os elementos.','Combine ?. e ?? para tratar dados ausentes.'],
'Spread não faz uma cópia profunda de objetos aninhados. ?? mantém 0, false e string vazia; || pode substituí-los.',
'Manejar respostas de APIs, configurações e estado de aplicações React.',[2,6,10]),
lesson('JSON e operações assíncronas', 'Converter dados e aguardar respostas de rede.',
'JSON é um formato de texto para representar dados. JSON.stringify serializa valores; JSON.parse interpreta texto JSON válido. fetch retorna uma Promise; await aguarda a resposta dentro de uma função async ou contexto permitido. A resposta HTTP e o corpo JSON são etapas distintas.',
'Uma aplicação envia e recebe informações em um envelope de texto. Você precisa abrir esse envelope para usar os dados.',
`const obj = { nome: "Ana" };
const texto = JSON.stringify(obj);
const copia = JSON.parse(texto);

async function buscar(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("Falha HTTP");
  return await r.json();
}`,
['Use stringify para converter um valor em JSON.','Faça parse somente de conteúdo JSON válido.','Aguarde fetch, confira r.ok e leia o corpo da resposta.'],
'fetch não rejeita automaticamente todos os erros HTTP. JSON.parse pode lançar erro quando o texto é inválido; trate falhas de rede e de formato.',
'Consultar APIs, enviar cadastros e sincronizar dados com serviços externos.',[4,5,7]),
lesson('Redução e verificação de coleções', 'Resumir valores ou verificar se algum elemento atende a uma regra.',
'reduce acumula um resultado a partir de cada elemento e um valor inicial. some retorna true se pelo menos um elemento atende à condição. Ambos recebem funções que expressam a regra de cada passo.',
'Somar os produtos de um carrinho é uma redução; procurar se há algum produto sem estoque é uma verificação.',
`const nums = [10, 20, 30];
const total = nums.reduce((acc, n) => acc + n, 0);
const existe = nums.some(n => n > 10);
console.log(total, existe); // 60, true`,
['Use um acumulador e o valor inicial em reduce.','Em some, devolva a condição que cada elemento precisa satisfazer.','Escolha o retorno esperado: número acumulado ou booleano.'],
'reduce sem valor inicial pode falhar com array vazio. some não retorna o item encontrado, mas sim um booleano.',
'Calcular totais, identificar alertas e validar regras em conjuntos de dados.',[8,9])
]],
docker:[[
lesson('Imagens e contêineres', 'Distinguir um pacote de imagem de uma instância em execução.',
'Uma imagem contém arquivos, bibliotecas e instruções para executar uma aplicação. Um contêiner é uma instância dessa imagem, com seu processo e camada gravável. pull baixa imagens; images lista as locais; docker --version consulta a versão do CLI.',
'Uma imagem é como uma receita pronta; cada contêiner é um prato produzido a partir dela.',
`docker --version
docker pull redis
docker images
docker ps -a`,
['Confira se o Docker está instalado.','Baixe a imagem necessária de um registro confiável.','Liste imagens e contêineres separadamente.'],
'Remover uma imagem não é o mesmo que remover um contêiner. ps sem -a não lista contêineres parados.',
'Padronizar ambientes de desenvolvimento sem instalar todas as dependências diretamente no computador.',[0,3,4,12]),
lesson('Executar e publicar portas', 'Criar contêineres, nomeá-los e tornar serviços acessíveis.',
'docker run cria e inicia um contêiner. -d deixa o processo em segundo plano; --name escolhe o nome; -p host:contêiner publica uma porta do host para uma porta interna. O processo da aplicação precisa ouvir a porta correta.',
'Um contêiner parece uma sala de trabalho isolada. A porta publicada é o endereço pelo qual você acessa o serviço.',
`# Só publica no computador local
docker run -d -p 127.0.0.1:8080:80 --name web nginx
# Serviço de cache sem publicar porta
docker run -d --name cache redis`,
['Escolha a imagem e um nome único.','Use -d para deixar a aplicação em segundo plano.','Informe a porta do host antes da porta interna.'],
'8080:80 não é 80:8080. Publicar sem limitar o endereço pode expor o serviço na rede; publique apenas quando necessário.',
'Testar aplicações web e serviços como Redis em ambientes locais.',[1,11]),
lesson('Ciclo de vida e diagnóstico', 'Gerenciar instâncias existentes e investigar problemas.',
'stop para o processo de um contêiner; start inicia um contêiner parado; rm remove sua instância. logs mostra sua saída, inspect fornece detalhes da configuração e stats mostra métricas de consumo de recursos.',
'Imagine um equipamento que pode ser ligado, desligado, examinado e retirado de serviço sem destruir o modelo original.',
`docker ps -a
docker logs web
docker inspect web
docker stats
# Após conferir o serviço
docker stop web
docker start web`,
['Localize o nome ou ID com ps -a.','Consulte logs, inspect e stats antes de concluir o diagnóstico.','Pare ou remova somente o contêiner que você identificou.'],
'start não cria outro contêiner; run cria. Remover um contêiner apaga sua camada gravável, portanto preserve dados importantes em volumes.',
'Investigar um serviço que não inicia, consumo elevado de memória ou falhas de configuração.',[5,6,7,8,9,10]),
lesson('Construir uma imagem', 'Empacotar código em uma imagem reutilizável.',
'Um Dockerfile descreve etapas de criação de uma imagem: FROM escolhe a base, WORKDIR configura a pasta, COPY transfere arquivos e CMD define o comando padrão de execução. docker build recebe um contexto de arquivos; -t define uma etiqueta.',
'É como montar uma caixa de ferramentas que contém tudo de que a aplicação precisa para rodar.',
`# Dockerfile para um app Python de treino
FROM python:3.13-slim
WORKDIR /app
COPY app.py .
CMD ["python", "app.py"]

# No terminal, na pasta do projeto:
# docker build -t meu-app .`,
['Crie um arquivo chamado Dockerfile com as instruções.','Construa a imagem informando etiqueta e contexto.','Execute a imagem criada e confira o comportamento.'],
'Não coloque segredos dentro do Dockerfile ou contexto de build. Use .dockerignore para excluir arquivos desnecessários.',
'Distribuir a mesma versão de uma aplicação em ambientes de teste e produção.',[2])
],[
lesson('Volumes e persistência', 'Separar dados importantes da vida útil do contêiner.',
'Um volume Docker é armazenamento gerenciado separadamente do contêiner. Você pode criar um volume, montá-lo em uma pasta interna e reutilizá-lo em outro contêiner. Volumes não são backups; dados importantes ainda precisam de cópias de segurança.',
'Um contêiner pode ser trocado, mas o armário onde seus arquivos ficam continua existindo.',
`docker volume create dados
docker volume ls
docker run -d --name cache -v dados:/data redis`,
['Crie o volume com um nome claro.','Monte-o na pasta em que a aplicação guarda os dados.','Liste volumes e planeje backups quando necessário.'],
'Não confunda remover um contêiner com apagar um volume. Montar na pasta errada pode deixar dados na camada temporária.',
'Manter dados de bancos, arquivos de aplicativos e caches persistentes.',[0,8]),
lesson('Redes e diagnóstico interativo', 'Conectar serviços e investigar um contêiner em execução.',
'Redes personalizadas permitem comunicação entre contêineres por nome. docker exec executa um comando dentro de um contêiner que já está rodando. A combinação -it permite uma sessão de terminal interativa; sh precisa estar disponível na imagem.',
'Serviços em uma rede são salas que conseguem se comunicar pelo nome, enquanto exec permite entrar temporariamente em uma delas.',
`docker network create app
docker network ls
docker run -d --network app --name cache redis
docker exec -it cache sh`,
['Crie a rede destinada aos serviços relacionados.','Conecte os contêineres à mesma rede.','Use exec com -it quando precisar de um terminal.'],
'localhost dentro do contêiner aponta para ele próprio, não para outro serviço. Não faça alterações permanentes de configuração apenas por exec.',
'Conectar frontend, backend e banco de dados em ambientes de desenvolvimento.',[1,5,9]),
lesson('Docker Compose', 'Administrar vários serviços como um projeto.',
'O arquivo compose.yaml declara serviços, imagens, redes e volumes. docker compose up inicia os serviços; ps mostra o estado; down para e remove contêineres e redes padrão do projeto. A opção -d permite execução em segundo plano.',
'Uma orquestra possui vários instrumentos: o Compose organiza as partes de uma aplicação para que subam juntas.',
`# compose.yaml
services:
  web:
    image: nginx
    ports:
      - "127.0.0.1:8080:80"
  cache:
    image: redis

# No terminal:
# docker compose up -d
# docker compose ps
# docker compose down`,
['Descreva cada serviço no YAML.','Use up -d e confira ps.','Use down quando quiser encerrar o ambiente de teste.'],
'down não é o mesmo que stop; ele remove contêineres. Não acrescente -v se precisar manter os volumes gerenciados.',
'Executar uma aplicação com múltiplos serviços por meio de um único arquivo de configuração.',[2,6,11]),
lesson('Dockerfile e manutenção', 'Organizar caminhos, copiar arquivos e acompanhar logs.',
'WORKDIR define o diretório das instruções seguintes; COPY leva arquivos do contexto para a imagem. logs -f acompanha novas mensagens do contêiner. rmi remove imagens locais quando não há dependências que impeçam a operação.',
'Um pacote de aplicação precisa colocar cada arquivo no lugar certo; os logs ajudam a acompanhar o seu funcionamento depois da instalação.',
`# Trecho de Dockerfile
WORKDIR /app
COPY package.json /app/package.json

# No terminal:
# docker logs -f web
# docker image rm nginx`,
['Use WORKDIR antes de copiar arquivos relativos.','Informe origem e destino em COPY.','Acompanhe logs e identifique imagens sem uso antes de removê-las.'],
'COPY não acessa arquivos fora do contexto de build. Não remova imagens usadas ou importantes sem conferir os contêineres.',
'Otimizar a manutenção de imagens e diagnosticar aplicações que rodam em contêineres.',[3,4,7,10])
]],
ansible:[[
lesson('Inventário e grupos', 'Organizar os servidores alvo antes de automatizá-los.',
'O inventário descreve os hosts e seus grupos; não executa tarefas sozinho. O arquivo hosts.ini pode definir endereços, usuários e grupos. -i indica qual inventário usar, e ansible-inventory permite examinar sua estrutura.',
'Um inventário é uma agenda de equipamentos: você separa servidores web, banco e outros por grupos.',
`# hosts.ini (exemplo local)
[web]
web1 ansible_host=192.0.2.10 ansible_user=ubuntu
web2 ansible_host=192.0.2.11 ansible_user=ubuntu

# No terminal:
# ansible-inventory -i hosts.ini --list
# ansible-inventory -i hosts.ini --graph
# ansible web -i hosts.ini --list-hosts`,
['Declare os grupos e os nomes de host.','Liste o inventário e confira a hierarquia.','Restrinja o alvo ao grupo correto antes de executar tarefas.'],
'Os endereços acima são reservados para documentação. Use apenas hosts de laboratório autorizados; não inclua senhas diretamente no inventário.',
'Organizar dezenas de servidores e aplicar configurações apenas ao grupo desejado.',[4,8,12]),
lesson('Conexão e comandos ad-hoc', 'Verificar acesso e executar tarefas simples de diagnóstico.',
'Comandos ad-hoc usam o CLI ansible. -m seleciona um módulo; -a indica seus argumentos. O módulo ping verifica acesso e execução básica do Ansible, não é o ping ICMP de rede. ansible-doc mostra a documentação de módulos; --version identifica a instalação.',
'Antes de realizar manutenção em vários computadores, confirme se eles respondem e se você está usando a ferramenta certa.',
`ansible --version
ansible all -i hosts.ini -m ping
ansible web -i hosts.ini -a "uptime"
ansible web -i hosts.ini -m command -a "hostname"
ansible-doc ping`,
['Confirme a instalação e o inventário.','Escolha um módulo e seus argumentos.','Execute em um grupo autorizado e observe a resposta de cada host.'],
'Se ping falhar, verifique SSH, credenciais e o interpretador Python remoto quando necessário. Não confunda módulo command com shell: command não interpreta redirecionamentos de shell.',
'Consultar disponibilidade e informações de servidores de forma padronizada.',[0,3,5,9,11]),
lesson('Playbooks e YAML', 'Descrever tarefas reutilizáveis e executá-las em um grupo.',
'Um playbook é um arquivo YAML com uma lista de plays. hosts define os alvos; tasks lista as tarefas, e módulos descrevem o estado desejado. YAML depende de indentação. gather_facts controla a coleta automática de informações sobre os hosts.',
'É como um roteiro de manutenção que pode ser repetido em vários servidores, seguindo a mesma ordem.',
`# site.yml
- hosts: web
  gather_facts: false
  tasks:
    - name: Exibir mensagem de teste
      ansible.builtin.debug:
        msg: "Configuração de treino"

# ansible-playbook -i hosts.ini site.yml`,
['Selecione os hosts no play.','Descreva cada tarefa com um módulo adequado.','Use ansible-playbook para executar o arquivo com o inventário correto.'],
'Não misture tabulações e espaços na indentação. Desativar fatos pode impedir tarefas que dependam dessas variáveis.',
'Documentar e reproduzir configurações sem repetir manualmente todos os comandos.',[1,7,10]),
lesson('Privilégios e validação', 'Conferir a sintaxe e entender o uso de privilégios elevados.',
'become permite que uma tarefa ou play execute com privilégios diferentes, normalmente via sudo em sistemas Linux. --syntax-check verifica a sintaxe, não garante que todos os servidores e módulos funcionarão na prática.',
'Assim como uma operação administrativa exige uma autorização adicional, certas tarefas em servidores precisam de privilégio elevado.',
`# Trecho de playbook
- hosts: web
  become: true
  tasks:
    - name: Consultar um arquivo de sistema
      ansible.builtin.stat:
        path: /etc/hosts

# Verifique o YAML sem executar:
# ansible-playbook site.yml --syntax-check`,
['Ative become apenas quando a tarefa precisar.','Valide a sintaxe antes de executar.','Confira permissões e teste em um ambiente controlado.'],
'become não fornece senha automaticamente nem substitui autorização no servidor. Um playbook com sintaxe válida ainda pode falhar na execução.',
'Preparar automações administrativas e validar arquivos antes de aplicar mudanças.',[2,6])
],[
lesson('Roles e coleções', 'Reutilizar automações organizadas em componentes.',
'Uma role agrupa tarefas, templates, handlers e variáveis de uma mesma responsabilidade. Uma coleção distribui módulos, plugins, roles e outros conteúdos com um nome como community.docker. ansible-galaxy instala coleções e inicializa roles.',
'Em vez de reescrever uma receita de instalação em cada projeto, você guarda a receita numa biblioteca organizada.',
`ansible-galaxy role init webserver
ansible-galaxy collection install community.docker

# Exemplo de estrutura:
# webserver/tasks/main.yml
# webserver/defaults/main.yml
# webserver/handlers/main.yml`,
['Separe cada responsabilidade em uma role.','Revise e instale coleções necessárias de fontes confiáveis.','Declare e reutilize as roles nos playbooks.'],
'Uma coleção não instala automaticamente todos os programas externos exigidos pelos seus módulos. Revise suas dependências.',
'Padronizar tarefas de configuração de servidores e manter automações reutilizáveis.',[0,5]),
lesson('Ansible Vault', 'Proteger arquivos que contêm informações sensíveis.',
'Vault criptografa arquivos em repouso. create cria um arquivo protegido; encrypt protege um existente; edit abre uma edição temporária; decrypt remove a proteção. A senha do Vault é necessária para acessar as informações. Nunca registre essa senha junto aos arquivos.',
'É como guardar informações sigilosas em um cofre: você pode ler e alterar com a chave, sem expor o conteúdo permanentemente.',
`ansible-vault create config-vault.yml
ansible-vault encrypt segredos.yml
ansible-vault edit segredos.yml
# Use somente se precisar deixar o arquivo em texto aberto:
# ansible-vault decrypt segredos.yml`,
['Crie ou criptografe arquivos de segredos.','Use edit para alterá-los mantendo a proteção.','Controle o acesso à senha e evite imprimir valores sigilosos.'],
'decrypt deixa o arquivo em texto aberto. Vault não protege automaticamente dados exibidos em logs ou em memória.',
'Gerenciar credenciais de automação sem armazenar configurações sensíveis em texto aberto.',[1,3,4,11]),
lesson('Simulação, tarefas e tags', 'Conferir o escopo de execução antes de aplicar mudanças.',
'--check ativa o modo de simulação quando os módulos o suportam; --list-tasks mostra tarefas selecionadas; --list-tags lista tags. Tags permitem escolher conjuntos de tarefas, mas algumas tags especiais e inclusões dinâmicas podem alterar esse comportamento.',
'Antes de apertar o botão de uma automação, confira quais etapas serão executadas e quais alterações são previstas.',
`ansible-playbook site.yml --list-tasks
ansible-playbook site.yml --list-tags
ansible-playbook -i hosts.ini site.yml --check
ansible-playbook site.yml --tags deploy`,
['Liste tarefas e tags antes de executar.','Simule alterações com check quando possível.','Use tags para executar só o conjunto desejado.'],
'Check mode não é uma garantia universal de ausência de efeitos; depende do módulo e do playbook. Alguns módulos não conseguem simular tudo.',
'Reduzir riscos antes de executar automações em vários ambientes.',[2,6,8,9]),
lesson('Limites e autenticação administrativa', 'Executar tarefas em um subconjunto específico com acesso adequado.',
'--limit restringe os hosts que o playbook já seleciona. --ask-become-pass (ou -K) solicita a senha de escalonamento de privilégios. Essa senha pode ser diferente da senha de conexão SSH e não deve ficar exposta na linha de comando.',
'Em uma manutenção em lote, você pode começar com apenas um servidor para verificar o efeito antes de ampliar o alcance.',
`# Restrinja a execução ao host de teste
ansible-playbook -i hosts.ini site.yml --limit web1
# Solicite a senha de become quando necessário
ansible-playbook site.yml --ask-become-pass`,
['Confirme o inventário e os hosts alvo.','Use --limit para reduzir o escopo.','Solicite a credencial administrativa quando o acesso exigir e confirme os resultados.'],
'--limit não seleciona hosts fora do playbook. Pedir a senha não ativa become sozinho se o playbook não o utiliza.',
'Realizar testes graduais e manutenção administrada em ambientes autorizados.',[7,10])
]],
terraform:[[
lesson('Infraestrutura como código e inicialização', 'Entender providers, arquivos de configuração e o ambiente de trabalho.',
'Terraform descreve infraestrutura desejada em arquivos HCL. Um provider é o plugin que conversa com um serviço ou sistema. terraform init prepara o diretório e instala os providers necessários. terraform providers mostra as dependências; terraform version identifica o CLI.',
'Em vez de montar a infraestrutura manualmente toda vez, você mantém uma planta que pode ser revisada e reaplicada.',
`# main.tf: recurso de treino, sem nuvem
resource "local_file" "ola" {
  filename = "ola.txt"
  content  = "Olá, Terraform!"
}

# No terminal:
# terraform version
# terraform init
# terraform providers`,
['Defina o recurso desejado em um arquivo .tf.','Inicialize o diretório para instalar as dependências.','Confira os providers e mantenha suas versões controladas.'],
'init não cria a infraestrutura. Mesmo exemplos locais podem baixar providers externos; use fontes confiáveis.',
'Versionar infraestrutura com Git e preparar ambientes de desenvolvimento reproduzíveis.',[0,6,8]),
lesson('Ciclo de planejamento e aplicação', 'Diferenciar previsão, execução e destruição.',
'terraform plan compara o estado e a configuração para mostrar ações previstas. apply executa as mudanças conforme o plano. destroy planeja e aplica a remoção dos recursos gerenciados. Execute operações de alteração somente após revisar o ambiente e o impacto.',
'É como conferir um projeto de reforma antes de autorizar a execução. Destruir é uma operação separada, não uma etapa obrigatória.',
`# Em um diretório de treino já inicializado
terraform plan
# Após revisar e confirmar o plano:
terraform apply
# Para remover recursos do exercício, após revisar:
# terraform destroy`,
['Leia o plano e identifique criações, alterações e remoções.','Aplique após aprovação e verifique o resultado.','Use destroy apenas quando a remoção for realmente desejada.'],
'Aplicar ou destruir pode afetar recursos reais e gerar custos. Prefira recursos locais e ambientes de teste para praticar.',
'Implantar recursos controlados e revisar mudanças antes que elas afetem um ambiente.',[1,2,5]),
lesson('Formatação, validação e console', 'Encontrar problemas no código antes de aplicar.',
'terraform fmt padroniza a formatação. fmt -check verifica sem reescrever. terraform validate analisa sintaxe e consistência da configuração inicializada. terraform console permite avaliar expressões HCL de forma interativa.',
'É como revisar um texto antes de publicar, além de usar uma calculadora para testar pequenas fórmulas.',
`terraform fmt
terraform fmt -check
terraform validate
terraform console
# No console, experimente:
# length(["a", "b", "c"])`,
['Formate os arquivos para facilitar revisão.','Inicialize o diretório e valide a configuração.','Use console para testar expressões e saia quando terminar.'],
'validate não garante que a aplicação será bem-sucedida; permissões ou condições do serviço podem causar falhas depois.',
'Verificações automatizadas de qualidade do código de infraestrutura.',[3,4,11,12]),
lesson('Outputs e workspaces', 'Consultar resultados e identificar o ambiente de estado ativo.',
'Outputs expõem valores calculados da infraestrutura, como um endereço ou o nome de um arquivo. Workspaces do CLI permitem manter estados separados numa mesma configuração. workspace list indica os disponíveis; workspace show identifica o selecionado.',
'Um projeto pode ter várias fichas de acompanhamento; cada uma registra um conjunto distinto de recursos.',
`# Em outputs.tf
output "caminho" {
  value = local_file.ola.filename
}

# No terminal:
# terraform output
# terraform workspace list
# terraform workspace show`,
['Defina outputs úteis sem expor segredos.','Confira a lista de workspaces e o workspace ativo.','Valide o ambiente antes de planejar ou aplicar.'],
'Workspaces não garantem isolamento de segurança ou de contas por si só. Outputs podem conter informações sensíveis.',
'Consultar resultados da infraestrutura e identificar o ambiente antes de executar mudanças.',[7,9,10])
],[
lesson('State, recursos existentes e consulta JSON', 'Entender a ligação entre configuração e recursos reais.',
'O state associa endereços Terraform aos recursos gerenciados. state list lista endereços e state show exibe atributos. import conecta um recurso existente a um endereço configurado; não cria o recurso externo. show -json fornece uma representação estruturada.',
'É como um inventário que relaciona os nomes escritos na planta ao equipamento realmente instalado.',
`terraform state list
terraform state show local_file.ola
terraform show -json
# Com configuração e provider AWS já preparados:
# terraform import aws_s3_bucket.site meu-site`,
['Identifique o endereço do recurso e o estado correto.','Ao importar, prepare a configuração e confirme o identificador externo.','Revise um novo plano após a importação.'],
'Não edite o state manualmente nem o envie a um repositório público. A saída JSON pode expor dados sensíveis.',
'Incorporar recursos existentes ao gerenciamento versionado e investigar divergências de estado.',[0,6,7,9]),
lesson('Planos salvos e execução controlada', 'Revisar um plano e aplicar a versão planejada.',
'plan -out salva um plano que pode ser aplicado posteriormente com apply arquivo. plan -destroy prevê a destruição sem executá-la. apply -auto-approve elimina a confirmação interativa para planos gerados no apply, por isso exige controles adicionais.',
'É como aprovar uma ordem de serviço escrita e pedir que a execução siga exatamente o documento revisado.',
`# Ambiente local de teste
terraform plan -out=plano.tfplan
# Após revisar:
terraform apply plano.tfplan
# Simulação de remoção, sem aplicar:
terraform plan -destroy`,
['Gere e proteja o arquivo de plano.','Revise o impacto e confirme o ambiente de execução.','Aplique o arquivo aprovado quando estiver pronto.'],
'Planos podem ficar obsoletos e conter informações sensíveis. Não use auto-approve como padrão em ambientes reais.',
'Automatizar pipelines com revisão de planos e controle de mudanças.',[1,3,8,11]),
lesson('Variáveis e outputs estruturados', 'Parametrizar configurações e consultar resultados para automação.',
'variable define parâmetros que podem receber valores padrão. Use var.nome para referenciá-los. output -json apresenta as saídas de forma que outros programas possam interpretá-las. Valores sensíveis exigem proteção mesmo quando marcados como sensitive.',
'Uma mesma receita pode receber ingredientes diferentes; as variáveis são os parâmetros que deixam o projeto reaproveitável.',
`variable "regiao" {
  type    = string
  default = "sa-east-1"
}

output "regiao_escolhida" {
  value = var.regiao
}

# No terminal:
# terraform output -json`,
['Defina nome, tipo e valor padrão quando adequado.','Referencie a variável com var.','Escolha outputs úteis para integração com outras ferramentas.'],
'Não coloque chaves ou senhas diretamente nos defaults ou no Git. A saída JSON pode revelar outputs sensíveis.',
'Reutilizar infraestrutura em configurações diferentes e integrar valores de saída a outros sistemas.',[2,10]),
lesson('Criar e selecionar workspaces', 'Separar instâncias de estado e conferir o alvo das operações.',
'terraform workspace new cria e seleciona um workspace. workspace select muda para um existente. A configuração continua a mesma, mas o estado é distinto por workspace quando o backend oferece suporte. Isso não substitui a separação adequada de contas, credenciais ou backends.',
'Você usa o mesmo modelo de inventário para acompanhar dois ambientes, mantendo registros separados.',
`terraform workspace new dev
terraform workspace list
terraform workspace show
# Volte a um workspace existente
terraform workspace select default
# Selecione dev novamente
terraform workspace select dev`,
['Crie um workspace para o exercício.','Confira o nome ativo antes de operar.','Selecione o workspace existente quando precisar retomá-lo.'],
'Não confunda criar workspace com criar automaticamente toda a infraestrutura. O workspace escolhido controla qual estado será usado.',
'Testar variações de uma infraestrutura e manter registros separados em ambientes de desenvolvimento.',[4,5])
]]
};
