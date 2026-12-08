'use client';
import {useState} from 'react';
import ClampViewer from './clamp-viewer';
import downloaded from './downloaded-images.json';
import {sources,pictures,suppliedReferencePhotos,steps,refs,groups,risks,applications,feasibility,recommended} from './data';
const nav=[['conceito','Conceito'],['funcionamento','Funcionamento'],['referencias','Referências'],['componentes','Componentes'],['seguranca','Desafios e segurança'],['aplicacoes','Aplicações'],['produtividade','Produtividade'],['viabilidade','Viabilidade'],['configuracao','Configuração'],['fontes','Fontes']];
const names={actuator:'Thomson – Electrak LL',gear:'SEW-EURODRIVE – motorredutores',battery:'Victron – Lithium SuperPack NG',plc:'Siemens – SIMATIC S7-1200 G2',railcatalog:'Conductix-Wampfler – catálogo de barramentos',rectcatalog:'HepcoMotion – catálogo de circuitos retangulares',sg:'Probst SG',eich:'Eichinger – catálogo de pinças',akz:'Probst AKZ-UNI-H',genesis:'Robopac Genesis Futura HS',helix:'Robopac Helix 4 EVO',lantech:'Lantech Q Automatic',prt:'HepcoMotion PRT2',hepbr:'HepcoMotion Brasil',cad:'HepcoMotion – arquivos CAD',futura:'Robopac Genesis Futura 40',nr11:'MTE – NR-11',nr12:'MTE – NR-12'};
function Link({href,children}){return <a href={href} target="_blank" rel="noreferrer">{children} ↗</a>}
function Section({id,title,subtitle,children}) {
  return <section id={id} className="project-section">
    <div className="sectionhead">
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {children}
  </section>;
}

const publicUrl = path => path.startsWith('/') ? (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + path : path;
const conceptImage = publicUrl('/images/prototipo.png');

function ProjectImage({file, width, height, alt, caption, className = ''}) {
  const src = publicUrl(`/images/${file}`);
  return <figure className={`project-image ${className}`}>
    <a href={src} target="_blank" rel="noreferrer" aria-label={`Ampliar ${caption.toLowerCase()} (nova aba)`}>
      <img src={src} width={width} height={height} alt={alt} loading="lazy" />
    </a>
    <figcaption>{caption}</figcaption>
  </figure>;
}

function ProjectHeader() {
  return <header className="top">
    <div className="top-inner">
      <a className="brand" href="#top"><span className="mark" aria-hidden="true">P</span>Pinça <b>Envolvedora</b></a>
      <nav className="primary-nav" aria-label="Navegação principal">
        <a href="#conceito">Conceito</a>
        <a href="#funcionamento">Funcionamento</a>
        <a href="#componentes">Componentes</a>
        <a href="#produtividade">Produtividade</a>
      </nav>
      <div className="header-actions">
        <details className="index-menu">
          <summary>Índice</summary>
          <nav aria-label="Índice do estudo">
            {nav.map(([id, label]) => <a key={id} href={'#' + id} onClick={event => { event.currentTarget.closest('details').open = false; }}>{label}</a>)}
          </nav>
        </details>
        <button className="secondary print" onClick={() => window.print()}>Imprimir / PDF</button>
      </div>
    </div>
  </header>;
}

function ProjectHero() {
  return <div className="hero" id="top">
    <div className="hero-inner">
      <div className="hero-copy">
        <p className="eyebrow">Estudo conceitual · Movimentação industrial</p>
        <h1>Pinça transportadora <em>com envolvedora stretch</em></h1>
        <p className="hero-description">Envolve, fecha e transporta blocos paletizados em um único ciclo, com a bobina de filme guiada por um trilho orbital.</p>
        <div className="hero-actions">
          <a className="primary" href="#funcionamento">Ver funcionamento <span aria-hidden="true">↓</span></a>
          <a className="secondary" href="#conceito">Explorar o conceito</a>
        </div>
      </div>
      <div className="hero-model">
        <div className="model-header"><span>Modelo interativo</span><small>Three.js</small></div>
        <ClampViewer fallbackSrc={conceptImage} />
        <img className="print-model" src={conceptImage} alt="Render conceitual da pinça envolvedora" />
      </div>
    </div>
    <dl className="stats" aria-label="Características do conceito">
      <div><dt>Mandíbulas opostas</dt><dd>02</dd></div>
      <div><dt>Faces envolvidas</dt><dd>04</dd></div>
      <div><dt>Ciclo integrado</dt><dd>01</dd></div>
    </dl>
  </div>;
}
function Table({head,rows}){return <div className="table-scroll"><table><thead><tr>{head.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}>{x}</td>)}</tr>)}</tbody></table></div>}
function Diagram({kind='clamp',closed=false}){const steel='#b6c4d3',yellow='#e7aa25',blue='#356ba5',gray='#788b9b',brick='#b97855';return <svg className="diagram" viewBox="0 0 400 250" role="img" aria-label={'Esquema conceitual: '+kind}><rect width="400" height="250" rx="12" fill="#edf1f5"/><g stroke="#dbe3eb" strokeWidth="1">{Array.from({length:13},(_,i)=><path key={i} d={`M${i*32} 0V250 M0 ${i*22}H400`}/>)}</g>{(kind==='clamp'||kind==='wrapper')&&<><g fill={brick} stroke="#865338">{Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=><rect key={i+'-'+j} x={120+j*32} y={108+i*27} width="30" height="25" rx="2"/>))}</g><path d="M200 12V36 M75 76L252 35 148 35 325 76" stroke={yellow} strokeWidth="10" fill="none" strokeLinejoin="round"/><circle cx="200" cy="52" r="6" fill={gray}/><path d={closed?'M75 76L92 204H120 M325 76L308 204H280':'M75 76V204H97 M325 76V204H303'} stroke={yellow} strokeWidth="12" fill="none" strokeLinejoin="round"/><rect x="100" y="84" width="200" height="10" rx="4" fill={blue}/>{kind==='wrapper'&&<><rect x="183" y="93" width="35" height="82" rx="8" fill={steel} stroke={gray}/><path d="M216 110L280 130 280 163 216 142Z" fill="#75b4e5" opacity=".5"/></>}<text x="200" y="235" textAnchor="middle">{closed?'Mandíbulas fechadas':'Duas mandíbulas opostas'}</text></>}{kind==='track'&&<><rect x="65" y="32" width="270" height="165" rx="26" fill="none" stroke={blue} strokeWidth="12"/><rect x="105" y="65" width="190" height="100" fill={brick} opacity=".8"/><path d="M30 55V175 M370 55V175" stroke={yellow} strokeWidth="15"/><rect x="174" y="185" width="52" height="27" rx="4" fill={gray}/><circle cx="200" cy="198" r="10" fill="#fff"/><text x="200" y="119" textAnchor="middle" fill="#fff">BLOCOS</text><text x="200" y="232" textAnchor="middle">Face livre · estacionamento</text><path d="M90 32H220l-12 -8m12 8-12 8" stroke="#fff" strokeWidth="2" fill="none"/></>}{kind==='tension'&&<><rect x="310" y="46" width="74" height="145" rx="4" fill={brick}/>{[[48,98,32],[132,78,17],[188,122,17],[254,150,14]].map(([x,y,r],i)=><g key={i}><circle cx={x} cy={y} r={r} fill={steel} stroke={gray} strokeWidth="3"/><circle cx={x} cy={y} r="4" fill={gray}/></g>)}<path d="M48 66L132 61Q155 63 149 84L171 122Q188 147 205 122L242 150Q254 173 268 150L310 115" fill="none" stroke={blue} strokeWidth="4"/><path d="M254 150L234 207" stroke={gray} strokeWidth="7"/><circle cx="234" cy="207" r="7" fill={gray}/><text x="48" y="155" textAnchor="middle">Bobina</text><text x="158" y="32" textAnchor="middle">Pré-estiramento</text><text x="253" y="228" textAnchor="middle">Dancer</text><text x="346" y="120" textAnchor="middle" fill="#fff">Carga</text></>}{kind==='drive'&&<><rect x="42" y="66" width="110" height="78" rx="12" fill={gray}/>{Array.from({length:6},(_,i)=><path key={i} d={`M${58+i*13} 72V138`} stroke={steel} strokeWidth="4"/>)}<rect x="152" y="79" width="58" height="52" rx="7" fill={blue}/><circle cx="244" cy="133" r="37" fill={yellow} stroke={gray} strokeWidth="7" strokeDasharray="8 4"/><circle cx="244" cy="133" r="10" fill={gray}/><path d="M210 104H244V133 M190 175H365" stroke={gray} strokeWidth="10"/>{Array.from({length:12},(_,i)=><rect key={i} x={190+i*15} y="163" width="8" height="13" fill={gray}/>)}<text x="90" y="55" textAnchor="middle">Motor</text><text x="180" y="55" textAnchor="middle">Redutor</text><text x="274" y="218" textAnchor="middle">Pinhão / cremalheira</text></>}{kind==='vertical'&&<><rect x="98" y="25" width="28" height="190" fill={blue}/><rect x="79" y="25" width="8" height="190" fill={gray}/><rect x="89" y="91" width="93" height="30" rx="4" fill={gray}/><rect x="159" y="120" width="39" height="83" rx="8" fill={steel} stroke={gray}/><path d="M235 42V200m-8 -145 8 -13 8 13m-16 132 8 13 8 -13" stroke={blue} strokeWidth="3" fill="none"/><text x="258" y="120">Curso vertical</text><text x="130" y="237" textAnchor="middle">Guia e carro</text></>}{kind==='cut'&&<><rect x="30" y="93" width="120" height="40" fill={gray}/><path d="M150 72L202 100M150 155L202 127" stroke={yellow} strokeWidth="13" strokeLinecap="round"/><path d="M202 115H358" stroke={blue} strokeWidth="4"/><path d="M246 60V180" stroke="#e55343" strokeWidth="3" strokeDasharray="5 4"/><rect x="320" y="73" width="56" height="97" rx="5" fill={brick}/><text x="95" y="82" textAnchor="middle">Atuador</text><text x="172" y="188" textAnchor="middle">Garra</text><text x="246" y="46" textAnchor="middle">Corte</text><text x="344" y="194" textAnchor="middle">Carga</text></>}{kind==='power'&&<><rect x="24" y="62" width="100" height="104" rx="8" fill={blue}/><path d="M54 60V48H94V60 M55 103H93M74 84V122" stroke="#fff" strokeWidth="4"/><path d="M155 82H247M155 100H247M155 118H247" stroke={gray} strokeWidth="7"/><rect x="184" y="122" width="34" height="40" fill={yellow}/><circle cx="302" cy="91" r="25" fill={gray}/><circle cx="352" cy="146" r="25" fill={gray}/><path d="M283 73L371 128 371 164 283 110Z" stroke={blue} strokeWidth="5" strokeDasharray="6 3" fill="none"/><text x="74" y="192" textAnchor="middle">Bateria</text><text x="201" y="192" textAnchor="middle">Barramento</text><text x="326" y="192" textAnchor="middle">Corrente</text></>}{kind==='control'&&<><rect x="36" y="62" width="140" height="126" rx="5" fill={gray}/><rect x="52" y="78" width="78" height="50" fill="#354a60"/>{Array.from({length:6},(_,i)=><circle key={i} cx={55+i*18} cy="151" r="4" fill="#9ff3b3"/>)}<path d="M176 92H240V50H315 M176 126H315 M176 161H240V201H315" stroke={blue} strokeWidth="3" fill="none"/>{[35,111,186].map(y=><rect key={y} x="315" y={y} width="50" height="30" rx="5" fill={yellow}/>)}<text x="106" y="211" textAnchor="middle">CLP</text><text x="333" y="25" textAnchor="middle">Sensores</text></>}{['brick','concrete','paver','tile','warehouse'].includes(kind)&&<><path d="M42 192H358" stroke={gray} strokeWidth="6"/>{Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=><rect key={i+'-'+j} x={63+j*55} y={62+i*30} width="51" height="26" rx={kind==='paver'?7:2} fill={kind==='concrete'||kind==='paver'?gray:brick} stroke="#52616c"/>))}{kind==='warehouse'&&<path d="M36 60L200 12 364 60V195 M36 60V195" fill="none" stroke={blue} strokeWidth="7"/>}<text x="200" y="225" textAnchor="middle">Carga organizada</text></>}</svg>}
function Photo({id, source, label, kind}) {
  const [attempt, setAttempt] = useState(0);
  const supplied = suppliedReferencePhotos[id];
  const remote = pictures[id];
  const options = [supplied, downloaded[id], remote].filter(Boolean);
  const url = options[attempt];
  let caption = 'Esquema ilustrativo próprio';
  if (url) caption = url === supplied ? 'Foto fornecida pelo autor' : 'Referência visual do fabricante';

  return <figure className="photo">
    {url ? (
      <a href={publicUrl(url)} target="_blank" rel="noreferrer">
        <img key={url} src={publicUrl(url)} alt={label} loading="lazy" referrerPolicy="no-referrer" onError={() => setAttempt(value => value + 1)} />
      </a>
    ) : (
      <>
        <Diagram kind={kind} />
        <p className="photo-error">Imagem externa indisponível. {remote && <Link href={remote}>Abrir imagem do fabricante</Link>}</p>
      </>
    )}
    <figcaption>{label} · {caption} · <Link href={sources[source]}>Fonte</Link>{remote && <> · <Link href={remote}>Imagem do fabricante</Link></>}</figcaption>
  </figure>;
}
function Simulator(){const items=[['Posicionamento',15,5,60],['Aplicação do stretch',25,10,120],['Movimentações intermediárias eliminadas ( por funcionarios via palleteira etc)',35,0,120],['Transporte e liberação',20,5,90],['Corte e finalização',5,5,30]];const [values,setValues]=useState(items.map(x=>x[1]));const current=values.reduce((a,b)=>a+b,0),next=current-values[2];const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1});return <div className="sim"><div><h3>Parâmetros do ciclo</h3>{items.map(([name,def,min,max],i)=><label className="range" key={name}><span>{name}<b>{values[i]} s</b></span><input type="range" min={min} max={max} step="5" value={values[i]} onChange={e=>setValues(v=>v.map((x,j)=>j===i?Number(e.target.value):x))}/></label>)}<button className="secondary" onClick={()=>setValues(items.map(x=>x[1]))}>Restaurar valores</button></div><div className="sim-result"><small>GANHO TEÓRICO DE PRODUTIVIDADE</small><div className="gain">+{fmt((current/next-1)*100)}%</div><div className="bar-label">Processo separado <b>{current} s</b></div><div className="bar"><i style={{width:'100%'}}/></div><div className="bar-label">Pinça envolvedora <b>{next} s</b></div><div className="bar green"><i style={{width:100*next/current+'%'}}/></div><div className="metrics"><div><strong>{fmt(3600/current)}</strong><small>Cargas/h · separado</small></div><div><strong>{fmt(3600/next)}</strong><small>Cargas/h · integrado</small></div></div></div></div>}
export default function Home() {
  const [stage, setStage] = useState(0);
  const [filter, setFilter] = useState('Todos');
  const [search, setSearch] = useState('');

  return <>
    <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
    <ProjectHeader />
    <main id="conteudo">
      <ProjectHero />
      <div className="shell">
        <Section id="conceito" title="Estrutura do protótipo" subtitle="Duas mandíbulas opostas fazem a pega. O trilho retangular guia a bobina ao redor da carga.">
          <ProjectImage file="prototipo.png" width={1774} height={887}
            alt="Render da pinça envolvedora nas etapas de posicionamento, aplicação do filme e transporte."
            caption="Render conceitual do ciclo de trabalho" className="concept-render" />
          <div className="concept-layout">
            <ProjectImage file="vista-isometrica.png" width={282} height={360} alt="Perspectiva da pinça sobre a carga, com trilho orbital e carro aplicador."
              caption="Perspectiva isométrica" />
            <div>
              <p className="concept-description">O equipamento é suspenso por ponte rolante, pórtico ou guindaste. A carga permanece apoiada durante a embalagem. A pinça só fecha e eleva os blocos depois que o carro estaciona.</p>
              <div className="grid two features">
                {[
                  ['Pinça mecânica', 'Duas mandíbulas opostas e uma tesoura que fecha pela elevação.'],
                  ['Trilho orbital', 'Trilho retangular com cantos arredondados, acima da carga.'],
                  ['Carro envolvedor', 'Percorre as quatro faces aplicando filme sob tensão.'],
                  ['Estação de estacionamento', 'Posição em uma face livre, fora da área de aperto.'],
                ].map(([title, description]) => <article className="tile" key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>)}
              </div>
            </div>
          </div>
        </Section>
        <Section id="funcionamento" title="Funcionamento do equipamento" subtitle="A embalagem acontece com a pinça aberta e a carga apoiada.">
          <div className="grid two operation-layout">
            <ProjectImage file="vista-superior.png" width={593} height={451}
              alt="Planta da pinça com carga central, mandíbulas nas laterais e trilho orbital ao redor."
              caption="Planta · Vista superior" />
            <article className="panel sequence">
              <h3>Sequência visual</h3>
              <div className="tabs" role="group" aria-label="Etapa da operação">
                {['Aberta', 'Envolvendo', 'Fechada'].map((label, index) => <button type="button" key={label}
                  className={stage === index ? 'active' : ''} aria-pressed={stage === index}
                  onClick={() => setStage(index)}>{label}</button>)}
              </div>
              <Diagram kind={stage === 1 ? 'wrapper' : 'clamp'} closed={stage === 2} />
              <p aria-live="polite">{[
                'A carga está apoiada e a tesoura permanece aberta.',
                'O rolo circula no trilho e aplica filme à carga apoiada.',
                'Com o carro estacionado na face livre, a pinça pode fechar e elevar a carga.',
              ][stage]}</p>
            </article>
          </div>
          <div className="grid two detail-layout">
            <ProjectImage file="vista-frontal.png" width={501} height={516} alt="Corte frontal com tesoura, ponto de içamento, trilho, bobina e palete."
              caption="Vista frontal · Corte" />
            <ProjectImage file="detalhe-carro.png" width={252} height={247} alt="Detalhe do carro envolvedor com motor, roletes de guia e bobina de filme."
              caption="Detalhe do carro envolvedor" />
          </div>
          <div className="timeline">{steps.map(([title, description], index) => <article key={title}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div><h3>{title}</h3><p>{description}</p></div>
          </article>)}</div>
          <div className="notice"><b>Ordem da operação.</b> Posicionar aberta → envolver → cortar e fixar → estacionar e travar → puxar para cima e fechar → transportar.</div>
        </Section>
        <Section id="referencias" title="Referências de equipamentos existentes" subtitle="Tecnologias comerciais utilizadas como referência, não como comprovação de viabilidade da integração."><div className="tabs">{['Todos','Pinças','Envolvedoras','Trilhos'].map(t=><button className={filter===t?'active':''} key={t} onClick={()=>setFilter(t)}>{t}</button>)}</div><div className="grid two">{refs.filter(r=>filter==='Todos'||r[0]===filter).map(([category,title,desc,source,photo,kind])=><article className="ref" key={title}><Photo id={photo} source={source} label={title} kind={kind}/><div className="refbody"><small>{category}</small><h3>{title}</h3><p>{desc}</p><Link href={sources[source]}>Site do fabricante</Link></div></article>)}</div><p>Para o trilho: <Link href={sources.hepbr}>HepcoMotion Brasil</Link> · <Link href={sources.cad}>Modelos CAD</Link> · <Link href={sources.rectcatalog}>Catálogo com circuito retangular</Link>. Para a pinça, manter o acionamento mecânico da tesoura e adaptar a geometria dos braços.</p></Section>
<Section id="componentes" title="Peças e mecanismos necessários" subtitle="Lista funcional preliminar, sem dimensões ou quantidades definitivas."><label className="search">Buscar componentes<input placeholder="Ex.: motor, encoder, tensão..." value={search} onChange={e=>setSearch(e.target.value)}/></label>{groups.map((g,i)=>{const parts=g.parts.filter(r=>!search||r.join(' ').toLowerCase().includes(search.toLowerCase())||g.title.toLowerCase().includes(search.toLowerCase()));if(!parts.length)return null;return <article className="component" key={g.title}><h3><span className="mini">4.{i+1}</span> {g.title}</h3><div className="component-layout"><div><Diagram kind={g.kind}/><p className="caption">Ilustração esquemática própria, sem escala.</p>{g.photos?.map(([id,source,label])=><Photo key={id} id={id} source={source} label={label} kind={g.kind}/>)}</div><div><Table head={['Componente','Função']} rows={parts}/>{g.table&&<Table head={g.table.head} rows={g.table.rows}/>}{g.note&&<p className="notice">{g.note}{g.kind==='power'&&<> <Link href={sources.futura}>Referência Genesis Futura 40</Link> · <Link href={sources.railcatalog}>Catálogo de trilhos condutores</Link>.</>}</p>}</div></div></article>})}</Section>
<Section id="seguranca" title="Dificuldades técnicas e soluções"><div className="grid two"><article className="panel"><h3>Pinça aberta</h3><Diagram kind="clamp"/></article><article className="panel"><h3>Pinça fechada</h3><Diagram kind="clamp" closed/></article></div><p className="caption">Trilho superior e sapatas inferiores: as folgas devem ser verificadas ao longo de todo o movimento real.</p><div className="grid two">{risks.map(([t,d],i)=><article className="tile" key={t}><span className="mini">5.{i+1}</span><h3>{t}</h3><p>{d}</p></article>)}</div><article className="panel safety"><h3>Fluxo de intertravamento</h3>{['Pinça posicionada e aberta','Aplicação do stretch','Corte e fixação','Carro estacionado e travado','Verificação dos sensores de segurança'].map((t,i)=><div className="flow" key={t}><span>{t}</span>{i<4&&<b>↓</b>}</div>)}<div className="grid two"><div className="pass">Condições atendidas → liberar içamento</div><div className="fail">Falha detectada → bloquear içamento</div></div></article><div className="notice"><b>Normas e responsabilidade técnica:</b> avaliar <Link href={sources.nr11}>NR-11</Link>, <Link href={sources.nr12}>NR-12</Link> e normas técnicas aplicáveis a acessórios de içamento. Necessário projeto por profissional habilitado, análise de riscos e validação antes de qualquer operação com carga.</div></Section>
<Section id="aplicacoes" title="Possibilidades de aplicação comercial">
  <div className="grid three">
    {applications.map(([title, description, photo, alt = title]) => (
      <article className="ref" key={title}>
        {photo ? (
          <figure className="photo">
            <a href={publicUrl(photo)} target="_blank" rel="noreferrer">
              <img src={publicUrl(photo)} alt={alt} loading="lazy" />
            </a>
          </figure>
        ) : <Diagram kind="warehouse" />}
        <div className="refbody"><h3>{title}</h3><p>{description}</p></div>
      </article>
    ))}
  </div>
</Section>
<Section id="produtividade" title="Potencial de ganho de produtividade" subtitle="Simulador interativo · valores hipotéticos, não resultados de testes."><p>O principal ganho está na eliminação de deslocamentos e manuseios intermediários. Ajuste os tempos para avaliar um processo sequencial, sem operações paralelas, paradas ou trocas de bobina.</p><Simulator/></Section>
<Section id="viabilidade" title="Avaliação de viabilidade técnica"><Table head={['Mecanismo','Viabilidade conceitual','Dificuldade']} rows={feasibility}/><p className="caption">Avaliação qualitativa preliminar; não substitui análise de engenharia.</p></Section>
<Section id="configuracao" title="Configuração recomendada"><div className="checkgrid">{recommended.map(t=><div key={t}><b>✓</b>{t}</div>)}</div><div className="notice"><b>Conclusão:</b> o conceito é plausível e vários componentes já existem comercialmente. O desafio é integrar os mecanismos respeitando a ordem envolver, fechar e transportar. Sem dimensões, peso dos blocos, força de aperto e curso dos braços, não é possível confirmar folgas, capacidade de carga ou segurança.</div></Section>
<Section id="fontes" title="Fontes, imagens e documentação"><p>Referências comerciais e regulamentares. As referências visuais vêm dos fabricantes identificados nas legendas. O comando npm run images baixa as imagens externas disponíveis para uso local; quando não baixadas, a página tenta o endereço original. Se ambos falharem, exibe um aviso e o link da fonte. Os esquemas próprios permanecem identificados e não são fotos. As imagens do autor e o render conceitual estão incluídos no projeto. Os exemplos de componentes não representam itens já dimensionados ou selecionados para compra.</p><div className="source-list">{Object.entries(sources).map(([key,url])=><div key={key}><Link href={url}>{names[key]}</Link><small>{new URL(url).hostname}</small></div>)}</div></Section>
        <footer><span>Pinça envolvedora · estudo conceitual · 2026</span><a href="#top">Voltar ao topo ↑</a></footer>
      </div>
    </main>
  </>;
}
