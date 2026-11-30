import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {validateIR,compileIR,verifyRendered,visibleSnapshot} from '../ir/index.mjs';
import {resolveTarget,validateChoices,adaptHints} from '../interaction/index.mjs';
import {teachingCandidates} from '../planner/graph.mjs';
import {prepareProduction,importProductionResponse,productionJob} from '../production.mjs';
import {operationSentence,quantity} from '../prose/index.mjs';
import {sourceCoverage,selectContext} from '../source/coverage.mjs';
const part=(id,latex)=>({kind:'math',id,latex,mathRole:'expression',semanticRef:'fact-start'});
export function fixture(){return {schemaVersion:'production-ir/1',unitId:'sample-unit',subject:'math',mode:'textbook',sourceHash:'f'.repeat(64),sourceBlocks:[{id:'source-one',kind:'unnumbered-explanation'}],coverage:[{sourceId:'source-one',nodeIds:['node-one'],disposition:'taught',reason:'係数の整理を教える'}],initialFacts:['fact-start'],nodes:[{id:'node-one',problemId:'problem-one',sourceRefs:['source-one'],requires:['fact-start'],produces:['fact-end'],role:'substep',goal:'係数を一つにする',purpose:'次に両辺を割れる形にする',operation:{kind:'collect',targets:['fact-start'],nextUseIds:[]},before:[{kind:'paragraph',id:'explanation-before',parts:[{kind:'text',id:'lead-text',text:'係数の差を計算する。'}]},
 {kind:'relationChain',id:'coefficient-chain',relation:'equality',expressions:[{id:'input-expression',parts:[part('input-math','(10-1)x')]},{id:'output-expression',parts:[{kind:'answerSlot',id:'coefficient-slot',interactionId:'coefficient-choice',semanticRef:'fact-end'},part('output-x','x')]}],operators:['='],transformRef:'collect',layoutProfile:'aligned-transform',numbering:{stableId:'coefficient-equation',mode:'group-end'}}],after:[{kind:'paragraph',id:'explanation-after',parts:[{kind:'term',id:'defined-term',termId:'coefficient',text:'係数',usage:'first_definition'},part('inline-result','9x')]}],interaction:{id:'coefficient-choice',targetPath:'operation.kind',learningAction:'calculation',whyHere:'共通文字を残して係数だけ計算する',prerequisiteIds:['fact-start'],expected:{value:'9',form:'number',semanticType:'coefficient'},choices:[{id:'correct-choice',content:'9',feedback:'係数の差は9。'},{id:'wrong-choice',content:'11',misconception:'add-instead-subtract',feedback:'差を求める。'}],hints:['xの前の数に注目する。'],answerInsertion:{blockId:'coefficient-chain',slotId:'coefficient-slot'}},contextNeed:[]}]};}
test('meaning survives paragraph/equation/term/slot compilation and rendered-ID verification',()=>{const ir=fixture();assert.equal(validateIR(ir).status,'PASS');const out=compileIR(ir);const chain=out.nodes[0].before[1];assert.equal(chain.parts[1].latex,'=');assert.equal(chain.parts[2].type,'choice');assert.equal(out.nodes[0].after[0].parts[0].usage,'first_definition');assert.equal(verifyRendered(out,out.expectedSemanticIds).status,'PASS');assert.equal(verifyRendered(out,out.expectedSemanticIds.slice(1)).status,'FAIL');assert.equal(verifyRendered(out,[...out.expectedSemanticIds,'future-token']).status,'FAIL');});
for(const [name,rule,change] of [
 ['lost equality','BROKEN_RELATION',p=>p.nodes[0].before[1].operators=[]],
 ['future fact','UNLEARNED_FACT',p=>p.nodes[0].requires=['unknown-fact']],
 ['future context','CONTEXT_FUTURE',p=>p.nodes[0].contextNeed=[{id:'context-one',problemId:'problem-one',factIds:['fact-end'],reason:'future'}]],
 ['wrong scope','CONTEXT_SCOPE',p=>p.nodes[0].contextNeed=[{id:'context-one',problemId:'other-problem',factIds:['fact-start'],reason:'wrong'}]],
 ['unmapped explanation','SOURCE_COVERAGE',p=>p.sourceBlocks.push({id:'missing-source',kind:'definition'})],
 ['missing slot','SLOT_INSERTION',p=>p.nodes[0].interaction.answerInsertion.slotId='missing-slot'],
 ['operation without direction','OPERATION_TARGETS',p=>p.nodes[0].operation.kind='subtract'],
 ['output not reused','NEXT_USE_NOT_CONNECTED',p=>p.nodes[0].operation.nextUseIds=['missing-node']],
 ['answer shown first','ANSWER_LEAKAGE',p=>p.nodes[0].before[0].parts.push(part('leaked-value','9'))],
])test('negative regression: '+name,()=>{const p=fixture();change(p);assert.ok(validateIR(p).findings.some(f=>f.ruleId===rule));assert.throws(()=>compileIR(p));});
test('independent expressions stay independent; plain-math warning cannot prove rendering',()=>{const p=fixture();const g=p.nodes[0].before[1];g.relation='independent';g.operators=[];g.layoutProfile='independent';assert.equal(validateIR(p).status,'PASS');assert.equal(compileIR(p).nodes[0].before.length,3);p.nodes[0].before[0].parts[0].text='p/(2^u5^v)';assert.ok(validateIR(p).findings.some(f=>f.ruleId==='TEXT_MAY_CONTAIN_MATH'));});
test('visible snapshot never includes future answer, even if caller supplies future solved IDs',()=>{const p=fixture();const snap=visibleSnapshot(p,'node-one',[]);assert.equal(snap.nodes[0].after,undefined);assert.deepEqual(snap.knownFacts,['fact-start']);});
test('typed target supports judgments and refuses prototype paths; same-value distractors rejected',()=>{const n=fixture().nodes[0];assert.equal(resolveTarget(n,'operation.kind'),'collect');assert.throws(()=>resolveTarget(n,'__proto__.x'));assert.equal(validateChoices([{content:'2/4',feedback:'same'},{content:'1/2',feedback:'same'}],'1/2',{form:'formula'}).status,'FAIL');assert.throws(()=>adaptHints(['a','b','c','d']));});
test('teaching graph rejects unavailable premises and disconnected return to whole solution',()=>{const s=[{id:'s-one',inputFacts:['f-one'],outputFacts:['f-two'],goal:'整理する',operation:{kind:'collect',targets:['f-one']},basisRefs:['definition'],nextUseIds:[]}];assert.equal(teachingCandidates(s,['f-one'])[0].status,'NEEDS_AI_REVIEW');assert.throws(()=>teachingCandidates(s,[]));s[0].nextUseIds=['absent'];assert.throws(()=>teachingCandidates(s,['f-one']));});
test('operation answers stay in sentences and quantities require meaning',()=>{assert.throws(()=>quantity(10,null,'x'));assert.equal(quantity(10,'scale-factor','x').display,'sentence-or-next-operation');assert.throws(()=>operationSentence({id:'s',operation:{kind:'subtract',targets:['one']},subjectParts:[],purposeParts:[]}));});
test('source mapping is bidirectional, context requires solved facts',()=>{const p=fixture();assert.equal(sourceCoverage(p.sourceBlocks,p.coverage,p.nodes).status,'PASS');assert.equal(sourceCoverage(p.sourceBlocks,[],p.nodes).status,'FAIL');assert.deepEqual(selectContext(p,'node-one',[]),[]);});
test('feedback enters actual author/AI bundle, dispositions mandatory, corpus changes invalidate jobs',()=>{const source=JSON.parse(readFileSync('tools/textbook/fixtures/n07-source-index.json'));const context={corpusHash:'one',modelHash:null,cases:[{id:'case-one',artifactVersion:'a'.repeat(40),dimension:'broken_derivation',evidenceRef:'user-event',quality:'NEGATIVE',scope:'node'}]};const req=prepareProduction(source,context);assert.equal(req.requiredAudit[0].caseId,'case-one');assert.throws(()=>importProductionResponse(req,{inputHash:req.inputHash,ir:fixture()}));const ir=fixture();ir.sourceHash=req.sourceHash;ir.unitId=req.plan.unitId;const original=ir.sourceBlocks[0].id;ir.sourceBlocks=req.plan.sourceCatalog.map(c=>({id:c.id,kind:c.kind}));ir.nodes[0].sourceRefs=[ir.sourceBlocks[0].id];ir.coverage=ir.sourceBlocks.map((c,i)=>({sourceId:c.id,nodeIds:i?[]:['node-one'],disposition:i?'structural':'taught',reason:'isolated fixture coverage; not a real content review'}));const good=importProductionResponse(req,{inputHash:req.inputHash,ir,caseDispositions:[{caseId:'case-one',status:'APPLIED',evidence:'coefficient-chain'}]});assert.deepEqual(good.receipt.usedCaseIds,['case-one']);assert.throws(()=>importProductionResponse(req,{inputHash:'stale'}));const temp=mkdtempSync(join(tmpdir(),'production-'));try{const args={path:join(temp,'job.json'),source,context,parentRun:{work:'test',node:'S08'}};assert.equal(productionJob(args).cached,false);assert.equal(productionJob(args).cached,true);assert.equal(productionJob({...args,context:{...context,corpusHash:'two'}}).cached,false);}finally{rmSync(temp,{recursive:true,force:true});}});
test('isolated quantity and missing concept emphasis are actual validation failures',()=>{const p=fixture();p.nodes[0].after.push({kind:'relationChain',id:'orphan-scale',relation:'independent',expressions:[{id:'scale-value',parts:[part('scalar-ten','10')]}],operators:[],layoutProfile:'independent',numbering:{stableId:'unneeded-number',mode:'none'}});assert.ok(validateIR(p).findings.some(f=>f.ruleId==='ORPHAN_OUTPUT'));const q=fixture();q.nodes[0].role='definition';q.nodes[0].after[0].parts[0].usage='ordinary';assert.ok(validateIR(q).findings.some(f=>f.ruleId==='DEFINITION_TERM_MISSING'));});
test('math-looking plain text cannot silently compile; reviewed prose exceptions remain possible',()=>{const p=fixture();p.nodes[0].before[0].parts[0].text='p/(2^u5^v)';const check=validateIR(p);const f=check.findings.find(f=>f.ruleId==='TEXT_MAY_CONTAIN_MATH');assert.throws(()=>compileIR(p),/unresolved/);assert.ok(compileIR(p,{warningResolutions:[{findingId:f.id,evidence:'fixture exception only'}]}));});

function writtenFixture(format, example, value) {
 const ir=fixture();
 const n=ir.nodes[0];
 n.interaction={...n.interaction,input:{format,example},choices:[],expected:{...n.interaction.expected,value,form:'formula'}};
 return ir;
}

test('the seven geometry written answers keep their input format and private grading value',()=>{
 const items=[
  ['16C','fraction','3/5','3/7'],['16D','fraction','4/5','3/7'],['18B','fraction','12/7','3/7'],
  ['21B','radical','2√2/3','√3/2'],['21C','radical','2√2','√3/2'],
  ['21D','radical','2√2/3','√3/2'],['21E','radical','√2/4','√3/2'],
 ];
 for(const [id,format,value,example] of items){
  const ir=writtenFixture(format,example,value);
  assert.equal(validateIR(ir).status,'PASS',id);
  const compiled=compileIR(ir);
  assert.equal(compiled.nodes[0].before[1].parts[2].type,'math-input',id);
  assert.equal(compiled.nodes[0].interaction.expected.value,value,id);
  const {nodes:[current]}=visibleSnapshot(ir,'node-one');
  assert.deepEqual(current.interaction,{id:'coefficient-choice',learningAction:'calculation',input:{format,example}},id);
  assert.equal(current.after,undefined,id);
 }
});

test('a written question rejects a choice, an equivalent example, and an unbound input slot',()=>{
 const choice=writtenFixture('fraction','3/7','3/5');
 choice.nodes[0].interaction.choices=fixture().nodes[0].interaction.choices;
 assert.equal(validateIR(choice).status,'FAIL');
 for(const example of ['6/10','３／５']){
  const leak=writtenFixture('fraction',example,'3/5');
  assert.ok(validateIR(leak).findings.some(f=>f.ruleId==='ANSWER_LEAKAGE'));
 }
 for(const example of ['√8/3','sqrt(08)/03']){
  const leak=writtenFixture('radical',example,'2√2/3');
  assert.ok(validateIR(leak).findings.some(f=>f.ruleId==='ANSWER_LEAKAGE'));
 }
 for(const example of ['√3/0','explanation']){
  const invalid=writtenFixture('radical',example,'2√2/3');
  assert.ok(validateIR(invalid).findings.some(f=>f.ruleId==='WRITTEN_ANSWER_CONTRACT'));
 }
 const slot=writtenFixture('radical','√3/2','2√2/3');
 slot.nodes[0].interaction.answerInsertion.slotId='unknown-slot';
 assert.ok(validateIR(slot).findings.some(f=>f.ruleId==='SLOT_INSERTION'));
});

test('mixed-material learner snapshots hide scoring and feedback for a choice as well as for written input',()=>{
 const ir=writtenFixture('radical','√3/2','2√2/3');
 const choice=fixture().nodes[0];
 ir.nodes.push({...choice,id:'next-choice'});
 const snapshot=visibleSnapshot(ir,'next-choice');
 const visibleChoice=snapshot.nodes[1].interaction;
 assert.deepEqual(visibleChoice.choices,choice.interaction.choices.map(({id,content})=>({id,content})));
 assert.equal(visibleChoice.expected,undefined);
 assert.equal(visibleChoice.hints,undefined);
 const legacy=visibleSnapshot(fixture(),'node-one').nodes[0].interaction;
 assert.deepEqual(legacy,choice.interaction);
});
