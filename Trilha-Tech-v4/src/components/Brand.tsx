export function Brand({mobile=false,subtitle=false}:{mobile?:boolean;subtitle?:boolean}){
 return <div className={'brand'+(mobile?' auth-mobile-brand':'')}><div className="mark" aria-hidden="true">&lt;/&gt;</div><div><h1>Trilha Tech</h1>{subtitle&&<p>Aprenda tecnologia na prática</p>}</div></div>
}
