import { useEffect, useMemo, useState } from "react";
import "./Planner.css";

type Session = { day: number; date: string; start: string; end: string; pillar: string; title: string; task: string; output: string };
const START = "2026-12-29";
const PLAN: Array<[string,string,string,string]> = [
["DataCamp","Data Scientist track","Open your current DataCamp track. Identify remaining courses and certification requirements; make a checklist.","A precise course checklist and baseline progress."],
["DataCamp","Python foundations review","Practise functions, loops, collections and writing reusable code without hints.","One completed exercise plus a short explanation."],
["DataCamp","pandas: inspect and clean","Load a dataset, inspect shape/types/missing values, and clean one issue.","A notebook with before/after data checks."],
["DataCamp","pandas: group and join","Complete a join/grouping exercise and explain the result in plain language.","One solved exercise and notes on join types."],
["DataCamp","Statistics: distributions","Review mean, median, variance, distributions and when each summary misleads.","A worked example and interpretation."],
["DataCamp","Statistics: uncertainty","Practise sampling, confidence intervals and correlation vs causation.","Three short answers in your notes."],
["Writing","Publish a learning note","Turn this week's data lesson into a clear technical explainer; draft, fact-check, publish.","One useful post with a source link."],
["AI Security","AI security map","Read the OWASP LLM Top 10 overview. Learn threat, impact, and mitigation vocabulary.","A one-page risk map, no exploit instructions."],
["AI Security","Prompt injection as a risk","Study prompt injection conceptually and identify trust boundaries in an AI app.","A threat-model diagram and defensive controls."],
["AI Security","Sensitive data exposure","Study privacy leakage, minimisation, access control and safe logging.","A checklist for handling user data."],
["AI Security","Model and data integrity","Learn data provenance, poisoning risk at a high level, validation and monitoring.","A defensive data-integrity checklist."],
["AI Security","MITRE ATLAS orientation","Browse ATLAS tactics and map three high-level threats to mitigations.","Three threat/mitigation pairs."],
["Writing","AI security explainer","Write an accessible article: AI applications need security beyond ordinary web security.","One article draft with references."],
["Review","Weekly review and rest","Review completed squares, move unfinished work forward, and choose next week's priorities.","A 15-minute reflection; no heavy study."],
["Data Science","DataCamp: machine learning foundations","Continue the Data Scientist certification curriculum; focus on train/test and baseline models.","Course progress plus model vocabulary notes."],
["Data Science","Validation and leakage","Learn train/test split, cross-validation, data leakage and why validation matters.","A small diagram and a quiz for yourself."],
["Data Science","Model metrics","Compare accuracy, precision, recall, F1 and regression error for different decisions.","Metric-selection notes with examples."],
["Sports Analytics","Define a football question","Choose a question answerable with public data; specify metric, unit, context and limitations.","A concise research question and data plan."],
["Sports Analytics","Find and inspect data","Use StatsBomb open data or a reputable public dataset; read its documentation and schema.","Dataset citation, schema notes and caveats."],
["Sports Analytics","Clean and profile","Use pandas to inspect missingness, duplicates, and variable ranges in the dataset.","Reproducible data-quality notebook."],
["Sports Analytics","Build a simple descriptive analysis","Answer one question with summary statistics and one readable chart.","Notebook, chart, and a careful interpretation."],
["Writing","Sports analytics insight","Write a concise post explaining the finding, methods, limitations and coaching relevance.","Publishable article or thread draft."],
["Leadership","Translate technical work","Write a one-page brief: problem, evidence, decision, risk, next action.","Executive-style brief without jargon."],
["AI Security","Threat modelling","Use assets, trust boundaries, threat scenarios and mitigations to assess a sample AI workflow.","A structured defensive threat model."],
["AI Security","Secure-by-design checklist","Review OWASP LLM guidance and create practical design-time and deployment checks.","Checklist for an AI product team."],
["AI Security","Safe defensive test plan","Write a non-destructive test plan for an AI app: scope, test cases, expected behavior, logging and remediation.","A safe test plan and pass/fail rubric."],
["Career","DataCamp certification sprint","Complete a focused lesson, exercise or assessment from your remaining Data Scientist track.","Verified progress; list any blockers."],
["Career","Portfolio polish","Improve one project README: problem, method, reproducibility, result, limitations and next step.","One clean project section or commit."],
["Writing","Cross-platform repurpose","Adapt one technical insight into a short video outline, LinkedIn post and longer article without copy-paste sameness.","Three platform-specific drafts."],
["Review","30-day audit and next cycle","Review completed work, certificate progress, published pieces and project evidence. Set the next 30-day focus.","A written progress audit and next-cycle priorities."]
];
function addDays(base: string, n: number) { const d = new Date(base+"T12:00:00"); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }
function toUtc(date: string, time: string) { return new Date(date+"T"+time+":00+01:00").toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"); }
function escapeICS(s: string) { return s.replace(/\\/g,"\\\\").replace(/,/g,"\\,").replace(/;/g,"\\;").replace(/\n/g,"\\n"); }
function downloadICS(sessions: Session[]) {
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Focus Wall//30 Day Career Learning Plan//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH"];
  sessions.forEach(s=>{lines.push("BEGIN:VEVENT","UID:focuswall-"+s.day+"-"+s.date+"@focus-wall","DTSTAMP:"+toUtc(START,"00:00"),"DTSTART:"+toUtc(s.date,s.start),"DTEND:"+toUtc(s.date,s.end),"SUMMARY:"+escapeICS(s.pillar+" — "+s.title),"DESCRIPTION:"+escapeICS(s.task+"\\nDeliverable: "+s.output),"END:VEVENT");});
  lines.push("END:VCALENDAR");
  const blob=new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="focus-wall-30-day-learning-plan.ics"; a.click(); URL.revokeObjectURL(url);
}
function googleLink(s: Session) { const base="https://calendar.google.com/calendar/render?action=TEMPLATE"; const dates=toUtc(s.date,s.start)+"/"+toUtc(s.date,s.end); return base+"&text="+encodeURIComponent(s.pillar+" — "+s.title)+"&dates="+dates+"&details="+encodeURIComponent(s.task+"\nDeliverable: "+s.output)+"&ctz=Africa%2FLagos"; }
export default function Planner() {
  const [done,setDone]=useState<string[]>(()=>JSON.parse(localStorage.getItem("fw-plan-done-v1")||"[]"));
  const [reminders,setReminders]=useState(localStorage.getItem("fw-plan-reminders-v1")==="on");
  const sessions=useMemo(()=>PLAN.map((p,i)=>({day:i+1,date:addDays(START,i),start:"18:30",end:"20:00",pillar:p[0],title:p[1],task:p[2],output:p[3]})),[]);
  useEffect(()=>{localStorage.setItem("fw-plan-done-v1",JSON.stringify(done));},[done]);
  useEffect(()=>{localStorage.setItem("fw-plan-reminders-v1",reminders?"on":"off");},[reminders]);
  useEffect(()=>{if(!reminders||!("Notification" in window)||Notification.permission!=="granted")return;const check=()=>{const now=new Date();sessions.forEach(s=>{const target=new Date(s.date+"T"+s.start+":00+01:00");if(Math.abs(now.getTime()-target.getTime())<30000&&!done.includes(String(s.day)))new Notification("Focus Wall: study session",{body:s.pillar+" — "+s.title+"\n"+s.task});});};check();const id=window.setInterval(check,30000);return()=>clearInterval(id);},[reminders,sessions,done]);
  const completed=done.length;
  async function enableReminders(){if(!("Notification" in window)){alert("This browser does not support notifications.");return;}const p=await Notification.requestPermission();setReminders(p==="granted");if(p!=="granted")alert("Notifications were not enabled. You can allow them in your browser settings.");}
  return <main className="panel learning-planner">
    <section className="planner-hero"><div className="section-label">30-DAY CAREER LEARNING SPRINT · WAT</div><h2>Small daily wins.<br/>Compounding skills.</h2><p>DataCamp certification first, AI security foundations, sports analytics evidence, and consistent technical writing. Each day has one 90-minute session and a concrete output.</p><div className="planner-stats"><span>{completed}/30 complete</span><span>{Math.round(completed/30*100)}% progress</span><span>18:30–20:00 WAT</span></div><div className="planner-progress"><i style={{width:(completed/30*100)+"%"}}/></div></section>
    <div className="planner-actions"><button className="ghost-btn" onClick={()=>downloadICS(sessions)}>EXPORT ALL TO GOOGLE CALENDAR (.ICS)</button><button className="ghost-btn" onClick={()=>void enableReminders()}>{reminders?"BROWSER REMINDERS ON":"ENABLE BROWSER REMINDERS"}</button><button className="ghost-btn" onClick={()=>{setDone([]);}}>RESET CHECKLIST</button></div>
    <p className="planner-note">Calendar export imports the full 30-day schedule into Google Calendar. The Google Calendar link on each session adds that event directly. Browser reminders require permission and Focus Wall to remain open; persistent push reminders need a deployed push service. Completion is saved on this device.</p>
    <div className="section-label">Your 30-day grid</div>
    {sessions.map(s=><article className={"planner-day"+(done.includes(String(s.day))?" done":"")} key={s.day}><div className="planner-day-head"><label><input type="checkbox" checked={done.includes(String(s.day))} onChange={e=>setDone(prev=>e.target.checked?[...prev,String(s.day)]:prev.filter(x=>x!==String(s.day)))}/><span>DAY {String(s.day).padStart(2,"0")}</span></label><time>{s.date} · {s.start}–{s.end}</time></div><div className="planner-pillar">{s.pillar}</div><h3>{s.title}</h3><p>{s.task}</p><div className="planner-output"><b>Deliverable</b> {s.output}</div><a className="chip" href={googleLink(s)} target="_blank" rel="noreferrer">ADD TO GOOGLE CALENDAR</a></article>)}
  </main>;
}
