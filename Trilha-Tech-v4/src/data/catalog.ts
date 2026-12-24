import { limpar } from "../utils/validator";
export type Lesson = [string, string, string];
export interface Technology {nome:string; cor:string; sobre:string; n:Lesson[][]}
export interface AnswerPattern {flags:string; test:(input:string)=>boolean}
export type Question = [string, AnswerPattern, string];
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

// IDs compatíveis com a versão antiga: não reordene os exercícios existentes.
export const questionKey=(tech:string,level:number,index:number)=>tech+level+index;
export const questionIds=new Set(Object.entries(Q).flatMap(([tech,levels])=>levels.flatMap((questions,level)=>questions.map((_,index)=>questionKey(tech,level,index)))));
