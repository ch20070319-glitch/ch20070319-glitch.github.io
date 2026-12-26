import { useEffect, useRef, useState } from 'react';
import { PageTitle } from './PageTitle.jsx';
import { Icon } from './Icon.jsx';
import { media } from './media.js';

const amountText = cents => '¥' + (cents / 100).toFixed(2);

function LedgerSample() {
  const [draft, setDraft] = useState('16.50');
  const [category, setCategory] = useState('餐饮');
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');
  const total = entries.reduce((sum, item) => sum + item.cents, 0);
  function record(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!/^\d{1,6}(?:\.\d{1,2})?$/.test(text) || Number(text) <= 0) {
      setError('请输入大于零的金额，整数部分最多六位，小数最多两位。');
      return;
    }
    setError('');
    setEntries([{ category, cents: Math.round(Number(text) * 100) }, ...entries]);
    setDraft('');
  }
  return (
    <div className="project-demo">
      <h3>试记一笔支出</h3>
      <form className="ledger" onSubmit={record}>
        <label>分类<select value={category} onChange={e => setCategory(e.target.value)}>
          {['餐饮', '交通', '书籍', '娱乐', '其他'].map(name => <option key={name}>{name}</option>)}
        </select></label>
        <label>金额（元）<input type="text" maxLength={9} inputMode="decimal" placeholder="0.00" value={draft}
          aria-invalid={!!error} onChange={e => { setDraft(e.target.value); setError(''); }} /></label>
        <button className="btn primary" type="submit">记一笔</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="sample-total" role="status">示例合计 · {entries.length} 笔 <strong>{amountText(total)}</strong></div>
      {entries.length > 0 && <div className="sample-list">
        {entries.slice(0, 3).map((row, i) => <p key={entries.length - i}>{row.category}<span>− {amountText(row.cents)}</span></p>)}
      </div>}
      <div className="demo-foot">
        <small>仅作演示，离开本页后清空。</small>
        {entries.length > 0 && <button className="action-link" onClick={() => { setEntries([]); setDraft('16.50'); setError(''); }}>清空示例</button>}
      </div>
    </div>
  );
}

const answers = [
  ['泡杯茶，顺便看看窗外', '窗边充电派', '给眼睛放个假，等茶凉一点再回来。'],
  ['点开一个朋友发来的梗图', '快乐中转站', '你很快就会给对方回一张更好笑的。'],
  ['开一局「只要五分钟」的游戏', '时间魔术师', '等你打完这一局，连下一杯茶都凉了。'],
];

function QuizSample() {
  const [choice, setChoice] = useState(null);
  return (
    <div className="project-demo quiz">
      <h3>离下课还有五分钟，你会做什么？</h3>
      {!choice ? answers.map((answer, i) =>
        <button key={answer[0]} className="answer" onClick={() => setChoice(answer)}>
          <span>{'ABC'[i]}</span>{answer[0]}<Icon name="arrow" size={17} />
        </button>) : (
          <div className="quiz-result" role="status">
            <strong>{choice[1]}</strong>
            <p>{choice[2]}</p>
            <button className="action-link" onClick={() => setChoice(null)}>重新选择 <Icon name="repeat" size={16} /></button>
          </div>
        )}
      <div className="demo-foot"><small>本站示例题，结果仅供娱乐。</small></div>
    </div>
  );
}

const projects = [
  { name: 'noter', art: 'noter-logo', label: 'Daily ledger', description: '按分类记下每天的开销。', demo: LedgerSample, cta: '试记一笔' },
  { name: 'MOYUKER', art: 'moyuker-original', label: 'A little quiz', description: '为 TRAE 1024 活动做的摸鱼人格小测试。', demo: QuizSample, cta: '试答一题',
    repo: 'https://github.com/ch20070319-glitch/MOYUKER' },
];

function Project({ project, index }) {
  const [show, setShow] = useState(false);
  const panel = useRef(null);
  useEffect(() => {
    if (show) panel.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [show]);
  const Sample = project.demo;
  return (
    <article className="project">
      <div className="project-head">
        <div className="project-art"><img src={media('assets/projects/' + project.art + '.webp')} alt={project.name + ' 项目形象'} /></div>
        <div>
          <span className="edition" lang="en">0{index + 1} / {project.label}</span>
          <h2>{project.name} <span className="tag">完善中</span></h2>
          <p>{project.description}</p>
        </div>
      </div>
      <div className="project-actions">
        <button className="btn primary" aria-expanded={show} aria-controls={'sample-' + index} onClick={() => setShow(!show)}>
          {show ? '收起示例' : project.cta}<Icon name={show ? 'close' : 'down'} size={16} />
        </button>
        {project.repo && <a href={project.repo} className="action-link" target="_blank" rel="noopener noreferrer">
          <Icon name="github" size={17} /> GitHub <Icon name="external" size={16} /></a>}
      </div>
      <div id={'sample-' + index} ref={panel} hidden={!show}><Sample /></div>
    </article>
  );
}

export function Explore() {
  return (
    <section className="wrap page projects-page">
      <PageTitle id="future" title="我的作品" description="用 noter 记笔开销，或跟 MOYUKER 摸会儿鱼。">
        <span className="count">02 个项目</span>
      </PageTitle>
      <div className="projects">{projects.map((p, i) => <Project key={p.name} project={p} index={i} />)}</div>
    </section>
  );
}
