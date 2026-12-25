# NextCode (antiga Trilha Tech) — React + TypeScript + Vite

Migração do HTML anterior, mantendo o conteúdo das 7 tecnologias e 112 exercícios, autenticação, modos Estudar/Praticar, níveis, sequência, XP, identidade visual e decoração natalina até 25/12/2026 (Brasília). A validação continua por padrões de resposta; o sistema não executa código.

## 1. Preparar o banco (antes de publicar)
No painel do Supabase, abra o projeto atual > **SQL Editor** > **New query**. Copie e execute o conteúdo de `supabase/001_progress.sql`. O script adiciona uma tabela nova, sem alterar as contas existentes. Confirme no Table Editor a tabela `trilha_question_completions`.

- Cada usuário autenticado só pode ler/inserir suas próprias conclusões (RLS).
- Uma conclusão por usuário e ID de questão; sem duplicação em múltiplos dispositivos.
- Nenhuma chave de administrador é necessária. Não coloque `service_role` ou `sb_secret_` no front-end.
- O progresso antigo salva-se no armazenamento local do navegador por conta. Ao entrar no mesmo domínio e navegador, seus IDs de exercícios e XP são migrados automaticamente, preservando o total quando não há conflito com dados na nuvem. O XP histórico agregado é dividido entre as conclusões porque o sistema antigo não guardava XP por questão. Se a mesma questão já existir na nuvem, mantém-se o primeiro registro. As datas migradas são de sincronização, não as datas originais de conclusão.
- O XP ainda é informado pelo cliente, por isso não serve como pontuação de ranking competitivo confiável. Um futuro ranking deverá validar respostas no servidor.
- Esta etapa armazena conclusões, XP e horário de registro. Histórico de tentativas, tempo de estudo e taxa de acerto ficam para uma etapa posterior.

## 2. Rodar localmente (opcional)
Instale Node 22 (ou 24). Abra esta pasta no VS Code e execute:
```bash
npm ci
npm run dev
```
Abra a URL mostrada pelo terminal (normalmente http://localhost:5173). Se quiser testar cadastro ou recuperação local, adicione exatamente essa URL em Authentication > URL Configuration > Redirect URLs no Supabase. A autenticação já está configurada com a URL e a chave pública atuais. O arquivo `.env.example` mostra como sobrescrever essas duas configurações sem alterar o código.

## 3. Atualizar na Vercel
A versão no ar não foi modificada. Faça backup do repositório original (ou use uma branch nova antes de publicar).
1. Extraia o ZIP. Na raiz do repositório existente, substitua o HTML antigo e adicione **todos** os arquivos e diretórios do pacote, incluindo `src/`, `supabase/`, `tests/`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `.gitignore`, `.env.example` e README. Não envie node_modules/.
2. Em Vercel > projeto > Settings > Build and Deployment: framework **Vite**, Root Directory `./`, Build Command `npm run build`, Output Directory `dist`. Node 22.x ou 24.x. Não é necessário alterar domínio.
3. Se preferir usar variáveis de ambiente, configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY. Os valores públicos do projeto atual já estão no código; não use segredos no front-end.
4. Faça commit e confira o deploy. É recomendado usar uma branch/Preview Deployment antes de juntar à main. Se o domínio de preview não estiver autorizado no Supabase, login com e-mail/senha pode funcionar, mas links de confirmação/recuperação exigem redirecionamento autorizado; não altere o Site URL de produção.
5. Valide no endereço de produção existente: https://trilha-tech-lemon.vercel.app/ . Mantenha esta URL como Site URL, sem #sql.

## 4. Verificação de integração real
- Entre no navegador em que resolveu questões na versão antiga. O indicador deve mostrar "Progresso salvo na nuvem".
- Resolva uma nova questão; confira sua linha na tabela. Faça login com a mesma conta em uma janela privada/outro dispositivo e confira o progresso.
- Faça o mesmo com uma segunda conta de teste. Ela deve iniciar sem ter o progresso da primeira. Confirme que os registros pertencem a usuários diferentes.
- Tente uma questão sem conexão; a conclusão fica no cache do navegador, desde que o armazenamento local esteja disponível. Reconecte e aguarde a sincronização.
- Se houver falha, confira se executou o SQL, e use "Tentar novamente". Não apague os dados do navegador antes de validar o progresso antigo.
- Teste cadastro, saída e recuperação de senha.

## 5. Arquitetura
- `src/pages/`: login/cadastro e painel.
- `src/components/`: marca, exercícios e decoração.
- `src/data/catalog.ts`: lições e questões, com IDs compatíveis com a versão antiga.
- `src/utils/validator.ts`: correção existente.
- `src/services/supabase.ts`: cliente Supabase.
- `src/services/progress.ts`: lógica de cache, migração e sincronização.
- `src/services/progressRepository.ts`: operações no banco.
- `src/hooks/useProgress.ts`: ligação da sincronização com React.
- `src/styles/global.css`: CSS.
- `src/assets/`: ilustração incorporada no build.
- `supabase/`: migração de banco.
- `tests/`: testes automatizados.

```bash
npm test
npm run build
```
Build e testes de unidade executados com sucesso na preparação do pacote. Teste em Chromium usando API simulada: login, estudo, prática, logout e largura mobile. O banco real do Supabase e o deploy precisam ser validados após a execução do SQL.

Documentação: https://supabase.com/docs/guides/database/postgres/row-level-security
