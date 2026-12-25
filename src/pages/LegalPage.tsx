import { useEffect } from 'react';

export type LegalDoc='privacidade'|'termos';
export const legalDoc=(search:string):LegalDoc|null=>{const page=new URLSearchParams(search).get('pagina');return page==='privacidade'||page==='termos'?page:null};
const UPDATED='25 de dezembro de 2026';

export function LegalLinks(){
 return <nav className="legal-links" aria-label="Informações legais">
  <a href="?pagina=privacidade" target="_blank" rel="noopener">Política de privacidade</a>
  <a href="?pagina=termos" target="_blank" rel="noopener">Termos de uso</a>
 </nav>;
}

function Privacy(){return <>
 <h1>Política de privacidade</h1><p>Atualizada em {UPDATED}.</p>
 <h2>1. Quem é o responsável</h2>
 <p>O NextCode é um projeto educacional gratuito mantido por Cauê Araújo, controlador dos dados tratados aqui. O canal para assuntos de privacidade é o formulário <strong>Meus dados e privacidade</strong>, no painel inicial, depois de entrar na sua conta.</p>
 <h2>2. Quais dados tratamos</h2>
 <ul>
  <li><strong>Cadastro:</strong> nome, e-mail e senha. A senha é guardada de forma criptografada pelo serviço de autenticação.</li>
  <li><strong>Login com Google:</strong> nome, e-mail e foto do perfil informados pelo Google. Não recebemos a sua senha do Google.</li>
  <li><strong>Estudo:</strong> questões concluídas, XP, sequência de acertos, conquistas, datas e questões marcadas para revisão. As respostas enviadas são conferidas no servidor.</li>
  <li><strong>Perfil de jogador:</strong> o apelido que você escolher e o saldo de moedas, calculado a partir das questões concluídas, além dos itens comprados e equipados na Loja. Moedas não têm valor em dinheiro.</li>
  <li><strong>Ranking (opcional, desligado até você entrar):</strong> quem participa mostra aos demais usuários conectados o apelido, o avatar, o nível e a pontuação; nunca o nome completo ou o e-mail. Os três primeiros de cada temporada de 15 dias recebem moedas. Você pode sair a qualquer momento.</li>
  <li><strong>Pedidos de privacidade:</strong> o tipo e o texto que você enviar.</li>
  <li><strong>Registros técnicos:</strong> endereço IP, tipo de navegador e horário de acesso, registrados pelos provedores de hospedagem e banco de dados.</li>
 </ul>
 <h2>3. Para que usamos e com que base legal</h2>
 <ul>
  <li>Criar sua conta, salvar seu progresso e atender o serviço que você pediu (LGPD, art. 7º, V).</li>
  <li>Proteger o site contra abusos e resolver falhas (legítimo interesse, art. 7º, IX).</li>
  <li>Responder a pedidos e cumprir obrigações legais (art. 7º, II).</li>
 </ul>
 <p>Não vendemos dados e não exibimos publicidade.</p>
 <h2>4. Com quem os dados são compartilhados</h2>
 <ul>
  <li><strong>Supabase:</strong> autenticação e banco de dados, em servidores nos Estados Unidos.</li>
  <li><strong>Vercel:</strong> hospedagem do site.</li>
  <li><strong>Google:</strong> login com Google, quando você o escolhe, e entrega das fontes e do ícone do botão, o que envia seu endereço IP ao Google ao abrir o site.</li>
 </ul>
 <p>Esses provedores podem tratar dados fora do Brasil.</p>
 <h2>5. Cookies e armazenamento no navegador</h2>
 <p>Usamos o armazenamento local do navegador apenas para o funcionamento do site: manter você conectado, lembrar o tema, guardar o progresso e a lista de revisão quando não há internet e registrar respostas que você já consultou. Não usamos cookies de publicidade nem de medição de audiência, por isso não há aviso pedindo consentimento. Serviços do Google podem usar cookies próprios na tela de login deles.</p>
 <p>Você pode apagar esses dados nas configurações do navegador. Isso encerra sua sessão e apaga o que ainda não foi sincronizado.</p>
 <h2>6. Por quanto tempo guardamos</h2>
 <p>Enquanto a conta existir. Quando você pede a exclusão, a conta e os dados ligados a ela são apagados, salvo o que a lei obrigar a manter. Cópias de segurança e registros técnicos dos provedores expiram conforme os prazos deles.</p>
 <h2>7. Seus direitos</h2>
 <p>Você pode pedir confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre compartilhamento e revogação de consentimento (LGPD, art. 18). Envie o pedido pelo formulário no painel. Procuramos responder em até 15 dias. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</p>
 <h2>8. Crianças e adolescentes</h2>
 <p>O NextCode é voltado a maiores de 18 anos. Menores só devem usar com autorização e acompanhamento dos pais ou responsáveis. Se soubermos de uma conta de menor sem essa autorização, ela poderá ser excluída.</p>
 <h2>9. Segurança e mudanças</h2>
 <p>Cada conta só acessa os próprios dados e a conexão é criptografada. Nenhum sistema é totalmente seguro; incidentes relevantes serão comunicados como a lei exige. Se esta política mudar, a data acima será atualizada.</p>
</>}

function Terms(){return <>
 <h1>Termos de uso</h1><p>Atualizados em {UPDATED}.</p>
 <h2>1. O serviço</h2>
 <p>O NextCode é uma plataforma gratuita de estudo de programação e tecnologia, mantida por Cauê Araújo. Ao criar uma conta ou continuar com o Google, você concorda com estes termos e declara ter lido a <a href="?pagina=privacidade">política de privacidade</a>.</p>
 <h2>2. Quem pode usar</h2>
 <p>Maiores de 18 anos. Menores apenas com autorização e acompanhamento dos pais ou responsáveis.</p>
 <h2>3. Sua conta</h2>
 <p>Informe dados verdadeiros, guarde sua senha e não use a conta de outra pessoa.</p>
 <h2>4. O que não é permitido</h2>
 <ul><li>Tentar invadir, sobrecarregar ou burlar o site, o banco de dados ou a pontuação.</li><li>Usar o NextCode para atividades ilegais.</li><li>Copiar o conteúdo para revenda sem autorização.</li></ul>
 <p>Contas que descumprirem estas regras podem ser suspensas ou excluídas.</p>
 <h2>5. Conteúdo</h2>
 <p>As aulas e exercícios têm finalidade educativa e podem conter erros. Teste comandos em ambiente de estudo antes de usá-los em sistemas reais. XP, moedas, níveis e conquistas não são certificados e não têm valor financeiro. Nomes e marcas de tecnologias pertencem aos seus donos, sem vínculo com o NextCode.</p>
 <h2>6. Disponibilidade e responsabilidade</h2>
 <p>O site pode ficar fora do ar, mudar ou ser encerrado. Buscamos preservar seu progresso, mas não garantimos funcionamento sem interrupções. Nada nestes termos reduz direitos que a lei brasileira garante a você.</p>
 <h2>7. Encerramento, mudanças e lei aplicável</h2>
 <p>Você pode pedir a exclusão da conta pelo formulário no painel. Mudanças nestes termos terão a data atualizada. Aplica-se a lei brasileira.</p>
</>}

export function LegalPage({doc}:{doc:LegalDoc}){
 useEffect(()=>{document.title=(doc==='privacidade'?'Política de privacidade':'Termos de uso')+' — NextCode'},[doc]);
 return <main className="legal-page">
  <p><a href="./">← Ir para o NextCode</a></p>
  <article>{doc==='privacidade'?<Privacy/>:<Terms/>}</article>
  <LegalLinks/>
 </main>;
}
