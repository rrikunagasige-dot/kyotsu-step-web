import { invariant } from '../util.mjs';
import { answerCheck } from '../rules/n07.mjs';
export function resolveTarget(node,path){
 const parts=path.split('.');invariant(parts.every(p=>/^(?:[a-zA-Z][a-zA-Z0-9_]*|\d+)$/.test(p)&&!['constructor','prototype','__proto__'].includes(p)),'unsafe target');
 let value=node;for(const p of parts){invariant(value!=null&&Object.hasOwn(value,p),'unknown target '+path);value=value[p];}return value;
}
export function blankCandidates(node){return [
 ...node.operation.targets.map((v,i)=>({targetPath:`operation.targets.${i}`,learningAction:'selection',value:v})),
 ...(node.operation.direction?[{targetPath:'operation.direction',learningAction:'judgment',value:node.operation.direction}]:[]),
 ...node.produces.map((v,i)=>({targetPath:`produces.${i}`,learningAction:'relation',value:v})),
 {targetPath:'operation.kind',learningAction:'judgment',value:node.operation.kind},
 ].map(x=>({...x,decision:'NEEDS_AI_SELECTION',whyHere:null}));}
export function validateChoices(choices,answer,{form='text'}={}){
 const errors=[];const equivalent=(a,b)=>a===b||(form!=='text'&&answerCheck(a,b).equivalent);
 if(choices.filter(c=>equivalent(c.content,answer)).length!==1)errors.push('ANSWER_COUNT');
 for(let i=0;i<choices.length;i++){if(!choices[i].feedback||(!equivalent(choices[i].content,answer)&&!choices[i].misconception))errors.push('DISTRACTOR_BASIS');for(let j=0;j<i;j++)if(equivalent(choices[i].content,choices[j].content))errors.push('EQUIVALENT_CHOICES');}
 return {status:errors.length?'FAIL':'PASS',errors};
}
const writtenForms={
 fraction:/^([+-]?\d+)\/(\d+)$/,
 radical:/^([+-]?)(\d*)(?:√(\d+)|sqrt\((\d+)\))(?:\/(\d+))?$/,
};
function writtenValue(raw,format){
 const value=raw.normalize('NFKC').replace(/\s+/g,'').replaceAll('−','-');
 if(value.length>256)return null;
 const match=writtenForms[format]?.exec(value);
 if(!match)return null;
 const numerator=format==='fraction'?BigInt(match[1]):BigInt(match[2]||'1')*(match[1]==='-'?-1n:1n);
 const radicand=format==='fraction'?1n:BigInt(match[3]??match[4]);
 const denominator=BigInt((format==='fraction'?match[2]:match[5])??'1');
 if(denominator===0n)return null;
 const square=numerator*numerator*radicand;
 return {square,denominatorSquared:denominator*denominator,negative:square!==0n&&numerator<0n};
}
// This checks authored examples and answer keys. The learner grader may accept
// further equivalent forms, which are covered by the lesson's grading tests.
export function writtenAnswerFinding(input,expected){
 const example=writtenValue(input.example,input.format),answer=writtenValue(expected,input.format);
 if(!example||!answer)return 'WRITTEN_ANSWER_CONTRACT';
 const sameSign=example.negative===answer.negative;
 const sameMagnitude=example.square*answer.denominatorSquared===answer.square*example.denominatorSquared;
 if(sameSign&&sameMagnitude)return 'ANSWER_LEAKAGE';
 return null;
}
export function adaptHints(hints){invariant(hints.length<=3,'HINT_REDESIGN_REQUIRED: legacy four hints cannot be truncated');return hints;}
