import type { User } from '@supabase/supabase-js';
import { Q, T, questionKey } from '../data/catalog';
import type { Snapshot } from '../services/progress';

const format = new Intl.NumberFormat('pt-BR');
const percent = (done: number, total: number) => total ? Math.round(done / total * 100) : 0;

export function profileStats(records: Snapshot['records']) {
  const technologies = Object.entries(T).map(([id, item]) => {
    const levels = Q[id].map((questions, level) => ({
      total: questions.length,
      done: questions.filter((_, index) => Object.hasOwn(records, questionKey(id, level, index))).length,
    }));
    const total = levels.reduce((sum, level) => sum + level.total, 0);
    const done = levels.reduce((sum, level) => sum + level.done, 0);
    return { id, name: item.nome, color: item.cor, levels, total, done, percent: percent(done, total) };
  });
  const done = technologies.reduce((sum, tech) => sum + tech.done, 0);
  const total = technologies.reduce((sum, tech) => sum + tech.total, 0);
  const practiced = technologies.filter(tech => tech.done > 0);
  const mostPracticed = practiced.filter(tech => tech.done === Math.max(...practiced.map(item => item.done)));
  const bestProgress = practiced.filter(tech => practiced.every(item => tech.done * item.total >= item.done * tech.total));
  return { technologies, done, total, percent: percent(done, total), practiced, mostPracticed, bestProgress };
}

export function Profile({ user, snapshot, onBack, onPractice }: {
  user: User;
  snapshot: Snapshot;
  onBack: () => void;
  onPractice: (tech: string) => void;
}) {
  const name = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : '';
  const identity = name || user.email?.split('@')[0] || 'Estudante';
  const initials = identity.split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase();
  const stats = profileStats(snapshot.records);
  const names = (items: typeof stats.technologies) => items.map(tech => tech.name).join(', ');
  return <section className="tt-profile" aria-labelledby="tt-profile-title">
    <div className="tt-profile-heading">
      <h2 id="tt-profile-title" tabIndex={-1}>Meu perfil</h2>
      <button onClick={onBack}>← Voltar aos estudos</button>
    </div>
    <div className="tt-profile-hero">
      <div className="tt-profile-identity">
        <div className="tt-profile-avatar" aria-hidden="true">{initials}</div>
        <div>
          <h3>{identity}</h3>
          <p>{user.email || 'E-mail não informado'}</p>
        </div>
      </div>
      <div className="tt-profile-overall">
        <div><span>Progresso geral</span><strong>{stats.percent}%</strong></div>
        <progress aria-label="Progresso geral do perfil" max={stats.total || 1} value={stats.done}/>
        <p>{stats.done} de {stats.total} questões concluídas</p>
      </div>
    </div>
    <div className="tt-profile-metrics">
      <div className="tt-profile-metric"><span>Experiência acumulada (XP)</span><strong>{format.format(snapshot.points)} <small>XP</small></strong><p>Seus pontos conquistados</p></div>
      <div className="tt-profile-metric"><span>Questões resolvidas</span><strong>{format.format(stats.done)} <small>/ {stats.total}</small></strong><p>Questões únicas respondidas corretamente</p></div>
      <div className="tt-profile-metric"><span>Tecnologias iniciadas</span><strong>{stats.practiced.length} <small>/ {stats.technologies.length}</small></strong><p>Com pelo menos uma questão resolvida</p></div>
    </div>
    <div className="tt-profile-insights">
      <div className="tt-profile-panel">
        <h3>Mais praticada{stats.mostPracticed.length > 1 ? 's' : ''}</h3>
        <strong>{names(stats.mostPracticed) || 'Ainda sem atividade'}</strong>
        <p>{stats.mostPracticed.length ? stats.mostPracticed[0].done + ' questões resolvidas por tecnologia' : 'Resolva sua primeira questão para começar.'}</p>
      </div>
      <div className="tt-profile-panel">
        <h3>Maior progresso</h3>
        <strong>{names(stats.bestProgress) || 'Ainda sem atividade'}</strong>
        <p>{stats.bestProgress.length ? stats.bestProgress[0].percent + '% dos exercícios concluídos' : 'O progresso será calculado após os acertos.'}</p>
      </div>
    </div>
    <section className="tt-profile-technologies" aria-labelledby="tt-technology-title">
      <h3 id="tt-technology-title">Desempenho por tecnologia</h3>
      <p>Acompanhe a conclusão dos exercícios em cada nível.</p>
      <div className="tt-profile-tech-grid">
        {stats.technologies.map(tech => <article className="tt-profile-tech" key={tech.id}>
          <div className="tt-profile-tech-heading">
            <h4><span className="tt-profile-tech-dot" style={{ background: tech.color }} aria-hidden="true"/>{tech.name}</h4>
            <strong>{tech.percent}%</strong>
          </div>
          <progress aria-label={'Progresso em ' + tech.name} max={tech.total || 1} value={tech.done}/>
          <p>{tech.done} de {tech.total} questões concluídas</p>
          <div className="tt-profile-levels">{tech.levels.map((level, i) => <span key={i}>{['Iniciante', 'Intermediário'][i] || 'Nível ' + (i + 1)} <b>{level.done}/{level.total}</b></span>)}</div>
          <button onClick={() => onPractice(tech.id)}>{tech.done ? 'Continuar praticando' : 'Começar a praticar'} →</button>
        </article>)}
      </div>
      <p className="tt-profile-note">Os indicadores consideram questões concluídas, não o total de tentativas nem uma certificação de conhecimento. XP e pontos representam o mesmo saldo atual.</p>
    </section>
  </section>;
}
