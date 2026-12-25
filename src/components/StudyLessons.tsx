import { useRef, useState, type FormEvent } from 'react';
import { Q, questionKey } from '../data/catalog';
import { studyModules } from '../data/studyModules';
import { studyLessons, type StudyLesson } from '../data/studyLessons';
import { corrigir } from '../utils/validator';
import '../styles/study.css';

function CodeExample({code}:{code:string}) {
  const [status,setStatus]=useState('');
  const copy=async()=>{
    try {
      await navigator.clipboard.writeText(code);
      setStatus('Código copiado.');
    } catch {
      setStatus('Selecione o código e copie manualmente.');
    }
  };
  return <div className="tt-lesson-code">
    <div className="tt-code-head"><h4>Exemplo comentado</h4><button onClick={()=>void copy()}>Copiar código</button></div>
    <pre tabIndex={0}><code>{code}</code></pre>
    {status&&<p role="status">{status}</p>}
  </div>;
}

function Exercise({tech,level,index}:{tech:string;level:number;index:number}) {
  const question=Q[tech][level][index];
  const [answer,setAnswer]=useState('');
  const [attempts,setAttempts]=useState(0);
  const [result,setResult]=useState<{ok:boolean;message:string}|null>(null);
  const [revealed,setRevealed]=useState(false);
  const check=(event:FormEvent)=>{
    event.preventDefault();
    const next=attempts+(answer.trim()?1:0);
    const [ok,message]=corrigir(question,answer,next);
    setAttempts(next);
    setResult({ok,message});
  };
  return <form className="tt-mini-form" onSubmit={check}>
    <p className="tt-mini-prompt">{question[0]}</p>
    <label htmlFor="tt-mini-answer">Sua resposta</label>
    <textarea id="tt-mini-answer" rows={3} value={answer}
      onChange={event=>{setAnswer(event.target.value);setResult(null)}}
      placeholder="Digite seu comando ou código…" spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off"/>
    <div className="tt-mini-actions">
      <button type="submit" className="tt-lesson-primary">Verificar</button>
      <button type="button" aria-expanded={revealed} onClick={()=>setRevealed(value=>!value)}>{revealed?'Ocultar resposta':'Ver resposta'}</button>
    </div>
    {result&&<div role="status" className="tt-mini-feedback" data-result={result.ok?'correct':'incorrect'}><strong>{result.ok?'✅ Resposta correta!':answer.trim()?'Vamos revisar':'Escreva sua resposta'}</strong><p>{result.message}</p></div>}
    {revealed&&<div className="tt-mini-solution"><p>Uma resposta válida:</p><pre><code>{question[2]}</code></pre></div>}
  </form>;
}

function LessonPractice({tech,level,lesson}:{tech:string;level:number;lesson:StudyLesson}) {
  const [position,setPosition]=useState(0);
  return <section className="tt-mini-practice" aria-labelledby="tt-mini-title">
    <div className="tt-mini-heading"><h4 id="tt-mini-title">Fixação</h4><span>Exercício {position+1} de {lesson.exercises.length}</span></div>
    <p>Pratique o conteúdo desta aula. A tentativa não altera seu XP nem seu progresso oficial.</p>
    <Exercise key={lesson.exercises[position]} tech={tech} level={level} index={lesson.exercises[position]}/>
    {lesson.exercises.length>1&&<div className="tt-mini-navigation">
      <button disabled={position===0} onClick={()=>setPosition(value=>value-1)}>← Anterior</button>
      <button disabled={position===lesson.exercises.length-1} onClick={()=>setPosition(value=>value+1)}>Próximo exercício →</button>
    </div>}
  </section>;
}

export function StudyLessons({tech,level,cache,records,onPractice}:{tech:string;level:number;cache:Map<string,number>;records:object;onPractice:()=>void}) {
  const lessons=studyLessons[tech][level];
  const key=tech+':'+level;
  const [selected,setSelected]=useState(()=>Math.min(Math.max(cache.get(key)??0,0),lessons.length-1));
  const heading=useRef<HTMLHeadingElement>(null);
  const current=lessons[selected];
  const modules=studyModules[tech][level].map(module=>{
    const questions=module.lessons.flatMap(index=>lessons[index].exercises);
    const solved=questions.filter(index=>Object.hasOwn(records,questionKey(tech,level,index))).length;
    return {...module,solved,total:questions.length};
  });
  const select=(index:number)=>{
    if(index<0||index>=lessons.length||index===selected)return;
    cache.set(key,index);
    setSelected(index);
    requestAnimationFrame(()=>heading.current?.focus());
  };
  return <div className="tt-study">
    <header className="tt-study-header">
      <div><h3>Trilha de aprendizagem</h3><p>{modules.length} módulos · {lessons.length} aulas · {Q[tech][level].length} exercícios de fixação</p></div>
      <button onClick={onPractice}>Ir para praticar →</button>
    </header>
    <div className="tt-modules">
      {modules.map((module,index)=><button key={module.title} aria-pressed={module.lessons.includes(selected)} onClick={()=>select(module.lessons[0])}>
        <span>Módulo {index+1}{module.solved===module.total?' · ✓ Concluído':''}</span>
        <strong>{module.title}</strong>
        <progress aria-label={'Progresso no módulo '+module.title} value={module.solved} max={module.total}/>
        <small>{module.solved} de {module.total} questões resolvidas em Praticar</small>
      </button>)}
    </div>
    <div className="tt-study-layout">
      <nav className="tt-lesson-nav" aria-label="Aulas deste nível">
        {modules.map((module,position)=><div key={module.title} role="group" aria-label={'Módulo '+(position+1)+': '+module.title}>
          <p className="tt-module-label">Módulo {position+1}</p>
          {module.lessons.map(index=><button key={lessons[index].title} aria-pressed={index===selected} onClick={()=>select(index)}>
            <span className="tt-lesson-number">{String(index+1).padStart(2,'0')}</span>
            <span><strong>{lessons[index].title}</strong><small>{lessons[index].exercises.length} {lessons[index].exercises.length===1?'exercício':'exercícios'}</small></span>
          </button>)}
        </div>)}
      </nav>
      <article className="tt-lesson-article" aria-labelledby="tt-lesson-title">
        <header className="tt-lesson-heading">
          <p>Aula {selected+1} de {lessons.length}</p>
          <h3 id="tt-lesson-title" ref={heading} tabIndex={-1}>{current.title}</h3>
          <p>{current.goal}</p>
        </header>
        <section className="tt-lesson-section">
          <h4>Entenda o conceito</h4>
          <p>{current.theory}</p>
          <div className="tt-lesson-analogy"><strong>Pense assim</strong><p>{current.analogy}</p></div>
        </section>
        <CodeExample key={key+':'+selected} code={current.code}/>
        <section className="tt-lesson-section">
          <h4>Como fazer, passo a passo</h4>
          <div className="tt-lesson-steps">{current.steps.map((step,index)=><div key={step}><span>{index+1}</span><p>{step}</p></div>)}</div>
        </section>
        <section className="tt-lesson-warning"><h4>Erro comum</h4><p>{current.mistake}</p></section>
        <section className="tt-lesson-section"><h4>Na prática profissional</h4><p>{current.application}</p></section>
        <LessonPractice key={key+':'+selected} tech={tech} level={level} lesson={current}/>
        <footer className="tt-lesson-footer">
          <button disabled={selected===0} onClick={()=>select(selected-1)}>← Aula anterior</button>
          {selected<lessons.length-1?<button className="tt-lesson-primary" onClick={()=>select(selected+1)}>Próxima aula →</button>:<button className="tt-lesson-primary" onClick={onPractice}>Praticar este nível →</button>}
        </footer>
      </article>
    </div>
  </div>;
}
