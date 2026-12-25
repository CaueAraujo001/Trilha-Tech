import { limpar } from "../utils/validator";
export type Lesson = [string, string, string];
export interface Technology {nome:string; cor:string; sobre:string; n:Lesson[][]}
export interface AnswerPattern {flags:string; test:(input:string)=>boolean}
export type Question = [string, AnswerPattern, string, string?];
export const T: Record<string, Technology> ={
sql:{nome:"SQL",cor:"#1d63d8",sobre:"A linguagem para consultar e alterar bancos de dados.",n:[[
["Consultar dados","SELECT escolhe as colunas e FROM indica a tabela.",`SELECT nome, email
FROM clientes;`],
["Filtrar e ordenar","WHERE filtra as linhas e ORDER BY ordena o resultado.",`SELECT nome, idade
FROM clientes
WHERE idade >= 18
ORDER BY nome;`],
["Inserir, atualizar e apagar","Cuidado: UPDATE ou DELETE sem WHERE afeta a tabela inteira.",`INSERT INTO clientes (nome, idade) VALUES ('Ana', 30);
UPDATE clientes SET idade = 31 WHERE nome = 'Ana';
DELETE FROM clientes WHERE nome = 'Ana';`]],[
["Juntar tabelas","JOIN combina linhas relacionadas. LEFT JOIN mantém também quem não tem par.",`SELECT c.nome, p.total
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id;`],
["Agrupar","GROUP BY resume os dados e HAVING filtra os grupos.",`SELECT cliente_id, SUM(total) AS gasto
FROM pedidos
GROUP BY cliente_id
HAVING SUM(total) > 500;`],
["CTE e índice","WITH organiza consultas longas. Índices aceleram buscas frequentes.",`CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);

WITH grandes AS (
  SELECT * FROM pedidos WHERE total > 1000
)
SELECT COUNT(*) FROM grandes;`]]]},
git:{nome:"Git",cor:"#c2410c",sobre:"Controle de versão: guarda o histórico do seu projeto.",n:[[
["Começar um repositório","Crie um novo ou copie um que já existe.",`git init
git clone https://github.com/usuario/projeto.git`],
["Salvar mudanças","add prepara os arquivos e commit registra uma versão.",`git status
git add .
git commit -m "Adiciona tela de login"`],
["Sincronizar","pull traz as novidades do servidor e push envia as suas.",`git pull
git push
git log --oneline`]],[
["Trabalhar com branches","Desenvolva em paralelo e una quando estiver pronto.",`git switch -c nova-funcao
# faça seus commits
git switch main
git merge nova-funcao`],
["Guardar trabalho pela metade","stash separa as mudanças sem criar um commit.",`git stash
git switch main
git switch -
git stash pop`],
["Desfazer com segurança","revert cria um commit que anula outro. reset --hard apaga trabalho, use com cautela.",`git revert a1b2c3d
git restore arquivo.txt   # descarta a edição local
git reset --soft HEAD~1   # desfaz o commit, mantém os arquivos`]]]},
python:{nome:"Python",cor:"#0f766e",sobre:"Linguagem de leitura fácil, usada em automação, dados e web.",n:[[
["Variáveis","Não é preciso declarar o tipo.",`nome = "Ana"
idade = 25
print(f"{nome} tem {idade} anos")`],
["Decisões e repetições","A indentação define os blocos.",`for n in range(1, 6):
    if n % 2 == 0:
        print(n, "é par")
    else:
        print(n, "é ímpar")`],
["Funções","Agrupam um código para reutilizar.",`def somar(a, b):
    return a + b

print(somar(2, 3))`]],[
["Compreensão de listas","Cria listas em uma linha.",`quadrados = [n * n for n in range(10) if n % 2 == 0]`],
["Classes","dataclass reduz o código repetitivo.",`from dataclasses import dataclass

@dataclass
class Produto:
    nome: str
    preco: float`],
["Arquivos e erros","with fecha o arquivo e except trata a falha.",`try:
    with open("dados.txt", encoding="utf-8") as f:
        print(f.read())
except FileNotFoundError:
    print("Arquivo não encontrado")`]]]},
js:{nome:"JavaScript",cor:"#8a6100",sobre:"A linguagem da web, no navegador e no servidor (Node.js).",n:[[
["Variáveis","Use const por padrão e let quando o valor mudar.",`const nome = "Ana";
let pontos = 0;
pontos += 10;
console.log(nome, pontos);`],
["Funções","Há a forma tradicional e a arrow function.",`function somar(a, b) { return a + b; }
const dobrar = x => x * 2;`],
["Listas e repetição","Arrays guardam vários valores.",`const frutas = ["uva", "manga"];
frutas.push("caju");
for (const f of frutas) console.log(f);`]],[
["map, filter e reduce","Transformam listas sem alterar a original.",`const total = [10, 25, 40]
  .filter(v => v > 15)
  .map(v => v * 2)
  .reduce((soma, v) => soma + v, 0); // 130`],
["Código assíncrono","await espera uma resposta sem travar a página.",`async function buscar() {
  const r = await fetch("https://api.github.com/users/octocat");
  if (!r.ok) throw new Error(r.status);
  return r.json();
}`],
["Desestruturação","Extrai valores de objetos e listas.",`const usuario = { nome: "Ana", cidade: "Manaus" };
const { nome, cidade } = usuario;
const copia = { ...usuario, ativo: true };`]]]},
docker:{nome:"Docker",cor:"#0369a1",sobre:"Empacota a aplicação em contêineres que rodam igual em qualquer máquina.",n:[[
["Primeiro contêiner","Baixa a imagem e a executa. Abra localhost:8080.",`docker run -d -p 8080:80 --name web nginx`],
["Gerenciar contêineres","Liste, veja os logs, pare e remova.",`docker ps -a
docker logs web
docker stop web
docker rm web`],
["Criar sua imagem","Salve como Dockerfile e faça o build.",`FROM python:3.13-slim
WORKDIR /app
COPY . .
CMD ["python", "app.py"]

# no terminal:
docker build -t meu-app .
docker run meu-app`]],[
["Volumes","Mantêm os dados mesmo se o contêiner for removido.",`docker volume create dados
docker run -d -e POSTGRES_PASSWORD=troque-isto \\
  -v dados:/var/lib/postgresql/data postgres:17`],
["Redes","Contêineres na mesma rede se encontram pelo nome.",`docker network create minha-rede
docker run -d --network minha-rede --name cache redis`],
["Docker Compose","Sobe vários serviços com um arquivo compose.yaml.",`services:
  web:
    build: .
    ports: ["8000:8000"]
  cache:
    image: redis

# docker compose up -d`]]]},
ansible:{nome:"Ansible",cor:"#b91c1c",sobre:"Automatiza a configuração de servidores via SSH.",n:[[
["Inventário","O arquivo hosts.ini lista os servidores.",`[web]
192.168.0.10 ansible_user=ubuntu`],
["Testar a conexão","Comandos ad-hoc executam uma tarefa rápida.",`ansible all -i hosts.ini -m ping
ansible web -i hosts.ini -a "uptime"`],
["Primeiro playbook","Um arquivo YAML descreve o estado desejado.",`- hosts: web
  become: true
  tasks:
    - name: Instalar nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

# ansible-playbook -i hosts.ini site.yml`]],[
["Variáveis e templates","Templates Jinja2 geram arquivos a partir de variáveis.",`  vars:
    porta: 8080
  tasks:
    - ansible.builtin.template:
        src: site.conf.j2
        dest: /etc/nginx/conf.d/site.conf`],
["Handlers","Rodam apenas quando uma tarefa notifica uma mudança.",`      notify: Recarregar nginx
  handlers:
    - name: Recarregar nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded`],
["Roles e Vault","Roles organizam o projeto e o Vault criptografa segredos.",`ansible-galaxy init roles/webserver
ansible-vault encrypt group_vars/all/segredos.yml
ansible-playbook -i hosts.ini site.yml --ask-vault-pass`]]]},
terraform:{nome:"Terraform",cor:"#6d28d9",sobre:"Cria infraestrutura a partir de código.",n:[[
["Primeiro recurso","Em main.tf. Este exemplo cria um arquivo local, sem precisar de nuvem.",`resource "local_file" "ola" {
  filename = "ola.txt"
  content  = "Olá, Terraform!"
}`],
["Ciclo básico","Sempre leia o plano antes de aplicar.",`terraform init
terraform plan
terraform apply
terraform destroy`],
["Variáveis","Deixam o código reutilizável.",`variable "mensagem" {
  type    = string
  default = "Olá"
}
# use como: content = var.mensagem`]],[
["Outputs e state","O state registra o que foi criado. Não o envie ao Git.",`output "caminho" {
  value = local_file.ola.filename
}

# terraform state list`],
["Módulos","Reaproveitam blocos de infraestrutura.",`module "rede" {
  source = "./modules/rede"
  nome   = "producao"
}`],
["for_each e backend remoto","Crie vários recursos e compartilhe o state com a equipe.",`terraform {
  backend "s3" {
    bucket       = "meu-state"
    key          = "app/terraform.tfstate"
    region       = "sa-east-1"
    use_lockfile = true
  }
}

resource "local_file" "varios" {
  for_each = toset(["a", "b"])
  filename = each.key
  content  = each.key
}`]]]}};

// Cada questão: [enunciado, padrão aceito, resposta modelo]
export const Q: Record<string, Question[][]> ={
sql:[[
['Liste o nome e o email de todos os registros da tabela clientes.',/^select (nome,email|email,nome) from clientes$/i,'SELECT nome, email FROM clientes;'],
['Mostre todas as colunas dos produtos com preco maior que 100.',/^select\*from produtos where preco>100$/i,'SELECT * FROM produtos WHERE preco > 100;'],
['Apague da tabela clientes somente o registro de id 5.',/^delete from clientes where id=5$/i,'DELETE FROM clientes WHERE id = 5;']],[
['Conte os clientes de cada cidade. Mostre cidade e a contagem com o nome total.',/^select cidade,count\((\*|id|1)\)(as )?total from clientes group by cidade$/i,'SELECT cidade, COUNT(*) AS total FROM clientes GROUP BY cidade;'],
['Mostre c.nome e p.total apenas de clientes com pedido. Use os apelidos c (clientes) e p (pedidos); pedidos.cliente_id aponta para clientes.id.',/^select c\.nome,p\.total from clientes( as)? c (inner )?join pedidos( as)? p on (p\.cliente_id=c\.id|c\.id=p\.cliente_id)$/i,'SELECT c.nome, p.total FROM clientes c JOIN pedidos p ON p.cliente_id = c.id;'],
['Na tabela pedidos, liste os cliente_id que têm mais de 3 pedidos.',/^select cliente_id from pedidos group by cliente_id having count\((\*|id|1)\)>3$/i,'SELECT cliente_id FROM pedidos GROUP BY cliente_id HAVING COUNT(*) > 3;']]],
git:[[
['Inicie um repositório na pasta atual.',/^git init( \.)?$/,'git init'],
['Prepare todos os arquivos modificados e novos para o commit.',/^git add (\.|-A|--all)$/,'git add .'],
['Faça um commit com a mensagem "primeira versão".',/^git commit (-m|--message)[ =]?"[Pp]rimeira vers[ãa]o"$/,'git commit -m "primeira versão"']],[
['Crie a branch login e já mude para ela.',/^git (switch (-c|--create)|checkout -b) login$/,'git switch -c login'],
['Você está na main. Traga para ela o trabalho da branch login.',/^git merge login$/,'git merge login'],
['Desfaça o commit a1b2c3d criando um novo commit, sem apagar o histórico.',/^git revert (--no-edit )?a1b2c3d$/,'git revert a1b2c3d']]],
python:[[
['Crie a variável idade com o valor 20.',/^idade=20$/,'idade = 20'],
['Mostre na tela o texto: Olá, mundo',/^print\("[Oo]lá, ?[Mm]undo!?"\)$/,'print("Olá, mundo")'],
['Em uma linha, defina a função dobro(n), que retorna n vezes 2.',/^def dobro\(n\): ?return (n\*2|2\*n)$/,'def dobro(n): return n * 2']],[
['Com compreensão de lista, crie q com os quadrados de 0 a 9.',/^q=\[(\w+)(\*\*2|\*\1) for \1 in range\((0,)?10\)\]$/,'q = [n**2 for n in range(10)]'],
['Escreva só a linha que abre dados.txt para leitura como f, usando with.',/^with open\("dados\.txt"(,"r")?(,encoding="utf-8")?\)as f:$/,'with open("dados.txt") as f:'],
['Escreva só a linha do except que captura divisão por zero.',/^except ZeroDivisionError( as \w+)?:$/,'except ZeroDivisionError:']]],
js:[[
['Declare a constante nome com o valor "Ana".',/^const nome="Ana"$/,'const nome = "Ana";'],
['Mostre a variável nome no console.',/^console\.log\(nome\)$/,'console.log(nome);'],
['Adicione o número 5 ao final do array numeros.',/^numeros\.push\(5\)$/,'numeros.push(5);']],[
['Crie a constante dobros usando map e arrow function para dobrar cada item de nums.',/^const dobros=nums\.map\(\(?(\w+)\)?=>(\1\*2|2\*\1)\)$/,'const dobros = nums.map(n => n * 2);'],
['Crie a constante pares apenas com os números pares de nums.',/^const pares=nums\.filter\(\(?(\w+)\)?=>\1 ?% ?2={2,3}0\)$/,'const pares = nums.filter(n => n % 2 === 0);'],
['Em uma linha, extraia nome e cidade do objeto usuario para constantes.',/^const\{(nome,cidade|cidade,nome)\}=usuario$/,'const { nome, cidade } = usuario;']]],
docker:[[
['Liste todos os contêineres, inclusive os parados.',/^docker (ps|container ls) (-a|--all)$/,'docker ps -a'],
['Rode o nginx em segundo plano, ligando a porta 8080 do computador à 80 do contêiner.',/^docker (container )?run ((-d|--detach) (-p|--publish) ?8080:80|(-p|--publish) ?8080:80 (-d|--detach)) nginx(:latest)?$/,'docker run -d -p 8080:80 nginx'],
['Construa a imagem meu-app com o Dockerfile da pasta atual.',/^docker (image )?build ((-t|--tag) ?meu-app(:latest)? \.|\. (-t|--tag) ?meu-app(:latest)?)$/,'docker build -t meu-app .']],[
['Crie um volume chamado dados.',/^docker volume create dados$/,'docker volume create dados'],
['Abra um terminal sh interativo no contêiner web, que já está rodando.',/^docker (container )?exec (-it|-ti|-i -t) web (\/bin\/)?sh$/,'docker exec -it web sh'],
['Suba os serviços do compose.yaml em segundo plano.',/^docker[ -]compose up (-d|--detach)$/,'docker compose up -d']]],
ansible:[[
['Use o módulo ping para testar todos os servidores do inventário hosts.ini.',/^ansible all (-i ?hosts\.ini -m ping|-m ping -i ?hosts\.ini)$/,'ansible all -i hosts.ini -m ping'],
['Execute o playbook site.yml usando o inventário hosts.ini.',/^ansible-playbook (-i ?hosts\.ini site\.yml|site\.yml -i ?hosts\.ini)$/,'ansible-playbook -i hosts.ini site.yml'],
['Em um playbook, escreva a linha que ativa privilégios de administrador.',/^become: (true|yes)$/,'become: true']],[
['Crie a estrutura de uma role chamada webserver.',/^ansible-galaxy (role )?init webserver$/,'ansible-galaxy init webserver'],
['Criptografe o arquivo segredos.yml.',/^ansible-vault encrypt segredos\.yml$/,'ansible-vault encrypt segredos.yml'],
['Simule o site.yml com o inventário hosts.ini, sem alterar os servidores.',/^ansible-playbook(?=.* (--check|-C)( |$))(?=.* site\.yml)(?=.* -i ?hosts\.ini)( --check| -C| --diff| -i ?hosts\.ini| site\.yml)+$/,'ansible-playbook -i hosts.ini site.yml --check']]],
terraform:[[
['Prepare o diretório e baixe os providers.',/^terraform init$/,'terraform init'],
['Veja o que seria alterado, sem aplicar nada.',/^terraform plan$/,'terraform plan'],
['Destrua a infraestrutura criada por este projeto.',/^terraform (destroy|apply -destroy)$/,'terraform destroy']],[
['Liste os recursos registrados no state.',/^terraform state list$/,'terraform state list'],
['Gere o plano e salve no arquivo plano.tfplan.',/^terraform plan -out[ =]?plano\.tfplan$/,'terraform plan -out=plano.tfplan'],
['Declare a variável regiao com valor padrão "sa-east-1".',/^variable "regiao"\{(type=string )?default="sa-east-1"\}$/,'variable "regiao" { default = "sa-east-1" }']]]};

const MAIS: Record<string, [string,string][][]> ={
sql:[[
['Liste as cidades da tabela clientes sem repetir.','SELECT DISTINCT cidade FROM clientes'],
['Conte todas as linhas da tabela pedidos.','SELECT COUNT(*) FROM pedidos'],
['Liste todas as colunas de produtos, do preco maior para o menor.','SELECT * FROM produtos ORDER BY preco DESC'],
['Liste todas as colunas de clientes cujo nome começa com A.',"SELECT * FROM clientes WHERE nome LIKE 'A%'"],
['Mostre todas as colunas dos 5 primeiros registros de produtos (use LIMIT).','SELECT * FROM produtos LIMIT 5']],[
['Calcule a média da coluna preco de produtos.','SELECT AVG(preco) FROM produtos'],
['Adicione à tabela clientes a coluna telefone do tipo TEXT.','ALTER TABLE clientes ADD COLUMN telefone TEXT¦ALTER TABLE clientes ADD telefone TEXT'],
['Liste todas as colunas de clientes sem email (nulo).','SELECT * FROM clientes WHERE email IS NULL'],
['Liste todas as colunas de produtos com preco entre 10 e 50 (use BETWEEN).','SELECT * FROM produtos WHERE preco BETWEEN 10 AND 50'],
['Apague a tabela temporaria.','DROP TABLE temporaria']]],
git:[[
['Veja o estado dos arquivos.','git status'],['Veja o histórico resumido, um commit por linha.','git log --oneline'],
['Envie seus commits ao remoto.','git push'],['Baixe e integre as novidades do remoto.','git pull'],
['Mostre as mudanças ainda não adicionadas ao stage.','git diff']],[
['Liste as branches locais.','git branch'],['Apague a branch login, já mesclada.','git branch -d login¦git branch --delete login'],
['Guarde temporariamente as mudanças não commitadas.','git stash¦git stash push'],['Recupere o último stash e remova-o da pilha.','git stash pop'],
['Baixe as novidades do remoto sem mesclar.','git fetch¦git fetch origin']]],
python:[[
['Mostre o tamanho da lista itens na tela.','print(len(itens))'],['Adicione 3 ao final da lista itens.','itens.append(3)'],
['Converta o texto s em inteiro e guarde em n.','n = int(s)'],['Importe o módulo math.','import math'],
['Escreva só a linha de um for que percorre a lista itens com a variável item.','for item in itens:']],[
['Crie o dicionário d com a chave "a" valendo 1.',"d = {'a': 1}"],['Ordene a lista itens no próprio lugar, em ordem decrescente.','itens.sort(reverse=True)'],
['Crie s juntando os textos da lista nomes com vírgula (sem espaço).',"s = ','.join(nomes)"],['Do módulo datetime, importe date.','from datetime import date'],
['Crie f, uma lambda que soma 1 a x.','f = lambda x: x + 1¦f = lambda x:x+1']]],
js:[[
['Declare a variável total, que poderá mudar, valendo 0.','let total = 0'],['Mostre no console o tamanho do array itens.','console.log(itens.length)'],
['Remova o último item do array itens.','itens.pop()'],['Converta o texto s em número usando Number e guarde na constante n.','const n = Number(s)'],
['Escreva só a condição inicial de um if: x estritamente igual a 10, abrindo a chave.','if (x === 10) {']],[
['Crie a constante u, o usuário de users com id igual a 1, usando find e o parâmetro u.','const u = users.find(u => u.id === 1)¦const u = users.find((u) => u.id === 1)'],
['Crie a constante texto com o objeto obj convertido em JSON.','const texto = JSON.stringify(obj)'],['Crie a constante obj a partir do JSON em texto.','const obj = JSON.parse(texto)'],
['Crie a constante c juntando os arrays a e b com spread.','const c = [...a, ...b]'],['Aguarde fetch(url) e guarde na constante r.','const r = await fetch(url)']]],
docker:[[
['Liste as imagens locais.','docker images¦docker image ls'],['Baixe a imagem redis.','docker pull redis'],
['Pare o contêiner web.','docker stop web'],['Remova o contêiner web, já parado.','docker rm web¦docker container rm web'],
['Veja os logs do contêiner web.','docker logs web']],[
['Acompanhe os logs do contêiner web em tempo real.','docker logs -f web¦docker logs --follow web'],['Remova a imagem nginx.','docker rmi nginx¦docker image rm nginx'],
['Crie a rede app.','docker network create app'],['Derrube os serviços do Compose.','docker compose down'],
['No Dockerfile, defina /app como diretório de trabalho.','WORKDIR /app']]],
ansible:[[
['Mostre a versão do Ansible.','ansible --version'],['Liste os hosts do inventário hosts.ini com ansible-inventory.','ansible-inventory -i hosts.ini --list'],
['Execute uptime no grupo web (inventário hosts.ini).','ansible web -i hosts.ini -a "uptime"'],['Verifique só a sintaxe de site.yml.','ansible-playbook site.yml --syntax-check¦ansible-playbook --syntax-check site.yml'],
['No playbook, escreva a linha que aponta para o grupo web (sem o hífen).','hosts: web']],[
['Edite o arquivo criptografado segredos.yml.','ansible-vault edit segredos.yml'],['Descriptografe segredos.yml.','ansible-vault decrypt segredos.yml'],
['Instale a coleção community.docker.','ansible-galaxy collection install community.docker'],['Execute site.yml apenas com a tag deploy.','ansible-playbook site.yml --tags deploy¦ansible-playbook site.yml -t deploy'],
['Execute site.yml limitado ao host web1.','ansible-playbook site.yml --limit web1¦ansible-playbook site.yml -l web1']]],
terraform:[[
['Formate os arquivos .tf.','terraform fmt'],['Verifique se a configuração é válida.','terraform validate'],
['Aplique as mudanças.','terraform apply'],['Mostre a versão instalada.','terraform version¦terraform -version¦terraform --version'],
['Mostre os valores de saída.','terraform output']],[
['Aplique sem pedir confirmação.','terraform apply -auto-approve'],['Crie o workspace dev.','terraform workspace new dev'],
['Selecione o workspace dev.','terraform workspace select dev'],['Mostre no state os detalhes de local_file.ola.','terraform state show local_file.ola'],
['Importe o recurso aws_s3_bucket.site, cujo id é meu-site, pela linha de comando.','terraform import aws_s3_bucket.site meu-site']]]};
for(const id in MAIS)MAIS[id].forEach((l,n)=>l.forEach(([q,r])=>{
  const alts=r.split("¦"),f=id==="sql"?"i":"",m=(x:string)=>f?x.toLowerCase():x;
  Q[id][n].push([q,{flags:f,test:t=>alts.some(a=>m(limpar(a))===m(t))},alts[0]]);
}));

// Cada par corresponde a um exercício original, na ordem já salva no Supabase.
// O enunciado é mais claro e a dica explica a ideia, sem revelar a solução completa.
const GUIDANCE: Record<string, [string,string][][]> = {
sql:[[
['Na tabela clientes, existe uma coluna nome e outra email. Escreva uma consulta que mostre apenas essas duas colunas, de todos os clientes.','Pense em SELECT para escolher as colunas e FROM para indicar a tabela. Separe nome e email por vírgula.'],
['Você precisa listar os produtos que custam mais de 100. Mostre todas as colunas da tabela produtos, filtrando a coluna preco.','O asterisco representa todas as colunas. Depois da tabela, use uma condição que compare preco com 100, sem incluir o próprio 100.'],
['Em um banco de treino, exclua apenas o cliente cujo id é 5 da tabela clientes.','DELETE remove registros; WHERE limita a remoção. Sem essa condição, todos os clientes poderiam ser afetados.'],
['Mostre a coluna cidade da tabela clientes, sem repetir cidades iguais.','DISTINCT elimina linhas repetidas do resultado. Coloque-o antes da coluna desejada.'],
['Descubra quantas linhas existem na tabela pedidos, incluindo todas elas.','A função COUNT com asterisco conta todas as linhas, mesmo quando alguma coluna contém um valor nulo.'],
['Mostre todos os dados da tabela produtos, ordenados pelo preco do mais caro ao mais barato.','ORDER BY define a coluna de ordenação. DESC significa ordem decrescente.'],
['Liste todas as colunas dos clientes com nome começando pela letra A. Use a tabela clientes.','LIKE compara padrões de texto. O símbolo % representa qualquer sequência de caracteres; posicione-o depois do A.'],
['Mostre todas as colunas de até 5 produtos da tabela produtos. Use LIMIT.','LIMIT fica no fim da consulta e restringe a quantidade de linhas devolvidas.']
],[
['Mostre cada cidade da tabela clientes e a quantidade de clientes dessa cidade. Chame a coluna de contagem de total.','Você precisa agrupar clientes por cidade com GROUP BY e contar as linhas de cada grupo. AS atribui um nome à coluna calculada.'],
['As tabelas clientes e pedidos estão relacionadas: pedidos.cliente_id aponta para clientes.id. Liste c.nome e p.total apenas para clientes que têm pedido, usando os apelidos c e p.','Use JOIN para combinar as tabelas e ON para indicar a igualdade entre a chave do cliente e a chave estrangeira do pedido.'],
['Na tabela pedidos, encontre os cliente_id com mais de 3 pedidos. Mostre somente o cliente_id.','Agrupe por cliente_id. Para filtrar a contagem de um grupo, use HAVING, não WHERE.'],
['Calcule o preço médio de todos os produtos, usando a coluna preco da tabela produtos.','AVG calcula a média de uma coluna numérica. Coloque a coluna entre os parênteses.'],
['Em um banco de treino, acrescente uma coluna telefone do tipo TEXT à tabela clientes.','ALTER TABLE altera a estrutura de uma tabela existente. ADD COLUMN inclui a nova coluna e seu tipo.'],
['Liste todos os dados dos clientes sem e-mail cadastrado (email nulo). Use a tabela clientes.','NULL representa ausência de valor. Para verificar isso, use IS NULL, e não uma comparação com =.'],
['Liste todas as colunas de produtos com preco de 10 a 50, incluindo os limites. Use BETWEEN.','BETWEEN recebe o limite inferior e o superior, separados pela palavra AND.'],
['Em um banco de treino, remova a tabela temporaria por completo, incluindo sua estrutura.','DROP TABLE elimina a tabela, diferente de DELETE, que remove apenas registros.']
]],
git:[[
['Você criou uma pasta de projeto e quer transformá-la em um repositório Git. Qual comando deve executar nela?','O subcomando de inicialização cria a pasta interna .git e começa o controle de versões.'],
['Você modificou e criou arquivos no projeto. Prepare todos eles para o próximo commit.','git add coloca alterações na área de preparação (stage). Um ponto representa a pasta atual; há também uma opção para tudo.'],
['Registre os arquivos já preparados em um commit com a mensagem "primeira versão".','git commit grava o snapshot preparado. A opção -m permite informar a mensagem diretamente.'],
['Antes de criar um commit, consulte quais arquivos foram modificados, adicionados ou ainda não rastreados.','O subcomando status mostra o estado da área de trabalho e do stage, sem alterar arquivos.'],
['Mostre o histórico de commits em formato resumido, com uma linha por commit.','git log exibe o histórico. A opção --oneline reduz cada commit ao identificador curto e à mensagem.'],
['Você já criou commits locais e quer enviá-los ao repositório remoto configurado. Qual comando usa?','Pense no sentido local → remoto. O comando de envio é diferente do comando que busca alterações.'],
['Você quer baixar e integrar as alterações do repositório remoto na branch atual. Qual comando usa?','O comando pull faz a busca e a integração, ao contrário de fetch, que apenas busca.'],
['Mostre as alterações feitas nos arquivos que ainda não foram preparadas com git add.','O subcomando diff sem opções compara a área de trabalho com o stage.']
],[
['Crie uma branch chamada login e passe a trabalhar nela imediatamente, em um único comando.','Use switch com a opção de criação, ou checkout com -b. A branch deve ser criada e selecionada.'],
['Você está na branch main e quer integrar as alterações da branch login. Qual comando deve executar?','merge incorpora o trabalho de outra branch à branch atual. Informe o nome da branch de origem.'],
['Reverta as alterações do commit a1b2c3d criando um novo commit, sem reescrever o histórico.','revert cria um commit inverso. reset, por outro lado, pode mover o histórico da branch.'],
['Liste as branches locais do seu repositório.','O subcomando branch sem argumentos lista branches locais e marca a atual.'],
['A branch login já foi integrada. Remova somente essa branch local usando a opção segura.','O subcomando branch com -d exclui uma branch local já mesclada. Não use a opção de força.'],
['Guarde temporariamente as mudanças não commitadas dos arquivos rastreados, para trabalhar em outra tarefa.','stash guarda as alterações temporárias sem precisar criar um commit comum.'],
['Aplique as mudanças do stash mais recente e remova essa entrada do stash se a aplicação der certo.','pop combina a aplicação do stash com a retirada da entrada; apply mantém a entrada guardada.'],
['Baixe as novidades do repositório remoto sem mesclá-las à branch atual.','fetch atualiza as referências remotas sem integrar alterações à sua branch.']
]],
python:[[
['Crie uma variável chamada idade e atribua a ela o número inteiro 20.','Em Python, use o nome da variável, um sinal de igual e o valor. Não coloque o número entre aspas.'],
['Escreva uma instrução para mostrar o texto Olá, mundo na tela.','print é a função de saída. Textos ficam entre aspas, dentro dos parênteses.'],
['Em uma única linha, defina a função dobro(n) que devolve n multiplicado por 2.','Use def, o nome da função e o parâmetro entre parênteses. Após os dois-pontos, return devolve o cálculo.'],
['Mostre na tela quantos elementos existem na lista itens.','len devolve o tamanho de uma lista. Use esse resultado como argumento de print.'],
['A lista itens já existe. Adicione o número 3 ao fim dela.','O método append adiciona um elemento ao final de uma lista. Use a notação objeto.método.'],
['A variável s contém um texto numérico. Converta-o em inteiro e guarde o resultado na variável n.','int converte valores compatíveis em inteiros. Atribua o resultado à variável indicada.'],
['Importe o módulo math para poder usar suas funções matemáticas.','A palavra import carrega um módulo pelo nome.'],
['Escreva apenas a primeira linha de um laço for que percorre a lista itens, chamando cada elemento de item.','A estrutura é for variável in coleção, terminando com dois-pontos. Não escreva o corpo.']
],[
['Crie a lista q com os quadrados dos números de 0 a 9, usando compreensão de lista.','Uma compreensão tem expressão, for e intervalo dentro de colchetes. range(10) vai de 0 a 9; ** calcula potência.'],
['Escreva somente a linha inicial do with que abre dados.txt para leitura, usando o nome f.','with gerencia o arquivo automaticamente. open recebe o caminho e, opcionalmente, o modo r; as cria o apelido do arquivo.'],
['Escreva apenas a linha do except que captura especificamente uma divisão por zero.','Python lança ZeroDivisionError nessa situação. A linha except termina em dois-pontos.'],
['Crie um dicionário chamado d, com a chave de texto a associada ao número 1.','Dicionários usam chaves {} e pares chave: valor. A chave de texto precisa de aspas.'],
['Ordene a lista itens do maior para o menor, alterando a própria lista em vez de criar outra.','O método sort altera a lista. O argumento reverse=True inverte a ordem padrão.'],
['Crie a variável s unindo os textos da lista nomes com uma vírgula entre eles, sem espaços adicionais.','join pertence ao texto separador. Chame o método passando a lista de nomes.'],
['Importe somente date do módulo datetime, sem importar o módulo inteiro.','Use a estrutura from módulo import nome.'],
['Crie uma variável f que receba uma função lambda com um parâmetro x e devolva x mais 1.','lambda define uma pequena função sem def. Separe o parâmetro da expressão com dois-pontos.']
]],
js:[[
['Declare uma constante chamada nome e atribua a ela o texto Ana.','const declara um valor que não será reatribuído. Coloque o texto entre aspas.'],
['Mostre no console o conteúdo da variável nome, e não o texto literal "nome".','console.log recebe a variável entre parênteses, sem aspas quando você quer seu valor.'],
['O array numeros já existe. Acrescente o número 5 ao final dele.','push é um método de array que adiciona itens ao final.'],
['Declare uma variável total que possa receber outros valores depois. Seu valor inicial será 0.','let permite uma nova atribuição à variável. const não permite reatribuição.'],
['Mostre no console a quantidade de elementos do array itens.','length é uma propriedade do array, não uma função. Envie seu valor a console.log.'],
['Retire o último elemento do array itens, modificando o array original.','pop remove o último elemento. shift removeria o primeiro.'],
['A variável s contém um texto numérico. Converta-o com Number e guarde o resultado na constante n.','Number recebe o valor a converter entre parênteses. Declare n com const.'],
['Escreva somente a abertura de um if que testa se x é exatamente o número 10, incluindo a chave inicial.','A comparação estrita usa três sinais de igual. A condição fica entre parênteses antes da chave de abertura.']
],[
['Crie a constante dobros com todos os valores de nums multiplicados por 2, usando map e uma função de seta.','map transforma cada elemento. A função de seta usa => entre o parâmetro e a expressão calculada.'],
['Crie a constante pares contendo apenas os números pares do array nums. Use filter com uma função de seta.','filter conserva itens quando a condição é verdadeira. O resto da divisão por 2 deve ser zero.'],
['Em uma linha, crie duas constantes nome e cidade extraindo essas propriedades do objeto usuario.','A desestruturação de objetos usa chaves com os nomes das propriedades antes do sinal de atribuição.'],
['No array users, encontre o primeiro usuário cujo id é o número 1. Guarde em const u. Use find e o parâmetro u.','find devolve o primeiro item que atende à condição. Compare a propriedade id do parâmetro com o número 1.'],
['Converta o objeto obj em uma string JSON e guarde na constante texto.','O objeto global JSON possui stringify para serializar dados em texto.'],
['Converta a string JSON da variável texto em um objeto e guarde na constante obj.','JSON.parse interpreta uma string JSON. Não confunda com stringify, que faz o caminho inverso.'],
['Crie o array c como constante, juntando os elementos de a e b nessa ordem, usando spread.','Use colchetes para o novo array e três pontos antes de cada array de origem.'],
['Em um contexto assíncrono, aguarde a resposta de fetch(url) e armazene-a na constante r.','await espera a resolução da Promise. Atribua o resultado de fetch à constante, sem converter o corpo ainda.']
]],
docker:[[
['Mostre todos os contêineres Docker existentes, inclusive os que estão parados.','docker ps normalmente mostra apenas os ativos. Use a opção -a para incluir os demais.'],
['Inicie um contêiner nginx em segundo plano e mapeie a porta 8080 do computador para a porta 80 do contêiner.','run inicia um contêiner; -d deixa em segundo plano e -p publica portas na ordem host:contêiner.'],
['Crie uma imagem Docker chamada meu-app utilizando o Dockerfile da pasta atual.','build cria a imagem. -t define o nome e o ponto indica o contexto da pasta atual.'],
['Liste as imagens Docker que já estão armazenadas no seu computador.','O subcomando images ou image ls lista imagens locais, não os contêineres.'],
['Baixe a imagem redis do registro sem iniciar um contêiner.','pull baixa uma imagem; run iniciaria um contêiner.'],
['O contêiner web está rodando. Pare sua execução sem removê-lo.','stop encerra a execução do contêiner, mantendo-o disponível para ser iniciado novamente.'],
['Remova o contêiner web, que já está parado. Não remova a imagem.','rm remove contêineres. rmi remove imagens, o que não foi pedido.'],
['Mostre os registros de saída (logs) do contêiner web.','logs consulta a saída registrada para o contêiner indicado.']
],[
['Crie um volume Docker chamado dados, para armazenar arquivos de forma persistente.','O grupo de comandos volume tem o subcomando create. Informe o nome do volume.'],
['O contêiner web está rodando. Abra dentro dele um terminal sh interativo.','exec executa um comando em um contêiner existente. -it mantém a entrada interativa e disponibiliza um terminal.'],
['Inicie em segundo plano todos os serviços definidos no compose.yaml da pasta atual.','compose up inicia os serviços. A opção -d libera o terminal após iniciá-los.'],
['Acompanhe continuamente os novos logs do contêiner web, em tempo real.','logs com -f (follow) continua acompanhando a saída enquanto chegam novas mensagens.'],
['Remova a imagem nginx do armazenamento local, e não um contêiner.','rmi ou image rm remove imagens. Se houver dependências, o Docker poderá impedir a exclusão.'],
['Crie uma rede Docker personalizada chamada app.','O grupo network utiliza create para criar redes.'],
['Pare e remova os contêineres e redes padrão do projeto Compose, sem pedir remoção dos volumes.','compose down encerra os serviços e remove seus contêineres e redes padrão. Não acrescente a opção de volumes.'],
['Em um Dockerfile, defina a pasta /app como diretório de trabalho das instruções seguintes.','WORKDIR configura o diretório de trabalho de uma imagem e dos comandos que vêm depois.']
]],
ansible:[[
['Use o inventário hosts.ini e o módulo ping para verificar se o Ansible consegue acessar todos os hosts.','O comando ansible recebe o grupo all, -i para o inventário e -m para o módulo. Esse ping verifica comunicação do Ansible, não ICMP.'],
['Execute o playbook site.yml utilizando os servidores do inventário hosts.ini.','ansible-playbook executa um arquivo de automação. Use -i para selecionar o inventário.'],
['Escreva somente a propriedade YAML que permite que um playbook use privilégios elevados.','become é a opção de escalonamento de privilégios. Em YAML, escreva propriedade: valor booleano.'],
['Consulte a versão do Ansible instalada no computador.','A opção longa --version é usada para exibir a versão do programa.'],
['Use ansible-inventory para exibir os hosts e grupos do arquivo hosts.ini.','Indique o arquivo com -i e peça a listagem completa com --list.'],
['Execute o comando uptime nos servidores do grupo web do inventário hosts.ini.','Use ansible com o grupo alvo, -i para o inventário e -a para o comando enviado ao módulo padrão.'],
['Verifique somente a sintaxe de site.yml, sem executar suas tarefas.','ansible-playbook possui --syntax-check para verificar a estrutura do playbook.'],
['Escreva apenas a propriedade YAML que define web como grupo de hosts de um playbook. Não use o hífen.','A chave hosts seleciona o grupo ou host alvo do playbook.']
],[
['Crie a estrutura de pastas de uma role do Ansible chamada webserver.','ansible-galaxy role init (ou a forma antiga init) gera a estrutura de uma role.'],
['Proteja o arquivo segredos.yml com criptografia do Ansible Vault.','ansible-vault encrypt criptografa o arquivo existente e solicita uma senha.'],
['Simule a execução de site.yml no inventário hosts.ini, usando o modo de verificação do Ansible.','--check, ou -C, ativa o modo de verificação. Nem todo módulo consegue simular todas as mudanças.'],
['Edite diretamente o arquivo criptografado segredos.yml, mantendo-o protegido pelo Vault ao terminar.','O subcomando edit do ansible-vault abre uma edição temporária e criptografa novamente ao sair.'],
['Descriptografe o arquivo segredos.yml para que fique em texto aberto, em um ambiente de treino.','decrypt remove a criptografia do arquivo. Use apenas quando realmente precisar deixar o conteúdo desprotegido.'],
['Instale a coleção Ansible chamada community.docker.','ansible-galaxy possui o grupo collection e o subcomando install. Informe o nome completo da coleção.'],
['Execute site.yml filtrando as tarefas pela tag deploy.','A opção --tags, ou -t, restringe as tarefas às tags especificadas, respeitando o comportamento especial de algumas tags.'],
['Execute o playbook site.yml limitando a execução ao host web1.','--limit, ou -l, restringe os hosts selecionados pelo playbook.']
]],
terraform:[[
['Você acabou de baixar um projeto Terraform. Inicialize o diretório e instale os providers necessários.','init prepara o diretório de trabalho e baixa dependências. Faça isso antes de planejar.'],
['Veja a previsão das mudanças de infraestrutura, sem aplicá-las.','plan compara a configuração com o estado e mostra as ações planejadas.'],
['Em um ambiente de treino, solicite a destruição da infraestrutura gerenciada por este projeto, com confirmação.','destroy é a operação dedicada a planejar e aplicar a remoção dos recursos gerenciados.'],
['Formate os arquivos Terraform da pasta atual segundo o estilo padrão.','fmt reorganiza a formatação dos arquivos .tf, sem aplicar infraestrutura.'],
['Verifique a validade da configuração Terraform, sem criar recursos.','validate verifica a sintaxe e a consistência interna da configuração.'],
['Aplique as mudanças da configuração atual, seguindo o fluxo normal de confirmação.','apply executa as mudanças propostas. Revise o plano antes de confirmar.'],
['Mostre a versão instalada do Terraform.','O subcomando version ou a opção de versão mostra a versão do CLI.'],
['Mostre os valores de saída definidos no projeto Terraform.','output exibe os valores de saída gravados no estado.']
],[
['Liste os endereços dos recursos registrados no estado atual do Terraform.','O grupo state tem o subcomando list. Ele consulta os recursos rastreados pelo estado.'],
['Gere um plano de execução e salve-o no arquivo plano.tfplan, sem aplicar.','Use plan com a opção -out para salvar o plano em um arquivo.'],
['Escreva um bloco HCL da variável regiao com valor padrão "sa-east-1". O tipo string é opcional.','O bloco variable declara seu nome entre aspas e usa default para definir o valor inicial.'],
['Em um ambiente de treino, execute apply sem solicitar confirmação interativa.','A opção -auto-approve pula a confirmação. Em ambientes reais, revise o plano antes de usar essa opção.'],
['Crie um novo workspace Terraform chamado dev.','O grupo workspace tem o subcomando new para criar e selecionar um workspace.'],
['Selecione o workspace dev, que já existe.','workspace select muda para um workspace existente; new criaria outro.'],
['Mostre os atributos do recurso local_file.ola que está registrado no state.','state show recebe o endereço de um recurso e exibe os dados registrados.'],
['Vincule ao state o bucket existente de identificação meu-site, usando o endereço aws_s3_bucket.site na configuração. Use o comando Terraform de importação.','import recebe primeiro o endereço Terraform e depois o identificador do recurso externo.']
]]
};

// Os novos exercícios são sempre acrescentados depois dos oito originais de cada nível.
const EXTRA: Record<string, [string,string,string][][]> = {
sql:[[
['Mostre todos os dados da tabela clientes somente para quem tem idade igual a 18.','SELECT * FROM clientes WHERE idade = 18','WHERE filtra linhas; um sinal de igual compara o valor da coluna com 18.'],
['Na tabela produtos, mostre somente as colunas nome e preco, ordenando pelo nome em ordem crescente.','SELECT nome, preco FROM produtos ORDER BY nome ASC¦SELECT nome, preco FROM produtos ORDER BY nome','ORDER BY fica depois de FROM. ASC indica ordem crescente, que também é a ordem padrão.'],
['Insira na tabela clientes um registro com a coluna nome valendo Ana. Informe explicitamente a coluna.','INSERT INTO clientes (nome) VALUES (\'Ana\')','INSERT INTO recebe a tabela e as colunas; VALUES contém os valores correspondentes.'],
['Em um banco de treino, altere o preco do produto de id 7 para 50 na tabela produtos.','UPDATE produtos SET preco = 50 WHERE id = 7','UPDATE escolhe a tabela, SET define o novo valor e WHERE restringe a alteração a um registro.'],
['Mostre a coluna nome da tabela clientes somente para as cidades Recife ou Natal. Use IN.','SELECT nome FROM clientes WHERE cidade IN (\'Recife\', \'Natal\')¦SELECT nome FROM clientes WHERE cidade IN (\'Natal\', \'Recife\')','IN permite verificar se uma coluna coincide com algum valor de uma lista entre parênteses.'],
["Mostre todas as colunas dos produtos com preco maior que 50 e estoque maior que 0. Use AND.","SELECT * FROM produtos WHERE preco > 50 AND estoque > 0¦SELECT * FROM produtos WHERE estoque > 0 AND preco > 50","AND exige que as duas condições sejam verdadeiras na mesma linha."],
["Mostre a coluna nome dos clientes que moram em Recife ou têm idade maior que 60. Use a tabela clientes e OR.","SELECT nome FROM clientes WHERE cidade = 'Recife' OR idade > 60¦SELECT nome FROM clientes WHERE idade > 60 OR cidade = 'Recife'","OR aceita a linha quando pelo menos uma das condições é verdadeira."],
["Mostre todas as colunas dos clientes cuja cidade é diferente de Natal. Use a tabela clientes.","SELECT * FROM clientes WHERE cidade <> 'Natal'¦SELECT * FROM clientes WHERE cidade != 'Natal'¦SELECT * FROM clientes WHERE cidade!='Natal'¦SELECT * FROM clientes WHERE NOT cidade = 'Natal'","O operador <> significa diferente; textos ficam entre aspas simples."],
["Mostre a coluna nome da tabela produtos, exibindo o título da coluna como produto. Use um apelido.","SELECT nome AS produto FROM produtos¦SELECT nome produto FROM produtos","AS dá um apelido à coluna no resultado, sem alterar a tabela."],
["Mostre o nome de cada produto e o preco multiplicado por 2, chamando o cálculo de dobro. Use a tabela produtos.","SELECT nome, preco * 2 AS dobro FROM produtos¦SELECT nome, preco * 2 dobro FROM produtos","O asterisco entre valores multiplica; AS nomeia a coluna calculada."],
["Mostre nome e o preco multiplicado por estoque, chamando o cálculo de valor_estoque. Use a tabela produtos.","SELECT nome, preco * estoque AS valor_estoque FROM produtos¦SELECT nome, estoque * preco AS valor_estoque FROM produtos¦SELECT nome, preco * estoque valor_estoque FROM produtos¦SELECT nome, estoque * preco valor_estoque FROM produtos","Um cálculo pode usar duas colunas da mesma linha."]
],[
['Some todos os valores da coluna total da tabela pedidos. Mostre a coluna calculada com o nome faturamento.','SELECT SUM(total) AS faturamento FROM pedidos¦SELECT SUM(total) faturamento FROM pedidos','SUM realiza a soma da coluna. O apelido pode ser definido com AS.'],
['Mostre nome e o total dos pedidos de todos os clientes, incluindo aqueles sem pedidos. Use os apelidos c para clientes e p para pedidos; c.id corresponde a p.cliente_id. Mostre c.nome e p.total.','SELECT c.nome, p.total FROM clientes c LEFT JOIN pedidos p ON c.id = p.cliente_id¦SELECT c.nome, p.total FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id¦SELECT c.nome, p.total FROM clientes AS c LEFT JOIN pedidos AS p ON c.id = p.cliente_id','LEFT JOIN preserva todas as linhas da tabela da esquerda, mesmo sem correspondência na tabela da direita.'],
['Crie um índice chamado idx_cliente_email na coluna email da tabela clientes, sem exigir valores únicos.','CREATE INDEX idx_cliente_email ON clientes (email)','CREATE INDEX recebe o nome do índice, ON indica a tabela e os parênteses contêm a coluna.'],
['Mostre o maior preço existente na coluna preco da tabela produtos.','SELECT MAX(preco) FROM produtos','MAX retorna o maior valor de uma coluna numérica. MIN retornaria o menor.'],
["Mostre todas as colunas dos produtos com preco acima da média dos preços. Use uma subconsulta.","SELECT * FROM produtos WHERE preco > (SELECT AVG(preco) FROM produtos)","A consulta entre parênteses calcula a média, e a externa compara cada preço com ela."],
["Mostre a coluna nome dos clientes que têm pedido. Use IN com uma subconsulta: pedidos.cliente_id corresponde a clientes.id.","SELECT nome FROM clientes WHERE id IN (SELECT cliente_id FROM pedidos)","A subconsulta devolve a lista de ids, e IN verifica se o id do cliente está nela."],
["Mostre todas as colunas do produto mais caro. Use uma subconsulta com MAX na tabela produtos.","SELECT * FROM produtos WHERE preco = (SELECT MAX(preco) FROM produtos)","Primeiro descubra o maior preço, depois filtre as linhas que têm esse valor."],
["Mostre nome e uma coluna faixa: o texto caro quando preco for maior que 100, senão barato. Use a tabela produtos.","SELECT nome, CASE WHEN preco > 100 THEN 'caro' ELSE 'barato' END AS faixa FROM produtos¦SELECT nome, CASE WHEN preco > 100 THEN 'caro' ELSE 'barato' END faixa FROM produtos","CASE começa a regra, WHEN e THEN tratam a condição, ELSE o restante e END encerra."],
["Junte em uma única lista, sem repetições, a coluna cidade das tabelas clientes e fornecedores.","SELECT cidade FROM clientes UNION SELECT cidade FROM fornecedores¦SELECT cidade FROM fornecedores UNION SELECT cidade FROM clientes","UNION empilha os resultados de duas consultas e remove duplicidades."],
["Junte a coluna cidade das tabelas clientes e fornecedores mantendo todas as repetições.","SELECT cidade FROM clientes UNION ALL SELECT cidade FROM fornecedores¦SELECT cidade FROM fornecedores UNION ALL SELECT cidade FROM clientes","UNION ALL empilha os resultados sem remover linhas repetidas."]
]],
git:[[
['Copie o repositório https://github.com/exemplo/projeto.git para seu computador.','git clone https://github.com/exemplo/projeto.git','clone cria uma cópia local do repositório a partir da URL informada.'],
['Prepare somente o arquivo index.html para o próximo commit.','git add index.html','git add aceita um arquivo específico; não use o ponto se a intenção é preparar apenas esse arquivo.'],
['Mostre as configurações locais de remotos do Git, incluindo as URLs de busca e envio.','git remote -v¦git remote --verbose','O comando remote com a opção de modo detalhado mostra os endereços de cada remoto.'],
['Mude para a branch main, que já existe, sem criar outra.','git switch main¦git checkout main','switch ou checkout pode selecionar uma branch existente sem opção de criação.'],
['Mostre os detalhes do commit mais recente da branch atual.','git show¦git show HEAD','show exibe informações e alterações de um commit. HEAD representa o commit atual.']
],[
['Crie uma branch chamada cadastro sem mudar para ela.','git branch cadastro','branch seguido de um nome cria uma branch. Use switch apenas se também quiser entrar nela.'],
['Retire index.html da área de preparação, mantendo suas edições no arquivo.','git restore --staged index.html¦git reset HEAD index.html¦git reset HEAD -- index.html','restore com --staged modifica apenas o stage. Não use restore sem a opção, pois poderia descartar edições locais.'],
['Configure a branch login local para enviar ao remoto origin e definir o upstream.','git push -u origin login¦git push --set-upstream origin login','A opção -u relaciona a branch local à correspondente remota para facilitar envios futuros.'],
['Liste os nomes das entradas guardadas temporariamente no stash.','git stash list','O grupo stash possui um subcomando de listagem. Ele não aplica nem remove as alterações.']
]],
python:[[
['Crie uma lista chamada notas contendo os números 7, 8 e 9, nessa ordem.','notas = [7, 8, 9]','Listas usam colchetes e elementos separados por vírgula.'],
['Guarde na variável total a soma de a e b. As variáveis a e b já existem.','total = a + b','O sinal + soma números. Atribua essa expressão ao nome total.'],
['Escreva apenas a linha inicial de um if que verifica se idade é maior ou igual a 18.','if idade >= 18:¦if (idade >= 18):','Use >= para incluir o valor 18. A linha de um if termina em dois-pontos.'],
['Mostre na tela o primeiro elemento da lista itens.','print(itens[0])','Os índices de uma lista Python começam em zero. Acesse o elemento com colchetes.'],
['Crie a variável texto contendo o resultado da conversão do número n para string.','texto = str(n)','str converte um valor em texto. É a operação inversa de converter texto para número.']
],[
['Use compreensão de lista para criar pares, contendo apenas os números pares da lista nums. Use n para cada item.','pares = [n for n in nums if n % 2 == 0]','Uma compreensão pode incluir if após o laço. Números pares deixam resto zero quando divididos por 2.'],
['Crie a variável total com a soma de todos os números da lista notas. Use sum.','total = sum(notas)','sum recebe uma sequência de números e devolve a soma.'],
['A lista nomes contém textos repetidos. Crie um conjunto chamado unicos com seus elementos, sem usar um laço.','unicos = set(nomes)','set cria um conjunto; conjuntos não armazenam elementos duplicados.'],
['Crie a variável valor consultando a chave preco do dicionário produto. Se a chave estiver ausente, retorne 0. Use get.','valor = produto.get(\'preco\', 0)','get aceita a chave como primeiro argumento e o valor padrão como segundo.']
]],
js:[[
['Declare uma constante precos com um array contendo os números 10, 20 e 30.','const precos = [10, 20, 30]','Arrays são escritos entre colchetes, com elementos separados por vírgulas.'],
['Crie a constante soma armazenando a soma dos números a e b, que já existem.','const soma = a + b','Use const para declarar, = para atribuir e + para somar.'],
['Mostre no console a propriedade nome do objeto usuario. Use console.log.','console.log(usuario.nome)¦console.log(usuario[\'nome\'])','As propriedades de um objeto podem ser acessadas com um ponto ou colchetes com o nome da chave.'],
['Declare uma variável ativo com o valor booleano verdadeiro. Use let.','let ativo = true','Booleanos não ficam entre aspas. Use o literal de verdadeiro da linguagem.'],
['Adicione o texto Ana ao início do array nomes.','nomes.unshift(\'Ana\')','unshift adiciona ao início, enquanto push adiciona ao final.']
],[
['Crie a constante total somando os números do array nums com reduce, usando acc como acumulador, n como item e valor inicial 0.','const total = nums.reduce((acc, n) => acc + n, 0)¦const total = nums.reduce((acc, n) => n + acc, 0)','reduce acumula um resultado; a função recebe acumulador e item. Passe 0 após a função como valor inicial.'],
['Use o método some para verificar se nums tem pelo menos um número maior que 10. Guarde o booleano na constante existe e use n como parâmetro.','const existe = nums.some(n => n > 10)¦const existe = nums.some((n) => n > 10)','some retorna verdadeiro se pelo menos um item satisfaz a condição da função.'],
['Crie a constante cidade obtendo usuario.cidade, ou o texto desconhecida se usuario for nulo ou indefinido ou se cidade for nula ou indefinida. Use encadeamento opcional e coalescência nula.','const cidade = usuario?.cidade ?? \'desconhecida\'','?. evita erro ao acessar propriedade em valor nulo; ?? usa a alternativa somente para null ou undefined.'],
['Crie uma constante nomes extraindo a propriedade nome de cada objeto em users. Use map e o parâmetro u.','const nomes = users.map(u => u.nome)¦const nomes = users.map((u) => u.nome)','map transforma cada objeto em um novo valor. A função pode simplesmente devolver uma propriedade do item.']
]],
docker:[[
['Inicie novamente o contêiner existente web, que está parado. Não crie outro contêiner.','docker start web¦docker container start web','start inicia um contêiner existente; run cria um novo contêiner.'],
['Consulte informações detalhadas da configuração do contêiner web.','docker inspect web¦docker container inspect web','inspect mostra os metadados de um objeto Docker, geralmente em JSON.'],
['Mostre o uso de CPU e memória dos contêineres em execução, continuamente.','docker stats¦docker container stats','stats exibe métricas de uso de recursos dos contêineres.'],
['Crie e inicie um contêiner em segundo plano com a imagem redis, chamando-o cache.','docker run -d --name cache redis¦docker run --name cache -d redis¦docker container run -d --name cache redis¦docker run --detach --name cache redis','run inicia o contêiner, -d o deixa em segundo plano e --name escolhe seu nome.'],
['Mostre a versão do CLI Docker instalada, em formato curto.','docker --version¦docker -v','A opção --version imprime a versão do CLI sem consultar os detalhes do servidor.']
],[
['Liste os volumes Docker existentes no computador.','docker volume ls','O grupo volume possui o subcomando ls para listar volumes.'],
['Liste as redes Docker existentes no computador.','docker network ls','Use o grupo network e seu subcomando de listagem.'],
['Em um Dockerfile, escreva a instrução que copia package.json da pasta de build para /app/package.json dentro da imagem.','COPY package.json /app/package.json','COPY recebe primeiro a origem no contexto de build e depois o destino dentro da imagem.'],
['Mostre o estado dos serviços do projeto Compose atual.','docker compose ps¦docker-compose ps','O subcomando ps do Compose mostra os contêineres do projeto atual.']
]],
ansible:[[
['Liste apenas os hosts do grupo web no inventário hosts.ini, sem executar módulos. Use o comando ansible.','ansible web -i hosts.ini --list-hosts¦ansible web --list-hosts -i hosts.ini','Use o grupo web como alvo, -i para o inventário e --list-hosts para listar sem executar tarefas.'],
['Use o módulo command para executar hostname nos hosts do grupo web com hosts.ini.','ansible web -i hosts.ini -m command -a "hostname"¦ansible web -i hosts.ini -m command -a hostname','-m escolhe o módulo e -a passa seus argumentos. hostname imprime o nome do host.'],
['Escreva apenas a propriedade YAML que desativa a coleta automática de fatos do sistema no início de um playbook.','gather_facts: false¦gather_facts: no','gather_facts controla a coleta inicial de informações dos hosts; use um valor booleano falso.'],
['Consulte a documentação do módulo ping pelo terminal.','ansible-doc ping¦ansible-doc ansible.builtin.ping','ansible-doc recebe o nome do módulo e exibe sua documentação.'],
['Escreva o comando para listar os grupos e hosts do inventário hosts.ini em formato de árvore, usando ansible-inventory.','ansible-inventory -i hosts.ini --graph¦ansible-inventory --graph -i hosts.ini','A opção --graph apresenta a hierarquia do inventário.']
],[
['Liste as tarefas que seriam selecionadas em site.yml, sem executá-las.','ansible-playbook site.yml --list-tasks¦ansible-playbook --list-tasks site.yml','ansible-playbook tem uma opção de listagem de tarefas que não inicia a execução.'],
['Liste as tags disponíveis no playbook site.yml, sem executar tarefas.','ansible-playbook site.yml --list-tags¦ansible-playbook --list-tags site.yml','Use a opção --list-tags para consultar as tags antes de escolher quais executar.'],
['Execute site.yml usando a opção de linha de comando que solicita a senha de escalonamento de privilégios.','ansible-playbook site.yml --ask-become-pass¦ansible-playbook site.yml -K¦ansible-playbook --ask-become-pass site.yml¦ansible-playbook -K site.yml','--ask-become-pass (ou -K) solicita a senha de become. A senha de conexão SSH é diferente.'],
['Crie um arquivo criptografado novo chamado config-vault.yml usando Ansible Vault.','ansible-vault create config-vault.yml','create cria um novo arquivo criptografado; encrypt protege um arquivo que já existe.']
]],
terraform:[[
['Mostre os providers exigidos pela configuração Terraform atual.','terraform providers','O subcomando providers mostra os requisitos de providers da configuração.'],
['Mostre a lista de workspaces disponíveis e identifique o ativo.','terraform workspace list','workspace list mostra as áreas de estado disponíveis e marca a selecionada.'],
['Exiba o nome do workspace Terraform atual.','terraform workspace show','O subcomando show do grupo workspace mostra somente o workspace selecionado.'],
['Verifique se todos os arquivos .tf da pasta atual estão formatados corretamente, sem reescrevê-los.','terraform fmt -check','fmt com -check verifica a formatação, em vez de modificar os arquivos.'],
['Abra o console interativo do Terraform para experimentar expressões HCL.','terraform console','console permite avaliar expressões sem aplicar alterações de infraestrutura.']
],[
['Aplique exatamente o plano salvo anteriormente no arquivo plano.tfplan, em um ambiente de teste.','terraform apply plano.tfplan','apply aceita o caminho de um plano salvo; assim você utiliza as ações desse plano em vez de gerar outro.'],
['Exiba o estado atual em formato legível por máquina, JSON. Use terraform show.','terraform show -json','A opção -json altera a saída de show para o formato de dados JSON.'],
['Exiba os valores de saída do projeto Terraform em formato JSON.','terraform output -json','output exibe as saídas, e -json as formata para leitura por programas.'],
['Mostre um plano de destruição sem remover recursos. Use terraform plan.','terraform plan -destroy','A opção -destroy altera o modo do planejamento para prever remoções; plan não aplica essas mudanças.']
]]
};

for (const [id, levels] of Object.entries(Q)) {
  levels.forEach((questions, level) => {
    const guidance = GUIDANCE[id][level];
    if (guidance.length !== questions.length) throw new Error('Dicas fora de sincronia: ' + id + ':' + level);
    questions.forEach((question, index) => {
      question[0] = guidance[index][0];
      question[3] = guidance[index][1];
    });
    for (const [prompt, answers, hint] of EXTRA[id][level]) {
      const alternatives = answers.split('¦');
      const flags = id === 'sql' ? 'i' : '';
      const normalize = (value: string) => flags ? limpar(value).toLowerCase() : limpar(value);
      questions.push([prompt, { flags, test: value => alternatives.some(answer => normalize(answer) === normalize(value)) }, alternatives[0], hint]);
    }
  });
}

// IDs compatíveis com a versão antiga: não reordene os exercícios existentes.
export const questionKey=(tech:string,level:number,index:number)=>tech+level+index;
export const questionIds=new Set(Object.entries(Q).flatMap(([tech,levels])=>levels.flatMap((questions,level)=>questions.map((_,index)=>questionKey(tech,level,index)))));

