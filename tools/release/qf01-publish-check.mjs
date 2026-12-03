import fs from 'node:fs';
import os from 'node:os';
import {isDeepStrictEqual} from 'node:util';
import {brotliCompressSync,brotliDecompressSync,constants as zlib,gunzipSync} from 'node:zlib';
import {REVISION3_BOUNDED_REQUIRED_IDS,REVISION3_BOUNDED_ACTIONS,ACTIVE_IDS,BOUNDED_AUDIT_MODULE_HASHES,CURRENT_ASSERTION_BODY_SHA256,verifyCurrentAssertionBody,checkFullCoverage,validateViewportEvidence,checkRevision3Coverage,validateRevision3ViewportEvidence,verifyRevision3AssertionBody,REVISION3_READING_FIGURE,validateRevision3FigureSource,validateRevision3FigureHTTP,validateRevision3FigureBox} from './qf01-browser.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {prepareRetainedAdapters,runRetained,verifyProjectedSource} from './qf01-retained-adapters.mjs';
import {CHECKPOINT_BROWSER_ADAPTER_SHA256,checkpointBrowserAdapterSHA256} from './qf01-browser.mjs';

const ORIGIN_PUBLISHER_SHA='55d844f20c0de3390ad6718ee8d01968ebbb8676';
const ORIGIN_R3_BODY_SHA256='fde4ad1eedd60e4a0df4b57c44af5b79a3db71bb13ead157e9078b22173d91bf';
const ORIGIN_BROWSER_BLOB='73a4d04d395eca89c00e822e929b3132e65df1e0';

const t04JobNames=['attest','build','qa (1440)','qa (320)','qa (390)','qa (430)'];
const t04JobFields=['conclusion','head_sha','id','run_attempt','run_id','status'];

function validateAtomicT04Evidence(state,policy,refs){
 assert.ok(Array.isArray(refs)&&refs.length===1,'PUB_T04_ONE_CI_EVIDENCE_REQUIRED');
 const evidence=state.evidence[refs[0]],data=evidence?.data;
 assert.ok(evidence?.kind==='ci'&&['tool_result_transcribed','local_execution'].includes(evidence.verification_level)
  &&publisherNativeInteger(data,'id')&&publisherNativeInteger(data,'run_attempt')&&data.run_attempt===1
  &&data.head_sha===state.candidate_sha&&data.status==='completed'&&data.conclusion==='success'&&data.event==='push'
  &&data.path===policy.workflow&&data.head_branch===policy.branch
  &&evidence.source_ref===`https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/${data.id}`,'PUB_T04_SAME_CANDIDATE_CI_REQUIRED');
 validateAtomicT04Jobs(data.t04Jobs,data);
}

function validateAtomicT04Jobs(jobs,run){
 assert.ok(cpPlain(jobs),'PUB_T04_FOUR_WIDTH_JOBS_REQUIRED');
 assert.deepEqual(Object.keys(jobs).sort(),t04JobNames,'PUB_T04_FOUR_WIDTH_JOBS_REQUIRED');
 const ids=new Set();
 for(const job of Object.values(jobs)){
  assert.ok(cpPlain(job),'PUB_T04_SAME_RUN_JOB_REQUIRED');
  assert.deepEqual(Object.keys(job).sort(),t04JobFields,'PUB_T04_SAME_RUN_JOB_REQUIRED');
  assert.ok(publisherNativeInteger(job,'id')&&!ids.has(job.id)&&publisherNativeInteger(job,'run_id')&&job.run_id===run.id
   &&publisherNativeInteger(job,'run_attempt')&&job.run_attempt===1&&job.head_sha===run.head_sha
   &&job.status==='completed'&&job.conclusion==='success','PUB_T04_SAME_RUN_JOB_REQUIRED');
  ids.add(job.id);
 }
}

export function publisherT04Progress({candidateSHA,run,jobs,jobLogs={},ledgerError}){
 assert.match(candidateSHA,/^[a-f0-9]{40}$/);
 assert.equal(run.head_sha,candidateSHA,'T04_RUN_CANDIDATE_CHANGED');
 assert.ok(Number.isSafeInteger(run.id)&&run.id>0&&run.run_attempt===1&&run.event==='push');
 assert.equal(run.head_branch,'work/qf01-p046-r3-publisher-20261116');
 assert.equal(run.path,'.github/workflows/qf01-publisher-g3.yml');
 const widths=[320,390,430,1440];
 const passedWidths=[];
 const failures=[];
 const seen=new Set();
 const successful=new Set();
 for(const job of jobs){
  assert.equal(job.head_sha,candidateSHA,'T04_JOB_CANDIDATE_CHANGED');
  assert.equal(job.run_id,run.id);
  assert.equal(job.run_attempt,run.run_attempt);
  assert.ok(!seen.has(job.name),'T04_DUPLICATE_JOB');seen.add(job.name);
  const width=widths.find(value=>job.name===`qa (${value})`);
  if(job.conclusion==='success'){
   successful.add(job.name);
   if(width)passedWidths.push(width);
  }
  if(job.conclusion!=='failure')continue;
  const failedSteps=job.steps.filter(step=>step.conclusion==='failure').map(step=>step.name);
  const log=jobLogs[job.id]??'';
  let cause='UNCLASSIFIED_CI_FAILURE';
  if(failedSteps.includes('Test successor refusal guards')||/R3_CAPTURE_RESTORES_LEARNER_VIEWPORT/.test(log))cause='VERIFICATION_TOOL_FAILURE';
  else if(/\bCURRENT_MATH_FONT_18\b/.test(log))cause='CONTENT_CHECK_FAILURE';
  failures.push({jobID:job.id,job:job.name,width:width??null,failedSteps,cause});
 }
 passedWidths.sort((a,b)=>a-b);
 const success=run.status==='completed'&&run.conclusion==='success';
 let t04Jobs;
 if(success){
  assert.deepEqual(passedWidths,widths,'T04_SUCCESS_REQUIRES_FOUR_WIDTHS');
  assert.ok(successful.has('build')&&successful.has('attest'),'T04_SUCCESS_REQUIRES_BUILD_AND_ATTEST');
  assert.deepEqual(failures,[]);
  t04Jobs=Object.fromEntries(jobs.filter(job=>t04JobNames.includes(job.name))
   .map(job=>[job.name,Object.fromEntries(t04JobFields.map(key=>[key,job[key]]))]));
  validateAtomicT04Jobs(t04Jobs,run);
 }
 assert.ok(!ledgerError||success,'T04_LEDGER_RETRY_REQUIRES_SUCCESS');
 return {candidateSHA,runID:run.id,attempt:run.run_attempt,passedWidths,failures,...(t04Jobs?{t04Jobs}:{}),
  state:ledgerError?'LEDGER_WRITE_FAILURE':success?'READY_FOR_LEDGER':run.status==='completed'?'CI_FAILED':'CI_PENDING'};
}

function verifyR3ContractAssertionBody(expected){
 const fixture=process.env.NODE_TEST_CONTEXT&&process.env.QF01_ORIGIN_REGRESSION_BROWSER;
 if(!fixture||expected!==ORIGIN_R3_BODY_SHA256)return verifyRevision3AssertionBody(expected);
 const bytes=fs.readFileSync(fixture);
 assert.equal(createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'),ORIGIN_BROWSER_BLOB,'R3_REGRESSION_ORIGINAL_BROWSER_OBJECT');
 const code=bytes.toString('utf8');
 const start=code.indexOf('export function revision3CaptureLabels(');
 const end=code.indexOf('\nexport function revision3AssertionBodySHA256(',start);
 assert.ok(start>=0&&end>start,'R3_REGRESSION_ORIGINAL_ASSERTION_BOUNDARIES');
 assert.equal(sha(code.slice(start,end)),expected,'R3_REGRESSION_ORIGINAL_ASSERTION_BODY');
 return expected;
}

async function runSuccessorRegression(publisherRoot){
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'qf01-origin-regression-'));
 try{
  const readOriginal=name=>execFileSync('git',['-C',publisherRoot,'show',`${ORIGIN_PUBLISHER_SHA}:tools/release/${name}`],{maxBuffer:8*1024*1024});
  for(const name of ['qf01-browser.mjs','qf01-publish-check.mjs','qf01-retained-adapters.mjs']){
   fs.writeFileSync(path.join(directory,name),readOriginal(name),{flag:'wx'});
  }
  const contractPath=path.join(directory,'publisher-contract.json');
  const contract=readOriginal('qf01-publish-contract.json');
  assert.equal(sha(contract),CHECKPOINT_ORIGIN_CONTRACT_SHA256);
  fs.writeFileSync(contractPath,contract,{flag:'wx'});
  const cacheFile=path.join(directory,'BUILD_AUTHORITY.blob');
  const original=await import(pathToFileURL(path.join(directory,'qf01-publish-check.mjs')).href);
  if(process.env.QF01_ORIGIN_REGRESSION_CACHE){
   fs.copyFileSync(process.env.QF01_ORIGIN_REGRESSION_CACHE,cacheFile,fs.constants.COPYFILE_EXCL);
   fs.chmodSync(cacheFile,0o400);
   original.assertContract(JSON.parse(contract));
  }else{
   await original.hydrateBuildAuthority(JSON.parse(contract),{cacheFile});
  }
  const blob=fs.readFileSync(cacheFile);
  assert.equal(blob.length,2927624);
  assert.equal(sha(blob),'14586a74f6465dab9051c766cbed26e1f3a1b0cbcef657c8e9fae8fdc42a63c6');
  const seed=gunzipSync(Buffer.from(blob.toString('ascii'),'base64'),{maxOutputLength:20*1024*1024});
  assert.equal(sha(seed),'6ef587967d4761c27741c540d3320200dd64adb1c2ed3479bd1e2a9092aaad1e');
  const seedPath=path.join(directory,'APPROVED_MATERIAL_SEED.json');
  fs.writeFileSync(seedPath,seed,{flag:'wx',mode:0o400});
  const release=path.join(publisherRoot,'tools','release');
  const pattern=process.env.QF01_REGRESSION_TEST_PATTERN;
  assert.ok(!process.env.GITHUB_ACTIONS||!pattern,'FORMAL_CI_REQUIRES_FULL_REGRESSION');
  const args=['--test'];
  if(pattern)args.push('--test-name-pattern',pattern);
  args.push(path.join(release,'qf01-publish-check.test.mjs'),path.join(release,'qf01-retained-adapters.test.mjs'));
  execFileSync(process.execPath,args,{
   stdio:'inherit',env:{...process.env,BUILD_AUTHORITY_CACHE:cacheFile,QF01_CHECKPOINT_ORIGIN_CONTRACT:contractPath,
    QF01_CHECKPOINT_ORIGIN_SEED:seedPath,QF01_ORIGIN_REGRESSION_BROWSER:path.join(directory,'qf01-browser.mjs'),
    QF01_CONTRACT:process.env.QF01_CONTRACT??path.join(release,'qf01-publish-contract.json')},
  });
 }finally{
  for(const entry of fs.readdirSync(directory))fs.chmodSync(path.join(directory,entry),0o600);
  fs.rmSync(directory,{recursive:true,force:true});
 }
}

export async function prepareLegacyR2Regression(contract){
 assert.ok(process.env.NODE_TEST_CONTEXT,'R2_REGRESSION_TEST_ONLY');
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'qf01-legacy-r2-authority-'));
 const cacheFile=path.join(directory,'OLD_BUILD_AUTHORITY.blob');
 const previous=process.env.BUILD_AUTHORITY_CACHE;
 process.env.BUILD_AUTHORITY_CACHE=cacheFile;
 process.once('exit',()=>{
  if(process.platform==='win32'&&fs.existsSync(cacheFile))fs.chmodSync(cacheFile,0o600);
  fs.rmSync(directory,{recursive:true,force:true});
  if(previous===undefined)delete process.env.BUILD_AUTHORITY_CACHE;
  else process.env.BUILD_AUTHORITY_CACHE=previous;
 });
 if(process.env.QF01_ORIGIN_R2_REGRESSION_CACHE){
  fs.copyFileSync(process.env.QF01_ORIGIN_R2_REGRESSION_CACHE,cacheFile,fs.constants.COPYFILE_EXCL);
  fs.chmodSync(cacheFile,0o400);
 }
 await hydrateBuildAuthority(contract);
}

// Private candidate: preserve only canonical, safe integer-valued Python floats.
// Other JSON numbers retain the existing JSON.stringify compatibility boundary.
const nativeNumberEdges=new WeakMap();
const own=(v,k)=>Object.hasOwn(v,k);
function edgeToken(parent,key,value){
 const row=parent&&nativeNumberEdges.get(parent)?.get(String(key));
 if(!row)return undefined;
 assert.ok(Object.is(value,row.value),'NATIVE_NUMBER_PROVENANCE_VALUE_CHANGED');
 return row.token;
}
function remember(parent,key,value,token){
 assert.ok(parent&&typeof parent==='object','NATIVE_PRIMITIVE_FLOAT_ROOT_UNSUPPORTED');
 let rows=nativeNumberEdges.get(parent);if(!rows){rows=new Map();nativeNumberEdges.set(parent,rows);}
 rows.set(String(key),Object.freeze({value,token}));
}
function compatibleNumber(token,value){
 assert.ok(Number.isFinite(value),'NATIVE_NONFINITE_NUMBER');
 if(JSON.stringify(value)===token)return false;
 const extra=/^-?(?:0|[1-9][0-9]*)\.0$/.test(token)&&Number.isSafeInteger(value)
  &&token===(Object.is(value,-0)?'-0':String(value))+'.0';
 assert.ok(extra,'NATIVE_UNSUPPORTED_NUMBER_LEXEME');return true;
}
export function parseNativeJSON(source){
 assert.equal(typeof source,'string');assert.ok(!source.startsWith('\uFEFF'),'NATIVE_JSON_BOM');
 const root=JSON.parse(source);let i=0;
 const ws=()=>{while(i<source.length&&/[\x20\t\r\n]/.test(source[i]))i++;};
 function string(){const start=i++;for(;i<source.length;i++){if(source[i]==='\\'){i++;continue;}if(source[i]==='"'){i++;return JSON.parse(source.slice(start,i));}}throw Error('NATIVE_JSON_STRING');}
 function visit(value,parent,key,depth){
  assert.ok(depth<512,'NATIVE_JSON_DEPTH');ws();const ch=source[i];
  if(ch==='"'){string();return;}
  if(ch==='{'||ch==='['){
   const object=ch==='{',end=object?'}':']',seen=new Set();let index=0;i++;ws();if(source[i]===end){i++;return;}
   for(;;){ws();let next;if(object){assert.equal(source[i],'"');next=string();assert.ok(!seen.has(next),'DUPLICATE_JSON_KEY');seen.add(next);ws();assert.equal(source[i++],':');}else next=String(index++);
    assert.ok(own(value,next));visit(value[next],value,next,depth+1);ws();if(source[i]===end){i++;return;}assert.equal(source[i++],',');
   }
  }
  const start=i;while(i<source.length&&!/[\x20\t\r\n,}\]]/.test(source[i]))i++;
  const token=source.slice(start,i);assert.ok(token.length);
  if(typeof value==='number'&&compatibleNumber(token,value))remember(parent,key,value,token);
 }
 visit(root,null,'',0);ws();assert.equal(i,source.length,'NATIVE_JSON_TRAILING');return root;
}
export function nativeCanonical(value){
 function walk(v,parent,key){
  const token=edgeToken(parent,key,v);if(token!==undefined)return token;
  if(v===null||typeof v!=='object')return JSON.stringify(v);
  if(Array.isArray(v))return '['+v.map((x,i)=>walk(x,v,String(i))).join(',')+']';
  return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+walk(v[k],v,k)).join(',')+'}';
 }
 return walk(value,null,'');
}
export function nativeJSONStringify(value,replacer=null,space){
 assert.ok(replacer===null||replacer===undefined,'NATIVE_STRINGIFY_REPLACER_UNSUPPORTED');
 assert.equal(typeof JSON.rawJSON,'function','PINNED_NODE_RAW_JSON_REQUIRED');
 return JSON.stringify(value,function(key,v){const token=edgeToken(this,key,v);return token===undefined?v:JSON.rawJSON(token);},space);
}
export function nativeJSONClone(value){
 const cloned=globalThis.structuredClone(value),seen=new WeakSet();
 function transfer(a,b){
  if(!a||typeof a!=='object'||seen.has(a))return;seen.add(a);
  const rows=nativeNumberEdges.get(a);
  if(rows)for(const[key,row]of rows)if(own(a,key)){
   assert.ok(Object.is(a[key],row.value),'NATIVE_NUMBER_PROVENANCE_VALUE_CHANGED');
   assert.ok(own(b,key)&&Object.is(a[key],b[key]),'NATIVE_CLONE_NUMBER_VALUE_CHANGED');remember(b,key,b[key],row.token);
  }
  for(const key of Object.keys(a))if(own(b,key))transfer(a[key],b[key]);
 }
 transfer(value,cloned);return cloned;
}

export const SOURCE='9e6d6798ac40624373db0a87e53e7d8938fb317a';
// Replace only from independently reviewed actual post-R06 data, never fixtures.
// Checkpoint-only scope/changed-set distinction. Original R2/R3 remain strict.
export function validateCheckpointPinHashes(c,pins){
 assert.ok(pins,'CHECKPOINT_ACTUAL_POST_R06_PINS_NOT_FROZEN');cpData(pins);cpData(c);assert.equal(c?.authorityVariant,CHECKPOINT_VARIANT,'CHECKPOINT_EXPLICIT_VARIANT_REQUIRED');assert.equal(pins.schemaVersion,'qf01-checkpoint-publisher-pins/1');
 assert.equal(nativeDigest(c),pins.contractSHA256,'CHECKPOINT_FIXED_ENTIRE_CONTRACT');assert.equal(nativeDigest(c.checkpointAuthority),pins.checkpointAuthoritySHA256,'CHECKPOINT_FIXED_AUTHORITY');assert.equal(nativeDigest(c.currentNativeAuthority),pins.currentAuthoritySHA256,'CHECKPOINT_FIXED_CURRENT_AUTHORITY');return true;
}
export function checkpointPublisherChangedPaths(before,after){
 cpData(before);cpData(after);assert.deepEqual(Object.keys(before).sort(),CP_TECHNICAL_PATHS);assert.deepEqual(Object.keys(after).sort(),CP_TECHNICAL_PATHS);
 for(const p of CP_TECHNICAL_PATHS){relative(p);cpHash(before[p]);cpHash(after[p]);}
 const changed=CP_TECHNICAL_PATHS.filter(p=>before[p]!==after[p]);assert.ok(changed.length,'CHECKPOINT_ACTUAL_NONEMPTY_PUBLISHER_PATCH');return changed;
}
export function validateCheckpointPublisherPatch(patch,before,after){
 cpData(patch);const changed=checkpointPublisherChangedPaths(before,after);
 assert.ok(cpPlain(patch)&&Array.isArray(patch.files));assert.equal(patch.files.length,changed.length,'CHECKPOINT_ACTUAL_PATCH_FILE_COUNT');
 assert.equal(new Set(patch.files.map(f=>f.path)).size,changed.length,'CHECKPOINT_DUPLICATE_PATCH_PATH');assert.deepEqual(patch.files.map(f=>f.path).sort(),changed,'CHECKPOINT_ACTUAL_PATCH_EQUALS_GIT_CHANGED_SUBSET');
 for(const f of patch.files){assert.equal(f.before_sha256,before[f.path]);assert.equal(f.after_sha256,after[f.path]);assert.notEqual(f.before_sha256,f.after_sha256);assert.equal(typeof f.after_text,'string');assert.equal(sha(Buffer.from(f.after_text,'utf8')),f.after_sha256,'CHECKPOINT_ACTUAL_PATCH_UTF8_BYTES');}
 return changed;
}
export function validateCheckpointPublisherTreeFacts(f,c){
 assert.equal(c.authorityVariant,CHECKPOINT_VARIANT);cpData(f);assert.deepEqual([...c.technicalPaths].sort(),CP_TECHNICAL_PATHS);assert.deepEqual([...c.newPublisherPaths].sort(),CP_TECHNICAL_PATHS);
 assert.equal(c.publisherBaseSHA,c.producerBaseSHA,'CHECKPOINT_ONE_ACTUAL_P12_BASE');assert.deepEqual(c.technicalBeforeFiles,c.publisherBeforeFiles,'CHECKPOINT_ONE_ACTUAL_SEVEN_BEFORE');
 assert.match(f.head,/^[a-f0-9]{40}$/);assert.deepEqual(f.parents,[c.producerBaseSHA],'EXACT_SOLE_PRODUCER_PARENT');assert.equal(f.mainAncestor,true,'MAIN_ANCESTOR_REQUIRED');
 const changed=checkpointPublisherChangedPaths(c.technicalBeforeFiles,f.workingFiles);assert.deepEqual([...f.changed].sort(),changed,'CHECKPOINT_EXACT_ACTUAL_NONEMPTY_CHANGED_SUBSET');
 assert.deepEqual([...f.cumulative].sort(),CP_TECHNICAL_PATHS,'EXACT_CUMULATIVE_SEVEN_PATH_TREE');assert.deepEqual(f.dirty,[],'CLEAN_PUBLISHER');assert.deepEqual(f.untracked,[],'NO_UNTRACKED_PUBLISHER_PATHS');assert.deepEqual(f.beforeFiles,c.publisherBeforeFiles,'CHECKPOINT_ACTUAL_P12_BEFORE');assert.deepEqual(f.committedFiles,f.workingFiles,'COMMITTED_PUBLISHER_FILES');return f.head;
}
export function validateCheckpointTechnicalApproval({user,technicalState:s,contract:c,replayed,beforeSeq=Infinity}){
 validateCheckpointBinding(c);assert.ok(replayed&&replayed.state&&replayed.fileEvidence,'CHECKPOINT_TECHNICAL_ACTUAL_REPLAY_REQUIRED');
 const primary=replayed.state,mixed=currentMixedInlineRepair(primary),record=currentInlineLayoutRepair(primary,{mixed});assert.ok(record,'CHECKPOINT_TECHNICAL_ACTUAL_D06_REQUIRED');
 validateInlineLayoutRepairAdoption({state:primary,record,mixed,fileEvidence:replayed.fileEvidence,events:replayed.events,beforeSeq});
 const font=currentProductRepairContext(primary).exampleMarkerFontRepair;
 if(font)validateExampleFontEvidence(primary,font,replayed.fileEvidence);
 assert.equal(s.plan.work_id,CHECKPOINT_PUBLISHER_WORK);assert.equal(s.plan.parent_work,CP_PRIMARY);assert.equal(s.plan.profile,'technical');assert.equal(s.plan.command,'GOVERNANCE');assert.ok(!s.plan.workflow_version&&!s.plan.simulation);
 assert.equal(s.definition_hash,c.checkpointAuthority.core.definitionHash);if(s.plan.proposal.publisherRevision!=null){const current=replayed.publisherFrames?.current;assert.ok(current&&current.ordinal>0,'PUB_REVISION_APPROVAL_ACTUAL_FRAME');assert.deepEqual(current.state.plan,s.plan,'PUB_REVISION_APPROVAL_ACTUAL_FRAME');assert.deepEqual(publisherRevisionApproval(current),user,'PUB_REVISION_APPROVAL_CURRENT_FRESH_USER');const userEvent=current.userEvents[user.id];assert.ok(userEvent&&userEvent.seq<beforeSeq,'PUB_REVISION_APPROVAL_BEFORE_RESULT');assert.equal(s.plan.proposal.sourceCIPolicy.publisherBeforeSHA,c.publisherBaseSHA);assert.deepEqual(s.plan.proposal.sourceCIPolicy.ownerBeforeManifest,c.technicalBeforeFiles);}else{assert.equal(s.plan.source_sha,c.publisherBaseSHA);assert.deepEqual(s.plan.source_manifest,c.technicalBeforeFiles);}
 assert.deepEqual([...s.plan.scope.paths].sort(),CP_TECHNICAL_PATHS);assert.equal(s.plan.scope.paths.length,7);assert.deepEqual(s.plan.rules,primary.plan.rules,'CHECKPOINT_TECHNICAL_CURRENT_SIX_RULES');
 assert.equal(s.plan.proposal.hash,INLINE_LAYOUT_PROPOSAL_SHA256,'CHECKPOINT_TECHNICAL_ORIGINAL_D06_PROPOSAL');
 const binding={schemaVersion:'qf01-checkpoint-publisher-technical-adoption/1',proposalSHA256:INLINE_LAYOUT_PROPOSAL_SHA256,evidenceRef:record.evidenceRef,transcriptionSHA256:record.transcriptionSHA256,materialAuthoritySHA256:nativeDigest(c.currentNativeAuthority),publisherBeforeFilesSHA256:nativeDigest(c.technicalBeforeFiles)};
 assert.deepEqual(s.plan.proposal.publisherAdoptionBinding,binding,'CHECKPOINT_TECHNICAL_ADOPTION_EXACT_BINDING');
 assert.equal(user.intent,'approve_proposal');assert.equal(user.proposal_hash,s.plan.proposal.hash);assert.equal(user.reply_to,s.plan.proposal.hash);assert.equal(user.candidate_sha,c.producerBaseSHA);assert.deepEqual(user.scope,s.plan.scope);
 assert.equal(user.quote,INLINE_LAYOUT_QUOTE,'CHECKPOINT_TECHNICAL_D06_QUOTE_NOT_DEPLOY_QUOTE');assert.equal(user.source_ref,INLINE_LAYOUT_CALL,'CHECKPOINT_TECHNICAL_D06_ORIGINAL_SOURCE');assert.equal(user.verification_level,'conversation_transcribed');
 return {proposalSHA256:record.proposalSHA256,evidenceRef:record.evidenceRef,transcriptionSHA256:record.transcriptionSHA256,authorizationStage:'TECHNICAL_CODE_AND_CI_ONLY',authorizesMergeOrDeploy:false};
}

// Pin-free validation is used only by derivation. Production entries still
// call assertCheckpointContract and retain the null/mismatched PIN rejection.
function checkpointDerivationActualNodes(coreRoot,plan){
 const program="import sys,json,importlib.abc,importlib.util,importlib.machinery;from pathlib import Path\nengine=Path(sys.argv[1])/'workflow'\nclass SourceOnly(importlib.machinery.SourceFileLoader):\n def get_code(self,fullname):return compile(Path(self.path).read_bytes(),self.path,'exec',dont_inherit=True)\nclass Finder(importlib.abc.MetaPathFinder):\n def find_spec(self,fullname,path=None,target=None):\n  if '.' not in fullname and (engine/(fullname+'.py')).is_file():\n   p=engine/(fullname+'.py');return importlib.util.spec_from_loader(fullname,SourceOnly(fullname,str(p)))\nsys.meta_path.insert(0,Finder())\nfrom definitions import instantiate\nprint(json.dumps(instantiate(json.load(sys.stdin)),ensure_ascii=False,separators=(',',':')))";
 return JSON.parse(execFileSync('python',['-I','-S','-B','-X','utf8','-c',program,path.resolve(coreRoot)],{input:JSON.stringify(plan),cwd:coreRoot,encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'},maxBuffer:4*1024*1024}));
}
const publisherAPIFloatEdges=new WeakMap();
const PUBLISHER_REVISION_FAILURE_PURPOSE='D06_PUBLISHER_REVISION_CI_FAILURE';
const PUBLISHER_REVISION_RAW_LIMIT=8000000;
const PUBLISHER_REVISION_BRANCH='work/qf01-p046-r3-publisher-20261116';
const PUBLISHER_REVISION_WORKFLOW='.github/workflows/qf01-publisher-g3.yml';
export function publisherFailureRawObject(value){
 assert.ok(cpPlain(value));assert.deepEqual(Object.keys(value).sort(),['rawUTF8','sha256']);
 assert.equal(typeof value.rawUTF8,'string');cpHash(value.sha256);
 const bytes=Buffer.from(value.rawUTF8,'utf8');assert.equal(bytes.toString('utf8'),value.rawUTF8,'PUB_REVISION_RAW_UTF8');
 assert.ok(bytes.length>0&&bytes.length<=PUBLISHER_REVISION_RAW_LIMIT,'PUB_REVISION_RAW_BYTES');assert.equal(sha(bytes),value.sha256,'PUB_REVISION_RAW_BYTES');assert.ok(!value.rawUTF8.startsWith('\uFEFF'),'PUB_REVISION_RAW_BOM');
 // API JSON permits ordinary finite float spellings. Keep numeric token kinds
 // separately so Python type(int) and JS safe-integer tests agree on ID fields.
 const source=value.rawUTF8,root=JSON.parse(source);let i=0;
 const ws=()=>{while(i<source.length&&/[\x20\t\r\n]/.test(source[i]))i++;};
 function string(){const start=i++;for(;i<source.length;i++){if(source[i]==='\\'){i++;continue;}if(source[i]==='"'){i++;return JSON.parse(source.slice(start,i));}}throw Error('PUB_REVISION_RAW_STRING');}
 function utf8(text){assert.equal(Buffer.from(text,'utf8').toString('utf8'),text,'PUB_REVISION_RAW_UTF8');}
 function visit(v,parent,key,depth){
  assert.ok(depth<=256,'PUB_REVISION_RAW_DEPTH');ws();const ch=source[i];
  if(ch==='"'){const text=string();utf8(text);return;}
  if(ch==='{'||ch==='['){const object=ch==='{',end=object?'}':']',seen=new Set();let index=0;i++;ws();if(source[i]===end){i++;return;}
   for(;;){ws();let next;if(object){assert.equal(source[i],'"');next=string();utf8(next);assert.ok(!seen.has(next),'DUPLICATE_JSON_KEY');seen.add(next);ws();assert.equal(source[i++],':');}else next=String(index++);
    assert.ok(Object.hasOwn(v,next));visit(v[next],v,next,depth+1);ws();if(source[i]===end){i++;return;}assert.equal(source[i++],',');}
  }
  const start=i;while(i<source.length&&!/[\x20\t\r\n,}\]]/.test(source[i]))i++;
  const token=source.slice(start,i);assert.ok(token.length);
  if(typeof v==='number'){assert.ok(Number.isFinite(v),'PUB_REVISION_RAW_NONFINITE');if(/[.eE]/.test(token)){let keys=publisherAPIFloatEdges.get(parent);if(!keys){keys=new Set();publisherAPIFloatEdges.set(parent,keys);}keys.add(String(key));}}
 }
 visit(root,null,'',0);ws();assert.equal(i,source.length);assert.ok(cpPlain(root),'PUB_REVISION_RAW_API_OBJECT');return root;
}
function publisherPositiveIntegerField(object,key){const value=object?.[key];return Number.isSafeInteger(value)&&value>0&&!publisherAPIFloatEdges.get(object)?.has(String(key));}
export function validatePublisherFailureObjects(runObject,jobsObject,candidate,policy){
 assert.match(candidate??'',/^[a-f0-9]{40}$/,'PUB_REVISION_FAILURE_CANDIDATE');
 assert.ok(cpPlain(policy)&&policy.branch===PUBLISHER_REVISION_BRANCH&&policy.workflow===PUBLISHER_REVISION_WORKFLOW,'PUB_REVISION_FAILURE_PRODUCER_POLICY');
 const run=publisherFailureRawObject(runObject),jobs=publisherFailureRawObject(jobsObject);
 assert.ok(publisherPositiveIntegerField(run,'id')&&publisherPositiveIntegerField(run,'run_attempt'),'PUB_REVISION_FAILURE_RUN_ID_ATTEMPT');
 assert.ok(publisherPositiveIntegerField(run.repository,'id')&&run.repository.id===1391122224&&run.repository.full_name==='rrikunagasige-dot/kyotsu-step-web','PUB_REVISION_FAILURE_REPOSITORY');
 assert.ok(run.head_sha===candidate&&run.head_branch===policy.branch&&run.path===policy.workflow&&run.event==='push'&&run.status==='completed'&&run.conclusion==='failure','PUB_REVISION_COMPLETED_PRODUCER_FAILURE_REQUIRED');
 assert.equal(run.html_url,'https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/'+run.id,'PUB_REVISION_FAILURE_RUN_URL');
 assert.ok(Array.isArray(jobs.jobs)&&jobs.jobs.length>0&&publisherPositiveIntegerField(jobs,'total_count')&&jobs.total_count===jobs.jobs.length&&jobs.jobs.length<=100,'PUB_REVISION_COMPLETE_SINGLE_JOBS_PAGE_REQUIRED');
 const ids=new Set(),failed=[];
 for(const row of jobs.jobs){assert.ok(cpPlain(row)&&publisherPositiveIntegerField(row,'id')&&!ids.has(row.id),'PUB_REVISION_UNIQUE_JOB_ID');ids.add(row.id);
  assert.ok(publisherPositiveIntegerField(row,'run_id')&&row.run_id===run.id&&publisherPositiveIntegerField(row,'run_attempt')&&row.run_attempt===run.run_attempt&&row.head_sha===candidate&&row.status==='completed'&&typeof row.conclusion==='string'&&row.conclusion,'PUB_REVISION_JOB_RUN_ATTEMPT_HEAD_COMPLETED');
  if(row.conclusion==='failure')failed.push(row.id);
 }
 assert.ok(failed.length,'PUB_REVISION_ACTUAL_FAILED_JOB_REQUIRED');
 return{runID:run.id,attempt:run.run_attempt,candidateSHA:candidate,failedJobIDs:failed.sort((a,b)=>a-b),runRawSHA256:runObject.sha256,jobsRawSHA256:jobsObject.sha256,producerQAPassed:false,formalT04Accepted:false};
}
export function validatePublisherFailureEvidence(evidence,candidate,policy,get){
 assert.ok(cpPlain(evidence)&&evidence.kind==='check'&&['tool_result_transcribed','local_execution'].includes(evidence.verification_level),'PUB_REVISION_REAL_FAILURE_CHECK_REQUIRED');
 const data=evidence.data,checks=data?.checks;assert.ok(cpPlain(data)&&cpPlain(checks),'PUB_REVISION_FAILURE_CHECK_FIELDS');
 assert.deepEqual(Object.keys(data).sort(),['checks','source_sha','status']);assert.deepEqual(Object.keys(checks).sort(),['failedJobIDs','formalT04Accepted','jobsRawRef','jobsRawSHA256','producerQAPassed','purpose','runRawRef','runRawSHA256']);
 assert.ok(data.status==='PASS'&&data.source_sha===candidate&&checks.purpose===PUBLISHER_REVISION_FAILURE_PURPOSE,'PUB_REVISION_FAILURE_CHECK_FIELDS');
 cpHash(checks.runRawRef);cpHash(checks.jobsRawRef);const run=get(checks.runRawRef),jobs=get(checks.jobsRawRef);assert.equal(nativeDigest(run),checks.runRawRef);assert.equal(nativeDigest(jobs),checks.jobsRawRef);
 const result=validatePublisherFailureObjects(run,jobs,candidate,policy);assert.ok(Array.isArray(checks.failedJobIDs)&&checks.failedJobIDs.every((x,i)=>Number.isSafeInteger(x)&&x>0&&!nativeNumberEdges.get(checks.failedJobIDs)?.has(String(i))),'PUB_REVISION_FAILURE_CHECK_IS_NOT_QA_ACCEPTANCE');
 for(const key of['runRawSHA256','jobsRawSHA256','failedJobIDs'])assert.deepEqual(checks[key],result[key]);assert.equal(checks.producerQAPassed,false);assert.equal(checks.formalT04Accepted,false);
 assert.equal(evidence.source_ref,'https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/'+result.runID,'PUB_REVISION_FAILURE_SOURCE_REF');return result;
}

const PUBLISHER_REVISION_FIELDS=['ordinal','predecessorRevisionEventHash','predecessorPlanSHA256','predecessorCandidateSHA','predecessorManifestSHA256','predecessorT03ResultRef','predecessorBindEventHash','buildCutHead','reasonEvidenceRefs'].sort();
const publisherKeys=(value,keys,reason)=>{assert.ok(cpPlain(value),reason);assert.deepEqual(Object.keys(value).sort(),[...keys].sort(),reason);};
const publisherNativeInteger=(parent,key)=>Number.isSafeInteger(parent[key])&&parent[key]>0&&!nativeNumberEdges.get(parent)?.has(String(key));
export function publisherRevisionInput(state,node){
 const plan=state.plan,base={definition:state.definition_hash,rules:plan.rules,node:node.id,subject:plan.subject,mode:plan.mode,source:plan.source_manifest};
 if(node.watch==='candidate')base.candidate_sha=state.candidate_sha;
 if(['candidate','all'].includes(node.watch))base.candidate_manifest=state.candidate_manifest;
 base.dependencies=Object.fromEntries(node.depends_on.map(name=>[name,state.results[name]?.artifact??null]));
 if(['learning','all'].includes(node.watch)){
  base.quality_events=Object.fromEntries(Object.entries(state.users).filter(([,user])=>['quality_positive','quality_negative','reject_block','reject_app'].includes(user.intent)));
  base.issues=state.issues;base.result_refs=Object.fromEntries(Object.entries(state.results).filter(([name])=>name!==node.id&&!name.startsWith('Z01')).map(([name,result])=>[name,result.artifact]));
 }
 if(node.id.startsWith('T02')||node.id.startsWith('T03')){base.proposal=plan.proposal;base.scope=plan.scope;}
 if(plan.proposal.publisherRevision!=null)base.publisher_revision=nativeDigest(plan.proposal.publisherRevision);
 return nativeDigest(base);
}
export function publisherRevisionPatch(plan,before,after,get){
 publisherKeys(before,CP_TECHNICAL_PATHS,'PUB_REVISION_FULL_SEVEN_BEFORE_AFTER');publisherKeys(after,CP_TECHNICAL_PATHS,'PUB_REVISION_FULL_SEVEN_BEFORE_AFTER');
 for(const mapping of[before,after])for(const value of Object.values(mapping))assert.match(value,/^[0-9a-f]{64}$/,'PUB_REVISION_FULL_SEVEN_HASH');
 const reference=plan.proposal?.patch_hash;assert.match(reference??'',/^[0-9a-f]{64}$/,'PUB_REVISION_ACTUAL_PATCH_REF');const patch=get(reference);
 assert.equal(nativeDigest(patch),reference,'PUB_REVISION_NONEMPTY_PATCH');publisherKeys(patch,['files'],'PUB_REVISION_NONEMPTY_PATCH');assert.ok(Array.isArray(patch.files)&&patch.files.length,'PUB_REVISION_NONEMPTY_PATCH');
 const changed=Object.keys(before).filter(name=>before[name]!==after[name]).sort();
 assert.equal(patch.files.length,changed.length,'PUB_REVISION_DECLARED_EXACT_CHANGED_SUBSET');
 for(const row of patch.files)publisherKeys(row,['path','before_sha256','after_sha256','after_text'],'PUB_REVISION_DECLARED_EXACT_CHANGED_SUBSET');
 assert.deepEqual(patch.files.map(row=>row.path).sort(),changed,'PUB_REVISION_DECLARED_EXACT_CHANGED_SUBSET');
 for(const row of patch.files){assert.equal(typeof row.after_text,'string','PUB_REVISION_ACTUAL_PATCH_UTF8');assert.equal(row.before_sha256,before[row.path],'PUB_REVISION_ACTUAL_PATCH_UTF8');assert.equal(row.after_sha256,after[row.path],'PUB_REVISION_ACTUAL_PATCH_UTF8');assert.equal(sha(Buffer.from(row.after_text,'utf8')),row.after_sha256,'PUB_REVISION_ACTUAL_PATCH_UTF8');}
 return changed;
}
export function validatePublisherRevisionPlan(original,predecessor,newPlan,primary,get,cut){
 const old=predecessor.state.plan,revision=newPlan.proposal?.publisherRevision;
 publisherKeys(revision,PUBLISHER_REVISION_FIELDS,'PUB_REVISION_EXACT_NEXT_ORDINAL');assert.ok(publisherNativeInteger(revision,'ordinal')&&revision.ordinal===predecessor.ordinal+1,'PUB_REVISION_EXACT_NEXT_ORDINAL');
 assert.ok(old.work_id===CHECKPOINT_PUBLISHER_WORK&&newPlan.work_id===CHECKPOINT_PUBLISHER_WORK&&old.parent_work===CP_PRIMARY&&newPlan.parent_work===CP_PRIMARY&&old.profile==='technical'&&newPlan.profile==='technical'&&old.command==='GOVERNANCE'&&newPlan.command==='GOVERNANCE'&&!old.workflow_version&&!newPlan.workflow_version&&!old.simulation&&!newPlan.simulation,'PUB_REVISION_SAME_EXISTING_OWNER');
 const mutablePlan=new Set(['proposal','scope','protected_manifest']);
 assert.deepEqual(Object.keys(newPlan).sort(),Object.keys(original).sort(),'PUB_REVISION_ORIGINAL_PLAN_FIELDS');assert.deepEqual(Object.keys(old).sort(),Object.keys(original).sort(),'PUB_REVISION_ORIGINAL_PLAN_FIELDS');
 for(const key of Object.keys(original))if(!mutablePlan.has(key))assert.deepEqual(newPlan[key],original[key],'PUB_REVISION_ORIGINAL_PLAN_FIELDS');
 assert.equal(newPlan.source_sha,original.source_sha,'PUB_REVISION_IMMUTABLE_OPENED_SOURCE_RULES');assert.deepEqual(newPlan.source_manifest,original.source_manifest,'PUB_REVISION_IMMUTABLE_OPENED_SOURCE_RULES');assert.deepEqual(newPlan.rules,original.rules,'PUB_REVISION_IMMUTABLE_OPENED_SOURCE_RULES');assert.deepEqual(newPlan.rules,primary.rules,'PUB_REVISION_IMMUTABLE_OPENED_SOURCE_RULES');
 const mutableProposal=new Set(['patch_hash','publisherRevision','sourceCIPolicy','sourceCIPolicySHA256','publisherAdoptionBinding','materialBinding','materialAuthorityBinding']);
 assert.deepEqual(Object.keys(newPlan.proposal).sort(),[...new Set([...Object.keys(original.proposal),'publisherRevision'])].sort(),'PUB_REVISION_GENUINE_SAME_D06_PROPOSAL');
 for(const key of Object.keys(original.proposal))if(!mutableProposal.has(key))assert.deepEqual(newPlan.proposal[key],original.proposal[key],'PUB_REVISION_GENUINE_SAME_D06_PROPOSAL');
 assert.equal(newPlan.proposal.hash,INLINE_LAYOUT_PROPOSAL_SHA256,'PUB_REVISION_GENUINE_SAME_D06_PROPOSAL');
 const state=predecessor.state;
 assert.ok(!Object.keys(state.claims).length&&!state.paused&&state.candidate_sha&&!Object.keys(state.external).length&&predecessor.t03ResultEvent&&predecessor.bindEvent&&predecessor.patchIntent&&predecessor.patchApplied,'PUB_REVISION_SETTLED_ACTUAL_PREDECESSOR');
 const closed=state.results.Z01_CLOSE;assert.ok(!(closed?.verdict==='PASS'&&closed.input_hash===publisherRevisionInput(state,technicalNodes().Z01_CLOSE)),'PUB_REVISION_ALREADY_CURRENT_DONE_NOT_RECOVERABLE');
 assert.equal(revision.predecessorRevisionEventHash,predecessor.boundary.hash,'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN');assert.equal(revision.predecessorPlanSHA256,nativeDigest(old),'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN');assert.equal(revision.predecessorCandidateSHA,state.candidate_sha,'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN');assert.equal(revision.predecessorManifestSHA256,nativeDigest(state.candidate_manifest),'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN');assert.equal(revision.predecessorT03ResultRef,predecessor.t03ResultEvent.payload.artifact,'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN');assert.equal(revision.predecessorBindEventHash,predecessor.bindEvent.hash,'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN');
 assert.ok(cpPlain(cut)&&revision.buildCutHead===cut.hash&&predecessor.bindEvent.seq<cut.seq,'PUB_REVISION_EXACT_CUT_AFTER_ACTUAL_BOUND');
 const refs=revision.reasonEvidenceRefs;
 assert.ok(Array.isArray(refs)&&refs.length&&new Set(refs).size===refs.length&&refs.every(ref=>typeof ref==='string'),'PUB_REVISION_FAILURE_REASON_REFS');
 for(const ref of refs){const event=predecessor.evidenceEvents[ref];assert.ok(event&&predecessor.bindEvent.seq<event.seq&&event.seq<=cut.seq,'PUB_REVISION_FAILURE_CHECK_AFTER_BOUND_BEFORE_CUT');validatePublisherFailureEvidence(event.payload,state.candidate_sha,old.proposal.sourceCIPolicy,get);}
 const policy=newPlan.proposal.sourceCIPolicy;publisherKeys(policy,Object.keys(old.proposal.sourceCIPolicy),'PUB_REVISION_UNCHANGED_POLICY_SCHEMA');assert.equal(newPlan.proposal.sourceCIPolicySHA256,nativeDigest(policy),'PUB_REVISION_UNCHANGED_POLICY_SCHEMA');assert.equal(policy.schemaVersion,'qf01-checkpoint-source-ci-policy/1','PUB_REVISION_UNCHANGED_POLICY_SCHEMA');
 assert.ok(policy.work===CP_PRIMARY&&policy.sourceSHA===primary.sourceSHA&&policy.checkpointEpoch===primary.epoch&&policy.definitionHash===primary.core.definitionHash&&policy.implementationHash===primary.implementationHash&&policy.methodAuthorityRef===primary.methodAuthorityRef,'PUB_REVISION_ACTUAL_CURRENT_PRIMARY_BINDING');assert.deepEqual(policy.core,primary.core,'PUB_REVISION_ACTUAL_CURRENT_PRIMARY_BINDING');assert.deepEqual(policy.r06,primary.r06,'PUB_REVISION_ACTUAL_CURRENT_PRIMARY_BINDING');
 assert.equal(policy.publisherBeforeSHA,state.candidate_sha,'PUB_REVISION_EFFECTIVE_BEFORE_AFTER');assert.deepEqual(policy.ownerBeforeManifest,state.candidate_manifest,'PUB_REVISION_EFFECTIVE_BEFORE_AFTER');assert.deepEqual(policy.ownerAfterManifest,policy.publisherFiles,'PUB_REVISION_EFFECTIVE_BEFORE_AFTER');
 const before=policy.ownerBeforeManifest,after=policy.ownerAfterManifest,changed=publisherRevisionPatch(newPlan,before,after,get);
 publisherKeys(newPlan.scope,['paths','preserve'],'PUB_REVISION_SAME_EXACT_SEVEN_SCOPE');assert.deepEqual(newPlan.scope.paths,original.scope.paths,'PUB_REVISION_SAME_EXACT_SEVEN_SCOPE');assert.deepEqual([...newPlan.scope.paths].sort(),CP_TECHNICAL_PATHS,'PUB_REVISION_SAME_EXACT_SEVEN_SCOPE');
 const preserve=newPlan.scope.preserve,expectedPreserve=[...new Set([...original.scope.preserve.filter(name=>!CP_TECHNICAL_PATHS.includes(name)),...CP_TECHNICAL_PATHS.filter(name=>!changed.includes(name))])].sort();
 assert.ok(Array.isArray(preserve)&&preserve.length===new Set(preserve).size,'PUB_REVISION_EXACT_CURRENT_PRESERVE_SET');assert.deepEqual([...preserve].sort(),expectedPreserve,'PUB_REVISION_EXACT_CURRENT_PRESERVE_SET');
 const sourceManifest=policy.sourceManifest;assert.ok(cpPlain(sourceManifest)&&Object.keys(sourceManifest).length===610,'PUB_REVISION_CURRENT_FULL_SOURCE_MANIFEST');assert.deepEqual(sourceManifest,primary.sourceManifest,'PUB_REVISION_CURRENT_FULL_SOURCE_MANIFEST');
 for(const [name,value]of Object.entries(sourceManifest)){assert.equal(typeof name,'string');assert.match(value,/^[0-9a-f]{64}$/,'PUB_REVISION_CURRENT_FULL_SOURCE_MANIFEST');}
 for(const [name,value]of Object.entries(primary.core.files))assert.equal(sourceManifest['workflow/'+name],value,'PUB_REVISION_CURRENT_FULL_SOURCE_MANIFEST');
 const protectedManifest={};for(const mapping of[sourceManifest,primary.rules,Object.fromEntries(CP_TECHNICAL_PATHS.filter(name=>!changed.includes(name)).map(name=>[name,before[name]]))])for(const [name,value]of Object.entries(mapping)){assert.ok(!Object.hasOwn(protectedManifest,name)||protectedManifest[name]===value,'PUB_REVISION_PROTECTED_HASH_CONFLICT');protectedManifest[name]=value;}
 assert.deepEqual(newPlan.protected_manifest,protectedManifest,'PUB_REVISION_EXACT_CURRENT_PROTECTED_MANIFEST');assert.ok(Object.keys(original.protected_manifest).filter(name=>!CP_TECHNICAL_PATHS.includes(name)).every(name=>Object.hasOwn(protectedManifest,name)),'PUB_REVISION_SCOPE_OUTSIDE_PROTECTION_REMOVAL');
 assert.deepEqual(newPlan.proposal.materialBinding,primary.materialBinding,'PUB_REVISION_CURRENT_MATERIAL_AUTHORITY');assert.deepEqual(newPlan.proposal.materialAuthorityBinding,primary.materialAuthorityBinding,'PUB_REVISION_CURRENT_MATERIAL_AUTHORITY');
 const adoption=newPlan.proposal.publisherAdoptionBinding;publisherKeys(adoption,Object.keys(original.proposal.publisherAdoptionBinding),'PUB_REVISION_GENUINE_D06_CURRENT_ADOPTION_BINDING');assert.ok(adoption.schemaVersion==='qf01-checkpoint-publisher-technical-adoption/1'&&adoption.proposalSHA256===INLINE_LAYOUT_PROPOSAL_SHA256&&adoption.transcriptionSHA256===INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256&&adoption.evidenceRef===primary.adoptionEvidenceRef&&adoption.materialAuthoritySHA256===primary.materialAuthoritySHA256&&adoption.publisherBeforeFilesSHA256===nativeDigest(before),'PUB_REVISION_GENUINE_D06_CURRENT_ADOPTION_BINDING');
 return nativeJSONClone(newPlan);
}

function publisherNewFrame(state,boundary,ordinal,rawSeven){return{state:nativeJSONClone(state),boundary:nativeJSONClone(boundary),ordinal,patchIntent:null,patchApplied:null,bindEvent:null,t03ResultEvent:null,resultEvents:{},userEvents:{},evidenceEvents:{},claimEvents:{},events:[],migrationEvent:null,rawSeven:nativeJSONClone(rawSeven)};}
export function publisherRevisionApproval(frame){
 const state=frame.state,plan=state.plan;assert.ok(frame.ordinal>0&&plan.proposal.publisherRevision!=null,'PUB_REVISION_APPROVAL_CURRENT_FRAME');
 const analysis=frame.resultEvents.T01_ANALYSIS;if(!analysis||analysis.payload.verdict!=='PASS')return null;
 const before=plan.proposal.sourceCIPolicy.publisherBeforeSHA,intent=frame.patchIntent;
 for(const event of Object.values(frame.userEvents).reverse()){
  const user=event.payload;
  if(frame.boundary.seq<analysis.seq&&analysis.seq<event.seq&&(!intent||event.seq<intent.seq)&&user.intent==='approve_proposal'&&user.proposal_hash===plan.proposal.hash&&user.reply_to===plan.proposal.hash&&isDeepStrictEqual(user.scope,plan.scope)&&user.candidate_sha===before&&user.quote===INLINE_LAYOUT_QUOTE&&user.source_ref===INLINE_LAYOUT_CALL&&user.verification_level==='conversation_transcribed')return nativeJSONClone(user);
 }
 return null;
}
function publisherLegacyApproval(frame){return Object.values(frame.state.users).reverse().find(user=>user.intent==='approve_proposal'&&user.proposal_hash===frame.state.plan.proposal.hash&&isDeepStrictEqual(user.scope,frame.state.plan.scope))??null;}
export function publisherRevisionCarrier(plan){assert.ok(cpPlain(plan)&&cpPlain(plan.proposal),'PUB_REVISION_CARRIER_REQUIRED');publisherKeys(plan.proposal.publisherRevision,PUBLISHER_REVISION_FIELDS,'PUB_REVISION_CARRIER_REQUIRED');assert.ok(publisherNativeInteger(plan.proposal.publisherRevision,'ordinal'),'PUB_REVISION_CARRIER_REQUIRED');assert.ok(cpPlain(plan.proposal.sourceCIPolicy)&&typeof plan.proposal.patch_hash==='string'&&/^[0-9a-f]{64}$/.test(plan.proposal.patch_hash),'PUB_REVISION_TYPED_SOURCE_CI_POLICY_REQUIRED');return plan.proposal.publisherRevision;}
function publisherRevisionContract(original,predecessor,plan,context,get,cut){
 publisherRevisionCarrier(plan);
 const patch=get(plan.proposal.patch_hash);assert.equal(nativeDigest(patch),plan.proposal.patch_hash,'PUB_REVISION_PATCH_OBJECT_HASH');
 let raw=predecessor.rawSeven['tools/release/qf01-publish-contract.json'];for(const row of patch.files??[])if(row.path==='tools/release/qf01-publish-contract.json')raw=row.after_text;
 assert.ok(typeof raw==='string'&&Buffer.byteLength(raw,'utf8')<=8000000,'PUB_REVISION_CONTRACT_ACTUAL_RAW');
 // Existing depth/duplicate bounds remain in addition to lossless native parsing.
 parseNearbyJSON(raw);const contract=parseNativeJSON(raw),authority=contract.currentNativeAuthority??{},binding=contract.checkpointAuthority?.core??{},exported=contract.checkpointAuthority?.currentExport??{},policy=plan.proposal.sourceCIPolicy,anchor={events:cut.seq,head:cut.hash};
 assert.ok(contract.authorityVariant==='qf01-checkpoint-recovery/1'&&contract.sourceSHA===context.sourceSHA&&contract.publisherBaseSHA===contract.producerBaseSHA&&contract.producerBaseSHA===predecessor.state.candidate_sha,'PUB_REVISION_CONTRACT_EXACT_PRE_REVISION_CUT');assert.deepEqual(contract.technicalBeforeFiles,predecessor.state.candidate_manifest,'PUB_REVISION_CONTRACT_EXACT_PRE_REVISION_CUT');assert.deepEqual(contract.publisherBeforeFiles,predecessor.state.candidate_manifest,'PUB_REVISION_CONTRACT_EXACT_PRE_REVISION_CUT');assert.deepEqual(authority.anchor,anchor,'PUB_REVISION_CONTRACT_EXACT_PRE_REVISION_CUT');assert.deepEqual(exported.anchor,anchor,'PUB_REVISION_CONTRACT_EXACT_PRE_REVISION_CUT');
 assert.ok(authority.sourceSHA===context.sourceSHA&&authority.definitionHash===context.core.definitionHash&&authority.implementationHash===context.implementationHash&&authority.work===CP_PRIMARY&&binding.sourceSHA===context.sourceSHA&&binding.definitionHash===context.core.definitionHash&&binding.implementationHash===context.implementationHash,'PUB_REVISION_CURRENT_CONTRACT_AUTHORITY');assert.deepEqual(authority.candidateManifest,context.candidateManifest,'PUB_REVISION_CURRENT_CONTRACT_AUTHORITY');
 const maps=['workflowFiles','serviceFiles','appFiles'].map(name=>binding[name]);assert.ok(maps.every(cpPlain),'PUB_REVISION_CANONICAL_610_MAPS');const source={};
 for(const mapping of maps)for(const [name,value]of Object.entries(mapping)){assert.ok(!name.includes('\\')&&!name.startsWith('/')&&name.split('/').every(part=>!['','.','..'].includes(part)),'PUB_REVISION_CANONICAL_SOURCE_MAP_CONFLICT');assert.match(value,/^[0-9a-f]{64}$/,'PUB_REVISION_CANONICAL_SOURCE_MAP_CONFLICT');assert.ok(!Object.hasOwn(source,name)||source[name]===value,'PUB_REVISION_CANONICAL_SOURCE_MAP_CONFLICT');source[name]=value;}
 assert.ok(Object.keys(maps[0]).length===47&&Object.keys(maps[1]).length===396&&Object.keys(maps[2]).length===401&&Object.keys(source).length===610,'PUB_REVISION_CONTRACT_610_CORE_APP_NATIVE_SERVICE');assert.ok(Object.keys(context.candidateManifest).length&&Object.entries(context.candidateManifest).every(([name,value])=>maps[2][name]===value),'PUB_REVISION_CONTRACT_610_CORE_APP_NATIVE_SERVICE');assert.equal(authority.serviceManifestSHA256,nativeDigest(binding.nativeServiceFiles),'PUB_REVISION_CONTRACT_610_CORE_APP_NATIVE_SERVICE');for(const [name,value]of Object.entries(context.core.files))assert.equal(maps[0]['workflow/'+name],value,'PUB_REVISION_CONTRACT_610_CORE_APP_NATIVE_SERVICE');
 const r06=policy.r06;publisherKeys(r06,['node','resultRef','proofRef','compileInputRef','compileOutputRef'],'PUB_REVISION_CURRENT_R06_FIELDS');const actual=context.results[r06.node]??{};assert.ok(actual.artifact===r06.resultRef&&actual.verdict==='PASS','PUB_REVISION_CURRENT_R06_RESULT');
 const result=get(r06.resultRef),proof=get(r06.proofRef);assert.equal(nativeDigest(result),r06.resultRef,'PUB_REVISION_CURRENT_R06_TYPED_PROOF');assert.equal(nativeDigest(proof),r06.proofRef,'PUB_REVISION_CURRENT_R06_TYPED_PROOF');assert.ok(result.verdict==='PASS'&&result.checkpoint_candidate_proof_ref===r06.proofRef&&proof.candidateSHA===context.sourceSHA&&proof.implementationHash===context.implementationHash&&proof.reviewMethodAuthorityRef===context.methodAuthorityRef&&proof.checkpointEpoch===context.epoch,'PUB_REVISION_CURRENT_R06_TYPED_PROOF');assert.deepEqual(proof.core,context.core,'PUB_REVISION_CURRENT_R06_TYPED_PROOF');for(const key of['compileInputRef','compileOutputRef']){assert.equal(proof[key],r06[key],'PUB_REVISION_CURRENT_R06_TYPED_PROOF');assert.equal(nativeDigest(get(r06[key])),r06[key],'PUB_REVISION_CURRENT_R06_TYPED_PROOF');}
 const primary={sourceSHA:context.sourceSHA,epoch:context.epoch,core:nativeJSONClone(context.core),implementationHash:context.implementationHash,methodAuthorityRef:context.methodAuthorityRef,r06:nativeJSONClone(r06),rules:nativeJSONClone(context.rules),sourceManifest:source,materialBinding:{work:CP_PRIMARY,sourceSHA:context.sourceSHA,releaseUnit:authority.releaseUnit},materialAuthorityBinding:{work:CP_PRIMARY,sourceSHA:context.sourceSHA,implementationHash:context.implementationHash,baseStateSHA256:authority.baseStateSHA256,planSHA256:authority.unchangedMaterialPlan?.planSHA256,proposalSHA256:authority.proposalSHA256},adoptionEvidenceRef:context.adoptionEvidenceRef,materialAuthoritySHA256:nativeDigest(authority)};
 for(const key of['planSHA256','proposalSHA256'])assert.equal(primary.materialAuthorityBinding[key],original.proposal.materialAuthorityBinding[key],'PUB_REVISION_ORIGINAL_MATERIAL_PLAN_BASE');
 return primary;
}
export function publisherRevisionFrames(rows,get,origin,epoch,nodes){
 assert.ok(Array.isArray(rows)&&rows.length,'PUB_REVISION_FULL_SUFFIX_REQUIRED');validateCheckpointSuffixChain(rows);
 for(const event of rows){assert.ok(publisherNativeInteger(event,'seq')&&event.time<=Number.MAX_SAFE_INTEGER,'PUB_REVISION_FULL_ANCHORED_CHAIN');assert.ok([CP_PRIMARY,CHECKPOINT_RECOVERY_WORK,CHECKPOINT_PUBLISHER_WORK].includes(event.work),'PUB_REVISION_GLOBAL_WORK_SCOPE');}
 const bootstrap=rows[0];assert.ok(bootstrap.work===CP_PRIMARY&&bootstrap.kind==='checkpoint_recovered'&&bootstrap.payload.originSHA256===epoch,'PUB_REVISION_AUTHENTIC_BOOTSTRAP');
 const context={sourceSHA:origin.candidate_sha,candidateManifest:nativeJSONClone(origin.candidate_manifest),core:nativeJSONClone(bootstrap.payload.core),implementationHash:null,epoch,methodAuthorityRef:null,adoptionEvidenceRef:null,rules:nativeJSONClone(origin.plan.rules),results:nativeJSONClone(origin.results)};
 const frames=[];let frame=null,original=null,priorEvent=null;
 for(const event of rows){
  const payload=event.payload,kind=event.kind;
  if(event.work===CP_PRIMARY){
   if(kind==='checkpoint_definition_migrated'){
    const preflight=get(payload.preflightRef);assert.equal(nativeDigest(preflight),payload.preflightRef,'PUB_REVISION_PRIMARY_PREFLIGHT_REF');context.core=nativeJSONClone(preflight.core);context.implementationHash=preflight.implementationHash;context.sourceSHA=payload.candidateSHA;context.candidateManifest=nativeJSONClone(payload.candidateManifest);context.methodAuthorityRef=null;context.adoptionEvidenceRef=payload.inlineLayoutRepair?.evidenceRef??null;
   }else if(kind==='informed_review_method_adopted'){
    const authority=get(payload.authorityRef);assert.equal(nativeDigest(authority),payload.authorityRef,'PUB_REVISION_PRIMARY_ACTUAL_METHOD');assert.deepEqual(authority.core,context.core,'PUB_REVISION_PRIMARY_ACTUAL_METHOD');context.methodAuthorityRef=payload.authorityRef;
   }else if(kind==='informed_review_method_revoked'){if(payload.authorityRef===context.methodAuthorityRef)context.methodAuthorityRef=null;
   }else if(kind==='result')context.results[payload.node]=nativeJSONClone(payload);
   else if(kind==='result_reopened')delete context.results[payload.node];
  }
  if(event.work!==CHECKPOINT_PUBLISHER_WORK){priorEvent=event;continue;}
  if(kind==='opened'){
   assert.ok(!frame&&!frames.length,'PUB_REVISION_OPENED_EXACTLY_ONCE');original=nativeJSONClone(payload.plan);
   assert.ok(original.work_id===CHECKPOINT_PUBLISHER_WORK&&original.parent_work===CP_PRIMARY&&original.profile==='technical'&&original.command==='GOVERNANCE'&&!original.workflow_version&&!original.simulation&&!Object.hasOwn(original.proposal,'publisherRevision')&&payload.definition_hash===context.core.definitionHash,'PUB_REVISION_LEGACY_GENESIS');assert.deepEqual([...original.scope.paths].sort(),CP_TECHNICAL_PATHS,'PUB_REVISION_LEGACY_GENESIS');
   const snapshot=get(payload.original_snapshot);assert.equal(nativeDigest(snapshot),payload.original_snapshot,'PUB_REVISION_IMMUTABLE_OPENED_SNAPSHOT');assert.equal(snapshot.source_sha,original.source_sha,'PUB_REVISION_IMMUTABLE_OPENED_SNAPSHOT');publisherKeys(snapshot.files_hex,CP_TECHNICAL_PATHS,'PUB_REVISION_IMMUTABLE_OPENED_SNAPSHOT');const raw={};
   for(const [name,encoded]of Object.entries(snapshot.files_hex)){assert.ok(typeof encoded==='string'&&/^(?:[0-9a-fA-F]{2})*$/.test(encoded),'PUB_REVISION_SNAPSHOT_HEX');const data=Buffer.from(encoded,'hex');assert.equal(sha(data),original.source_manifest[name],'PUB_REVISION_SNAPSHOT_BYTES');raw[name]=data.toString('utf8');assert.deepEqual(Buffer.from(raw[name],'utf8'),data,'PUB_REVISION_SNAPSHOT_HEX');}
   frame=publisherNewFrame(cpOpened(original,payload.definition_hash),event,0,raw);
  }else if(kind==='revised'){
   assert.ok(frame&&priorEvent,'PUB_REVISION_ACTUAL_GENESIS_REQUIRED');const primary=publisherRevisionContract(original,frame,payload.plan,context,get,priorEvent);validatePublisherRevisionPlan(original,frame,payload.plan,primary,get,priorEvent);assert.equal(event.previous,payload.plan.proposal.publisherRevision.buildCutHead,'PUB_REVISION_CURRENT_NOT_IN_OWN_BUILD_CUT');frames.push(nativeJSONClone(frame));
   const state=nativeJSONClone(frame.state);state.plan=nativeJSONClone(payload.plan);state.revised=true;state.closed=null;const oldEvidence=frame.evidenceEvents;frame=publisherNewFrame(state,event,frame.ordinal+1,frame.rawSeven);frame.evidenceEvents=nativeJSONClone(oldEvidence);frame.primaryBinding=primary;
  }else{
   assert.ok(frame,'PUB_REVISION_ACTUAL_GENESIS_REQUIRED');const state=frame.state,plan=state.plan,policy=plan.proposal.sourceCIPolicy;
   switch(kind){
    case'definition_migrated':assert.ok(frame.ordinal>0&&!frame.migrationEvent&&!Object.keys(frame.resultEvents).length&&!Object.keys(state.claims).length&&payload.from===state.definition_hash&&payload.to===context.core.definitionHash&&payload.to===policy.definitionHash&&payload.from!==payload.to&&payload.evidence_refs?.length,'PUB_REVISION_NORMAL_MIGRATION_ORDER');state.definition_hash=payload.to;frame.migrationEvent=nativeJSONClone(event);break;
    case'claimed':{const node=nodes[payload.node];assert.ok(node&&['AI','AUDITOR','TOOL'].includes(node.actor)&&!Object.keys(state.claims).length&&!state.paused&&state.definition_hash===policy.definitionHash&&state.definition_hash===context.core.definitionHash&&payload.input_hash===publisherRevisionInput(state,node)&&state.results[payload.node]?.input_hash!==payload.input_hash&&payload.task_id===nativeDigest({work:CHECKPOINT_PUBLISHER_WORK,node:payload.node,input_hash:payload.input_hash})&&typeof payload.actor==='string'&&payload.actor&&typeof payload.token==='string'&&/^[0-9a-f]{32}$/.test(payload.token)&&typeof payload.expires_at==='number'&&Number.isFinite(payload.expires_at)&&payload.expires_at>=0&&payload.expires_at<=Number.MAX_SAFE_INTEGER&&node.depends_on.every(name=>state.results[name]?.verdict==='PASS'&&state.results[name].input_hash===publisherRevisionInput(state,nodes[name])),'PUB_REVISION_CURRENT_NORMAL_CLAIM_INPUT');state.claims[payload.node]=nativeJSONClone(payload);frame.claimEvents[payload.node]=nativeJSONClone(event);break;}
    case'claim_reconciled':assert.ok(state.claims[payload.node]&&['FAILED','NOT_EXECUTED','RESULT_LOST_REVIEW_REQUIRED'].includes(payload.outcome)&&payload.evidence_refs?.length,'PUB_REVISION_ACTUAL_FAILED_CLAIM_RECONCILIATION');delete state.claims[payload.node];break;
    case'user':assert.ok(!Object.hasOwn(state.users,payload.id),'PUB_REVISION_UNIQUE_USER');state.users[payload.id]=nativeJSONClone(payload);frame.userEvents[payload.id]=nativeJSONClone(event);break;
    case'evidence':assert.ok(!Object.hasOwn(state.evidence,payload.id),'PUB_REVISION_UNIQUE_EVIDENCE');state.evidence[payload.id]=nativeJSONClone(payload);frame.evidenceEvents[payload.id]=nativeJSONClone(event);if(payload.kind==='check'&&cpPlain(payload.data?.checks)&&payload.data.checks.purpose===PUBLISHER_REVISION_FAILURE_PURPOSE){assert.ok(frame.bindEvent,'PUB_REVISION_FAILURE_ONLY_AFTER_ACTUAL_BOUND');validatePublisherFailureEvidence(payload,state.candidate_sha,policy,get);}break;
    case'paused':assert.equal(typeof payload.value,'boolean','PUB_REVISION_PAUSED_BOOL');state.paused=payload.value;break;
    case'issue':assert.ok(!Object.hasOwn(state.issues,payload.id),'PUB_REVISION_UNIQUE_ISSUE');state.issues[payload.id]=nativeJSONClone(payload);break;
    case'issue_resolved':assert.ok(state.issues[payload.id],'PUB_REVISION_ACTUAL_ISSUE');state.issues[payload.id].resolved_by=payload.child;break;
    case'result_reopened':{const node=nodes[payload.node],result=state.results[payload.node],claim=state.claims[payload.node];assert.ok(node&&result&&payload.previous_result===result.artifact&&((claim&&(claim.input_hash!==publisherRevisionInput(state,node)||claim.expires_at<=event.time))||(!claim&&result.input_hash===publisherRevisionInput(state,node)&&result.verdict!=='PASS'))&&payload.reason&&Array.isArray(payload.evidence_refs)&&payload.evidence_refs.length&&payload.evidence_refs.every(ref=>Object.hasOwn(state.evidence,ref)||Object.hasOwn(state.users,ref)),'PUB_REVISION_REOPEN_ONLY_ACTUAL_CURRENT_FAILED_OR_BLOCKED_RESULT');delete state.results[payload.node];delete frame.resultEvents[payload.node];break;}
    case'patch_intent':{
     const approval=frame.ordinal?publisherRevisionApproval(frame):publisherLegacyApproval(frame),approved=frame.resultEvents.T02_APPROVAL,claim=state.claims.T03_BUILD;
     assert.ok(!frame.patchIntent&&!frame.patchApplied&&payload.node==='T03_BUILD'&&approval&&approved&&claim&&get(approved.payload.artifact).user_event===approval.id&&approved.seq<event.seq&&claim.input_hash===publisherRevisionInput(state,nodes.T03_BUILD)&&payload.patch_hash===plan.proposal.patch_hash,'PUB_REVISION_ONE_CURRENT_APPROVED_PATCH_INTENT');assert.deepEqual(state.candidate_manifest,policy.ownerBeforeManifest,'PUB_REVISION_ONE_CURRENT_APPROVED_PATCH_INTENT');
     const changed=publisherRevisionPatch(plan,policy.ownerBeforeManifest,policy.ownerAfterManifest,get);assert.deepEqual(payload.before,Object.fromEntries(changed.map(name=>[name,policy.ownerBeforeManifest[name]])),'PUB_REVISION_PATCH_INTENT_EXACT_BEFORE');assert.ok(!Object.hasOwn(payload,'completed'),'PUB_REVISION_PATCH_INTENT_EXACT_BEFORE');frame.patchIntent=nativeJSONClone(event);state.patches[event.id]=nativeJSONClone(payload);break;
    }
    case'patch_applied':{
     const intent=frame.patchIntent;assert.ok(intent&&!frame.patchApplied&&payload.node==='T03_BUILD'&&payload.operation===intent.id&&intent.seq<event.seq,'PUB_REVISION_EXACT_ONE_PATCH_APPLIED');const changed=publisherRevisionPatch(plan,policy.ownerBeforeManifest,policy.ownerAfterManifest,get);assert.deepEqual(payload.after_manifest,Object.fromEntries(changed.map(name=>[name,policy.ownerAfterManifest[name]])),'PUB_REVISION_EXACT_APPLIED_SUBSET');Object.assign(state.candidate_manifest,payload.after_manifest);assert.deepEqual(state.candidate_manifest,policy.ownerAfterManifest,'PUB_REVISION_FULL_AFTER_SEVEN');state.candidate_sha=null;state.patches[intent.id].completed=true;frame.patchApplied=nativeJSONClone(event);for(const row of get(plan.proposal.patch_hash).files)frame.rawSeven[row.path]=row.after_text;break;
    }
    case'candidate':assert.ok(frame.patchApplied&&frame.t03ResultEvent&&!frame.bindEvent&&frame.patchApplied.seq<frame.t03ResultEvent.seq&&frame.t03ResultEvent.seq<event.seq&&typeof payload.sha==='string'&&/^[0-9a-f]{40}$/.test(payload.sha)&&payload.sha!==policy.publisherBeforeSHA&&policy.buildArtifactName==='qf01-build-'+payload.sha+'-1'&&policy.qaArtifactName==='qf01-reports-'+payload.sha+'-1','PUB_REVISION_BIND_ONLY_AFTER_ACTUAL_T03');assert.deepEqual(payload.manifest,state.candidate_manifest,'PUB_REVISION_BIND_ONLY_AFTER_ACTUAL_T03');assert.deepEqual(payload.manifest,policy.ownerAfterManifest,'PUB_REVISION_BIND_ONLY_AFTER_ACTUAL_T03');state.candidate_sha=payload.sha;frame.bindEvent=nativeJSONClone(event);break;
    case'result':{
     const node=nodes[payload.node];assert.ok(node,'PUB_REVISION_ONLY_NORMAL_TECHNICAL_NODES');assert.notEqual(state.results[payload.node]?.input_hash,payload.input_hash,'PUB_REVISION_DUPLICATE_CURRENT_RESULT');if(Object.hasOwn(payload,'atomicVerification')){
      assert.deepEqual(Object.keys(payload).sort(),['actor','artifact','atomicVerification','input_hash','node','verdict']);
      assert.ok(payload.node==='T04_VERIFY'&&node.actor==='TOOL'&&payload.verdict==='PASS'&&frame.ordinal&&!state.paused&&!Object.keys(state.claims).length&&typeof payload.actor==='string'&&payload.actor.trim(),'PUB_T04_ATOMIC_FENCE');
      assert.deepEqual(payload.atomicVerification,{candidate:state.candidate_sha,head:event.previous,t03:state.results.T03_BUILD?.artifact},'PUB_T04_ATOMIC_FENCE');
     }else if(['AI','AUDITOR','TOOL'].includes(node.actor)){const claim=state.claims[payload.node],actualClaim=frame.claimEvents[payload.node];assert.ok(claim&&actualClaim&&actualClaim.seq<event.seq&&isDeepStrictEqual(actualClaim.payload,claim)&&claim.node===payload.node&&claim.input_hash===payload.input_hash&&claim.actor===payload.actor,'PUB_REVISION_RESULT_REQUIRES_CURRENT_CLAIM');}assert.equal(state.definition_hash,context.core.definitionHash,'PUB_REVISION_RESULT_CURRENT_CORE_DEFINITION');const out=get(payload.artifact);assert.equal(nativeDigest(out),payload.artifact,'PUB_REVISION_REAL_RESULT_ARTIFACT');assert.equal(out.verdict,payload.verdict,'PUB_REVISION_REAL_RESULT_ARTIFACT');assert.equal(payload.input_hash,publisherRevisionInput(state,node),'PUB_REVISION_RESULT_ACTUAL_REVISION_INPUT');
     if(payload.verdict==='PASS'){
      assert.ok(node.depends_on.every(name=>state.results[name]?.verdict==='PASS'&&state.results[name].input_hash===publisherRevisionInput(state,nodes[name])),'PUB_REVISION_FRESH_NORMAL_DEPENDENCIES');assert.equal(state.definition_hash,policy.definitionHash,'PUB_REVISION_CURRENT_DEFINITION_BEFORE_RESULTS');
      if(payload.node==='T02_APPROVAL'){const approval=frame.ordinal?publisherRevisionApproval(frame):publisherLegacyApproval(frame);assert.ok(approval&&out.user_event===approval.id&&approval.candidate_sha===policy.publisherBeforeSHA&&approval.quote===INLINE_LAYOUT_QUOTE&&approval.source_ref===INLINE_LAYOUT_CALL,'PUB_REVISION_CURRENT_FRESH_T02_USER');}
      if(payload.node==='T03_BUILD'){assert.ok(frame.patchApplied&&frame.patchApplied.seq<event.seq,'PUB_REVISION_T03_AFTER_ONE_ACTUAL_PATCH');assert.ok((out.evidence_refs??[]).some(ref=>{const e=state.evidence[ref];return(frame.evidenceEvents[ref]?.seq??0)>frame.patchApplied.seq&&e?.kind==='file'&&e.source_ref===frame.patchIntent.id&&Object.hasOwn(frame.patchApplied.payload.after_manifest,e.data.path)&&e.data.sha256===state.candidate_manifest[e.data.path];}),'PUB_REVISION_T03_CURRENT_ACTUAL_FILE_EVIDENCE');frame.t03ResultEvent=nativeJSONClone(event);}
      if(payload.node==='T04_VERIFY'&&Object.hasOwn(payload,'atomicVerification'))validateAtomicT04Evidence(state,policy,out.evidence_refs);
      if(payload.node==='T04_VERIFY')assert.ok(frame.bindEvent&&(out.evidence_refs??[]).some(ref=>{const e=state.evidence[ref],d=e?.data;return e?.kind==='ci'&&e.verification_level!=='simulation'&&publisherNativeInteger(d,'id')&&publisherNativeInteger(d,'run_attempt')&&d.run_attempt===1&&d.head_sha===state.candidate_sha&&d.status==='completed'&&d.conclusion==='success'&&d.event==='push'&&d.path===policy.workflow&&d.head_branch===policy.branch;}),'PUB_REVISION_T04_ACTUAL_SUCCESS_CI_ONLY');
      if(payload.node==='L01_LEARNING')assert.deepEqual(out.unresolved,[],'PUB_REVISION_LEARNING_UNRESOLVED_REMAINS');
     }
     state.results[payload.node]=nativeJSONClone(payload);delete state.claims[payload.node];frame.resultEvents[payload.node]=nativeJSONClone(event);break;
    }
    default:throw Error('PUB_REVISION_UNKNOWN_OR_FORBIDDEN_EVENT:'+kind);
   }
  }
  frame.events.push(nativeJSONClone(event));priorEvent=event;
 }
 if(frame)frames.push(nativeJSONClone(frame));return{frames,current:frames.at(-1)??null,primary:nativeJSONClone(context)};
}

export function validatePublisherRevisionBuildCut(replayed,c){
 const exists=Object.hasOwn(replayed.technicalStates,CHECKPOINT_PUBLISHER_WORK),frames=replayed.publisherFrames??(exists?publisherRevisionFrames(replayed.events,replayed.get,replayed.originSeed.baseState,replayed.checkpointEpoch,technicalNodes()):null);
 if(!exists){assert.ok(!frames?.current,'CHECKPOINT_BUILD_CUT_PRECEDES_NEW_PUBLISHER_NO_SELF_REFERENCE');return{continuation:false};}
 assert.ok(frames?.current&&frames.frames.length,'PUB_REVISION_BUILD_CUT_FULL_HISTORY_REQUIRED');
 const frame=frames.current,s=frame.state,policy=s.plan.proposal.sourceCIPolicy;
 assert.deepEqual(s,replayed.technicalStates[CHECKPOINT_PUBLISHER_WORK],'PUB_REVISION_BUILD_CUT_OWNER_STATE');
 assert.ok(frame.patchIntent&&frame.patchApplied&&frame.t03ResultEvent&&frame.bindEvent&&!Object.keys(s.claims).length&&!s.paused&&!Object.keys(s.external).length,'PUB_REVISION_BUILD_CUT_SETTLED_PREDECESSOR');
 const closed=s.results.Z01_CLOSE;assert.ok(!(closed?.verdict==='PASS'&&closed.input_hash===publisherRevisionInput(s,technicalNodes().Z01_CLOSE)),'PUB_REVISION_ALREADY_CURRENT_DONE_NOT_RECOVERABLE');
 assert.equal(s.candidate_sha,c.publisherBaseSHA,'PUB_REVISION_BUILD_CUT_ACTUAL_BASE');assert.equal(c.producerBaseSHA,c.publisherBaseSHA,'PUB_REVISION_BUILD_CUT_ACTUAL_BASE');assert.deepEqual(s.candidate_manifest,c.technicalBeforeFiles,'PUB_REVISION_BUILD_CUT_ACTUAL_BASE');assert.deepEqual(s.candidate_manifest,c.publisherBeforeFiles,'PUB_REVISION_BUILD_CUT_ACTUAL_BASE');
 assert.ok(frame.bindEvent.seq<replayed.anchor.events,'PUB_REVISION_BUILD_CUT_AFTER_BOUND');
 const reasons=Object.values(frame.evidenceEvents).filter(event=>event.seq>frame.bindEvent.seq&&event.seq<=replayed.anchor.events&&event.payload.kind==='check'&&event.payload.data?.checks?.purpose===PUBLISHER_REVISION_FAILURE_PURPOSE);
 assert.ok(reasons.length,'PUB_REVISION_BUILD_CUT_ORIGINAL_FAILURE_RAW_REQUIRED');for(const event of reasons)validatePublisherFailureEvidence(event.payload,s.candidate_sha,policy,replayed.get);
 return{continuation:true,predecessorOrdinal:frame.ordinal,predecessorRevisionEventHash:frame.boundary.hash,predecessorBindEventHash:frame.bindEvent.hash,buildCutHead:replayed.anchor.head};
}
function publisherCurrentTechnical(replayed,c,publisherFiles,{publisherSHA,producerRunID,producerAttempt,beforeSeq=Infinity}){
 const selected=replayed.events.filter(event=>event.seq<beforeSeq),frames=beforeSeq===Infinity?replayed.publisherFrames:publisherRevisionFrames(selected,replayed.get,replayed.originSeed.baseState,replayed.checkpointEpoch,technicalNodes());
 assert.ok(frames?.current,'PUB_REVISION_CURRENT_FULL_REPLAY');const frame=frames.current,s=frame.state,policy=s.plan.proposal.sourceCIPolicy;
 assert.ok(frame.ordinal>0,'PUB_REVISION_CURRENT_VARIANT_REQUIRED');assert.equal(frame.boundary.previous,c.currentNativeAuthority.anchor.head,'PUB_REVISION_CURRENT_EXACT_BUILD_CUT');assert.equal(s.plan.proposal.publisherRevision.buildCutHead,c.currentNativeAuthority.anchor.head,'PUB_REVISION_CURRENT_EXACT_BUILD_CUT');assert.ok(frame.boundary.seq>c.currentNativeAuthority.anchor.events,'PUB_REVISION_CURRENT_OUTSIDE_BUILD_CUT');
 assert.equal(policy.publisherBeforeSHA,c.publisherBaseSHA,'PUB_REVISION_CURRENT_EFFECTIVE_BASE');assert.deepEqual(policy.ownerBeforeManifest,c.technicalBeforeFiles,'PUB_REVISION_CURRENT_EFFECTIVE_BASE');assert.deepEqual(policy.ownerAfterManifest,publisherFiles,'PUB_REVISION_CURRENT_ACTUAL_AFTER');assert.deepEqual(policy.publisherFiles,publisherFiles,'PUB_REVISION_CURRENT_ACTUAL_AFTER');assert.deepEqual(s.candidate_manifest,publisherFiles,'PUB_REVISION_CURRENT_ACTUAL_AFTER');assert.equal(s.candidate_sha,publisherSHA,'PUB_REVISION_CURRENT_ACTUAL_CANDIDATE');
 const source={};for(const mapping of[c.checkpointAuthority.core.workflowFiles,c.checkpointAuthority.core.serviceFiles,c.checkpointAuthority.core.appFiles])for(const [name,value]of Object.entries(mapping)){assert.ok(!Object.hasOwn(source,name)||source[name]===value,'PUB_REVISION_CURRENT_SOURCE_MAP_CONFLICT');source[name]=value;}
 assert.deepEqual(policy.sourceManifest,source,'PUB_REVISION_CURRENT_EXACT_SOURCE610');assert.deepEqual(frame.primaryBinding.sourceManifest,source,'PUB_REVISION_CURRENT_EXACT_SOURCE610');assert.deepEqual(policy.core,replayed.activeCore,'PUB_REVISION_CURRENT_CORE');assert.equal(policy.implementationHash,replayed.activeImplementationHash,'PUB_REVISION_CURRENT_CORE');assert.equal(policy.methodAuthorityRef,replayed.state.informed_review_method?.authorityRef,'PUB_REVISION_CURRENT_METHOD');assert.equal(s.definition_hash,c.currentNativeAuthority.definitionHash,'PUB_REVISION_CURRENT_DEFINITION');
 const user=publisherRevisionApproval(frame);assert.ok(user&&frame.resultEvents.T02_APPROVAL,'PUB_REVISION_CURRENT_FRESH_T02_USER');validateCheckpointTechnicalApproval({user,technicalState:s,contract:c,replayed,beforeSeq:frame.resultEvents.T02_APPROVAL.seq});
 assert.ok(frame.patchIntent&&frame.patchApplied&&frame.t03ResultEvent&&frame.bindEvent,'PUB_REVISION_CURRENT_ONE_ACTUAL_PATCH');
 const changed=validateCheckpointPublisherPatch(replayed.get(s.plan.proposal.patch_hash),c.technicalBeforeFiles,publisherFiles);
 const t={state:nativeJSONClone(s),publisherSHA,producerRunID,producerAttempt,patchIntentCount:1,patchAppliedCount:1,patchChangedPaths:changed,approval:user,approvalSeq:frame.resultEvents.T02_APPROVAL.seq};
 if(frame.resultEvents.T04_VERIFY)t.t04Seq=frame.resultEvents.T04_VERIFY.seq;
 if(frame.resultEvents.L01_LEARNING)t.learningSeq=frame.resultEvents.L01_LEARNING.seq;
 if(frame.resultEvents.Z01_CLOSE)t.closeSeq=frame.resultEvents.Z01_CLOSE.seq;
 return t;
}

export function validateCheckpointPinInputs({contract:c,authorityBlob,coreRoot,materialRoot=coreRoot,publisherBeforeRoot}){
 cpData(c);assert.notEqual(c.phase,'DRAFT_DESIGN_PREVIEW_ONLY');assert.equal(c.designPreviewOnly??false,false);validateCheckpointBinding(c);
 assert.ok(Buffer.isBuffer(authorityBlob),'CHECKPOINT_ACTUAL_AUTHORITY_BLOB_REQUIRED');
 const descriptor=c.checkpointAuthority.currentExport.descriptor;assert.deepEqual(descriptor,c.currentNativeAuthority.buildAuthority,'CHECKPOINT_ONE_ACTUAL_DESCRIPTOR');
 const input=unpackCheckpointInput(authorityBlob,descriptor),raw=c.currentNativeAuthority;
 const a=decodeAuthorityPayload({...raw,approvalCoverageMigration:normalizeRevision3ReferenceValue(raw.approvalCoverageMigration,'approvalCoverageMigration')},parseNativeJSON);
 const replayed=validateCheckpointMaterialState({input,authority:a,coreBinding:c.checkpointAuthority.core});
 assert.equal(nativeDigest(replayed.state),c.checkpointAuthority.currentExport.stateSHA256);assert.equal(nativeDigest(input.exportEnvelope.objects),c.checkpointAuthority.currentExport.objectsSHA256);assert.deepEqual(replayed.anchor,c.checkpointAuthority.currentExport.anchor);
 assert.deepEqual(a.candidateManifest,replayed.state.candidate_manifest);assert.equal(a.baseStateSHA256,nativeDigest(replayed.state));assert.equal(a.unchangedMaterialPlan.planSHA256,nativeDigest(replayed.state.plan));
 assert.deepEqual(a.nodes,replayed.authority.nodes);assert.deepEqual(a.feedbackCaptured,replayed.feedbackCaptured);assert.deepEqual(a.teamHistory,replayed.teamHistory);
 validatePublisherRevisionBuildCut(replayed,c);
 const ctx={...a,checkpointVariant:CHECKPOINT_VARIANT,feedbackCaptured:replayed.feedbackCaptured,teamHistory:replayed.teamHistory,checkpointEvents:replayed.events,originState:input.originSeed.baseState,currentCore:replayed.activeCore};
 assertBuildBeforeCurrentR07({state:replayed.state,authority:ctx,inputHash:nativeInputHash,digest:nativeDigest});
 const vectors=JSON.parse(a.inputHashVectorsCanonicalJSON);assert.equal(canonical(vectors),a.inputHashVectorsCanonicalJSON);assert.equal(sha(a.inputHashVectorsCanonicalJSON),a.inputHashVectorsSHA256);assert.deepEqual(Object.keys(vectors).sort(),Object.keys(a.nodes).sort(),'CHECKPOINT_CURRENT_VECTOR_COVERAGE');
 for(const[id,node]of Object.entries(a.nodes))assert.equal(vectors[id],nativeInputHash(replayed.state,node,ctx),'CHECKPOINT_CURRENT_VECTOR '+id);
 const observed=collectCheckpointCoreBindingUnpinned({coreRoot,materialRoot,contract:c});const coreProof=validateCheckpointCoreObservation(observed,c.checkpointAuthority.core);
 assert.deepEqual(a.nodes,checkpointDerivationActualNodes(coreRoot,replayed.state.plan),'CHECKPOINT_REAL_CURRENT_CORE_NODE_GRAPH');
 assert.ok(publisherBeforeRoot,'CHECKPOINT_ACTUAL_P12_CHECKOUT_REQUIRED');assert.equal(c.publisherBaseSHA,c.producerBaseSHA);assert.equal(coreGit(publisherBeforeRoot,'rev-parse','HEAD'),c.producerBaseSHA,'CHECKPOINT_ACTUAL_P12_HEAD');
 const remote=coreGit(publisherBeforeRoot,'remote','get-url','origin');assert.ok(['https://github.com/rrikunagasige-dot/kyotsu-step-web','https://github.com/rrikunagasige-dot/kyotsu-step-web.git','git@github.com:rrikunagasige-dot/kyotsu-step-web.git'].includes(remote),'CHECKPOINT_PUBLISHER_REPOSITORY');
 assert.deepEqual(c.technicalBeforeFiles,c.publisherBeforeFiles);assert.deepEqual(Object.keys(c.technicalBeforeFiles).sort(),CP_TECHNICAL_PATHS);
 for(const p of CP_TECHNICAL_PATHS){assert.equal(coreSHA(coreGitBytes(publisherBeforeRoot,c.producerBaseSHA,p)),c.technicalBeforeFiles[p]);assert.equal(coreSHA(coreFile(publisherBeforeRoot,p)),c.technicalBeforeFiles[p]);}
 const r06=replayed.state.results['R06_PATCH@'+CURRENT_BLOCK],result=replayed.get(r06.artifact);
 return {schemaVersion:'qf01-checkpoint-pin-derivation-validation/1',sourceSHA:c.sourceSHA,anchor:replayed.anchor,actualR06ResultRef:r06.artifact,actualR06ProofRef:result.checkpoint_candidate_proof_ref,compiledPresentationHash:a.compiledPresentationHash,descriptor:nativeJSONClone(descriptor),coreProof,publisherBaseSHA:c.producerBaseSHA,publisherBeforeFilesSHA256:nativeDigest(c.publisherBeforeFiles),publicationAuthorized:false,newGateOrQualityAcceptance:false};
}
export function deriveCheckpointPins(options){
 validateCheckpointPinInputs(options);
 const c=options.contract;return {schemaVersion:'qf01-checkpoint-publisher-pins/1',contractSHA256:nativeDigest(c),checkpointAuthoritySHA256:nativeDigest(c.checkpointAuthority),currentAuthoritySHA256:nativeDigest(c.currentNativeAuthority)};
}

export const CHECKPOINT_PINS=Object.freeze({"schemaVersion":"qf01-checkpoint-publisher-pins/1","contractSHA256":"0c7fbc63a1fbc2ee222f7a20b914cf2096672bdcd34f663498d8f84c5803b30d","checkpointAuthoritySHA256":"dde46ad5c08e82d6a697d5159a9396d90951b62a0a622f25de948689051f8ede","currentAuthoritySHA256":"88ad0628b0438b1d0b6cfa80a1d762ef8af71e678ae5dbd61d23fbd3c5a80938"});
export const CHECKPOINT_VARIANT='qf01-checkpoint-recovery/1';
export const CHECKPOINT_SOURCE='abe5ff1385cb141bb2d01e34f6512eb50e9ca9da';
// A is immutable bootstrap history. Current B is supplied only by frozen actual pins.
export const INFORMED_REVIEW_PROPOSAL_SHA256='706ac7b5231831cfee8d67fe2a6080a05e2bb7c9770c3d246ec5a8ca8bcb5c60';
export const INFORMED_REVIEWERS=Object.freeze(['/root/authority_review','/root/axis_review']);
export const INFORMED_REVIEW_NODES=Object.freeze(['R04_PROPOSAL@qf01-full-lesson','R07_SEMANTIC@qf01-full-lesson','G2_AUDIT@qf01-p035']);
export const INFORMED_FIRST_PASS_REFS=Object.freeze(['47f83f587abc5c97f4bc3b35cd7cc742a1aaf8b1390f5960d04daa32b1d6f660','edf10aa967a23b94e68e96f7975a322e31886f16fc8ebcf3144d32043e72fff3']);
export const CHECKPOINT_RECOVERY_WORK='W-TECH-QF01-CHECKPOINT-RECOVERY-20261122';
export const CHECKPOINT_PUBLISHER_WORK='W-TECH-QF01-CHECKPOINT-PUBLISHER-20261122';
export const CHECKPOINT_ADOPTION_SHA256='1d167fe02fa7e6fa8480f45e5c0bb02d5d401f869e82952940311103284ee86b';
export const CHECKPOINT_ORIGIN_CONTRACT_SHA256='b5f49f53b3895a8169f817a91efd376b4e73b17526d5b08bcb77e2b7fa4aee30';
export const CHECKPOINT_ORIGIN_ANCHOR=Object.freeze({events:13742,head:'586be1a3dfeb92e9699cc82ef330131d10b22a78353c165d5610f181d6201106'});
const checkpointRequested=c=>Boolean(c&&typeof c==='object'&&(Object.hasOwn(c,'authorityVariant')||Object.hasOwn(c,'checkpointAuthority')));
// M replaces this null with deriveRevision3Pins() output only after actual R06,
// current native export and complete runtime snapshot verification. Null fails closed.
export const REVISION3_PINS=Object.freeze({"schemaVersion":"qf01-r3-publisher-pins/1","diagnosticDerivationOnly":true,"publicationOrUserAcceptance":false,"contractSHA256":"3511bd09b727602f755348ad2abc0f0c26ccb4b8b85849120a7c9373069922ee","materialSourceSHA":"325b70035cafa70a8078944ccf903c53ce763545","coreSourceSHA":"f2b3bf5bbb14e64f1269eefc4e9e5853055035bb","runtimeSnapshotSHA":"9ee19f65d39b3e639857c809ada50a01c8a7c322","currentAuthoritySHA256":"cca9a39dd18e789931a1e3ece20606b927860dd480f28e920b6657ea68e4648b","coreReferenceSHA256":"c7da062f7c9ad8ed0ebc45b97a95ee7f6321134a896b1ca4b8e56b125afea824","coreFullSpecSHA256":"2481d543e7021581ef19f61615d34ac58cd3def0970c30a42b2695553eb87e8d","implementationHashAfterApp":"6dc42c919343d279af411be3cfbe4aa9665fff5ed2086ac4f1852fb0d69e8c1d","materialPlanSHA256":"2766347faad23825bd2ea75af142159c3c14e1d4484e88c1dac8f8d09c0bd954","buildAuthorityExpandedSHA256":"6ef587967d4761c27741c540d3320200dd64adb1c2ed3479bd1e2a9092aaad1e","r3AssertionBodySHA256":"fde4ad1eedd60e4a0df4b57c44af5b79a3db71bb13ead157e9078b22173d91bf","publisherBeforeFilesSHA256":"fec205ad92acfbf659797a80e2c6c43c6098cb699fdb878f37ffd1074fcca9dc","authorizationSHA256":"6a878677337fd2c474b9120f96e51f99d8d916e17900395a5d1c2f898b276c31","nativeAnchor":{"events":13742,"head":"586be1a3dfeb92e9699cc82ef330131d10b22a78353c165d5610f181d6201106"}});
export const R3_MATERIAL_SOURCE='325b70035cafa70a8078944ccf903c53ce763545';
export const R3_CORE_SOURCE='f2b3bf5bbb14e64f1269eefc4e9e5853055035bb';
export const R3_RUNTIME_SNAPSHOT='9ee19f65d39b3e639857c809ada50a01c8a7c322';
export const R3_COMPILED_IR='37a6c3af4e2bd4f9dec007efb927542e8a0b7e1577414e022a12b14db9e6583d';
export const R3_COMPILED_PRESENTATION='c3c68b548f29467483ac1f5645bce4063fa9412d099d2e7f96391f5d4714daf0';
export const R3_NORMAL_QA_PHASE='R3_NORMAL_PRODUCTION_QA';
export const R3_PUBLISHER_WORK='W-TECH-QF01-PUBLISHER-P046-R3-20261116';
export function currentMergeOperations(external,anchor){
 assert.ok(Number.isSafeInteger(anchor?.events)&&anchor.events>=0,'CURRENT_MERGE_ANCHOR_REQUIRED');
 return Object.values(external).filter(x=>x.operation==='MERGE'&&Number.isSafeInteger(x.intentSeq)&&x.intentSeq>anchor.events);
}
export const REVISION3_PIN_GENERATION_STEPS=Object.freeze(['After actual R06, export the current original Runtime baseState, every referenced object, nodes, feedback and team history; retain exact ledger anchor.','Construct currentNativeAuthority from that actual export, preserving original source1f, baseline9e, after325b and the original user plus actual approval_coverage_migrated event.','Reconstruct runtime snapshot9ee1 (parent coref2b plus exact approved material30) and full service/app maps from actual Git blobs; use the actual after-app implementationHash.','Build the R3 contract with the new assertion-body pin, actual seven before hashes, originalR3 authorization event and exact current/core references. Never use a provisional source/service hash.','Call deriveRevision3Pins({contract,seed}); independently review the actual-export evidence and replace REVISION3_PINS=null with its literal output in this existing checker.','Re-run current gate/hash/core/build/QA negative guards. Null or mismatched pins must continue to reject all production modes.']);
const r3=c=>{if(checkpointRequested(c))assertCheckpointContract(c);return c?.qf01?.revision===3;};
const sourceFor=c=>checkpointRequested(c)?(assertCheckpointContract(c),c.checkpointAuthority.core.sourceSHA):r3(c)?R3_MATERIAL_SOURCE:SOURCE;
const technicalWorkFor=c=>checkpointRequested(c)?(assertCheckpointContract(c),CHECKPOINT_PUBLISHER_WORK):r3(c)?R3_PUBLISHER_WORK:TECHNICAL_WORK;
// Wire-only reference metadata; decoded values retain the original semantic pins.
// Pure normalization is explicit at readers; r3() remains a side-effect-free predicate.
export const REVISION3_REFERENCE_METADATA=Object.freeze(Object.fromEntries(Object.entries({"approvalCoverageMigration":{"schemaVersion":"qf01-r3-approval-coverage-reference/1","canonicalSHA256":"bc95bfb4d5acfdab4285ad770049e87f15dad14f398f8fb3c14c6f07763ff554"},"sourceFirstVisibleReviewBatches":{"schemaVersion":"qf01-r3-source-first-batches-reference/1","canonicalSHA256":"bdd2dbcc0941c9f8b8a79b9adcf6e99f947e0eaa2492389fa5e4e24ead699ffb"},"originalR3UserEvent":{"schemaVersion":"qf01-r3-original-user-event-reference/1","canonicalSHA256":"ecbcb13c792fc518408f58905839397c6ccc0cc0500700fbe00913e75a1083e7"}}).map(([key,value])=>[key,Object.freeze(value)])));
export function decodeRevision3ReferenceMetadata(metadata,kind){
 assert.ok(Object.hasOwn(REVISION3_REFERENCE_METADATA,kind),'R3_REFERENCE_KIND');const spec=REVISION3_REFERENCE_METADATA[kind];
 assert.ok(metadata!==null&&typeof metadata==='object'&&!Array.isArray(metadata)&&Object.getPrototypeOf(metadata)===Object.prototype,'R3_REFERENCE_OBJECT');
 assert.deepEqual(Object.keys(metadata).sort(),['canonicalJSON','canonicalSHA256','referenceMetadataEncoding','schemaVersion'],'R3_REFERENCE_EXACT_KEYS');
 for(const key of Object.keys(metadata))assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(metadata,key),'value'),'R3_REFERENCE_DATA_ONLY');
 assert.equal(metadata.schemaVersion,spec.schemaVersion,'R3_REFERENCE_SCHEMA');assert.equal(metadata.referenceMetadataEncoding,'canonical-json-text/1','R3_REFERENCE_ENCODING');
 const text=metadata.canonicalJSON;assert.equal(typeof text,'string','R3_REFERENCE_TEXT');assert.ok(Buffer.byteLength(text)>0&&Buffer.byteLength(text)<=1024*1024,'R3_REFERENCE_TEXT_LIMIT');
 assert.equal(metadata.canonicalSHA256,spec.canonicalSHA256,'R3_REFERENCE_FIXED_DIGEST');assert.equal(sha(text),metadata.canonicalSHA256,'R3_REFERENCE_RAW_DIGEST');
 const value=JSON.parse(text);assert.equal(canonical(value),text,'R3_REFERENCE_CANONICAL_TEXT');assert.equal(nativeDigest(value),spec.canonicalSHA256,'R3_REFERENCE_SEMANTIC_DIGEST');
 assert.ok(kind==='sourceFirstVisibleReviewBatches'?Array.isArray(value):value!==null&&typeof value==='object'&&!Array.isArray(value),'R3_REFERENCE_VALUE_TYPE');return value;
}
function normalizeRevision3ReferenceValue(value,kind){
 const spec=REVISION3_REFERENCE_METADATA[kind];
 if(value&&typeof value==='object'&&!Array.isArray(value)&&(value.schemaVersion===spec.schemaVersion||['referenceMetadataEncoding','canonicalJSON','canonicalSHA256'].some(key=>Object.hasOwn(value,key))))return decodeRevision3ReferenceMetadata(value,kind);
 return value;
}
export function normalizeRevision3AuthorityReference(authority){
 if(!authority||authority.sourceSHA!==R3_MATERIAL_SOURCE)return authority;
 const bridge=normalizeRevision3ReferenceValue(authority.approvalCoverageMigration,'approvalCoverageMigration'),binding=authority.sourceFirstVisibleReview;
 const batches=normalizeRevision3ReferenceValue(binding?.batches,'sourceFirstVisibleReviewBatches');
 if(bridge===authority.approvalCoverageMigration&&batches===binding?.batches)return authority;
 return {...authority,approvalCoverageMigration:bridge,...(binding?{sourceFirstVisibleReview:{...binding,batches}}:{})};
}
export function normalizeRevision3Contract(contract){
 if(checkpointRequested(contract))return contract;
 if(!r3(contract))return contract;
 const authority=normalizeRevision3AuthorityReference(contract.currentNativeAuthority),authorization=contract.r3Authorization;
 const event=normalizeRevision3ReferenceValue(authorization?.originalR3UserEvent,'originalR3UserEvent');
 if(authority===contract.currentNativeAuthority&&event===authorization?.originalR3UserEvent)return contract;
 return {...contract,currentNativeAuthority:authority,...(authorization?{r3Authorization:{...authorization,originalR3UserEvent:event}}:{})};
}
function r3Pins(){assert.ok(REVISION3_PINS&&REVISION3_PINS.schemaVersion==='qf01-r3-publisher-pins/1','R3_ACTUAL_R06_PINS_NOT_FROZEN');return REVISION3_PINS;}
function pinHash(value,expected,label){assert.match(expected??'',/^[a-f0-9]{64}$/);assert.equal(nativeDigest(value),expected,label);}
function r3ApprovalMigration(a,s){
 a=normalizeRevision3AuthorityReference(a);
 const bridge=a.approvalCoverageMigration;assert.equal(bridge.schemaVersion,'qf01-r3-existing-approval-coverage/1');
 const original=bridge.originalUserEvent,migration=bridge.migrationEvent;
 for(const event of [original,migration]){assert.equal(event.work,CURRENT_WORK);const body=nativeJSONClone(event);delete body.hash;assert.equal(nativeDigest(body),event.hash);assert.ok(event.seq<=a.anchor.events);}
 assert.equal(original.kind,'user');assert.equal(migration.kind,'approval_coverage_migrated');assert.ok(migration.seq>original.seq);const user=original.payload;
 assert.equal(user.intent,'approve_proposal');assert.equal(user.candidate_sha,SOURCE);assert.equal(migration.payload.user_event,user.id);assert.equal(migration.payload.version_transition_proof,nativeDigest(s.version_transition));
 assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level));assert.ok(user.quote?.trim()&&user.source_ref?.trim());
 const current=s.users[user.id];assert.ok(current);const{approved_bundles:oldBundles,...oldBody}=user,{approved_bundles:newBundles,...currentBody}=current;assert.deepEqual(currentBody,oldBody,'R3_ORIGINAL_USER_RECORD_PRESERVED');assert.deepEqual(newBundles,migration.payload.approved_bundles);
 for(const bundle of s.plan.approval_bundles)assert.equal(newBundles[bundle.id],nativeBundleFingerprint(s,bundle));return current;
}
export function validateRevision3ApprovalCoverage({authority,state}){assert.equal(authority.sourceSHA,R3_MATERIAL_SOURCE);return r3ApprovalMigration(authority,state);}
function decodeAuthorityPayload(a,parse=JSON.parse){
 a=normalizeRevision3AuthorityReference(a);
 const compressed=Buffer.from(a.nodesGzipBase64,'base64');assert.equal(compressed.toString('base64'),a.nodesGzipBase64);const raw=gunzipSync(compressed,{maxOutputLength:1024*1024}).toString('utf8');assert.equal(sha(raw),a.nodesSHA256);const nodes=parse(raw);assert.equal(canonical(nodes),raw);
 const feedback=parse(a.feedbackCapturedCanonicalJSON);assert.equal(canonical(feedback),a.feedbackCapturedCanonicalJSON);assert.equal(nativeDigest(feedback),a.feedbackCapturedSHA256);
 const teamRaw=gunzipSync(Buffer.from(a.teamHistory.gzipBase64,'base64'),{maxOutputLength:5*1024*1024}).toString();assert.equal(sha(teamRaw),a.teamHistory.sha256);const team=parse(teamRaw);assert.equal(canonical(team),teamRaw);assert.equal(team.length,a.teamHistory.events);assert.ok(team.every(e=>e.work===CURRENT_WORK&&e.seq<=a.anchor.events));return{...a,nodes,releaseNodes:nodes,feedbackCaptured:feedback,teamHistory:team};
}
function assertRevision3Contract(c){
 c=normalizeRevision3Contract(c);
 const p=r3Pins();assert.notEqual(c.phase,'DRAFT_DESIGN_PREVIEW_ONLY');assert.equal(c.designPreviewOnly??false,false);pinHash(c,p.contractSHA256,'R3_FIXED_ENTIRE_CONTRACT');assert.equal(c.schemaVersion,'qf01-publisher/1');assert.equal(c.qf01.revision,3);assert.equal(c.sourceSHA,R3_MATERIAL_SOURCE);assert.equal(c.qf01.unitId,'math-quadratic-qf01');assert.equal(c.qf01.releaseUnit,CURRENT_UNIT);assert.equal(c.qf01.decisions,35);assert.equal(c.qf01.statesPerWidth,179);assert.equal(c.qf01.stages,9);
 assert.equal(c.technicalWork,R3_PUBLISHER_WORK);assert.equal(c.mainExpectedSHA,'494b6b0322f68a2447feb14a1d3acf550793f296');assert.equal(c.publisherBaseSHA,c.mainExpectedSHA);assert.equal(c.producerBaseSHA,c.mainExpectedSHA);assert.equal(c.producerBranch,'work/qf01-p046-r3-publisher-20261116');
 assert.equal(c.publicBase,'https://rrikunagasige-dot.github.io/kyotsu-step-web/');assert.equal(c.basePath,'/kyotsu-step-web/');assert.equal(c.storageKey,'kyotsu-step-gate3-math-20261023');assert.deepEqual(c.expectedWidths,[320,390,430,1440]);
 const paths=['.github/workflows/qf01-publisher-g3.yml','tools/release/qf01-publish-contract.json','tools/release/qf01-publish-check.mjs','tools/release/qf01-publish-check.test.mjs','tools/release/qf01-retained-adapters.mjs','tools/release/qf01-retained-adapters.test.mjs','tools/release/qf01-browser.mjs'];assert.deepEqual([...c.newPublisherPaths].sort(),paths.sort());assert.deepEqual([...c.technicalPaths].sort(),paths);assert.equal(c.newPublisherPaths.length,7);c.newPublisherPaths.forEach(relative);assert.deepEqual(c.technicalBeforeFiles,c.publisherBeforeFiles);pinHash(c.publisherBeforeFiles,p.publisherBeforeFilesSHA256,'R3_FIXED_SEVEN_BEFORE');
 pinHash(c.currentNativeAuthority,p.currentAuthoritySHA256,'R3_FIXED_ACTUAL_NATIVE_AUTHORITY');pinHash(c.coreExecutionBinding,p.coreReferenceSHA256,'R3_FIXED_COMPLETE_RUNTIME_REFERENCE');pinHash(c.r3Authorization,p.authorizationSHA256,'R3_ACTUAL_AUTHORIZATION_ORIGIN');assert.equal(c.r3AssertionBodySHA256,p.r3AssertionBodySHA256);verifyR3ContractAssertionBody(c.r3AssertionBodySHA256);
 assert.equal(c.r3Authorization.originalR3UserEvent.kind,'user');assert.equal(c.r3Authorization.originalR3UserEvent.work,CURRENT_WORK);assert.equal(c.r3Authorization.originalR3UserEvent.payload.id,'P046-R3-ACTUAL-USER-APPROVAL-20261116');assert.equal(c.r3Authorization.originalR3UserEvent.payload.quote,'承認');assert.equal(c.r3Authorization.originalR3UserEvent.payload.intent,'approve_proposal');assert.equal(c.r3Authorization.originalR3UserEvent.payload.candidate_sha,SOURCE);assert.ok(['conversation_transcribed','authenticated_connector'].includes(c.r3Authorization.originalR3UserEvent.payload.verification_level));const originalBody=nativeJSONClone(c.r3Authorization.originalR3UserEvent);delete originalBody.hash;assert.equal(nativeDigest(originalBody),c.r3Authorization.originalR3UserEvent.hash);
 assert.equal(c.currentNativeAuthority.sourceSHA,R3_MATERIAL_SOURCE);assert.equal(c.currentNativeAuthority.definitionHash,'85589dd71f2e3a9b50f409eccefa8c9bd34f01a13d5a5bd2c995431a86dfa9c3');assert.equal(c.currentNativeAuthority.compiledIRHash,R3_COMPILED_IR);assert.equal(c.currentNativeAuthority.compiledPresentationHash,R3_COMPILED_PRESENTATION);assert.equal(c.currentNativeAuthority.implementationHash,p.implementationHashAfterApp);assert.deepEqual(c.currentNativeAuthority.anchor,p.nativeAnchor);assert.equal(c.currentNativeAuthority.unchangedMaterialPlan.planSHA256,p.materialPlanSHA256);assert.equal(c.currentNativeAuthority.buildAuthority.expandedSHA256,p.buildAuthorityExpandedSHA256);return c;
}
// Pure diagnostic generator: no writes, no approval, no publication result. The
// caller supplies the actual R06 export plus independently reconstructed core ref.
export function deriveRevision3Pins({contract:c,seed}){
 c=normalizeRevision3Contract(c);
 assert.notEqual(c.phase,'DRAFT_DESIGN_PREVIEW_ONLY','DRAFT_PREVIEW_CANNOT_FREEZE_PRODUCTION_PINS');assert.equal(c.designPreviewOnly??false,false);assert.equal(c.qf01.revision,3);assert.equal(seed.schemaVersion,'qf01-approved-material-seed/1');const s=seed.baseState,a=decodeAuthorityPayload(c.currentNativeAuthority);currentObjects(seed.objects);assert.equal(s.plan.work_id,CURRENT_WORK);assert.equal(s.plan.source_sha,'1f10ecbcd088ca8636932c8df4c7b85293777efc');assert.equal(s.candidate_sha,R3_MATERIAL_SOURCE);assert.equal(s.release_versions[CURRENT_UNIT],R3_MATERIAL_SOURCE);assert.equal(s.definition_hash,'85589dd71f2e3a9b50f409eccefa8c9bd34f01a13d5a5bd2c995431a86dfa9c3');assert.equal(a.definitionHash,s.definition_hash);assert.equal(a.compiledIRHash,R3_COMPILED_IR);assert.equal(a.compiledPresentationHash,R3_COMPILED_PRESENTATION);assert.match(a.implementationHash,/^[a-f0-9]{64}$/);assert.equal(Object.keys(s.claims).length,0);assert.equal(s.paused,false);assert.equal(nativeDigest(s),a.baseStateSHA256);assert.deepEqual(s.candidate_manifest,a.candidateManifest);assert.equal(nativeDigest(s.plan),a.unchangedMaterialPlan.planSHA256);assert.equal(a.anchor.head.length,64);assert.ok(Number.isSafeInteger(a.anchor.events)&&a.anchor.events>13004);r3ApprovalMigration(a,s);
 const get=currentObjects(seed.objects);for(const prefix of ['R01_CAPTURE','R02_CAUSE','R03_IMPACT','R04_PROPOSAL','R05_APPROVAL','R06_PATCH'])currentGate(s,prefix+'@'+CURRENT_BLOCK,a,get,{seedMode:true});assertBuildBeforeCurrentR07({state:s,authority:a,inputHash:nativeInputHash,digest:nativeDigest});
 const ref=c.coreExecutionBinding;assert.equal(ref.fixed.coreCandidateSHA,R3_CORE_SOURCE);assert.equal(ref.fixed.runtimeAuthoritySnapshotSHA,R3_RUNTIME_SNAPSHOT);assert.equal(ref.fixed.materialSourceSHA,R3_MATERIAL_SOURCE);assert.equal(ref.fixed.definitionHash,a.definitionHash);assert.equal(ref.fixed.implementationHash,a.implementationHash);assert.match(ref.fullSpecSHA256,/^[a-f0-9]{64}$/);assert.equal(c.technicalWork,R3_PUBLISHER_WORK);assert.equal(c.r3Authorization.originalR3UserEvent.payload.id,'P046-R3-ACTUAL-USER-APPROVAL-20261116');verifyR3ContractAssertionBody(c.r3AssertionBodySHA256);
 return{schemaVersion:'qf01-r3-publisher-pins/1',diagnosticDerivationOnly:true,publicationOrUserAcceptance:false,contractSHA256:nativeDigest(c),materialSourceSHA:R3_MATERIAL_SOURCE,coreSourceSHA:R3_CORE_SOURCE,runtimeSnapshotSHA:R3_RUNTIME_SNAPSHOT,currentAuthoritySHA256:nativeDigest(c.currentNativeAuthority),coreReferenceSHA256:nativeDigest(ref),coreFullSpecSHA256:ref.fullSpecSHA256,implementationHashAfterApp:a.implementationHash,materialPlanSHA256:nativeDigest(s.plan),buildAuthorityExpandedSHA256:sha(canonical(seed)),r3AssertionBodySHA256:c.r3AssertionBodySHA256,publisherBeforeFilesSHA256:nativeDigest(c.publisherBeforeFiles),authorizationSHA256:nativeDigest(c.r3Authorization),nativeAnchor:a.anchor};
}

export const sha=b=>createHash('sha256').update(b).digest('hex');
const read=p=>JSON.parse(fs.readFileSync(p));
const write=(p,v)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
export function relative(p){assert.ok(typeof p==='string'&&p&&!p.includes('\\')&&!path.posix.isAbsolute(p)&&path.posix.normalize(p)===p&&!p.split('/').some(x=>['..','.git'].includes(x)),'SAFE_RELATIVE_PATH');return p;}
export function allFiles(root){const result=Object.create(null);function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){assert.ok(!e.isSymbolicLink(),'NO_ARTIFACT_SYMLINKS');const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else{assert.ok(e.isFile());result[relative(path.relative(root,p).split(path.sep).join('/'))]=sha(fs.readFileSync(p));}}}walk(root);return Object.fromEntries(Object.entries(result).sort(([a],[b])=>a.localeCompare(b,'en')));}
export function assertContract(c){if(checkpointRequested(c))return assertCheckpointContract(c);c=normalizeRevision3Contract(c);if(r3(c))return assertRevision3Contract(c);assert.equal(c.schemaVersion,'qf01-publisher/1');assert.equal(c.currentAssertionBodySHA256,CURRENT_ASSERTION_BODY_SHA256);assert.deepEqual(c.boundedAuditModuleHashes,BOUNDED_AUDIT_MODULE_HASHES);assert.equal(c.sourceSHA,SOURCE);assert.equal(c.publisherBaseSHA,'3655cde7624faa495db6df11db2ff814c6637f3c');assert.equal(c.producerBaseSHA,c.publisherBaseSHA);assert.equal(c.mainExpectedSHA,'b2ad6121194707f033068287437aece2a90763f9');assert.equal(c.producerBranch,'work/qf01-p045-full-publisher-20261116');assert.equal(c.technicalWork,'W-TECH-QF01-PUBLISHER-P045-20261116');assert.equal(c.qf01.releaseUnit,'qf01-p035');assert.equal(c.qf01.releaseUnit,c.currentNativeAuthority.releaseUnit);assert.equal(c.nativeAuthority.baseStateSHA256,'0aded7eebaa07ce73050ad36c0fe324d3c86e9d040406cf6bf0623ebf540e7fb');assert.deepEqual(c.nativeAuthority.anchor,{events:10391,head:'d7ad69f3558b0ac570dd8f9c8135f52d2a600e82dda93d49392b29f6e225d90e'});assert.equal(c.publicBase,'https://rrikunagasige-dot.github.io/kyotsu-step-web/');assert.equal(c.basePath,'/kyotsu-step-web/');assert.equal(c.storageKey,'kyotsu-step-gate3-math-20261023');assert.deepEqual(c.expectedWidths,[320,390,430,1440]);assert.deepEqual([...c.newPublisherPaths].sort(),['.github/workflows/qf01-publisher-g3.yml','tools/release/qf01-browser.mjs','tools/release/qf01-publish-check.mjs','tools/release/qf01-publish-check.test.mjs','tools/release/qf01-publish-contract.json','tools/release/qf01-retained-adapters.mjs','tools/release/qf01-retained-adapters.test.mjs'].sort(),'EXACT_PUBLISHER_PATH_ALLOWLIST');assert.equal(c.newPublisherPaths.length,7);assert.equal(new Set(c.newPublisherPaths).size,7);c.newPublisherPaths.forEach(relative);assert.deepEqual([...c.technicalPaths].sort(),[...c.newPublisherPaths].sort(),'EXACT_SEVEN_TECHNICAL_PATHS');assert.deepEqual(c.publisherBeforeFiles,{".github/workflows/qf01-publisher-g3.yml":"a44ca77c2fd683169a34aae21aec1682b127910b497daff7285b1f1d3aec9a4b","tools/release/qf01-publish-contract.json":"1dfa74db6155c333e19ae79991ed8bcc3821b8c82569976b16d09b0d8eeeacd5","tools/release/qf01-publish-check.mjs":"867b9fef7ab23e1c62c4eafee4f45eb264109f9cf844ee9e8db09ce51e5e0f91","tools/release/qf01-retained-adapters.mjs":"f8c3de07d2b1062fa5d0444250e670388e3daa558b141914253a1543efad9e70","tools/release/qf01-browser.mjs":"09a3b9397fa43c5d2552d3e044e6bba647ef9625c794b2465ff828876bf3be29","tools/release/qf01-publish-check.test.mjs":"71e9399e1e3a65bcba70bb58f9ede9a60007fe8967de8741055a2d5a6232bfb6","tools/release/qf01-retained-adapters.test.mjs":"2843d7bf688d48fa7e5dcbbf5e4fa75ff151d7e7423f5582710d4febe6a7fa9b"},'EXACT_7F3_SEVEN_BEFORE');assert.deepEqual(c.technicalBeforeFiles,Object.fromEntries(c.technicalPaths.map(p=>[p,c.publisherBeforeFiles[p]])),'EXACT_SEVEN_TECHNICAL_BEFORE');assert.equal(Object.keys(c.currentSourceFiles).length,332);assert.deepEqual(c.nativeLineageAnchor.currentMaterialSeed,{work:c.currentNativeAuthority.work,baseStateSHA256:c.currentNativeAuthority.baseStateSHA256,...c.currentNativeAuthority.anchor},'CURRENT_LINEAGE_NOT_HISTORICAL_P018');return c;}
export function publisherFiles(root,c){for(const[p,h]of Object.entries(c.preservedPublisherFiles))assert.equal(sha(fs.readFileSync(path.join(root,relative(p)))),h,'ORIGINAL_PUBLISHER_PRESERVED '+p);return Object.fromEntries(c.newPublisherPaths.map(p=>[p,sha(fs.readFileSync(path.join(root,p)))]));}
export function validatePublisherTreeFacts(f,c){
 if(c?.authorityVariant===CHECKPOINT_VARIANT)return validateCheckpointPublisherTreeFacts(f,c);
 assert.match(f.head,/^[0-9a-f]{40}$/);assert.deepEqual(f.parents,[c.producerBaseSHA],'EXACT_SOLE_PRODUCER_PARENT');assert.equal(f.mainAncestor,true,'MAIN_ANCESTOR_REQUIRED');assert.deepEqual([...f.changed].sort(),[...c.technicalPaths].sort(),'EXACT_SEVEN_TECHNICAL_TREE');assert.deepEqual([...f.cumulative].sort(),[...c.newPublisherPaths].sort(),'EXACT_CUMULATIVE_SEVEN_PATH_TREE');assert.deepEqual(f.dirty,[],'CLEAN_PUBLISHER');assert.deepEqual(f.untracked,[],'NO_UNTRACKED_PUBLISHER_PATHS');assert.deepEqual(f.beforeFiles,c.publisherBeforeFiles,'COMMITTED_7F3_BEFORE');assert.deepEqual(f.committedFiles,f.workingFiles,'COMMITTED_PUBLISHER_FILES');assert.deepEqual(Object.keys(f.workingFiles).sort(),[...c.newPublisherPaths].sort());for(const p of c.technicalPaths)assert.notEqual(f.workingFiles[p],c.technicalBeforeFiles[p],'ACTUAL_CHANGED_SEVENTH_FILE '+p);return f.head;
}
export function verifyPublisherTree(root,c){
 const run=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim(),head=run('rev-parse','HEAD'),parents=run('rev-list','--parents','-n','1',head).split(' ').slice(1);run('merge-base','--is-ancestor',c.mainExpectedSHA,head);
 const facts={head,parents,mainAncestor:true,changed:run('diff','--name-only',c.producerBaseSHA,head).split('\n').filter(Boolean),cumulative:run('diff','--name-only',c.mainExpectedSHA,head).split('\n').filter(Boolean),dirty:run('diff','--name-only','HEAD').split('\n').filter(Boolean),untracked:run('ls-files','--others','--exclude-standard').split('\n').filter(Boolean),beforeFiles:Object.fromEntries(c.newPublisherPaths.map(p=>[p,sha(coreGitBytes(root,c.producerBaseSHA,p))])),committedFiles:Object.fromEntries(c.newPublisherPaths.map(p=>[p,sha(coreGitBytes(root,head,p))])),workingFiles:publisherFiles(root,c)};return validatePublisherTreeFacts(facts,c);
}

export function verifySource({sourceRoot,publisherRoot,baselineRoot,contract:c}){c=assertContract(c);if(checkpointRequested(c)){verifyPublisherTree(publisherRoot,c);assert.equal(coreGit(sourceRoot,'rev-parse','HEAD'),c.checkpointAuthority.core.sourceSHA);const b=c.checkpointAuthority.core;assert.deepEqual(coreDeclared(sourceRoot,b.appFiles),b.appFiles);assert.deepEqual(coreInventory(sourceRoot,'src'),Object.fromEntries(Object.entries(b.appFiles).filter(([p])=>p.startsWith('src/'))));assert.deepEqual(coreInventory(sourceRoot,'public'),Object.fromEntries(Object.entries(b.appFiles).filter(([p])=>p.startsWith('public/'))));for(const[p,h]of Object.entries(b.appFiles))assert.equal(coreSHA(coreGitBytes(sourceRoot,b.sourceSHA,p)),h);return publisherFiles(publisherRoot,c);}if(r3(c)){assertContract(c);verifyPublisherTree(publisherRoot,c);assert.equal(coreGit(sourceRoot,'rev-parse','HEAD'),R3_MATERIAL_SOURCE,'R3_ACTUAL_MATERIAL_GIT_HEAD');const maps={...c.currentSourceFiles,...c.currentPublicFiles,...c.buildConfigFiles};for(const[p,h]of Object.entries(c.currentNativeAuthority.candidateManifest)){if(Object.hasOwn(maps,p))assert.equal(maps[p],h,'R3_APP_CANDIDATE_CONFLICT');maps[p]=h;}for(const[p,h]of Object.entries(maps)){assert.equal(sha(coreFile(sourceRoot,p)),h,'R3_CURRENT_SOURCE_BYTES '+p);assert.equal(sha(coreGitBytes(sourceRoot,R3_MATERIAL_SOURCE,p)),h,'R3_ACTUAL_MATERIAL_GIT_BLOB '+p);}assert.deepEqual(allFiles(path.join(sourceRoot,'src')),Object.fromEntries(Object.entries(c.currentSourceFiles).map(([p,h])=>[p.slice(4),h])));assert.deepEqual(allFiles(path.join(sourceRoot,'public')),Object.fromEntries(Object.entries(c.currentPublicFiles).map(([p,h])=>[p.slice(7),h])));return publisherFiles(publisherRoot,c);}assertContract(c);verifyPublisherTree(publisherRoot,c);verifyProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract:c});assert.deepEqual(allFiles(path.join(sourceRoot,'src')),Object.fromEntries(Object.entries(c.currentSourceFiles).map(([p,h])=>[p.slice(4),h])),'ALL_CURRENT_SRC_BYTES');assert.deepEqual(allFiles(path.join(sourceRoot,'public')),Object.fromEntries(Object.entries(c.currentPublicFiles).map(([p,h])=>[p.slice(7),h])),'ALL_PUBLIC_BYTES');for(const[p,h]of Object.entries(c.buildConfigFiles))assert.equal(sha(fs.readFileSync(path.join(sourceRoot,p))),h,'BUILD_CONFIG '+p);return publisherFiles(publisherRoot,c);}
export function sealDist({distRoot,manifestPath,contractPath,publisherRoot,publisherSHA,buildRunID,attempt}){const c=assertContract(read(contractPath)),SOURCE=sourceFor(c);assert.ok(!path.resolve(manifestPath).startsWith(path.resolve(distRoot)+path.sep),'MANIFEST_OUTSIDE_DIST');assert.match(publisherSHA,/^[0-9a-f]{40}$/);assert.ok(!fs.existsSync(manifestPath),'FRESH_MANIFEST');const files=allFiles(distRoot);assert.ok(files['index.html']);assert.ok(!files['qf01-release.json'],'FRESH_QF_RELEASE');const release={schemaVersion:'qf01-release/1',sourceSHA:SOURCE,publisherSHA,contractSHA256:sha(fs.readFileSync(contractPath)),basePath:c.basePath,storageKey:c.storageKey,releaseUnit:c.qf01.releaseUnit,reviewRoute:c.qf01.route,buildRunID:String(buildRunID),attempt:Number(attempt),filesBeforeQFManifest:files,nativeLineageAnchor:c.nativeLineageAnchor,userAcceptance:false};write(path.join(distRoot,'qf01-release.json'),release);const m={schemaVersion:'qf01-dist/1',sourceSHA:SOURCE,publisherSHA,contractSHA256:release.contractSHA256,basePath:c.basePath,storageKey:c.storageKey,buildRunID:String(buildRunID),attempt:Number(attempt),publisherFiles:publisherFiles(publisherRoot,c),files:allFiles(distRoot)};assert.ok(!path.resolve(manifestPath).startsWith(path.resolve(distRoot)+path.sep),'MANIFEST_OUTSIDE_DIST');write(manifestPath,m);return m;}
export function verifyDist({distRoot,manifest,contract,contractRaw,publisherSHA,publisherRoot}){contract=assertContract(contract);const SOURCE=sourceFor(contract);assertContract(contract);assert.equal(manifest.schemaVersion,'qf01-dist/1');assert.equal(manifest.sourceSHA,SOURCE);assert.equal(manifest.publisherSHA,publisherSHA);assert.equal(manifest.contractSHA256,sha(contractRaw));assert.equal(manifest.storageKey,contract.storageKey);assert.equal(manifest.basePath,contract.basePath);assert.deepEqual(allFiles(distRoot),manifest.files,'EXACT_IMMUTABLE_DIST');if(publisherRoot)assert.deepEqual(publisherFiles(publisherRoot,contract),manifest.publisherFiles,'EXACT_SEVEN_PUBLISHER_BYTES');const release=read(path.join(distRoot,'qf01-release.json'));assert.equal(release.sourceSHA,SOURCE);assert.equal(release.publisherSHA,publisherSHA);assert.equal(release.contractSHA256,manifest.contractSHA256);assert.equal(release.releaseUnit,contract.qf01.releaseUnit);assert.equal(release.reviewRoute,contract.qf01.route);const before={...manifest.files};delete before['qf01-release.json'];assert.deepEqual(before,release.filesBeforeQFManifest);return manifest;}
export function verifyReportFiles(report,root){for(const list of [report.states,report.images])for(const e of list){assert.equal(sha(fs.readFileSync(path.join(root,relative(e.file)))),e.sha256,'REPORT_FILE '+e.file);if(e.fullPageImage)assert.equal(sha(fs.readFileSync(path.join(root,relative(e.fullPageImage.file)))),e.fullPageImage.sha256,'FULLPAGE_COMPANION_FILE');}if(report.unitId==='math-quadratic-qf01'&&report.revision===2)for(let i=0;i<report.states.length;i++){const state=read(path.join(root,relative(report.states[i].file)));assert.equal(state.sourceSHA,SOURCE);assert.equal(state.label,report.images[i].label);assert.equal(state.nodeId,report.images[i].nodeId);assert.deepEqual(state.image,report.images[i]);assert.equal(report.states[i].image,report.images[i].file);validateViewportEvidence(state.measurements,{requireTarget:true,expectedSourceNode:state.nodeId,requireHint:state.label.includes('-wrong-')||state.label.endsWith('-reload-wrong')});}}

// Exact 35-source order, fixture provenance and every saved transition. Not a browser outcome by itself.
export function validateRevision3BoundedSuccessorRecords({normal,full,state,row,source}){
 const ids=REVISION3_BOUNDED_REQUIRED_IDS,target='qf01-n21-answer',n22='qf01-n22-answer',inverse='qf01-r3-n22-inverse-answer',prior=ids.slice(0,32),fixture=normal.fixture;
 assert.deepEqual(full.answers.map(a=>a.id),ids,'R3_BOUNDED_EXACT_SOURCE_35_ORDER');assert.deepEqual(normal.actions.map(a=>a.name),REVISION3_BOUNDED_ACTIONS);
 assert.equal(fixture.kind,'CURRENT_R3_CAPTURED_N21_BEFORE_SUCCESSOR_V2');assert.equal(fixture.file,row.file);assert.equal(fixture.sha256,row.sha256);assert.equal(fixture.interactionId,target);assert.equal(fixture.unitRevision,3);assert.equal(fixture.priorCount,32);assert.equal(fixture.cursorKey,'math-textbook-compact-v1:math-quadratic-qf01:r3:scope:qf01-v3');assert.equal(fixture.cursorValue,8);
 assert.equal(state.id,target);assert.equal(state.sourceSHA,source);assert.equal(state.progress.unitRevision,3);assert.deepEqual(normal.initialProgress,state.progress);assert.deepEqual(normal.actions[0].progress,state.progress);assert.deepEqual(Object.keys(state.progress.answers).sort(),[...prior].sort());
 const correct=id=>full.answers.find(a=>a.id===id).record.value;
 for(const id of prior){assert.equal(state.progress.answers[id].resolved,true);assert.equal(state.progress.answers[id].value,correct(id));}
 for(const [i,action]of normal.actions.entries()){
  assert.equal(action.progress.unitRevision,3);assert.equal(action.cursor,'8');assert.equal(action.summaryVisible,i===12,'R3_SUMMARY_ONLY_AFTER_INVERSE');
  for(const id of prior)assert.deepEqual(action.progress.answers[id],state.progress.answers[id],'R3_PRESERVE_PRIOR_RECORDS');
  const expected=i===0?prior:i<=9?[...prior,target]:i<=11?[...prior,target,n22]:ids;
  assert.deepEqual(Object.keys(action.progress.answers).sort(),[...expected].sort(),'R3_NO_FUTURE_OR_MISSING_RECORDS');
 }
 for(const i of [1,2,3]){const r=normal.actions[i].progress.answers[target];assert.equal(r.resolved,false);assert.equal(r.attemptCount,1);assert.notEqual(r.value,correct(target));}
 for(const i of [4,5,6]){const r=normal.actions[i].progress.answers[target];assert.equal(r.resolved,false);assert.equal(r.attemptCount,2);assert.notEqual(r.value,correct(target));}assert.notEqual(normal.actions[1].progress.answers[target].value,normal.actions[4].progress.answers[target].value);
 for(const [a,b]of [[1,2],[2,3],[4,5],[5,6],[7,8],[8,9],[10,11]])assert.deepEqual(normal.actions[a].progress,normal.actions[b].progress);
 for(const i of [7,8,9,10,11,12]){const r=normal.actions[i].progress.answers[target];assert.equal(r.resolved,true);assert.equal(r.attemptCount,3);assert.equal(r.value,correct(target));}
 for(const i of [10,11,12]){const r=normal.actions[i].progress.answers[n22];assert.equal(r.resolved,true);assert.equal(r.value,correct(n22));assert.equal(r.attemptCount,1);}
 const final=normal.actions[12].progress;assert.equal(final.answers[inverse].resolved,true);assert.equal(final.answers[inverse].attemptCount,1);for(const id of ids){assert.equal(final.answers[id].resolved,true);assert.equal(final.answers[id].value,correct(id));}assert.ok(Number.isFinite(final.completedAt));return true;
}
export function validateRevision3BoundedInputEvidence({root,width,manifest,contract,captureRunID=manifest.buildRunID,captureAttempt=manifest.attempt}){
 if(checkpointRequested(contract)){const expected=checkpointBrowserFields(contract);for(const name of ['R3_BOUNDED_PROVENANCE.json','R3_NAVIGATION_REPORT.json',...(width===320?['R3_INTERACTION_REPORT.json']:[])])validateInformedBrowserStamp(read(path.join(root,name)).publisherBinding,expected);}
 assert.equal(contract.qf01.revision,3);const source=contract.sourceSHA,proof=read(path.join(root,'R3_BOUNDED_PROVENANCE.json')),nav=read(path.join(root,'R3_NAVIGATION_REPORT.json'));assert.equal(proof.schemaVersion,'qf01-r3-bounded-input/2');assert.equal(proof.successor,'qf01-r3-bounded-successor/2');const unitPath='src/data/textbook/math/quadratic/qf01Unit.json';assert.equal(proof.sourceUnit.path,unitPath);assert.deepEqual(proof.sourceUnit.requiredIds,REVISION3_BOUNDED_REQUIRED_IDS);assert.match(proof.sourceUnit.sha256,/^[a-f0-9]{64}$/);assert.equal(proof.sourceUnit.sha256,contract.currentSourceFiles[unitPath],'R3_BOUNDED_ACTUAL_SOURCE_UNIT_HASH');assert.equal(proof.sourceSHA,source);assert.equal(proof.width,width);assert.equal(proof.r3AssertionBodySHA256,contract.r3AssertionBodySHA256);verifyRevision3AssertionBody(proof.r3AssertionBodySHA256);assert.equal(proof.modulePublisherSHA,manifest.publisherSHA);assert.equal(proof.moduleSHA256,manifest.publisherFiles['tools/release/qf01-browser.mjs']);assert.equal(proof.navigation,7);assert.equal(proof.normalInputs,width===320?13:0);
 const binding=proof.publisherBinding;assert.equal(binding.sourceSHA,source);assert.equal(binding.phase,R3_NORMAL_QA_PHASE);assert.equal(binding.publisherSHA,manifest.publisherSHA);assert.equal(binding.width,width);assert.equal(binding.storageKey,contract.storageKey);assert.equal(binding.basePath,contract.basePath);assert.deepEqual(binding.distFiles,manifest.files);assert.equal(String(binding.captureRunID),String(captureRunID));assert.equal(Number(binding.captureAttempt),Number(captureAttempt));
 function report(body,status,actions){assert.equal(body.status,status);assert.equal(body.sourceSHA,source);assert.equal(body.width,width);assert.equal(String(body.runId),String(captureRunID));assert.equal(Number(body.attempt),Number(captureAttempt));assert.deepEqual(body.actions.map(a=>a.name),actions);assert.deepEqual(body.errors,[]);assert.deepEqual(body.publisherBinding,binding);}
 report(nav,'PASS_R3_BOUNDED_NAVIGATION_NOT_ACCEPTANCE',['open-current-r3','answer-first-by-keyboard','open-current-menu','resume-current-next-slot','reload-preserves-current-r3','open-readonly-r2-route','return-to-current-r3']);assert.equal(nav.reloadPreservesProgress,true);
 const first=nav.actions[1].progress;assert.equal(first.unitRevision,3);assert.deepEqual(Object.keys(first.answers),['qf01-n01-answer']);assert.equal(first.answers['qf01-n01-answer'].resolved,true);for(const action of nav.actions.slice(2))assert.deepEqual(action.progress,first,'R3_NAVIGATION_RECORD_TRUTH');
 const names=['R3_NAVIGATION_REPORT.json'];if(width===320){
  names.push('R3_INTERACTION_REPORT.json');const normal=read(path.join(root,'R3_INTERACTION_REPORT.json')),full=read(path.join(root,'REPORT.json')),ids=full.answers.map(a=>a.id);checkRevision3Coverage(full,ids);
  const row=full.states.find(row=>row.label==='qf01-n21-answer-before');assert.ok(row);const raw=fs.readFileSync(path.join(root,relative(row.file)));assert.equal(sha(raw),row.sha256);const state=JSON.parse(raw);
  report(normal,'PASS_R3_BOUNDED_INTERACTION_NOT_ACCEPTANCE',REVISION3_BOUNDED_ACTIONS);
  validateRevision3BoundedSuccessorRecords({normal,full,state,row,source});

 }
 assert.deepEqual(Object.keys(proof.reports).sort(),names.sort());for(const name of names)assert.equal(sha(fs.readFileSync(path.join(root,name))),proof.reports[name]);return Object.fromEntries(['R3_BOUNDED_PROVENANCE.json',...names].map(name=>[name,sha(fs.readFileSync(path.join(root,name)))]));
}

export function validateBoundedInputEvidence({root,width,manifest,contract,captureRunID=manifest.buildRunID,captureAttempt=manifest.attempt}){if(r3(contract))return validateRevision3BoundedInputEvidence({root,width,manifest,contract,captureRunID,captureAttempt});
 const proof=read(path.join(root,'BOUNDED_INPUT_PROVENANCE.json')),nav=read(path.join(root,'NAVIGATION_REPORT.json'));assert.equal(proof.sourceSHA,SOURCE);assert.equal(proof.width,width);assert.equal(proof.publisherBinding.captureRunID,String(captureRunID));assert.equal(proof.publisherBinding.captureAttempt,Number(captureAttempt));assert.equal(proof.currentAssertionBodySHA256,CURRENT_ASSERTION_BODY_SHA256);assert.equal(verifyCurrentAssertionBody(),CURRENT_ASSERTION_BODY_SHA256);assert.equal(proof.publisherBinding.sourceSHA,SOURCE);assert.equal(proof.publisherBinding.publisherSHA,manifest.publisherSHA);assert.equal(proof.publisherBinding.width,width);assert.equal(proof.publisherBinding.storageKey,contract.storageKey);assert.equal(proof.publisherBinding.basePath,contract.basePath);assert.deepEqual(proof.publisherBinding.distFiles,manifest.files);
 const modules=contract.boundedAuditModuleHashes;assert.deepEqual(Object.keys(proof.modules).sort(),Object.keys(modules).sort());for(const[name,h]of Object.entries(modules)){assert.equal(proof.modules[name].sha256,h);assert.equal(sha(fs.readFileSync(path.join(root,relative(proof.modules[name].file)))),h);}
 assert.equal(nav.sourceSHA,SOURCE);assert.equal(String(nav.runId),String(captureRunID),'CURRENT_NAVIGATION_RUN');assert.equal(Number(nav.attempt),Number(captureAttempt),'CURRENT_NAVIGATION_ATTEMPT');assert.equal(nav.width,width);assert.equal(nav.status,'PASS_BOUNDED_NAVIGATION_NOT_USER_ACCEPTANCE');assert.equal(nav.actions.length,7);assert.deepEqual(nav.errors,[]);assert.equal(nav.reloadPreservesProgress,true);assert.equal(proof.navigation,7);
 const files=['BOUNDED_INPUT_PROVENANCE.json','NAVIGATION_REPORT.json'];if(width===320){const input=read(path.join(root,'INTERACTION_REPORT.json'));assert.equal(input.sourceSHA,SOURCE);assert.equal(String(input.runId),String(captureRunID),'CURRENT_INPUT_RUN');assert.equal(Number(input.attempt),Number(captureAttempt),'CURRENT_INPUT_ATTEMPT');assert.equal(input.width,320);assert.equal(input.status,'PASS_BOUNDED_TRUSTED_INTERACTION_NOT_NATIVE_OR_ACCEPTANCE');assert.equal(input.actions.length,11);assert.deepEqual(input.errors,[]);assert.equal(proof.normalInputs,11);const full=read(path.join(root,'REPORT.json'));checkFullCoverage(full);assert.equal(full.unitId,'math-quadratic-qf01');assert.equal(full.width,320);const before=full.states.find(row=>row.file.includes('qf01-n21-before'));assert.ok(before,'CURRENT_N21_BEFORE_REPORT_ENTRY');assert.equal(input.fixture.kind,'REPLAY_OF_SAME_SOURCE_CAPTURED_N21_BEFORE_IN_FRESH_ISOLATED_CONTEXT');assert.equal(input.fixture.file,before.file,'CURRENT_N21_FIXTURE_REPORT_REF');assert.equal(input.fixture.sha256,before.sha256,'CURRENT_N21_FIXTURE_REPORT_HASH');const fixture=relative(input.fixture.file),raw=fs.readFileSync(path.join(root,fixture));assert.equal(sha(raw),input.fixture.sha256);const snapshot=JSON.parse(raw);assert.equal(snapshot.sourceSHA,SOURCE);assert.equal(snapshot.nodeId,'qf01-n21');assert.equal(snapshot.label,'qf01-n21-before');assert.equal(snapshot.image.width,320);assert.equal(snapshot.progress.unitId,'math-quadratic-qf01');assert.equal(snapshot.progress.unitRevision,2);const prior=ACTIVE_IDS.slice(0,ACTIVE_IDS.indexOf('qf01-n21-answer'));assert.equal(prior.length,22);assert.deepEqual(Object.keys(snapshot.progress.answers).filter(id=>snapshot.progress.answers[id].resolved).sort(),[...prior].sort());for(const id of prior)assert.equal(snapshot.progress.answers[id].value,full.answers.find(a=>a.id===id).correctValue,'CURRENT_N21_PREVIOUS_CORRECT_VALUE '+id);files.push('INTERACTION_REPORT.json');}else assert.equal(proof.normalInputs,0);
 return Object.fromEntries(files.map(file=>[file,sha(fs.readFileSync(path.join(root,file)))]));
}
export function validateQA({qf,retained,width,manifest,contract,qfRoot,retainedRoot,captureRunID=manifest.buildRunID,captureAttempt=manifest.attempt}){assert.ok(contract.expectedWidths.includes(width));assert.equal(qf.sourceSHA,SOURCE);assert.equal(qf.width,width);assert.equal(qf.status,'CAPTURE_AND_ASSERTIONS_PASSED_NOT_USER_ACCEPTANCE');assert.equal(qf.states.length,124);assert.equal(qf.images.length,124);validateQFSupplemental({qf,width,manifest,contract,qfRoot});assert.deepEqual(qf.errors,[]);assert.equal(retained.sourceSHA,SOURCE);assert.equal(retained.checkoutCommitSHA,SOURCE);assert.equal(retained.qaProducerSHA,manifest.publisherSHA);assert.equal(retained.status,'PASS_DECLARED_DIAGNOSTIC_SLICE_ONLY');assert.deepEqual(retained.widths,[width]);assert.deepEqual(retained.codes,['n01','n02','n03','n04','n05','n06']);assert.deepEqual(retained.failures,[]);assert.equal(retained.states.length,2111);assert.equal(retained.images.length,43);assert.equal(retained.cases.length,45);assert.equal(retained.coverage.actualStageCompletions,62);assert.equal(retained.coverage.actualCorrectJudgments,251);assert.equal(retained.coverage.actualWrongChoices,509);assert.deepEqual(retained.coverage.unverifiedStages,[]);if(qfRoot){verifyReportFiles(qf,qfRoot);validateBoundedInputEvidence({root:qfRoot,width,manifest,contract,captureRunID,captureAttempt});}if(retainedRoot)verifyReportFiles(retained,retainedRoot);return true;}
export function validateQFSupplemental({qf,width,manifest,contract,qfRoot}){
 checkFullCoverage(qf);assert.equal(qf.assertionProvenance.currentAssertionBodySHA256,CURRENT_ASSERTION_BODY_SHA256);assert.equal(qf.width,width);assert.equal(qf.sourceSHA,SOURCE);
 const binding=qf.publisherBinding;assert.equal(binding.sourceSHA,SOURCE);assert.equal(binding.publisherSHA,manifest.publisherSHA);assert.equal(binding.width,width);assert.equal(binding.storageKey,contract.storageKey);assert.equal(binding.basePath,contract.basePath);assert.deepEqual(binding.distFiles,manifest.files);
 const names=new Set();for(const proof of qf.supplemental){assert.equal(proof.sourceSHA,SOURCE);assert.equal(proof.width,width);assert.deepEqual(proof.publisherBinding,binding);const image=proof.image;assert.equal(image.sourceSHA,SOURCE);assert.equal(image.width,width);assert.equal(image.fullPage,false);assert.equal(image.captureOrigin,'learner-viewport-after-two-animation-frames');assert.equal(image.captureViewport.width,width);assert.equal(image.fullPageImage?.fullPage,true);assert.equal(image.fullPageImage.captureOrigin,'top-after-two-animation-frames');validateViewportEvidence(proof.measurements,{requireLesson:!proof.kind.startsWith('menu-')});if(proof.kind.startsWith('menu-'))assert.equal(proof.measurements.surface,'menu','MENU_SURFACE_REQUIRED');assert.ok(relative(image.file).startsWith('supplemental-png/'));assert.ok(!names.has(image.file));names.add(image.file);assert.match(image.sha256,/^[0-9a-f]{64}$/);if(qfRoot){assert.equal(sha(fs.readFileSync(path.join(qfRoot,image.file))),image.sha256,'SUPPLEMENTAL_IMAGE_BYTES');assert.equal(sha(fs.readFileSync(path.join(qfRoot,relative(image.fullPageImage.file)))),image.fullPageImage.sha256,'SUPPLEMENTAL_FULLPAGE_COMPANION_BYTES');}}
 return true;
}
export function validateMatrix({receipts,manifest,contract,manifestRaw,requireLegacy=true}){assert.equal(receipts.length,4);assert.deepEqual(receipts.map(r=>r.width).sort((a,b)=>a-b),contract.expectedWidths);for(const r of receipts){assert.equal(r.status,'PASS');assert.equal(r.sourceSHA,SOURCE);assert.equal(r.publisherSHA,manifest.publisherSHA);assert.equal(r.distManifestSHA256,sha(manifestRaw));assert.equal(r.qfStates,124);assert.equal(r.retainedStates,2111);assert.equal(r.currentAssertionBodySHA256,CURRENT_ASSERTION_BODY_SHA256);assert.equal(r.navigationActions,7);assert.equal(r.normalInputActions,r.width===320?11:0);assert.deepEqual(Object.keys(r.boundedInputHashes).sort(),(r.width===320?['BOUNDED_INPUT_PROVENANCE.json','NAVIGATION_REPORT.json','INTERACTION_REPORT.json']:['BOUNDED_INPUT_PROVENANCE.json','NAVIGATION_REPORT.json']).sort());for(const h of Object.values(r.boundedInputHashes))assert.match(h,/^[a-f0-9]{64}$/);}if(requireLegacy)assert.deepEqual(receipts.find(r=>r.width===390).legacyModes,['w046-verify','w047-verify','w048-verify','focused','w048-current']);return true;}
export function validateProducer({run,artifacts,ledger,manifest,contract,manifestRaw,publisherSHA,expectedRunID,expectedAttempt}){assert.equal(run.id,Number(expectedRunID));assert.equal(run.run_attempt,Number(expectedAttempt));assert.equal(run.head_sha,publisherSHA);assert.equal(run.status,'completed');assert.equal(run.conclusion,'success');assert.equal(run.event,'push');assert.equal(run.path,'.github/workflows/qf01-publisher-g3.yml');assert.equal(run.head_branch,contract.producerBranch);assert.equal(ledger.runID,String(expectedRunID));assert.equal(ledger.attempt,Number(expectedAttempt));assert.equal(ledger.publisherSHA,publisherSHA);assert.equal(ledger.sourceSHA,SOURCE);assert.equal(manifest.buildRunID,String(expectedRunID));assert.equal(manifest.attempt,Number(expectedAttempt));for(const r of ledger.receipts){assert.equal(r.runID,String(expectedRunID));assert.equal(r.attempt,Number(expectedAttempt));}validateMatrix({receipts:ledger.receipts,manifest,contract,manifestRaw});for(const b of [ledger.buildArtifact,ledger.qaArtifact]){const a=artifacts.find(a=>a.id===b.id);assert.ok(a&&!a.expired);assert.equal(a.name,b.name);assert.equal(a.digest,b.digest);assert.match(a.digest??'',/^sha256:[0-9a-f]{64}$/);assert.equal(a.workflow_run.head_sha,publisherSHA);}return true;}
// R3 has a separate report/receipt contract; the historical r2 validators above
// retain their fixed 124-state source and assertion-body checks.
export function validateRevision3QA({qf,retained,width,manifest,contract,qfRoot,retainedRoot,sourceRoot,captureRunID=manifest.buildRunID,captureAttempt=manifest.attempt}){
 if(checkpointRequested(contract)){const expected=checkpointBrowserFields(contract);validateInformedBrowserStamp(qf,expected);validateInformedBrowserStamp(qf.publisherBinding,expected);validateInformedBrowserStamp(qf.assertionProvenance,expected,{requireVariant:false});}
 assert.equal(contract.qf01.revision,3,'R3_CONTRACT_REQUIRED');assert.equal(qf.phase,R3_NORMAL_QA_PHASE,'DRAFT_DESIGN_PREVIEW_IS_NOT_PRODUCTION_QA');assert.equal(qf.publisherBinding?.phase,R3_NORMAL_QA_PHASE);assert.equal(qf.designPreviewOnly??false,false);assert.ok(sourceRoot&&qfRoot&&retainedRoot,'R3_RAW_SOURCE_AND_REPORT_ROOTS_REQUIRED');
 const source=contract.sourceSHA;assert.match(source,/^[a-f0-9]{40}$/);assert.equal(manifest.sourceSHA,source);assert.ok(contract.expectedWidths.includes(width));
 const unit=read(path.join(sourceRoot,'src/data/textbook/math/quadratic/qf01Unit.json')),metadata=read(path.join(sourceRoot,'src/data/textbook/math/quadratic/qf01ReadingPresentation.json'));
 assert.equal(unit.revision,3);assert.equal(unit.unitId,'math-quadratic-qf01');const ids=unit.requiredInteractionRefs;assert.deepEqual(metadata.interactions.map(q=>q.id),ids);checkRevision3Coverage(qf,ids);assert.equal(qf.assertionProvenance.r3AssertionBodySHA256,verifyRevision3AssertionBody(contract.r3AssertionBodySHA256));
 assert.equal(qf.sourceSHA,source);assert.equal(qf.unitId,unit.unitId);assert.equal(qf.width,width);assert.equal(qf.userAcceptance,false);assert.equal(String(qf.ci.runId),String(captureRunID));assert.equal(Number(qf.ci.attempt),Number(captureAttempt));
 const binding=qf.publisherBinding;assert.equal(binding.sourceSHA,source);assert.equal(binding.phase,R3_NORMAL_QA_PHASE);assert.equal(binding.publisherSHA,manifest.publisherSHA);assert.equal(binding.width,width);assert.equal(binding.storageKey,contract.storageKey);assert.equal(binding.basePath,contract.basePath);assert.deepEqual(binding.distFiles,manifest.files);assert.equal(String(binding.captureRunID),String(captureRunID));assert.equal(Number(binding.captureAttempt),Number(captureAttempt));
 const names=new Set();function raw(entry){const file=relative(entry.file);assert.ok(!names.has(file),'R3_UNIQUE_RAW_FILE '+file);names.add(file);assert.match(entry.sha256,/^[a-f0-9]{64}$/);const bytes=fs.readFileSync(path.join(qfRoot,file));assert.equal(sha(bytes),entry.sha256,'R3_RAW_BYTES '+file);return bytes;}
 function image(proof){assert.equal(proof.sourceSHA,source);assert.equal(proof.width,width);assert.equal(proof.fullPage,false);assert.equal(proof.captureOrigin,'learner-viewport-after-two-animation-frames');assert.equal(proof.captureViewport.width,width);assert.equal(proof.fullPageImage.fullPage,true);assert.equal(proof.fullPageImage.captureOrigin,'top-after-two-animation-frames');raw(proof);raw(proof.fullPageImage);}
 const items=new Map(unit.sections.flatMap(s=>s.items).map(i=>[i.id,i]));
 for(let index=0;index<qf.states.length;index++){
  const row=qf.states[index],pic=qf.images[index],state=JSON.parse(raw(row));assert.equal(row.image,pic.file);assert.equal(row.label,pic.label);assert.equal(state.sourceSHA,source);assert.equal(state.label,pic.label);assert.equal(state.id,pic.nodeId);assert.deepEqual(state.image,pic);image(pic);
  const id=state.id,i=ids.indexOf(id);assert.ok(i>=0);assert.equal(row.id,id);assert.ok(state.label.startsWith(id+'-'));assert.deepEqual(state.referenceEvidence,state.label===id+'-before'?qf.references.find(r=>r.id===id):null,'R3_RAW_REFERENCE_EVIDENCE');assert.deepEqual(state.figureEvidence,state.label===id+'-before'?(qf.figures.find(r=>r.id===id)??null):null,'R3_RAW_FIGURE_EVIDENCE');const suffix=state.label.slice(id.length+1),afterCorrect=['correct','reload-correct'].includes(suffix),answers=state.progress?.answers??{};
  assert.deepEqual(Object.keys(answers).filter(k=>answers[k].resolved).sort(),ids.slice(0,i+(afterCorrect?1:0)).sort(),'R3_ACTUAL_RESOLVED_PREFIX');
  const currentRecorded=afterCorrect||suffix.startsWith('wrong-')||suffix==='reload-wrong';assert.deepEqual(Object.keys(answers).sort(),ids.slice(0,i+(currentRecorded?1:0)).sort(),'R3_NO_FUTURE_OR_UNKNOWN_ANSWER');if(state.progress)assert.equal(state.progress.unitRevision,3);
  for(const prior of ids.slice(0,i))assert.equal(answers[prior].value,items.get(prior).answer,'R3_PRIOR_VALUE '+prior);
  if(suffix.startsWith('wrong-')||suffix==='reload-wrong'){const wrong=items.get(id).choices.filter(v=>v!==items.get(id).answer),attempt=suffix==='wrong-0'?1:2;assert.equal(answers[id].resolved,false);assert.equal(answers[id].attemptCount,attempt);assert.equal(answers[id].value,wrong[attempt-1]);}
  if(afterCorrect){assert.equal(answers[id].resolved,true);assert.equal(answers[id].attemptCount,3);assert.equal(answers[id].value,items.get(id).answer);}
  const measured=state.measurements;validateRevision3ViewportEvidence(measured,{requireLesson:true,requireTarget:!afterCorrect,expectedSourceNode:metadata.interactions[i].nodeId,requireHint:suffix.startsWith('wrong-')||suffix==='reload-wrong'});assert.equal(measured.viewport.width,width);assert.ok(measured.documentWidth<=width+1,'R3_CAPTURE_OVERFLOW');for(const slot of measured.slots)assert.ok(slot.width>=48&&slot.height>=48,'R3_CAPTURE_TOUCH_TARGET');
 }
 for(const answer of qf.answers){assert.equal(answer.record.resolved,true);assert.equal(answer.record.value,items.get(answer.id).answer);assert.equal(answer.record.attemptCount,3);}
 for(const ref of qf.references){const q=metadata.interactions.find(q=>q.id===ref.id),row=metadata.viewContracts.INTERACTION_REFERENCES.rows.find(row=>row.currentInteractionId===ref.id),prelude=new Set(metadata.viewContracts.FRAME_CONTRACT.stagePreludeRefs[q.stageId]??[]);const expected=row.topReferenceRecordIds.map(id=>metadata.viewContracts.RESULT_REGISTRY.records.find(r=>r.id===id)).filter(r=>!prelude.has(r.sourceRef.blockId)).map(r=>r.sourceRef.blockId);assert.deepEqual(ref.sourceIds,expected,'R3_RAW_CURRENT_REFERENCES');}
 const figureSource=validateRevision3FigureSource(fs.readFileSync(path.join(sourceRoot,REVISION3_READING_FIGURE.assetPath)),metadata),expectedFigureURL=new URL(REVISION3_READING_FIGURE.assetPath.slice('public/'.length),binding.appURL).href;
 for(const figure of qf.figures){assert.ok(figure.boxes.length);assert.deepEqual(figure.sourceProof,figureSource);assert.equal(figure.expectedURL,expectedFigureURL);assert.equal(figure.httpResponses.length,figure.boxes.length);for(const[index,box]of figure.boxes.entries()){const http=figure.httpResponses[index],responseBytes=raw(http),verified=validateRevision3FigureHTTP({raw:responseBytes,status:http.status,url:http.url,contentType:http.contentType,expectedURL:expectedFigureURL,sourceProof:figureSource,metadata});assert.equal(http.sha256,verified.sha256);assert.equal(http.viewBox,verified.viewBox);assert.equal(http.labelFontSize,verified.labelFontSize);const measured=validateRevision3FigureBox(box,{viewportWidth:width,sourceProof:figureSource,expectedURL:expectedFigureURL});assert.equal(box.renderedLabelSize,measured.renderedLabelSize);assert.equal(box.renderedScale,measured.renderedScale);}}

 const archive=read(path.join(sourceRoot,'src/data/textbook/math/quadratic/qf01Revision2Archive.json')),physical=archive.unit.sections.flatMap(s=>s.items),active2=archive.unit.requiredInteractionRefs;assert.equal(physical.length,25);assert.equal(active2.length,24);
 for(const proof of qf.supplemental){
  assert.equal(proof.sourceSHA,source);assert.equal(proof.width,width);assert.deepEqual(proof.publisherBinding,binding);const state=JSON.parse(raw(proof.state)),{state:ignoredState,publisherBinding:ignoredBinding,...expected}=proof;assert.deepEqual(state,expected,'R3_SUPPLEMENT_RAW_PROJECTION');image(proof.image);if(state.kind!=='revision2-readonly')validateRevision3ViewportEvidence(state.measurements,{requireLesson:!['menu-0','menu-35'].includes(state.kind)});
  if(state.kind==='compact-history')assert.equal(state.count,8);
  if(state.kind==='full-history')assert.ok(Number.isSafeInteger(state.sourceBlocks)&&state.sourceBlocks>0);
  if(state.kind==='revision2-readonly'){assert.equal(state.bytesUnchanged,true);assert.equal(state.storageBefore,state.storageAfter);assert.equal(JSON.stringify(JSON.parse(state.storageBefore).state.textbookProgress[unit.unitId]),state.originalSerialized);}
  if(state.kind==='reset-preserves-revision2'){assert.equal(state.oldSnapshotExact,true);assert.equal(state.actualProgress.unitRevision,3);assert.deepEqual(state.actualProgress.answers,{});assert.equal(state.actualProgress.qf01Revision2Snapshot.serializedProgress,state.originalSerialized);}
  if(/^revision[12]-prefix-/.test(state.kind)){
   const match=/^revision([12])-prefix-(\d+)$/.exec(state.kind),revision=Number(match[1]),prefix=Number(match[2]),original=JSON.parse(state.originalSerialized),actual=state.actualProgress,oldItems=revision===1?physical.map(i=>i.id):active2;
   assert.equal(state.revision,revision);assert.equal(state.prefix,prefix);assert.equal(original.unitRevision,revision);assert.equal(original.unitId,unit.unitId);assert.deepEqual(state.countIds,oldItems.slice(0,prefix));assert.deepEqual(Object.keys(original.answers),state.countIds);assert.equal(state.originalSHA256,sha(Buffer.from(state.originalSerialized)));assert.equal(state.beforeR3Credits,0);assert.equal(state.afterR3Credits,1);assert.equal(state.firstAnswerId,ids[0]);assert.equal(state.snapshotExact,true);assert.equal(state.snapshotField,revision===1?'qf01Revision1Snapshot':'qf01Revision2Snapshot');assert.equal(actual.unitRevision,3);assert.deepEqual(Object.keys(actual.answers),[ids[0]]);assert.equal(actual.answers[ids[0]].resolved,true);assert.equal(actual.answers[ids[0]].value,items.get(ids[0]).answer);assert.equal(actual[state.snapshotField].serializedProgress,state.originalSerialized);assert.equal(actual.completedAt,undefined,'R3_NO_CARRIED_COMPLETION');assert.deepEqual(state.isolation,{other:{unitId:'protected-other-unit',answers:{opaque:{retain:true}}},outside:{notThisNamespace:true}});
  }
  if(state.kind.startsWith('menu-')){assert.equal(state.count,Number(state.kind.slice(5)));assert.ok([0,35].includes(state.count));assert.equal(state.storageUnchanged,true);assert.deepEqual(state.progressBefore,state.progressAfter);const progress=state.progressAfter;assert.equal(progress?.unitRevision??3,3);const answers=progress?.answers??{},solved=ids.filter(id=>answers[id]?.resolved&&answers[id].value===items.get(id).answer);assert.equal(solved.length,state.count);assert.ok(state.text.includes('公開中の内容：'+state.count+'/35 完了'));}
 }
 assert.equal(retained.sourceSHA,source);assert.equal(retained.checkoutCommitSHA,source);assert.equal(retained.qaProducerSHA,manifest.publisherSHA);assert.equal(retained.status,'PASS_DECLARED_DIAGNOSTIC_SLICE_ONLY');assert.deepEqual(retained.widths,[width]);assert.deepEqual(retained.codes,['n01','n02','n03','n04','n05','n06']);assert.deepEqual(retained.failures,[]);assert.equal(retained.states.length,2111);assert.equal(retained.images.length,43);assert.equal(retained.cases.length,45);assert.equal(retained.coverage.actualStageCompletions,62);assert.equal(retained.coverage.actualCorrectJudgments,251);assert.equal(retained.coverage.actualWrongChoices,509);assert.deepEqual(retained.coverage.unverifiedStages,[]);verifyReportFiles(retained,retainedRoot);validateRevision3BoundedInputEvidence({root:qfRoot,width,manifest,contract,captureRunID,captureAttempt});return true;
}
export function validateRevision3Matrix({receipts,manifest,contract,manifestRaw,requireLegacy=true}){
 if(checkpointRequested(contract)){const expected=checkpointBrowserFields(contract);for(const receipt of receipts)validateInformedBrowserStamp(receipt,expected);}
 assert.equal(contract.qf01.revision,3);assert.equal(receipts.length,4);assert.deepEqual(receipts.map(r=>r.width).sort((a,b)=>a-b),contract.expectedWidths);assert.match(contract.r3AssertionBodySHA256,/^[a-f0-9]{64}$/);
 for(const receipt of receipts){assert.equal(receipt.status,'PASS');assert.equal(receipt.phase,R3_NORMAL_QA_PHASE,'DRAFT_DESIGN_PREVIEW_IS_NOT_PRODUCER_RECEIPT');assert.equal(receipt.revision,3);assert.equal(receipt.sourceSHA,contract.sourceSHA);assert.equal(receipt.publisherSHA,manifest.publisherSHA);assert.equal(receipt.distManifestSHA256,sha(manifestRaw));assert.equal(receipt.qfStates,179);assert.equal(receipt.qfImages,179);assert.equal(receipt.qfSupplements,57);assert.equal(receipt.retainedStates,2111);assert.equal(receipt.r3AssertionBodySHA256,contract.r3AssertionBodySHA256);assert.match(receipt.reportHashes.qf,/^[a-f0-9]{64}$/);assert.match(receipt.reportHashes.retained,/^[a-f0-9]{64}$/);assert.equal(receipt.userAcceptance,false);assert.equal(receipt.navigationActions,7);assert.equal(receipt.normalInputActions,receipt.width===320?13:0);assert.deepEqual(Object.keys(receipt.boundedInputHashes).sort(),['R3_BOUNDED_PROVENANCE.json','R3_NAVIGATION_REPORT.json',...(receipt.width===320?['R3_INTERACTION_REPORT.json']:[])].sort());for(const h of Object.values(receipt.boundedInputHashes))assert.match(h,/^[a-f0-9]{64}$/);}
 if(requireLegacy)assert.deepEqual(receipts.find(r=>r.width===390).legacyModes,['w046-verify','w047-verify','w048-verify','focused','w048-current']);return true;
}

export function validateRevision3Producer({run,artifacts,ledger,manifest,contract,manifestRaw,publisherSHA,expectedRunID,expectedAttempt}){
 if(checkpointRequested(contract))validateInformedBrowserStamp(ledger,checkpointBrowserFields(contract));
 assert.equal(contract.qf01.revision,3);assert.match(publisherSHA,/^[a-f0-9]{40}$/);assert.notEqual(publisherSHA,contract.sourceSHA,'R3_MATERIAL_AND_PRODUCER_DISTINCT');assert.equal(run.id,Number(expectedRunID));assert.equal(run.run_attempt,Number(expectedAttempt));assert.equal(run.head_sha,publisherSHA);assert.equal(run.status,'completed');assert.equal(run.conclusion,'success');assert.equal(run.event,'push');assert.equal(run.path,'.github/workflows/qf01-publisher-g3.yml');assert.equal(run.head_branch,contract.producerBranch);assert.equal(ledger.runID,String(expectedRunID));assert.equal(ledger.attempt,Number(expectedAttempt));assert.equal(ledger.publisherSHA,publisherSHA);assert.equal(ledger.phase,R3_NORMAL_QA_PHASE,'DRAFT_DESIGN_PREVIEW_IS_NOT_PRODUCER_LEDGER');assert.equal(ledger.sourceSHA,contract.sourceSHA);assert.equal(manifest.sourceSHA,contract.sourceSHA);assert.equal(manifest.publisherSHA,publisherSHA);assert.equal(manifest.buildRunID,String(expectedRunID));assert.equal(manifest.attempt,Number(expectedAttempt));
 for(const receipt of ledger.receipts){assert.equal(receipt.runID,String(expectedRunID));assert.equal(receipt.attempt,Number(expectedAttempt));}validateRevision3Matrix({receipts:ledger.receipts,manifest,contract,manifestRaw});
 assert.notEqual(ledger.buildArtifact.id,ledger.qaArtifact.id,'R3_DISTINCT_BUILD_AND_QA_ARTIFACTS');assert.notEqual(ledger.buildArtifact.name,ledger.qaArtifact.name);for(const proof of [ledger.buildArtifact,ledger.qaArtifact]){const matches=artifacts.filter(a=>a.id===proof.id);assert.equal(matches.length,1);const artifact=matches[0];assert.equal(artifact.expired,false);assert.equal(artifact.name,proof.name);assert.equal(artifact.digest,proof.digest);assert.match(artifact.digest,/^sha256:[a-f0-9]{64}$/);assert.equal(artifact.workflow_run.head_sha,publisherSHA);assert.equal(artifact.workflow_run.id,Number(expectedRunID));}return true;
}
const canonical=nativeCanonical;
// P013 bounded native replay. Input is original Runtime export, never an AI PASS flag.
export function nativeDigest(value){return sha(canonical(value));}

const CP_DEFINITION='1974204fc2562d91c2994b8f34a6cb405179a55320be6fe8ac3c7f27c2c8429b';
const CP_NATIVE_SERVICE='a4bfcf00b8f855720d9a5294e3138dcc21e70cfc05c8dd68b87a99743a257560';
const CP_BOOTSTRAP_CORE_A=Object.freeze({"definitionHash":"1974204fc2562d91c2994b8f34a6cb405179a55320be6fe8ac3c7f27c2c8429b","files":{"definitions.py":"048b3925d65918ebab98324c319cb0497fabd64e7b7c6c0ced75aa5ebf223f23","runtime.py":"483a221e0b3958806fc8e1e0641d7cd3ffa3aeacb578521dde92383a8377a0d6","store.py":"a716c9d3c33b665ea3afee3b79dbcb7bf7ef200796466f09ccdd3ea512b1d083","contracts.py":"cf0ca79fa2d1ee6f5ee6c13a3e05201ed01538ef4b30a9e0ae3acd948138eee7","adapters.py":"ffc057d847a9d615d5e70a8a336f7ef554e3193cca50f508f07e3f0ff0b22c94","views.py":"fd8c2367b56b325753e8fee50a1947ca47fb3d92a526f5f3210be489eb4dae3b","cli.py":"89d4a41d530aad9272c3a0a8da9dda42a43ee5de348836edb8d66a7ee73b0e1a","production.py":"f3c145c1a1500835f9a9d3824c0a04f8d446f91fb7ac8584e07911c4903cf338","runner.py":"a34c38fc2e0ed315e93171e8933a75856435e81356201b19a385ee166dacd9fd","graphs.py":"9713da6f713f238e474ff061ef0673f225a026fe35c5bd2e4907bfd6f2a9fbc1","capabilities.py":"59202c476fa2ca43a380eea0e424f4c2a332fb2cc21abf4916432f0d9f24ba63","integration.py":"6a1d0fa6108a8b2c2e6cccc28a8c217c6c5c20c2c895bc0aedff953085b51ab4","requests.py":"0c82bd2ee5056adba6b494eab830bb065cbd8e3386b14b2c22e299fa3e5ae110","impact.py":"feff2e1f98ad56f64a63d7465dfdf24b9f095a2bb23145bfcc868b41a8914bf0","migrations.py":"7994b845907c56618a237ea9be2e435400ea42aca39f64569bf6b4a7ed94fa20","learning.py":"80307f7e0a2eb98877ee9f485ac74423f60e25f613f899bcbc2072cc86fafae4","legacy_diagnostics.py":"558af9d0f7c180179eb7a2942a286689ef55b4985b1aeb4ec16d868bcdbb656a","materialization.py":"1a56fe69ecadac4f0f4f22b248116b6c4633d872661f63e11d60fd1534e5d110","team.py":"cff781946dbb1538df54ff6de4c12bd547062cfe6af0a0ffdec294ecb0f8c48b","team_transport.py":"769abf9a03a42ba71d5cccb2f98e4fda798657bcaace7811bd0bd9afe3b71def","team_migration.py":"07536c89f8632c417c3e65eb38a3c61ad7f5c9edcc3e306da57e515586f55838","agent_guard.py":"2e7b66b7993924148f19321be3611293dcda7cde8398e1b7fbba11a3926a5058","local_render_evidence.py":"28be9ff51a84a19ae44dcc693214fb9792473adb38bba5a2b20922744bec981f","checkpoint.py":"edcfb315c18886c70c061db59b2be0142f8a77e56b7b69c6a6d7c7b266d0f007"}});
const CP_ORIGIN_STATE='44d23caf8aeab339b43e82edb723630704bdd506ac4a5fa234820c72e569f9db';
export const CHECKPOINT_RECOVERY_SOURCE_A=Object.freeze({"workflow/INTEGRATION_RUNBOOK.md":"315b0a767e08124e5063fb3ac8569b037d83c9a9fb95dc5bbf42665a7c98ce3d","workflow/adapters.py":"ffc057d847a9d615d5e70a8a336f7ef554e3193cca50f508f07e3f0ff0b22c94","workflow/agent_guard.py":"2e7b66b7993924148f19321be3611293dcda7cde8398e1b7fbba11a3926a5058","workflow/capabilities.py":"59202c476fa2ca43a380eea0e424f4c2a332fb2cc21abf4916432f0d9f24ba63","workflow/checkpoint.py":"edcfb315c18886c70c061db59b2be0142f8a77e56b7b69c6a6d7c7b266d0f007","workflow/cli.py":"89d4a41d530aad9272c3a0a8da9dda42a43ee5de348836edb8d66a7ee73b0e1a","workflow/definitions.py":"048b3925d65918ebab98324c319cb0497fabd64e7b7c6c0ced75aa5ebf223f23","workflow/impact.py":"feff2e1f98ad56f64a63d7465dfdf24b9f095a2bb23145bfcc868b41a8914bf0","workflow/integration.py":"6a1d0fa6108a8b2c2e6cccc28a8c217c6c5c20c2c895bc0aedff953085b51ab4","workflow/learning.py":"80307f7e0a2eb98877ee9f485ac74423f60e25f613f899bcbc2072cc86fafae4","workflow/legacy_diagnostics.py":"558af9d0f7c180179eb7a2942a286689ef55b4985b1aeb4ec16d868bcdbb656a","workflow/requests.py":"0c82bd2ee5056adba6b494eab830bb065cbd8e3386b14b2c22e299fa3e5ae110","workflow/runner.py":"a34c38fc2e0ed315e93171e8933a75856435e81356201b19a385ee166dacd9fd","workflow/runtime.py":"483a221e0b3958806fc8e1e0641d7cd3ffa3aeacb578521dde92383a8377a0d6","workflow/store.py":"a716c9d3c33b665ea3afee3b79dbcb7bf7ef200796466f09ccdd3ea512b1d083","workflow/team.py":"cff781946dbb1538df54ff6de4c12bd547062cfe6af0a0ffdec294ecb0f8c48b","workflow/team_migration.py":"07536c89f8632c417c3e65eb38a3c61ad7f5c9edcc3e306da57e515586f55838","workflow/team_transport.py":"769abf9a03a42ba71d5cccb2f98e4fda798657bcaace7811bd0bd9afe3b71def","workflow/test_checkpoint.py":"38d84952b944813ee09f82eb7d4d8e221326bab2aa989051e0af3ba9a1a69b71","workflow/test_checkpoint_definition.py":"782438720b80b54313007eb987fc89e65f4faf3a643bb611d81fbedd8269f88f","workflow/test_checkpoint_runtime.py":"6911fff575a0b858d565192e9e7593d52c691b4f07db2a60ab7f53039533e714","workflow/views.py":"fd8c2367b56b325753e8fee50a1947ca47fb3d92a526f5f3210be489eb4dae3b"});
const CP_ORIGIN_SEED='6ef587967d4761c27741c540d3320200dd64adb1c2ed3479bd1e2a9092aaad1e';
const CP_PRIMARY='W-MATH-QF01-FULL-RELEASE-P035-20261115';
const CP_TECHNICAL_PATHS=Object.freeze(['.github/workflows/qf01-publisher-g3.yml','tools/release/qf01-publish-contract.json','tools/release/qf01-publish-check.mjs','tools/release/qf01-publish-check.test.mjs','tools/release/qf01-retained-adapters.mjs','tools/release/qf01-retained-adapters.test.mjs','tools/release/qf01-browser.mjs'].sort());
const cpPlain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
function cpData(x,seen=new Set(),depth=0){assert.ok(depth<512,'CHECKPOINT_JSON_DEPTH');if(x===null||typeof x==='string'||typeof x==='boolean')return;if(typeof x==='number'){assert.ok(Number.isFinite(x),'CHECKPOINT_NONFINITE_NUMBER');return;}assert.ok(Array.isArray(x)||cpPlain(x),'CHECKPOINT_JSON_DATA_ONLY');assert.ok(!seen.has(x),'CHECKPOINT_JSON_CYCLE');seen.add(x);for(const key of Object.keys(x)){assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(x,key),'value'),'CHECKPOINT_NO_ACCESSOR');cpData(x[key],seen,depth+1);}seen.delete(x);}
function cpHash(value,label){assert.match(value??'',/^[a-f0-9]{64}$/,label);return value;}

export function assertCheckpointContract(c){
 assert.equal(c?.authorityVariant,CHECKPOINT_VARIANT,'CHECKPOINT_EXPLICIT_VARIANT_REQUIRED');
 validateCheckpointPinHashes(c,CHECKPOINT_PINS);
 validateCheckpointBinding(c);
 return c;
}

export function normalizeCheckpointServiceMap(nativeMap){
 cpData(nativeMap);assert.ok(cpPlain(nativeMap));const mapped={},folded=new Set();
 for(const [name,value]of Object.entries(nativeMap)){const normalized=name.replaceAll('\\','/');relative(normalized);assert.ok(!normalized.includes('\\')&&!normalized.includes(':')&&!normalized.includes('\0')&&!path.win32.isAbsolute(normalized),'CHECKPOINT_NATIVE_RELATIVE_PATH');cpHash(value,'CHECKPOINT_SERVICE_FILE_HASH');assert.ok(!Object.hasOwn(mapped,normalized)&&!folded.has(normalized.toLowerCase()),'CHECKPOINT_SERVICE_PATH_COLLISION');folded.add(normalized.toLowerCase());mapped[normalized]=value;}
 return mapped;
}
export function validateCheckpointPlatformServiceBinding(core){
 cpData(core);assert.ok(cpPlain(core),'CHECKPOINT_CORE_REQUIRED');
 cpHash(core.definitionHash,'CHECKPOINT_CURRENT_DEFINITION_REQUIRED');cpHash(core.implementationHash,'CHECKPOINT_CURRENT_NATIVE_SERVICE_REQUIRED');
 assert.ok(cpPlain(core.nativeServiceFiles)&&cpPlain(core.serviceFiles),'CHECKPOINT_BOTH_SERVICE_MAPS_REQUIRED');
 const mapped=normalizeCheckpointServiceMap(core.nativeServiceFiles);
 assert.deepEqual(mapped,core.serviceFiles,'CHECKPOINT_NATIVE_POSIX_SERVICE_BIJECTION');
 assert.equal(nativeDigest({workflow:core.definitionHash,services:core.nativeServiceFiles}),core.implementationHash,'CHECKPOINT_NATIVE_SERVICE_HASH');
 assert.equal(nativeDigest({workflow:core.definitionHash,services:core.serviceFiles}),core.canonicalImplementationHash,'CHECKPOINT_CANONICAL_SERVICE_HASH');
 const platform=core.platformServiceBinding;assert.ok(cpPlain(platform),'CHECKPOINT_PLATFORM_BINDING_REQUIRED');
 assert.equal(platform.schemaVersion,'qf01-checkpoint-platform-service-binding/1');assert.equal(platform.nativeManifestEncoding,'windows-relative-path/1');assert.equal(platform.canonicalManifestEncoding,'posix-relative-path/1');
 assert.equal(platform.nativeManifestSHA256,nativeDigest(core.nativeServiceFiles));assert.equal(platform.canonicalManifestSHA256,nativeDigest(core.serviceFiles));
 assert.equal(platform.nativePlatform,'win32');assert.equal(platform.producerPlatform,'linux');
 assert.equal(platform.nativeImplementationHash,core.implementationHash);assert.equal(platform.canonicalImplementationHash,core.canonicalImplementationHash);
 return{nativeImplementationHash:core.implementationHash,canonicalImplementationHash:core.canonicalImplementationHash,files:Object.keys(mapped).length,nativeAndProducerHashesIdentical:core.implementationHash===core.canonicalImplementationHash};
}

export function validateCheckpointBinding(c){
 cpData(c);assert.equal(c.authorityVariant,CHECKPOINT_VARIANT);assert.equal(c.schemaVersion,'qf01-publisher/1');
 const a=c.checkpointAuthority;assert.ok(cpPlain(a),'CHECKPOINT_BINDING_REQUIRED');assert.equal(a.schemaVersion,'qf01-checkpoint-publisher-binding/1');
 assert.equal(c.checkpointBrowserAdapterSHA256,CHECKPOINT_BROWSER_ADAPTER_SHA256);assert.equal(checkpointBrowserAdapterSHA256(),c.checkpointBrowserAdapterSHA256,'CHECKPOINT_BROWSER_ADAPTER_SOURCE_BYTES');
 assert.equal(a.adoptionProposalSHA256,CHECKPOINT_ADOPTION_SHA256);assert.equal(a.originContractSHA256,CHECKPOINT_ORIGIN_CONTRACT_SHA256);
 assert.deepEqual(a.originSeed.anchor,CHECKPOINT_ORIGIN_ANCHOR);assert.equal(a.originSeed.baseStateSHA256,CP_ORIGIN_STATE);
 assert.equal(a.originSeed.blobRef.blobSHA,'ccb58fd71a927953093a567dc9732d6730fdda12');
 assert.equal(a.originSeed.blobRef.blobSHA256,'14586a74f6465dab9051c766cbed26e1f3a1b0cbcef657c8e9fae8fdc42a63c6');
 assert.equal(a.originSeed.blobRef.expandedSHA256,CP_ORIGIN_SEED);
 assert.equal(a.recoveryWork,CHECKPOINT_RECOVERY_WORK);assert.equal(a.publisherWork,CHECKPOINT_PUBLISHER_WORK);
 const core=a.core;assert.match(core.sourceSHA??'',/^[a-f0-9]{40}$/);assert.equal(core.coreSHA,core.sourceSHA);assert.match(core.treeSHA??'',/^[a-f0-9]{40}$/);
 validateCheckpointPlatformServiceBinding(core);
 for(const name of ['workflowFiles','serviceFiles','appFiles']){assert.ok(cpPlain(core[name])&&Object.keys(core[name]).length,'CHECKPOINT_FULL_MAP '+name);for(const [p,h]of Object.entries(core[name])){relative(p);cpHash(h,'CHECKPOINT_FILE_HASH');}}
 assert.equal(Object.keys(core.workflowFiles).length,47);assert.equal(Object.keys(core.serviceFiles).length,396);assert.equal(Object.keys(core.appFiles).length,401);for(const[name,key]of [['workflowFiles','workflow'],['serviceFiles','service'],['nativeServiceFiles','nativeService'],['appFiles','app']])assert.equal(nativeDigest(core[name]),core.mapsSHA256[key],'CHECKPOINT_FULL_MAP_DIGEST '+name);
 assert.ok(cpPlain(core.git32Diff));assert.equal(core.git32Diff.coreBaselineSHA,'9ee19f65d39b3e639857c809ada50a01c8a7c322');assert.equal(core.git32Diff.baselineCandidateSHA,R3_MATERIAL_SOURCE);assert.equal(core.git32Diff.repository,'rrikunagasige-dot/kyotsu-step-web');assert.equal(core.git32Diff.repositoryId,1391122224);
 assert.equal(core.git32Diff.candidateSHA,core.sourceSHA);assert.equal(core.git32Diff.treeSHA,core.treeSHA);
 assert.ok(Array.isArray(core.git32Diff.allChangedPaths)&&new Set(core.git32Diff.allChangedPaths).size===core.git32Diff.allChangedPaths.length&&core.git32Diff.allChangedPaths.length>=32);for(const p of core.git32Diff.allChangedPaths)relative(p);
 assert.deepEqual(Object.keys(core.git32Diff.repairs).sort(),Object.keys(CP_REPAIRS).sort());for(const[p,row]of Object.entries(core.git32Diff.repairs)){assert.equal(row.afterSHA256,CP_REPAIRS[p]);cpHash(row.beforeSHA256);for(const key of ['beforeGitBlobSHA','afterGitBlobSHA'])assert.match(row[key],/^[a-f0-9]{40}$/);}
 const repair=core.git32Diff.nearbyRepair??null,math=core.git32Diff.mathRenderingRepair??null,mixed=core.git32Diff.mixedInlineRepair??null;validateProductRepairGitProof(core.git32Diff,math,mixed);const effective=mixed??math??repair;if(effective){assert.equal(effective.candidateAfterSHA,core.sourceSHA);assert.equal(effective.definitionHash,core.definitionHash);assert.equal(effective.implementationHash,core.implementationHash);for(const[p,h]of Object.entries({...CP_REPAIRS,...effective.afterRepair}))assert.equal(core.appFiles[p],h,'D03_D04_CURRENT_APP_BINDING');}
 assert.equal(c.sourceSHA,core.sourceSHA);assert.equal(c.technicalWork,CHECKPOINT_PUBLISHER_WORK);assert.deepEqual([...c.technicalPaths].sort(),CP_TECHNICAL_PATHS);assert.deepEqual([...c.newPublisherPaths].sort(),CP_TECHNICAL_PATHS);
 assert.equal(c.qf01.revision,3);assert.equal(c.qf01.activeJudgments,35);assert.equal(c.qf01.canonicalBlocks,134);assert.equal(c.qf01.wrongValues,70);assert.deepEqual(c.expectedWidths,[320,390,430,1440]);
 assert.equal(c.publicBase,'https://rrikunagasige-dot.github.io/kyotsu-step-web/');assert.equal(c.basePath,'/kyotsu-step-web/');assert.equal(c.storageKey,'kyotsu-step-gate3-math-20261023');
 const exported=a.currentExport;assert.equal(exported.schemaVersion,'qf01-checkpoint-post-r06-export/1');
 assert.ok(exported.anchor&&Number.isSafeInteger(exported.anchor.events)&&exported.anchor.events>CHECKPOINT_ORIGIN_ANCHOR.events,'CHECKPOINT_ACTUAL_CURRENT_ANCHOR_REQUIRED');cpHash(exported.anchor.head);
 cpHash(exported.stateSHA256,'CHECKPOINT_ACTUAL_CURRENT_STATE_REQUIRED');cpHash(exported.objectsSHA256,'CHECKPOINT_ACTUAL_CURRENT_OBJECTS_REQUIRED');assert.ok(exported.descriptor,'CHECKPOINT_ACTUAL_CURRENT_DESCRIPTOR_REQUIRED');
 const current=c.currentNativeAuthority;assert.equal(current.work,CP_PRIMARY);assert.equal(current.sourceSHA,core.sourceSHA);assert.equal(current.definitionHash,core.definitionHash);assert.equal(current.implementationHash,core.implementationHash);
 assert.deepEqual(current.anchor,exported.anchor);assert.equal(current.baseStateSHA256,exported.stateSHA256);assert.equal(current.compiledIRHash,R3_COMPILED_IR);assert.equal(current.compiledPresentationHash,R3_COMPILED_PRESENTATION);
 return a;
}

export function validateCheckpointSuffixChain(events,{anchor=CHECKPOINT_ORIGIN_ANCHOR,knownPrefixEvents=[]}={}){
 cpData(events);assert.ok(Array.isArray(events));assert.deepEqual(anchor,CHECKPOINT_ORIGIN_ANCHOR);
 const ids=new Set();for(const e of knownPrefixEvents){assert.ok(e.seq<=anchor.events);const body=nativeJSONClone(e);delete body.hash;assert.equal(nativeDigest(body),e.hash);assert.ok(!ids.has(e.id));ids.add(e.id);}
 let seq=anchor.events,previous=anchor.head;for(const event of events){
  assert.ok(cpPlain(event));assert.deepEqual(Object.keys(event).sort(),['hash','id','kind','payload','previous','seq','time','work']);
  assert.ok(Number.isSafeInteger(event.seq)&&event.seq===++seq,'CHECKPOINT_CONTIGUOUS_GLOBAL_SEQUENCE');assert.equal(event.previous,previous,'CHECKPOINT_GLOBAL_PREVIOUS');
  assert.match(event.id??'',/^[A-Za-z0-9_-]{1,128}$/);assert.ok(!ids.has(event.id),'CHECKPOINT_DUPLICATE_KNOWN_EVENT_ID');ids.add(event.id);
  assert.ok(typeof event.time==='number'&&Number.isFinite(event.time)&&event.time>=0);assert.ok(typeof event.kind==='string'&&event.kind&&typeof event.work==='string'&&event.work&&cpPlain(event.payload));
  cpHash(event.hash);const body=nativeJSONClone(event);delete body.hash;assert.equal(nativeDigest(body),event.hash,'CHECKPOINT_GLOBAL_EVENT_HASH');previous=event.hash;
 }
 return{anchor:{events:seq,head:previous},events:nativeJSONClone(events),prefixCoverage:'INCOMPLETE',semanticValidityVerified:false};
}

function cpCleanState(s){const out=nativeJSONClone(s);delete out._nodes;delete out._status_cache;return out;}
export function validateInformedTechnicalCandidate({event,state,primary,opened,events,get,activeCore,activeImplementationHash,checkpointEpoch}){
 assert.equal(event.work,CHECKPOINT_RECOVERY_WORK);assert.deepEqual(Object.keys(event.payload).sort(),['proof','proofRef']);const p=event.payload.proof;assert.equal(event.payload.proofRef,nativeDigest(p));assert.deepEqual(get(event.payload.proofRef),p);assert.deepEqual(Object.keys(p).sort(),['schemaVersion','work','parentWork','methodAuthorityRef','proposalSHA256','checkpointEpoch','expectedHead','planSHA256','originalSourceSHA','sourceManifestSHA256','originalSnapshotRef','previousCandidateSHA','previousCandidateManifestSHA256','candidateSHA','candidateManifest','core','implementationHash','gitProof','verificationRefs','resultDispositions','writesExecuted','oldResultsTransferred'].sort());assert.equal(p.schemaVersion,'qf01-informed-technical-candidate-proof/1');assert.equal(p.work,CHECKPOINT_RECOVERY_WORK);assert.equal(p.parentWork,CP_PRIMARY);const context=currentProductRepairContext(primary),repair=context.nearbyRepair,math=context.mathRenderingRepair,mixed=context.mixedInlineRepair,layout=context.inlineLayoutRepair,font=context.exampleMarkerFontRepair,ownerProposal=context.ownerProposalSHA256;assert.equal(p.proposalSHA256,ownerProposal);assert.equal(p.expectedHead,event.previous);assert.equal(p.checkpointEpoch,checkpointEpoch);assert.equal(p.writesExecuted,false);assert.equal(p.oldResultsTransferred,false);
 assert.ok(primary.informed_review_method&&!primary.informed_review_method.revoked);assert.equal(p.methodAuthorityRef,primary.informed_review_method.authorityRef);assert.equal(p.candidateSHA,primary.candidate_sha);assert.deepEqual(p.core,activeCore);assert.equal(p.implementationHash,activeImplementationHash);assert.equal(state.definition_hash,activeCore.definitionHash);assert.deepEqual(state.claims,{});assert.deepEqual(primary.claims,{});assert.equal(state.paused,false);assert.equal(primary.paused,false);for(const row of Object.values(state.patches))assert.ok(row.completed);for(const row of Object.values(state.external))assert.ok(row.outcome);
 assert.equal(state.plan.work_id,CHECKPOINT_RECOVERY_WORK);assert.equal(state.plan.profile,'technical');assert.equal(state.plan.parent_work,CP_PRIMARY);assert.ok(!state.plan.workflow_version&&!state.plan.simulation);
 const initial=opened.payload.plan;assert.equal(initial.source_sha,CHECKPOINT_SOURCE);assert.deepEqual(initial.source_manifest,CHECKPOINT_RECOVERY_SOURCE_A);for(const key of ['source_sha','source_manifest','rules','scope'])assert.deepEqual(state.plan[key],initial[key]);validateProductOwnerProtection(state.plan.protected_manifest,initial.protected_manifest,repair,math,mixed);assert.equal(state.plan.proposal.hash,ownerProposal);assert.equal(p.planSHA256,nativeDigest(state.plan));assert.equal(p.originalSourceSHA,CHECKPOINT_SOURCE);assert.equal(p.sourceManifestSHA256,nativeDigest(initial.source_manifest));assert.equal(p.originalSnapshotRef,opened.payload.original_snapshot);const snapshot=get(p.originalSnapshotRef);assert.equal(snapshot.source_sha,CHECKPOINT_SOURCE);assert.deepEqual(Object.keys(snapshot.files_hex).sort(),Object.keys(CHECKPOINT_RECOVERY_SOURCE_A).sort());for(const[name,hex]of Object.entries(snapshot.files_hex)){assert.ok(typeof hex==='string'&&hex.length%2===0&&!/[^0-9a-f]/.test(hex));const bytes=Buffer.from(hex,'hex');assert.equal(bytes.toString('hex'),hex);assert.equal(sha(bytes),CHECKPOINT_RECOVERY_SOURCE_A[name],'D02_ORIGINAL_A22_SNAPSHOT_BYTES');}
 if(repair){const prior=state.informed_technical_candidate_reconciliation;assert.ok(prior&&prior.proofRef===nativeDigest(prior.proof));assert.deepEqual(get(prior.proofRef),prior.proof);assert.ok(events.some(e=>e.seq<event.seq&&e.work===CHECKPOINT_RECOVERY_WORK&&e.kind==='informed_technical_candidate_reconciled'&&canonical(e.payload)===canonical(prior)),'D03_ACTUAL_PREVIOUS_OWNER_RECONCILIATION');assert.equal(prior.proof.candidateSHA,state.candidate_sha);assert.deepEqual(prior.proof.candidateManifest,state.candidate_manifest);}else{assert.equal(state.candidate_sha,CHECKPOINT_SOURCE);assert.deepEqual(state.candidate_manifest,CHECKPOINT_RECOVERY_SOURCE_A);}assert.equal(p.previousCandidateSHA,state.candidate_sha);assert.equal(p.previousCandidateManifestSHA256,nativeDigest(state.candidate_manifest));assert.deepEqual(Object.keys(p.candidateManifest).sort(),Object.keys(CHECKPOINT_RECOVERY_SOURCE_A).sort());const allowed=new Set(['team.py','integration.py','runtime.py','checkpoint.py','cli.py','adapters.py','team_transport.py','definitions.py','test_checkpoint.py','test_checkpoint_runtime.py','test_checkpoint_definition.py','INTEGRATION_RUNBOOK.md'].map(x=>'workflow/'+x));for(const[name,h]of Object.entries(p.candidateManifest)){cpHash(h);if(h!==state.candidate_manifest[name])assert.ok((repair?new Set(NEARBY_CORE_PATHS):allowed).has(name),'D02_OWNER_DIFF_OUTSIDE_ADOPTED_SCOPE');if(Object.hasOwn(activeCore.files,name.slice('workflow/'.length)))assert.equal(h,activeCore.files[name.slice('workflow/'.length)]);}
 const git=p.gitProof;assert.deepEqual(Object.keys(git).sort(),['schemaVersion','previousCandidateSHA','retainedManifestSHA256','currentMaterialGitProof'].sort());assert.equal(git.schemaVersion,'qf01-informed-technical-git-proof/1');assert.equal(git.previousCandidateSHA,state.candidate_sha);assert.equal(git.retainedManifestSHA256,nativeDigest(state.candidate_manifest));const material=git.currentMaterialGitProof;assert.equal(material.repository,'rrikunagasige-dot/kyotsu-step-web');assert.equal(material.repositoryId,1391122224);assert.equal(material.candidateSHA,p.candidateSHA);assert.equal(material.baselineCandidateSHA,R3_MATERIAL_SOURCE);assert.equal(material.coreBaselineSHA,'9ee19f65d39b3e639857c809ada50a01c8a7c322');assert.equal(material.reviewMethodCoreBaselineSHA,CHECKPOINT_SOURCE);assert.ok(Array.isArray(material.reviewMethodCoreChangedPaths)&&material.reviewMethodCoreChangedPaths.every(name=>allowed.has(name)));assert.match(material.treeSHA??'',/^[a-f0-9]{40}$/);cpHash(material.productTreeSHA256);validateProductRepairGitProof(material,math,mixed);assert.deepEqual(material.exampleMarkerFontRepair??null,font);
 const users=events.filter(e=>e.seq<event.seq&&e.work===CHECKPOINT_RECOVERY_WORK&&e.kind==='user').map(e=>e.payload);assert.ok(users.some(u=>u.reply_to===CHECKPOINT_ADOPTION_SHA256&&u.verification_level==='conversation_transcribed'&&u.source_ref?.includes('call_d1c88a5dde794be288a201a5ea8de0cc')),'D02_PRESERVE_ACTUAL_1D_OWNER_ADOPTION');const adoption=users.findLast(u=>u.intent==='approve_proposal'&&u.proposal_hash===ownerProposal&&canonical(u.scope)===canonical(state.plan.scope));assert.ok(adoption);assert.equal(adoption.reply_to,ownerProposal);assert.equal(adoption.quote,font?font.quote:layout?INLINE_LAYOUT_QUOTE:mixed?MIXED_INLINE_QUOTE:math?MATH_RENDERING_QUOTE:repair?NEARBY_REPAIR_QUOTE:'限定D02案を採用して進める');assert.equal(adoption.source_ref,font?font.source_ref:layout?INLINE_LAYOUT_CALL:mixed?MIXED_INLINE_CALL:math?MATH_RENDERING_CALL:repair?NEARBY_REPAIR_CALL:'request_user_input_async/call_27be7afbeef843249d088b530a5701b7');assert.equal(adoption.verification_level,'conversation_transcribed');assert.deepEqual(state.users[adoption.id],adoption);
 if(mixed){const originalD04=users.find(u=>u.intent==='approve_proposal'&&u.reply_to===MATH_RENDERING_PROPOSAL_SHA256&&u.proposal_hash===MATH_RENDERING_PROPOSAL_SHA256&&u.quote===MATH_RENDERING_QUOTE&&u.source_ref===MATH_RENDERING_CALL&&u.verification_level==='conversation_transcribed');assert.ok(originalD04,'D05_PRESERVE_ACTUAL_D04_OWNER_ADOPTION');assert.deepEqual(state.users[originalD04.id],originalD04);}
 if(math){const originalD03=users.find(u=>u.intent==='approve_proposal'&&u.reply_to===NEARBY_REPAIR_PROPOSAL_SHA256&&u.proposal_hash===NEARBY_REPAIR_PROPOSAL_SHA256&&u.quote===NEARBY_REPAIR_QUOTE&&u.source_ref===NEARBY_REPAIR_CALL&&u.verification_level==='conversation_transcribed');assert.ok(originalD03,'D04_PRESERVE_ACTUAL_D03_OWNER_ADOPTION');assert.deepEqual(state.users[originalD03.id],originalD03);}
 assert.ok(Array.isArray(p.verificationRefs)&&p.verificationRefs.length&&new Set(p.verificationRefs).size===p.verificationRefs.length);for(const ref of p.verificationRefs){assert.ok(state.evidence[ref]&&state.evidence[ref].verification_level!=='simulation');assert.ok(events.some(e=>e.seq<event.seq&&e.work===CHECKPOINT_RECOVERY_WORK&&e.kind==='evidence'&&canonical(e.payload)===canonical(state.evidence[ref])));}
 assert.equal(p.resultDispositions.length,Object.keys(state.results).length);const seen=new Set();for(const row of p.resultDispositions){assert.ok(!seen.has(row.node));seen.add(row.node);assert.equal(row.artifact,state.results[row.node]?.artifact);assert.equal(row.oldInputHash,state.results[row.node]?.input_hash);assert.equal(row.disposition,'REVERIFY_CURRENT_D02_CANDIDATE');assert.ok(row.reason?.trim());}return p;
}
function cpOpened(plan,definition){return{plan:nativeJSONClone(plan),definition_hash:definition,claims:{},results:{},evidence:{},users:{},issues:{},paused:false,candidate_sha:plan.source_sha,candidate_manifest:nativeJSONClone(plan.source_manifest),revised:false,external:{},patches:{},closed:null,block_contexts:{},release_versions:Object.fromEntries((plan.release_units??[]).map(u=>[u.id,plan.source_sha]))};}
export function informedReviewAuthorHistory(history){
 const t=newTeamProjection(history),authors=new Map(),add=(block,claim,facet,refs)=>{const key=JSON.stringify([block??null,claim,facet]);if(!authors.has(key))authors.set(key,new Set());for(const ref of refs)authors.get(key).add(ref);};
 for(const row of t.authors)add(row.block,row.claimRef,row.facet,[row.performerRef]);for(const reg of t.registered.values())for(const row of reg.packet.authorHistory??[])add(Object.hasOwn(row,'block')?row.block:reg.assignment.block,row.claimRef,row.facet,row.semanticContributorRefs);
 return [...authors].map(([key,refs])=>{const[block,claim,facet]=JSON.parse(key);return[block===null?'None':String(block),claim,facet,[...refs].sort()];}).sort((a,b)=>{for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;return 0;});
}
export function informedReviewAuthorHistoryHash(state,history){
 const authors=new Map(),add=(claim,facet,refs)=>{const key=JSON.stringify([claim,facet]);if(!authors.has(key))authors.set(key,new Set());for(const ref of refs)authors.get(key).add(ref);};for(const[,claim,facet,refs]of informedReviewAuthorHistory(history))add(claim,facet,refs);for(const row of state.informed_review_method.authority.authorMatrix)add(row.claimRef,row.facet,row.semanticContributorRefs);
 return nativeDigest([...authors].map(([key,refs])=>[...JSON.parse(key),[...refs].sort()]).sort((a,b)=>{for(let i=0;i<2;i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;return 0;}));
}
export function informedReviewInputBinding(state,node){const method=state.informed_review_method;return state.plan?.work_id===CP_PRIMARY&&INFORMED_REVIEW_NODES.includes(node.id)&&method?{authorityRef:method.authorityRef,revoked:method.revoked??false,currentSourceSHA:state.candidate_sha,candidateManifestSHA256:nativeDigest(state.candidate_manifest)}:null;}
function informedEvidence(state,refs,{current=false}={}){assert.ok(Array.isArray(refs)&&refs.length&&new Set(refs).size===refs.length,'D02_REGISTERED_EVIDENCE_REQUIRED');let matched=false;for(const ref of refs){const ev=state.evidence[ref];assert.ok(ev&&ev.verification_level!=='simulation','D02_REAL_REGISTERED_EVIDENCE');const d=ev.data??{};if(current){if(['check','ci','app','capture','local_capture'].includes(ev.kind)){assert.equal(d.source_sha??d.head_sha,state.candidate_sha);matched=true;}else if(ev.kind==='file'){assert.equal(d.sha256,state.candidate_manifest[d.path]);cpHash(d.sha256);matched=true;}else if(ev.kind==='screenshot'){const capture=state.evidence[d.capture_ref];assert.ok(['capture','local_capture'].includes(capture?.kind));assert.equal(capture.data.source_sha,state.candidate_sha);cpHash(d.sha256);matched=true;}}}if(current)assert.ok(matched,'D02_CURRENT_TARGET_EVIDENCE_REQUIRED');}
export function validateInformedReviewAuthority({state,originState,body,authorityRef,event,get,history}){
 cpData(body);assert.equal(body.schemaVersion,'qf01-informed-rereview-authority/1');assert.equal(body.method,'qf01-informed-rereview/1');assert.equal(body.proposalSHA256,INFORMED_REVIEW_PROPOSAL_SHA256);assert.equal(body.work,CP_PRIMARY);assert.equal(body.checkpointEpoch,event.checkpointEpoch??state.checkpoint_definition_migration?.checkpointEpoch);assert.equal(body.expectedHead,event.previous,'D02_ADOPTION_PREVIOUS_HEAD');assert.equal(nativeDigest(body),authorityRef);assert.deepEqual(get(authorityRef),body);
 assert.deepEqual(body.adoption,{quote:'限定D02案を採用して進める',source_ref:'request_user_input_async/call_27be7afbeef843249d088b530a5701b7',verification_level:'conversation_transcribed'});assert.deepEqual(state.plan,originState.plan);assert.equal(body.originalPlanSHA256,nativeDigest(originState.plan));assert.equal(body.originalUsersSHA256,nativeDigest(originState.users));for(const[id,u]of Object.entries(originState.users))assert.deepEqual(state.users[id],u);
 assert.equal(body.originalContractSHA256,CHECKPOINT_ORIGIN_CONTRACT_SHA256);assert.deepEqual(body.originalAnchor,CHECKPOINT_ORIGIN_ANCHOR);assert.equal(body.originalSourceSHA,originState.plan.source_sha);assert.equal(body.currentSourceSHA,state.candidate_sha);assert.equal(body.candidateManifestSHA256,nativeDigest(state.candidate_manifest));assert.equal(body.definitionHash,state.definition_hash);assert.equal(body.core.definitionHash,body.definitionHash);assert.equal(Object.keys(body.core.files).length,24);cpHash(body.implementationHash);assert.deepEqual(body.reviewerRefs,INFORMED_REVIEWERS);assert.deepEqual(body.nodeIDs,INFORMED_REVIEW_NODES);assert.deepEqual(body.historicalFirstPassRefs,INFORMED_FIRST_PASS_REFS);
 for(const ref of INFORMED_FIRST_PASS_REFS){const first=get(ref);assert.equal(first.authorMetadataReleased,false);assert.deepEqual(first.originalReport,get(first.reportCaptureRef).rawResult);}
 for(const key of ['independent','sourceFirst','firstPass'])assert.equal(body[key],false);assert.equal(body.globalQueueCoverage,'UNKNOWN');const keys=['teaching|design','layout|render','implemented-visible|render','integrated-release|render'];assert.equal(body.authorMatrix.length,4);assert.deepEqual(body.authorMatrix.map(r=>r.claimRef+'|'+r.facet).sort(),keys.sort());
 const known=informedReviewAuthorHistory(history);for(const row of body.authorMatrix){assert.ok(row.basis&&Array.isArray(row.semanticContributorRefs)&&row.semanticContributorRefs.length&&new Set(row.semanticContributorRefs).size===row.semanticContributorRefs.length);const required=new Set(known.filter(([,claim,facet])=>facet===row.facet&&(facet==='render'||claim===row.claimRef)).flatMap(r=>r[3]));if(row.facet==='render')for(const ref of ['/root',...INFORMED_REVIEWERS])required.add(ref);for(const ref of required)assert.ok(row.semanticContributorRefs.includes(ref),'D02_DISCLOSED_AUTHOR_CANNOT_DISAPPEAR');}informedEvidence(state,body.evidenceRefs);const context=currentProductRepairContext(state),repair=context.nearbyRepair,math=context.mathRenderingRepair,mixed=context.mixedInlineRepair,layout=context.inlineLayoutRepair;if(repair){assert.ok(body.evidenceRefs.includes(repair.evidenceRef),'D03_METHOD_MUST_CITE_SUPPLEMENT');assert.equal(body.implementationHash,(mixed??math??repair).implementationHash);}if(math)assert.ok(body.evidenceRefs.includes(math.evidenceRef),'D04_METHOD_MUST_CITE_SUPPLEMENT');if(mixed)assert.ok(body.evidenceRefs.includes(mixed.evidenceRef),'D05_METHOD_MUST_CITE_SUPPLEMENT');if(layout)assert.ok(body.evidenceRefs.includes(layout.evidenceRef),'D06_METHOD_MUST_CITE_SUPPLEMENT');if(context.exampleMarkerFontRepair)assert.ok(body.evidenceRefs.includes(context.exampleMarkerFontRepair.evidenceRef),'D07_METHOD_MUST_CITE_SUPPLEMENT');return body;
}
const CP_REPAIRS=Object.freeze({
 'src/components/textbook/GuidedMathReadingFlow.tsx':'8e07c4fd4d67b43c1de2209296c85f2a8c7852b181d819ee13f579531c34f818',
 'src/components/textbook/guided-math-reading.css':'ca65220a401bcff9c325fe8e7f25c0be3306511092a5a6f9cb52df3f581383a8',
 'src/components/textbook/QF01ReadingRevision3.test.tsx':'fae8664194de2344533ead564fe190be46c86b2424d3e0f9bfd4b95a41fa36d0',
 'src/domain/transformationReading.ts':'3f81a3852d477b9da6d34f18f79442dbfcebbe1b4561e6b83af64e4669957774',
 'src/domain/readingSourceViews.test.ts':'7a2916a7afc966e7bf6b2b79769e7f751931c0630140acfe547a9ade539b5b9c'});

export const NEARBY_REPAIR_PROPOSAL_SHA256='6e072c442c602947169f63bc5711e559377e685a5adffa872eccf5b56f3332cf';
export const NEARBY_REPAIR_PROPOSAL_PATH='work/items/'+CHECKPOINT_RECOVERY_WORK+'/NEARBY_VISIBILITY_PROPOSAL_D03.md';
export const NEARBY_REPAIR_BASELINE='247cb09b1d852d4e4fa469b3d74fb29bee053c53';
export const NEARBY_REPAIR_FINDING='QF01-B-NEARBY-VISIBLE-SOURCE-DUPLICATE-20261123';
export const NEARBY_REPAIR_EVIDENCE='E-QF01-B-OPEN-NEARBY-FINDING-20261123';
export const NEARBY_REPAIR_PRODUCT_PATHS=Object.freeze(['src/components/textbook/GuidedMathReadingFlow.tsx','src/components/textbook/QF01ReadingRevision3.test.tsx']);
const NEARBY_REPAIR_QUOTE='D03案V2を採用し、記載範囲の公開反映とCIも許可する';
const NEARBY_REPAIR_CALL='request_user_input_async/call_d8bca8dac40a458ca60d5346bbd6e8d5';
const NEARBY_CORE_PATHS=Object.freeze(['checkpoint.py','adapters.py','runtime.py','team.py','cli.py','integration.py','definitions.py','test_checkpoint.py','test_checkpoint_runtime.py','test_checkpoint_definition.py','INTEGRATION_RUNBOOK.md'].map(p=>'workflow/'+p));
const NEARBY_FIELDS=Object.freeze(['schemaVersion','proposalSHA256','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','baselineSourceSHA','candidateBeforeSHA','candidateAfterSHA','allowedProductPaths','beforeRepair','afterRepair','definitionHash','implementationHash','checkpointEpoch'].sort());
export function validateNearbyRepairRecord(record,{epoch}={}){
 cpData(record);assert.ok(cpPlain(record));assert.deepEqual(Object.keys(record).sort(),NEARBY_FIELDS,'D03_REPAIR_RECORD_FIELDS');
 assert.equal(record.schemaVersion,'qf01-nearby-visibility-supplement/1');assert.equal(record.proposalSHA256,NEARBY_REPAIR_PROPOSAL_SHA256);assert.equal(record.baselineSourceSHA,NEARBY_REPAIR_BASELINE);
 assert.equal(record.quote,NEARBY_REPAIR_QUOTE);assert.equal(record.source_ref,NEARBY_REPAIR_CALL);assert.equal(record.verification_level,'conversation_transcribed');
 for(const key of ['transcriptionSHA256','definitionHash','implementationHash','checkpointEpoch'])cpHash(record[key]);if(epoch!==undefined)assert.equal(record.checkpointEpoch,epoch);
 assert.match(record.evidenceRef??'',/^[A-Za-z0-9_-]{1,128}$/);for(const key of ['candidateBeforeSHA','candidateAfterSHA'])assert.match(record[key]??'',/^[a-f0-9]{40}$/);
 assert.notEqual(record.candidateAfterSHA,record.candidateBeforeSHA);assert.notEqual(record.candidateAfterSHA,NEARBY_REPAIR_BASELINE);
 assert.deepEqual(record.allowedProductPaths,NEARBY_REPAIR_PRODUCT_PATHS);const before=Object.fromEntries(NEARBY_REPAIR_PRODUCT_PATHS.map(p=>[p,CP_REPAIRS[p]]));assert.deepEqual(record.beforeRepair,before,'D03_EXACT_TWO_PATH_PREIMAGE');
 assert.deepEqual(Object.keys(record.afterRepair).sort(),Object.keys(before).sort());for(const h of Object.values(record.afterRepair))cpHash(h);assert.notDeepEqual(record.afterRepair,before);return record;
}
export function validateNearbyRepairContinuation(previous,current){
 validateNearbyRepairRecord(previous);validateNearbyRepairRecord(current);
 for(const key of ['proposalSHA256','baselineSourceSHA','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','beforeRepair','allowedProductPaths'])assert.deepEqual(current[key],previous[key],'D03_PRESERVED_SUPPLEMENTAL_ADOPTION');
 return current;
}
export function validateNearbyProposalGitEntry(entries,raw,working){
 assert.deepEqual(Object.keys(entries),[NEARBY_REPAIR_PROPOSAL_PATH],'D03_PROPOSAL_GIT_ENTRY_REQUIRED');const entry=entries[NEARBY_REPAIR_PROPOSAL_PATH];assert.deepEqual(Object.keys(entry).sort(),['blobSHA','mode']);assert.equal(entry.mode,'100644','D03_PROPOSAL_GIT_MODE');
 assert.ok(Buffer.isBuffer(raw)&&Buffer.isBuffer(working));assert.equal(sha(raw),NEARBY_REPAIR_PROPOSAL_SHA256,'D03_ACTUAL_PUBLIC_PROPOSAL_GIT_BYTES');assert.deepEqual(working,raw,'D03_PROPOSAL_WORKING_GIT_BYTES');assert.equal(createHash('sha1').update(Buffer.from(`blob ${raw.length}\0`)).update(raw).digest('hex'),entry.blobSHA,'D03_PROPOSAL_GIT_BLOB');return true;
}
function parseNearbyJSON(source){
 let i=0;const ws=()=>{while(/\s/.test(source[i]??'')&&i<source.length)i++;};
 function string(){const start=i++;for(;i<source.length;i++){if(source[i]==='\\'){i++;continue;}if(source[i]==='"'){i++;return JSON.parse(source.slice(start,i));}}throw Error('JSON_STRING');}
 function value(depth){assert.ok(depth<256,'JSON_DEPTH');ws();const ch=source[i];if(ch==='"'){string();return;}if(ch==='{'||ch==='['){i++;ws();const end=ch==='{'?'}':']',keys=new Set();if(source[i]===end){i++;return;}for(;;){ws();if(ch==='{'){assert.equal(source[i],'"');const key=string();assert.ok(!keys.has(key),'DUPLICATE_JSON_KEY');keys.add(key);ws();assert.equal(source[i++],':');}value(depth+1);ws();if(source[i]===end){i++;return;}assert.equal(source[i++],',');}}else{const start=i;while(i<source.length&&!/[\s,}\]]/.test(source[i]))i++;assert.ok(i>start);JSON.parse(source.slice(start,i));}}
 value(0);ws();assert.equal(i,source.length,'JSON_TRAILING');return JSON.parse(source);
}
// This exact historical file is transported only when its registered event exists.
export const R02_SUBMISSION_FAILURE_EVIDENCE='E-QF01-T438E-R02-SUBMISSION-FAILED-20261127';
export const R02_SUBMISSION_FAILURE_PATH='work/D06_T438E_R02_SUBMISSION_FAILED_20261127.json';
export const R02_SUBMISSION_FAILURE_SHA256='00c50868e85c29933d7414131eb10bde1e2d8ac49bd22b8dd51612b1e687c712';
const R02_SUBMISSION_FAILURE_NODE='R02_CAUSE@qf01-full-lesson';
export function checkpointR02SubmissionFailureFileEvents(events){
 const rows=events.filter(e=>e.kind==='evidence'&&e.payload?.id===R02_SUBMISSION_FAILURE_EVIDENCE);
 assert.ok(rows.length<=1,'R02_FAILED_FILE_UNIQUE_REGISTERED_EVENT');
 for(const e of rows){
  assert.equal(e.work,CP_PRIMARY,'R02_FAILED_FILE_PRIMARY');assert.equal(e.payload.kind,'file');
  assert.notEqual(e.payload.verification_level,'simulation');
  assert.deepEqual(Object.keys(e.payload.data).sort(),['path','sha256']);
  assert.equal(e.payload.data.path,R02_SUBMISSION_FAILURE_PATH,'R02_FAILED_FILE_FIXED_PATH');
  assert.equal(e.payload.data.sha256,R02_SUBMISSION_FAILURE_SHA256,'R02_FAILED_FILE_FIXED_RAW_SHA');
 }
 return rows;
}
export function validateCheckpointR02SubmissionFailureEvidence({state,event,fileEvidence,activeCore,activeImplementationHash,checkpointEpoch}){
 const rows=checkpointR02SubmissionFailureFileEvents([event]);assert.equal(rows.length,1);
 const hashed=nativeJSONClone(event),eventHash=hashed.hash;delete hashed.hash;
 assert.equal(nativeDigest(hashed),eventHash,'R02_FAILED_FILE_ENVELOPE_HASH');
 assert.ok(Number.isSafeInteger(event.seq)&&typeof event.time==='number'&&Number.isFinite(event.time));
 const fact=checkpointFileEvidence({evidence:{[R02_SUBMISSION_FAILURE_EVIDENCE]:event.payload}},R02_SUBMISSION_FAILURE_EVIDENCE,fileEvidence);
 assert.equal(fact.schemaVersion,'qf01-t438e-r02-submission-failed-fact/1');
 assert.equal(fact.work,CP_PRIMARY);assert.equal(fact.node,R02_SUBMISSION_FAILURE_NODE);
 assert.equal(fact.sourceSHA,state.candidate_sha);assert.equal(fact.definitionHash,state.definition_hash);
 assert.equal(fact.definitionHash,activeCore.definitionHash);assert.equal(fact.implementationHash,activeImplementationHash);
 assert.ok(state.informed_review_method&&!state.informed_review_method.revoked,'R02_FAILED_FILE_CURRENT_METHOD');
 assert.equal(fact.methodAuthorityRef,state.informed_review_method.authorityRef);
 assert.equal(state.informed_review_method.authority.checkpointEpoch,checkpointEpoch);
 assert.equal(fact.head,event.previous);assert.equal(fact.seq,event.seq-1,'R02_FAILED_FILE_ACTUAL_PREIMAGE');
 const claim=state.claims[R02_SUBMISSION_FAILURE_NODE];assert.ok(claim,'R02_FAILED_FILE_ORIGINAL_CLAIM');
 assert.deepEqual(fact.originalClaim,claim,'R02_FAILED_FILE_CLAIM_IDENTITY');
 assert.equal(claim.node,R02_SUBMISSION_FAILURE_NODE);assert.equal(claim.actor,'capability-runner');
 assert.ok(typeof claim.expires_at==='number'&&Number.isFinite(claim.expires_at)&&event.time>=claim.expires_at,'R02_FAILED_FILE_EXPIRED_CLAIM');
 assert.ok(state.results[R02_SUBMISSION_FAILURE_NODE]?.input_hash!==claim.input_hash||state.results[R02_SUBMISSION_FAILURE_NODE]?.verdict!=='PASS','R02_FAILED_FILE_NOT_CURRENT_ACCEPTANCE');
 for(const key of ['currentR02Accepted','actualCODEFailed','clockOrClaimRewritten','cacheDeleted','newClaimOrCODEOrSubmitExecuted'])assert.equal(fact[key],false,'R02_FAILED_FILE_HISTORICAL_QUALIFICATION');
 assert.equal(fact.oldOpaquePreserved,true);assert.equal(fact.globalQueueCoverage,'UNKNOWN');
 assert.equal(typeof fact.explanation,'string');assert.ok(fact.explanation.trim());
 for(const key of ['originalFreshRun','originalTypedBundle']){
  const d=fact[key];assert.deepEqual(Object.keys(d).sort(),['bytes','path','sha256']);
  assert.ok(typeof d.path==='string'&&d.path.trim()&&Number.isSafeInteger(d.bytes)&&d.bytes>0);cpHash(d.sha256);
 }
 assert.equal(fact.rejections.length,2);
 for(const d of fact.rejections){assert.deepEqual(Object.keys(d).sort(),['bytes','path','sha256']);assert.ok(typeof d.path==='string'&&d.path.trim()&&Number.isSafeInteger(d.bytes)&&d.bytes>0);cpHash(d.sha256);}
 assert.ok(cpPlain(fact.unacceptedArtifactsPreserved));
 for(const [name,d]of Object.entries(fact.unacceptedArtifactsPreserved)){assert.match(name,/^artifacts\/[a-f0-9]{64}\.json$/);assert.deepEqual(Object.keys(d).sort(),['bytes','sha256']);assert.ok(Number.isSafeInteger(d.bytes)&&d.bytes>0);cpHash(d.sha256);}
 return{eventHash,eventSeq:event.seq,eventTime:event.time,claim:nativeJSONClone(claim),reconciled:false};
}
export function validateCheckpointR02SubmissionFailureReconcile({state,event,record}){
 assert.ok(record&&!record.reconciled,'R02_FAILED_FILE_RECONCILE_ONCE');
 assert.equal(event.work,CP_PRIMARY);assert.equal(event.kind,'claim_reconciled');
 assert.deepEqual(event.payload,{node:R02_SUBMISSION_FAILURE_NODE,outcome:'FAILED',evidence_refs:[R02_SUBMISSION_FAILURE_EVIDENCE]},'R02_FAILED_FILE_NORMAL_RECONCILE_PAYLOAD');
 assert.deepEqual(state.claims[R02_SUBMISSION_FAILURE_NODE],record.claim,'R02_FAILED_FILE_RECONCILED_CLAIM');
 assert.equal(event.previous,record.eventHash);assert.equal(event.seq,record.eventSeq+1);assert.ok(event.time>=record.eventTime);
 record.reconciled=true;return true;
}
export function assertCheckpointR02SubmissionFailureClosure(events){
 for(const f of checkpointR02SubmissionFailureFileEvents(events)){
  const matches=events.filter(e=>e.work===CP_PRIMARY&&e.kind==='claim_reconciled'&&e.seq>f.seq&&e.payload.node===R02_SUBMISSION_FAILURE_NODE&&e.payload.outcome==='FAILED'&&Array.isArray(e.payload.evidence_refs)&&e.payload.evidence_refs.length===1&&e.payload.evidence_refs[0]===R02_SUBMISSION_FAILURE_EVIDENCE);
  assert.equal(matches.length,1,'R02_FAILED_FILE_POST_R06_RECONCILIATION_REQUIRED');
 }
 return true;
}

// Optional exact historical R03 fact. No private original claim token or raw body is embedded here.
export const R03_SUBMISSION_FAILURE_EVIDENCE='E-QF01-T438E-R03-SUBMISSION-FAILED-20261127';
export const R03_SUBMISSION_FAILURE_PATH='work/D06_T438E_R03_SUBMISSION_FAILED_20261127.json';
export const R03_SUBMISSION_FAILURE_SHA256='d481ae1d660cdf50c06455fe137dd5ffaa8505b7eba77e63c98de22653a99c25';
const R03_SUBMISSION_FAILURE_NODE='R03_IMPACT@qf01-full-lesson';
export function checkpointR03SubmissionFailureFileEvents(events){
 const rows=events.filter(e=>e.kind==='evidence'&&e.payload?.id===R03_SUBMISSION_FAILURE_EVIDENCE);
 assert.ok(rows.length<=1,'R03_FAILED_FILE_UNIQUE_REGISTERED_EVENT');
 for(const e of rows){
  assert.equal(e.work,CP_PRIMARY,'R03_FAILED_FILE_PRIMARY');assert.equal(e.payload.kind,'file');
  assert.notEqual(e.payload.verification_level,'simulation');
  assert.deepEqual(Object.keys(e.payload.data).sort(),['path','sha256']);
  assert.equal(e.payload.data.path,R03_SUBMISSION_FAILURE_PATH,'R03_FAILED_FILE_FIXED_PATH');
  assert.equal(e.payload.data.sha256,R03_SUBMISSION_FAILURE_SHA256,'R03_FAILED_FILE_FIXED_RAW_SHA');
 }
 return rows;
}
export function validateCheckpointR03SubmissionFailureHistory({event,fact,events,get,checkpointEpoch}){
 assert.ok(Array.isArray(events)&&typeof get==='function','R03_FAILED_FILE_ACTUAL_HISTORY_REQUIRED');
 const history=events.filter(e=>e.seq<event.seq&&e.seq>=event.seq-44);
 assert.equal(history.length,44,'R03_FAILED_FILE_CLAIM_CODE_AND41_VISITS');
 for(let i=0;i<history.length;i++){
  const e=history[i],body=nativeJSONClone(e),h=body.hash;delete body.hash;
  assert.equal(nativeDigest(body),h,'R03_FAILED_FILE_HISTORY_ENVELOPE_HASH');
  assert.equal(e.work,CP_PRIMARY);assert.equal(e.seq,event.seq-44+i);
  if(i)assert.equal(e.previous,history[i-1].hash,'R03_FAILED_FILE_CONTIGUOUS_HISTORY');
 }
 assert.equal(history.at(-1).hash,event.previous);
 assert.equal(history[0].kind,'claimed');assert.deepEqual(history[0].payload,fact.originalClaim);
 assert.equal(history[1].kind,'capability_result');assert.equal(history[2].kind,'capability_bound');
 const bound=history[2].payload;assert.equal(bound.node,R03_SUBMISSION_FAILURE_NODE);assert.equal(bound.input_hash,fact.originalClaim.input_hash);
 const receipt=get(bound.receipt);assert.equal(nativeDigest(receipt),bound.receipt);
 assert.equal(receipt.node,R03_SUBMISSION_FAILURE_NODE);assert.equal(receipt.input_hash,fact.originalClaim.input_hash);
 assert.equal(receipt.implementation_hash,fact.implementationHash);assert.equal(receipt.capability,'impact.inventory');
 assert.equal(receipt.phase,'pre-design');assert.equal(receipt.status,'NEEDS_AI_REVIEW');assert.equal(receipt.reused,false);
 assert.deepEqual(history[1].payload,{cache_key:receipt.cache_key,capability:receipt.capability,output:receipt.output,phase:receipt.phase});
 const output=get(receipt.output);assert.equal(nativeDigest(output),receipt.output);
 assert.equal(output.status,'NEEDS_AI_REVIEW');assert.equal(output.sourceSHA,fact.sourceSHA);assert.equal(output.phase,'pre-design');
 assert.equal(output.inventory.length,35);assert.equal(new Set(output.inventory.map(r=>r.artifact)).size,35);
 const visits=new Map();
 for(const e of history.slice(3)){
  assert.equal(e.kind,'impact_visited','R03_FAILED_FILE_OBSERVATIONS_NOT_ACCEPTED_RESULT');
  const p=e.payload,original=nativeDigest([p.signature,p.artifact,p.version,p.phase]);
  assert.deepEqual(Object.keys(p).sort(),['artifact','checkpointEpoch','definitionHash','key','originalVisitKey','phase','priorPrefixCoverage','signature','version']);
  for(const k of ['artifact','version','phase','signature'])assert.ok(typeof p[k]==='string'&&p[k].trim());
  assert.equal(p.checkpointEpoch,checkpointEpoch);assert.equal(p.definitionHash,fact.definitionHash);assert.equal(p.phase,'pre-design');
  assert.equal(p.originalVisitKey,original);assert.equal(p.key,nativeDigest([checkpointEpoch,fact.definitionHash,CP_PRIMARY,original]));
  assert.equal(p.priorPrefixCoverage,'UNKNOWN');assert.ok(!visits.has(p.artifact),'R03_FAILED_FILE_UNIQUE41_ARTIFACTS');visits.set(p.artifact,p);
 }
 assert.equal(visits.size,41);
 for(const row of output.inventory){const p=visits.get(row.artifact);assert.ok(p,'R03_FAILED_FILE_INVENTORY35_INCLUDED');assert.equal(p.version,row.version);}
 const codePaths=['artifacts/'+bound.receipt+'.json','artifacts/'+receipt.output+'.json'];
 for(const name of codePaths)assert.ok(fact.newCanonicalArtifactsPreserved[name],'R03_FAILED_FILE_CODE_OBJECTS_PRESERVED');
 return true;
}
export function validateCheckpointR03SubmissionFailureEvidence({state,event,fileEvidence,activeCore,activeImplementationHash,checkpointEpoch,events,get}){
 const rows=checkpointR03SubmissionFailureFileEvents([event]);assert.equal(rows.length,1);
 const hashed=nativeJSONClone(event),eventHash=hashed.hash;delete hashed.hash;
 assert.equal(nativeDigest(hashed),eventHash,'R03_FAILED_FILE_ENVELOPE_HASH');
 assert.ok(Number.isSafeInteger(event.seq)&&typeof event.time==='number'&&Number.isFinite(event.time));
 const fact=checkpointFileEvidence({evidence:{[R03_SUBMISSION_FAILURE_EVIDENCE]:event.payload}},R03_SUBMISSION_FAILURE_EVIDENCE,fileEvidence);
 assert.equal(fact.schemaVersion,'qf01-t438e-r03-submission-failed-fact/1');
 assert.equal(fact.work,CP_PRIMARY);assert.equal(fact.node,R03_SUBMISSION_FAILURE_NODE);
 assert.equal(fact.sourceSHA,state.candidate_sha);assert.equal(fact.definitionHash,state.definition_hash);
 assert.equal(fact.definitionHash,activeCore.definitionHash);assert.equal(fact.implementationHash,activeImplementationHash);
 assert.ok(state.informed_review_method&&!state.informed_review_method.revoked,'R03_FAILED_FILE_CURRENT_METHOD');
 assert.equal(fact.methodAuthorityRef,state.informed_review_method.authorityRef);
 assert.equal(state.informed_review_method.authority.checkpointEpoch,checkpointEpoch);
 assert.equal(fact.head,event.previous);assert.equal(fact.seq,event.seq-1,'R03_FAILED_FILE_ACTUAL_PREIMAGE');
 const claim=state.claims[R03_SUBMISSION_FAILURE_NODE];assert.ok(claim,'R03_FAILED_FILE_ORIGINAL_CLAIM');
 assert.deepEqual(fact.originalClaim,claim,'R03_FAILED_FILE_CLAIM_IDENTITY');
 assert.equal(claim.node,R03_SUBMISSION_FAILURE_NODE);assert.equal(claim.actor,'capability-runner');
 assert.ok(typeof claim.expires_at==='number'&&Number.isFinite(claim.expires_at)&&event.time>=claim.expires_at,'R03_FAILED_FILE_EXPIRED_CLAIM');
 assert.ok(state.results[R03_SUBMISSION_FAILURE_NODE]?.input_hash!==claim.input_hash||state.results[R03_SUBMISSION_FAILURE_NODE]?.verdict!=='PASS','R03_FAILED_FILE_NOT_CURRENT_ACCEPTANCE');
 for(const key of ['currentR03Accepted','actualCODEFailed','impactVisitsAreAcceptedResult','clockOrClaimRewritten','cacheDeleted','newClaimOrCODEOrSubmitExecuted'])assert.equal(fact[key],false,'R03_FAILED_FILE_HISTORICAL_QUALIFICATION');
 assert.equal(fact.actualImpactVisitCount,41);assert.equal(fact.codeObjectsCalculatedAndPreserved,2);assert.equal(fact.submittedBodyOrphanUnacceptedAndPreserved,1);
 assert.equal(fact.oldOpaquePreserved,true);assert.equal(fact.globalQueueCoverage,'UNKNOWN');assert.equal(typeof fact.explanation,'string');assert.ok(fact.explanation.trim());
 for(const key of ['originalFreshRun','originalTypedBundle','submittedBody','rejection','rejectionExecution','actualImpactEvents','actualFailureInspection','actualFailureObservation']){
  const d=fact[key];assert.deepEqual(Object.keys(d).sort(),['bytes','path','sha256']);
  assert.ok(typeof d.path==='string'&&d.path.trim()&&Number.isSafeInteger(d.bytes)&&d.bytes>0);cpHash(d.sha256);
 }
 assert.ok(cpPlain(fact.newCanonicalArtifactsPreserved));assert.equal(Object.keys(fact.newCanonicalArtifactsPreserved).length,3);
 for(const [name,d]of Object.entries(fact.newCanonicalArtifactsPreserved)){assert.match(name,/^artifacts\/[a-f0-9]{64}\.json$/);assert.deepEqual(Object.keys(d).sort(),['bytes','sha256']);assert.ok(Number.isSafeInteger(d.bytes)&&d.bytes>0);cpHash(d.sha256);}
 validateCheckpointR03SubmissionFailureHistory({event,fact,events,get,checkpointEpoch});
 return{eventHash,eventSeq:event.seq,eventTime:event.time,claim:nativeJSONClone(claim),reconciled:false};
}
export function validateCheckpointR03SubmissionFailureReconcile({state,event,record}){
 assert.ok(record&&!record.reconciled,'R03_FAILED_FILE_RECONCILE_ONCE');
 assert.equal(event.work,CP_PRIMARY);assert.equal(event.kind,'claim_reconciled');
 assert.deepEqual(event.payload,{node:R03_SUBMISSION_FAILURE_NODE,outcome:'FAILED',evidence_refs:[R03_SUBMISSION_FAILURE_EVIDENCE]},'R03_FAILED_FILE_NORMAL_RECONCILE_PAYLOAD');
 assert.deepEqual(state.claims[R03_SUBMISSION_FAILURE_NODE],record.claim,'R03_FAILED_FILE_RECONCILED_CLAIM');
 assert.equal(event.previous,record.eventHash);assert.equal(event.seq,record.eventSeq+1);assert.ok(event.time>=record.eventTime);
 record.reconciled=true;return true;
}
export function assertCheckpointR03SubmissionFailureClosure(events){
 for(const f of checkpointR03SubmissionFailureFileEvents(events)){
  const matches=events.filter(e=>e.work===CP_PRIMARY&&e.kind==='claim_reconciled'&&e.seq>f.seq&&e.payload.node===R03_SUBMISSION_FAILURE_NODE&&e.payload.outcome==='FAILED'&&Array.isArray(e.payload.evidence_refs)&&e.payload.evidence_refs.length===1&&e.payload.evidence_refs[0]===R03_SUBMISSION_FAILURE_EVIDENCE);
  assert.equal(matches.length,1,'R03_FAILED_FILE_POST_R06_RECONCILIATION_REQUIRED');
 }
 return true;
}


export function checkpointFileEvidence(state,ref,fileEvidence){
 const event=state.evidence[ref];assert.equal(event?.kind,'file','D03_ACTUAL_FILE_EVIDENCE');assert.notEqual(event.verification_level,'simulation');const data=event.data;relative(data.path);cpHash(data.sha256);
 const raw=fileEvidence?.[data.path];assert.ok(cpPlain(raw),'D03_RAW_FILE_EVIDENCE_REQUIRED');assert.deepEqual(Object.keys(raw).sort(),['rawUTF8','sha256']);assert.equal(raw.sha256,data.sha256);assert.equal(typeof raw.rawUTF8,'string');
 const bytes=Buffer.from(raw.rawUTF8,'utf8');assert.ok(bytes.length<=1048576);assert.equal(bytes.toString('utf8'),raw.rawUTF8,'D03_STRICT_UTF8_FILE');assert.equal(sha(bytes),data.sha256,'D03_REGISTERED_FILE_BYTES');const value=parseNearbyJSON(raw.rawUTF8);cpData(value);return value;
}
export function validateNearbyRepairAdoption({state,record,fileEvidence,events,beforeSeq=Infinity}){
 validateNearbyRepairRecord(record);const ev=state.evidence[record.evidenceRef];assert.ok(events.some(e=>e.work===CP_PRIMARY&&e.kind==='evidence'&&e.seq<beforeSeq&&canonical(e.payload)===canonical(ev)),'D03_ADOPTION_EVENT_BEFORE_USE');
 const adopted=checkpointFileEvidence(state,record.evidenceRef,fileEvidence);assert.equal(record.transcriptionSHA256,ev.data.sha256);
 assert.equal(adopted.schemaVersion,'qf01-d03-v2-actual-user-adoption/1');assert.equal(adopted.proposalSHA256,NEARBY_REPAIR_PROPOSAL_SHA256);assert.equal(adopted.quote,NEARBY_REPAIR_QUOTE);assert.equal(adopted.source_ref,NEARBY_REPAIR_CALL);assert.equal(adopted.verification_level,'conversation_transcribed');assert.equal(adopted.adopted,true);
 assert.deepEqual(adopted.productPaths,NEARBY_REPAIR_PRODUCT_PATHS);assert.equal(adopted.publicCodePathMaximum,20);assert.equal(adopted.publicProposalPath,NEARBY_REPAIR_PROPOSAL_PATH);assert.equal(adopted.nativeLedgerOrLearningOrCredentialsIncluded,false);return record;
}
export function currentNearbyRepair(state){
 const r=state.checkpoint_definition_migration?.repairAdoption;if(!r)return null;validateNearbyRepairRecord(r,{epoch:state.checkpoint_definition_migration.checkpointEpoch});
 assert.equal(r.candidateAfterSHA,state.candidate_sha);assert.equal(r.definitionHash,state.definition_hash);for(const[p,h]of Object.entries({...CP_REPAIRS,...r.afterRepair}))assert.equal(state.candidate_manifest[p],h,'D03_CURRENT_PRODUCT_MANIFEST');return r;
}
export function validateNearbyOwnerProtection(current,original,repair){
 assert.deepEqual(Object.keys(current).sort(),Object.keys(original).sort(),'D03_RETAIN_PROTECTED_KEYS');const expected={...original};if(repair){validateNearbyRepairRecord(repair);for(const p of NEARBY_REPAIR_PRODUCT_PATHS){assert.equal(original[p],CP_REPAIRS[p]);expected[p]=repair.afterRepair[p];}}
 assert.deepEqual(current,expected,'D03_ONLY_TWO_CURRENT_PROTECTED_HASHES');return true;
}
export function validateNearbyGitProof(git,record){
 if(!record){assert.ok(!Object.hasOwn(git,'nearbyRepair')&&!Object.hasOwn(git,'nearbyChangedPaths'),'D03_UNADOPTED_GIT_FIELDS');return true;}
 validateNearbyRepairRecord(record);assert.deepEqual(git.nearbyRepair,record);assert.equal(git.candidateSHA,record.candidateAfterSHA);const allowed=new Set([...NEARBY_REPAIR_PRODUCT_PATHS,...NEARBY_CORE_PATHS,NEARBY_REPAIR_PROPOSAL_PATH]);
 assert.ok(Array.isArray(git.nearbyChangedPaths)&&git.nearbyChangedPaths.length&&new Set(git.nearbyChangedPaths).size===git.nearbyChangedPaths.length&&git.nearbyChangedPaths.every(p=>allowed.has(p)),'D03_COMPLETE_DIFF_WITHIN_FOURTEEN');
 assert.ok(git.nearbyChangedPaths.includes(NEARBY_REPAIR_PROPOSAL_PATH));for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.equal(git.nearbyChangedPaths.includes(p),record.afterRepair[p]!==record.beforeRepair[p]);return true;
}
export function validateNearbyFindingReport({state,output,target,codeReceiptRefs,fileEvidence,events,beforeSeq}){
 const repair=currentProductRepairContext(state).nearbyRepair;if(!repair||output.facet!=='render')return true;
 const original=state.evidence[NEARBY_REPAIR_EVIDENCE];assert.ok(original&&original.verification_level!=='simulation');assert.equal(original.data.source_sha,NEARBY_REPAIR_BASELINE);
 assert.ok(events.some(e=>e.seq<beforeSeq&&e.work===CP_PRIMARY&&e.kind==='evidence'&&canonical(e.payload)===canonical(original)),'D03_ORIGINAL_DIAGNOSTIC_EVENT');const old=checkpointFileEvidence(state,NEARBY_REPAIR_EVIDENCE,fileEvidence);
 assert.equal(old.schemaVersion,'qf01-current-b-confirmed-local-open-finding/1');assert.equal(old.findingID,NEARBY_REPAIR_FINDING);assert.equal(old.sourceSHA,NEARBY_REPAIR_BASELINE);assert.equal(old.status,'OPEN_CONFIRMED_LOCAL_EVIDENCE');assert.equal(old.productRepairApplied,false);
 const matches=output.findings.filter(f=>f.findingId===NEARBY_REPAIR_FINDING);assert.equal(matches.length,1,'D03_KNOWN_FINDING_REQUIRED_EACH_RENDER_REPORT');const f=matches[0];assert.equal(f.resolution,'VERIFIED_FIXED');assert.equal(f.reexaminesEvidenceRef,NEARBY_REPAIR_EVIDENCE);assert.ok(f.reason?.trim());assert.equal(f.claimRef,output.claimRef);assert.equal(f.facet,'render');
 assert.ok(Array.isArray(output.codeReceiptRefs)&&output.codeReceiptRefs.length&&new Set(output.codeReceiptRefs).size===output.codeReceiptRefs.length&&output.codeReceiptRefs.every(r=>codeReceiptRefs.includes(r))&&target.artifactRefs.every(r=>output.codeReceiptRefs.includes(r)),'D03_FINDING_CURRENT_CODE_REQUIRED');
 assert.ok(Array.isArray(f.evidenceRefs)&&f.evidenceRefs.length&&new Set(f.evidenceRefs).size===f.evidenceRefs.length&&f.evidenceRefs.every(ref=>output.evidenceRefs.includes(ref)),'D03_FINDING_REPORT_CURRENT_EVIDENCE');
 assert.ok(f.evidenceRefs.some(ref=>{const e=state.evidence[ref],d=e?.data,v=d?.nearby_visibility;if(e?.kind!=='check'||e.verification_level!=='local_execution'||d.status!=='PASS'||d.source_sha!==state.candidate_sha||!v)return false;
  assert.ok(events.some(row=>row.seq<beforeSeq&&row.work===CP_PRIMARY&&row.kind==='evidence'&&canonical(row.payload)===canonical(e)),'D03_MEASUREMENTS_BEFORE_SEAL');
  assert.equal(v.findingId,NEARBY_REPAIR_FINDING);assert.equal(v.status,'PASS');assert.deepEqual(v.widths,[320,390,430,1440]);assert.equal(v.sampleCount,420);assert.equal(v.unverified,0);assert.equal(v.unexpectedCopies,0);assert.equal(v.missingCopies,0);return true;}),'D03_ACTUAL_CURRENT_FOUR_WIDTH_MEASUREMENTS');return true;
}
export const MATH_RENDERING_PROPOSAL_SHA256='09a4c45c229d1b18190541a1441ee18d2b9d5d07dc62020b684b64b033d6fd85';
export const MATH_RENDERING_PROPOSAL_PATH='work/items/'+CHECKPOINT_RECOVERY_WORK+'/MATH_PROSE_RENDERING_PROPOSAL_D04.md';
export const MATH_RENDERING_BASELINE='900642faf76267546c5c7420b7d50a010516ca6e';
export const MATH_RENDERING_FINDING='QF01-C-PROSE-MATH-SPAN-20261123';
export const MATH_RENDERING_EVIDENCE='E-QF01-C-OPEN-PROSE-MATH-FINDING-20261123';
const MATH_RENDERING_QUOTE='D04案を採用し、記載範囲の公開反映とCIも許可する';
const MATH_RENDERING_CALL='request_user_input_async/call_93a584b6ba4842a3badb87262bb07b2b';
const MATH_RENDERING_PREDECESSOR_EVENT='bad3d783c3d3c9ac40b566bf5a6d4a3eec45b0d5e8ab8f82c1a90b48a7b2f108';
const MATH_RENDERING_PREDECESSOR_DIGEST='f8ebbd59f53e025d59ff1f888b5d3cb7e4f76cba6b2108087081db16ddc8e00b';
const MATH_RENDERING_BEFORE=Object.freeze({
 'src/components/textbook/GuidedMathReadingFlow.tsx':'4fb2042b5647620d504a30d334a9d36688b28f7d80fee380c0efbdd5c09ad964',
 'src/components/textbook/QF01ReadingRevision3.test.tsx':'41cdfc2a6a75e29bb68ccb959e88cbec9c6a9c96235cade13ca363fca78fc320'});
const MATH_RENDERING_FIELDS=Object.freeze(['schemaVersion','proposalSHA256','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','baselineSourceSHA','candidateBeforeSHA','candidateBeforeManifestSHA256','candidateAfterSHA','allowedProductPaths','beforeRepair','afterRepair','originalD03MigrationEventHash','originalD03SupplementSHA256','definitionHash','implementationHash','checkpointEpoch'].sort());
export function validateMathRenderingRepairRecord(record,{epoch}={}){
 cpData(record);assert.ok(cpPlain(record));assert.deepEqual(Object.keys(record).sort(),MATH_RENDERING_FIELDS,'D04_EXACT_REPAIR_FIELDS');
 assert.equal(record.schemaVersion,'qf01-math-prose-rendering-supplement/1');assert.equal(record.proposalSHA256,MATH_RENDERING_PROPOSAL_SHA256);assert.equal(record.baselineSourceSHA,MATH_RENDERING_BASELINE);
 assert.equal(record.quote,MATH_RENDERING_QUOTE);assert.equal(record.source_ref,MATH_RENDERING_CALL);assert.equal(record.verification_level,'conversation_transcribed');
 assert.equal(record.originalD03MigrationEventHash,MATH_RENDERING_PREDECESSOR_EVENT);assert.equal(record.originalD03SupplementSHA256,MATH_RENDERING_PREDECESSOR_DIGEST);
 for(const key of ['transcriptionSHA256','candidateBeforeManifestSHA256','definitionHash','implementationHash','checkpointEpoch'])cpHash(record[key]);if(epoch!==undefined)assert.equal(record.checkpointEpoch,epoch);
 assert.match(record.evidenceRef??'',/^[A-Za-z0-9_-]{1,128}$/);for(const key of ['candidateBeforeSHA','candidateAfterSHA'])assert.match(record[key]??'',/^[a-f0-9]{40}$/);
 assert.notEqual(record.candidateAfterSHA,record.candidateBeforeSHA);assert.notEqual(record.candidateAfterSHA,MATH_RENDERING_BASELINE);
 assert.deepEqual(record.allowedProductPaths,NEARBY_REPAIR_PRODUCT_PATHS);assert.deepEqual(record.beforeRepair,MATH_RENDERING_BEFORE,'D04_IMMUTABLE_C_PREIMAGE');
 assert.deepEqual(Object.keys(record.afterRepair).sort(),Object.keys(MATH_RENDERING_BEFORE).sort());for(const h of Object.values(record.afterRepair))cpHash(h);assert.notDeepEqual(record.afterRepair,MATH_RENDERING_BEFORE,'D04_NO_BASELINE_ROLLBACK');return record;
}
export function validateMathRenderingRepairContinuation(previous,current,history=[]){
 validateMathRenderingRepairRecord(current);if(previous===null){assert.equal(current.candidateBeforeSHA,MATH_RENDERING_BASELINE,'D04_FIRST_MIGRATION_REQUIRES_C');return current;}validateMathRenderingRepairRecord(previous);
 for(const key of ['proposalSHA256','baselineSourceSHA','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','beforeRepair','allowedProductPaths','originalD03MigrationEventHash','originalD03SupplementSHA256','checkpointEpoch'])assert.deepEqual(current[key],previous[key],'D04_PRESERVED_ACTUAL_ADOPTION');
 assert.equal(current.candidateBeforeSHA,previous.candidateAfterSHA,'D04_REAL_PREVIOUS_CANDIDATE');
 for(const old of history){validateMathRenderingRepairRecord(old);if(canonical(old.afterRepair)!==canonical(previous.afterRepair))assert.notDeepEqual(current.afterRepair,old.afterRepair,'D04_NO_OLD_AFTER_ROLLBACK');}
 return current;
}
export const MIXED_INLINE_PROPOSAL_SHA256='68fe1a1431a1ac915bab6f4cbf7225aa380448cbbb611e2a68dc1cfe6de03000';
export const MIXED_INLINE_PROPOSAL_PATH='work/items/'+CHECKPOINT_RECOVERY_WORK+'/MIXED_INLINE_SURFACES_PROPOSAL_D05.md';
export const MIXED_INLINE_BASELINE='249cc8ee4648bc86897e66e3c9b5847e5592e5c1';
export const MIXED_INLINE_FINDINGS=Object.freeze(['QF01-D3-MARKER-MATH-PLAIN-20261123','QF01-D3-SEMANTIC-CHOICE-MATH-PLAIN-20261123','QF01-D3-HELP-INLINE-GRID-FRAGMENTATION-20261123']);
export const MIXED_INLINE_INVENTORY_SHA256='474f3e40d743bdfdbb35c361049c165b605dedd160b0fb63f17779eb0a5d09e8';
export const MIXED_INLINE_EVIDENCE='E-QF01-D3-OPEN-OTHER-INLINE-SURFACES-20261123';
const MIXED_INLINE_QUOTE='D05 V2を採用し、記載範囲の公開反映とCIも許可する';
const MIXED_INLINE_CALL='request_user_input_async/call_cdb41ee1e0fc4a1c94d7a17ddc35cc30';
const MIXED_INLINE_PREDECESSOR_EVENT='166dc5ce79778d4efa2772f258a80c9b91db6b245ad067e4504ee1b075bc0a50';
const MIXED_INLINE_PREDECESSOR_DIGEST='39564d4973394141a0b1e50b7e4c1ee7712c0230ca14f5ce4ed318446ef173cb';
const MIXED_INLINE_BEFORE=Object.freeze({
 'src/components/textbook/GuidedMathReadingFlow.tsx':'a6cdaeff9ab4e1b7b8e78006475a9ef19ce1b1bdb57546ccff7c8dad1980ee6c',
 'src/components/textbook/QF01ReadingRevision3.test.tsx':'c72637c2de40e5fab336f9eba896862d74dda11a4477036b4236c345acb1cebe'});
const MIXED_INLINE_FIELDS=Object.freeze(['schemaVersion','inventorySHA256','proposalSHA256','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','baselineSourceSHA','candidateBeforeSHA','candidateBeforeManifestSHA256','candidateAfterSHA','allowedProductPaths','beforeRepair','afterRepair','originalD04MigrationEventHash','originalD04SupplementSHA256','definitionHash','implementationHash','checkpointEpoch'].sort());
export function validateMixedInlineRepairRecord(record,{epoch}={}){
 cpData(record);assert.ok(cpPlain(record));assert.deepEqual(Object.keys(record).sort(),MIXED_INLINE_FIELDS,'D05_EXACT_REPAIR_FIELDS');
 assert.equal(record.inventorySHA256,MIXED_INLINE_INVENTORY_SHA256);assert.equal(record.schemaVersion,'qf01-mixed-inline-surfaces-supplement/1');assert.equal(record.proposalSHA256,MIXED_INLINE_PROPOSAL_SHA256);assert.equal(record.baselineSourceSHA,MIXED_INLINE_BASELINE);
 assert.equal(record.quote,MIXED_INLINE_QUOTE);assert.equal(record.source_ref,MIXED_INLINE_CALL);assert.equal(record.verification_level,'conversation_transcribed');
 assert.equal(record.originalD04MigrationEventHash,MIXED_INLINE_PREDECESSOR_EVENT);assert.equal(record.originalD04SupplementSHA256,MIXED_INLINE_PREDECESSOR_DIGEST);
 for(const key of ['transcriptionSHA256','candidateBeforeManifestSHA256','definitionHash','implementationHash','checkpointEpoch'])cpHash(record[key]);if(epoch!==undefined)assert.equal(record.checkpointEpoch,epoch);
 assert.match(record.evidenceRef??'',/^[A-Za-z0-9_-]{1,128}$/);for(const key of ['candidateBeforeSHA','candidateAfterSHA'])assert.match(record[key]??'',/^[a-f0-9]{40}$/);
 assert.notEqual(record.candidateAfterSHA,record.candidateBeforeSHA);assert.notEqual(record.candidateAfterSHA,MIXED_INLINE_BASELINE);
 assert.deepEqual(record.allowedProductPaths,NEARBY_REPAIR_PRODUCT_PATHS);assert.deepEqual(record.beforeRepair,MIXED_INLINE_BEFORE,'D05_IMMUTABLE_D3_PREIMAGE');
 assert.deepEqual(Object.keys(record.afterRepair).sort(),Object.keys(MIXED_INLINE_BEFORE).sort());for(const h of Object.values(record.afterRepair))cpHash(h);assert.notDeepEqual(record.afterRepair,MIXED_INLINE_BEFORE,'D05_NO_BASELINE_ROLLBACK');return record;
}
function mixedInlineRollbackPreimages(mathRecords=[]){
 return [Object.fromEntries(NEARBY_REPAIR_PRODUCT_PATHS.map(p=>[p,CP_REPAIRS[p]])),MATH_RENDERING_BEFORE,...mathRecords.map(r=>r.afterRepair)];
}
export function validateMixedInlineRepairContinuation(previous,current,history=[],earlierAfter=[]){
 validateMixedInlineRepairRecord(current);
 if(previous===null||canonical(current.afterRepair)!==canonical(previous.afterRepair))for(const after of [...mixedInlineRollbackPreimages(),...earlierAfter])assert.notDeepEqual(current.afterRepair,after,'D05_NO_KNOWN_HISTORICAL_AFTER_ROLLBACK');if(previous===null){assert.equal(current.candidateBeforeSHA,MIXED_INLINE_BASELINE,'D05_FIRST_MIGRATION_REQUIRES_D3');return current;}validateMixedInlineRepairRecord(previous);
 for(const key of ['inventorySHA256','proposalSHA256','baselineSourceSHA','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','beforeRepair','allowedProductPaths','originalD04MigrationEventHash','originalD04SupplementSHA256','checkpointEpoch'])assert.deepEqual(current[key],previous[key],'D05_PRESERVED_ACTUAL_ADOPTION');
 assert.equal(current.candidateBeforeSHA,previous.candidateAfterSHA,'D05_REAL_PREVIOUS_CANDIDATE');
 for(const old of history){validateMixedInlineRepairRecord(old);if(canonical(old.afterRepair)!==canonical(previous.afterRepair))assert.notDeepEqual(current.afterRepair,old.afterRepair,'D05_NO_OLD_AFTER_ROLLBACK');}
 return current;
}
export const INLINE_LAYOUT_PROPOSAL_SHA256='de658139cbba61090ff66976a539cf15fb3b60f1147cbc73be4e1a82a1cef7f1';
export const INLINE_LAYOUT_PROPOSAL_PATH='work/items/'+CHECKPOINT_RECOVERY_WORK+'/INLINE_LAYOUT_WIDTH_PROPOSAL_D06.md';
export const INLINE_LAYOUT_FINDING='QF01-D05-WORKING-SECOND-HINT-INTRINSIC-OVERFLOW-20261123';
export const INLINE_LAYOUT_EVIDENCE='E-QF01-D05-WORKING-SECOND-HINT-OVERFLOW-20261123';
export const INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256='3de5ae111f4b42daf543e77f5e410477a7c91227787bedfa8242b75437e94bbb';
export const INLINE_LAYOUT_ORIGINAL_D05_ADOPTION_SHA256='474e62a3fa2fce89bb65c2efea8b486cfc4896c7a1a05de5fe23ea01bdb9f4cb';
export const INLINE_LAYOUT_WORKING_D05_PRODUCT=Object.freeze({'src/components/textbook/GuidedMathReadingFlow.tsx':'b891ae407065fbedc4631b5eb949e9568a298ec8a026162f9caf495dff665126','src/components/textbook/QF01ReadingRevision3.test.tsx':'f62b79a47e859d4b7ce64bca5544df1e58f92f849a43de21eaeba8364ebba270'});
const INLINE_LAYOUT_QUOTE='D06案を採用し、記載範囲の公開反映とCIも許可する';
const INLINE_LAYOUT_CALL='request_user_input_async/call_0076d49fb62e4803bbb4e8a70ead98f6';
const EXAMPLE_FONT_PROPOSAL_SHA256='489a885be971ed7486355002c7938ef568c64993605c7a30b21d1684632a09d6';
const EXAMPLE_FONT_PROPOSAL_PATH='work/items/'+CHECKPOINT_RECOVERY_WORK+'/EXAMPLE_MARKER_MATH_FONT_PROPOSAL_D07.md';
const EXAMPLE_FONT_PROPOSAL_ID='P-QF01-EXAMPLE-MARKER-MATH-FONT-D07';
const EXAMPLE_FONT_TRANSCRIPT_SHA256='1564aa5ff71e6df6ab9adb3049b0bfbb178d304bfff0cb4fc19e3c838afbbc77';
const EXAMPLE_FONT_BASELINE='3918123a43ea6c413f30a5a83cf641a554bf7a00';
const EXAMPLE_FONT_BEFORE=Object.fromEntries(NEARBY_REPAIR_PRODUCT_PATHS.map((p,index)=>[p,[
 '4cae8980953fbff2ad3e4f6315b9621ce17e1dd1b8cf1db47b229684a4fa8aa0',
 'effbd220021f6ffa01261e394015ce146f275707e1b28b37650b72576cc5a9eb',
][index]]));
const EXAMPLE_FONT_AFTER=Object.fromEntries(NEARBY_REPAIR_PRODUCT_PATHS.map((p,index)=>[p,[
 '57a54db09b7291aff465e681d9ddc65d548c99cd52ad6064d926af4197a04c4b',
 'e805b6aced78fb03fafc3657ab4513b73cc13003f8483a2fef08b253297bb350',
][index]]));
function exampleFontTranscript(font){
 return Object.fromEntries(['schemaVersion','proposalSHA256','quote','source_ref',
  'questionItemIndex','verification_level'].map(key=>[key,font[key]]));
}

function validateExampleFontRecord(font,mixed,layout){
 assert.ok(cpPlain(font)&&layout&&mixed,'D07_PRESERVED_D06_REQUIRED');
 assert.match(font.evidenceRef??'',/^[A-Za-z0-9_-]+$/);
 const transcript=exampleFontTranscript(font);
 assert.equal(sha(Buffer.from(JSON.stringify(transcript,null,2)+'\n')),EXAMPLE_FONT_TRANSCRIPT_SHA256,'D07_EXACT_ADOPTION_RECORD');
 assert.deepEqual(font,{...transcript,evidenceRef:font.evidenceRef,transcriptionSHA256:EXAMPLE_FONT_TRANSCRIPT_SHA256},'D07_EXACT_ADOPTION_RECORD');
 assert.deepEqual(mixed.afterRepair,EXAMPLE_FONT_AFTER,'D07_EXACT_PRODUCT_AFTERIMAGE');
}

export function validateExampleFontTransition(previous,font,{previousMixed,mixed,previousLayout,layout}){
 if(!font){
  assert.ok(!previous,'D07_ADOPTION_CANNOT_BE_STRIPPED');
  if(previousLayout)assert.deepEqual(mixed?.afterRepair,previousMixed.afterRepair,'D06_PRODUCT_CHANGE_REQUIRES_ADOPTION');
  return;
 }
 validateExampleFontRecord(font,mixed,layout);
 assert.ok(previousLayout&&previousMixed,'D07_PRESERVED_D06_REQUIRED');
 if(previous){
  assert.deepEqual(font,previous,'D07_PRESERVED_ADOPTION');
  assert.deepEqual(previousMixed.afterRepair,EXAMPLE_FONT_AFTER,'D07_PRESERVED_PRODUCT');
 }else{
  assert.equal(mixed.candidateBeforeSHA,EXAMPLE_FONT_BASELINE,'D07_EXACT_D06_SOURCE');
  assert.deepEqual(previousMixed.afterRepair,EXAMPLE_FONT_BEFORE,'D07_EXACT_D06_PREIMAGE');
 }
}

function validateExampleFontEvidence(state,font,fileEvidence){
 const event=state.evidence[font.evidenceRef];
 assert.equal(event?.source_ref,font.source_ref);
 assert.equal(event?.verification_level,'tool_result_transcribed');
 assert.equal(event?.data?.sha256,EXAMPLE_FONT_TRANSCRIPT_SHA256);
 assert.deepEqual(checkpointFileEvidence(state,font.evidenceRef,fileEvidence),exampleFontTranscript(font));
 assert.equal(fileEvidence[EXAMPLE_FONT_PROPOSAL_PATH]?.sha256,EXAMPLE_FONT_PROPOSAL_SHA256);
}
const INLINE_LAYOUT_FIELDS=Object.freeze(['schemaVersion','proposalSHA256','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','mixedInlineRepairSHA256','checkpointEpoch','allowedProductPaths'].sort());
export function validateInlineLayoutRepairRecord(record,{epoch,mixed}={}){
 cpData(record);assert.ok(cpPlain(record));assert.deepEqual(Object.keys(record).sort(),INLINE_LAYOUT_FIELDS,'D06_EXACT_TEN_FIELDS');
 assert.equal(record.schemaVersion,'qf01-mixed-inline-layout-supplement/1');assert.equal(record.proposalSHA256,INLINE_LAYOUT_PROPOSAL_SHA256);assert.equal(record.quote,INLINE_LAYOUT_QUOTE);assert.equal(record.source_ref,INLINE_LAYOUT_CALL);assert.equal(record.verification_level,'conversation_transcribed');
 assert.match(record.evidenceRef??'',/^[A-Za-z0-9_-]{1,128}$/);for(const key of ['transcriptionSHA256','mixedInlineRepairSHA256','checkpointEpoch'])cpHash(record[key]);if(epoch!==undefined)assert.equal(record.checkpointEpoch,epoch);
 assert.deepEqual(record.allowedProductPaths,NEARBY_REPAIR_PRODUCT_PATHS);
 if(mixed!==undefined){validateMixedInlineRepairRecord(mixed,{epoch:record.checkpointEpoch});assert.equal(mixed.transcriptionSHA256,INLINE_LAYOUT_ORIGINAL_D05_ADOPTION_SHA256,'D06_ORIGINAL_ACTUAL_D05_ADOPTION');assert.equal(record.mixedInlineRepairSHA256,nativeDigest(mixed),'D06_SAME_EVENT_D05_RECORD_REQUIRED');}return record;
}
export function validateInlineLayoutRepairContinuation(previous,current,{mixed,previousMixed,epoch}={}){
 assert.ok(mixed,"D06_CURRENT_MIXED_REQUIRED");validateInlineLayoutRepairRecord(current,{mixed,epoch});if(previous!==null){assert.ok(previousMixed,"D06_PREVIOUS_MIXED_REQUIRED");validateInlineLayoutRepairRecord(previous,{mixed:previousMixed,epoch});for(const key of INLINE_LAYOUT_FIELDS.filter(k=>k!=='mixedInlineRepairSHA256'))assert.deepEqual(current[key],previous[key],'D06_PRESERVE_ACTUAL_ADOPTION');}return current;
}
export function requireInlineLayoutAfterActualAdoption({state,layout}){
 const prior=Object.values(state.evidence??{}).filter(e=>e.kind==='file'&&e.verification_level!=='simulation'&&e.data?.sha256===INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256);
 if(prior.length)assert.ok(layout&&prior.some(e=>e.id===layout.evidenceRef),'D06_ACTUAL_ADOPTION_REQUIRES_JOINT_LAYOUT_RECORD');return true;
}
export function currentInlineLayoutRepair(state,{mixed}={}){
 const r=state.checkpoint_definition_migration?.inlineLayoutRepair;if(!r)return null;
 const m=mixed??currentMixedInlineRepair(state);assert.ok(m,'D06_REQUIRES_CURRENT_D05');validateInlineLayoutRepairRecord(r,{epoch:state.checkpoint_definition_migration.checkpointEpoch,mixed:m});return r;
}
export function validateInlineLayoutRepairAdoption({state,record,mixed,fileEvidence,events,beforeSeq=Infinity}){
 validateInlineLayoutRepairRecord(record,{mixed});const ev=state.evidence[record.evidenceRef];assert.ok(events.some(e=>e.work===CP_PRIMARY&&e.kind==='evidence'&&e.seq<beforeSeq&&canonical(e.payload)===canonical(ev)),'D06_ACTUAL_ADOPTION_BEFORE_USE');
 const adopted=checkpointFileEvidence(state,record.evidenceRef,fileEvidence);assert.equal(record.transcriptionSHA256,ev.data.sha256);assert.equal(record.transcriptionSHA256,INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256,'D06_FIXED_ACTUAL_USER_ADOPTION_BYTES');
 assert.equal(adopted.schemaVersion,'qf01-d06-actual-user-adoption/1');assert.equal(adopted.proposalSHA256,INLINE_LAYOUT_PROPOSAL_SHA256);assert.equal(adopted.quote,INLINE_LAYOUT_QUOTE);assert.equal(adopted.source_ref,INLINE_LAYOUT_CALL);assert.equal(adopted.verification_level,'conversation_transcribed');assert.equal(adopted.adopted,true);
 assert.equal(adopted.baselineSourceSHA,MIXED_INLINE_BASELINE);assert.deepEqual(adopted.workingD05ProductSHA256,INLINE_LAYOUT_WORKING_D05_PRODUCT);assert.deepEqual(adopted.productPaths,NEARBY_REPAIR_PRODUCT_PATHS);assert.equal(adopted.originalD05ProposalSHA256,MIXED_INLINE_PROPOSAL_SHA256);assert.equal(adopted.originalD05ActualAdoptionSHA256,mixed.transcriptionSHA256);assert.equal(adopted.originalD05ActualAdoptionSHA256,INLINE_LAYOUT_ORIGINAL_D05_ADOPTION_SHA256);
 assert.equal(adopted.publicCodePathMaximum,20);assert.equal(adopted.publicProposalPathMaximum,2);assert.equal(adopted.publicProposalPath,INLINE_LAYOUT_PROPOSAL_PATH);assert.equal(adopted.originalD05PublicProposalPath,MIXED_INLINE_PROPOSAL_PATH);assert.equal(adopted.CIExecutionAuthorized,true);assert.equal(adopted.nativeLedgerOrLearningOrCredentialsIncluded,false);assert.equal(adopted.jointMigrationRequired,true);assert.equal(adopted.intermediateD05MigrationOrT02Performed,false);return record;
}
export function validateInlineLayoutProposalGitEntry(entries,raw,working){
 assert.deepEqual(Object.keys(entries),[INLINE_LAYOUT_PROPOSAL_PATH]);const entry=entries[INLINE_LAYOUT_PROPOSAL_PATH];assert.deepEqual(Object.keys(entry).sort(),['blobSHA','mode']);assert.equal(entry.mode,'100644','D06_PROPOSAL_GIT_MODE');
 assert.ok(Buffer.isBuffer(raw)&&Buffer.isBuffer(working));assert.equal(sha(raw),INLINE_LAYOUT_PROPOSAL_SHA256,'D06_ACTUAL_PUBLIC_PROPOSAL_GIT_BYTES');assert.deepEqual(working,raw,'D06_PROPOSAL_WORKING_GIT_BYTES');assert.equal(createHash('sha1').update(Buffer.from(`blob ${raw.length}\0`)).update(raw).digest('hex'),entry.blobSHA,'D06_PROPOSAL_GIT_BLOB');return true;
}
export function preservedMathRenderingRepair(state){
 const r=state.checkpoint_definition_migration?.mathRenderingRepair;validateMathRenderingRepairRecord(r);preservedNearbyRepair(state);
 assert.equal(nativeDigest(r),MIXED_INLINE_PREDECESSOR_DIGEST,'D05_AUTHENTIC_D04_PREDECESSOR');assert.equal(r.candidateAfterSHA,MIXED_INLINE_BASELINE);assert.deepEqual(r.afterRepair,MIXED_INLINE_BEFORE);
 assert.equal(r.definitionHash,'cfa299292ca0475a7bfb7ff35a801d567722a7da1d200d9af640850c7140ab6c');assert.equal(r.implementationHash,'d2baa59270f5d9eeed4e5e0ca179ffc530ac016a4808a7549587d044a974c596');return r;
}
export function currentMixedInlineRepair(state){
 const r=state.checkpoint_definition_migration?.mixedInlineRepair;if(!r)return null;
 validateMixedInlineRepairRecord(r,{epoch:state.checkpoint_definition_migration.checkpointEpoch});preservedMathRenderingRepair(state);
 assert.equal(r.candidateAfterSHA,state.candidate_sha);assert.equal(r.definitionHash,state.definition_hash);
 for(const[p,h]of Object.entries({...CP_REPAIRS,...r.afterRepair}))assert.equal(state.candidate_manifest[p],h,'D05_CURRENT_PRODUCT_MANIFEST');return r;
}
export function validateMixedInlineOwnerRevision(ownerState,primaryState,newPlan,{originalPlan,mathRecords,mixedRecords,epoch}){
 assert.ok(!primaryState.checkpoint_definition_migration?.inlineLayoutRepair,"D06_OWNER_CANNOT_REUSE_D05_ADOPTION");
 // Same-adoption binding only: neither a new semantic plan nor a new reply.
 const before=ownerState.plan??{},after=newPlan,bp=before.proposal??{},ap=after?.proposal??{};
 assert.ok(cpPlain(before)&&cpPlain(after)&&before.work_id===CHECKPOINT_RECOVERY_WORK&&after.work_id===CHECKPOINT_RECOVERY_WORK&&before.profile==='technical'&&after.profile==='technical'&&before.parent_work===CP_PRIMARY&&after.parent_work===CP_PRIMARY&&!before.workflow_version&&!before.simulation,'D05_OWNER_REVISION_WORK_SCOPE');
 for(const state of [ownerState,primaryState]){
  const claims=state.claims,paused=Object.hasOwn(state,'paused')?state.paused:false,patches=Object.hasOwn(state,'patches')?state.patches:{},external=Object.hasOwn(state,'external')?state.external:{};
  assert.ok((!claims||typeof claims==='object'&&Object.keys(claims).length===0)&&paused===false&&cpPlain(patches)&&cpPlain(external)&&Object.values(patches).every(p=>Boolean(p.completed))&&Object.values(external).every(p=>Boolean(p.outcome)),'D05_OWNER_REVISION_OPERATION_UNCERTAIN');
 }
 assert.ok(cpPlain(bp)&&cpPlain(ap)&&bp.hash===MIXED_INLINE_PROPOSAL_SHA256&&ap.hash===MIXED_INLINE_PROPOSAL_SHA256,'D05_OWNER_REVISION_SAME_ADOPTION_REQUIRED');
 assert.deepEqual(Object.keys(before).sort(),Object.keys(after).sort(),'D05_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 for(const key of Object.keys(before).filter(k=>!['proposal','protected_manifest'].includes(k)))assert.deepEqual(after[key],before[key],'D05_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 assert.deepEqual(Object.keys(bp).sort(),Object.keys(ap).sort());assert.ok(Object.hasOwn(bp,'currentMaterialSourceSHA'));
 for(const key of Object.keys(bp).filter(k=>k!=='currentMaterialSourceSHA'))assert.deepEqual(ap[key],bp[key],'D05_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 assert.ok(originalPlan.work_id===CHECKPOINT_RECOVERY_WORK&&originalPlan.proposal?.hash===CHECKPOINT_ADOPTION_SHA256&&Object.keys(originalPlan.source_manifest??{}).length===22,'D05_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE');
 for(const key of ['source_sha','source_manifest','rules','scope','parent_work','agent_team','source_extension'])assert.deepEqual(before[key]??null,originalPlan[key]??null,'D05_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE');
 const current=primaryState.checkpoint_definition_migration?.mixedInlineRepair;
 validateMixedInlineRepairRecord(current,{epoch});
 const historical=primaryState.checkpoint_definition_migration?.mathRenderingRepair;validateMathRenderingRepairRecord(historical,{epoch});
 assert.equal(nativeDigest(historical),MIXED_INLINE_PREDECESSOR_DIGEST,'D05_OWNER_AUTHENTIC_D04_HISTORY');assert.equal(historical.candidateAfterSHA,MIXED_INLINE_BASELINE);assert.deepEqual(historical.afterRepair,MIXED_INLINE_BEFORE);assert.ok(Array.isArray(mathRecords)&&mathRecords.filter(r=>canonical(r)===canonical(historical)).length===1,'D05_OWNER_ACTUAL_D04_HISTORY');
 assert.ok(primaryState.plan?.work_id===CP_PRIMARY&&primaryState.candidate_sha===current.candidateAfterSHA&&primaryState.definition_hash===current.definitionHash,'D05_OWNER_REVISION_CURRENT_PRIMARY');
 assert.ok(Array.isArray(mixedRecords)&&mixedRecords.length,'D05_OWNER_REVISION_ACTUAL_MATH_HISTORY');assert.deepEqual(mixedRecords.at(-1),current,'D05_OWNER_REVISION_ACTUAL_MATH_HISTORY');
 let previous=null;const history=[];
 for(const record of mixedRecords){validateMixedInlineRepairRecord(record,{epoch});validateMixedInlineRepairContinuation(previous,record,history,mixedInlineRollbackPreimages(mathRecords));previous=record;history.push(record);}
 const method=primaryState.informed_review_method??{},body=method.authority??{};
 assert.ok((Object.hasOwn(method,'revoked')?method.revoked:false)===false&&cpPlain(body)&&method.authorityRef===nativeDigest(body)&&body.schemaVersion==='qf01-informed-rereview-authority/1'&&body.proposalSHA256===INFORMED_REVIEW_PROPOSAL_SHA256&&body.work===CP_PRIMARY&&body.checkpointEpoch===epoch&&body.currentSourceSHA===current.candidateAfterSHA&&body.candidateManifestSHA256===nativeDigest(primaryState.candidate_manifest??{})&&body.definitionHash===current.definitionHash&&body.core?.definitionHash===current.definitionHash&&body.implementationHash===current.implementationHash&&body.evidenceRefs?.includes(current.evidenceRef)&&['independent','sourceFirst','firstPass'].every(k=>body[k]===false),'D05_OWNER_REVISION_CURRENT_AUTHORITY');
 const wrapper=ownerState.informed_technical_candidate_reconciliation??{},proof=wrapper.proof??{};
 assert.ok(cpPlain(proof)&&wrapper.proofRef===nativeDigest(proof)&&proof.schemaVersion==='qf01-informed-technical-candidate-proof/1'&&proof.work===CHECKPOINT_RECOVERY_WORK&&proof.parentWork===CP_PRIMARY&&proof.proposalSHA256===MIXED_INLINE_PROPOSAL_SHA256&&proof.checkpointEpoch===epoch&&proof.planSHA256===nativeDigest(before)&&proof.originalSourceSHA===originalPlan.source_sha&&proof.sourceManifestSHA256===nativeDigest(originalPlan.source_manifest??{})&&proof.candidateSHA===ownerState.candidate_sha&&proof.candidateSHA===bp.currentMaterialSourceSHA&&canonical(proof.candidateManifest)===canonical(ownerState.candidate_manifest)&&proof.writesExecuted===false&&proof.oldResultsTransferred===false,'D05_OWNER_REVISION_LAST_ACTUAL_OWNER_PROOF');
 const oldMixed=proof.gitProof?.currentMaterialGitProof?.mixedInlineRepair,matches=mixedRecords.filter(r=>canonical(r)===canonical(oldMixed));
 assert.deepEqual(proof.gitProof?.currentMaterialGitProof?.mathRenderingRepair,historical,'D05_OWNER_LAST_PROOF_PRESERVES_D04');
 assert.ok(matches.length===1&&oldMixed.candidateAfterSHA===ownerState.candidate_sha&&proof.core?.definitionHash===oldMixed.definitionHash&&proof.implementationHash===oldMixed.implementationHash,'D05_OWNER_REVISION_OLD_SOURCE_HISTORY');
 const original=originalPlan.protected_manifest??{},old=before.protected_manifest??{},next=after.protected_manifest??{};
 assert.ok(cpPlain(old)&&cpPlain(next)&&Object.keys(original).length===418,'D05_OWNER_REVISION_418_PROTECTIONS');assert.deepEqual(Object.keys(old).sort(),Object.keys(original).sort());assert.deepEqual(Object.keys(next).sort(),Object.keys(original).sort());
 for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.ok(original[p]===CP_REPAIRS[p]&&old[p]===oldMixed.afterRepair[p]&&next[p]===current.afterRepair[p],'D05_OWNER_REVISION_418_PROTECTIONS');
 for(const p of Object.keys(original).filter(p=>!NEARBY_REPAIR_PRODUCT_PATHS.includes(p)))assert.ok(old[p]===next[p]&&old[p]===original[p],'D05_OWNER_REVISION_418_PROTECTIONS');
 assert.ok(ap.currentMaterialSourceSHA===primaryState.candidate_sha&&ap.currentMaterialSourceSHA!==bp.currentMaterialSourceSHA,'D05_OWNER_REVISION_CURRENT_SOURCE_REQUIRED');
 return nativeJSONClone(after);
}
export function validateInlineLayoutOwnerRevision(ownerState,primaryState,newPlan,{originalPlan,mathRecords,mixedRecords,layoutRecords,epoch}){
 const before=ownerState.plan??{},after=newPlan,bp=before.proposal??{},ap=after?.proposal??{};
 const font=primaryState.checkpoint_definition_migration?.exampleMarkerFontRepair;
 const hadFont=bp.hash===EXAMPLE_FONT_PROPOSAL_SHA256;
 assert.ok(!hadFont||font,'D07_OWNER_ADOPTION_CANNOT_BE_STRIPPED');
 assert.ok(cpPlain(before)&&cpPlain(after)&&before.work_id===CHECKPOINT_RECOVERY_WORK&&after.work_id===CHECKPOINT_RECOVERY_WORK&&before.profile==='technical'&&after.profile==='technical'&&before.parent_work===CP_PRIMARY&&after.parent_work===CP_PRIMARY&&!before.workflow_version&&!before.simulation,'D06_OWNER_REVISION_WORK_SCOPE');
 for(const state of [ownerState,primaryState]){
  const claims=state.claims,paused=Object.hasOwn(state,'paused')?state.paused:false,patches=Object.hasOwn(state,'patches')?state.patches:{},external=Object.hasOwn(state,'external')?state.external:{};
  assert.ok((!claims||typeof claims==='object'&&Object.keys(claims).length===0)&&paused===false&&cpPlain(patches)&&cpPlain(external)&&Object.values(patches).every(p=>Boolean(p.completed))&&Object.values(external).every(p=>Boolean(p.outcome)),'D06_OWNER_REVISION_OPERATION_UNCERTAIN');
 }
 assert.ok(cpPlain(bp)&&cpPlain(ap)&&(hadFont||bp.hash===INLINE_LAYOUT_PROPOSAL_SHA256)&&ap.hash===(font?EXAMPLE_FONT_PROPOSAL_SHA256:INLINE_LAYOUT_PROPOSAL_SHA256),'D06_OWNER_REVISION_SAME_ADOPTION_REQUIRED');
 if(font)assert.equal(ap.id,EXAMPLE_FONT_PROPOSAL_ID,'D07_OWNER_NEW_ADOPTION_REQUIRED');
 assert.deepEqual(Object.keys(before).sort(),Object.keys(after).sort(),'D06_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 for(const key of Object.keys(before).filter(k=>!['proposal','protected_manifest'].includes(k)))assert.deepEqual(after[key],before[key],'D06_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 assert.deepEqual(Object.keys(bp).sort(),Object.keys(ap).sort());assert.ok(Object.hasOwn(bp,'currentMaterialSourceSHA'));
 const proposalChanges=new Set(['currentMaterialSourceSHA',...(font&&!hadFont?['id','hash']:[])]);
 for(const key of Object.keys(bp).filter(k=>!proposalChanges.has(k)))assert.deepEqual(ap[key],bp[key],'D06_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 assert.ok(originalPlan.work_id===CHECKPOINT_RECOVERY_WORK&&originalPlan.proposal?.hash===CHECKPOINT_ADOPTION_SHA256&&Object.keys(originalPlan.source_manifest??{}).length===22,'D06_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE');
 for(const key of ['source_sha','source_manifest','rules','scope','parent_work','agent_team','source_extension'])assert.deepEqual(before[key]??null,originalPlan[key]??null,'D06_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE');
 const current=primaryState.checkpoint_definition_migration?.mixedInlineRepair;
 validateMixedInlineRepairRecord(current,{epoch});
 const currentLayout=primaryState.checkpoint_definition_migration?.inlineLayoutRepair;validateInlineLayoutRepairRecord(currentLayout,{mixed:current,epoch});
 if(font)validateExampleFontRecord(font,current,currentLayout);
 assert.ok(Array.isArray(layoutRecords)&&layoutRecords.length&&layoutRecords.length===mixedRecords?.length,'D06_OWNER_ACTUAL_LAYOUT_HISTORY');assert.deepEqual(layoutRecords.at(-1),currentLayout);
 let previousLayout=null,previousMixed=null;
 for(let i=0;i<layoutRecords.length;i++){const layout=layoutRecords[i],mixed=mixedRecords[i];assert.ok(mixedRecords.filter(r=>nativeDigest(r)===layout.mixedInlineRepairSHA256).length===1,'D06_OWNER_ONE_TO_ONE_D05_ALIAS');validateInlineLayoutRepairContinuation(previousLayout,layout,{mixed,previousMixed,epoch});previousLayout=layout;previousMixed=mixed;}

 const historical=primaryState.checkpoint_definition_migration?.mathRenderingRepair;validateMathRenderingRepairRecord(historical,{epoch});
 assert.equal(nativeDigest(historical),MIXED_INLINE_PREDECESSOR_DIGEST,'D05_OWNER_AUTHENTIC_D04_HISTORY');assert.equal(historical.candidateAfterSHA,MIXED_INLINE_BASELINE);assert.deepEqual(historical.afterRepair,MIXED_INLINE_BEFORE);assert.ok(Array.isArray(mathRecords)&&mathRecords.filter(r=>canonical(r)===canonical(historical)).length===1,'D05_OWNER_ACTUAL_D04_HISTORY');
 assert.ok(primaryState.plan?.work_id===CP_PRIMARY&&primaryState.candidate_sha===current.candidateAfterSHA&&primaryState.definition_hash===current.definitionHash,'D06_OWNER_REVISION_CURRENT_PRIMARY');
 assert.ok(Array.isArray(mixedRecords)&&mixedRecords.length,'D06_OWNER_REVISION_ACTUAL_MATH_HISTORY');assert.deepEqual(mixedRecords.at(-1),current,'D06_OWNER_REVISION_ACTUAL_MATH_HISTORY');
 let previous=null;const history=[];
 for(const record of mixedRecords){validateMixedInlineRepairRecord(record,{epoch});validateMixedInlineRepairContinuation(previous,record,history,mixedInlineRollbackPreimages(mathRecords));previous=record;history.push(record);}
 const method=primaryState.informed_review_method??{},body=method.authority??{};
 assert.ok((Object.hasOwn(method,'revoked')?method.revoked:false)===false&&cpPlain(body)&&method.authorityRef===nativeDigest(body)&&body.schemaVersion==='qf01-informed-rereview-authority/1'&&body.proposalSHA256===INFORMED_REVIEW_PROPOSAL_SHA256&&body.work===CP_PRIMARY&&body.checkpointEpoch===epoch&&body.currentSourceSHA===current.candidateAfterSHA&&body.candidateManifestSHA256===nativeDigest(primaryState.candidate_manifest??{})&&body.definitionHash===current.definitionHash&&body.core?.definitionHash===current.definitionHash&&body.implementationHash===current.implementationHash&&body.evidenceRefs?.includes(current.evidenceRef)&&(!font||body.evidenceRefs.includes(font.evidenceRef))&&['independent','sourceFirst','firstPass'].every(k=>body[k]===false),'D06_OWNER_REVISION_CURRENT_AUTHORITY');
 const wrapper=ownerState.informed_technical_candidate_reconciliation??{},proof=wrapper.proof??{};
 assert.ok(cpPlain(proof)&&wrapper.proofRef===nativeDigest(proof)&&proof.schemaVersion==='qf01-informed-technical-candidate-proof/1'&&proof.work===CHECKPOINT_RECOVERY_WORK&&proof.parentWork===CP_PRIMARY&&proof.proposalSHA256===bp.hash&&proof.checkpointEpoch===epoch&&proof.planSHA256===nativeDigest(before)&&proof.originalSourceSHA===originalPlan.source_sha&&proof.sourceManifestSHA256===nativeDigest(originalPlan.source_manifest??{})&&proof.candidateSHA===ownerState.candidate_sha&&proof.candidateSHA===bp.currentMaterialSourceSHA&&canonical(proof.candidateManifest)===canonical(ownerState.candidate_manifest)&&proof.writesExecuted===false&&proof.oldResultsTransferred===false,'D06_OWNER_REVISION_LAST_ACTUAL_OWNER_PROOF');
 const oldMixed=proof.gitProof?.currentMaterialGitProof?.mixedInlineRepair,matches=mixedRecords.filter(r=>canonical(r)===canonical(oldMixed));
 assert.deepEqual(proof.gitProof?.currentMaterialGitProof?.mathRenderingRepair,historical,'D05_OWNER_LAST_PROOF_PRESERVES_D04');
 const oldLayout=proof.gitProof?.currentMaterialGitProof?.inlineLayoutRepair;
 assert.deepEqual(proof.gitProof?.currentMaterialGitProof?.exampleMarkerFontRepair??null,hadFont?font:null,'D07_OWNER_LAST_PROOF_ADOPTION');
 assert.ok(layoutRecords.filter(r=>canonical(r)===canonical(oldLayout)).length===1,'D06_OWNER_LAST_ACTUAL_LAYOUT_PROOF');validateInlineLayoutRepairRecord(oldLayout,{mixed:oldMixed,epoch});

 assert.ok(matches.length===1&&oldMixed.candidateAfterSHA===ownerState.candidate_sha&&proof.core?.definitionHash===oldMixed.definitionHash&&proof.implementationHash===oldMixed.implementationHash,'D06_OWNER_REVISION_OLD_SOURCE_HISTORY');
 const original=originalPlan.protected_manifest??{},old=before.protected_manifest??{},next=after.protected_manifest??{};
 assert.ok(cpPlain(old)&&cpPlain(next)&&Object.keys(original).length===418,'D06_OWNER_REVISION_418_PROTECTIONS');assert.deepEqual(Object.keys(old).sort(),Object.keys(original).sort());assert.deepEqual(Object.keys(next).sort(),Object.keys(original).sort());
 for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.ok(original[p]===CP_REPAIRS[p]&&old[p]===oldMixed.afterRepair[p]&&next[p]===current.afterRepair[p],'D06_OWNER_REVISION_418_PROTECTIONS');
 for(const p of Object.keys(original).filter(p=>!NEARBY_REPAIR_PRODUCT_PATHS.includes(p)))assert.ok(old[p]===next[p]&&old[p]===original[p],'D06_OWNER_REVISION_418_PROTECTIONS');
 assert.ok(ap.currentMaterialSourceSHA===primaryState.candidate_sha&&ap.currentMaterialSourceSHA!==bp.currentMaterialSourceSHA,'D06_OWNER_REVISION_CURRENT_SOURCE_REQUIRED');
 return nativeJSONClone(after);
}
export function validateMixedInlineRepairAdoption({state,record,fileEvidence,events,beforeSeq=Infinity}){
 validateMixedInlineRepairRecord(record);const ev=state.evidence[record.evidenceRef];assert.ok(events.some(e=>e.work===CP_PRIMARY&&e.kind==='evidence'&&e.seq<beforeSeq&&canonical(e.payload)===canonical(ev)),'D05_ACTUAL_ADOPTION_BEFORE_USE');
 const adopted=checkpointFileEvidence(state,record.evidenceRef,fileEvidence);assert.equal(record.transcriptionSHA256,ev.data.sha256);
 assert.equal(adopted.schemaVersion,'qf01-d05-actual-user-adoption/1');assert.equal(adopted.proposalSHA256,MIXED_INLINE_PROPOSAL_SHA256);assert.equal(adopted.inventorySHA256,MIXED_INLINE_INVENTORY_SHA256);assert.deepEqual(adopted.beforeRepair,MIXED_INLINE_BEFORE);assert.equal(adopted.quote,MIXED_INLINE_QUOTE);assert.equal(adopted.source_ref,MIXED_INLINE_CALL);assert.equal(adopted.verification_level,'conversation_transcribed');assert.equal(adopted.adopted,true);
 assert.equal(adopted.baselineSourceSHA,MIXED_INLINE_BASELINE);assert.deepEqual(adopted.productPaths,NEARBY_REPAIR_PRODUCT_PATHS);assert.equal(adopted.publicCodePathMaximum,20);assert.equal(adopted.publicProposalPath,MIXED_INLINE_PROPOSAL_PATH);assert.equal(adopted.nativeLedgerOrLearningOrCredentialsIncluded,false);
 assert.equal(adopted.originalD04MigrationEventHash,MIXED_INLINE_PREDECESSOR_EVENT);assert.equal(adopted.originalD04SupplementSHA256,MIXED_INLINE_PREDECESSOR_DIGEST);return record;
}
export function validateMixedInlineProposalGitEntry(entries,raw,working){
 assert.deepEqual(Object.keys(entries),[MIXED_INLINE_PROPOSAL_PATH],'D05_PROPOSAL_GIT_ENTRY_REQUIRED');const entry=entries[MIXED_INLINE_PROPOSAL_PATH];assert.deepEqual(Object.keys(entry).sort(),['blobSHA','mode']);assert.equal(entry.mode,'100644','D05_PROPOSAL_GIT_MODE');
 assert.ok(Buffer.isBuffer(raw)&&Buffer.isBuffer(working));assert.equal(sha(raw),MIXED_INLINE_PROPOSAL_SHA256,'D05_ACTUAL_PUBLIC_PROPOSAL_GIT_BYTES');assert.deepEqual(working,raw,'D05_PROPOSAL_WORKING_GIT_BYTES');assert.equal(createHash('sha1').update(Buffer.from(`blob ${raw.length}\0`)).update(raw).digest('hex'),entry.blobSHA,'D05_PROPOSAL_GIT_BLOB');return true;
}
export function preservedNearbyRepair(state){
 const r=state.checkpoint_definition_migration?.repairAdoption;validateNearbyRepairRecord(r);
 assert.equal(nativeDigest(r),MATH_RENDERING_PREDECESSOR_DIGEST,'D04_AUTHENTIC_D03_PREDECESSOR');assert.equal(r.candidateAfterSHA,MATH_RENDERING_BASELINE);assert.deepEqual(r.afterRepair,MATH_RENDERING_BEFORE);
 assert.equal(r.definitionHash,'459d541af32313c9ece595e1ca410597f4067d657c873da9cd0cffa40648c426');assert.equal(r.implementationHash,'1e209378e8dba1b95ff187ea69368240ae332409c3d49e4a150336c0f3343f8c');return r;
}
export function validateMathRenderingOwnerRevision(ownerState,primaryState,newPlan,{originalPlan,mathRecords,mixedRecords,layoutRecords,epoch}){
 if([INLINE_LAYOUT_PROPOSAL_SHA256,EXAMPLE_FONT_PROPOSAL_SHA256].includes(ownerState.plan?.proposal?.hash))return validateInlineLayoutOwnerRevision(ownerState,primaryState,newPlan,{originalPlan,mathRecords,mixedRecords,layoutRecords,epoch});
 if(ownerState.plan?.proposal?.hash===MIXED_INLINE_PROPOSAL_SHA256)return validateMixedInlineOwnerRevision(ownerState,primaryState,newPlan,{originalPlan,mathRecords,mixedRecords,epoch});
 assert.ok(!primaryState.checkpoint_definition_migration?.mixedInlineRepair,"D05_CANNOT_REUSE_D04_OWNER_REVISION");
 // Same-adoption binding only: neither a new semantic plan nor a new reply.
 const before=ownerState.plan??{},after=newPlan,bp=before.proposal??{},ap=after?.proposal??{};
 assert.ok(cpPlain(before)&&cpPlain(after)&&before.work_id===CHECKPOINT_RECOVERY_WORK&&after.work_id===CHECKPOINT_RECOVERY_WORK&&before.profile==='technical'&&after.profile==='technical'&&before.parent_work===CP_PRIMARY&&after.parent_work===CP_PRIMARY&&!before.workflow_version&&!before.simulation,'D04_OWNER_REVISION_WORK_SCOPE');
 for(const state of [ownerState,primaryState]){
  const claims=state.claims,paused=Object.hasOwn(state,'paused')?state.paused:false,patches=Object.hasOwn(state,'patches')?state.patches:{},external=Object.hasOwn(state,'external')?state.external:{};
  assert.ok((!claims||typeof claims==='object'&&Object.keys(claims).length===0)&&paused===false&&cpPlain(patches)&&cpPlain(external)&&Object.values(patches).every(p=>Boolean(p.completed))&&Object.values(external).every(p=>Boolean(p.outcome)),'D04_OWNER_REVISION_OPERATION_UNCERTAIN');
 }
 assert.ok(cpPlain(bp)&&cpPlain(ap)&&bp.hash===MATH_RENDERING_PROPOSAL_SHA256&&ap.hash===MATH_RENDERING_PROPOSAL_SHA256,'D04_OWNER_REVISION_SAME_ADOPTION_REQUIRED');
 assert.deepEqual(Object.keys(before).sort(),Object.keys(after).sort(),'D04_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 for(const key of Object.keys(before).filter(k=>!['proposal','protected_manifest'].includes(k)))assert.deepEqual(after[key],before[key],'D04_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 assert.deepEqual(Object.keys(bp).sort(),Object.keys(ap).sort());assert.ok(Object.hasOwn(bp,'currentMaterialSourceSHA'));
 for(const key of Object.keys(bp).filter(k=>k!=='currentMaterialSourceSHA'))assert.deepEqual(ap[key],bp[key],'D04_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS');
 assert.ok(originalPlan.work_id===CHECKPOINT_RECOVERY_WORK&&originalPlan.proposal?.hash===CHECKPOINT_ADOPTION_SHA256&&Object.keys(originalPlan.source_manifest??{}).length===22,'D04_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE');
 for(const key of ['source_sha','source_manifest','rules','scope','parent_work','agent_team','source_extension'])assert.deepEqual(before[key]??null,originalPlan[key]??null,'D04_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE');
 const current=primaryState.checkpoint_definition_migration?.mathRenderingRepair;
 validateMathRenderingRepairRecord(current,{epoch});
 assert.ok(primaryState.plan?.work_id===CP_PRIMARY&&primaryState.candidate_sha===current.candidateAfterSHA&&primaryState.definition_hash===current.definitionHash,'D04_OWNER_REVISION_CURRENT_PRIMARY');
 assert.ok(Array.isArray(mathRecords)&&mathRecords.length,'D04_OWNER_REVISION_ACTUAL_MATH_HISTORY');assert.deepEqual(mathRecords.at(-1),current,'D04_OWNER_REVISION_ACTUAL_MATH_HISTORY');
 let previous=null;const history=[];
 for(const record of mathRecords){validateMathRenderingRepairRecord(record,{epoch});validateMathRenderingRepairContinuation(previous,record,history);previous=record;history.push(record);}
 const method=primaryState.informed_review_method??{},body=method.authority??{};
 assert.ok((Object.hasOwn(method,'revoked')?method.revoked:false)===false&&cpPlain(body)&&method.authorityRef===nativeDigest(body)&&body.schemaVersion==='qf01-informed-rereview-authority/1'&&body.proposalSHA256===INFORMED_REVIEW_PROPOSAL_SHA256&&body.work===CP_PRIMARY&&body.checkpointEpoch===epoch&&body.currentSourceSHA===current.candidateAfterSHA&&body.candidateManifestSHA256===nativeDigest(primaryState.candidate_manifest??{})&&body.definitionHash===current.definitionHash&&body.core?.definitionHash===current.definitionHash&&body.implementationHash===current.implementationHash&&body.evidenceRefs?.includes(current.evidenceRef)&&['independent','sourceFirst','firstPass'].every(k=>body[k]===false),'D04_OWNER_REVISION_CURRENT_AUTHORITY');
 const wrapper=ownerState.informed_technical_candidate_reconciliation??{},proof=wrapper.proof??{};
 assert.ok(cpPlain(proof)&&wrapper.proofRef===nativeDigest(proof)&&proof.schemaVersion==='qf01-informed-technical-candidate-proof/1'&&proof.work===CHECKPOINT_RECOVERY_WORK&&proof.parentWork===CP_PRIMARY&&proof.proposalSHA256===MATH_RENDERING_PROPOSAL_SHA256&&proof.checkpointEpoch===epoch&&proof.planSHA256===nativeDigest(before)&&proof.originalSourceSHA===originalPlan.source_sha&&proof.sourceManifestSHA256===nativeDigest(originalPlan.source_manifest??{})&&proof.candidateSHA===ownerState.candidate_sha&&proof.candidateSHA===bp.currentMaterialSourceSHA&&canonical(proof.candidateManifest)===canonical(ownerState.candidate_manifest)&&proof.writesExecuted===false&&proof.oldResultsTransferred===false,'D04_OWNER_REVISION_LAST_ACTUAL_OWNER_PROOF');
 const oldMath=proof.gitProof?.currentMaterialGitProof?.mathRenderingRepair,matches=mathRecords.filter(r=>canonical(r)===canonical(oldMath));
 assert.ok(matches.length===1&&oldMath.candidateAfterSHA===ownerState.candidate_sha&&proof.core?.definitionHash===oldMath.definitionHash&&proof.implementationHash===oldMath.implementationHash,'D04_OWNER_REVISION_OLD_SOURCE_HISTORY');
 const original=originalPlan.protected_manifest??{},old=before.protected_manifest??{},next=after.protected_manifest??{};
 assert.ok(cpPlain(old)&&cpPlain(next)&&Object.keys(original).length===418,'D04_OWNER_REVISION_418_PROTECTIONS');assert.deepEqual(Object.keys(old).sort(),Object.keys(original).sort());assert.deepEqual(Object.keys(next).sort(),Object.keys(original).sort());
 for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.ok(original[p]===CP_REPAIRS[p]&&old[p]===oldMath.afterRepair[p]&&next[p]===current.afterRepair[p],'D04_OWNER_REVISION_418_PROTECTIONS');
 for(const p of Object.keys(original).filter(p=>!NEARBY_REPAIR_PRODUCT_PATHS.includes(p)))assert.ok(old[p]===next[p]&&old[p]===original[p],'D04_OWNER_REVISION_418_PROTECTIONS');
 assert.ok(ap.currentMaterialSourceSHA===primaryState.candidate_sha&&ap.currentMaterialSourceSHA!==bp.currentMaterialSourceSHA,'D04_OWNER_REVISION_CURRENT_SOURCE_REQUIRED');
 return nativeJSONClone(after);
}
export function validateCheckpointIntentClosureFields(kind,payload){
 if(kind==='patch_intent')assert.ok(!Object.hasOwn(payload,'completed'),'CHECKPOINT_INTENT_NOT_COMPLETION_EVENT');
 if(kind==='external_intent')assert.ok(!Object.hasOwn(payload,'outcome'),'CHECKPOINT_INTENT_NOT_COMPLETION_EVENT');
 return true;
}
export function currentMathRenderingRepair(state){
 if(state.checkpoint_definition_migration?.mixedInlineRepair)return preservedMathRenderingRepair(state);
 const r=state.checkpoint_definition_migration?.mathRenderingRepair;if(!r)return null;
 validateMathRenderingRepairRecord(r,{epoch:state.checkpoint_definition_migration.checkpointEpoch});preservedNearbyRepair(state);
 assert.equal(r.candidateAfterSHA,state.candidate_sha);assert.equal(r.definitionHash,state.definition_hash);
 for(const[p,h]of Object.entries({...CP_REPAIRS,...r.afterRepair}))assert.equal(state.candidate_manifest[p],h,'D04_CURRENT_PRODUCT_MANIFEST');return r;
}
export function currentProductRepairContext(state){
 const mixed=currentMixedInlineRepair(state),layout=currentInlineLayoutRepair(state,{mixed}),math=mixed?preservedMathRenderingRepair(state):currentMathRenderingRepair(state),nearby=math?preservedNearbyRepair(state):currentNearbyRepair(state);
 const font=state.checkpoint_definition_migration?.exampleMarkerFontRepair??null;
 if(font)validateExampleFontRecord(font,mixed,layout);
 return {nearbyRepair:nearby,mathRenderingRepair:math,mixedInlineRepair:mixed,inlineLayoutRepair:layout,exampleMarkerFontRepair:font,
  effectiveAfter:{...CP_REPAIRS,...(mixed?.afterRepair??math?.afterRepair??nearby?.afterRepair??{})},
  ownerProposalSHA256:font?EXAMPLE_FONT_PROPOSAL_SHA256:layout?INLINE_LAYOUT_PROPOSAL_SHA256:mixed?MIXED_INLINE_PROPOSAL_SHA256:math?MATH_RENDERING_PROPOSAL_SHA256:nearby?NEARBY_REPAIR_PROPOSAL_SHA256:INFORMED_REVIEW_PROPOSAL_SHA256};
}
export function validateMathRenderingRepairAdoption({state,record,fileEvidence,events,beforeSeq=Infinity}){
 validateMathRenderingRepairRecord(record);const ev=state.evidence[record.evidenceRef];assert.ok(events.some(e=>e.work===CP_PRIMARY&&e.kind==='evidence'&&e.seq<beforeSeq&&canonical(e.payload)===canonical(ev)),'D04_ACTUAL_ADOPTION_BEFORE_USE');
 const adopted=checkpointFileEvidence(state,record.evidenceRef,fileEvidence);assert.equal(record.transcriptionSHA256,ev.data.sha256);
 assert.equal(adopted.schemaVersion,'qf01-d04-actual-user-adoption/1');assert.equal(adopted.proposalSHA256,MATH_RENDERING_PROPOSAL_SHA256);assert.equal(adopted.quote,MATH_RENDERING_QUOTE);assert.equal(adopted.source_ref,MATH_RENDERING_CALL);assert.equal(adopted.verification_level,'conversation_transcribed');assert.equal(adopted.adopted,true);
 assert.equal(adopted.baselineSourceSHA,MATH_RENDERING_BASELINE);assert.deepEqual(adopted.productPaths,NEARBY_REPAIR_PRODUCT_PATHS);assert.equal(adopted.publicCodePathMaximum,20);assert.equal(adopted.publicProposalPath,MATH_RENDERING_PROPOSAL_PATH);assert.equal(adopted.nativeLedgerOrLearningOrCredentialsIncluded,false);
 assert.equal(adopted.originalD03MigrationEventHash,MATH_RENDERING_PREDECESSOR_EVENT);assert.equal(adopted.originalD03SupplementSHA256,MATH_RENDERING_PREDECESSOR_DIGEST);return record;
}
export function validateMathRenderingProposalGitEntry(entries,raw,working){
 assert.deepEqual(Object.keys(entries),[MATH_RENDERING_PROPOSAL_PATH],'D04_PROPOSAL_GIT_ENTRY_REQUIRED');const entry=entries[MATH_RENDERING_PROPOSAL_PATH];assert.deepEqual(Object.keys(entry).sort(),['blobSHA','mode']);assert.equal(entry.mode,'100644','D04_PROPOSAL_GIT_MODE');
 assert.ok(Buffer.isBuffer(raw)&&Buffer.isBuffer(working));assert.equal(sha(raw),MATH_RENDERING_PROPOSAL_SHA256,'D04_ACTUAL_PUBLIC_PROPOSAL_GIT_BYTES');assert.deepEqual(working,raw,'D04_PROPOSAL_WORKING_GIT_BYTES');assert.equal(createHash('sha1').update(Buffer.from(`blob ${raw.length}\0`)).update(raw).digest('hex'),entry.blobSHA,'D04_PROPOSAL_GIT_BLOB');return true;
}
export function validateProductRepairGitProof(git,math=git.mathRenderingRepair??null,mixed=git.mixedInlineRepair??null,layout=git.inlineLayoutRepair??null){
 const font=git.exampleMarkerFontRepair??null;
 if(font)validateExampleFontRecord(font,mixed,layout);else assert.ok(!Object.hasOwn(git,'exampleMarkerFontRepair'),'D07_UNADOPTED_GIT_FIELDS');
 if(layout){assert.ok(mixed,'D06_GIT_REQUIRES_D05');validateInlineLayoutRepairRecord(layout,{mixed});assert.deepEqual(git.inlineLayoutRepair,layout);}else assert.ok(!Object.hasOwn(git,'inlineLayoutRepair'),'D06_UNADOPTED_GIT_FIELDS');
 if(mixed){
  validateMixedInlineRepairRecord(mixed);assert.deepEqual(git.mixedInlineRepair,mixed);assert.equal(git.candidateSHA,mixed.candidateAfterSHA);
  preservedMathRenderingRepair({checkpoint_definition_migration:{repairAdoption:git.nearbyRepair,mathRenderingRepair:math}});
  const historical={...git,candidateSHA:MIXED_INLINE_BASELINE};delete historical.mixedInlineRepair;delete historical.mixedInlineChangedPaths;delete historical.inlineLayoutRepair;delete historical.exampleMarkerFontRepair;validateProductRepairGitProof(historical,math,null,null);
  const allowed=new Set([...NEARBY_REPAIR_PRODUCT_PATHS,...NEARBY_CORE_PATHS,MIXED_INLINE_PROPOSAL_PATH,...(layout?[INLINE_LAYOUT_PROPOSAL_PATH]:[]),...(font?[EXAMPLE_FONT_PROPOSAL_PATH]:[])]);
  assert.ok(Array.isArray(git.mixedInlineChangedPaths)&&git.mixedInlineChangedPaths.length&&new Set(git.mixedInlineChangedPaths).size===git.mixedInlineChangedPaths.length&&git.mixedInlineChangedPaths.every(p=>allowed.has(p)),'D05_COMPLETE_DIFF_WITHIN_FOURTEEN');
  assert.ok(git.mixedInlineChangedPaths.includes(MIXED_INLINE_PROPOSAL_PATH));if(layout)assert.ok(git.mixedInlineChangedPaths.includes(INLINE_LAYOUT_PROPOSAL_PATH));if(font)assert.ok(git.mixedInlineChangedPaths.includes(EXAMPLE_FONT_PROPOSAL_PATH));for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.equal(git.mixedInlineChangedPaths.includes(p),mixed.afterRepair[p]!==mixed.beforeRepair[p]);return true;
 }
 assert.ok(!Object.hasOwn(git,'mixedInlineRepair')&&!Object.hasOwn(git,'mixedInlineChangedPaths'),'D05_UNADOPTED_GIT_FIELDS');
 if(!math){assert.ok(!Object.hasOwn(git,'mathRenderingRepair')&&!Object.hasOwn(git,'mathRenderingChangedPaths'),'D04_UNADOPTED_GIT_FIELDS');return validateNearbyGitProof(git,git.nearbyRepair??null);}
 validateMathRenderingRepairRecord(math);assert.deepEqual(git.mathRenderingRepair,math);assert.equal(git.candidateSHA,math.candidateAfterSHA);
 preservedNearbyRepair({checkpoint_definition_migration:{repairAdoption:git.nearbyRepair}});
 validateNearbyGitProof({...git,candidateSHA:MATH_RENDERING_BASELINE},git.nearbyRepair);
 const allowed=new Set([...NEARBY_REPAIR_PRODUCT_PATHS,...NEARBY_CORE_PATHS,MATH_RENDERING_PROPOSAL_PATH]);
 assert.ok(Array.isArray(git.mathRenderingChangedPaths)&&git.mathRenderingChangedPaths.length&&new Set(git.mathRenderingChangedPaths).size===git.mathRenderingChangedPaths.length&&git.mathRenderingChangedPaths.every(p=>allowed.has(p)),'D04_COMPLETE_DIFF_WITHIN_FOURTEEN');
 assert.ok(git.mathRenderingChangedPaths.includes(MATH_RENDERING_PROPOSAL_PATH));for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.equal(git.mathRenderingChangedPaths.includes(p),math.afterRepair[p]!==math.beforeRepair[p]);return true;
}
export function validateProductOwnerProtection(current,original,repair,math,mixed=null){
 if(mixed){validateMixedInlineRepairRecord(mixed);assert.deepEqual(Object.keys(current).sort(),Object.keys(original).sort(),"D05_RETAIN_PROTECTED_KEYS");const expected={...original};for(const p of NEARBY_REPAIR_PRODUCT_PATHS){assert.equal(original[p],CP_REPAIRS[p]);expected[p]=mixed.afterRepair[p];}assert.deepEqual(current,expected,"D05_ONLY_TWO_CURRENT_PROTECTED_HASHES");return true;}
 if(!math)return validateNearbyOwnerProtection(current,original,repair);
 validateMathRenderingRepairRecord(math);assert.deepEqual(Object.keys(current).sort(),Object.keys(original).sort(),'D04_RETAIN_PROTECTED_KEYS');const expected={...original};
 for(const p of NEARBY_REPAIR_PRODUCT_PATHS){assert.equal(original[p],CP_REPAIRS[p]);expected[p]=math.afterRepair[p];}assert.deepEqual(current,expected,'D04_ONLY_TWO_CURRENT_PROTECTED_HASHES');return true;
}
export function validateMathRenderingFindingReport({state,output,target,codeReceiptRefs,fileEvidence,events,beforeSeq}){
 if(!currentMathRenderingRepair(state)||output.facet!=='render')return true;
 const original=state.evidence[MATH_RENDERING_EVIDENCE];assert.ok(original&&original.verification_level!=='simulation');assert.equal(original.data.source_sha,MATH_RENDERING_BASELINE);assert.equal(original.data.sha256,'8208aca84410fa62975a3b129f30d4b16d92c909780002af59316f41fedc8037');
 assert.ok(events.some(e=>e.seq<beforeSeq&&e.work===CP_PRIMARY&&e.kind==='evidence'&&canonical(e.payload)===canonical(original)),'D04_ORIGINAL_C_DIAGNOSTIC_EVENT');const old=checkpointFileEvidence(state,MATH_RENDERING_EVIDENCE,fileEvidence);
 assert.equal(old.schemaVersion,'qf01-current-c-open-prose-math-finding/1');assert.equal(old.findingId,MATH_RENDERING_FINDING);assert.equal(old.sourceSHA,MATH_RENDERING_BASELINE);assert.equal(old.status,'OPEN_CONFIRMED_CURRENT_C');assert.equal(old.newProductRepairApplied,false);assert.equal(old.blocksMaterialR04PASS,true);
 const findings=output.findings.filter(f=>f.findingId===MATH_RENDERING_FINDING);assert.equal(findings.length,1,'D04_KNOWN_FINDING_REQUIRED_EACH_RENDER_REPORT');const f=findings[0];assert.equal(f.resolution,'VERIFIED_FIXED');assert.equal(f.reexaminesEvidenceRef,MATH_RENDERING_EVIDENCE);assert.ok(f.reason?.trim());assert.equal(f.claimRef,output.claimRef);assert.equal(f.facet,'render');
 assert.ok(Array.isArray(output.codeReceiptRefs)&&output.codeReceiptRefs.length&&new Set(output.codeReceiptRefs).size===output.codeReceiptRefs.length&&output.codeReceiptRefs.every(r=>codeReceiptRefs.includes(r))&&target.artifactRefs.every(r=>output.codeReceiptRefs.includes(r)),'D04_FINDING_CURRENT_CODE_REQUIRED');
 assert.ok(Array.isArray(f.evidenceRefs)&&f.evidenceRefs.length&&new Set(f.evidenceRefs).size===f.evidenceRefs.length&&f.evidenceRefs.every(ref=>output.evidenceRefs.includes(ref)),'D04_CURRENT_REPORT_EVIDENCE');
 assert.ok(f.evidenceRefs.some(ref=>{const e=state.evidence[ref],d=e?.data,v=d?.math_prose_rendering;if(e?.kind!=='check'||e.verification_level!=='local_execution'||d.status!=='PASS'||d.source_sha!==state.candidate_sha||!v)return false;
  assert.ok(events.some(row=>row.seq<beforeSeq&&row.work===CP_PRIMARY&&row.kind==='evidence'&&canonical(row.payload)===canonical(e)),'D04_MEASUREMENTS_BEFORE_SEAL');assert.equal(v.findingId,MATH_RENDERING_FINDING);assert.equal(v.status,'PASS');assert.ok(Array.isArray(v.widths)&&v.widths.length===4&&v.widths.every(Number.isSafeInteger));assert.deepEqual([...v.widths].sort((a,b)=>a-b),[320,390,430,1440]);assert.equal(v.sampleCount,420);
  assert.ok(Number.isSafeInteger(v.visualLineSampleCount)&&v.visualLineSampleCount===420,'D04_ACTUAL_VISUAL_LINE_SAMPLES');
  for(const key of ['unverified','missingMathUnits','unexpectedMathUnits','splitMathUnits','unitErrors','sourceMismatch','visualLineUnverified'])assert.ok(Number.isSafeInteger(v[key])&&v[key]===0,'D04_ACTUAL_INTEGER_ZERO_'+key);return true;}),'D04_ACTUAL_CURRENT_FOUR_WIDTH_MEASUREMENTS');return true;
}

export function validateMixedInlineMeasurements(v){
 assert.ok(cpPlain(v));assert.equal(v.schemaVersion,'qf01-mixed-inline-surfaces-measurements/1');assert.equal(v.status,'PASS');assert.equal(v.inventorySHA256,MIXED_INLINE_INVENTORY_SHA256);assert.ok(Array.isArray(v.findingIds)&&v.findingIds.length===3&&new Set(v.findingIds).size===3&&v.findingIds.every(id=>MIXED_INLINE_FINDINGS.includes(id)));
 assert.ok(Array.isArray(v.widths)&&v.widths.length===4&&v.widths.every(Number.isSafeInteger));assert.deepEqual([...v.widths].sort((a,b)=>a-b),[320,390,430,1440]);
 assert.ok(cpPlain(v.groups));assert.deepEqual(Object.keys(v.groups).sort(),['help','main','secondHint']);
 for(const [name,count]of Object.entries({main:420,help:280,secondHint:140})){
  const g=v.groups[name];assert.ok(cpPlain(g));assert.equal(g.sampleCount,count);assert.equal(g.visualLineSampleCount,count);assert.ok(Number.isSafeInteger(g.measurementCount)&&g.measurementCount>0,'D05_ACTUAL_MEASUREMENT_COUNT');
  for(const key of ['unverified','missingMathUnits','unexpectedMathUnits','splitMathUnits','unitErrors','sourceMismatch','visualLineUnverified','proseFlowUnverified','fragmentedProse','missingSourceCoverage','unexpectedSourceCoverage','sourceCoverageUnverified'])assert.ok(Number.isSafeInteger(g[key])&&g[key]===0,'D05_ACTUAL_INTEGER_ZERO_'+name+'_'+key);
 }
 assert.ok(cpPlain(v.sourceCoverage));assert.deepEqual(Object.keys(v.sourceCoverage).sort(),['choice','marker']);
 for(const [name,count]of Object.entries({marker:23,choice:24})){const r=v.sourceCoverage[name];assert.ok(cpPlain(r));for(const key of ['expected','observed','unverified'])assert.ok(Number.isSafeInteger(r[key]));assert.equal(r.expected,count);assert.equal(r.observed,count);assert.equal(r.unverified,0);}
 return v;
}
export function validateMixedInlineFindingReport({state,output,target,codeReceiptRefs,fileEvidence,events,beforeSeq}){
 if(!currentMixedInlineRepair(state)||output.facet!=='render')return true;
 const original=state.evidence[MIXED_INLINE_EVIDENCE];assert.ok(original&&original.verification_level!=='simulation');assert.equal(original.data.source_sha,MIXED_INLINE_BASELINE);assert.equal(original.data.sha256,'e4bd2ac4703abcec535896300d1e7bc90c707d1df9b3b7faf282db09191635fb');
 assert.ok(events.some(e=>e.seq<beforeSeq&&e.work===CP_PRIMARY&&e.kind==='evidence'&&canonical(e.payload)===canonical(original)),'D05_ORIGINAL_D3_DIAGNOSTIC_EVENT');const old=checkpointFileEvidence(state,MIXED_INLINE_EVIDENCE,fileEvidence);
 assert.equal(old.schemaVersion,'qf01-d3-open-other-inline-surfaces/1');assert.equal(old.status,'OPEN_CONFIRMED_CURRENT_D3');assert.equal(old.sourceSHA,MIXED_INLINE_BASELINE);assert.deepEqual(old.findingIds,MIXED_INLINE_FINDINGS);
 assert.ok(Array.isArray(output.codeReceiptRefs)&&output.codeReceiptRefs.length&&new Set(output.codeReceiptRefs).size===output.codeReceiptRefs.length&&output.codeReceiptRefs.every(r=>codeReceiptRefs.includes(r))&&target.artifactRefs.every(r=>output.codeReceiptRefs.includes(r)),'D05_FINDING_CURRENT_CODE_REQUIRED');
 for(const findingId of MIXED_INLINE_FINDINGS){
  const findings=output.findings.filter(f=>f.findingId===findingId);assert.equal(findings.length,1,'D05_KNOWN_FINDING_REQUIRED_EACH_RENDER_REPORT');const f=findings[0];assert.equal(f.resolution,'VERIFIED_FIXED');assert.equal(f.reexaminesEvidenceRef,MIXED_INLINE_EVIDENCE);assert.ok(f.reason?.trim());assert.equal(f.claimRef,output.claimRef);assert.equal(f.facet,'render');
  assert.ok(Array.isArray(f.evidenceRefs)&&f.evidenceRefs.length&&new Set(f.evidenceRefs).size===f.evidenceRefs.length&&f.evidenceRefs.every(ref=>output.evidenceRefs.includes(ref)),'D05_CURRENT_REPORT_EVIDENCE');
  assert.ok(f.evidenceRefs.some(ref=>{const e=state.evidence[ref],d=e?.data;if(e?.kind!=='check'||e.verification_level!=='local_execution'||d.status!=='PASS'||d.source_sha!==state.candidate_sha||!d.mixed_inline_rendering)return false;
   assert.ok(events.some(row=>row.seq<beforeSeq&&row.work===CP_PRIMARY&&row.kind==='evidence'&&canonical(row.payload)===canonical(e)),'D05_MEASUREMENTS_BEFORE_SEAL');validateMixedInlineMeasurements(d.mixed_inline_rendering);return true;}),'D05_ACTUAL_CURRENT_FOUR_WIDTH_MEASUREMENTS');
 }
 return true;
}

export function validateInlineLayoutMeasurements(v){
 assert.ok(cpPlain(v));assert.equal(v.schemaVersion,'qf01-mixed-inline-layout-measurements/1');assert.equal(v.status,'PASS');assert.equal(v.findingId,INLINE_LAYOUT_FINDING);assert.equal(v.imageGeometryStable,true,'D06_IMAGE_GEOMETRY_MUST_BE_STABLE');
 assert.ok(Array.isArray(v.widths)&&v.widths.length===4&&v.widths.every(Number.isSafeInteger));assert.deepEqual([...v.widths].sort((a,b)=>a-b),[320,390,430,1440]);
 const group=(g,count)=>{assert.ok(cpPlain(g));assert.equal(g.sampleCount,count);assert.equal(g.parentContainmentSampleCount,count);assert.ok(Number.isSafeInteger(g.measuredAncestorCount)&&g.measuredAncestorCount>0,'D06_ACTUAL_APPLICABLE_ANCESTORS');assert.ok(Number.isSafeInteger(g.notApplicableAncestorCount)&&g.notApplicableAncestorCount>=0,'D06_DISTINCT_NOT_APPLICABLE_ANCESTORS');for(const key of ['unverified','overflowingFlowCount','overflowingMathBaseCount','missingApplicableAncestorCount'])assert.ok(Number.isSafeInteger(g[key])&&g[key]===0,'D06_MEASURED_INTEGER_ZERO_'+key);};
 assert.ok(cpPlain(v.groups));assert.deepEqual(Object.keys(v.groups).sort(),['help','main','secondHint']);for(const [name,count]of Object.entries({main:420,help:280,secondHint:140}))group(v.groups[name],count);
 assert.ok(Array.isArray(v.boundarySamples)&&v.boundarySamples.length===4,'D06_FOUR_ACTUAL_BOUNDARY_SAMPLES');const seen=new Set();
 const sources={secondHint:{interactionId:'qf01-r3-n04-value-meaning-answer',sourceField:'hints',index:1,rawUTF8SHA256:'b956e8503daf7f0cb588241191ccd86d095f581af24bf7b8db83a54cda11f97f'},widestMath:{interactionId:'qf01-n12a-answer',sourceField:'hints',index:1,rawUTF8SHA256:'9c685dc88304fcd539cccf32d0b89c83ec8ff57b6df6afa0f6450cf0ff4559d6'}};
 for(const row of v.boundarySamples){assert.ok(cpPlain(row)&&[360,361].includes(row.width)&&Object.hasOwn(sources,row.case));const key=row.width+'|'+row.case;assert.ok(!seen.has(key),'D06_DUPLICATE_BOUNDARY_SAMPLE');seen.add(key);group(row,1);assert.deepEqual(row.source,sources[row.case],'D06_ACTUAL_BOUNDARY_SOURCE');for(const name of ['fontPx','naturalWidthPx','availableWidthPx'])assert.ok(typeof row[name]==='number'&&Number.isFinite(row[name])&&row[name]>0,'D06_ACTUAL_BOUNDARY_GEOMETRY_'+name);assert.equal(row.fontPx,21.78,'D06_BOUNDARY_FONT_UNCHANGED');assert.ok(row.naturalWidthPx<=row.availableWidthPx+0.05,'D06_WHOLE_MATH_WITHIN_REAL_AVAILABLE_WIDTH');}
 return v;
}
export function validateInlineLayoutFindingReport({state,output,target,codeReceiptRefs,fileEvidence,events,beforeSeq}){
 if(!currentInlineLayoutRepair(state)||output.facet!=='render')return true;
 const original=state.evidence[INLINE_LAYOUT_EVIDENCE];assert.ok(original?.kind==='file'&&original.verification_level!=='simulation');assert.equal(original.data.sha256,'a60d25d638afddfc8f0782f559fec63f05774af743e8601830765adcc42df718');assert.ok(events.some(e=>e.seq<beforeSeq&&e.work===CP_PRIMARY&&e.kind==='evidence'&&canonical(e.payload)===canonical(original)),'D06_ACTUAL_WORKING_DIAGNOSTIC_EVENT');
 const old=checkpointFileEvidence(state,INLINE_LAYOUT_EVIDENCE,fileEvidence);assert.equal(old.schemaVersion,'qf01-d05-working-second-hint-overflow-finding/1');assert.equal(old.findingId,INLINE_LAYOUT_FINDING);assert.equal(old.status,'OPEN_CONFIRMED_WORKING_IMPLEMENTATION');assert.equal(old.actualNativeCandidateSHA,MIXED_INLINE_BASELINE);assert.equal(old.newActualGitSHA,null);assert.equal(old.workingRendererSHA256,'b891ae407065fbedc4631b5eb949e9568a298ec8a026162f9caf495dff665126');assert.equal(old.workingTestSHA256,'f62b79a47e859d4b7ce64bca5544df1e58f92f849a43de21eaeba8364ebba270');assert.equal(old.blocksMaterialPASS,true);
 const findings=output.findings.filter(f=>f.findingId===INLINE_LAYOUT_FINDING);assert.equal(findings.length,1,'D06_CURRENT_REPORT_WIDTH_FINDING_REQUIRED');const f=findings[0];assert.equal(f.resolution,'VERIFIED_FIXED');assert.equal(f.reexaminesEvidenceRef,INLINE_LAYOUT_EVIDENCE);assert.ok(f.reason?.trim());assert.equal(f.claimRef,output.claimRef);assert.equal(f.facet,'render');
 assert.ok(Array.isArray(output.codeReceiptRefs)&&output.codeReceiptRefs.length&&new Set(output.codeReceiptRefs).size===output.codeReceiptRefs.length&&output.codeReceiptRefs.every(r=>codeReceiptRefs.includes(r))&&target.artifactRefs.every(r=>output.codeReceiptRefs.includes(r)),'D06_CURRENT_CODE_REQUIRED');assert.ok(Array.isArray(f.evidenceRefs)&&f.evidenceRefs.length&&new Set(f.evidenceRefs).size===f.evidenceRefs.length&&f.evidenceRefs.every(ref=>output.evidenceRefs.includes(ref)),'D06_CURRENT_WIDTH_REPORT_EVIDENCE');
 assert.ok(f.evidenceRefs.some(ref=>{const e=state.evidence[ref],d=e?.data;if(e?.kind!=='check'||e.verification_level!=='local_execution'||d.status!=='PASS'||d.source_sha!==state.candidate_sha||!d.inline_layout_rendering)return false;assert.ok(events.some(row=>row.seq<beforeSeq&&row.work===CP_PRIMARY&&row.kind==='evidence'&&canonical(row.payload)===canonical(e)),'D06_MEASUREMENTS_BEFORE_SEAL');validateInlineLayoutMeasurements(d.inline_layout_rendering);return true;}),'D06_ACTUAL_CURRENT_PARENT_WIDTH_MEASUREMENTS');return true;
}

export function replayCheckpointExport({originSeed,originContractRaw,exportEnvelope}){
 cpData(originSeed);cpData(exportEnvelope);assert.equal(sha(originContractRaw),CHECKPOINT_ORIGIN_CONTRACT_SHA256,'CHECKPOINT_ORIGINAL_CONTRACT_BYTES');
 const original=JSON.parse(Buffer.isBuffer(originContractRaw)?originContractRaw.toString('utf8'):originContractRaw);
 assert.equal(originSeed.schemaVersion,'qf01-approved-material-seed/1');assert.equal(nativeDigest(originSeed),CP_ORIGIN_SEED,'CHECKPOINT_ORIGINAL_SEED');
 assert.equal(nativeDigest(originSeed.baseState),CP_ORIGIN_STATE);assert.equal(Object.keys(originSeed.objects).length,299);currentObjects(originSeed.objects);
 const a=decodeAuthorityPayload(original.currentNativeAuthority),origin=originSeed.baseState;
 assert.deepEqual(a.anchor,CHECKPOINT_ORIGIN_ANCHOR);assert.equal(origin.plan.work_id,CP_PRIMARY);assert.equal(origin.candidate_sha,R3_MATERIAL_SOURCE);
 assert.equal(exportEnvelope.schemaVersion,'qf01-checkpoint-post-r06-export/1');assert.equal(exportEnvelope.originContractSHA256,CHECKPOINT_ORIGIN_CONTRACT_SHA256);
 assert.equal(exportEnvelope.originBaseStateSHA256,CP_ORIGIN_STATE);assert.deepEqual(exportEnvelope.originAnchor,CHECKPOINT_ORIGIN_ANCHOR);
 const objects=exportEnvelope.objects,get=currentObjects(objects);for(const [ref,value]of Object.entries(originSeed.objects))assert.deepEqual(get(ref),value,'CHECKPOINT_PRESERVED_ORIGINAL_OBJECT');
 const bridge=a.approvalCoverageMigration,known=[...a.teamHistory,bridge.originalUserEvent,bridge.migrationEvent,
  normalizeRevision3ReferenceValue(original.r3Authorization.originalR3UserEvent,'originalR3UserEvent')].sort((x,y)=>x.seq-y.seq);
 const chain=validateCheckpointSuffixChain(exportEnvelope.events,{knownPrefixEvents:known});assert.deepEqual(chain.anchor,exportEnvelope.anchor,'CHECKPOINT_DECLARED_EXPORT_ANCHOR');
 assert.ok(chain.events.length,'CHECKPOINT_ACTUAL_SUFFIX_REQUIRED');
 const states={[CP_PRIMARY]:nativeJSONClone(origin)},feedback=nativeJSONClone(a.feedbackCaptured),team=nativeJSONClone(a.teamHistory),reconciliations=new Map(),bound=new Set(),fresh=new Map(),resultFrames=new Map(),proofFrames=new Map(),operations=new Map(),methodSeals=new Map(),evidenceFrames=new Map(),migrations=[];
 let activeRepair=null,activeMathRepair=null,activeMixedRepair=null,activeLayoutRepair=null,activeFontRepair=null;const mathHistory=[],mixedHistory=[],layoutHistory=[];const fontEvents=chain.events.filter(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.exampleMarkerFontRepair);const hasLayout=chain.events.some(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.inlineLayoutRepair);const hasMixed=chain.events.some(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.mixedInlineRepair);const hasMath=chain.events.some(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.mathRenderingRepair);const fileEvidence=exportEnvelope.fileEvidence??{};assert.ok(cpPlain(fileEvidence));const r02FailureFileEvents=checkpointR02SubmissionFailureFileEvents(chain.events),r02FailureHistory=new Map();const r03FailureFileEvents=checkpointR03SubmissionFailureFileEvents(chain.events),r03FailureHistory=new Map();const permittedFileRefs=new Set([...r02FailureFileEvents.map(event=>event.payload.id),...r03FailureFileEvents.map(event=>event.payload.id),...fontEvents.map(e=>e.payload.exampleMarkerFontRepair.evidenceRef),NEARBY_REPAIR_EVIDENCE,...(hasLayout?[INLINE_LAYOUT_EVIDENCE]:[]),...chain.events.filter(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.inlineLayoutRepair).map(e=>e.payload.inlineLayoutRepair.evidenceRef),...(hasMixed?[MIXED_INLINE_EVIDENCE]:[]),...chain.events.filter(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.mixedInlineRepair).map(e=>e.payload.mixedInlineRepair.evidenceRef),...(hasMath?[MATH_RENDERING_EVIDENCE]:[]),...chain.events.filter(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.repairAdoption).map(e=>e.payload.repairAdoption.evidenceRef),...chain.events.filter(e=>e.kind==='checkpoint_definition_migrated'&&e.payload.mathRenderingRepair).map(e=>e.payload.mathRenderingRepair.evidenceRef)]),permittedFilePaths=new Set(chain.events.filter(e=>e.work===CP_PRIMARY&&e.kind==='evidence'&&permittedFileRefs.has(e.payload.id)&&e.payload.kind==='file').map(e=>e.payload.data.path));
 for(const [name,row]of Object.entries(fileEvidence)){relative(name);assert.deepEqual(Object.keys(row).sort(),['rawUTF8','sha256']);cpHash(row.sha256);assert.equal(typeof row.rawUTF8,'string');const bytes=Buffer.from(row.rawUTF8,'utf8');assert.ok(bytes.length<=1048576);assert.equal(bytes.toString('utf8'),row.rawUTF8);assert.equal(sha(bytes),row.sha256);if(name===NEARBY_REPAIR_PROPOSAL_PATH)assert.equal(row.sha256,NEARBY_REPAIR_PROPOSAL_SHA256);else if(hasMath&&name===MATH_RENDERING_PROPOSAL_PATH)assert.equal(row.sha256,MATH_RENDERING_PROPOSAL_SHA256);else if(hasMixed&&name===MIXED_INLINE_PROPOSAL_PATH)assert.equal(row.sha256,MIXED_INLINE_PROPOSAL_SHA256);else if(hasLayout&&name===INLINE_LAYOUT_PROPOSAL_PATH)assert.equal(row.sha256,INLINE_LAYOUT_PROPOSAL_SHA256);else if(fontEvents.length&&name===EXAMPLE_FONT_PROPOSAL_PATH)assert.equal(row.sha256,EXAMPLE_FONT_PROPOSAL_SHA256);else assert.ok(permittedFilePaths.has(name),'D03_D04_D05_D06_FILE_TRANSPORT_ONLY_ADOPTIONS_AND_ORIGINAL_DIAGNOSTICS');}
 let migrated=false,bootstrapped=false,checkpointEpoch=null,bootstrapCore=null,activeCore=null,activeImplementationHash=null;
 for(const event of chain.events){
  assert.ok([CP_PRIMARY,CHECKPOINT_RECOVERY_WORK,CHECKPOINT_PUBLISHER_WORK].includes(event.work),'CHECKPOINT_SUFFIX_WORK_SCOPE');
  const p=nativeJSONClone(event.payload),w=event.work,k=event.kind;
  validateCheckpointIntentClosureFields(k,p);
  assert.ok(p.mathRenderingRepair==null||(k==='checkpoint_definition_migrated'&&w===CP_PRIMARY&&cpPlain(p.mathRenderingRepair)),'D04_MIGRATION_EVENT_SCOPE');
  assert.ok(p.mixedInlineRepair==null||(k==='checkpoint_definition_migrated'&&w===CP_PRIMARY&&cpPlain(p.mixedInlineRepair)),'D05_MIGRATION_EVENT_SCOPE');
  assert.ok(p.inlineLayoutRepair==null||(k==='checkpoint_definition_migrated'&&w===CP_PRIMARY&&cpPlain(p.inlineLayoutRepair)),'D06_MIGRATION_EVENT_SCOPE');
  assert.ok(p.exampleMarkerFontRepair==null||(k==='checkpoint_definition_migrated'&&w===CP_PRIMARY&&cpPlain(p.exampleMarkerFontRepair)),'D07_MIGRATION_EVENT_SCOPE');
  if(k==='checkpoint_recovered'){
   assert.equal(event.seq,CHECKPOINT_ORIGIN_ANCHOR.events+1);assert.equal(w,CP_PRIMARY);assert.equal(bootstrapped,false);assert.equal(p.schemaVersion,'qf01-checkpoint-recovered/1');
   assert.equal(p.adoption.proposal_sha256,CHECKPOINT_ADOPTION_SHA256);assert.equal(p.adoption.quote,'この限定案を採用して進める');assert.equal(p.adoption.verification_level,'conversation_transcribed');assert.ok(p.adoption.source_ref.includes('call_d1c88a5dde794be288a201a5ea8de0cc'));
   assert.deepEqual(p.core,CP_BOOTSTRAP_CORE_A,'CHECKPOINT_PERMANENT_BOOTSTRAP_CORE_A');assert.ok(p.executor?.trim());assert.equal(p.gateAccepted,false);assert.equal(p.missingHistoricalPrefix,true);checkpointEpoch=cpHash(p.originSHA256,'CHECKPOINT_BOOTSTRAP_EPOCH_REQUIRED');bootstrapCore=nativeJSONClone(p.core);activeCore=bootstrapCore;activeImplementationHash=CP_NATIVE_SERVICE;bootstrapped=true;continue;
  }
  assert.ok(bootstrapped,'CHECKPOINT_BOOTSTRAP_FIRST');
  if(k==='opened'){
   assert.notEqual(w,CP_PRIMARY);assert.ok(!states[w],'CHECKPOINT_TECHNICAL_OPENED_ONCE');assert.equal(p.plan.work_id,w);assert.equal(p.plan.profile,'technical');assert.equal(p.plan.parent_work,CP_PRIMARY);assert.ok(!p.plan.workflow_version&&!p.plan.simulation);assert.equal(p.definition_hash,activeCore.definitionHash);
   if(w===CHECKPOINT_PUBLISHER_WORK)assert.deepEqual([...p.plan.scope.paths].sort(),CP_TECHNICAL_PATHS,'CHECKPOINT_PUBLISHER_EXACT_SEVEN');
   else{assert.equal(p.plan.proposal.hash,CHECKPOINT_ADOPTION_SHA256);assert.ok(p.plan.scope.paths.length&&p.plan.scope.paths.every(name=>name.startsWith('workflow/')||name.startsWith('work/items/'+CHECKPOINT_RECOVERY_WORK+'/')),'CHECKPOINT_RECOVERY_SCOPE_SEPARATE');}
   get(p.original_snapshot);states[w]=cpOpened(p.plan,p.definition_hash);continue;
  }
  const s=states[w];assert.ok(s,'CHECKPOINT_WORK_NOT_OPENED');
  if(k==='checkpoint_definition_migrated'){
   assert.equal(w,CP_PRIMARY);assert.equal(p.schemaVersion,'qf01-checkpoint-definition-migration/1');assert.equal(p.from,s.definition_hash);assert.notEqual(p.to,p.from);cpHash(p.to);assert.match(p.candidateSHA??'',/^[a-f0-9]{40}$/);if(!migrated){assert.equal(p.from,origin.definition_hash);assert.equal(p.to,CP_DEFINITION);assert.equal(p.candidateSHA,CHECKPOINT_SOURCE);}else assert.ok([CHECKPOINT_ADOPTION_SHA256,INFORMED_REVIEW_PROPOSAL_SHA256].includes(p.adoptionProposalSHA256),'CHECKPOINT_ADDITIONAL_MIGRATION_ADOPTION');
   assert.equal(p.adoptionProposalSHA256,CHECKPOINT_ADOPTION_SHA256);assert.equal(p.oldPassTransferred,false);assert.equal(p.gateAccepted,false);assert.equal(p.preservedUserRecordsHash,nativeDigest(s.users));for(const[id,user]of Object.entries(origin.users))assert.deepEqual(s.users[id],user);
   const repair=p.repairAdoption??null,math=p.mathRenderingRepair??null,mixed=p.mixedInlineRepair??null,layout=p.inlineLayoutRepair??null,font=p.exampleMarkerFontRepair??null;
   validateExampleFontTransition(activeFontRepair,font,{previousMixed:activeMixedRepair,mixed,previousLayout:activeLayoutRepair,layout});
   assert.deepEqual(get(p.preflightRef).exampleMarkerFontRepair??null,font,'D07_PREFLIGHT_EVENT_REPAIR_ALIAS');
   if(Object.values(s.evidence).some(e=>e.kind==='file'&&e.data?.sha256===EXAMPLE_FONT_TRANSCRIPT_SHA256&&e.verification_level==='tool_result_transcribed'))assert.ok(font,'D07_ADOPTED_REPAIR_REQUIRED');
   if(font)validateExampleFontEvidence(s,font,fileEvidence);
   requireInlineLayoutAfterActualAdoption({state:s,layout});
   if(activeLayoutRepair)assert.ok(layout,"D06_ACTIVE_SUPPLEMENT_CANNOT_BE_STRIPPED");
   if(activeMixedRepair)assert.ok(mixed,"D05_ACTIVE_SUPPLEMENT_CANNOT_BE_STRIPPED");
   if(activeMathRepair)assert.ok(math,'D04_ACTIVE_SUPPLEMENT_CANNOT_BE_STRIPPED');
   if(mixed){
    assert.ok(migrated&&activeRepair&&activeMathRepair,'D05_AUTHENTIC_D3_PREDECESSOR_REQUIRED');validateMixedInlineRepairRecord(mixed,{epoch:checkpointEpoch});assert.deepEqual(mixed,get(p.preflightRef).mixedInlineRepair);
    assert.deepEqual(math,activeMathRepair);assert.deepEqual(repair,activeRepair);assert.deepEqual(math,get(p.preflightRef).mathRenderingRepair);assert.deepEqual(repair,get(p.preflightRef).repairAdoption);preservedMathRenderingRepair({checkpoint_definition_migration:{repairAdoption:repair,mathRenderingRepair:math}});
    const predecessor=chain.events.find(e=>e.hash===mixed.originalD04MigrationEventHash);assert.ok(predecessor&&predecessor.seq===14091&&predecessor.seq<event.seq&&predecessor.work===CP_PRIMARY&&predecessor.kind==='checkpoint_definition_migrated','D05_REAL_D04_MIGRATION');assert.deepEqual(predecessor.payload.mathRenderingRepair,math);assert.equal(nativeDigest(math),mixed.originalD04SupplementSHA256);
    assert.equal(mixed.candidateBeforeSHA,s.candidate_sha,'D05_ACTUAL_PREVIOUS_CANDIDATE');assert.equal(mixed.candidateBeforeManifestSHA256,nativeDigest(s.candidate_manifest),'D05_ACTUAL_PREVIOUS_MANIFEST');assert.equal(mixed.candidateAfterSHA,p.candidateSHA);assert.equal(mixed.definitionHash,p.to);assert.equal(mixed.implementationHash,get(p.preflightRef).implementationHash);
    validateMixedInlineRepairContinuation(activeMixedRepair,mixed,mixedHistory,mixedInlineRollbackPreimages(mathHistory));if(!activeMixedRepair){assert.equal(s.candidate_sha,MIXED_INLINE_BASELINE);assert.deepEqual(s.candidate_manifest,{...origin.candidate_manifest,...CP_REPAIRS,...MIXED_INLINE_BEFORE});}
    validateNearbyRepairAdoption({state:s,record:repair,fileEvidence,events:chain.events,beforeSeq:event.seq});validateMathRenderingRepairAdoption({state:s,record:math,fileEvidence,events:chain.events,beforeSeq:event.seq});validateMixedInlineRepairAdoption({state:s,record:mixed,fileEvidence,events:chain.events,beforeSeq:event.seq});
   }else if(math){
    assert.ok(!Object.hasOwn(get(p.preflightRef),'mixedInlineRepair'),'D05_UNADOPTED_PREFLIGHT_FIELDS');
    assert.ok(migrated&&activeRepair,'D04_AUTHENTIC_C_PREDECESSOR_REQUIRED');validateMathRenderingRepairRecord(math,{epoch:checkpointEpoch});assert.deepEqual(math,get(p.preflightRef).mathRenderingRepair);assert.deepEqual(repair,activeRepair);assert.deepEqual(repair,get(p.preflightRef).repairAdoption);preservedNearbyRepair({checkpoint_definition_migration:{repairAdoption:repair}});
    const predecessor=chain.events.find(e=>e.hash===math.originalD03MigrationEventHash);assert.ok(predecessor&&predecessor.seq===13950&&predecessor.seq<event.seq&&predecessor.work===CP_PRIMARY&&predecessor.kind==='checkpoint_definition_migrated','D04_REAL_D03_MIGRATION');assert.deepEqual(predecessor.payload.repairAdoption,repair);assert.equal(nativeDigest(predecessor.payload.repairAdoption),math.originalD03SupplementSHA256);
    assert.equal(math.candidateBeforeSHA,s.candidate_sha,'D04_ACTUAL_PREVIOUS_CANDIDATE');assert.equal(math.candidateBeforeManifestSHA256,nativeDigest(s.candidate_manifest),'D04_ACTUAL_PREVIOUS_MANIFEST');assert.equal(math.candidateAfterSHA,p.candidateSHA);assert.equal(math.definitionHash,p.to);assert.equal(math.implementationHash,get(p.preflightRef).implementationHash);
    if(activeMathRepair)validateMathRenderingRepairContinuation(activeMathRepair,math,mathHistory);else{assert.equal(s.candidate_sha,MATH_RENDERING_BASELINE);assert.deepEqual(s.candidate_manifest,{...origin.candidate_manifest,...CP_REPAIRS,...MATH_RENDERING_BEFORE});}
    validateNearbyRepairAdoption({state:s,record:repair,fileEvidence,events:chain.events,beforeSeq:event.seq});validateMathRenderingRepairAdoption({state:s,record:math,fileEvidence,events:chain.events,beforeSeq:event.seq});
   }else{
    assert.ok(!Object.hasOwn(get(p.preflightRef),'mathRenderingRepair'),'D04_UNADOPTED_PREFLIGHT_FIELDS');assert.ok(!Object.hasOwn(get(p.preflightRef),'mixedInlineRepair'),'D05_UNADOPTED_PREFLIGHT_FIELDS');
    if(activeRepair){assert.ok(repair,'D03_ACTIVE_SUPPLEMENT_CANNOT_BE_STRIPPED');validateNearbyRepairContinuation(activeRepair,repair);}if(repair){assert.ok(migrated);validateNearbyRepairRecord(repair,{epoch:checkpointEpoch});assert.deepEqual(repair,get(p.preflightRef).repairAdoption);assert.equal(repair.candidateBeforeSHA,s.candidate_sha);assert.equal(repair.candidateAfterSHA,p.candidateSHA);assert.equal(repair.definitionHash,p.to);assert.equal(repair.implementationHash,get(p.preflightRef).implementationHash);if(!activeRepair)assert.equal(s.candidate_sha,NEARBY_REPAIR_BASELINE);validateNearbyRepairAdoption({state:s,record:repair,fileEvidence,events:chain.events,beforeSeq:event.seq});}else assert.ok(!Object.hasOwn(get(p.preflightRef),'repairAdoption'));
   }
   if(layout){
    assert.ok(mixed,'D06_REQUIRES_JOINT_D05');validateInlineLayoutRepairRecord(layout,{mixed,epoch:checkpointEpoch});assert.deepEqual(layout,get(p.preflightRef).inlineLayoutRepair);
    if(!activeLayoutRepair)assert.ok(activeMixedRepair===null&&s.candidate_sha===MIXED_INLINE_BASELINE,'D06_FIRST_JOINT_MIGRATION_REQUIRES_D3');
    validateInlineLayoutRepairContinuation(activeLayoutRepair,layout,{mixed,previousMixed:activeMixedRepair,epoch:checkpointEpoch});validateInlineLayoutRepairAdoption({state:s,record:layout,mixed,fileEvidence,events:chain.events,beforeSeq:event.seq});
   }else assert.ok(!Object.hasOwn(get(p.preflightRef),'inlineLayoutRepair'),'D06_UNADOPTED_PREFLIGHT_FIELDS');
   const expected={...origin.candidate_manifest,...CP_REPAIRS,...(mixed?.afterRepair??math?.afterRepair??repair?.afterRepair??{})};assert.deepEqual(p.candidateManifest,expected,'CHECKPOINT_EXACT_CURRENT_FIVE');
   const preflight=get(p.preflightRef);assert.equal(preflight.schemaVersion,'qf01-checkpoint-definition-preflight/1');assert.equal(preflight.checkpointEpoch,p.checkpointEpoch);assert.deepEqual(preflight.anchor,CHECKPOINT_ORIGIN_ANCHOR);assert.equal(preflight.toDefinition,p.to);cpHash(preflight.implementationHash);if(!migrated){assert.equal(preflight.implementationHash,CP_NATIVE_SERVICE);assert.deepEqual(preflight.core,bootstrapCore);}assert.equal(preflight.planHash,nativeDigest(origin.plan));assert.equal(preflight.protectedManifestHash,nativeDigest(origin.plan.protected_manifest));assert.equal(preflight.preservedUserRecordsHash,p.preservedUserRecordsHash);assert.deepEqual(preflight.candidateManifest,expected);
   if(migrated){assert.deepEqual(p.reviewMethodAdoption,preflight.reviewMethodAdoption);const adoption=p.reviewMethodAdoption;assert.equal(adoption.proposalSHA256,INFORMED_REVIEW_PROPOSAL_SHA256);assert.equal(adoption.quote,'限定D02案を採用して進める');assert.equal(adoption.source_ref,'request_user_input_async/call_27be7afbeef843249d088b530a5701b7');assert.equal(adoption.verification_level,'conversation_transcribed');const evidence=s.evidence[adoption.evidenceRef];assert.equal(evidence?.kind,'file');assert.ok(evidence.verification_level!=='simulation');assert.equal(adoption.transcriptionSHA256,evidence.data.sha256);cpHash(adoption.transcriptionSHA256);assert.ok(chain.events.some(e=>e.seq<event.seq&&e.work===w&&e.kind==='evidence'&&canonical(e.payload)===canonical(evidence)),'D02_MIGRATION_ACTUAL_ADOPTION_EVIDENCE');}else{assert.ok(!Object.hasOwn(p,'reviewMethodAdoption')&&!Object.hasOwn(preflight,'reviewMethodAdoption'),'CHECKPOINT_ORIGINAL_MIGRATION_HAS_NO_D02');}
   assert.equal(p.checkpointEpoch,checkpointEpoch,'CHECKPOINT_MIGRATION_BOOTSTRAP_EPOCH');assert.equal(preflight.checkpointEpoch,checkpointEpoch,'CHECKPOINT_PREFLIGHT_BOOTSTRAP_EPOCH');assert.equal(preflight.ledgerHead,event.previous,'CHECKPOINT_PREFLIGHT_PREVIOUS_HEAD');
   assert.equal(preflight.work,w,'CHECKPOINT_PREFLIGHT_WORK');assert.equal(preflight.proposalSHA256,p.adoptionProposalSHA256,'CHECKPOINT_PREFLIGHT_ADOPTION');assert.equal(preflight.fromDefinition,s.definition_hash,'CHECKPOINT_PREFLIGHT_FROM_DEFINITION');assert.equal(preflight.fromDefinition,p.from);assert.equal(preflight.toDefinition,p.to);assert.equal(preflight.core.definitionHash,preflight.toDefinition);assert.deepEqual(Object.keys(preflight.core.files).sort(),Object.keys(bootstrapCore.files).sort());for(const h of Object.values(preflight.core.files))cpHash(h);if(!migrated)assert.deepEqual(preflight.core,bootstrapCore,'CHECKPOINT_PREFLIGHT_CURRENT_CORE');
   assert.equal(preflight.candidateBeforeSHA,s.candidate_sha,'CHECKPOINT_PREFLIGHT_BEFORE_CANDIDATE');assert.equal(preflight.candidateAfterSHA,p.candidateSHA,'CHECKPOINT_PREFLIGHT_AFTER_CANDIDATE');assert.deepEqual(preflight.changedCandidatePaths,Object.fromEntries(Object.entries(expected).filter(([name,value])=>s.candidate_manifest[name]!==value)),'CHECKPOINT_PREFLIGHT_EXACT_CHANGED_CANDIDATE_PATHS');
   assert.equal(preflight.rulesHash,nativeDigest(s.plan.rules));assert.equal(preflight.sourceManifestHash,nativeDigest(s.plan.source_manifest));assert.equal(preflight.originalSourceSnapshotHash,'08d0e50a4a8bf7c7f823f016a7389b02815285334902da09d037e7ad98e88b2a','CHECKPOINT_PREFLIGHT_ORIGINAL_SOURCE_SNAPSHOT');assert.equal(preflight.globalQueueCoverage,'UNKNOWN');assert.equal(preflight.oldPassTransferred,false);assert.equal(preflight.gateAccepted,false);assert.ok(typeof preflight.sourceRoot==='string'&&(path.win32.isAbsolute(preflight.sourceRoot)||path.posix.isAbsolute(preflight.sourceRoot)),'CHECKPOINT_PREFLIGHT_SOURCE_ROOT');
   assert.deepEqual(p.resultDispositions,preflight.resultDispositions);assert.equal(p.resultDispositions.length,Object.keys(s.results).length);const seen=new Set();for(const row of p.resultDispositions){assert.ok(!seen.has(row.node));seen.add(row.node);assert.equal(row.artifact,s.results[row.node]?.artifact);assert.equal(row.oldInputHash,s.results[row.node]?.input_hash);assert.equal(row.disposition,'INVALIDATED_BY_DEFINITION');assert.ok(row.reason);}
   s.definition_hash=p.to;s.candidate_sha=p.candidateSHA;s.candidate_manifest=p.candidateManifest;s.release_versions[CURRENT_UNIT]=p.candidateSHA;s.checkpoint_definition_migration=p;s.closed=null;activeRepair=repair;activeMathRepair=math;activeMixedRepair=mixed;activeLayoutRepair=layout;activeFontRepair=font;if(layout)layoutHistory.push(nativeJSONClone(layout));if(mixed)mixedHistory.push(nativeJSONClone(mixed));else if(math)mathHistory.push(nativeJSONClone(math));activeCore=nativeJSONClone(preflight.core);activeImplementationHash=preflight.implementationHash;migrations.push({event:nativeJSONClone(event),preflight:nativeJSONClone(preflight)});migrated=true;continue;
  }
  if(['materialization_bound','team_policy_adopted','version_transition_prepared','version_transition_reconciled','migration_verified','correction_adopted','approval_coverage_migrated'].includes(k))assert.fail('CHECKPOINT_UNAPPROVED_PLAN_OR_CORE_CHANGE:'+k);
  switch(k){
   case 'revised':{if(w===CHECKPOINT_PUBLISHER_WORK){s.plan=nativeJSONClone(p.plan);s.revised=true;s.closed=null;break;}assert.equal(w,CHECKPOINT_RECOVERY_WORK);const originalPlan=chain.events.find(e=>e.work===w&&e.kind==='opened').payload.plan;
    assert.equal(p.plan.proposal.hash,activeFontRepair?EXAMPLE_FONT_PROPOSAL_SHA256:activeLayoutRepair?INLINE_LAYOUT_PROPOSAL_SHA256:activeMixedRepair?MIXED_INLINE_PROPOSAL_SHA256:activeMathRepair?MATH_RENDERING_PROPOSAL_SHA256:activeRepair?NEARBY_REPAIR_PROPOSAL_SHA256:INFORMED_REVIEW_PROPOSAL_SHA256);
    if(p.plan.proposal.hash===s.plan.proposal.hash||activeFontRepair)validateMathRenderingOwnerRevision(s,states[CP_PRIMARY],p.plan,{originalPlan,mathRecords:mathHistory,mixedRecords:mixedHistory,layoutRecords:layoutHistory,epoch:checkpointEpoch});
    validateProductOwnerProtection(p.plan.protected_manifest,originalPlan.protected_manifest,activeRepair,activeMathRepair,activeMixedRepair);for(const key of ['work_id','profile','command','source_sha','source_manifest','rules','parent_work'])assert.deepEqual(p.plan[key],s.plan[key]);s.plan=p.plan;s.revised=true;s.closed=null;break;}
   case 'definition_migrated':assert.notEqual(w,CP_PRIMARY);assert.equal(p.from,s.definition_hash);assert.equal(p.to,activeCore.definitionHash);assert.ok(p.evidence_refs?.length&&p.evidence_refs.every(ref=>s.evidence[ref]));s.definition_hash=p.to;s.closed=null;break;
   case 'informed_review_method_adopted':assert.equal(w,CP_PRIMARY);assert.deepEqual(Object.keys(p).sort(),['authority','authorityRef']);assert.equal(p.authority.checkpointEpoch,checkpointEpoch);assert.deepEqual(p.authority.core,activeCore);assert.equal(p.authority.implementationHash,activeImplementationHash);validateInformedReviewAuthority({state:s,originState:origin,body:p.authority,authorityRef:p.authorityRef,event,get,history:team});s.informed_review_method=p;s.closed=null;break;
   case 'informed_review_method_revoked':assert.equal(w,CP_PRIMARY);assert.equal(p.expectedHead,event.previous);assert.equal(p.authorityRef,s.informed_review_method?.authorityRef);assert.ok(p.quote?.trim()&&p.reason?.trim()&&p.source_ref?.trim()&&p.verification_level==='conversation_transcribed');s.informed_review_method.revoked=true;s.informed_review_method.revocation=p;s.closed=null;break;
   case 'informed_review_receipt_sealed':assert.equal(w,CP_PRIMARY);assert.ok(INFORMED_REVIEW_NODES.includes(p.node));assert.equal(p.methodAuthorityRef,s.informed_review_method?.authorityRef);assert.ok(!s.informed_review_method.revoked);get(p.methodReceiptRef);if(methodSeals.has(p.methodReceiptRef))assert.deepEqual(methodSeals.get(p.methodReceiptRef).payload,p);else methodSeals.set(p.methodReceiptRef,event);break;
   case 'informed_technical_candidate_reconciled':{const opened=chain.events.find(e=>e.work===w&&e.kind==='opened');assert.ok(opened);const proof=validateInformedTechnicalCandidate({event,state:s,primary:states[CP_PRIMARY],opened,events:chain.events,get,activeCore,activeImplementationHash,checkpointEpoch});s.candidate_sha=proof.candidateSHA;s.candidate_manifest=nativeJSONClone(proof.candidateManifest);s.informed_technical_candidate_reconciliation=p;s.closed=null;break;}
   case 'claimed':assert.ok(!s.claims[p.node],'CHECKPOINT_CLAIM_RECONCILIATION_REQUIRED_BEFORE_REPLACEMENT');assert.ok(p.token&&Number.isFinite(p.expires_at));s.claims[p.node]=p;break;
   case 'claim_reconciled':assert.ok(s.claims[p.node]);if(w===CP_PRIMARY){const record=r02FailureHistory.get(R02_SUBMISSION_FAILURE_EVIDENCE);if(record&&!record.reconciled&&p.node===R02_SUBMISSION_FAILURE_NODE)validateCheckpointR02SubmissionFailureReconcile({state:s,event,record});else if(p.evidence_refs?.includes(R02_SUBMISSION_FAILURE_EVIDENCE))assert.fail('R02_FAILED_FILE_RECONCILE_ONCE');const r03Record=r03FailureHistory.get(R03_SUBMISSION_FAILURE_EVIDENCE);if(r03Record&&!r03Record.reconciled&&p.node===R03_SUBMISSION_FAILURE_NODE)validateCheckpointR03SubmissionFailureReconcile({state:s,event,record:r03Record});else if(p.evidence_refs?.includes(R03_SUBMISSION_FAILURE_EVIDENCE))assert.fail('R03_FAILED_FILE_RECONCILE_ONCE');}delete s.claims[p.node];break;
   case 'result_reopened':delete s.results[p.node];fresh.delete(w+'|'+p.node);s.closed=null;break;
   case 'evidence':assert.ok(!s.evidence[p.id],'CHECKPOINT_NO_REPLACED_EVIDENCE');if(p.id===R02_SUBMISSION_FAILURE_EVIDENCE){assert.equal(w,CP_PRIMARY);r02FailureHistory.set(p.id,validateCheckpointR02SubmissionFailureEvidence({state:s,event,fileEvidence,activeCore,activeImplementationHash,checkpointEpoch}));}if(p.id===R03_SUBMISSION_FAILURE_EVIDENCE){assert.equal(w,CP_PRIMARY);r03FailureHistory.set(p.id,validateCheckpointR03SubmissionFailureEvidence({state:s,event,fileEvidence,activeCore,activeImplementationHash,checkpointEpoch,events:chain.events,get}));}if(w===CP_PRIMARY&&p.kind==='source_ci')evidenceFrames.set(event.hash,{state:cpCleanState(s),technicalStates:Object.fromEntries(Object.entries(states).filter(([name])=>name!==CP_PRIMARY).map(([name,value])=>[name,cpCleanState(value)])),checkpointEpoch,activeCore:nativeJSONClone(activeCore),activeImplementationHash});s.evidence[p.id]=p;break;
   case 'user':assert.ok(!s.users[p.id],'CHECKPOINT_NO_REPLACED_USER');assert.ok(['conversation_transcribed','authenticated_connector'].includes(p.verification_level));s.users[p.id]=p;break;
   case 'paused':assert.equal(typeof p.value,'boolean');s.paused=p.value;break;
   case 'issue':s.issues[p.id]=p;s.closed=null;break;
   case 'issue_resolved':assert.ok(s.issues[p.id]);s.issues[p.id].resolved_by=p.child;break;
   case 'candidate':if(w===CP_PRIMARY){const currentRepair=activeMixedRepair??activeMathRepair??activeRepair;assert.match(p.sha??'',/^[a-f0-9]{40}$/);assert.deepEqual(p.manifest,{...origin.candidate_manifest,...CP_REPAIRS,...(currentRepair?.afterRepair??{})});if(currentRepair)assert.equal(p.sha,currentRepair.candidateAfterSHA);}s.candidate_sha=p.sha;s.candidate_manifest=p.manifest;s.closed=null;break;
   case 'release_bound':assert.equal(w,CP_PRIMARY);assert.match(p.sha??'',/^[a-f0-9]{40}$/);assert.deepEqual(p.units,[CURRENT_UNIT]);s.release_versions[CURRENT_UNIT]=p.sha;break;
   case 'production_context':assert.equal(w,CP_PRIMARY);assert.deepEqual(p.context,origin.production_context);s.production_context=p.context;s.closed=null;break;
   case 'block_context':assert.equal(w,CP_PRIMARY);assert.deepEqual({...s.block_contexts[p.block],...p.facets},origin.block_contexts[p.block]);s.block_contexts[p.block]={...s.block_contexts[p.block],...p.facets};s.closed=null;break;
   case 'feedback_captured':assert.equal(w,CP_PRIMARY);assert.ok(s.users[p.evaluation_event]);feedback.push(p);s.closed=null;break;
   case 'capability_bound':get(p.receipt);bound.add(w+'|'+p.node+'|'+p.receipt+'|'+p.input_hash);break;
   case 'capability_result':get(p.output);break;
   case 'team_harness_captured':get(p.artifactRef);team.push(event);break;
   case 'team_target_bound':get(p.targetManifestRef);team.push(event);break;
   case 'team_task_registered':get(p.registrationRef);team.push(event);break;
   case 'team_output_recorded':get(p.outputRef);team.push(event);break;
   case 'team_task_reconciled':team.push(event);break;
   case 'checkpoint_candidate_reconciled':assert.equal(w,CP_PRIMARY);assert.equal(p.schemaVersion,'qf01-checkpoint-current-candidate-proof/1');get(p.proofRef);assert.ok(!reconciliations.has(p.proofRef));reconciliations.set(p.proofRef,event);proofFrames.set(p.proofRef,{state:cpCleanState(s),states:nativeJSONClone(states),seq:event.seq});break;
   case 'patch_intent':assert.notEqual(w,CP_PRIMARY,'CHECKPOINT_NO_REPLAYED_OLD_PATCH');if(w===CHECKPOINT_RECOVERY_WORK)assert.equal(s.plan.proposal.hash,activeFontRepair?EXAMPLE_FONT_PROPOSAL_SHA256:activeLayoutRepair?INLINE_LAYOUT_PROPOSAL_SHA256:activeMixedRepair?MIXED_INLINE_PROPOSAL_SHA256:activeMathRepair?MATH_RENDERING_PROPOSAL_SHA256:activeRepair?NEARBY_REPAIR_PROPOSAL_SHA256:INFORMED_REVIEW_PROPOSAL_SHA256);assert.equal(p.node,'T03_BUILD');assert.equal(p.patch_hash,s.plan.proposal.patch_hash);{const patch=get(p.patch_hash);assert.ok(patch.files?.length&&patch.files.every(f=>s.plan.scope.paths.includes(f.path)));for(const f of patch.files)assert.equal(sha(Buffer.from(f.after_text,'utf8')),f.after_sha256);}s.patches[event.id]=p;break;
   case 'patch_applied':assert.notEqual(w,CP_PRIMARY);assert.ok(s.patches[p.operation]);s.patches[p.operation].completed=true;s.candidate_manifest={...s.candidate_manifest,...p.after_manifest};s.candidate_sha=null;s.closed=null;break;
   case 'patch_aborted':assert.notEqual(w,CP_PRIMARY);assert.ok(s.patches[p.operation]);s.patches[p.operation].completed=true;break;
   case 'external_intent':assert.equal(w,CP_PRIMARY);assert.ok(!s.external[p.id]);s.external[p.id]=p;operations.set(p.id,{...p,intentSeq:event.seq});break;
   case 'external_outcome':assert.equal(w,CP_PRIMARY);assert.ok(s.external[p.id]&&!s.external[p.id].outcome);assert.ok(operations.has(p.id),'CHECKPOINT_NO_OLD_OPERATION_REWRITE');s.external[p.id].outcome=p.outcome;s.external[p.id].evidence=p.evidence;Object.assign(operations.get(p.id),{outcome:p.outcome,outcomeEvidence:p.evidence,outcomeSeq:event.seq});break;
   case 'impact_visited':assert.equal(p.priorPrefixCoverage,'UNKNOWN');assert.equal(p.definitionHash,s.definition_hash);assert.equal(p.checkpointEpoch,checkpointEpoch);cpHash(p.originalVisitKey);assert.equal(p.key,nativeDigest([p.checkpointEpoch,p.definitionHash,w,p.originalVisitKey]));break;
   case 'result':get(p.artifact);{const claim=nativeJSONClone(s.claims[p.node]??null);s.results[p.node]=p;delete s.claims[p.node];if(p.verdict==='PASS')fresh.set(w+'|'+p.node,event.seq);else fresh.delete(w+'|'+p.node);resultFrames.set(w+'|'+p.node,{state:cpCleanState(s),claim,event:nativeJSONClone(event),feedbackCaptured:nativeJSONClone(feedback),teamHistory:nativeJSONClone(team)});}break;
   case 'work_closed':s.closed=p;break;
   default:assert.fail('CHECKPOINT_UNSUPPORTED_SUFFIX_EVENT:'+k);
  }
 }
 const state=states[CP_PRIMARY];assert.ok(migrated,'CHECKPOINT_CURRENT_DEFINITION_MIGRATION_REQUIRED');assert.deepEqual(state.plan,origin.plan,'CHECKPOINT_ORIGINAL_MATERIAL_PLAN_PRESERVED');for(const [id,user]of Object.entries(origin.users))assert.deepEqual(state.users[id],user,'CHECKPOINT_ORIGINAL_USER_PRESERVED');
 assert.deepEqual(cpCleanState(state),exportEnvelope.state,'CHECKPOINT_REPLAYED_CURRENT_STATE');
 const technical=Object.fromEntries(Object.entries(states).filter(([w])=>w!==CP_PRIMARY).map(([w,s])=>[w,cpCleanState(s)]));assert.deepEqual(technical,exportEnvelope.technicalStates,'CHECKPOINT_REPLAYED_TECHNICAL_STATES');
 const hasPublisherRevision=chain.events.some(event=>event.work===CHECKPOINT_PUBLISHER_WORK&&(event.kind==='revised'||event.kind==='opened'&&Object.hasOwn(event.payload.plan?.proposal??{},'publisherRevision')));const publisherFrames=hasPublisherRevision?publisherRevisionFrames(chain.events,get,origin,checkpointEpoch,technicalNodes()):null;if(publisherFrames?.current)assert.deepEqual(publisherFrames.current.state,technical[CHECKPOINT_PUBLISHER_WORK],'PUB_REVISION_FULL_STATE_REPLAY_EQUALITY');
 return{publisherFrames,state:cpCleanState(state),technicalStates:technical,objects,get,originAuthority:a,originSeed,feedbackCaptured:feedback,teamHistory:team,anchor:chain.anchor,bound,fresh,reconciliations,resultFrames,proofFrames,operations,methodSeals,migrations,checkpointEpoch,activeCore,activeImplementationHash,events:chain.events,fileEvidence,evidenceFrames,sourceCIBundles:nativeJSONClone(exportEnvelope.sourceCIBundles??{}),semanticValidityVerified:false};
}

const CP_OWNER_STAGES=Object.freeze(['T01_ANALYSIS','T02_APPROVAL','T03_BUILD','T04_VERIFY']);
function informedEffectiveAuthors(team,packet,node,plan,claim,facet,block){const refs=new Set(),inherit=['R07_SEMANTIC','G2_AUDIT'].includes(node.stage_kind),blocks=new Set([block]);if(inherit&&block==null)for(const b of plan.blocks)if(b.release_unit===node.release_unit)blocks.add(b.id);for(const row of team.authors)if(row.facet===facet&&blocks.has(row.block)&&(inherit||row.claimRef===claim))refs.add(row.performerRef);for(const row of packet.authorHistory??[])if(row.facet===facet&&blocks.has(Object.hasOwn(row,'block')?row.block:block)&&(inherit||row.claimRef===claim))for(const ref of row.semanticContributorRefs)refs.add(ref);return refs;}
function informedHarness({reg,row,original,transcript,get,events,outputRef,sealSeq}){
 const a=reg.assignment,packet=reg.packet,h=reg.harness;assert.equal(a.role,'reviewer');assert.ok(Number.isSafeInteger(a.roleEpoch)&&a.roleEpoch>0);assert.ok(Array.isArray(a.claimRefs)&&a.claimRefs.length&&new Set(a.claimRefs).size===a.claimRefs.length);assert.ok(['READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX','PATCH_PROPOSAL','OWN_OUTPUT_ONLY'].includes(a.writeMode));assert.ok(Array.isArray(a.allowedPaths)&&Array.isArray(a.dependsOnTasks)&&!a.dependsOnTasks.includes(a.assignmentId)&&cpPlain(a.budget));for(const p of a.allowedPaths)relative(p);if(a.writeMode==='READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX')assert.equal(a.allowedPaths.length,0);assert.equal(packet.baseNodeInputHash,a.inputHash);assert.ok(packet.sourceRefs?.length&&Array.isArray(packet.authorHistory));assert.ok(['all','none','filtered'].includes(packet.contextExposure.forkMode));for(const r of packet.authorHistory)assert.ok(r.claimRef&&r.facet&&Array.isArray(r.semanticContributorRefs));
 const raw=get(h.toolResultRef);assert.equal(h.agentRef,a.performerRef);assert.equal(raw.agentRef,a.performerRef);assert.ok(h.taskRef&&h.taskRef===raw.taskRef);assert.equal(h.parentRef,'/root');assert.equal(raw.parentRef,'/root');assert.ok(['collaboration.spawn_agent','collaboration.followup_task'].includes(raw.toolName));assert.ok(raw.rawResult!==null&&raw.rawResult!==undefined);assert.equal(raw.attestationMethod,h.attestationMethod);assert.ok(['harness-tool-result','transcribed-tool-result'].includes(h.attestationMethod));assert.equal(transcript.agentRef,a.performerRef);assert.equal(transcript.taskRef,h.taskRef);assert.ok(['subagent-message','subagent-final'].includes(transcript.channel));assert.ok(transcript.rawResult!==null&&transcript.rawResult!==undefined);assert.equal(original.performerRef,a.performerRef);assert.equal(original.kind,'review');assert.ok(a.claimRefs.includes(original.claimRef));assert.equal(original.facet,a.facet);
 const captured=(ref,type)=>events.some(e=>e.seq<sealSeq&&e.work===CP_PRIMARY&&e.kind==='team_harness_captured'&&e.payload.artifactRef===ref&&e.payload.recordType===type&&e.payload.submissionActor==='M');assert.ok(captured(h.toolResultRef,'registration')&&captured(original.harnessOutputRef,'output'),'D02_ACTUAL_HARNESS_CAPTURE_REQUIRED');const output=events.filter(e=>e.seq<sealSeq&&e.work===CP_PRIMARY&&e.kind==='team_output_recorded'&&e.payload.outputRef===outputRef);assert.ok(output.length,'D02_REPORT_BEFORE_SEAL');const done=events.filter(e=>e.seq<sealSeq&&e.work===CP_PRIMARY&&e.kind==='team_task_reconciled'&&e.payload.registrationRef===row.registrationRef&&e.payload.status==='COMPLETED').at(-1);assert.ok(done,'D02_COMPLETED_BEFORE_SEAL');assert.ok(done.payload.evidenceRefs?.some(ref=>{const p=get(ref);return p.agentRef===a.performerRef&&p.taskRef===h.taskRef&&(captured(ref,'reconciliation')&&p.observedStatus==='COMPLETED'||captured(ref,'output')&&p.channel==='subagent-final');}),'D02_REAL_COMPLETION_CAPTURE_REQUIRED');
}
function informedTargetArtifacts(target,node,state,get){const allowed=new Set(),fields=new Set(['irHash','planHash','layoutHash','layoutDesignHash','constructionDesignHash','learnerCopyHash','visibleStateHash','compiledPresentationHash']),collect=v=>{if(Array.isArray(v)){for(const x of v)collect(x);}else if(v&&typeof v==='object')for(const[k,x]of Object.entries(v)){if(fields.has(k)&&typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))allowed.add(x);if(x&&typeof x==='object')collect(x);}};for(const ref of target.artifactRefs){const receipt=get(ref);allowed.add(ref);collect(receipt);allowed.add(receipt.output);collect(get(receipt.output));}let visual=false;for(const ref of target.evidenceRefs){const e=state.evidence[ref],d=e.data??{};if(e.kind==='screenshot'||e.kind==='file'&&['analysis','pre-design'].includes(node.phase))visual=true;if(d.sha256)allowed.add(d.sha256);}if(target.facet==='render')assert.ok(visual,'D02_PHASE_CORRECT_VISUAL_TARGET_EVIDENCE');assert.ok(Object.keys(target.artifactHashes).length&&Object.values(target.artifactHashes).every(h=>allowed.has(h)),'D02_TARGET_HASH_OUTSIDE_CURRENT_CODE_OR_EVIDENCE');for(const context of Object.values(target.blockContext))if(context[target.facet])assert.ok(allowed.has(context[target.facet])&&Object.values(target.artifactHashes).includes(context[target.facet]),'D02_TARGET_MUST_INCLUDE_CURRENT_FACET_CONTEXT');}
// Strings keep the existing trim rule. Structured JSON needs explanatory text,
// rather than a nonempty status, reference, counter or boolean container.
export function hasSubstantiveReviewRationale(value){
 try{cpData(value);}catch{return false;}
 const explanatory=/(?:reason|rationale|explan|summary|interpret|basis|justif|qualif|limit|scope|note|conclus|analysis|assess|observation|reading|review|meaning|typography|contexts|boundary|authorship|sourceaudit|noviceaudit|teachingdesign)/i;
 const metadata=/^(?:id|ids|ref|refs|reviewers?|actors?|performers?|authors?|owners?|agents?|.*Refs?|.*SHA(?:256|1)?|.*Hash|status|verdict|schemaVersion|method|phase|node|block|.*Count|independent|sourceFirst|firstPass)$/i;
 const explanation=text=>typeof text==='string'&&text.trim().length>0&&!/^(?:[A-Za-z0-9_./\\:@#+-]+|[A-Za-z]:[\\/].+|\\\\.+|\/.+|\.{1,2}[\\/].+|(?:https?|file):\/\/\S+)$/i.test(text.trim());
 const visit=(item,textAllowed,depth=0)=>{
  if(depth>32)return false;
  if(typeof item==='string')return textAllowed&&explanation(item);
  if(Array.isArray(item))return item.some(child=>visit(child,textAllowed,depth+1));
  if(!cpPlain(item))return false;
  return Object.entries(item).some(([key,child])=>!metadata.test(key)&&visit(child,explanatory.test(key),depth+1));
 };
 return typeof value==='string'?Boolean(value.trim()):visit(value,true);
}

export function validateInformedReviewReceipt({state,node,authority,get,events,teamHistory,originState,fileEvidence=authority.fileEvidence??{}}){
 const method=state.informed_review_method;assert.ok(method&&!method.revoked&&INFORMED_REVIEW_NODES.includes(node.id),'D02_ACTIVE_METHOD_REQUIRED');const body=method.authority,adoptions=events.filter(e=>e.work===CP_PRIMARY&&e.kind==='informed_review_method_adopted'&&e.payload.authorityRef===method.authorityRef);assert.equal(adoptions.length,1);assert.deepEqual(adoptions[0].payload,method);validateInformedReviewAuthority({state,originState,body,authorityRef:method.authorityRef,event:adoptions[0],get,history:teamHistory});assert.equal(body.definitionHash,authority.definitionHash);assert.equal(body.implementationHash,authority.implementationHash);if(authority.currentCore)assert.deepEqual(body.core,authority.currentCore);
 const result=get(state.results[node.id].artifact),collection=result.teamCollection,ref=collection?.methodReceiptRef,receipt=get(ref),inputHash=nativeInputHash(state,node,{...authority,teamHistory});assert.equal(collection.methodAuthorityRef,method.authorityRef);const bare={...collection};delete bare.methodReceiptRef;
 assert.deepEqual(Object.keys(receipt).sort(),['schemaVersion','method','authorityRef','work','node','checkpointEpoch','inputHash','sourceSHA','currentSourceSHA','definitionHash','implementationHash','authorMatrixSHA256','authorHistorySHA256','collection','capabilityReceipts','evidenceRefs','findingDispositions','independent','sourceFirst','firstPass'].sort(),'D02_EXACT_RECEIPT_METADATA');
 assert.equal(receipt.schemaVersion,'qf01-informed-rereview-receipt/1');assert.equal(receipt.method,body.method);assert.equal(receipt.authorityRef,method.authorityRef);assert.equal(receipt.work,CP_PRIMARY);assert.equal(receipt.node,node.id);assert.equal(receipt.checkpointEpoch,body.checkpointEpoch);assert.equal(receipt.inputHash,inputHash);assert.equal(receipt.sourceSHA,['post-implementation','pre-release','release','acceptance','post-fix'].includes(node.phase)?state.release_versions[node.release_unit]??state.candidate_sha:state.plan.source_sha);assert.equal(receipt.currentSourceSHA,state.candidate_sha);assert.equal(receipt.definitionHash,state.definition_hash);assert.equal(receipt.implementationHash,authority.implementationHash);assert.equal(receipt.authorMatrixSHA256,nativeDigest(body.authorMatrix));assert.equal(receipt.authorHistorySHA256,informedReviewAuthorHistoryHash(state,teamHistory));assert.deepEqual(receipt.collection,bare);assert.deepEqual(receipt.capabilityReceipts,result.capability_receipts);for(const k of ['independent','sourceFirst','firstPass'])assert.equal(receipt[k],false);
 const seals=events.filter(e=>e.kind==='informed_review_receipt_sealed'&&e.work===CP_PRIMARY&&e.payload.methodReceiptRef===ref);assert.ok(seals.length);const sealPayload={node:node.id,inputHash,methodAuthorityRef:method.authorityRef,methodReceiptRef:ref};for(const e of seals)assert.deepEqual(e.payload,sealPayload);const sealSeq=Math.min(...seals.map(e=>e.seq));assert.ok(adoptions[0].seq<sealSeq);informedEvidence(state,receipt.evidenceRefs);
 const refs=receipt.capabilityReceipts;assert.ok(Array.isArray(refs)&&refs.length===node.capability_requests.length&&new Set(refs).size===refs.length);const caps=[];for(const ref of refs){const code=get(ref),out=get(code.output);assert.equal(code.node,node.id);assert.equal(code.phase,node.phase);assert.equal(code.input_hash,inputHash);assert.equal(code.implementation_hash,authority.implementationHash);assert.equal(code.status,out.status);assert.ok(['PASS','NEEDS_AI_REVIEW'].includes(code.status),'D02_CURRENT_CODE_FAIL');const bound=events.filter(e=>e.seq<sealSeq&&e.work===CP_PRIMARY&&e.kind==='capability_bound'&&canonical(e.payload)===canonical({node:node.id,input_hash:inputHash,receipt:ref})),runs=events.filter(e=>e.seq<sealSeq&&e.work===CP_PRIMARY&&e.kind==='capability_result'&&e.payload.cache_key===code.cache_key&&e.payload.capability===code.capability&&e.payload.output===code.output&&e.payload.phase===node.phase);assert.ok(bound.some(b=>runs.some(r=>r.seq<b.seq)),'D02_REAL_CODE_RESULT_BOUND_CAUSALITY');caps.push(code.capability);}assert.deepEqual(caps.sort(),[...node.capability_requests].sort());
 const team=newTeamProjection(teamHistory),covered=new Set();assert.equal(collection.submissionActor,state.plan.agent_team.store_writer);assert.ok(collection.outputRefs?.length&&new Set(collection.outputRefs).size===collection.outputRefs.length);for(const ref of collection.outputRefs){const row=get(ref),reg=get(row.registrationRef),out=row.output,a=reg.assignment,packet=reg.packet;assert.equal(team.assignments.get(a.assignmentId),row.registrationRef);assert.equal(team.completed.get(row.registrationRef),'COMPLETED');assert.ok(team.outputs.has(ref)&&team.registered.has(row.registrationRef));assert.ok(collection.registrationRefs.includes(row.registrationRef));assert.ok(INFORMED_REVIEWERS.includes(a.performerRef),'D02_FIXED_TWO_REPORTERS');assert.equal(a.independent,false);assert.equal(a.node,node.id);assert.equal(a.inputHash,inputHash);assert.equal(a.sourceSHA,receipt.sourceSHA);assert.equal(reg.policyHash,nativeDigest(state.plan.agent_team));assert.notEqual(reg.harness.attestationMethod,'simulation');const packetBody=nativeJSONClone(packet);delete packetBody.packetHash;assert.equal(nativeDigest(packetBody),packet.packetHash);assert.equal(nativeDigest({assignment:a,packetHash:packet.packetHash,harness:reg.harness,policyHash:reg.policyHash}),reg.assignmentHash);assert.equal(out.assignmentHash,reg.assignmentHash);assert.equal(out.packetHash,packet.packetHash);assert.equal(out.verdict,'PASS');assert.equal(out.currentSourceSHA,state.candidate_sha);for(const k of ['independent','sourceFirst','firstPass'])assert.equal(out[k],false);assert.ok(!out.firstPassArtifactRef,'D02_NO_RELABELED_FIRST_PASS');assert.equal(packet.contextExposure.authorRationaleVisibleAtFirstPass,true);assert.ok(hasSubstantiveReviewRationale(out.rationale),'D02_SUBSTANTIVE_REVIEW_RATIONALE_REQUIRED');informedEvidence(state,out.evidenceRefs,{current:true});
  const original=get(row.originalOutputRef),transcript=get(original.harnessOutputRef),raw=nativeJSONClone(original);delete raw.harnessOutputRef;assert.equal(transcript.structuredOutputHash,nativeDigest(raw));assert.deepEqual(out,{...original,findings:original.findings.map(f=>({...f,node:a.node,block:a.block??null,inputHash:a.inputHash}))});informedHarness({reg,row,original,transcript,get,events,outputRef:ref,sealSeq});
  const target=get(a.targetManifestRef);assert.equal(target.schemaVersion,'team-target/1');assert.equal(target.work,CP_PRIMARY);assert.equal(target.node,node.id);assert.equal(target.inputHash,inputHash);assert.equal(target.sourceSHA,receipt.sourceSHA);assert.equal(target.block,node.block);assert.equal(target.facet,a.facet);assert.equal(target.policyHash,nativeDigest(state.plan.agent_team));assert.equal(target.currentSourceSHA,state.candidate_sha);assert.equal(target.candidateManifestSHA256,nativeDigest(state.candidate_manifest));assert.equal(target.methodAuthorityRef,method.authorityRef);assert.ok(Array.isArray(target.artifactRefs)&&target.artifactRefs.length&&new Set(target.artifactRefs).size===target.artifactRefs.length&&target.artifactRefs.every(ref=>refs.includes(ref)),'D02_TARGET_CURRENT_CODE_SUBSET');assert.ok(events.some(e=>e.seq<sealSeq&&e.work===CP_PRIMARY&&e.kind==='team_target_bound'&&e.payload.targetManifestRef===a.targetManifestRef&&e.payload.submissionActor==='M'));for(const[k,h]of Object.entries(a.artifactHashes))assert.equal(target.artifactHashes[k],h);assert.ok(Object.values(a.artifactHashes).includes(out.targetHash));const blocks=state.plan.blocks.filter(b=>b.id===node.block||node.block===null&&b.release_unit===node.release_unit);assert.deepEqual(target.blockContext,Object.fromEntries(blocks.map(b=>[b.id,state.block_contexts[b.id]??{}])));informedEvidence(state,target.evidenceRefs,{current:true});informedTargetArtifacts(target,node,state,get);if(node.team_requirements.some(req=>req.claimRef===out.claimRef&&req.facet==='render'&&req.reviewKind===out.reviewKind)){validateNearbyFindingReport({state,output:out,target,codeReceiptRefs:refs,fileEvidence,events,beforeSeq:sealSeq});validateMathRenderingFindingReport({state,output:out,target,codeReceiptRefs:refs,fileEvidence,events,beforeSeq:sealSeq});validateMixedInlineFindingReport({state,output:out,target,codeReceiptRefs:refs,fileEvidence,events,beforeSeq:sealSeq});validateInlineLayoutFindingReport({state,output:out,target,codeReceiptRefs:refs,fileEvidence,events,beforeSeq:sealSeq});}
  for(let i=0;i<node.team_requirements.length;i++){const req=node.team_requirements[i];if(out.claimRef!==req.claimRef||out.facet!==req.facet||out.reviewKind!==req.reviewKind)continue;const matrix=body.authorMatrix.find(r=>r.claimRef===req.claimRef&&r.facet===req.facet),authors=informedEffectiveAuthors(team,packet,node,state.plan,req.claimRef,req.facet,a.block);for(const who of matrix.semanticContributorRefs)authors.add(who);assert.equal(out.authorSeparation,!authors.has(a.performerRef),'D02_AUTHOR_SEPARATION_MUST_MATCH_REAL_CONTRIBUTORS');covered.add(i+'|'+a.performerRef);}for(const f of out.findings)assert.ok(!['OPEN','UNRESOLVED'].includes(f.resolution),'D02_CURRENT_REPORT_OPEN_FINDING');
 }
 for(let i=0;i<node.team_requirements.length;i++)for(const who of INFORMED_REVIEWERS)assert.ok(covered.has(i+'|'+who),'D02_BOTH_REPORTS_EVERY_REQUIRED_FACET');
 assert.ok(Array.isArray(receipt.findingDispositions));const disposed=new Set();for(const d of receipt.findingDispositions){const key=JSON.stringify([d.findingId,d.priorOutputRef]);assert.ok(!disposed.has(key));disposed.add(key);const prior=team.outputs.get(d.priorOutputRef)?.output;assert.ok(prior?.findings.some(f=>f.findingId===d.findingId&&f.claimRef===d.claimRef&&f.facet===d.facet),'D02_ACTUAL_PRIOR_FINDING');assert.ok(['VERIFIED_FIXED','DISPROVEN','OUT_OF_SCOPE'].includes(d.resolution)&&d.reason?.trim());assert.ok(d.evidenceRefs?.length&&d.evidenceRefs.every(r=>receipt.evidenceRefs.includes(r)));assert.ok(d.codeReceiptRefs?.length&&d.codeReceiptRefs.every(r=>refs.includes(r)));assert.ok(Array.isArray(d.reviewOutputRefs)&&d.reviewOutputRefs.length===2&&new Set(d.reviewOutputRefs).size===2&&d.reviewOutputRefs.every(r=>collection.outputRefs.includes(r)));const reporters=new Set();for(const ref of d.reviewOutputRefs){const row=team.outputs.get(ref),reg=team.registered.get(row.registrationRef),out=row.output;reporters.add(reg.assignment.performerRef);assert.equal(out.claimRef,d.claimRef);assert.equal(out.facet,d.facet);const findings=out.findings.filter(f=>f.findingId===d.findingId&&f.reexaminesOutputRef===d.priorOutputRef);assert.equal(findings.length,1);const f=findings[0];assert.equal(f.resolution,d.resolution);assert.equal(f.claimRef,d.claimRef);assert.equal(f.facet,d.facet);assert.ok(f.reason?.trim()&&f.evidenceRefs?.length&&f.evidenceRefs.every(r=>d.evidenceRefs.includes(r)));assert.ok(d.codeReceiptRefs.every(r=>out.codeReceiptRefs?.includes(r)));}assert.deepEqual([...reporters].sort(),[...INFORMED_REVIEWERS].sort(),'D02_NO_SINGLE_AUTHOR_FINDING_CLOSURE');}
 return receipt;
}
const CP_PROOF_FIELDS=Object.freeze(['schemaVersion','work','node','inputHash','claimTokenSHA256','checkpointEpoch','checkpointAnchor','checkpointBaseStateSHA256','adoptionProposalSHA256','originSourceSHA','baselineCandidateSHA','candidateSHA','candidateManifestSHA256','protectedManifestSHA256','originalUsersSHA256','core','implementationHash','ownerWork','ownerResultRefs','ownerApprovalRef','gitProof','compileReceiptRef','compileOutputRef','compileInputRef','verificationRefs','ledgerHead','patchExecutedAgain','originalPatchEventRecovered','semanticAcceptance','gateAccepted'].sort());
export function validateCheckpointReconciliation({replayed,authority,coreBinding,proofRef}){
 const {get,events}=replayed,proof=get(proofRef),registration=replayed.reconciliations.get(proofRef),frame=replayed.proofFrames.get(proofRef);
 assert.ok(registration&&frame,'CHECKPOINT_REAL_RECONCILIATION_EVENT');const informed=frame.state.informed_review_method&&!frame.state.informed_review_method.revoked?frame.state.informed_review_method:null,ownerProposal=informed?currentProductRepairContext(frame.state).ownerProposalSHA256:CHECKPOINT_ADOPTION_SHA256;assert.deepEqual(Object.keys(proof).sort(),[...CP_PROOF_FIELDS,...(informed?['reviewMethodAuthorityRef','ownerProposalSHA256']:[])].sort(),'CHECKPOINT_EXACT_R06_PROOF_SCHEMA');assert.equal(proof.schemaVersion,'qf01-checkpoint-current-candidate-proof/1');if(informed){assert.equal(proof.reviewMethodAuthorityRef,informed.authorityRef);assert.equal(proof.ownerProposalSHA256,ownerProposal);}
 const state=frame.state,origin=replayed.originSeed.baseState,node=authority.nodes[proof.node],claim=state.claims[proof.node];
 assert.equal(proof.work,CP_PRIMARY);assert.equal(proof.node,'R06_PATCH@'+CURRENT_BLOCK);assert.equal(node.stage_kind,'R06_PATCH');assert.equal(node.actor,'TOOL');assert.ok(claim&&claim.expires_at>registration.time,'CHECKPOINT_R06_LIVE_CLAIM');assert.equal(proof.claimTokenSHA256,sha(claim.token));
 assert.equal(proof.inputHash,nativeInputHash(state,node,authority));assert.equal(claim.input_hash,proof.inputHash);assert.equal(proof.ledgerHead,registration.previous);
 assert.deepEqual(registration.payload,{schemaVersion:proof.schemaVersion,proofRef,node:proof.node,inputHash:proof.inputHash,claimTokenSHA256:proof.claimTokenSHA256});
 const bootstrap=events[0];assert.equal(proof.checkpointEpoch,bootstrap.payload.originSHA256);assert.deepEqual(proof.checkpointAnchor,CHECKPOINT_ORIGIN_ANCHOR);assert.equal(proof.checkpointBaseStateSHA256,CP_ORIGIN_STATE);assert.equal(proof.adoptionProposalSHA256,CHECKPOINT_ADOPTION_SHA256);
 assert.equal(proof.originSourceSHA,'1f10ecbcd088ca8636932c8df4c7b85293777efc');assert.equal(proof.baselineCandidateSHA,R3_MATERIAL_SOURCE);assert.equal(proof.candidateSHA,coreBinding.sourceSHA);assert.deepEqual(state.plan,origin.plan);assert.deepEqual(state.candidate_manifest,{...origin.candidate_manifest,...currentProductRepairContext(state).effectiveAfter});
 assert.equal(proof.candidateManifestSHA256,nativeDigest(state.candidate_manifest));assert.equal(proof.protectedManifestSHA256,nativeDigest(state.plan.protected_manifest));assert.equal(proof.originalUsersSHA256,nativeDigest(origin.users));for(const[id,u]of Object.entries(origin.users))assert.deepEqual(state.users[id],u);
 assert.equal(proof.core.definitionHash,coreBinding.definitionHash);assert.deepEqual(Object.fromEntries(Object.entries(proof.core.files).map(([name,h])=>['workflow/'+name,h])),Object.fromEntries(Object.keys(proof.core.files).map(name=>['workflow/'+name,coreBinding.workflowFiles['workflow/'+name]])));
 assert.equal(Object.keys(proof.core.files).length,24);assert.deepEqual(proof.core,replayed.activeCore);assert.equal(proof.implementationHash,coreBinding.implementationHash);assert.deepEqual(proof.gitProof,coreBinding.git32Diff,'CHECKPOINT_R06_CURRENT_FULL_GIT_PROOF');
 for(const key of ['patchExecutedAgain','originalPatchEventRecovered','semanticAcceptance','gateAccepted'])assert.equal(proof[key],false,'CHECKPOINT_NO_INVENTED_OLD_RECEIPT_OR_ACCEPTANCE');
 const prior=(kind,test)=>events.filter(e=>e.seq<registration.seq&&e.work===CP_PRIMARY&&e.kind===kind&&test(e));
 const claims=prior('claimed',e=>e.payload.node===proof.node&&sha(e.payload.token)===proof.claimTokenSHA256&&e.payload.input_hash===proof.inputHash);assert.equal(claims.length,1);
 const receipt=get(proof.compileReceiptRef);assert.equal(receipt.capability,'construction.compile');assert.equal(receipt.node,proof.node);assert.equal(receipt.phase,node.phase);assert.equal(receipt.input_hash,proof.inputHash);assert.equal(receipt.implementation_hash,coreBinding.implementationHash);assert.equal(receipt.status,'PASS');assert.equal(receipt.output,proof.compileOutputRef);
 assert.ok(prior('capability_bound',e=>e.seq>claims[0].seq&&e.payload.node===proof.node&&e.payload.receipt===proof.compileReceiptRef&&e.payload.input_hash===proof.inputHash).length,'CHECKPOINT_ACTUAL_COMPILE_BINDING');
 assert.ok(prior('capability_result',e=>e.payload.cache_key===receipt.cache_key&&e.payload.capability===receipt.capability&&e.payload.output===receipt.output).length,'CHECKPOINT_ACTUAL_COMPILE_RESULT');
 assert.equal(proof.compileInputRef,origin.version_transition.derivation.compileInputRef);assert.equal(proof.compileOutputRef,origin.version_transition.derivation.compiledResultRef);get(proof.compileInputRef);get(proof.compileOutputRef);
 assert.equal(proof.ownerWork,CHECKPOINT_RECOVERY_WORK);const owner=frame.states[CHECKPOINT_RECOVERY_WORK];assert.ok(owner);assert.equal(owner.plan.proposal.hash,ownerProposal);assert.equal(owner.plan.parent_work,CP_PRIMARY);assert.equal(owner.definition_hash,coreBinding.definitionHash);assert.equal(owner.candidate_sha,coreBinding.sourceSHA);assert.equal(owner.paused,false);assert.deepEqual(owner.claims,{});
 if(informed){const reconciliation=owner.informed_technical_candidate_reconciliation;assert.ok(reconciliation,'D02_CURRENT_OWNER_RECONCILIATION_REQUIRED');assert.equal(reconciliation.proofRef,nativeDigest(reconciliation.proof));assert.deepEqual(get(reconciliation.proofRef),reconciliation.proof);assert.equal(reconciliation.proof.methodAuthorityRef,informed.authorityRef);assert.equal(reconciliation.proof.candidateSHA,coreBinding.sourceSHA);assert.deepEqual(reconciliation.proof.gitProof.currentMaterialGitProof,coreBinding.git32Diff);assert.deepEqual(reconciliation.proof.candidateManifest,owner.candidate_manifest);for(const[p,h]of Object.entries(owner.candidate_manifest))assert.equal(coreBinding.workflowFiles[p],h,'D02_OWNER_CURRENT_22_GIT_BYTES');assert.ok(events.some(e=>e.seq<registration.seq&&e.work===CHECKPOINT_RECOVERY_WORK&&e.kind==='informed_technical_candidate_reconciled'&&canonical(e.payload)===canonical(reconciliation)));}
 const allowed=new Set([...coreBinding.git32Diff.coreChangedPaths,...['WORK','PROPOSAL','ACTION_LOG','FINDINGS','VERIFICATION','REVIEW_METHOD_PROPOSAL_D02',...(currentProductRepairContext(state).nearbyRepair?['NEARBY_VISIBILITY_PROPOSAL_D03']:[]),...(currentMathRenderingRepair(state)?['MATH_PROSE_RENDERING_PROPOSAL_D04']:[])].map(n=>'work/items/'+CHECKPOINT_RECOVERY_WORK+'/'+n+'.md')]);assert.ok(owner.plan.scope.paths.length&&owner.plan.scope.paths.every(p=>allowed.has(p)),'CHECKPOINT_OWNER_SCOPE_SEPARATE_FROM_PUBLISHER');if(informed)assert.ok(Object.values(owner.users).some(u=>u.intent==='approve_proposal'&&u.proposal_hash===CHECKPOINT_ADOPTION_SHA256&&u.quote?.trim()&&u.source_ref?.trim()&&['conversation_transcribed','authenticated_connector'].includes(u.verification_level)),'D02_PRESERVE_ORIGINAL_RECOVERY_APPROVAL');
 for(const[p,h]of Object.entries({...state.plan.protected_manifest,...state.candidate_manifest}))assert.equal(owner.plan.protected_manifest[p],h,'CHECKPOINT_OWNER_PROTECTED_MATERIAL');
 assert.deepEqual(Object.keys(proof.ownerResultRefs).sort(),[...CP_OWNER_STAGES].sort());for(const stage of ['S00_RECOVER','S01_ROUTE',...CP_OWNER_STAGES]){const row=owner.results[stage],n=technicalNodes()[stage];assert.equal(row?.verdict,'PASS');assert.equal(row.input_hash,technicalInput(owner,n,{checkpoint:true}));assert.equal(get(row.artifact).verdict,'PASS');if(CP_OWNER_STAGES.includes(stage))assert.equal(row.artifact,proof.ownerResultRefs[stage]);assert.ok(events.some(e=>e.seq<registration.seq&&e.work===CHECKPOINT_RECOVERY_WORK&&e.kind==='result'&&canonical(e.payload)===canonical(row)),'CHECKPOINT_ACTUAL_OWNER_RESULT_EVENT');}
 const approval=owner.users[proof.ownerApprovalRef];assert.ok(approval);assert.equal(get(proof.ownerResultRefs.T02_APPROVAL).user_event,approval.id);assert.equal(approval.intent,'approve_proposal');assert.equal(approval.reply_to,ownerProposal);assert.equal(approval.proposal_hash,ownerProposal);assert.deepEqual(approval.scope,owner.plan.scope);assert.ok(['conversation_transcribed','authenticated_connector'].includes(approval.verification_level));assert.ok(approval.quote?.trim()&&approval.source_ref?.trim());assert.ok(events.some(e=>e.seq<registration.seq&&e.work===CHECKPOINT_RECOVERY_WORK&&e.kind==='user'&&canonical(e.payload)===canonical(approval)));
 assert.ok(Array.isArray(proof.verificationRefs)&&proof.verificationRefs.length&&new Set(proof.verificationRefs).size===proof.verificationRefs.length);for(const ref of proof.verificationRefs){const ev=state.evidence[ref];assert.ok(ev&&ev.verification_level!=='simulation');const d=ev.data;assert.equal(d.source_sha??d.head_sha,coreBinding.sourceSHA);assert.ok(ev.kind==='check'?d.status==='PASS'&&d.checks:ev.kind==='ci'&&d.conclusion==='success');assert.ok(prior('evidence',e=>e.payload.id===ref&&canonical(e.payload)===canonical(ev)).length);}
 return proof;
}

export function validateCheckpointInputData(input){
 cpData(input);assert.deepEqual(Object.keys(input).sort(),['exportEnvelope','originContractRaw','originSeed','schemaVersion']);assert.equal(input.schemaVersion,'qf01-checkpoint-publisher-input/1');assert.equal(typeof input.originContractRaw,'string');return replayCheckpointExport(input);
}
export function validateInformedBrowserStamp(observed,expected,{requireVariant=true}={}){assert.ok(observed&&typeof observed==='object');cpHash(expected.methodAuthorityRef);assert.equal(expected.checkpointBrowserAdapterSHA256,CHECKPOINT_BROWSER_ADAPTER_SHA256);assert.equal(observed.methodAuthorityRef,expected.methodAuthorityRef,'CHECKPOINT_BROWSER_CURRENT_METHOD');assert.equal(observed.checkpointBrowserAdapterSHA256,expected.checkpointBrowserAdapterSHA256,'CHECKPOINT_BROWSER_CURRENT_ADAPTER');if(requireVariant)assert.equal(observed.authorityVariant,CHECKPOINT_VARIANT);for(const key of ['independent','sourceFirst','firstPass'])assert.equal(observed[key],false);return true;}
function checkpointBrowserFields(c){assertCheckpointContract(c);const state=decodeCheckpointBuildAuthority(c).baseState,method=state.informed_review_method;assert.ok(method&&!method.revoked,'CHECKPOINT_BROWSER_ACTIVE_D02_REQUIRED');assert.equal(method.authority.proposalSHA256,INFORMED_REVIEW_PROPOSAL_SHA256);assert.equal(method.authority.currentSourceSHA,c.sourceSHA);for(const key of ['independent','sourceFirst','firstPass'])assert.equal(method.authority[key],false);return{authorityVariant:CHECKPOINT_VARIANT,methodAuthorityRef:method.authorityRef,checkpointBrowserAdapterSHA256:c.checkpointBrowserAdapterSHA256,independent:false,sourceFirst:false,firstPass:false};}

// These are reference metadata payloads, never learner IDs or stored learner progress.
export function decodeNativeReferenceMetadata(metadata){
 assert.ok(metadata!==null&&typeof metadata==='object'&&!Array.isArray(metadata),'PLAIN_NATIVE_REFERENCE_METADATA_OBJECT');assert.equal(Object.getPrototypeOf(metadata),Object.prototype,'PLAIN_NATIVE_REFERENCE_METADATA_OBJECT');
 assert.deepEqual(Object.keys(metadata).sort(),["anchor","baseStateSHA256","candidateManifest","definitionHash","implementationHash","inputHashRegressionCanonicalJSON","inputHashRegressionCanonicalJSONSHA256","nodesCanonicalJSON","nodesCanonicalJSONSHA256","referenceMetadataEncoding","schemaVersion"],'EXACT_NATIVE_REFERENCE_METADATA_KEYS');
 assert.equal(metadata.schemaVersion,'qf01-native-authority/2','FIXED_NATIVE_REFERENCE_SCHEMA');
 assert.equal(metadata.referenceMetadataEncoding,'canonical-json-text/1','EXPLICIT_REFERENCE_METADATA_ENCODING');
 assert.ok(!Object.hasOwn(metadata,'nodes')&&!Object.hasOwn(metadata,'inputHashRegression'),'NO_AMBIGUOUS_REFERENCE_METADATA');
 const decoded={...metadata};
 for(const [name,expected] of [['nodes','337003a9fd976b28ea016341e1cbf80b9eadfa5c8c9958566b03945ea9cea3ce'],['inputHashRegression','09b1423a829a920be5c85e65113965362de306431027d9f1bc6a556a34abdc8e']]){
  const text=metadata[name+'CanonicalJSON'];assert.equal(typeof text,'string','REQUIRED_REFERENCE_METADATA_TEXT '+name);assert.equal(metadata[name+'CanonicalJSONSHA256'],expected,'FIXED_REFERENCE_METADATA_DIGEST '+name);assert.equal(sha(text),expected,'REFERENCE_METADATA_TEXT_BYTES '+name);
  const value=JSON.parse(text);assert.equal(canonical(value),text,'CANONICAL_REFERENCE_METADATA_TEXT '+name);assert.equal(nativeDigest(value),expected,'FIXED_DECODED_REFERENCE_METADATA '+name);decoded[name]=value;
 }
 return decoded;
}

const AUTH_WORK='W-MATH-QF01-P011-20261112',AUTH_UNIT='qf01-p011';
function nativeVersionTransition(plan){
 const extension=plan.source_extension;if(extension===undefined||extension===null)return null;
 assert.equal(plan.work_id,'W-MATH-QF01-FULL-RELEASE-P035-20261115','VERSION_TRANSITION_WORK');
 assert.equal(extension.schemaVersion,'version-transition-source/1','VERSION_TRANSITION_SCHEMA');
 assert.equal(plan.source_sha,'1f10ecbcd088ca8636932c8df4c7b85293777efc','VERSION_TRANSITION_ORIGINAL_SOURCE');
 assert.equal(extension.originSourceSHA,plan.source_sha);assert.equal(extension.baselineCandidateSHA,'9e6d6798ac40624373db0a87e53e7d8938fb317a');
 assert.match(extension.preparedProof??'',/^[a-f0-9]{64}$/,'VERSION_TRANSITION_PREPARED_PROOF');
 assert.ok(extension.existing&&typeof extension.existing==='object'&&!Array.isArray(extension.existing)&&Object.keys(extension.existing).length,'VERSION_TRANSITION_EXISTING');
 assert.ok(extension.outputs&&typeof extension.outputs==='object'&&!Array.isArray(extension.outputs),'VERSION_TRANSITION_OUTPUTS');
 for(const [name,value]of Object.entries(extension.existing)){relative(name);assert.match(value,/^[a-f0-9]{64}$/);assert.ok(!Object.hasOwn(extension.outputs,name),'VERSION_TRANSITION_PATH_COLLISION');}
 for(const [name,row]of Object.entries(extension.outputs)){relative(name);assert.match(row.afterSHA256??'',/^[a-f0-9]{64}$/);assert.ok(plan.blocks.some(block=>block.id===row.block),'VERSION_TRANSITION_OUTPUT_OWNER');}
 assert.deepEqual([...Object.keys(extension.existing),...Object.keys(extension.outputs)].sort(),[...plan.scope.paths].sort(),'VERSION_TRANSITION_SCOPE_COVERAGE');
 return extension;
}
function nativeTransitionBlockPaths(plan,block){
 const extension=nativeVersionTransition(plan),outputs=block.output_paths??[];
 if(Array.isArray(outputs)&&!outputs.length)return block.sources;
 assert.ok(extension,'VERSION_TRANSITION_REQUIRED_FOR_OUTPUTS');assert.ok(Array.isArray(outputs)&&new Set(outputs).size===outputs.length,'VERSION_TRANSITION_OUTPUT_DUPLICATION');
 const allowed={...(extension.existingOutputBindings??{}),...extension.outputs};
 for(const name of outputs){relative(name);assert.equal(allowed[name]?.block,block.id,'VERSION_TRANSITION_BLOCK_OUTPUT');}
 return [...new Set([...block.sources,...outputs])];
}
export function nativeBundleFingerprint(s,bundle){
 const blocks=s.plan.blocks.filter(b=>bundle.block_ids.includes(b.id));
 const content={bundle,scope:s.plan.scope,patches:Object.fromEntries(blocks.map(b=>[b.id,b.patch_hash??s.plan.proposal.patch_hash])),facets:Object.fromEntries(bundle.block_ids.map(b=>[b,Object.fromEntries(Object.entries(s.block_contexts?.[b]??{}).filter(([k])=>['math','design','knowledge'].includes(k)))]))};
 const presentations=Object.fromEntries(blocks.filter(b=>b.presentation_design_hash).map(b=>[b.id,b.presentation_design_hash]));if(Object.keys(presentations).length)content.presentations=presentations;
 const contracts=Object.fromEntries(blocks.map(b=>[b.id,Object.fromEntries(['construction_design_hash','layout_design_hash','learner_copy_hash'].filter(k=>b[k]).map(k=>[k,b[k]]))]));if(Object.values(contracts).some(v=>Object.keys(v).length))content.construction_layout_contracts=contracts;
 if(s.plan.source_extension)content.version_transition=nativeVersionTransition(s.plan);
 return nativeDigest(content);
}
export function nativeInputHash(s,n,authority){
 const p=s.plan,blocks=p.blocks.filter(b=>(!n.block||b.id===n.block)&&(!n.release_unit||n.block||b.release_unit===n.release_unit));
 const facetMap={S00_RECOVER:[],S01_ROUTE:[],R01_CAPTURE:['source'],R02_CAUSE:['source','math','design','cases'],R03_IMPACT:['source','math','design'],R04_PROPOSAL:['math','design','cases'],R05_APPROVAL:['math','design'],R06_PATCH:['math','design','render'],R07_VERIFY:['math','design','render'],R07_SEMANTIC:['math','design','render']};
 const facets=facetMap[n.stage_kind]??['math','design','render','cases','knowledge'];
 let priority=p.release_units.findIndex(u=>u.id===n.release_unit);if((p.scope.prohibit??[]).includes('G3_HOST')&&['pre-release','release','acceptance','post-fix','repair-finalization','learning','closure'].includes(n.phase)){priority+=p.release_units.length;if(n.phase!=='pre-release')priority+=p.release_units.length;}
 const base={definition:s.definition_hash,source_sha:p.source_sha,node:{...n,priority},rules:p.rules,sources:Object.fromEntries(blocks.flatMap(b=>b.sources.map(x=>[x,p.source_manifest[x]]))),deps:Object.fromEntries(n.depends_on.map(d=>[d,s.results[d]?.artifact??null])),facets:Object.fromEntries(blocks.map(b=>[b.id,Object.fromEntries(Object.entries(s.block_contexts?.[b.id]??{}).filter(([k])=>facets.includes(k)))]))};
 if(['C05_DESIGN','C06_APPROVAL','C07_BUILD','R04_PROPOSAL','R05_APPROVAL','R06_PATCH'].includes(n.stage_kind))Object.assign(base,{scope:p.scope,bundles:p.approval_bundles.filter(a=>!n.block||a.block_ids.includes(n.block)),patches:Object.fromEntries(blocks.map(b=>[b.id,b.patch_hash??p.proposal.patch_hash]))});
 const contracts=Object.fromEntries(blocks.map(b=>[b.id,Object.fromEntries(['construction_design_hash','layout_design_hash','learner_copy_hash'].filter(k=>b[k]).map(k=>[k,b[k]]))]));if(Object.values(contracts).some(v=>Object.keys(v).length)&&facets.some(f=>['math','design','render'].includes(f)))base.construction_layout_contracts=contracts;
 if(['post-implementation','pre-release','release','acceptance','post-fix','repair-finalization','learning','closure'].includes(n.phase)){base.candidate=Object.fromEntries(blocks.flatMap(b=>nativeTransitionBlockPaths(p,b).map(x=>[x,s.candidate_manifest[x]??null])));base.candidate_sha=s.release_versions[n.release_unit]??s.candidate_sha;}
 if(facets.some(f=>['cases','model'].includes(f)))base.context=s.production_context??{};
 if(n.capability_requests.length)base.services=authority.implementationHash;
 if(n.stage_kind==='R01_CAPTURE'){base.feedback=(authority.feedbackCaptured??[]).filter(e=>e.quality==='NEGATIVE');base.issues=Object.fromEntries(Object.entries(s.issues).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([key])=>key!=='resolved_by'))]));}
 if(['L01_LEARNING','R08_CAPTURE_LEARNING','Z01_CLOSE'].includes(n.stage_kind)){base.feedback=authority.feedbackCaptured??[];base.issues=Object.fromEntries(Object.entries(s.issues).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([key])=>key!=='resolved_by'))]));}
 if(n.team_requirements?.length)base.team_requirements=n.team_requirements;
 if(p.source_extension)base.version_transition=nativeVersionTransition(p);
 const informed=informedReviewInputBinding(s,n);if(informed){base.informed_review_method=informed;assert.ok(Array.isArray(authority.teamHistory),'D02_AUTHOR_HISTORY_CONTEXT_REQUIRED');base.informed_review_author_history=informedReviewAuthorHistoryHash(s,authority.teamHistory);}
 return nativeDigest(base);
}
function allowedReleasePlan(plan,seed){
 const want=nativeJSONClone(seed.plan);want.scope.prohibit=want.scope.prohibit.filter(x=>!['MERGE','DEPLOY','G3_HOST'].includes(x));
 want.release_units=want.release_units.map(u=>u.id===AUTH_UNIT?{...u,review_route:'#/learning/textbook/math-quadratic-qf01'}:u);
 assert.match(plan.proposal.hash,/^[0-9a-f]{64}$/);assert.ok(plan.proposal.hash!==seed.plan.proposal.hash);assert.ok(plan.proposal.id);
 want.proposal={...want.proposal,id:plan.proposal.id,hash:plan.proposal.hash};
 want.approval_bundles=want.approval_bundles.map(b=>({...b,proposal_hash:plan.proposal.hash}));
 assert.deepEqual(plan,want,'EXACT_RELEASE_PLAN_ONLY');
}
export function validateHistoricalP016Intent(envelope,c){
 const SOURCE='384021f539967038a20fd98bd146e0e499f0df65';
 const a=decodeNativeReferenceMetadata(c.nativeAuthority);assert.ok(a,'EXACT_NATIVE_AUTHORITY_CONTRACT');assert.equal(a.baseStateSHA256,'0aded7eebaa07ce73050ad36c0fe324d3c86e9d040406cf6bf0623ebf540e7fb');assert.deepEqual(a.anchor,{events:10391,head:'d7ad69f3558b0ac570dd8f9c8135f52d2a600e82dda93d49392b29f6e225d90e'});assert.equal(a.definitionHash,'9d2a464c7e5134581db15ee7e622b01386cc6273e2dea5aa745802f8ecdfd828');assert.equal(a.implementationHash,'12009d27ce69f549d6effcb36851e562abe9a7795e4c082316b5545d56505da1');assert.equal(nativeDigest(a.nodes),'337003a9fd976b28ea016341e1cbf80b9eadfa5c8c9958566b03945ea9cea3ce','FIXED_NATIVE_NODE_GRAPH');assert.equal(envelope.schemaVersion,'qf01-native-authority/2');
 assert.equal(nativeDigest(envelope.baseState),a.baseStateSHA256,'FIXED_NATIVE_BASE_STATE');
 const seed=envelope.baseState,s=nativeJSONClone(seed),objects=envelope.objects;assert.ok(objects&&typeof objects==='object'&&!Array.isArray(objects));
 const object=ref=>{assert.match(ref??'',/^[0-9a-f]{64}$/);assert.ok(Object.hasOwn(objects,ref),'NATIVE_OBJECT_REQUIRED '+ref);assert.equal(nativeDigest(objects[ref]),ref,'NATIVE_OBJECT_HASH');return objects[ref];};
 for(const ref of Object.keys(objects))object(ref);
 assert.equal(s.plan.work_id,AUTH_WORK);assert.equal(s.definition_hash,a.definitionHash);assert.equal(s.candidate_sha,SOURCE);assert.deepEqual(s.candidate_manifest,a.candidateManifest);assert.deepEqual(a.candidateManifest,seed.candidate_manifest);
 assert.ok(Array.isArray(envelope.events)&&envelope.events.length);let previous=a.anchor.head,seq=a.anchor.events,revision=0,approvalSeq=0;const actionSeq={};const fresh={},bound=new Set(),teamOutputs=new Map(),teamRegistrations=new Map(),completed=new Set();
 const resultNodes=['R04_PROPOSAL@qf01-entry-and-pilot','R05_APPROVAL@qf01-entry-and-pilot','R06_PATCH@qf01-entry-and-pilot','R07_VERIFY@qf01-entry-and-pilot','R07_SEMANTIC@qf01-entry-and-pilot','G2_AUDIT@qf01-p011'];
 const valid=(id,seen=new Set())=>{if(!resultNodes.includes(id)){assert.deepEqual(s.results[id],seed.results[id],'UNCHANGED_PRE_DESIGN_DEPENDENCY '+id);return;}assert.ok(!seen.has(id),'NATIVE_DEPENDENCY_CYCLE');seen.add(id);const r=s.results[id],n=a.nodes[id];assert.ok(r&&n,'NATIVE_RESULT_REQUIRED '+id);assert.equal(r.verdict,'PASS');assert.equal(r.input_hash,nativeInputHash(s,n,a),'CURRENT_NATIVE_INPUT '+id);for(const dep of n.depends_on)valid(dep,new Set(seen));};
 for(const event of envelope.events){assert.equal(event.seq,++seq);assert.equal(event.previous,previous);const body=nativeJSONClone(event);delete body.hash;assert.equal(nativeDigest(body),event.hash,'NATIVE_EVENT_CHAIN');previous=event.hash;if(event.work!==AUTH_WORK)continue;const p=event.payload;
  switch(event.kind){
   case 'revised':allowedReleasePlan(p.plan,seed);s.plan=nativeJSONClone(p.plan);revision=seq;approvalSeq=0;for(const k of Object.keys(actionSeq))delete actionSeq[k];for(const k of Object.keys(fresh))delete fresh[k];break;
   case 'production_context':assert.deepEqual(p.context,seed.production_context,'UNCHANGED_NATIVE_PRODUCTION_CONTEXT');s.production_context=p.context;break;
   case 'block_context':assert.deepEqual({...s.block_contexts[p.block],...p.facets},seed.block_contexts[p.block]??{},'UNCHANGED_NATIVE_FACETS');break;
   case 'user':s.users[p.id]=p;if(['approve_proposal','authorize_merge','authorize_deploy'].includes(p.intent)&&revision){assert.ok(seq>revision,'POST_REVISION_AUTHORIZATION');assert.equal(p.proposal_hash,s.plan.proposal.hash,'CURRENT_ACTION_PROPOSAL');assert.equal(p.reply_to,s.plan.proposal.hash,'CURRENT_ACTION_REPLY');assert.deepEqual(p.scope,s.plan.scope,'CURRENT_ACTION_SCOPE');assert.ok(typeof p.quote==='string'&&p.quote.trim()&&typeof p.source_ref==='string'&&p.source_ref.trim(),'ACTUAL_ACTION_QUOTE_AND_SOURCE');assert.ok(['conversation_transcribed','authenticated_connector'].includes(p.verification_level),'NONSIMULATED_ACTION_SOURCE');assert.equal(p.candidate_sha,SOURCE,'CURRENT_ACTION_CANDIDATE');if(p.intent==='approve_proposal'){for(const b of s.plan.approval_bundles)assert.equal(p.approved_bundles?.[b.id],nativeBundleFingerprint(s,b),'CURRENT_BUNDLE_APPROVAL');approvalSeq=seq;}else actionSeq[p.intent]=seq;}break;
   case 'candidate':assert.equal(p.sha,SOURCE);assert.deepEqual(p.manifest,a.candidateManifest);s.candidate_sha=p.sha;s.candidate_manifest=p.manifest;break;
   case 'release_bound':assert.equal(p.sha,SOURCE);assert.deepEqual(p.units,[AUTH_UNIT]);s.release_versions[AUTH_UNIT]=p.sha;break;
   case 'result_reopened':delete s.results[p.node];delete fresh[p.node];break;
   case 'claimed':s.claims[p.node]=p;break;
   case 'claim_reconciled':delete s.claims[p.node];break;
   case 'evidence':s.evidence[p.id]=p;break;
   case 'capability_bound':bound.add(p.node+'|'+p.receipt+'|'+p.input_hash);break;
   case 'team_task_registered':teamRegistrations.set(p.registrationRef,p);break;
   case 'team_output_recorded':teamOutputs.set(p.outputRef,p);break;
   case 'team_task_reconciled':if(p.status==='COMPLETED')completed.add(p.registrationRef);break;
   case 'paused':s.paused=p.value;break;
   case 'issue':s.issues[p.id]=p;break;
   case 'issue_resolved':assert.ok(s.issues[p.id]);s.issues[p.id].resolved_by=p.child;break;
   case 'result':{const out=object(p.artifact);assert.equal(out.verdict,p.verdict);s.results[p.node]=p;delete s.claims[p.node];if(!resultNodes.includes(p.node))break;if(!revision||p.verdict!=='PASS'){delete fresh[p.node];break;}assert.ok(seq>revision);assert.equal(p.verdict,'PASS');assert.ok(!(out.unknowns?.length||out.unresolved?.length));const n=a.nodes[p.node];assert.equal(p.input_hash,nativeInputHash(s,n,a),'CURRENT_NATIVE_INPUT '+p.node);for(const dep of n.depends_on)valid(dep);const refs=out.capability_receipts??[];assert.equal(refs.length,n.capability_requests.length);assert.equal(new Set(refs).size,refs.length);const caps=[];for(const ref of refs){const r=object(ref),o=object(r.output);assert.equal(r.node,p.node);assert.equal(r.input_hash,p.input_hash);assert.equal(r.phase,n.phase);assert.equal(r.implementation_hash,a.implementationHash);assert.ok(bound.has(p.node+'|'+ref+'|'+p.input_hash),'CURRENT_BOUND_RECEIPT');if(r.capability==='ir.compile')assert.equal((o.compiled??o).irHash,'b31f09b6469af680135aee9a49c8d098d875c8c3a4084432f5cbec174adf893b','UNCHANGED_APPROVED_COMPILE_IR');assert.equal(r.status,o.status);assert.ok(['PASS','NEEDS_AI_REVIEW'].includes(r.status));caps.push(r.capability);}assert.deepEqual(caps.sort(),[...n.capability_requests].sort());
    if(n.team_requirements?.length){const tc=out.teamCollection;assert.equal(tc?.submissionActor,s.plan.agent_team.store_writer);assert.ok(tc.outputRefs?.length);for(const ref of tc.outputRefs){const row=object(ref);assert.ok(teamOutputs.has(ref),'ACTUAL_TEAM_OUTPUT_EVENT');const er={...teamOutputs.get(ref)};delete er.outputRef;assert.deepEqual(row,er,'TEAM_OUTPUT_EVENT_OBJECT');const reg=object(row.registrationRef);assert.ok(teamRegistrations.has(row.registrationRef),'ACTUAL_TEAM_REGISTRATION_EVENT');const ev={...teamRegistrations.get(row.registrationRef)};delete ev.registrationRef;assert.deepEqual(reg,ev,'TEAM_REGISTRATION_EVENT_OBJECT');assert.ok(completed.has(row.registrationRef),'COMPLETED_TEAM_TASK');assert.ok(tc.registrationRefs.includes(row.registrationRef));assert.equal(reg.policyHash,nativeDigest(s.plan.agent_team));assert.notEqual(reg.harness.attestationMethod,'simulation');assert.equal(reg.assignment.node,p.node);assert.equal(reg.assignment.inputHash,p.input_hash);assert.equal(reg.assignment.sourceSHA,['post-implementation','pre-release'].includes(n.phase)?SOURCE:s.plan.source_sha);assert.equal(row.output.verdict,'PASS');const original=object(row.originalOutputRef),transcript=object(original.harnessOutputRef),structured=nativeJSONClone(original);delete structured.harnessOutputRef;assert.equal(transcript.structuredOutputHash,nativeDigest(structured),'ORIGINAL_HARNESS_BINDING');for(const req of n.team_requirements.filter(req=>req.claimRef===row.output.claimRef&&req.facet===row.output.facet)){if(req.independent){assert.equal(row.output.authorSeparation,true);const inherited=['R07_SEMANTIC','G2_AUDIT'].includes(n.stage_kind),blocks=new Set([reg.assignment.block]);if(inherited&&reg.assignment.block==null)for(const b of s.plan.blocks)if(b.release_unit===n.release_unit)blocks.add(b.id);for(const author of reg.packet.authorHistory??[])if(author.facet===req.facet&&blocks.has(author.block??reg.assignment.block)&&(inherited||author.claimRef===req.claimRef))assert.ok(!author.semanticContributorRefs.includes(reg.assignment.performerRef),'NONAUTHOR_REVIEW');}if(req.sourceFirst){assert.equal(row.output.sourceFirst,true);assert.equal(reg.packet.contextExposure.authorRationaleVisibleAtFirstPass,false);}if(req.firstPass){assert.equal(row.output.firstPass,true);const first=object(row.output.firstPassArtifactRef);assert.equal(first.assignmentHash,reg.assignmentHash);assert.equal(first.packetHash,reg.packet.packetHash);}}for(const f of row.output.findings??[])assert.ok(!['OPEN','UNRESOLVED'].includes(f.resolution));}}
    if(n.team_requirements?.length)for(const req of n.team_requirements)assert.ok(out.teamCollection.outputRefs.some(ref=>{const o=object(ref).output;return o.claimRef===req.claimRef&&o.facet===req.facet&&o.reviewKind===req.reviewKind;}),'REQUIRED_TEAM_FACET');
    if(p.node.startsWith('R04'))assert.equal(out.proposal_hash,s.plan.proposal.hash);
    else{assert.ok(approvalSeq&&seq>approvalSeq,'RESULT_AFTER_APPROVAL');if(p.node.startsWith('R05')){const u=s.users[out.user_event];assert.equal(u?.proposal_hash,s.plan.proposal.hash);assert.equal(u?.intent,'approve_proposal');}}
    if(p.node.startsWith('G2')){assert.equal(out.release_readiness,'READY');assert.ok(['COMPLETE','QUEUED'].includes(out.impact_sweep_completion));assert.ok(out.audit_rows?.length);for(const row of out.audit_rows){assert.equal(row.version,SOURCE);assert.equal(row.new_regression??false,false);assert.ok(!['UNVERIFIED','FAIL'].includes(row.status),'CURRENT_G2_ROW');}}
    fresh[p.node]=seq;break;}
   case 'external_intent':assert.ok(!s.external[p.id],'DUPLICATE_NATIVE_OPERATION');s.external[p.id]=p;break;
   case 'external_outcome':assert.ok(s.external[p.id]);s.external[p.id].outcome=p.outcome;break;
   case 'patch_intent':case 'patch_applied':case 'definition_migrated':case 'materialization_bound':case 'team_policy_adopted':throw Error('UNEXPECTED_NATIVE_CONTENT_OR_CORE_CHANGE');
   default:break;
  }
 }
 allowedReleasePlan(s.plan,seed);assert.ok(approvalSeq>revision);assert.equal(s.definition_hash,a.definitionHash);assert.equal(s.candidate_sha,SOURCE);assert.deepEqual(s.candidate_manifest,a.candidateManifest);assert.deepEqual(a.candidateManifest,seed.candidate_manifest);assert.equal(s.release_versions[AUTH_UNIT],SOURCE);
 let last=revision;for(const id of resultNodes){assert.ok(fresh[id]>last,'FRESH_ORDERED_GATE '+id);valid(id);last=fresh[id];}
 for(const intent of ['authorize_merge','authorize_deploy'])assert.ok(actionSeq[intent]>revision&&actionSeq[intent]<fresh['G2_AUDIT@'+AUTH_UNIT]&&actionSeq[intent]<seq,'EXPLICIT_CURRENT_ACTION_AUTHORIZATION '+intent);
 const e=envelope.events.at(-1);assert.equal(e.work,AUTH_WORK);assert.equal(e.kind,'external_intent');assert.equal(e.payload.operation,'DEPLOY');assert.equal(e.payload.release_unit,AUTH_UNIT);assert.equal(e.payload.request_hash,s.plan.proposal.hash);assert.ok(e.payload.id);assert.ok(!s.external[e.payload.id].outcome);assert.ok(seq>last);assert.equal(Object.keys(s.claims).length,0,'NO_PENDING_NATIVE_CLAIM');assert.equal(s.paused,false,'NATIVE_NOT_PAUSED');
 return{operationID:e.payload.id,eventHash:e.hash,sourceSHA:SOURCE,work:AUTH_WORK,releaseUnit:AUTH_UNIT,proposalHash:s.plan.proposal.hash,g2Artifact:s.results['G2_AUDIT@'+AUTH_UNIT].artifact};
}

// P019 current material authority is distinct from the retained P011 historical
// regression above. The producer validates already approved/applied gates only;
// the final release validates current visible QA and G2 after their real review.
const CURRENT_WORK='W-MATH-QF01-FULL-RELEASE-P035-20261115',CURRENT_UNIT='qf01-p035',CURRENT_BLOCK='qf01-full-lesson';
const CURRENT_GATES=['R04_PROPOSAL@'+CURRENT_BLOCK,'R05_APPROVAL@'+CURRENT_BLOCK,'R06_PATCH@'+CURRENT_BLOCK,'R07_VERIFY@'+CURRENT_BLOCK,'R07_SEMANTIC@'+CURRENT_BLOCK,'G2_AUDIT@'+CURRENT_UNIT];
const CURRENT_COMPILED_IR='4b69be7abb1345dabab8686c62f7d091b603339e75e3053fb3b866de5460fa1f';
// Replaced from the actual original Runtime seed export, never guessed/future data.
const CURRENT_AUTHORITY_SHA256='dd9999e065701b2c5a8cd380214eaf9b4ca8d5a8f4378241e100b8b168cc3476';
function currentAuthority(c){c=normalizeRevision3Contract(c);if(checkpointRequested(c)){assertCheckpointContract(c);const raw=c.currentNativeAuthority,a=decodeAuthorityPayload({...raw,approvalCoverageMigration:normalizeRevision3ReferenceValue(raw.approvalCoverageMigration,'approvalCoverageMigration')},parseNativeJSON);assert.equal(a.schemaVersion,'qf01-checkpoint-current-material-authority/1');return{...a,checkpointVariant:CHECKPOINT_VARIANT};}if(r3(c)){assertRevision3Contract(c);const a=decodeAuthorityPayload(c.currentNativeAuthority);assert.equal(a.schemaVersion,'qf01-current-material-authority/2');assert.equal(a.work,CURRENT_WORK);assert.equal(a.releaseUnit,CURRENT_UNIT);return a;}
 const a=c.currentNativeAuthority;assert.ok(a&&typeof a==='object'&&!Array.isArray(a),'CURRENT_NATIVE_AUTHORITY_REQUIRED');assert.equal(nativeDigest(a),CURRENT_AUTHORITY_SHA256,'FIXED_CURRENT_MATERIAL_AUTHORITY');
 assert.equal(a.work,CURRENT_WORK);assert.equal(a.releaseUnit,CURRENT_UNIT);assert.equal(a.sourceSHA,SOURCE);assert.equal(a.compiledIRHash,CURRENT_COMPILED_IR);assert.equal(a.definitionHash,'26b3bb5b0f9c5e84732389961fffe03638b7c3e6ed1095158faf7b60b5f3ecb9');assert.equal(a.implementationHash,'f96679fe99b11e048f5252b470f372fe8cf28dc821451e0c62205564ba4fe6cd');
 const compressed=Buffer.from(a.nodesGzipBase64,'base64');assert.equal(compressed.toString('base64'),a.nodesGzipBase64);const nodeText=gunzipSync(compressed,{maxOutputLength:1024*1024}).toString('utf8');assert.equal(sha(nodeText),a.nodesSHA256);const nodes=JSON.parse(nodeText);assert.equal(canonical(nodes),nodeText);assert.equal(nativeDigest(nodes),a.nodesSHA256);
 const feedbackCaptured=JSON.parse(a.feedbackCapturedCanonicalJSON);assert.equal(canonical(feedbackCaptured),a.feedbackCapturedCanonicalJSON);assert.equal(nativeDigest(feedbackCaptured),a.feedbackCapturedSHA256);
 const fixed=a.unchangedMaterialPlan;assert.equal(a.schemaVersion,'qf01-current-material-authority/2');assert.equal(fixed.schemaVersion,'qf01-exact-unchanged-material-plan/1');assert.equal(fixed.proposalSHA256,a.proposalSHA256);assert.equal(fixed.nodesSHA256,a.nodesSHA256);assert.deepEqual(fixed.prohibit,['COST']);const teamText=gunzipSync(Buffer.from(a.teamHistory.gzipBase64,'base64'),{maxOutputLength:5*1024*1024}).toString();assert.equal(sha(teamText),a.teamHistory.sha256);const teamHistory=JSON.parse(teamText);assert.equal(canonical(teamHistory),teamText);assert.equal(teamHistory.length,a.teamHistory.events);assert.ok(teamHistory.every(e=>e.work===CURRENT_WORK&&e.seq<=a.anchor.events));return {...a,nodes,releaseNodes:nodes,feedbackCaptured,teamHistory};
}
function decodeInlineBuildAuthority(c){
 const a=currentAuthority(c),b=a.buildAuthority;assert.equal(b.encoding,'gzip-base64');assert.equal(typeof b.text,'string');assert.ok(Buffer.byteLength(b.text)<=5*1024*1024);assert.match(b.text,/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/);const compressed=Buffer.from(b.text,'base64');assert.equal(compressed.toString('base64'),b.text);assert.equal(sha(b.text),b.blobSHA256);const raw=gunzipSync(compressed,{maxOutputLength:20*1024*1024});assert.equal(raw.length,b.expandedBytes);assert.equal(sha(raw),b.expandedSHA256);const seed=JSON.parse(raw.toString('utf8'));assert.deepEqual(Object.keys(seed).sort(),['baseState','objects','schemaVersion']);assert.equal(seed.schemaVersion,'qf01-approved-material-seed/1');assert.equal(canonical(seed),raw.toString('utf8'));return seed;
}
export function validateCurrentGateProof({state,id,objects,contract,release=false}){const a=currentAuthority(contract);if(release)a.nodes=a.releaseNodes;return currentGate(state,id,a,currentObjects(objects),{seedMode:true});}
function currentObjects(objects){assert.ok(objects&&typeof objects==='object'&&!Array.isArray(objects),'ACTUAL_OBJECT_MAP');const get=ref=>{assert.match(ref??'',/^[0-9a-f]{64}$/);assert.ok(Object.hasOwn(objects,ref),'CURRENT_NATIVE_OBJECT_REQUIRED '+ref);assert.equal(nativeDigest(objects[ref]),ref,'CURRENT_NATIVE_OBJECT_HASH');return objects[ref];};for(const ref of Object.keys(objects))get(ref);return get;}
export function releasePlanRevision(plan,seed,a){
 const fixed=a.unchangedMaterialPlan;assert.equal(fixed.schemaVersion,'qf01-exact-unchanged-material-plan/1');assert.equal(nativeDigest(seed.plan),fixed.planSHA256,'FIXED_ORIGINAL_FULL_PUBLICATION_PLAN');assert.deepEqual(plan,seed.plan,'EXACT_UNCHANGED_MATERIAL_PLAN_ALL_LEAVES');assert.equal(plan.proposal.hash,fixed.proposalSHA256);assert.deepEqual(plan.scope.prohibit,fixed.prohibit);assert.deepEqual(fixed.prohibit,['COST']);return true;
}
function currentPlan(plan,seed,a){releasePlanRevision(plan,seed,a);assert.equal(plan.release_units.find(u=>u.id===CURRENT_UNIT)?.review_route,'#/learning/textbook/math-quadratic-qf01');}
function publicationUser(user,c){c=normalizeRevision3Contract(c);if(checkpointRequested(c)){assertCheckpointContract(c);assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level));const bridge=normalizeRevision3ReferenceValue(c.currentNativeAuthority.approvalCoverageMigration,'approvalCoverageMigration');if(user.id===bridge.originalUserEvent.payload.id){assert.equal(user.quote,bridge.originalUserEvent.payload.quote);assert.equal(user.source_ref,bridge.originalUserEvent.payload.source_ref);}else{assert.equal(user.quote,c.publicationDirection.quote);assert.ok(user.source_ref.startsWith(c.publicationDirection.source));}return;}if(r3(c)){assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level));const a=c.currentNativeAuthority,original=a.approvalCoverageMigration.originalUserEvent.payload;if(user.id===original.id){assert.equal(user.quote,original.quote);assert.equal(user.source_ref,original.source_ref);}else{assert.equal(user.quote,'承認');assert.ok(user.source_ref.includes(c.r3Authorization.originalR3UserEvent.payload.id),'R3_DERIVED_AUTHORIZATION_MUST_REFERENCE_ACTUAL_ORIGINAL_APPROVAL');}return;}assert.equal(user.quote,c.publicationDirection.quote,'ACTUAL_FULL_PUBLICATION_QUOTE');assert.ok(user.source_ref.startsWith(c.publicationDirection.source),'ACTUAL_FULL_PUBLICATION_PROVENANCE');assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level));}
export function validateMergeCAS({evidence,operation,contract:c,publisherSHA,technicalProposalHash,producerRunID,producerAttempt,distManifestSHA256,publisherFiles,expectedOldSHA=c.mainExpectedSHA}){c=normalizeRevision3Contract(c);const SOURCE=sourceFor(c);
 assert.equal(operation.operation,'MERGE');assert.equal(operation.release_unit,c.currentNativeAuthority.releaseUnit);assert.equal(operation.request_hash,c.currentNativeAuthority.proposalSHA256);assert.equal(operation.outcome,'SUCCESS','ACTUAL_MERGE_SUCCESS_REQUIRED');assert.ok(evidence&&evidence.kind==='check'&&evidence.verification_level!=='simulation');const d=evidence.data;assert.equal(d.status,'PASS');assert.equal(d.source_sha,SOURCE);const cas=d.mergeCAS;assert.ok(cas,'ACTUAL_MERGE_CAS_EVIDENCE_REQUIRED');assert.equal(cas.operationID,operation.id);assert.equal(cas.repository,'rrikunagasige-dot/kyotsu-step-web');assert.equal(cas.ref,'refs/heads/main');assert.equal(cas.expectedOldSHA,expectedOldSHA);assert.equal(cas.requestedSHA,publisherSHA);assert.equal(cas.observedNewSHA,publisherSHA);assert.equal(cas.force,false);assert.equal(cas.materialProposalHash,c.currentNativeAuthority.proposalSHA256);assert.equal(cas.technicalProposalHash,technicalProposalHash);assert.equal(cas.publisherFilesSHA256,nativeDigest(publisherFiles));assert.equal(String(cas.producerRunID),String(producerRunID));assert.equal(Number(cas.producerAttempt),Number(producerAttempt));assert.match(distManifestSHA256??'',/^[a-f0-9]{64}$/);assert.equal(cas.distManifestSHA256,distManifestSHA256);return cas;
}

function currentUser(user,s,{approval=false,authority}={}){authority=normalizeRevision3AuthorityReference(authority);if(authority?.checkpointVariant===CHECKPOINT_VARIANT){assert.ok(user?.quote?.trim()&&user?.source_ref?.trim());assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level));assert.equal(user.proposal_hash,s.plan.proposal.hash);assert.equal(user.reply_to,s.plan.proposal.hash);assert.deepEqual(user.scope,s.plan.scope);if(approval){assert.equal(user.intent,'approve_proposal');assert.deepEqual(user,r3ApprovalMigration({...authority,sourceSHA:R3_MATERIAL_SOURCE},s));}else assert.equal(user.candidate_sha,authority.sourceSHA);return;}if(authority?.sourceSHA===R3_MATERIAL_SOURCE){assert.ok(user&&user.quote?.trim()&&user.source_ref?.trim());assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level));assert.equal(user.proposal_hash,s.plan.proposal.hash);assert.equal(user.reply_to,s.plan.proposal.hash);assert.deepEqual(user.scope,s.plan.scope);if(approval){assert.equal(user.intent,'approve_proposal');const original=authority.approvalCoverageMigration.originalUserEvent.payload;assert.equal(user.id,original.id);assert.equal(user.candidate_sha,SOURCE);r3ApprovalMigration(authority,s);}else assert.equal(user.candidate_sha,R3_MATERIAL_SOURCE);return;}assert.ok(user&&typeof user.quote==='string'&&user.quote.trim()&&typeof user.source_ref==='string'&&user.source_ref.trim());assert.ok(['conversation_transcribed','authenticated_connector'].includes(user.verification_level),'REAL_CURRENT_ACTION_SOURCE');assert.equal(user.proposal_hash,s.plan.proposal.hash);assert.equal(user.reply_to,s.plan.proposal.hash);assert.deepEqual(user.scope,s.plan.scope);assert.equal(user.candidate_sha,SOURCE);if(approval){assert.equal(user.intent,'approve_proposal');for(const bundle of s.plan.approval_bundles)assert.equal(user.approved_bundles?.[bundle.id],nativeBundleFingerprint(s,bundle),'EXACT_CURRENT_APPROVAL_BUNDLE');}else assert.equal(user.candidate_sha,SOURCE);}
function newTeamProjection(history=[]){const t={registered:new Map(),outputs:new Map(),completed:new Map(),assignments:new Map(),authors:[]};for(const e of history)projectTeamEvent(t,e);return t;}
function projectTeamEvent(t,e){const p=e.payload;if(['team_task_registered','team_output_recorded'].includes(e.kind)){const key=e.kind==='team_task_registered'?'registrationRef':'outputRef',body=nativeJSONClone(p);delete body[key];assert.equal(nativeDigest(body),p[key],'CURRENT_TEAM_EVENT_CONTENT_HASH');const old=(key==='registrationRef'?t.registered:t.outputs).get(p[key]);if(old)assert.deepEqual(p,old,'NO_REPLACED_TEAM_REF_BODY');}if(e.kind==='team_task_registered'){t.registered.set(p.registrationRef,p);t.assignments.set(p.assignment.assignmentId,p.registrationRef);if(p.assignment.role==='author')for(const claimRef of p.assignment.claimRefs)t.authors.push({block:p.assignment.block,claimRef,facet:p.assignment.facet,performerRef:p.assignment.performerRef});}else if(e.kind==='team_output_recorded'){t.outputs.set(p.outputRef,p);const reg=t.registered.get(p.registrationRef);assert.ok(reg,'REGISTERED_OUTPUT_REQUIRED');for(const claim of p.output.authoredClaims??[])t.authors.push({block:reg.assignment.block,claimRef:claim.claimRef,facet:claim.facet,performerRef:reg.assignment.performerRef});}else if(e.kind==='team_task_reconciled')t.completed.set(p.registrationRef,p.status);else if(e.kind==='team_policy_adopted'&&p.reviewer_handoff)for(const ref of p.reviewer_handoff.interruptedRegistrations)t.completed.set(ref,'INTERRUPTED');}
function sweepCurrentFindings(s,n,a,get,t,options){
 const final=['C09_SEMANTIC','R07_SEMANTIC','G2_AUDIT'].includes(n.stage_kind),blocks=new Set(s.plan.blocks.filter(b=>b.release_unit===n.release_unit).map(b=>b.id)),required=n.team_requirements??[];
 for(const[outputRef,row]of t.outputs)for(const finding of row.output.findings??[]){const sameBlock=n.block?finding.block===n.block:blocks.has(finding.block)||finding.block==null,relevant=finding.node===n.id||sameBlock&&(final||required.some(r=>r.claimRef===finding.claimRef&&r.facet===finding.facet));if(!relevant||!['OPEN','UNRESOLVED'].includes(finding.resolution))continue;
 let resolved=Boolean(options.informedDispositions?.some(d=>d.findingId===finding.findingId&&d.priorOutputRef===outputRef&&d.claimRef===finding.claimRef&&d.facet===finding.facet));for(const[resolutionOutputRef,resolutionRow]of t.outputs){const reg=t.registered.get(resolutionRow.registrationRef),assignment=reg?.assignment,node=a.nodes[assignment?.node];if(!assignment||!node||t.completed.get(resolutionRow.registrationRef)!=='COMPLETED'||t.assignments.get(assignment.assignmentId)!==resolutionRow.registrationRef||assignment.inputHash!==nativeInputHash(s,node,a)||assignment.sourceSHA!==(['post-implementation','pre-release','release','acceptance','post-fix'].includes(node.phase)?s.release_versions[node.release_unit]??s.candidate_sha:s.plan.source_sha)||reg.policyHash!==nativeDigest(s.plan.agent_team))continue;
 const nodeOut=s.results[node.id]&&get(s.results[node.id].artifact);if(!nodeOut?.teamCollection?.outputRefs.includes(resolutionOutputRef))continue;
 for(const r of resolutionRow.output.findings??[]){if(r.findingId!==finding.findingId||r.resolvesOutputRef!==outputRef||r.claimRef!==finding.claimRef||r.facet!==finding.facet||r.block!==finding.block||!['VERIFIED_FIXED','DISPROVEN','OUT_OF_SCOPE'].includes(r.resolution))continue;const proof=get(r.resolutionEvidenceRef);assert.ok(Object.values(assignment.artifactHashes).includes(proof.targetHash)&&proof.reason&&proof.evidenceRefs?.length,'CURRENT_FINDING_RESOLUTION_PROOF');currentGate(s,node.id,a,get,{...options,teamProjection:t,seedMode:true,skipFindingSweep:true});resolved=true;}
 }assert.ok(resolved,'NO_OMITTED_RELEVANT_OPEN_FINDING '+finding.findingId);}
}
export function actualR06Compilation(state,node,get){assert.ok(typeof node.block==='string'&&node.block);const result=get(state.results['R06_PATCH@'+node.block].artifact),refs=result.capability_receipts.filter(ref=>get(ref).capability==='ir.compile');assert.equal(refs.length,1);const output=get(get(refs[0]).output);return output.compiled??output;}
export function validateVerifiedFullIRResult({result,authority,block,compiled}){
 if(authority.sourceSHA!==R3_MATERIAL_SOURCE&&authority.checkpointVariant!==CHECKPOINT_VARIANT){assert.equal(result.irHash,authority.compiledIRHash??CURRENT_COMPILED_IR,'CURRENT_VERIFIED_FULL_IR');return true;}
 assert.equal(result.baseIRHash,authority.compiledIRHash,'CURRENT_MIXED_CANONICAL_BASE_IR');
 if(Object.hasOwn(result,'irHash'))assert.equal(result.irHash,authority.compiledIRHash,'NO_CONFLICTING_MIXED_IR_ALIAS');
 for(const [field,key]of [['constructionDesignHash','construction_design_hash'],['layoutDesignHash','layout_design_hash'],['learnerCopyHash','learner_copy_hash']]){assert.match(block?.[key]??'',/^[a-f0-9]{64}$/);assert.equal(result[field],block[key],'CURRENT_MIXED_FULL_CONTRACT '+field);}
 assert.equal(compiled.irHash,authority.compiledIRHash);assert.equal(compiled.compiledPresentationHash,authority.compiledPresentationHash);assert.match(compiled.planHash,/^[a-f0-9]{64}$/);assert.equal(result.planHash,compiled.planHash,'ACTUAL_CURRENT_R06_PRESENTATION_PLAN');
 assert.equal(result.formalProof,false);assert.equal(result.meaningAuditRequired,true);return true;
}
export function validateSourceFirstReceiptTarget({node,target,refs,get,teamCollection,binding,state}){
 if(binding){const batches=normalizeRevision3ReferenceValue(binding.batches,'sourceFirstVisibleReviewBatches');if(batches!==binding.batches)binding={...binding,batches};}
 if(canonical(target.artifactRefs)===canonical(refs))return true;
 assert.equal(node.stage_kind,'R04_PROPOSAL','CURRENT_TARGET_RECEIPTS');assert.equal(node.phase,'pre-design');
 const later=refs.filter(ref=>get(ref).capability==='solution.review');assert.equal(later.length,1,'EXACT_ONE_LATER_SOLUTION_REVIEW');
 assert.deepEqual(target.artifactRefs,refs.filter(ref=>ref!==later[0]),'EXACT_SOURCE_FIRST_INCOMING_RECEIPTS');
 assert.equal(binding?.schemaVersion,'qf01-r3-source-first-visible-review/1');
 const rawEvidence=state.evidence[binding.originalResponseEvidenceRef];assert.equal(rawEvidence?.kind,'file');assert.equal(rawEvidence.data.sha256,binding.originalResponseSHA256);
 const r06=get(state.results[node.id.replace('R04_PROPOSAL','R06_PATCH')].artifact),compileRefs=r06.capability_receipts.filter(ref=>get(ref).capability==='ir.compile');assert.equal(compileRefs.length,1);
 const compiledOutput=get(get(compileRefs[0]).output),compiled=compiledOutput.compiled??compiledOutput,canonicalRows=compiled.canonical.interactions.interactions;assert.equal(canonicalRows.length,35);assert.equal(new Set(canonicalRows.map(r=>r.id)).size,35);assert.equal(nativeDigest(canonicalRows),binding.canonicalInteractionsSHA256);
 const triples=rows=>rows.flatMap(r=>['initial','partial','complete'].map(state=>({rowId:r.id,state}))),critical=canonicalRows.filter(r=>r.stageId==='qf01-stage-7'||['qf01-n13-answer','qf01-n22-answer'].includes(r.id));assert.equal(critical.length,9);
 const expectedScopes=[triples(canonicalRows),triples(critical),['qf01-n13-answer','qf01-n22-answer'].flatMap(rowId=>['partial','complete'].map(state=>({rowId,state})))];
 const scopeKey=r=>JSON.stringify([r.rowId,r.partId??null,r.state]);
 assert.equal(binding.batches.length,3);binding.batches.forEach((batch,index)=>assert.deepEqual(batch.reviewScope.map(scopeKey).sort(),expectedScopes[index].map(scopeKey).sort(),'CANONICAL_SOURCE_DERIVED_EXACT_SCOPE'));
assert.equal(binding.receiptRef,later[0]);assert.equal(binding.inputHash,target.inputHash);
 const receipt=get(later[0]);assert.equal(receipt.node,node.id);assert.equal(receipt.input_hash,target.inputHash);assert.equal(receipt.phase,node.phase);assert.equal(receipt.status,'PASS');
 const solution=get(receipt.output);assert.equal(solution.status,'PASS');assert.equal(solution.automaticAcceptance,false);assert.equal(solution.reviews.length,3,'ACTUAL_THREE_VISIBLE_REVIEW_BATCHES');
 assert.deepEqual(binding.batches.map(b=>b.id),['320_full35_three_states','1440_critical_relations_rectangle','1440_critical_reload']);assert.deepEqual(binding.batches.map(b=>b.reviewScope.length),[105,27,4]);assert.equal(new Set(binding.batches.map(b=>b.requestHash)).size,3);binding.batches.forEach(b=>assert.match(b.requestHash,/^[a-f0-9]{64}$/));assert.equal(new Set(solution.reviews.map(r=>r.id)).size,3);
 assert.ok(teamCollection.registrationRefs.includes(binding.registrationRef));const reg=get(binding.registrationRef);
 assert.equal(reg.assignmentHash,binding.assignmentHash);assert.equal(reg.assignment.role,'reviewer');assert.ok(reg.assignment.claimRefs.includes('layout'));assert.equal(reg.assignment.facet,'render');assert.equal(reg.assignment.node,node.id);assert.equal(reg.assignment.inputHash,target.inputHash);assert.equal(reg.assignment.performerRef,binding.performerRef);
 const rows=teamCollection.outputRefs.map(ref=>get(ref)),row=rows.find(row=>row.registrationRef===binding.registrationRef);assert.ok(row,'ACTUAL_LAYOUT_OUTPUT');assert.equal(row.output.claimRef,'layout');assert.equal(row.output.facet,'render');assert.equal(row.output.reviewKind,'learner-visible-review');assert.equal(row.output.sourceFirst,true);assert.equal(row.output.firstPass,true);assert.equal(row.output.firstPassArtifactRef,binding.firstPassArtifactRef);
 const key=r=>JSON.stringify([r.rowId,r.partId??null,r.state]);
 for(const batch of binding.batches){
  const review=solution.reviews.find(r=>r.id===batch.id);assert.ok(review,'ACTUAL_DISTINCT_REVIEW_BATCH');assert.equal(review.requestHash,batch.requestHash);assert.equal(review.assignmentHash,binding.assignmentHash);assert.equal(review.reviewerTaskRef,binding.registrationRef);assert.equal(review.reviewer,binding.performerRef);assert.equal(review.phase,node.phase);assert.equal(review.status,'PASS');
  assert.equal(review.reviewRows.length,batch.reviewScope.length);assert.equal(new Set(batch.reviewScope.map(key)).size,batch.reviewScope.length);assert.equal(new Set(review.reviewRows.map(key)).size,review.reviewRows.length);assert.deepEqual(review.reviewRows.map(key).sort(),batch.reviewScope.map(key).sort(),'ALL_EXACT_CURRENT_VISIBLE_SCOPE_ROWS');
  for(const expected of batch.reviewScope){const actual=review.reviewRows.find(r=>key(r)===key(expected));assert.equal(actual.decision,'ADOPT');assert.ok([expected.imageRef,expected.geometryRef].every(ref=>actual.evidenceRefs?.includes(ref)),'EXACT_CURRENT_ROW_RENDER_EVIDENCE');for(const field of ['learnerDecision','availableInformation','copyRisk','nextUse','misconception','prosePlacement','quoteOrMathRef'])assert.ok(typeof actual[field]==='string'&&actual[field].trim());}
 }
 return true;
}
function currentGate(s,id,a,get,{bound,registered,outputs,completed,targets,teamProjection,seedMode=false,skipFindingSweep=false}={}){const currentSource=a.sourceSHA??SOURCE,currentIR=a.compiledIRHash??CURRENT_COMPILED_IR;
 const informed=a.checkpointVariant===CHECKPOINT_VARIANT&&informedReviewInputBinding(s,a.nodes[id])&&!s.informed_review_method.revoked;
 const team=teamProjection??newTeamProjection(a.teamHistory);registered=registered??team.registered;outputs=outputs??team.outputs;completed=completed??team.completed;
 const r=s.results[id],n=a.nodes[id];assert.ok(r&&n,'CURRENT_NATIVE_RESULT_REQUIRED '+id);assert.equal(r.verdict,'PASS');assert.equal(r.input_hash,nativeInputHash(s,n,a),'CURRENT_NATIVE_INPUT '+id);const out=get(r.artifact);assert.equal(out.verdict,'PASS');assert.ok(!(out.unknowns?.length||out.unresolved?.length));
 const refs=out.capability_receipts??[];assert.equal(refs.length,n.capability_requests.length);assert.equal(new Set(refs).size,refs.length);const caps=[];for(const ref of refs){const receipt=get(ref),result=get(receipt.output);assert.equal(receipt.node,id);assert.equal(receipt.input_hash,r.input_hash);assert.equal(receipt.phase,n.phase);assert.equal(receipt.implementation_hash,a.implementationHash);if(!seedMode)assert.ok(bound.has(id+'|'+ref+'|'+r.input_hash),'ACTUAL_CURRENT_BOUND_CAPABILITY');assert.equal(receipt.status,result.status);assert.ok(['PASS','NEEDS_AI_REVIEW'].includes(receipt.status));if(receipt.capability==='ir.compile'){assert.equal((result.compiled??result).irHash,currentIR);if(a.compiledPresentationHash)assert.equal((result.compiled??result).compiledPresentationHash,a.compiledPresentationHash,'CURRENT_MIXED_COMPILED_PRESENTATION');}if(['ir.verify','prose.compose','text.verify'].includes(receipt.capability))validateVerifiedFullIRResult({result,authority:a,block:s.plan.blocks.find(b=>b.id===n.block),compiled:(a.sourceSHA===R3_MATERIAL_SOURCE||a.checkpointVariant===CHECKPOINT_VARIANT)?actualR06Compilation(s,n,get):undefined});if(receipt.capability==='source.audit')assert.equal(nativeDigest(result.candidate?.proposedFullIR??result.candidate),a.semanticCanonicalIRHash,'CURRENT_SOURCE_AUDIT_FULL_IR');caps.push(receipt.capability);}assert.deepEqual(caps.sort(),[...n.capability_requests].sort());
 if(id.startsWith('R04'))assert.equal(out.proposal_hash,s.plan.proposal.hash);if(id.startsWith('R05'))currentUser(s.users[out.user_event],s,{approval:true,authority:a});if(informed)validateInformedReviewReceipt({state:s,node:n,authority:a,get,events:a.checkpointEvents,teamHistory:a.teamHistory,originState:a.originState});
 if(n.team_requirements?.length&&!informed){const tc=out.teamCollection;assert.equal(tc?.submissionActor,s.plan.agent_team.store_writer);assert.ok(tc.outputRefs?.length);for(const ref of tc.outputRefs){const row=get(ref),reg=get(row.registrationRef);const packetBody=nativeJSONClone(reg.packet);delete packetBody.packetHash;assert.equal(nativeDigest(packetBody),reg.packet.packetHash,'CURRENT_PACKET_HASH');assert.equal(nativeDigest({assignment:reg.assignment,packetHash:reg.packet.packetHash,harness:reg.harness,policyHash:reg.policyHash}),reg.assignmentHash,'CURRENT_ASSIGNMENT_BINDING');assert.equal(row.output.assignmentHash,reg.assignmentHash,'CURRENT_REVIEW_ASSIGNMENT');assert.equal(team.assignments.get(reg.assignment.assignmentId),row.registrationRef,'LATEST_CURRENT_TEAM_ASSIGNMENT');assert.equal(completed.get(row.registrationRef),'COMPLETED','LATEST_CURRENT_TEAM_STATUS');assert.equal(row.output.packetHash,reg.packet.packetHash,'CURRENT_REVIEW_PACKET');
 const target=get(reg.assignment.targetManifestRef);assert.equal(target.schemaVersion,'team-target/1');assert.equal(target.work,CURRENT_WORK);assert.equal(target.node,id);assert.equal(target.inputHash,r.input_hash);assert.equal(target.sourceSHA,reg.assignment.sourceSHA);assert.equal(target.block,n.block);assert.equal(target.facet,reg.assignment.facet);assert.equal(target.policyHash,nativeDigest(s.plan.agent_team));validateSourceFirstReceiptTarget({node:n,target,refs,get,teamCollection:tc,binding:a.sourceFirstVisibleReview,state:s});for(const [key,value]of Object.entries(reg.assignment.artifactHashes))assert.equal(target.artifactHashes[key],value,'CURRENT_TARGET_ARTIFACT_HASH');const contexts=Object.fromEntries(s.plan.blocks.filter(b=>b.id===n.block||n.block===null&&b.release_unit===n.release_unit).map(b=>[b.id,s.block_contexts?.[b.id]??{}]));assert.deepEqual(target.blockContext,contexts,'CURRENT_TARGET_BLOCK_CONTEXT');assert.ok(target.evidenceRefs?.length&&target.evidenceRefs.every(ref=>Object.hasOwn(s.evidence,ref)),'CURRENT_TARGET_NATIVE_EVIDENCE');if(!seedMode)assert.ok(targets.has(reg.assignment.targetManifestRef),'ACTUAL_CURRENT_TARGET_EVENT');if(!seedMode){assert.ok(outputs.has(ref),'ACTUAL_CURRENT_TEAM_OUTPUT_EVENT');const er={...outputs.get(ref)};delete er.outputRef;assert.deepEqual(row,er);assert.ok(registered.has(row.registrationRef),'ACTUAL_CURRENT_TEAM_REGISTRATION');const rr={...registered.get(row.registrationRef)};delete rr.registrationRef;assert.deepEqual(reg,rr);assert.equal(completed.get(row.registrationRef),'COMPLETED');}assert.ok(tc.registrationRefs.includes(row.registrationRef));assert.equal(reg.policyHash,nativeDigest(s.plan.agent_team));assert.notEqual(reg.harness.attestationMethod,'simulation');assert.equal(reg.assignment.node,id);assert.equal(reg.assignment.inputHash,r.input_hash);assert.equal(reg.assignment.sourceSHA,['post-implementation','pre-release'].includes(n.phase)?currentSource:s.plan.source_sha);assert.equal(row.output.verdict,'PASS');const original=get(row.originalOutputRef),transcript=get(original.harnessOutputRef),structured=nativeJSONClone(original);delete structured.harnessOutputRef;assert.equal(transcript.structuredOutputHash,nativeDigest(structured),'ORIGINAL_CURRENT_HARNESS_BINDING');assert.deepEqual(row.output,{...original,findings:original.findings.map(f=>({...f,node:reg.assignment.node,block:reg.assignment.block??null,inputHash:reg.assignment.inputHash}))},'ORIGINAL_CURRENT_REVIEW_BODY');for(const req of n.team_requirements.filter(req=>req.claimRef===row.output.claimRef&&req.facet===row.output.facet&&req.reviewKind===row.output.reviewKind)){assert.equal(row.output.reviewKind,req.reviewKind);if(req.independent){assert.equal(row.output.authorSeparation,true);const inherited=['R07_SEMANTIC','G2_AUDIT'].includes(n.stage_kind),blocks=new Set([reg.assignment.block]);if(inherited&&reg.assignment.block==null)for(const b of s.plan.blocks)if(b.release_unit===n.release_unit)blocks.add(b.id);for(const author of team.authors)if(author.facet===req.facet&&blocks.has(author.block)&&(inherited||author.claimRef===req.claimRef))assert.notEqual(author.performerRef,reg.assignment.performerRef,'CURRENT_PROJECTED_NONAUTHOR');for(const author of reg.packet.authorHistory??[])if(author.facet===req.facet&&blocks.has(author.block??reg.assignment.block)&&(inherited||author.claimRef===req.claimRef))assert.ok(!author.semanticContributorRefs.includes(reg.assignment.performerRef),'CURRENT_NONAUTHOR');}if(req.sourceFirst){assert.equal(row.output.sourceFirst,true);assert.equal(reg.packet.contextExposure.authorRationaleVisibleAtFirstPass,false);}if(req.firstPass){assert.equal(row.output.firstPass,true);const first=get(row.output.firstPassArtifactRef);assert.equal(first.assignmentHash,reg.assignmentHash);assert.equal(first.packetHash,reg.packet.packetHash);}}for(const finding of row.output.findings??[])assert.ok(!['OPEN','UNRESOLVED'].includes(finding.resolution));}for(const req of n.team_requirements)assert.ok(tc.outputRefs.some(ref=>{const x=get(ref).output;return x.claimRef===req.claimRef&&x.facet===req.facet&&x.reviewKind===req.reviewKind;}),'CURRENT_REQUIRED_TEAM_FACET');}
 if(!skipFindingSweep){const informedDispositions=[];if(informed)for(const candidate of INFORMED_REVIEW_NODES){const row=s.results[candidate],node=a.nodes[candidate];if(row?.verdict!=='PASS'||!node||row.input_hash!==nativeInputHash(s,node,a))continue;const artifact=get(row.artifact);if(artifact.teamCollection?.methodAuthorityRef!==s.informed_review_method.authorityRef)continue;const receipt=validateInformedReviewReceipt({state:s,node,authority:a,get,events:a.checkpointEvents,teamHistory:a.teamHistory,originState:a.originState});informedDispositions.push(...receipt.findingDispositions);}sweepCurrentFindings(s,n,a,get,team,{bound,registered,outputs,completed,targets,informedDispositions});}
 if(id.startsWith('G2')){assert.equal(out.release_readiness,'READY');assert.ok(['COMPLETE','QUEUED'].includes(out.impact_sweep_completion));assert.ok(out.audit_rows?.length);assert.ok(out.audit_method?.method&&out.audit_method?.reviewer,'CURRENT_G2_AUDIT_METHOD');for(const required of s.plan.audit_inventory??[])assert.ok(out.audit_rows.some(row=>row.block_id===required.block_id&&row.artifact===required.artifact),'CURRENT_G2_FULL_INVENTORY');for(const row of out.audit_rows){assert.equal(row.version,currentSource);assert.ok(row.surface&&row.evidence_refs?.length,'CURRENT_G2_ROW_EVIDENCE');assert.equal(row.new_regression??false,false);assert.ok(!['UNVERIFIED','FAIL'].includes(row.status));}/* Original Runtime impact.check enforces actual inventory rows; retained object and event are immutable. */}
 return out;
}
// DRAFT fragment inside existing publisher checker; pins MUST come from actual R06 export.
export function assertBuildBeforeCurrentR07({state,authority,inputHash,digest}){
 const id='R07_VERIFY@qf01-full-lesson',result=state.results[id];
 const pin=authority.retainedInvalidatedR07;
 if(!result){assert.equal(pin,null,'NO_INVENTED_STALE_RESULT_PIN');return true;}
 assert.ok(pin&&typeof pin==='object','RETAINED_OLD_RESULT_MUST_BE_EXACTLY_PINNED');
 const current=inputHash(state,authority.nodes[id],authority);
 assert.equal(pin.node,id);assert.equal(pin.disposition,'RETAINED_INVALIDATED_BY_CURRENT_INPUT');
 assert.equal(digest(result),pin.resultSHA256);assert.equal(result.artifact,pin.artifact);assert.equal(result.input_hash,pin.inputHash);
 assert.equal(result.verdict,'PASS','ONLY_EXACT_KNOWN_INVALIDATED_OLD_PASS_SUPPORTED');
 assert.equal(current,pin.currentInputHash);assert.notEqual(result.input_hash,current,'BUILD_SEED_BEFORE_CURRENT_VISIBLE_QA');
 return true;
}

export function validateBuildAuthority(c){c=normalizeRevision3Contract(c);const SOURCE=sourceFor(c);
 if(checkpointRequested(c))return validateCheckpointBuildAuthority(c);
 assertContract(c);const a=currentAuthority(c),env=decodeBuildAuthority(c),s=env.baseState,get=currentObjects(env.objects);assert.equal(nativeDigest(s),a.baseStateSHA256);assert.equal(s.plan.work_id,CURRENT_WORK);assert.equal(s.definition_hash,a.definitionHash);assert.equal(s.candidate_sha,SOURCE);assert.deepEqual(s.candidate_manifest,a.candidateManifest);assert.equal(s.release_versions[CURRENT_UNIT],SOURCE);assert.equal(Object.keys(s.claims).length,0);assert.equal(s.paused,false);currentPlan(s.plan,s,a);assert.equal(s.plan.proposal.hash,a.proposalSHA256);assert.equal(s.plan.proposal.patch_hash,a.patchHash);
 const gates=['R01_CAPTURE','R02_CAUSE','R03_IMPACT','R04_PROPOSAL','R05_APPROVAL','R06_PATCH'].map(n=>n+'@'+CURRENT_BLOCK);for(const id of gates)currentGate(s,id,a,get,{seedMode:true});assertBuildBeforeCurrentR07({state:s,authority:a,inputHash:nativeInputHash,digest:nativeDigest});return {sourceSHA:SOURCE,work:CURRENT_WORK,releaseUnit:CURRENT_UNIT,proposalHash:s.plan.proposal.hash,baseStateSHA256:a.baseStateSHA256,anchor:a.anchor,gatesValidated:gates,finalReleaseAuthorized:false};
}
const TECHNICAL_WORK='W-TECH-QF01-PUBLISHER-P045-20261116';
function checkpointGateProof(replayed,a,id){
 const key=CP_PRIMARY+'|'+id,frame=replayed.resultFrames.get(key),s=replayed.state,n=a.nodes[id];assert.ok(frame&&replayed.fresh.has(key),'CHECKPOINT_NEW_CURRENT_RESULT_REQUIRED '+id);assert.deepEqual(frame.event.payload,s.results[id]);assert.ok(n,'CHECKPOINT_CURRENT_NODE_REQUIRED');
 const actual={...a,feedbackCaptured:frame.feedbackCaptured,teamHistory:frame.teamHistory,checkpointEvents:replayed.events.filter(e=>e.seq<=frame.event.seq),originState:replayed.originSeed.baseState,currentCore:replayed.activeCore};assert.equal(frame.event.payload.input_hash,nativeInputHash(frame.state,n,actual));assert.equal(s.results[id].input_hash,nativeInputHash(s,n,{...a,feedbackCaptured:replayed.feedbackCaptured}),'CHECKPOINT_FINAL_RESULT_NOT_STALE');
 if(['AI','AUDITOR','TOOL'].includes(n.actor)){assert.ok(frame.claim&&frame.claim.expires_at>frame.event.time,'CHECKPOINT_RESULT_ACTUAL_LIVE_CLAIM');assert.equal(frame.claim.input_hash,frame.event.payload.input_hash);}
 const prefix=replayed.events.filter(e=>e.seq<=frame.event.seq),bound=new Set(prefix.filter(e=>e.work===CP_PRIMARY&&e.kind==='capability_bound').map(e=>e.payload.node+'|'+e.payload.receipt+'|'+e.payload.input_hash)),targets=new Set(prefix.filter(e=>e.work===CP_PRIMARY&&e.kind==='team_target_bound').map(e=>e.payload.targetManifestRef));
 for(const dep of n.depends_on){const row=frame.state.results[dep],depEvent=prefix.findLast(e=>e.work===CP_PRIMARY&&e.kind==='result'&&e.payload.node===dep);assert.ok(row?.verdict==='PASS'&&depEvent&&canonical(depEvent.payload)===canonical(row),'CHECKPOINT_NO_TRANSFERRED_OLD_DEPENDENCY '+dep);assert.equal(row.input_hash,nativeInputHash(frame.state,a.nodes[dep],actual));}
 return currentGate(frame.state,id,actual,replayed.get,{bound,targets,teamProjection:newTeamProjection(frame.teamHistory)});
}
export function validateCheckpointMaterialState({input,authority,coreBinding,release=false,pendingG3UserReview=false}){
 const replayed=validateCheckpointInputData(input),s=replayed.state,a={...authority,checkpointVariant:CHECKPOINT_VARIANT,feedbackCaptured:replayed.feedbackCaptured,teamHistory:replayed.teamHistory,fileEvidence:replayed.fileEvidence,currentCore:replayed.activeCore,originState:input.originSeed.baseState,checkpointEvents:replayed.events};assert.equal(a.sourceSHA,coreBinding.sourceSHA);assert.equal(a.definitionHash,coreBinding.definitionHash);assert.equal(a.implementationHash,coreBinding.implementationHash);assert.equal(s.definition_hash,coreBinding.definitionHash);assert.equal(replayed.activeCore.definitionHash,coreBinding.definitionHash);assert.equal(replayed.activeImplementationHash,coreBinding.implementationHash);for(const[name,h]of Object.entries(replayed.activeCore.files))assert.equal(coreBinding.workflowFiles['workflow/'+name],h);assert.equal(s.candidate_sha,coreBinding.sourceSHA);assert.deepEqual(s.candidate_manifest,{...input.originSeed.baseState.candidate_manifest,...currentProductRepairContext(s).effectiveAfter});assert.equal(s.release_versions[CURRENT_UNIT],coreBinding.sourceSHA);assert.equal(s.paused,false);assert.deepEqual(s.claims,{});currentPlan(s.plan,input.originSeed.baseState,a);assertCheckpointR02SubmissionFailureClosure(replayed.events);assertCheckpointR03SubmissionFailureClosure(replayed.events);
 for(const key of ['compiledIRHash','compiledPresentationHash','semanticCanonicalIRHash'])assert.equal(a[key],replayed.originAuthority[key],'CHECKPOINT_ORIGINAL_35_134_CANONICAL_SEMANTICS '+key);if(release&&!pendingG3UserReview)for(const issue of Object.values(s.issues))assert.ok(issue.resolved_by,'CHECKPOINT_UNRESOLVED_CURRENT_ISSUE');for(const patch of Object.values(s.patches))assert.ok(patch.completed,'CHECKPOINT_UNCERTAIN_PATCH');
 const gates=['S00_RECOVER','S01_ROUTE',...['R01_CAPTURE','R02_CAUSE','R03_IMPACT','R04_PROPOSAL','R05_APPROVAL','R06_PATCH'].map(n=>n+'@'+CURRENT_BLOCK)];let previous=CHECKPOINT_ORIGIN_ANCHOR.events;
 for(const id of gates){const seq=replayed.fresh.get(CP_PRIMARY+'|'+id);assert.ok(seq>previous,'CHECKPOINT_FRESH_ORDERED_CURRENT_GATE '+id);checkpointGateProof(replayed,a,id);previous=seq;}
 const r06=replayed.get(s.results['R06_PATCH@'+CURRENT_BLOCK].artifact);assert.ok(r06.checkpoint_candidate_proof_ref,'CHECKPOINT_CURRENT_R06_PROOF_REQUIRED');assert.ok(!Object.hasOwn(r06,'version_transition_proof'),'CHECKPOINT_NO_OLD_VERSION_TRANSITION_SUBSTITUTION');const proof=validateCheckpointReconciliation({replayed,authority:a,coreBinding,proofRef:r06.checkpoint_candidate_proof_ref});assert.ok(r06.capability_receipts.includes(proof.compileReceiptRef));assert.equal(proof.inputHash,s.results[proof.node].input_hash);assert.ok(replayed.reconciliations.get(r06.checkpoint_candidate_proof_ref).seq<replayed.fresh.get(CP_PRIMARY+'|'+proof.node));const r06Frame=replayed.resultFrames.get(CP_PRIMARY+'|'+proof.node);assert.equal(sha(r06Frame.claim.token),proof.claimTokenSHA256);
 if(release)for(const id of CURRENT_GATES.slice(3)){const seq=replayed.fresh.get(CP_PRIMARY+'|'+id);assert.ok(seq>previous,'CHECKPOINT_FRESH_ORDERED_RELEASE_GATE '+id);checkpointGateProof(replayed,a,id);previous=seq;}
 if(release&&pendingG3UserReview)validateG3PendingUserReview({state:s,originState:input.originSeed.baseState,get:replayed.get});
 return{...replayed,authority:a,gatesValidated:gates,semanticValidityVerified:true,lastGateSeq:previous};
}
function validateCheckpointBuildAuthority(c){
 assertCheckpointContract(c);const env=decodeCheckpointBuildAuthority(c),a=currentAuthority(c),r=validateCheckpointMaterialState({input:env.checkpointInput,authority:a,coreBinding:c.checkpointAuthority.core});assert.equal(nativeDigest(r.state),a.baseStateSHA256);assert.deepEqual(r.anchor,a.anchor);assert.deepEqual(a.candidateManifest,r.state.candidate_manifest);assert.deepEqual(a.feedbackCaptured,r.feedbackCaptured);assert.deepEqual(a.teamHistory,r.teamHistory);assertBuildBeforeCurrentR07({state:r.state,authority:a,inputHash:nativeInputHash,digest:nativeDigest});
 return{sourceSHA:a.sourceSHA,work:CP_PRIMARY,releaseUnit:CURRENT_UNIT,proposalHash:r.state.plan.proposal.hash,baseStateSHA256:a.baseStateSHA256,anchor:r.anchor,gatesValidated:r.gatesValidated,authorityVariant:CHECKPOINT_VARIANT,historicalPrefixCoverage:'MISSING',globalQueueCoverage:'UNKNOWN',finalReleaseAuthorized:false};
}
const G3_MAIN = 'b106707dcd07f8fab5916a1edca402cc10688247';
const G3_PREDEPLOY_MAIN = 'e9319c4f29654564446142690c00b9c9e2099aa6';
const G3_PREDEPLOY_TREE = '9f981eebf1feae7faf9355b36b2c0c3a64c52aa5';
const G3_PREDEPLOY_FILES = '6940e6f9abf7451e6d0f702eeac9b2414cac4e09bea3d0080536d8c50bd4c382';
const G3_CHECKER = 'tools/release/qf01-publish-check.mjs';
const G3_PRODUCER = 'ca0657fcdd14378b3018be33215ea5c786ab6ec4';
const G3_PRODUCER_RUN = '46589271025';
const G3_CONSUMER_CHANGES = [
 '.github/workflows/qf01-publisher-g3.yml',
 'tools/release/qf01-publish-check.mjs',
 'tools/release/qf01-retained-adapters.test.mjs',
];
const G3_AUTHORIZATION_QUOTE = '第13工程の本番反映と配信を許可する';
const G3_MATERIAL_SHA = '3b4434ae6c51f0f9da21b8847a255938b764333f';
const G3_PENDING_ISSUE = 'f9f750e5774935037f0d';
const G3_PENDING_ISSUE_HASH = 'a9550ac3255f56d3e072f29f564d3fa71948ac681372c3e33cfddc7a379cb9d8';
const G3_REVIEW_RESULTS = {
 'R07_VERIFY@qf01-full-lesson':'903ef3738b7ce686a349c434ba3864335b18d3aba6e01bf9194cec11510b2316',
 'R07_SEMANTIC@qf01-full-lesson':'6ccd32930a60b169e139361e1b2efa438519e6d3044ce61212b2f0679c0410ac',
 'G2_AUDIT@qf01-p035':'e3f9bc607603eb2d205cfa60c05b68cf4461e23852a96c5c6aa26f879f5039e7',
};

export function validateG3PendingUserReview({state,originState,get}) {
 assert.equal(state.candidate_sha,G3_MATERIAL_SHA,'G3_PENDING_REVIEW_CURRENT_MATERIAL');
 const unresolved=Object.entries(state.issues).filter(([,issue])=>!issue.resolved_by);
 for(const [id,issue] of unresolved) {
  assert.equal(id,G3_PENDING_ISSUE,'G3_OTHER_UNRESOLVED_ISSUE');
  assert.equal(nativeDigest(issue),G3_PENDING_ISSUE_HASH,'G3_EXACT_ORIGINAL_REQUEST');
  assert.deepEqual(issue,originState.issues[id],'G3_ORIGINAL_REQUEST_PRESERVED');
 }
 for(const [node,ref] of Object.entries(G3_REVIEW_RESULTS)) {
  const record=state.results[node];
  assert.equal(record?.artifact,ref,'G3_EXACT_ACCEPTED_REVIEW '+node);
  assert.equal(record.verdict,'PASS','G3_REVIEW_PASSED '+node);
  assert.equal(get(ref).verdict,'PASS','G3_ACTUAL_RESULT_PASSED '+node);
 }
 const g2=get(G3_REVIEW_RESULTS['G2_AUDIT@qf01-p035']);
 assert.equal(g2.currentSourceSHA,G3_MATERIAL_SHA,'G3_REVIEW_CURRENT_SOURCE');
 assert.equal(g2.release_readiness,'READY','G3_REVIEW_RELEASE_READY');
}

export function validateG3TechnicalOrder({t04Seq,learningSeq,closeSeq,r07Seq,g2Seq,mergeSeq}) {
 const seqs=[t04Seq,learningSeq,closeSeq,r07Seq,g2Seq,mergeSeq];
 assert.ok(seqs.every(seq=>Number.isSafeInteger(seq)&&seq>0),'G3_ACTUAL_TECHNICAL_EVENT_SEQUENCES');
 assert.ok(t04Seq<r07Seq&&r07Seq<g2Seq,'G3_T04_PRECEDES_MATERIAL_REVIEW');
 assert.ok(t04Seq<learningSeq&&learningSeq<closeSeq&&g2Seq<mergeSeq&&closeSeq<mergeSeq,
  'G3_TECHNICAL_CLOSURE_PRECEDES_MAIN_UPDATE');
}

export function validateCheckpointReleaseRecords(input, contract, {deployment}={}) {
 if(deployment){
  assert.ok([G3_MAIN,G3_PREDEPLOY_MAIN].includes(deployment.baseSHA),'G3_RELEASE_EXPECTED_MAIN');
  assert.equal(deployment.publisherSHA,G3_PRODUCER,'G3_RELEASE_EXPECTED_PRODUCER');
 }
 return validateCheckpointMaterialState({input,authority:currentAuthority(contract),
  coreBinding:contract.checkpointAuthority.core,release:true,pendingG3UserReview:Boolean(deployment)});
}

export function validateG3DeploymentFacts(facts) {
 assert.ok([G3_MAIN,G3_PREDEPLOY_MAIN].includes(facts.baseSHA),'G3_PINNED_MAIN_BASE');
 assert.equal(facts.producerSHA, G3_PRODUCER, 'G3_PINNED_PRODUCER');
 assert.match(facts.deploymentSHA, /^[0-9a-f]{40}$/);
 assert.notEqual(facts.deploymentSHA, facts.producerSHA, 'G3_SEPARATE_DEPLOYMENT_COMMIT');
 assert.deepEqual(facts.parents, [facts.baseSHA], 'G3_RETAIN_MAIN_HISTORY');
 if(facts.baseSHA===G3_PREDEPLOY_MAIN) {
  assert.deepEqual(facts.predeployParents,[G3_MAIN],'G3_RETAIN_PREDEPLOY_HISTORY');
  assert.equal(facts.predeployTree,G3_PREDEPLOY_TREE,'G3_RETAIN_PREDEPLOY_TREE');
  assert.deepEqual(facts.correctionPaths,[G3_CHECKER],'G3_ONE_CHECKER_CORRECTION');
 }
 assert.deepEqual([...facts.changed].sort(), CP_TECHNICAL_PATHS, 'G3_EXACT_SEVEN_MAIN_PATHS');
 assert.deepEqual(Object.keys(facts.publisherFiles).sort(), CP_TECHNICAL_PATHS, 'G3_EXACT_PRODUCER_FILES');
 assert.deepEqual(Object.keys(facts.deploymentFiles).sort(), CP_TECHNICAL_PATHS, 'G3_EXACT_DEPLOYMENT_FILES');
 const altered = CP_TECHNICAL_PATHS.filter(p => facts.publisherFiles[p] !== facts.deploymentFiles[p]);
 assert.deepEqual(altered, G3_CONSUMER_CHANGES, 'G3_EXACT_CONSUMER_CHANGES');
 assert.deepEqual(facts.workingFiles, facts.deploymentFiles, 'G3_CHECKED_OUT_DEPLOYMENT_BYTES');
 return {baseSHA:facts.baseSHA, publisherSHA:facts.producerSHA, deploymentSHA:facts.deploymentSHA,
  deploymentFilesSHA256:nativeDigest(facts.deploymentFiles)};
}

export function verifyG3SourceInventories({app, core, material, policy}) {
 assert.equal(Object.keys(app).length,401,'G3_EXACT_APP_COUNT');
 assert.deepEqual(core.appFiles,app,'G3_EXACT_APP_MANIFEST');
 assert.equal(Object.keys(material).length,34,'G3_EXACT_MATERIAL_COUNT');
 for(const [file,hash] of Object.entries(material)) assert.equal(app[file],hash,'G3_MATERIAL_WITHIN_APP');
 const full={};
 for(const mapping of [core.workflowFiles,core.serviceFiles,core.appFiles]) {
  for(const [file,hash] of Object.entries(mapping)) {
   assert.ok(!Object.hasOwn(full,file)||full[file]===hash,'G3_SOURCE_INVENTORY_CONFLICT');
   full[file]=hash;
  }
 }
 assert.equal(Object.keys(full).length,610,'G3_EXACT_VERIFICATION_COUNT');
 assert.deepEqual(policy,full,'G3_EXACT_VERIFICATION_MANIFEST');
}

const g3DeploymentCheckouts = new WeakMap();

export function verifyG3DeploymentCheckout({deploymentRoot, deploymentSHA, publisherRoot, contract}) {
 const git = (...args) => execFileSync('git', args, {cwd:deploymentRoot, encoding:'utf8'}).trim();
 const head = git('rev-parse', 'HEAD');
 assert.equal(head, deploymentSHA, 'G3_DEPLOYMENT_CHECKOUT');
 const producer = verifyPublisherTree(publisherRoot, contract);
 git('merge-base', '--is-ancestor', contract.mainExpectedSHA, G3_MAIN);
 const list = value => value ? value.split('\n').filter(Boolean) : [];
 const deploymentFiles=Object.fromEntries(CP_TECHNICAL_PATHS.map(p => [p,sha(coreGitBytes(deploymentRoot,head,p))]));
 const parents=git('rev-list', '--parents', '-n', '1', head).split(' ').slice(1);
 const baseSHA=parents[0];
 const correction=baseSHA===G3_PREDEPLOY_MAIN?{
  predeployParents:git('rev-list','--parents','-n','1',baseSHA).split(' ').slice(1),
  predeployTree:git('rev-parse',baseSHA+'^{tree}'),
  correctionPaths:list(git('diff','--name-only','--no-renames',baseSHA,head)),
 }:{};
 const binding=validateG3DeploymentFacts({baseSHA, producerSHA:producer, deploymentSHA:head,
  parents,...correction,
  changed:list(git('diff', '--name-only', '--no-renames', G3_MAIN, head)),
  publisherFiles:publisherFiles(publisherRoot, contract),
  deploymentFiles,
  workingFiles:Object.fromEntries(CP_TECHNICAL_PATHS.map(p => [p,sha(fs.readFileSync(path.join(deploymentRoot,p)))])),
 });
 g3DeploymentCheckouts.set(binding, {root:fs.realpathSync(deploymentRoot), files:deploymentFiles});
 return binding;
}

export function validateG3PublicationActions({events, gateSeq, mergeIntentSeq, deployIntentSeq, binding, validateUser}) {
 const suffix = '#qf01-g3/' + nativeDigest(binding);
 const before = {authorize_merge:mergeIntentSeq, authorize_deploy:deployIntentSeq};
 for (const [intent, operationSeq] of Object.entries(before)) {
  const matching = events.filter(e => e.kind === 'user' && e.payload.intent === intent
   && e.payload.quote === G3_AUTHORIZATION_QUOTE && e.payload.source_ref?.startsWith('conversation:')
   && e.payload.source_ref.endsWith(suffix));
  assert.equal(matching.length, 1, 'G3_EXACT_AUTHORIZATION_' + intent);
  const [event] = matching;
  assert.ok(gateSeq < event.seq && event.seq < operationSeq, 'G3_AUTHORIZATION_PRECEDES_OPERATION_' + intent);
  validateUser(event.payload);
 }
}

export function validateG3MergeBinding({deployment, producer, runID, attempt, manifestSHA256, evidence,
 operation, contract, publisherFiles, technicalProposalHash}) {
 assert.equal(deployment.publisherSHA, producer, 'G3_PRODUCER_DEPLOYMENT_BINDING');
 assert.equal(producer, G3_PRODUCER, 'G3_PINNED_PRODUCER');
 assert.equal(String(runID), G3_PRODUCER_RUN, 'G3_PINNED_PRODUCER_RUN');
 assert.equal(Number(attempt), 1, 'G3_PINNED_PRODUCER_ATTEMPT');
 assert.ok([G3_MAIN,G3_PREDEPLOY_MAIN].includes(deployment.baseSHA),'G3_PINNED_MAIN_BASE');
 const proof = validateMergeCAS({evidence,operation,contract,expectedOldSHA:deployment.baseSHA,
  publisherSHA:deployment.deploymentSHA,technicalProposalHash,producerRunID:runID,producerAttempt:attempt,
  distManifestSHA256:manifestSHA256,publisherFiles});
 assert.equal(proof.producerSHA, producer, 'G3_MERGE_PRODUCER_SHA');
 assert.equal(proof.deploymentFilesSHA256, deployment.deploymentFilesSHA256, 'G3_MERGE_DEPLOYMENT_FILES');
 return {...deployment, runID:String(runID), attempt:Number(attempt), distManifestSHA256:manifestSHA256};
}

export function selectG3DeploymentMerge({deployment,merges,external,evidence,validatePrevious}) {
 if(deployment?.baseSHA!==G3_PREDEPLOY_MAIN) {
  assert.equal(merges.length,1,'ONE_ACTUAL_CURRENT_MERGE');
  return merges[0];
 }
 assert.equal(merges.length,2,'G3_EXACT_PREDEPLOY_AND_CORRECTED_MERGES');
 const previous=merges.find(operation=>evidence[operation.outcomeEvidence]?.data.mergeCAS?.requestedSHA===G3_PREDEPLOY_MAIN);
 const current=merges.find(operation=>evidence[operation.outcomeEvidence]?.data.mergeCAS?.requestedSHA===deployment.deploymentSHA);
 assert.ok(previous&&current&&previous!==current,'G3_EXACT_SUCCESSOR_MERGE_CUSTODY');
 const priorDeploy=external['qf01-g3-deploy-'+G3_PREDEPLOY_MAIN];
 assert.equal(priorDeploy?.operation,'DEPLOY','G3_PRIOR_PENDING_DEPLOY_INTENT');
 assert.equal(priorDeploy.outcome,'NOT_EXECUTED','G3_PRIOR_DEPLOY_WAS_NOT_EXECUTED');
 assert.ok(previous.outcomeSeq<priorDeploy.intentSeq&&priorDeploy.intentSeq<priorDeploy.outcomeSeq&&priorDeploy.outcomeSeq<current.intentSeq,'G3_RECONCILE_PRIOR_DEPLOY_BEFORE_CORRECTION');
 validatePrevious({operation:previous,priorDeploy,deployment:{baseSHA:G3_MAIN,
  publisherSHA:deployment.publisherSHA,deploymentSHA:G3_PREDEPLOY_MAIN,deploymentFilesSHA256:G3_PREDEPLOY_FILES}});
 return current;
}

export function validateCheckpointReleaseProducer(r,c,{publisherSHA,publisherFiles,producerRunID,producerAttempt,distManifestSHA256,sourceCIProducer}){
 let technical;
 if(r.publisherFrames?.current?.ordinal>0){
  technical=publisherCurrentTechnical(r,c,publisherFiles,{publisherSHA,producerRunID,producerAttempt});
 }else{
  technical={state:null,publisherSHA,producerRunID,producerAttempt,patchIntentCount:0,patchAppliedCount:0};
  for(const event of r.events)if(event.work===CHECKPOINT_PUBLISHER_WORK)replayTechnical(event,technical,r.get,c,publisherFiles,r);
 }
 const tech=validateTechnical(technical,r.get,c,publisherFiles);
 validateCheckpointSourceCITransport({replayed:r,contract:c,producer:sourceCIProducer});
 assert.equal(sourceCIProducer.publisherSHA,publisherSHA);
 assert.equal(sourceCIProducer.runID,Number(producerRunID));
 assert.equal(sourceCIProducer.attempt,Number(producerAttempt));
 assert.equal(sourceCIProducer.rawHashes.manifest,distManifestSHA256);
 return {technical,tech};
}

function validateCheckpointNativeIntent(envelope,c,{publisherSHA,publisherFiles,producerRunID,producerAttempt,distManifestSHA256,sourceCIProducer,deployment}){
 assertCheckpointContract(c);validateCheckpointBuildAuthority(c);assert.match(publisherSHA??'',/^[a-f0-9]{40}$/);assert.deepEqual(Object.keys(publisherFiles??{}).sort(),CP_TECHNICAL_PATHS);assert.ok(Number(producerRunID)>0&&Number(producerAttempt)>0);cpHash(distManifestSHA256);
 assert.equal(envelope.schemaVersion,'qf01-checkpoint-native-authority/1');assert.deepEqual(Object.keys(envelope).sort(),['input','schemaVersion']);const build=decodeCheckpointBuildAuthority(c).checkpointInput,input=envelope.input;assert.deepEqual(input.originSeed,build.originSeed);assert.equal(input.originContractRaw,build.originContractRaw);const base=build.exportEnvelope,tail=input.exportEnvelope;assert.deepEqual(tail.events.slice(0,base.events.length),base.events,'CHECKPOINT_PRESERVE_ACTUAL_POST_R06_EVENTS');for(const[ref,value]of Object.entries(base.objects))assert.deepEqual(tail.objects[ref],value,'CHECKPOINT_PRESERVE_ACTUAL_POST_R06_OBJECTS');assert.ok(tail.events.length>base.events.length);
 const r=validateCheckpointReleaseRecords(input,c,{deployment}),a=r.authority,s=r.state;
 const {technical,tech}=validateCheckpointReleaseProducer(r,c,{publisherSHA,publisherFiles,producerRunID,producerAttempt,distManifestSHA256,sourceCIProducer});
 const external={...s.external};for(const[id,operation]of r.operations)external[id]=operation;
 const merges=currentMergeOperations(external,a.anchor);
 const validateActions=(binding,mergeIntentSeq,deployIntentSeq)=>validateG3PublicationActions({
  events:r.events.filter(event=>event.work===CP_PRIMARY),gateSeq:r.fresh.get(CP_PRIMARY+'|G2_AUDIT@'+CURRENT_UNIT),
  mergeIntentSeq,deployIntentSeq,binding,validateUser:user=>currentUser(user,s,{authority:r.authority})});
 const validateMerge=(actualDeployment,operation)=>validateG3MergeBinding({deployment:actualDeployment,
  producer:publisherSHA,runID:producerRunID,attempt:producerAttempt,manifestSHA256:distManifestSHA256,
  evidence:s.evidence[operation.outcomeEvidence],operation,contract:c,publisherFiles,technicalProposalHash:tech.proposalHash});
 const merge=selectG3DeploymentMerge({deployment,merges,external,evidence:s.evidence,validatePrevious:({operation,priorDeploy,deployment:actualDeployment})=>{
  assert.ok(operation.intentSeq>r.lastGateSeq&&operation.outcomeSeq>operation.intentSeq);
  validateActions(validateMerge(actualDeployment,operation),operation.intentSeq,priorDeploy.intentSeq);
 }});
 assert.ok(merge.intentSeq>r.lastGateSeq&&merge.outcomeSeq>merge.intentSeq);
 const e=r.events.at(-1);assert.equal(e.work,CP_PRIMARY);assert.equal(e.kind,'external_intent');assert.equal(e.payload.operation,'DEPLOY');assert.equal(e.payload.release_unit,CURRENT_UNIT);assert.equal(e.payload.request_hash,s.plan.proposal.hash);assert.ok(e.seq>merge.outcomeSeq&&e.payload.id&&!s.external[e.payload.id].outcome);for(const[id,op]of Object.entries(s.external))assert.ok(id===e.payload.id||op.outcome,'CHECKPOINT_UNRESOLVED_EXTERNAL_OPERATION');
 if(deployment){
  validateG3TechnicalOrder({t04Seq:technical.t04Seq,learningSeq:technical.learningSeq,closeSeq:technical.closeSeq,
   r07Seq:r.fresh.get(CP_PRIMARY+'|R07_VERIFY@'+CURRENT_BLOCK),
   g2Seq:r.fresh.get(CP_PRIMARY+'|G2_AUDIT@'+CURRENT_UNIT),mergeSeq:merge.intentSeq});
  validateActions(validateMerge(deployment,merge),merge.intentSeq,e.seq);
 }else{
  assert.ok(technical.closeSeq<r.fresh.get(CP_PRIMARY+'|R07_VERIFY@'+CURRENT_BLOCK),'CHECKPOINT_PUBLISHER_CLOSED_BEFORE_CURRENT_QA');
  const actions={};for(const event of r.events){if(event.work!==CP_PRIMARY||event.kind!=='user'||!['authorize_merge','authorize_deploy'].includes(event.payload.intent))continue;assert.ok(event.seq>a.anchor.events);currentUser(event.payload,s,{authority:r.authority});publicationUser(event.payload,c);actions[event.payload.intent]=event.seq;assert.ok(event.seq>technical.approvalSeq&&event.seq<r.fresh.get(CP_PRIMARY+'|G2_AUDIT@'+CURRENT_UNIT));}for(const kind of ['authorize_merge','authorize_deploy'])assert.ok(actions[kind],'CHECKPOINT_ACTUAL_CURRENT_ACTION_REQUIRED');
  validateMergeCAS({evidence:s.evidence[merge.outcomeEvidence],operation:merge,contract:c,publisherSHA,technicalProposalHash:tech.proposalHash,producerRunID,producerAttempt,distManifestSHA256,publisherFiles});
 }
 return{operationID:e.payload.id,eventHash:e.hash,sourceSHA:a.sourceSHA,work:CP_PRIMARY,releaseUnit:CURRENT_UNIT,proposalHash:s.plan.proposal.hash,materialProposalHash:s.plan.proposal.hash,technicalProposalHash:tech.proposalHash,technicalWork:CHECKPOINT_PUBLISHER_WORK,publisherSHA,...(deployment??{}),g2Artifact:s.results['G2_AUDIT@'+CURRENT_UNIT].artifact,mergeOperationID:merge.id,distManifestSHA256,authorityVariant:CHECKPOINT_VARIANT};
}
export function technicalNodes(){const nodes={},add=(id,actor,deps=[],required=[],watch='source')=>nodes[id]={id,actor,depends_on:deps,required,block:null,watch};add('S00_RECOVER','CODE');add('S01_ROUTE','CODE',['S00_RECOVER']);add('T01_ANALYSIS','AI',['S01_ROUTE'],['rule_mapping','design','protected_scope','unknowns']);add('T02_APPROVAL','USER',['T01_ANALYSIS']);add('T03_BUILD','TOOL',['T02_APPROVAL']);add('T04_VERIFY','TOOL',['T03_BUILD'],[],'candidate');add('L01_LEARNING','AI',['T04_VERIFY'],['case_updates','rule_links','regression_links','unresolved','deduplication'],'learning');add('Z01_CLOSE','CODE',['L01_LEARNING'],[],'all');return nodes;}
export function technicalInput(s,n,{checkpoint=false}={}){const p=s.plan,b={definition:s.definition_hash,rules:p.rules,node:n.id,subject:p.subject,mode:p.mode,source:p.source_manifest};if(n.watch==='candidate')b.candidate_sha=s.candidate_sha;if(['candidate','all'].includes(n.watch))b.candidate_manifest=s.candidate_manifest;b.dependencies=Object.fromEntries(n.depends_on.map(d=>[d,s.results[d]?.artifact??null]));if(['learning','all'].includes(n.watch)){b.quality_events=Object.fromEntries(Object.entries(s.users).filter(([,u])=>['quality_positive','quality_negative','reject_block','reject_app'].includes(u.intent)));b.issues=s.issues;b.result_refs=Object.fromEntries(Object.entries(s.results).filter(([id])=>id!==n.id&&!id.startsWith('Z01')).map(([id,r])=>[id,r.artifact]));}if(n.id.startsWith('T02')||n.id.startsWith('T03')){b.proposal=p.proposal;b.scope=p.scope;}const recovery=s.informed_technical_candidate_reconciliation;if(checkpoint&&p.work_id===CHECKPOINT_RECOVERY_WORK&&recovery&&['T01_ANALYSIS','T02_APPROVAL','T03_BUILD','T04_VERIFY'].includes(n.id))b.informed_technical_candidate={proofRef:recovery.proofRef,methodAuthorityRef:recovery.proof.methodAuthorityRef,candidateSHA:s.candidate_sha,candidateManifestSHA256:nativeDigest(s.candidate_manifest)};if(checkpoint&&p.work_id==='W-TECH-QF01-CHECKPOINT-PUBLISHER-20261122'&&p.proposal.publisherRevision!=null)b.publisher_revision=nativeDigest(p.proposal.publisherRevision);return nativeDigest(b);}
function replayTechnical(event,t,get,c,publisherFiles,checkpointReplay=null){const SOURCE=sourceFor(c),TECHNICAL_WORK=technicalWorkFor(c);const p=nativeJSONClone(event.payload),technicalFiles=Object.fromEntries(c.technicalPaths.map(path=>[path,publisherFiles[path]]));if(event.kind==='opened'){assert.equal(t.state,null,'TECHNICAL_WORK_OPENED_ONCE');assert.equal(p.definition_hash,c.currentNativeAuthority.definitionHash);assert.equal(p.plan.profile,'technical');assert.ok(!p.plan.workflow_version&&!p.plan.simulation);assert.equal(p.plan.work_id,TECHNICAL_WORK);assert.equal(p.plan.parent_work,CURRENT_WORK);if(r3(c)){assert.deepEqual(p.plan.proposal.materialBinding,{work:CURRENT_WORK,sourceSHA:SOURCE,releaseUnit:CURRENT_UNIT});assert.deepEqual(p.plan.proposal.materialAuthorityBinding,{work:CURRENT_WORK,proposalSHA256:c.currentNativeAuthority.proposalSHA256,planSHA256:c.currentNativeAuthority.unchangedMaterialPlan.planSHA256,sourceSHA:SOURCE,implementationHash:c.currentNativeAuthority.implementationHash,baseStateSHA256:c.currentNativeAuthority.baseStateSHA256});}else assert.deepEqual(p.plan.proposal.materialBinding,{work:CURRENT_WORK,proposalSHA256:c.currentNativeAuthority.proposalSHA256,planSHA256:c.currentNativeAuthority.unchangedMaterialPlan.planSHA256,sourceSHA:SOURCE,implementationHash:c.currentNativeAuthority.implementationHash,baseStateSHA256:c.currentNativeAuthority.baseStateSHA256});assert.equal(p.plan.source_sha,c.publisherBaseSHA);assert.deepEqual([...p.plan.scope.paths].sort(),[...c.technicalPaths].sort());assert.deepEqual(p.plan.source_manifest,c.technicalBeforeFiles);assert.equal(Object.keys(p.plan.source_manifest).length,7);t.state={plan:p.plan,definition_hash:p.definition_hash,candidate_sha:p.plan.source_sha,candidate_manifest:nativeJSONClone(p.plan.source_manifest),results:{},users:{},claims:{},evidence:{},issues:{},external:{},patches:{},paused:false};return;}assert.ok(t.state,'OPENED_CURRENT_TECHNICAL_WORK_REQUIRED');const s=t.state;
 switch(event.kind){
 case 'user':s.users[p.id]=p;break;
 case 'claimed':s.claims[p.node]=p;break;
 case 'claim_reconciled':delete s.claims[p.node];break;
 case 'evidence':s.evidence[p.id]=p;break;
 case 'issue':s.issues[p.id]=p;break;
 case 'issue_resolved':assert.ok(s.issues[p.id]);s.issues[p.id].resolved_by=p.child;break;
 case 'paused':s.paused=p.value;break;
 case 'result_reopened':delete s.results[p.node];break;
 case 'candidate':assert.equal(p.sha,t.publisherSHA);assert.deepEqual(p.manifest,technicalFiles);s.candidate_sha=p.sha;s.candidate_manifest=p.manifest;break;
 case 'patch_intent':{assert.equal(p.node,'T03_BUILD');assert.equal(p.patch_hash,s.plan.proposal.patch_hash);if(checkpointRequested(c)){assert.deepEqual(s.candidate_manifest,c.technicalBeforeFiles,'CHECKPOINT_FULL_SEVEN_BEFORE_PATCH');const changed=validateCheckpointPublisherPatch(get(p.patch_hash),c.technicalBeforeFiles,publisherFiles);assert.deepEqual(p.before,Object.fromEntries(changed.map(path=>[path,c.technicalBeforeFiles[path]])));s.patches[event.id]=p;t.patchChangedPaths=changed;t.patchIntentCount++;break;}assert.deepEqual(p.before,c.technicalBeforeFiles,'EXACT_TECHNICAL_PATCH_BEFORE');const patch=get(p.patch_hash);assert.equal(nativeDigest(patch),s.plan.proposal.patch_hash);assert.equal(patch.files.length,7);assert.equal(new Set(patch.files.map(f=>f.path)).size,7);assert.deepEqual(patch.files.map(f=>f.path).sort(),[...c.technicalPaths].sort());for(const file of patch.files){assert.equal(file.before_sha256,c.technicalBeforeFiles[file.path]);assert.equal(file.after_sha256,publisherFiles[file.path]);assert.notEqual(file.after_sha256,file.before_sha256,'ACTUAL_CHANGED_TECHNICAL_FILE');assert.equal(sha(Buffer.from(file.after_text,'utf8')),file.after_sha256);}s.patches[event.id]=p;t.patchIntentCount++;break;}
 case 'patch_applied':assert.equal(p.node,'T03_BUILD');assert.ok(s.patches[p.operation]);if(checkpointRequested(c)){assert.equal(t.patchIntentCount,1);assert.ok(t.patchChangedPaths?.length);assert.deepEqual(s.candidate_manifest,c.technicalBeforeFiles);assert.deepEqual(p.after_manifest,Object.fromEntries(t.patchChangedPaths.map(path=>[path,publisherFiles[path]])));Object.assign(s.candidate_manifest,p.after_manifest);assert.deepEqual(s.candidate_manifest,technicalFiles,'CHECKPOINT_FULL_SEVEN_AFTER_PATCH');s.candidate_sha=null;s.patches[p.operation].completed=true;t.patchAppliedCount++;break;}assert.deepEqual(p.after_manifest,technicalFiles);assert.deepEqual(s.candidate_manifest,c.technicalBeforeFiles);s.candidate_manifest=p.after_manifest;s.candidate_sha=null;s.patches[p.operation].completed=true;t.patchAppliedCount++;break;
 case 'result':{const node=technicalNodes()[p.node];assert.ok(node,'ONLY_ORIGINAL_TECHNICAL_NODES');s.results[p.node]=p;delete s.claims[p.node];const out=get(p.artifact);assert.equal(out.verdict,p.verdict);if(p.verdict==='PASS'){assert.equal(p.input_hash,technicalInput(s,node,{checkpoint:checkpointRequested(c)}),'ORIGINAL_TECHNICAL_INPUT '+p.node);for(const dep of node.depends_on)assert.equal(s.results[dep]?.verdict,'PASS');if(p.node==='T02_APPROVAL'){const u=s.users[out.user_event];assert.ok(u);assert.equal(u.intent,'approve_proposal');assert.equal(u.proposal_hash,s.plan.proposal.hash);assert.equal(u.reply_to,s.plan.proposal.hash);assert.equal(u.candidate_sha,c.producerBaseSHA,'EXACT_TECHNICAL_APPROVAL_BASE');assert.deepEqual(u.scope,s.plan.scope);assert.ok(['conversation_transcribed','authenticated_connector'].includes(u.verification_level));assert.ok(u.quote?.trim()&&u.source_ref?.trim());if(checkpointRequested(c))validateCheckpointTechnicalApproval({user:u,technicalState:s,contract:c,replayed:checkpointReplay,beforeSeq:event.seq});else publicationUser(u,c);t.approval=u;t.approvalSeq=event.seq;}if(p.node==='T04_VERIFY'){const ci=(out.evidence_refs??[]).map(ref=>s.evidence[ref]).find(e=>e?.kind==='ci'&&e.data.id===Number(t.producerRunID));assert.ok(ci,'EXACT_CURRENT_TECHNICAL_PRODUCER_CI');assert.notEqual(ci.verification_level,'simulation');assert.equal(ci.data.head_sha,t.publisherSHA);assert.equal(ci.data.status,'completed');assert.equal(ci.data.conclusion,'success');assert.equal(ci.data.run_attempt,Number(t.producerAttempt));assert.equal(ci.data.event,'push');assert.equal(ci.data.path,'.github/workflows/qf01-publisher-g3.yml');assert.equal(ci.data.head_branch,c.producerBranch);}if(p.node==='L01_LEARNING')assert.deepEqual(out.unresolved,[]);if(p.node==='Z01_CLOSE')t.closeSeq=event.seq;}break;}
 case 'external_intent':case 'external_outcome':throw Error('NO_TECHNICAL_RELEASE_OPERATION');
 case 'revised':case 'definition_migrated':case 'materialization_bound':case 'team_policy_adopted':throw Error('TECHNICAL_SCOPE_OR_CORE_DRIFT');
 default:break;
 }}
function validateTechnical(t,get,c,publisherFiles){const s=t.state,technicalFiles=Object.fromEntries(c.technicalPaths.map(path=>[path,publisherFiles[path]]));assert.ok(s&&t.approval&&t.patchIntentCount===1&&t.patchAppliedCount===1,'ACTUAL_APPROVED_APPLIED_TECHNICAL_SEVEN');assert.match(s.plan.proposal.hash,/^[0-9a-f]{64}$/);assert.equal(s.candidate_sha,t.publisherSHA);assert.deepEqual(s.candidate_manifest,technicalFiles);assert.equal(Object.keys(s.claims).length,0);assert.equal(s.paused,false);for(const issue of Object.values(s.issues))assert.ok(issue.resolved_by);for(const x of Object.values(s.external))assert.ok(x.outcome);for(const node of Object.values(technicalNodes())){const r=s.results[node.id];assert.equal(r?.verdict,'PASS');assert.equal(r.input_hash,technicalInput(s,node,{checkpoint:checkpointRequested(c)}),'CURRENT_CLOSED_TECHNICAL_INPUT '+node.id);assert.equal(get(r.artifact).verdict,'PASS');}return{proposalHash:s.plan.proposal.hash,approval:t.approval};}

export function validateNativeIntent(envelope,c,{publisherSHA,publisherFiles,producerRunID,producerAttempt,distManifestSHA256,sourceCIProducer,deployment}={}){c=normalizeRevision3Contract(c);const SOURCE=sourceFor(c),TECHNICAL_WORK=technicalWorkFor(c);
 if(checkpointRequested(c))return validateCheckpointNativeIntent(envelope,c,{publisherSHA,publisherFiles,producerRunID,producerAttempt,distManifestSHA256,sourceCIProducer,deployment});
 assert.match(publisherSHA??'',/^[0-9a-f]{40}$/);assert.deepEqual(Object.keys(publisherFiles??{}).sort(),[...c.newPublisherPaths].sort());assert.ok(Number(producerRunID)>0&&Number(producerAttempt)>0);
 validateBuildAuthority(c);const a=currentAuthority(c),build=decodeBuildAuthority(c),seed=build.baseState;assert.equal(envelope.schemaVersion,'qf01-native-authority/2');assert.equal(nativeDigest(envelope.baseState),a.baseStateSHA256);const get=currentObjects(envelope.objects);for(const [ref,value]of Object.entries(build.objects))assert.deepEqual(get(ref),value,'PRESERVE_APPROVED_BUILD_OBJECT');const s=nativeJSONClone(seed),fresh={},bound=new Set(),teamProjection=newTeamProjection(a.teamHistory),registered=teamProjection.registered,outputs=teamProjection.outputs,completed=teamProjection.completed,targets=new Set(),actions={};let seq=a.anchor.events,previous=a.anchor.head,revision=a.anchor.events,approvalSeq=0,requiresAllSix=false,revisionCount=0,materialApproval=null;const technical={state:null,publisherSHA,producerRunID,producerAttempt,patchIntentCount:0,patchAppliedCount:0};const actionUsers={};
 const seedApproval=get(seed.results['R05_APPROVAL@'+CURRENT_BLOCK].artifact);materialApproval=s.users[seedApproval.user_event];currentUser(materialApproval,s,{approval:true,authority:a});publicationUser(materialApproval,c);approvalSeq=revision;
 const valid=(id,seen=new Set())=>{assert.ok(!seen.has(id),'NATIVE_DEPENDENCY_CYCLE');seen.add(id);if(!CURRENT_GATES.includes(id)){assert.deepEqual(s.results[id],seed.results[id],'UNCHANGED_EARLIER_NATIVE_DEPENDENCY '+id);assert.equal(s.results[id]?.input_hash,nativeInputHash(s,a.nodes[id],a),'CURRENT_EARLIER_NATIVE_INPUT '+id);if(id.startsWith('R0'))currentGate(s,id,a,get,{seedMode:true});for(const dep of a.nodes[id].depends_on)valid(dep,new Set(seen));return;}currentGate(s,id,a,get,{bound,registered,outputs,completed,targets,teamProjection,seedMode:!fresh[id]&&!requiresAllSix&&CURRENT_GATES.indexOf(id)<3});for(const dep of a.nodes[id].depends_on)valid(dep,new Set(seen));};
 assert.ok(Array.isArray(envelope.events)&&envelope.events.length);for(const event of envelope.events){assert.equal(event.seq,++seq);assert.equal(event.previous,previous);const body=nativeJSONClone(event);delete body.hash;assert.equal(nativeDigest(body),event.hash,'NATIVE_EVENT_CHAIN');previous=event.hash;if(event.work===TECHNICAL_WORK){replayTechnical(event,technical,get,c,publisherFiles);continue;}if(event.work!==CURRENT_WORK)continue;const p=nativeJSONClone(event.payload);
 switch(event.kind){
 case 'feedback_captured':throw Error('POST_SEED_FEEDBACK_REQUIRES_NEW_CURRENT_GATE_BINDING');
 case 'revised':throw Error('EXACT_UNCHANGED_MATERIAL_PLAN_NO_REVISION');
 case 'user':s.users[p.id]=p;if(p.intent==='approve_proposal')throw Error('SEED_APPROVAL_ALREADY_CURRENT_NO_REAPPROVAL_EVENT');if(['authorize_merge','authorize_deploy'].includes(p.intent)){currentUser(p,s,{authority:a});publicationUser(p,c);assert.equal(p.reply_to,s.plan.proposal.hash);actions[p.intent]=seq;actionUsers[p.intent]=p;}break;
 case 'candidate':assert.equal(p.sha,SOURCE);assert.deepEqual(p.manifest,a.candidateManifest);s.candidate_sha=p.sha;s.candidate_manifest=p.manifest;break;
 case 'release_bound':assert.equal(p.sha,SOURCE);assert.deepEqual(p.units,[CURRENT_UNIT]);s.release_versions[CURRENT_UNIT]=p.sha;break;
 case 'production_context':assert.deepEqual(p.context,seed.production_context);s.production_context=p.context;break;
 case 'block_context':assert.deepEqual({...s.block_contexts[p.block],...p.facets},seed.block_contexts[p.block]??{});break;
 case 'claimed':s.claims[p.node]=p;break;
 case 'claim_reconciled':delete s.claims[p.node];break;
 case 'result_reopened':delete s.results[p.node];delete fresh[p.node];break;
 case 'evidence':s.evidence[p.id]=p;break;
 case 'capability_bound':bound.add(p.node+'|'+p.receipt+'|'+p.input_hash);break;
 case 'team_target_bound':assert.equal(p.submissionActor,'M');get(p.targetManifestRef);targets.add(p.targetManifestRef);break;
 case 'team_task_registered':projectTeamEvent(teamProjection,event);break;
 case 'team_output_recorded':projectTeamEvent(teamProjection,event);break;
 case 'team_task_reconciled':projectTeamEvent(teamProjection,event);break;
 case 'paused':s.paused=p.value;break;
 case 'issue':s.issues[p.id]=p;break;
 case 'issue_resolved':assert.ok(s.issues[p.id]);s.issues[p.id].resolved_by=p.child;break;
 case 'result':{s.results[p.node]=p;delete s.claims[p.node];if(!CURRENT_GATES.includes(p.node))break;if(p.verdict!=='PASS'){delete fresh[p.node];break;}assert.ok(seq>revision);if(!p.node.startsWith('R04'))assert.ok(approvalSeq&&seq>approvalSeq,'CURRENT_GATE_AFTER_APPROVAL');currentGate(s,p.node,a,get,{bound,registered,outputs,completed,targets,teamProjection});for(const dep of a.nodes[p.node].depends_on)valid(dep);fresh[p.node]=seq;break;}
 case 'external_intent':assert.ok(!s.external[p.id],'DUPLICATE_NATIVE_OPERATION');s.external[p.id]={...p,intentSeq:seq};break;
 case 'external_outcome':assert.ok(s.external[p.id]);assert.ok(!s.external[p.id].outcome,'NO_REPLACED_EXTERNAL_OUTCOME');s.external[p.id].outcome=p.outcome;s.external[p.id].outcomeEvidence=p.evidence;s.external[p.id].outcomeSeq=seq;break;
 case 'patch_intent':case 'patch_applied':case 'definition_migrated':case 'materialization_bound':case 'team_policy_adopted':throw Error('UNEXPECTED_POST_APPLY_CONTENT_OR_CORE_CHANGE');
 default:break;
 }}
 assert.equal(revisionCount,0,'UNCHANGED_FULL_PUBLICATION_PLAN');currentPlan(s.plan,seed,a);assert.equal(s.candidate_sha,SOURCE);assert.deepEqual(s.candidate_manifest,a.candidateManifest);assert.equal(s.release_versions[CURRENT_UNIT],SOURCE);
 for(const id of CURRENT_GATES.slice(0,3)){assert.deepEqual(s.results[id],seed.results[id],'EXACT_ALREADY_CURRENT_PRE_R07_RESULT');valid(id);}
 let last=revision;for(const id of CURRENT_GATES.slice(3)){assert.ok(fresh[id]>last,'FRESH_ORDERED_GATE '+id);valid(id);last=fresh[id];}for(const action of ['authorize_merge','authorize_deploy'])assert.ok(actions[action]>revision&&actions[action]<fresh['G2_AUDIT@'+CURRENT_UNIT],'ACTUAL_CURRENT_ACTION '+action);
 const technicalProof=validateTechnical(technical,get,c,publisherFiles);assert.notEqual(technicalProof.proposalHash,s.plan.proposal.hash,'DISTINCT_MATERIAL_AND_TECHNICAL_PROPOSALS');assert.ok(materialApproval);publicationUser(materialApproval,c);publicationUser(technicalProof.approval,c);for(const action of ['authorize_merge','authorize_deploy']){const u=actionUsers[action];assert.equal(u.reply_to,s.plan.proposal.hash,'EXACT_MATERIAL_ACTION_DOCUMENT');publicationUser(u,c);assert.ok(actions[action]>technical.approvalSeq);}
 const merges=currentMergeOperations(s.external,a.anchor);assert.equal(merges.length,1,'ONE_ACTUAL_CURRENT_MERGE');const merge=merges[0];assert.ok(merge.intentSeq>last&&merge.outcomeSeq>merge.intentSeq&&merge.outcomeSeq<seq,'MERGE_CAS_AFTER_G2_BEFORE_DEPLOY');assert.ok(technical.closeSeq<fresh['R07_VERIFY@'+CURRENT_BLOCK],'CLOSED_TECHNICAL_PRODUCER_BEFORE_CURRENT_R07');validateMergeCAS({evidence:s.evidence[merge.outcomeEvidence],operation:merge,contract:c,publisherSHA,technicalProposalHash:technicalProof.proposalHash,producerRunID,producerAttempt,distManifestSHA256,publisherFiles});
 const e=envelope.events.at(-1);assert.equal(e.work,CURRENT_WORK);assert.equal(e.kind,'external_intent');assert.equal(e.payload.operation,'DEPLOY');assert.equal(e.payload.release_unit,CURRENT_UNIT);assert.equal(e.payload.request_hash,s.plan.proposal.hash);assert.ok(e.payload.id&&!s.external[e.payload.id].outcome);assert.ok(seq>last);assert.equal(Object.keys(s.claims).length,0);assert.equal(s.paused,false);return{operationID:e.payload.id,eventHash:e.hash,sourceSHA:SOURCE,work:CURRENT_WORK,releaseUnit:CURRENT_UNIT,proposalHash:s.plan.proposal.hash,materialProposalHash:s.plan.proposal.hash,technicalProposalHash:technicalProof.proposalHash,technicalWork:TECHNICAL_WORK,publisherSHA,g2Artifact:s.results['G2_AUDIT@'+CURRENT_UNIT].artifact,mergeOperationID:merge.id,distManifestSHA256};
}

export function restoreG3NativeAuthority(delta, baseInput, expectedBaseSHA256) {
 assert.deepEqual(Object.keys(delta).sort(),['anchor','baseExpandedSHA256','objects','schemaVersion','sourceCIBundles','state','suffixEvents','technicalStates'],'G3_EXACT_DELTA_FIELDS');
 assert.equal(delta.schemaVersion,'qf01-checkpoint-native-authority-delta/1');
 cpHash(expectedBaseSHA256);
 assert.equal(delta.baseExpandedSHA256,expectedBaseSHA256,'G3_FIXED_DELTA_BASE');
 assert.equal(nativeDigest(baseInput),expectedBaseSHA256,'G3_ACTUAL_BASE_BYTES');
 const base=baseInput.exportEnvelope;
 assert.ok(Array.isArray(delta.suffixEvents)&&delta.suffixEvents.length,'G3_ACTUAL_DELTA_EVENTS');
 const [first]=delta.suffixEvents;
 const last=delta.suffixEvents.at(-1);
 assert.equal(first.seq,base.anchor.events+1,'G3_DELTA_CONTINUES_BASE_SEQUENCE');
 assert.equal(first.previous,base.anchor.head,'G3_DELTA_CONTINUES_BASE_HASH');
 assert.deepEqual(delta.anchor,{events:last.seq,head:last.hash},'G3_DELTA_ANCHOR');
 for(const [ref,obj] of Object.entries(delta.objects)) {
  cpHash(ref);
  assert.ok(!Object.hasOwn(base.objects,ref),'G3_PRESERVE_BASE_OBJECTS');
  assert.equal(nativeDigest(obj),ref,'G3_CONTENT_ADDRESSED_DELTA_OBJECT');
 }
 const input=nativeJSONClone(baseInput);
 const envelope=input.exportEnvelope;
 envelope.events.push(...nativeJSONClone(delta.suffixEvents));
 Object.assign(envelope.objects,nativeJSONClone(delta.objects));
 for(const key of ['state','technicalStates','anchor','sourceCIBundles'])envelope[key]=nativeJSONClone(delta[key]);
 return {schemaVersion:'qf01-checkpoint-native-authority/1',input};
}

export async function hydrateNativeAuthority(ref,{request=fetch,token=process.env.GH_TOKEN??process.env.GITHUB_TOKEN,g3Base}={}){
 const checkpoint=ref.schemaVersion==='qf01-checkpoint-native-authority-blob-ref/1',blobLimit=checkpoint?32*1024*1024:5*1024*1024,httpLimit=checkpoint?48*1024*1024:8*1024*1024,expandedLimit=checkpoint?128*1024*1024:20*1024*1024;
 assert.equal(ref.schemaVersion,checkpoint?'qf01-checkpoint-native-authority-blob-ref/1':'qf01-native-authority-blob-ref/1');assert.equal(ref.repository,'rrikunagasige-dot/kyotsu-step-web');assert.equal(ref.encoding,'gzip-base64');
 assert.match(ref.blobSHA??'',/^[0-9a-f]{40}$/);for(const k of ['blobSHA256','expandedSHA256'])assert.match(ref[k]??'',/^[0-9a-f]{64}$/);
 assert.ok(token,'AUTHENTICATED_NATIVE_BLOB_READ');
 const response=await request('https://api.github.com/repos/rrikunagasige-dot/kyotsu-step-web/git/blobs/'+ref.blobSHA,{redirect:'error',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(30000)});
 assert.equal(response.status,200,'NATIVE_BLOB_HTTP');assert.ok(!response.redirected,'NATIVE_BLOB_REDIRECT');const length=Number(response.headers?.get('content-length')??0);assert.ok(Number.isFinite(length)&&length>=0&&length<=httpLimit,'NATIVE_BLOB_RESPONSE_LIMIT');
 // Bound streamed bytes as well: absent/lying Content-Length never removes cap.
 const reader=response.body.getReader(),chunks=[];let total=0;for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>httpLimit){await reader.cancel();assert.fail('NATIVE_BLOB_RESPONSE_LIMIT');}chunks.push(Buffer.from(value));}
 const payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));assert.equal(payload.sha,ref.blobSHA);assert.equal(payload.encoding,'base64');assert.ok(Number.isInteger(payload.size)&&payload.size>0&&payload.size<=blobLimit,'NATIVE_BLOB_SIZE');if(checkpoint)assert.equal(payload.size,ref.blobBytes,'CHECKPOINT_NATIVE_BLOB_EXACT_SIZE');
 const encoded=payload.content.replace(/\n/g,'');if(!checkpoint)assert.match(encoded,/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/);const blob=checkpoint?checkpointBase64(encoded):Buffer.from(encoded,'base64');assert.equal(blob.length,payload.size);assert.equal(blob.toString('base64'),encoded);
 assert.equal(createHash('sha1').update(Buffer.concat([Buffer.from('blob '+blob.length+'\0'),blob])).digest('hex'),ref.blobSHA,'NATIVE_GIT_BLOB_SHA');assert.equal(sha(blob),ref.blobSHA256,'NATIVE_BLOB_SHA256');
 const text=blob.toString('ascii');assert.ok(blob.equals(Buffer.from(text,'ascii')),'NATIVE_GZIP_BASE64_ASCII');if(!checkpoint)assert.match(text,/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/);const compressed=checkpoint?checkpointBase64(text):Buffer.from(text,'base64');assert.equal(compressed.toString('base64'),text);
 const expanded=gunzipSync(compressed,{maxOutputLength:expandedLimit});assert.equal(sha(expanded),ref.expandedSHA256,'NATIVE_EXPANDED_SHA256');const decoded=(checkpoint?parseNativeJSON:JSON.parse)(expanded.toString('utf8'));
 if(checkpoint){
  assert.equal(expanded.length,ref.expandedBytes,'CHECKPOINT_NATIVE_EXPANDED_EXACT_SIZE');
  assert.equal(canonical(decoded),expanded.toString('utf8'),'CHECKPOINT_NATIVE_CANONICAL_INPUT');
  if(decoded.schemaVersion==='qf01-checkpoint-native-authority-delta/1'){
   assert.ok(g3Base,'G3_DELTA_REQUIRES_VERIFIED_DEPLOYMENT_BASE');
   return restoreG3NativeAuthority(decoded,g3Base.input,g3Base.expandedSHA256);
  }
  assert.equal(decoded.schemaVersion,'qf01-checkpoint-native-authority/1');
 }
 return decoded;
}

export function verifyDownloadedArchive({zipPath,artifact,expectedFiles,exact}){assert.equal(sha(fs.readFileSync(zipPath)),'sha256:'===artifact.digest.slice(0,7)?artifact.digest.slice(7):assert.fail('EXPLICIT_ARCHIVE_DIGEST'),'ACTUAL_ARCHIVE_SHA256');const code=`import sys,json,zipfile,hashlib,pathlib,stat
expected=json.load(sys.stdin)
with zipfile.ZipFile(sys.argv[1])as z:
 names=z.namelist();assert len(names)==len(set(names)), 'DUPLICATE_ZIP_ENTRY'
 actual={}
 for info in z.infolist():
  p=pathlib.PurePosixPath(info.filename);assert not p.is_absolute() and '..'not in p.parts and '\\\\'not in info.filename and not stat.S_ISLNK(info.external_attr>>16), 'UNSAFE_ZIP_ENTRY'
  if not info.is_dir():actual[info.filename]=hashlib.sha256(z.read(info)).hexdigest()
 if sys.argv[2]=='exact':assert set(actual)==set(expected), 'EXACT_ZIP_ENTRIES'
 for p,h in expected.items():assert actual.get(p)==h, 'ZIP_FILE_BYTES '+p
`;execFileSync('python3',['-c',code,zipPath,exact?'exact':'subset'],{input:JSON.stringify(expectedFiles),stdio:['pipe','pipe','pipe']});return true;}
export async function awaitExactManifest({base,expectedSHA256,attempts=60,delayMs=250,requestTimeoutMs=1000}){assert.match(expectedSHA256,/^[0-9a-f]{64}$/);for(let i=0;i<attempts;i++){try{const r=await fetch(new URL('qf01-release.json',base),{cache:'no-store',signal:AbortSignal.timeout(requestTimeoutMs)});if(r.ok&&sha(Buffer.from(await r.arrayBuffer()))===expectedSHA256)return;}catch{}if(i+1<attempts)await new Promise(r=>setTimeout(r,delayMs));}assert.fail('EXACT_VERIFICATION_SERVER_NOT_READY');}
export async function verifyHost({base,distRoot,manifest,contract,publisherSHA,contractRaw,publisherRoot}){const SOURCE=sourceFor(contract);assert.equal(base,contract.publicBase);verifyDist({distRoot,manifest,contract,publisherSHA,contractRaw,publisherRoot});const facts=[];for(const[p,h]of Object.entries(manifest.files)){const response=await fetch(new URL(relative(p),base),{cache:'no-store',signal:AbortSignal.timeout(30000)});assert.ok(response.ok,'HOST_HTTP '+p);assert.equal(sha(Buffer.from(await response.arrayBuffer())),h,'ACTUAL_HOST_BYTES '+p);facts.push({path:p,sha256:h,status:response.status});}return{status:'PASS',sourceSHA:SOURCE,publisherSHA,base,files:facts,userAcceptance:false};}


// Reversible exact-byte approved-seed transport; original semantic validator stays mandatory.
const buildAuthorityCodec=(()=>{
// DRAFT: paste imports/factory into the existing checker; no new tracked module required.
const LIMITS=Object.freeze({blob:5*1024*1024,expanded:20*1024*1024,http:8*1024*1024});
const REPO='rrikunagasige-dot/kyotsu-step-web';
const hash=(b,algorithm='sha256')=>createHash(algorithm).update(b).digest('hex');
const b64=/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
function strictBase64(s){assert.equal(typeof s,'string');assert.ok(s.length>0&&b64.test(s),'STRICT_BASE64');const b=Buffer.from(s,'base64');assert.equal(b.toString('base64'),s,'CANONICAL_BASE64');return b;}
// Canonical equality also rejects duplicate/escaped duplicate keys, whitespace,
// BOM, reordered keys and noncanonical number/string spellings in the seed.
function utf8(b){return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b);}
// Reject duplicate keys in the API JSON envelope as well as the canonical seed.
function parseJSON(source){
 let i=0;const ws=()=>{while(/\s/.test(source[i]??'')&&i<source.length)i++;};
 function string(){const start=i++;for(;i<source.length;i++){if(source[i]==='\\'){i++;continue;}if(source[i]==='"'){i++;return JSON.parse(source.slice(start,i));}}throw Error('JSON_STRING');}
 function value(depth){assert.ok(depth<256,'JSON_DEPTH');ws();const ch=source[i];if(ch==='"'){string();return;}if(ch==='{'||ch==='['){i++;ws();const end=ch==='{'?'}':']',keys=new Set();if(source[i]===end){i++;return;}for(;;){ws();if(ch==='{'){assert.equal(source[i],'"');const key=string();assert.ok(!keys.has(key),'DUPLICATE_JSON_KEY');keys.add(key);ws();assert.equal(source[i++],':');}value(depth+1);ws();if(source[i]===end){i++;return;}assert.equal(source[i++],',');}}else{const start=i;while(i<source.length&&!/[\s,}\]]/.test(source[i]))i++;assert.ok(i>start);JSON.parse(source.slice(start,i));}}
 value(0);ws();assert.equal(i,source.length,'JSON_TRAILING');return JSON.parse(source);
}
function checkRef(r){
 assert.ok(plain(r),'BUILD_REF_OBJECT');assert.deepEqual(Object.keys(r).sort(),['blobBytes','blobSHA','blobSHA256','encoding','expandedBytes','expandedSHA256','repository','schemaVersion']);
 for(const k of Object.keys(r))assert.ok(Object.hasOwn(Object.getOwnPropertyDescriptor(r,k),'value'),'REF_DATA_ONLY');
 assert.equal(r.schemaVersion,'qf01-build-authority-blob-ref/1');assert.equal(r.repository,REPO);assert.equal(r.encoding,'gzip-base64');
 assert.match(r.blobSHA,/^[0-9a-f]{40}$/);for(const k of ['blobSHA256','expandedSHA256'])assert.match(r[k],/^[0-9a-f]{64}$/);
 for(const [k,max]of [['blobBytes',LIMITS.blob],['expandedBytes',LIMITS.expanded]])assert.ok(Number.isSafeInteger(r[k])&&r[k]>0&&r[k]<=max,'REF_SIZE '+k);
 return r;
}
function cachePath(p){
 assert.equal(typeof p,'string','BUILD_AUTHORITY_CACHE_REQUIRED');assert.ok(path.isAbsolute(p)&&path.normalize(p)===p,'ABSOLUTE_NORMALIZED_CACHE');
 let current=path.parse(p).root;
 const parents=path.relative(current,path.dirname(p)).split(path.sep).filter(Boolean);
 for(const part of parents){current=path.join(current,part);const s=fs.lstatSync(current);assert.ok(s.isDirectory()&&!s.isSymbolicLink(),'CACHE_PARENT');}
 return p;
}
function readCache(p){
 const before=fs.lstatSync(p);assert.ok(before.isFile()&&!before.isSymbolicLink()&&before.size>0&&before.size<=LIMITS.blob,'CACHE_FILE');assert.equal(before.mode&0o777,process.platform==='win32'?0o444:0o400,'CACHE_READ_ONLY');
 const fd=fs.openSync(p,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
 try{const first=fs.fstatSync(fd);assert.equal(first.ino,before.ino);assert.equal(first.dev,before.dev);const out=Buffer.alloc(first.size);let n=0;while(n<out.length){const got=fs.readSync(fd,out,n,out.length-n,n);assert.ok(got>0,'CACHE_SHORT_READ');n+=got;}assert.equal(fs.readSync(fd,Buffer.alloc(1),0,1,n),0,'CACHE_GREW');const last=fs.fstatSync(fd),name=fs.lstatSync(p);for(const s of [last,name]){assert.equal(s.ino,first.ino);assert.equal(s.dev,first.dev);assert.equal(s.size,first.size);assert.equal(s.mtimeMs,first.mtimeMs);assert.equal(s.ctimeMs,first.ctimeMs);}return out;}finally{fs.closeSync(fd);}
}
function createBuildAuthorityCodec({currentAuthority,canonical,currentObjects,decodeInline,validateBuildAuthority}){
 function unpack(blob,ref){
  checkRef(ref);assert.equal(blob.length,ref.blobBytes,'BLOB_BYTES');assert.ok(blob.length<=LIMITS.blob);assert.equal(hash(blob),ref.blobSHA256,'BLOB_HASH');assert.equal(hash(Buffer.concat([Buffer.from('blob '+blob.length+'\0'),blob]),'sha1'),ref.blobSHA,'GIT_BLOB_HASH');
  const text=utf8(blob),compressed=strictBase64(text),raw=gunzipSync(compressed,{maxOutputLength:LIMITS.expanded});assert.equal(raw.length,ref.expandedBytes,'EXPANDED_BYTES');assert.equal(hash(raw),ref.expandedSHA256,'EXPANDED_HASH');
  const source=utf8(raw),seed=parseJSON(source);assert.ok(plain(seed));assert.deepEqual(Object.keys(seed).sort(),['baseState','objects','schemaVersion']);assert.equal(seed.schemaVersion,'qf01-approved-material-seed/1');assert.equal(canonical(seed),source,'CANONICAL_SEED');assert.ok(plain(seed.baseState)&&plain(seed.objects),'SEED_OBJECTS');
  const get=currentObjects(seed.objects); // validates EVERY object, including unreferenced entries
  assert.ok(plain(seed.baseState.results),'STATE_RESULTS');for(const result of Object.values(seed.baseState.results)){assert.ok(plain(result),'RESULT_OBJECT');if(result.artifact!==undefined&&result.artifact!==null)get(result.artifact);}
  return seed;
 }
 function descriptor(c){const a=currentAuthority(c);return a.buildAuthority;}
 function decode(c,{cacheFile=process.env.BUILD_AUTHORITY_CACHE}={}){const r=descriptor(c);if(r.schemaVersion!=='qf01-build-authority-blob-ref/1')return decodeInline(c);checkRef(r);return unpack(readCache(cachePath(cacheFile)),r);}
 async function hydrate(c,{cacheFile=process.env.BUILD_AUTHORITY_CACHE,request=globalThis.fetch,token=process.env.GH_TOKEN??process.env.GITHUB_TOKEN}={}){
  const r=descriptor(c);if(r.schemaVersion!=='qf01-build-authority-blob-ref/1')return decodeInline(c);checkRef(r);const frozenRef=JSON.parse(canonical(r));const p=cachePath(cacheFile);
  // Existing files, including failed/pending markers, are never repaired/refetched.
  try{fs.lstatSync(p);return unpack(readCache(p),r);}catch(e){if(e.code!=='ENOENT')throw e;}
  assert.ok(typeof token==='string'&&token.length>0,'GH_TOKEN_REQUIRED');
  const marker=Buffer.from('PENDING BUILD AUTHORITY: failed attempts require a new job, never retry\n');const fd=fs.openSync(p,'wx',0o400);fs.writeFileSync(fd,marker);const markerStat=fs.fstatSync(fd);fs.closeSync(fd);
  let temporary;
  try{
   const response=await request('https://api.github.com/repos/'+REPO+'/git/blobs/'+r.blobSHA,{redirect:'error',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(30000)});
   assert.equal(response.status,200,'HTTP_STATUS');assert.ok(!response.redirected,'HTTP_REDIRECT');const length=response.headers.get('content-length');if(length!==null)assert.ok(/^\d+$/.test(length)&&Number(length)<=LIMITS.http,'HTTP_LENGTH');
   assert.ok(response.body,'HTTP_BODY');const reader=response.body.getReader(),chunks=[];let total=0;try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;assert.ok(total<=LIMITS.http,'HTTP_CAP');chunks.push(Buffer.from(value));}}catch(e){await reader.cancel().catch(()=>{});throw e;}
   const payload=parseJSON(utf8(Buffer.concat(chunks)));assert.ok(plain(payload));assert.equal(payload.sha,r.blobSHA);assert.equal(payload.encoding,'base64');assert.equal(payload.size,r.blobBytes);assert.equal(typeof payload.content,'string');const blob=strictBase64(payload.content.replace(/\n/g,''));assert.equal(blob.length,payload.size);
   const seed=unpack(blob,r);temporary=p+'.verified-'+randomBytes(12).toString('hex');const out=fs.openSync(temporary,'wx',0o400);try{fs.writeFileSync(out,blob);fs.fsyncSync(out);}finally{fs.closeSync(out);}unpack(readCache(temporary),r);assert.equal(canonical(descriptor(c)),canonical(r),'REF_CHANGED_DURING_FETCH');assert.equal(canonical(r),canonical(frozenRef),'REF_CHANGED_DURING_FETCH');const pending=fs.lstatSync(p);assert.equal(pending.ino,markerStat.ino,'CACHE_MARKER_REPLACED');assert.equal(pending.dev,markerStat.dev);assert.deepEqual(readCache(p),marker,'CACHE_MARKER_CHANGED');fs.renameSync(temporary,p);temporary=undefined;return seed;
  }finally{if(temporary)fs.unlinkSync(temporary);}
 }
 // Integration must call this before EVERY mode's body, including prepare itself.
 async function prepare(c,options){await hydrate(c,options);return validateBuildAuthority(c);}
 return Object.freeze({decode,hydrate,prepare,unpack});
}


return createBuildAuthorityCodec({currentAuthority,canonical,currentObjects,decodeInline:decodeInlineBuildAuthority,validateBuildAuthority});
})();
export function decodeBuildAuthority(c){if(checkpointRequested(c))return decodeCheckpointBuildAuthority(c);return buildAuthorityCodec.decode(c);}
export async function hydrateBuildAuthority(c,options){if(checkpointRequested(c))return hydrateCheckpointBuildAuthority(c,options);return buildAuthorityCodec.hydrate(c,options);}

const checkpointInputCache=new WeakMap();
const CHECKPOINT_DEFAULT_BLOB_BYTES=32*1024*1024;
const CHECKPOINT_EXPANDED_BYTES=128*1024*1024;
// V2 has two independent budgets. The decompressor is still limited to 128 MiB.
// Replaying references can add at most one further budget of JSON-encoded strings.
const CHECKPOINT_BUNDLE_REPLAY_BYTES=CHECKPOINT_EXPANDED_BYTES*2;
const CHECKPOINT_BUNDLE_V2='qf01-checkpoint-build-authority-blob-ref/2';
const CHECKPOINT_BUNDLE_ENCODING='brotli-content-addressed-json';
const CHECKPOINT_BUNDLE_REF='\x00qf01:';
const CHECKPOINT_BUNDLE_HEX_REF='\x00qf01-hex:';

function assertCheckpointBundleEncoding(descriptor){
 assert.equal(descriptor.repository,'rrikunagasige-dot/kyotsu-step-web');
 if(descriptor.schemaVersion===CHECKPOINT_BUNDLE_V2){
  assert.equal(descriptor.encoding,CHECKPOINT_BUNDLE_ENCODING);
 }else{
  assert.equal(descriptor.schemaVersion,'qf01-checkpoint-build-authority-blob-ref/1');
  assert.equal(descriptor.encoding,'gzip-base64');
 }
}

function checkpointExpandedLimit(descriptor){
 return descriptor.schemaVersion===CHECKPOINT_BUNDLE_V2?CHECKPOINT_BUNDLE_REPLAY_BYTES:CHECKPOINT_EXPANDED_BYTES;
}

function visitBundleStrings(value,replace){
 for(const key of Object.keys(value)){
  const child=value[key];
  if(typeof child==='string')value[key]=replace(child);
  else if(child!==null&&typeof child==='object')visitBundleStrings(child,replace);
 }
}

function compactCheckpointBundle(input){
 const compact=nativeJSONClone(input);
 const counts=new Map(),hexBodies=new Map();
 visitBundleStrings(compact,text=>{
  if(text.length<4096)return text;
  let body=hexBodies.get(text)??text;
  if(body===text&&text.length>=8192&&text.length%2===0&&!/[^a-f0-9]/.test(text)){
   const raw=Buffer.from(text,'hex');
   const decoded=raw.toString('utf8');
   if(decoded.length>=4096&&Buffer.from(decoded).equals(raw)){
    body=decoded;
    hexBodies.set(text,body);
   }
  }
  counts.set(body,(counts.get(body)??0)+1);
  return text;
 });
 const objects=Object.create(null),references=new Map();
 visitBundleStrings(compact,text=>{
  const hexBody=hexBodies.get(text),body=hexBody??text;
  if((counts.get(body)??0)<2)return text.startsWith('\x00')?'\x00'+text:text;
  let ref=references.get(body);
  if(ref===undefined){
   ref=sha(body);
   assert.ok(!Object.hasOwn(objects,ref),'CHECKPOINT_BUNDLE_HASH_COLLISION');
   references.set(body,ref);
   objects[ref]=body;
  }
  return (hexBody?CHECKPOINT_BUNDLE_HEX_REF:CHECKPOINT_BUNDLE_REF)+ref;
 });
 return {input:compact,objects};
}

function restoreCheckpointBundle(bytes){
 const raw=brotliDecompressSync(bytes,{maxOutputLength:CHECKPOINT_EXPANDED_BYTES});
 const text=raw.toString('utf8');
 assert.ok(Buffer.from(text).equals(raw),'CHECKPOINT_BUNDLE_UTF8');
 const bundle=parseNativeJSON(text);
 assert.deepEqual(Object.keys(bundle).sort(),['input','objects']);
 cpData(bundle.input);cpData(bundle.objects);
 assert.equal(canonical(bundle),text,'CHECKPOINT_BUNDLE_CANONICAL');
 const usage=new Map(),encodedSizes=new Map(),hexSizes=new Map(),encodedHex=new Map();
 for(const [ref,value] of Object.entries(bundle.objects)){
  cpHash(ref);
  assert.ok(typeof value==='string'&&value.length>=4096);
  assert.equal(sha(value),ref,'CHECKPOINT_BUNDLE_OBJECT_HASH');
  encodedSizes.set(ref,Buffer.byteLength(JSON.stringify(value)));
  hexSizes.set(ref,2*Buffer.byteLength(value)+2);
 }
 let restoredStringBytes=0;
 visitBundleStrings(bundle.input,value=>{
  if(!value.startsWith('\x00'))return value;
  if(value.startsWith('\x00\x00'))return value.slice(1);
  const hex=value.startsWith(CHECKPOINT_BUNDLE_HEX_REF);
  assert.ok(hex||value.startsWith(CHECKPOINT_BUNDLE_REF),'CHECKPOINT_BUNDLE_REFERENCE_SYNTAX');
  const ref=value.slice((hex?CHECKPOINT_BUNDLE_HEX_REF:CHECKPOINT_BUNDLE_REF).length);
  assert.ok(Object.hasOwn(bundle.objects,ref),'CHECKPOINT_BUNDLE_MISSING_OBJECT');
  const body=bundle.objects[ref];
  restoredStringBytes+=(hex?hexSizes:encodedSizes).get(ref);
  assert.ok(restoredStringBytes<=CHECKPOINT_EXPANDED_BYTES,'CHECKPOINT_BUNDLE_EXPANSION_CAP');
  usage.set(ref,(usage.get(ref)??0)+1);
  if(!hex)return body;
  if(!encodedHex.has(ref))encodedHex.set(ref,Buffer.from(body).toString('hex'));
  return encodedHex.get(ref);
 });
 for(const ref of Object.keys(bundle.objects))assert.ok((usage.get(ref)??0)>=2,'CHECKPOINT_BUNDLE_UNUSED_OBJECT');
 return bundle.input;
}

export function packCheckpointBundle(raw){
 assert.ok(Buffer.isBuffer(raw)&&raw.length>0&&raw.length<=CHECKPOINT_BUNDLE_REPLAY_BYTES,'CHECKPOINT_BUNDLE_REPLAY_LIMIT');
 const input=parseNativeJSON(raw.toString('utf8'));
 assert.ok(Buffer.from(canonical(input)).equals(raw),'CHECKPOINT_CANONICAL_INPUT');
 validateCheckpointInputData(input);
 const compact=Buffer.from(canonical(compactCheckpointBundle(input)));
 assert.ok(compact.length<=CHECKPOINT_EXPANDED_BYTES,'CHECKPOINT_BUNDLE_COMPACT_LIMIT');
 const blob=brotliCompressSync(compact,{params:{[zlib.BROTLI_PARAM_QUALITY]:5,[zlib.BROTLI_PARAM_LGWIN]:24}});
 assert.ok(blob.length<=CHECKPOINT_DEFAULT_BLOB_BYTES,'CHECKPOINT_BUNDLE_TRANSPORT_LIMIT');
 const descriptor={schemaVersion:CHECKPOINT_BUNDLE_V2,repository:'rrikunagasige-dot/kyotsu-step-web',encoding:CHECKPOINT_BUNDLE_ENCODING,
  blobSHA:createHash('sha1').update(`blob ${blob.length}\0`).update(blob).digest('hex'),blobSHA256:sha(blob),blobBytes:blob.length,
  expandedSHA256:sha(raw),expandedBytes:raw.length};
 return {blob,descriptor,compactBytes:compact.length};
}

function packCheckpointBundleFiles(inputPath,outputDirectory){
 assert.ok(inputPath&&outputDirectory,'PACK_REQUIRES_INPUT_AND_NEW_OUTPUT_DIRECTORY');
 const input=fs.statSync(inputPath);
 assert.ok(input.isFile()&&input.size>0&&input.size<=CHECKPOINT_BUNDLE_REPLAY_BYTES,'CHECKPOINT_BUNDLE_REPLAY_LIMIT');
 const {blob,descriptor,compactBytes}=packCheckpointBundle(fs.readFileSync(inputPath));
 unpackCheckpointInput(blob,descriptor);
 fs.mkdirSync(outputDirectory);
 fs.writeFileSync(path.join(outputDirectory,'CHECKPOINT_BUILD_AUTHORITY.blob'),blob,{flag:'wx'});
 fs.writeFileSync(path.join(outputDirectory,'CHECKPOINT_BUILD_AUTHORITY_DESCRIPTOR.json'),canonical(descriptor)+'\n',{flag:'wx'});
 console.log(JSON.stringify({descriptor,compactBytes}));
}
// One approved D07 capture retry export. This allowance is bound to the exact bytes and expansion.
function checkpointBlobLimit(descriptor){
 const approved=descriptor?.blobBytes===36459476
  && descriptor.blobSHA256==='579cb31f291c2b300804053eb6a1b0a4de041b9998a10296f55ea8817fde1e59'
  && descriptor.blobSHA==='04d88d2ebfce74048f9c8acfe65e2d30d7503092'
  && descriptor.expandedBytes===126581082
  && descriptor.expandedSHA256==='1a91dfd444d89b571641d7330021dfd98ba275f74a034d86c0f9fa2be886d3e0';
 return approved?descriptor.blobBytes:CHECKPOINT_DEFAULT_BLOB_BYTES;
}
function checkpointBase64(text){assert.equal(typeof text,'string');assert.ok(text.length>0&&text.length%4===0,'CHECKPOINT_BASE64_LENGTH');const at=text.indexOf('='),body=at<0?text:text.slice(0,at),padding=at<0?'':text.slice(at);assert.ok(!/[^A-Za-z0-9+/]/.test(body)&&(padding===''||padding==='='||padding==='=='),'CHECKPOINT_BASE64_ALPHABET');const decoded=Buffer.from(text,'base64');assert.equal(decoded.toString('base64'),text,'CHECKPOINT_BASE64_CANONICAL');return decoded;}
function checkpointDescriptor(c){assertCheckpointContract(c);const d=c.checkpointAuthority.currentExport.descriptor;assert.deepEqual(d,c.currentNativeAuthority.buildAuthority);assertCheckpointBundleEncoding(d);assert.match(d.blobSHA??'',/^[a-f0-9]{40}$/);cpHash(d.blobSHA256);cpHash(d.expandedSHA256);assert.ok(Number.isSafeInteger(d.blobBytes)&&d.blobBytes>0&&d.blobBytes<=checkpointBlobLimit(d));assert.ok(Number.isSafeInteger(d.expandedBytes)&&d.expandedBytes>0&&d.expandedBytes<=checkpointExpandedLimit(d));return d;}
export function unpackCheckpointInput(blob,descriptor){
 const d=descriptor;assertCheckpointBundleEncoding(d);assert.ok(Buffer.isBuffer(blob)&&blob.length>0&&blob.length<=checkpointBlobLimit(d));assert.equal(blob.length,d.blobBytes);assert.equal(sha(blob),d.blobSHA256);assert.equal(createHash('sha1').update(Buffer.concat([Buffer.from('blob '+blob.length+'\0'),blob])).digest('hex'),d.blobSHA);
 if(d.schemaVersion===CHECKPOINT_BUNDLE_V2){
  assert.ok(Number.isSafeInteger(d.expandedBytes)&&d.expandedBytes>0&&d.expandedBytes<=checkpointExpandedLimit(d),'CHECKPOINT_BUNDLE_REPLAY_LIMIT');
  const input=restoreCheckpointBundle(blob),raw=Buffer.from(canonical(input));
  assert.equal(raw.length,d.expandedBytes);assert.equal(sha(raw),d.expandedSHA256);
  validateCheckpointInputData(input);
  return input;
 }
 const encoded=blob.toString('ascii');assert.ok(blob.equals(Buffer.from(encoded,'ascii')));const compressed=checkpointBase64(encoded);assert.ok(Number.isSafeInteger(d.expandedBytes)&&d.expandedBytes>0&&d.expandedBytes<=128*1024*1024);const raw=gunzipSync(compressed,{maxOutputLength:128*1024*1024});assert.equal(raw.length,d.expandedBytes);assert.equal(sha(raw),d.expandedSHA256);const text=raw.toString('utf8');assert.ok(Buffer.from(text,'utf8').equals(raw),'CHECKPOINT_EXACT_UTF8');const input=parseNativeJSON(text);assert.equal(canonical(input),text,'CHECKPOINT_CANONICAL_INPUT');validateCheckpointInputData(input);return input;
}
function readCheckpointCache(file,descriptor){assert.ok(typeof file==='string'&&path.isAbsolute(file),'CHECKPOINT_ABSOLUTE_CACHE_REQUIRED');for(let p=file;;p=path.dirname(p)){assert.ok(!fs.lstatSync(p).isSymbolicLink(),'CHECKPOINT_CACHE_SYMLINK');if(path.dirname(p)===p)break;}const before=fs.lstatSync(file);assert.ok(before.isFile()&&before.size>0&&before.size<=checkpointBlobLimit(descriptor));const raw=fs.readFileSync(file),after=fs.lstatSync(file);for(const k of ['dev','ino','size','mtimeMs','ctimeMs'])assert.equal(before[k],after[k],'CHECKPOINT_CACHE_CHANGED');assert.equal(raw.length,before.size);return raw;}
function decodeCheckpointBuildAuthority(c,{cacheFile=process.env.BUILD_AUTHORITY_CACHE}={}){const d=checkpointDescriptor(c);let input=checkpointInputCache.get(c);if(!input){input=unpackCheckpointInput(readCheckpointCache(cacheFile,d),d);checkpointInputCache.set(c,input);}assert.equal(nativeDigest(input.exportEnvelope.state),c.checkpointAuthority.currentExport.stateSHA256);assert.equal(nativeDigest(input.exportEnvelope.objects),c.checkpointAuthority.currentExport.objectsSHA256);assert.deepEqual(input.exportEnvelope.anchor,c.checkpointAuthority.currentExport.anchor);return{schemaVersion:'qf01-checkpoint-approved-material-input/1',baseState:nativeJSONClone(input.exportEnvelope.state),objects:nativeJSONClone(input.exportEnvelope.objects),checkpointInput:nativeJSONClone(input)};}
async function hydrateCheckpointBuildAuthority(c,{cacheFile=process.env.BUILD_AUTHORITY_CACHE,request=globalThis.fetch,token=process.env.GH_TOKEN??process.env.GITHUB_TOKEN}={}){
 const d=nativeJSONClone(checkpointDescriptor(c));assert.ok(typeof cacheFile==='string'&&path.isAbsolute(cacheFile),'CHECKPOINT_ABSOLUTE_CACHE_REQUIRED');try{fs.lstatSync(cacheFile);return decodeCheckpointBuildAuthority(c,{cacheFile});}catch(e){if(e.code!=='ENOENT')throw e;}assert.ok(token,'CHECKPOINT_AUTHENTICATED_BLOB_READ_REQUIRED');
 // Reserve once. A failed attempt leaves a fail-closed marker and cannot be retried in place.
 const marker=Buffer.from('PENDING CHECKPOINT INPUT; a failed attempt requires a fresh job\n'),fd=fs.openSync(cacheFile,'wx',0o400);try{fs.writeFileSync(fd,marker);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}const reserved=fs.lstatSync(cacheFile);let temporary;
 try{const response=await request('https://api.github.com/repos/'+d.repository+'/git/blobs/'+d.blobSHA,{redirect:'error',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28'},signal:AbortSignal.timeout(30000)});assert.equal(response.status,200);assert.ok(!response.redirected&&response.body);const length=response.headers.get('content-length');if(length!==null)assert.ok(/^\d+$/.test(length)&&Number(length)<=48*1024*1024);const chunks=[],reader=response.body.getReader();let total=0;for(;;){const{done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>48*1024*1024){await reader.cancel();assert.fail('CHECKPOINT_HTTP_CAP');}chunks.push(Buffer.from(value));}
  const payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));assert.equal(payload.sha,d.blobSHA);assert.equal(payload.encoding,'base64');assert.equal(payload.size,d.blobBytes);assert.equal(typeof payload.content,'string');const text=payload.content.replaceAll('\n','');const blob=checkpointBase64(text);const input=unpackCheckpointInput(blob,d);assert.deepEqual(checkpointDescriptor(c),d,'CHECKPOINT_DESCRIPTOR_CHANGED_DURING_FETCH');const current=fs.lstatSync(cacheFile);assert.equal(current.ino,reserved.ino);assert.equal(current.dev,reserved.dev);assert.deepEqual(readCheckpointCache(cacheFile,d),marker);
  temporary=cacheFile+'.verified-'+randomBytes(12).toString('hex');const out=fs.openSync(temporary,'wx',0o400);try{fs.writeFileSync(out,blob);fs.fsyncSync(out);}finally{fs.closeSync(out);}assert.deepEqual(readCheckpointCache(temporary,d),blob);fs.renameSync(temporary,cacheFile);temporary=undefined;checkpointInputCache.set(c,input);return decodeCheckpointBuildAuthority(c,{cacheFile});
 }finally{if(temporary)fs.unlinkSync(temporary);}
}

// DRAFT: integrate named functions into the existing checker; no native mutations.
export const CORE_REF_SHA256='16c460585539a15bc3f1e6635b2ae2b1e4c78b605772d4d5cde0ed51dc8bd0a9';
export const coreCanonical=nativeCanonical;
export const coreDigest=v=>createHash('sha256').update(coreCanonical(v)).digest('hex');
const coreSHA=b=>createHash('sha256').update(b).digest('hex');
const coreGit=(root,...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',env:{...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_NO_LAZY_FETCH:'1'}}).trim();
const coreGitBytes=(root,ref,p)=>{const object=ref+':'+corePath(p),size=Number(coreGit(root,'cat-file','-s',object));assert.ok(Number.isSafeInteger(size)&&size>=0&&size<=64*1024*1024,'SOURCE_GIT_BLOB_64M_LIMIT');const raw=execFileSync('git',['-C',root,'show',object],{env:{...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_NO_LAZY_FETCH:'1'},maxBuffer:size+4096});assert.equal(raw.length,size);return raw;};
function corePath(p){assert.ok(typeof p==='string'&&p&&!path.posix.isAbsolute(p)&&!p.includes('\\'));assert.equal(path.posix.normalize(p),p);assert.ok(!p.split('/').some(x=>['..','.git'].includes(x)));return p;}
function coreFile(root,p){const dest=path.join(root,corePath(p));for(let q=dest;q!==root;q=path.dirname(q)){assert.ok(q.startsWith(root+path.sep),'CORE_PATH_ESCAPE');assert.ok(!fs.lstatSync(q).isSymbolicLink(),'CORE_SOURCE_SYMLINK');}assert.ok(fs.statSync(dest).isFile());return fs.readFileSync(dest);}
function coreInventory(root,dir){const out={};const first=path.join(root,corePath(dir));assert.ok(!fs.lstatSync(first).isSymbolicLink(),'CORE_DIRECTORY_SYMLINK');function walk(folder){for(const e of fs.readdirSync(folder,{withFileTypes:true})){assert.ok(!e.isSymbolicLink(),'CORE_INVENTORY_SYMLINK');const p=path.join(folder,e.name);if(e.isDirectory())walk(p);else{assert.ok(e.isFile());out[path.relative(root,p).split(path.sep).join('/')]=coreSHA(fs.readFileSync(p));}}}walk(first);return out;}
function coreDeclared(root,map){return Object.fromEntries(Object.keys(map).sort().map(p=>[p,coreSHA(coreFile(root,p))]));}
export function coreRef(contract){contract=normalizeRevision3Contract(contract);if(checkpointRequested(contract)){assertCheckpointContract(contract);return contract.checkpointAuthority.core;}if(r3(contract)){assertContract(contract);const ref=contract.coreExecutionBinding,p=r3Pins(),f=ref.fixed;assert.equal(coreDigest(ref),p.coreReferenceSHA256);assert.equal(ref.fullSpecSHA256,p.coreFullSpecSHA256);assert.equal(ref.schemaVersion,'qf01-core-binding-compact/1');assert.equal(f.coreCandidateSHA,R3_CORE_SOURCE);assert.equal(f.coreParentSHA,'b8d0154d5b875d028ef401967ef2b9d7a316c291');assert.equal(f.materialSourceSHA,R3_MATERIAL_SOURCE);assert.equal(f.runtimeAuthoritySnapshotSHA,R3_RUNTIME_SNAPSHOT);assert.equal(f.runtimeAuthoritySnapshotParentSHA,R3_CORE_SOURCE);assert.equal(f.ownerWork,'W-TECH-QF01-VERSION-TRANSITION-P046-R3-20261116');assert.equal(f.materialWork,CURRENT_WORK);assert.equal(f.definitionHash,contract.currentNativeAuthority.definitionHash);assert.equal(f.implementationHash,contract.currentNativeAuthority.implementationHash);assert.equal(f.corePaths.length,14);assert.equal(f.runtimeAuthoritySnapshotPaths.length,30);return ref;}const ref=contract.coreExecutionBinding;assert.equal(coreDigest(ref),CORE_REF_SHA256,'FIXED_COMPACT_CORE_REFERENCE');assert.equal(ref.schemaVersion,'qf01-core-binding-compact/1');assert.equal(ref.fullSpecSHA256,'6def612f7c44d8cb6a8260b9c7dc82019508292cb005837c6410a01fe4ce0881');return ref;}
export function coreAppMap(contract,ref=coreRef(contract)){
 if(checkpointRequested(contract)){assertCheckpointContract(contract);return nativeJSONClone(ref.appFiles);}
 assert.deepEqual(ref.app.contractFields,['currentSourceFiles','currentPublicFiles','buildConfigFiles']);const out={};
 for(const name of ref.app.contractFields){const rows=contract[name];assert.ok(rows&&typeof rows==='object'&&!Array.isArray(rows));for(const[p,h]of Object.entries(rows)){corePath(p);assert.match(h,/^[0-9a-f]{64}$/);assert.ok(!Object.hasOwn(out,p)||out[p]===h,'CONFLICTING_APP_REFERENCE');out[p]=h;}}
 assert.equal(Object.keys(out).length,ref.app.files);assert.equal(coreDigest(out),ref.app.sha256,'FIXED_APP_MAP_REFERENCE');return out;
}
// Production main must pass only CORE_ROOT/SOURCE_ROOT. Alternate Git roots are diagnostic-only.
export function collectCoreBinding({coreRoot,materialRoot,contract,coreGitRoot=coreRoot,materialGitRoot=materialRoot,coreGitRef}){
 if(checkpointRequested(contract))return collectCheckpointCoreBinding({coreRoot,materialRoot,contract,coreGitRoot,materialGitRoot,coreGitRef});
 assert.ok(coreRoot&&materialRoot,'CORE_AND_MATERIAL_ROOT_REQUIRED');coreRoot=path.resolve(coreRoot);materialRoot=path.resolve(materialRoot);coreGitRoot=path.resolve(coreGitRoot);materialGitRoot=path.resolve(materialGitRoot);
 if(process.env.GITHUB_ACTIONS){assert.equal(process.env.GITHUB_REPOSITORY,'rrikunagasige-dot/kyotsu-step-web');assert.equal(process.env.GITHUB_REPOSITORY_ID,'1391122224');assert.ok(!coreGitRef,'NO_CI_GIT_REF_OVERRIDE');assert.equal(coreGitRoot,coreRoot,'NO_CI_GIT_ROOT_OVERRIDE');assert.equal(materialGitRoot,materialRoot,'NO_CI_GIT_ROOT_OVERRIDE');}
 const ref=coreRef(contract),fixed=ref.fixed,app=coreAppMap(contract,ref);
 const coreHead=coreGit(coreGitRoot,'rev-parse',coreGitRef||'HEAD'),materialHead=coreGit(materialGitRoot,'rev-parse','HEAD');assert.equal(coreHead,fixed.runtimeAuthoritySnapshotSHA);assert.equal(materialHead,fixed.materialSourceSHA);
 const snapshotParents=coreGit(coreGitRoot,'show','-s','--format=%P',coreHead).split(' ');assert.deepEqual(snapshotParents,[fixed.coreCandidateSHA]);
 const snapshotChanged=coreGit(coreGitRoot,'diff','--name-only',fixed.coreCandidateSHA,coreHead).split('\n').filter(Boolean).sort();assert.deepEqual(snapshotChanged,fixed.runtimeAuthoritySnapshotPaths);if(r3(contract)){const materialChanged=coreGit(materialGitRoot,'diff','--name-only','9e6d6798ac40624373db0a87e53e7d8938fb317a',materialHead).split('\n').filter(Boolean).sort();assert.deepEqual(snapshotChanged,materialChanged,'R3_SNAPSHOT_EXACT_APPROVED_APP_THIRTY');for(const p of snapshotChanged)assert.deepEqual(coreGitBytes(coreGitRoot,coreHead,p),coreGitBytes(materialGitRoot,materialHead,p),'R3_SNAPSHOT_APP_GIT_BYTES '+p);}assert.equal(coreGit(coreGitRoot,'rev-parse',coreHead+'^{tree}'),fixed.runtimeAuthoritySnapshotTreeSHA);assert.equal(coreGit(coreGitRoot,'rev-parse',coreHead+':workflow/store.py'),fixed.canonicalP009StoreBlobSHA);assert.equal(coreSHA(coreGitBytes(coreGitRoot,coreHead,'workflow/store.py')),fixed.canonicalP009StoreSHA256);
 const parents=coreGit(coreGitRoot,'show','-s','--format=%P',fixed.coreCandidateSHA).split(' ');assert.deepEqual(parents,[fixed.coreParentSHA]);
 const changed=coreGit(coreGitRoot,'diff','--name-only',fixed.coreParentSHA,fixed.coreCandidateSHA).split('\n').filter(Boolean).sort();assert.deepEqual(changed,[...fixed.corePaths].sort(),'EXACT_CORE_TWO_COMMIT_DELTA');
 const workflowNames=coreGit(coreGitRoot,'ls-tree','-r','--name-only',coreHead,'workflow/').split('\n').filter(Boolean);assert.equal(workflowNames.length,ref.workflow.files);
 const workflowGit=Object.fromEntries(workflowNames.map(p=>[p,coreSHA(coreGitBytes(coreGitRoot,coreHead,p))]));
 const workflowActual=coreInventory(coreRoot,'workflow');assert.deepEqual(workflowActual,workflowGit,'ALL_GIT_WORKFLOW_BYTES_BEFORE_PYTHON');assert.equal(coreDigest(workflowActual),ref.workflow.sha256,'FIXED_WORKFLOW_MAP_BEFORE_PYTHON');
 const before=Object.fromEntries(fixed.corePaths.map(p=>[p,coreSHA(coreGitBytes(coreGitRoot,fixed.coreParentSHA,p))]));
 const committedAfter=Object.fromEntries(fixed.corePaths.map(p=>[p,coreSHA(coreGitBytes(coreGitRoot,coreHead,p))]));
 assert.deepEqual(before,fixed.coreBeforeFiles);assert.deepEqual(committedAfter,fixed.coreAfterFiles);const after=coreDeclared(coreRoot,fixed.coreAfterFiles);assert.deepEqual(after,fixed.coreAfterFiles);
 // Known 43 source bytes and exact inventory are checked before Python imports.
 const code="import sys,json;from pathlib import Path;from types import SimpleNamespace;sys.path.insert(0,str(Path(sys.argv[1])/'workflow'));from definitions import DEFINITION_HASH;from production import implementation_manifest;from capabilities import implementation_hash;r=Path(sys.argv[1]);print(json.dumps({'definitionHash':DEFINITION_HASH,'implementationHash':implementation_hash(SimpleNamespace(root=r)),'serviceFiles':implementation_manifest(r)},sort_keys=True,separators=(',',':')))";
 const computed=JSON.parse(execFileSync('python',['-I','-S','-B','-c',code,coreRoot],{cwd:coreRoot,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'},encoding:'utf8',maxBuffer:8*1024*1024}));
 assert.equal(Object.keys(computed.serviceFiles).length,ref.service.files);assert.equal(coreDigest(computed.serviceFiles),ref.service.sha256);
 const serviceActual=coreDeclared(coreRoot,computed.serviceFiles);assert.deepEqual(serviceActual,computed.serviceFiles,'ACTUAL_SERVICE_BYTES');
 const serviceGit=Object.fromEntries(Object.keys(computed.serviceFiles).map(p=>[p,coreSHA(coreGitBytes(coreGitRoot,coreHead,p))]));assert.deepEqual(serviceGit,computed.serviceFiles,'ALL_388_SERVICE_GIT_BLOBS');
 const observed={coreHead,snapshotParents,snapshotChanged,materialHead,parents,changed,before,after,workflowFiles:workflowActual,serviceFiles:computed.serviceFiles,definitionHash:computed.definitionHash,implementationHash:computed.implementationHash,
  coreApp:coreDeclared(coreRoot,app),materialApp:coreDeclared(materialRoot,app),coreSrc:coreInventory(coreRoot,'src'),corePublic:coreInventory(coreRoot,'public'),materialSrc:coreInventory(materialRoot,'src'),materialPublic:coreInventory(materialRoot,'public')};
 assert.deepEqual(coreInventory(coreRoot,'workflow'),workflowActual,'WORKFLOW_CHANGED_DURING_CORE_BINDING');assert.deepEqual(coreDeclared(coreRoot,serviceActual),serviceActual,'SERVICE_CHANGED_DURING_CORE_BINDING');
 return observed;
}
export function validateCoreBinding(observed,contract){
 if(checkpointRequested(contract)){assertCheckpointContract(contract);return validateCheckpointCoreObservation(observed,contract.checkpointAuthority.core);}
 const ref=coreRef(contract),f=ref.fixed,app=coreAppMap(contract,ref);
 assert.equal(observed.coreHead,f.runtimeAuthoritySnapshotSHA);assert.deepEqual(observed.snapshotParents,[f.coreCandidateSHA]);assert.deepEqual(observed.snapshotChanged,f.runtimeAuthoritySnapshotPaths);assert.equal(observed.materialHead,f.materialSourceSHA);assert.deepEqual(observed.parents,[f.coreParentSHA]);assert.deepEqual(observed.changed,[...f.corePaths].sort());assert.deepEqual(observed.before,f.coreBeforeFiles);assert.deepEqual(observed.after,f.coreAfterFiles);
 assert.equal(Object.keys(observed.workflowFiles).length,ref.workflow.files);assert.equal(coreDigest(observed.workflowFiles),ref.workflow.sha256);assert.equal(Object.keys(observed.serviceFiles).length,ref.service.files);assert.equal(coreDigest(observed.serviceFiles),ref.service.sha256);
 assert.equal(observed.definitionHash,f.definitionHash);assert.equal(observed.implementationHash,f.implementationHash);assert.deepEqual(observed.coreApp,app);assert.deepEqual(observed.materialApp,app);
 for(const[name,prefix]of[['coreSrc','src/'],['materialSrc','src/'],['corePublic','public/'],['materialPublic','public/']])assert.deepEqual(observed[name],Object.fromEntries(Object.entries(app).filter(([p])=>p.startsWith(prefix))));
 const full={...f,workflowFiles:observed.workflowFiles,serviceFiles:observed.serviceFiles,appFiles:app};assert.equal(coreDigest(full),ref.fullSpecSHA256,'EXACT_FIXED_FULL_SPEC_RECONSTRUCTION');
 return{schemaVersion:'qf01-actual-core-binding/1',status:'PASS',runtimeAuthoritySnapshotSHA:f.runtimeAuthoritySnapshotSHA,coreCandidateSHA:f.coreCandidateSHA,coreParentSHA:f.coreParentSHA,materialSourceSHA:f.materialSourceSHA,definitionHash:f.definitionHash,implementationHash:f.implementationHash,workflowFiles:ref.workflow.files,serviceFiles:ref.service.files,appFiles:ref.app.files,compactReferenceSHA256:r3(contract)?r3Pins().coreReferenceSHA256:CORE_REF_SHA256,reconstructedFullSpecSHA256:ref.fullSpecSHA256};
}
export function verifyCoreBinding(args){const observed=collectCoreBinding(args);return{observed,proof:validateCoreBinding(observed,args.contract)};}

function checkpointGitTree(root,commit,paths){
 const raw=execFileSync('git',['-C',root,'ls-tree','-r','-z',commit,'--',...paths],{env:{...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_NO_LAZY_FETCH:'1'},maxBuffer:8*1024*1024}),rows={};
 for(const entry of raw.toString('utf8').split('\0').filter(Boolean)){const split=entry.indexOf('\t'),[mode,kind,blobSHA]=entry.slice(0,split).split(' '),p=entry.slice(split+1);corePath(p);assert.ok(['100644','100755'].includes(mode)&&kind==='blob'&&!Object.hasOwn(rows,p),'CHECKPOINT_GIT_REGULAR_FILE_ONLY');rows[p]={mode,blobSHA};}return rows;
}
function collectCheckpointCoreBinding(options){assertCheckpointContract(options.contract);return collectCheckpointCoreBindingUnpinned(options);}
function collectCheckpointCoreBindingUnpinned({coreRoot,materialRoot,contract,coreGitRoot=coreRoot,materialGitRoot=materialRoot,coreGitRef}){
 validateCheckpointBinding(contract);assert.ok(coreRoot&&materialRoot);assert.ok(!coreGitRef,'CHECKPOINT_NO_ALTERNATE_GIT_REF');coreRoot=path.resolve(coreRoot);materialRoot=path.resolve(materialRoot);assert.equal(path.resolve(coreGitRoot),coreRoot);assert.equal(path.resolve(materialGitRoot),materialRoot);
 const b=contract.checkpointAuthority.core;for(const r of [coreRoot,materialRoot]){assert.equal(coreGit(r,'rev-parse','HEAD'),b.sourceSHA);assert.equal(coreGit(r,'rev-parse','HEAD^{tree}'),b.treeSHA);}
 const union={};for(const map of [b.workflowFiles,b.serviceFiles,b.appFiles])for(const[p,h]of Object.entries(map)){assert.ok(!Object.hasOwn(union,p)||union[p]===h,'CHECKPOINT_CONFLICTING_FILE_MAPS');union[p]=h;}
 assert.deepEqual(coreInventory(coreRoot,'workflow'),b.workflowFiles,'CHECKPOINT_ALL_WORKFLOW_BYTES_BEFORE_PYTHON');assert.deepEqual(coreDeclared(coreRoot,union),union);
 for(const[p,h]of Object.entries(union))assert.equal(coreSHA(coreGitBytes(coreRoot,b.sourceSHA,p)),h,'CHECKPOINT_ALL_CORE_GIT_BYTES '+p);
 const changed=coreGit(coreRoot,'diff','--name-only',b.git32Diff.coreBaselineSHA,b.sourceSHA).split('\n').filter(Boolean).sort();assert.deepEqual(changed,[...b.git32Diff.allChangedPaths].sort(),'CHECKPOINT_FULL_GIT32_DIFF');
 const coreChanged=coreGit(coreRoot,'diff','--name-only',b.git32Diff.coreBaselineSHA,b.sourceSHA,'--','workflow').split('\n').filter(Boolean).sort();assert.deepEqual(coreChanged,b.git32Diff.coreChangedPaths);
 if(b.sourceSHA!==CHECKPOINT_SOURCE){assert.equal(b.git32Diff.reviewMethodCoreBaselineSHA,CHECKPOINT_SOURCE,'D02_PRESERVE_A_CORE_BASELINE');const d02Changed=coreGit(coreRoot,'diff','--name-only',CHECKPOINT_SOURCE,b.sourceSHA,'--','workflow').split('\n').filter(Boolean).sort();assert.deepEqual(d02Changed,b.git32Diff.reviewMethodCoreChangedPaths);const allowed=new Set(['team.py','integration.py','runtime.py','checkpoint.py','cli.py','adapters.py','team_transport.py','definitions.py','test_checkpoint.py','test_checkpoint_runtime.py','test_checkpoint_definition.py','INTEGRATION_RUNBOOK.md'].map(p=>'workflow/'+p));assert.ok(d02Changed.length&&d02Changed.every(p=>allowed.has(p)),'D02_CORE_DIFF_OUTSIDE_ADOPTED_SCOPE');}
 const roots=['src','public','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','package-lock.json','npm-shrinkwrap.json','yarn.lock','bun.lock','bun.lockb'],before=checkpointGitTree(coreRoot,R3_MATERIAL_SOURCE,roots),after=checkpointGitTree(coreRoot,b.sourceSHA,roots);assert.deepEqual(Object.keys(before).sort(),Object.keys(after).sort());assert.equal(nativeDigest(after),b.git32Diff.productTreeSHA256);
 assert.deepEqual(Object.keys(after).filter(p=>canonical(before[p])!==canonical(after[p])).sort(),Object.keys(CP_REPAIRS).sort(),'CHECKPOINT_EXACT_FIVE_PRODUCT_REPAIRS');
 const repair=b.git32Diff.nearbyRepair??null,math=b.git32Diff.mathRenderingRepair??null,mixed=b.git32Diff.mixedInlineRepair??null;validateProductRepairGitProof(b.git32Diff,math,mixed);const repairBaseline=repair?checkpointGitTree(coreRoot,NEARBY_REPAIR_BASELINE,roots):after;
 for(const[p,row]of Object.entries(b.git32Diff.repairs)){assert.equal(coreSHA(coreGitBytes(coreRoot,R3_MATERIAL_SOURCE,p)),row.beforeSHA256);assert.equal(coreSHA(coreGitBytes(coreRoot,repair?NEARBY_REPAIR_BASELINE:b.sourceSHA,p)),row.afterSHA256);assert.equal(before[p].blobSHA,row.beforeGitBlobSHA);assert.equal(repairBaseline[p].blobSHA,row.afterGitBlobSHA);assert.equal(before[p].mode,repairBaseline[p].mode);assert.equal(coreSHA(coreGitBytes(coreRoot,b.sourceSHA,p)),mixed?.afterRepair[p]??math?.afterRepair[p]??repair?.afterRepair[p]??CP_REPAIRS[p]);}
 if(repair){const nearbyAfterSHA=math?MATH_RENDERING_BASELINE:b.sourceSHA,nearbyAfter=math?checkpointGitTree(coreRoot,MATH_RENDERING_BASELINE,roots):after;const changed=coreGit(coreRoot,'diff','--name-only',NEARBY_REPAIR_BASELINE,nearbyAfterSHA).split('\n').filter(Boolean).sort();assert.deepEqual(changed,[...b.git32Diff.nearbyChangedPaths].sort(),'D03_ACTUAL_COMPLETE_BASELINE_DIFF');validateNearbyProposalGitEntry(checkpointGitTree(coreRoot,nearbyAfterSHA,[NEARBY_REPAIR_PROPOSAL_PATH]),coreGitBytes(coreRoot,nearbyAfterSHA,NEARBY_REPAIR_PROPOSAL_PATH),coreFile(coreRoot,NEARBY_REPAIR_PROPOSAL_PATH));assert.deepEqual(Object.keys(repairBaseline).sort(),Object.keys(nearbyAfter).sort());assert.deepEqual(Object.keys(nearbyAfter).filter(p=>canonical(nearbyAfter[p])!==canonical(repairBaseline[p])).sort(),NEARBY_REPAIR_PRODUCT_PATHS.filter(p=>repair.afterRepair[p]!==repair.beforeRepair[p]).sort(),'D03_EXACT_TWO_PRODUCT_DIFF');}
 if(math){const mathAfterSHA=mixed?MIXED_INLINE_BASELINE:b.sourceSHA,mathAfter=mixed?checkpointGitTree(coreRoot,MIXED_INLINE_BASELINE,roots):after;assert.equal(coreGit(coreRoot,'merge-base',MATH_RENDERING_BASELINE,mathAfterSHA),MATH_RENDERING_BASELINE,'D04_C_IS_ANCESTOR');const prior=checkpointGitTree(coreRoot,MATH_RENDERING_BASELINE,roots),changed=coreGit(coreRoot,'diff','--name-only',MATH_RENDERING_BASELINE,mathAfterSHA).split('\n').filter(Boolean).sort();assert.deepEqual(changed,[...b.git32Diff.mathRenderingChangedPaths].sort(),'D04_ACTUAL_COMPLETE_C_DIFF');assert.deepEqual(Object.keys(prior).sort(),Object.keys(mathAfter).sort());assert.deepEqual(Object.keys(mathAfter).filter(p=>canonical(mathAfter[p])!==canonical(prior[p])).sort(),NEARBY_REPAIR_PRODUCT_PATHS.filter(p=>math.afterRepair[p]!==math.beforeRepair[p]).sort(),'D04_EXACT_TWO_PRODUCT_DIFF');for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.equal(coreSHA(coreGitBytes(coreRoot,MATH_RENDERING_BASELINE,p)),math.beforeRepair[p]);validateMathRenderingProposalGitEntry(checkpointGitTree(coreRoot,mathAfterSHA,[MATH_RENDERING_PROPOSAL_PATH]),coreGitBytes(coreRoot,mathAfterSHA,MATH_RENDERING_PROPOSAL_PATH),coreFile(coreRoot,MATH_RENDERING_PROPOSAL_PATH));}
 if(mixed){
  assert.equal(coreGit(coreRoot,'merge-base',MIXED_INLINE_BASELINE,b.sourceSHA),MIXED_INLINE_BASELINE,'D05_D3_IS_ANCESTOR');
  const prior=checkpointGitTree(coreRoot,MIXED_INLINE_BASELINE,roots),changed=coreGit(coreRoot,'diff','--name-only',MIXED_INLINE_BASELINE,b.sourceSHA).split('\n').filter(Boolean).sort();
  assert.deepEqual(changed,[...b.git32Diff.mixedInlineChangedPaths].sort(),'D05_ACTUAL_COMPLETE_D3_DIFF');assert.deepEqual(Object.keys(prior).sort(),Object.keys(after).sort());
  assert.deepEqual(Object.keys(after).filter(p=>canonical(after[p])!==canonical(prior[p])).sort(),NEARBY_REPAIR_PRODUCT_PATHS.filter(p=>mixed.afterRepair[p]!==mixed.beforeRepair[p]).sort(),'D05_EXACT_TWO_PRODUCT_DIFF');
  for(const p of NEARBY_REPAIR_PRODUCT_PATHS)assert.equal(coreSHA(coreGitBytes(coreRoot,MIXED_INLINE_BASELINE,p)),mixed.beforeRepair[p]);
  validateMixedInlineProposalGitEntry(checkpointGitTree(coreRoot,b.sourceSHA,[MIXED_INLINE_PROPOSAL_PATH]),coreGitBytes(coreRoot,b.sourceSHA,MIXED_INLINE_PROPOSAL_PATH),coreFile(coreRoot,MIXED_INLINE_PROPOSAL_PATH));
  if(b.git32Diff.inlineLayoutRepair)validateInlineLayoutProposalGitEntry(checkpointGitTree(coreRoot,b.sourceSHA,[INLINE_LAYOUT_PROPOSAL_PATH]),coreGitBytes(coreRoot,b.sourceSHA,INLINE_LAYOUT_PROPOSAL_PATH),coreFile(coreRoot,INLINE_LAYOUT_PROPOSAL_PATH));
  if(b.git32Diff.exampleMarkerFontRepair){
   const proposalPath=EXAMPLE_FONT_PROPOSAL_PATH;
   const required=new Set([...NEARBY_REPAIR_PRODUCT_PATHS,proposalPath]);
   const allowed=new Set([...required,...NEARBY_CORE_PATHS]);
   assert.equal(coreGit(coreRoot,'merge-base',EXAMPLE_FONT_BASELINE,b.sourceSHA),EXAMPLE_FONT_BASELINE,'D07_REAL_D06_ANCESTOR');
   const changes=coreGit(coreRoot,'diff','--name-only',EXAMPLE_FONT_BASELINE,b.sourceSHA).split('\n').filter(Boolean);
   assert.ok(changes.every(name=>allowed.has(name))&&[...required].every(name=>changes.includes(name)),'D07_GIT_EXACT_SCOPE');
   const entries=checkpointGitTree(coreRoot,b.sourceSHA,[proposalPath]);
   assert.deepEqual(Object.keys(entries),[proposalPath]);
   assert.equal(entries[proposalPath].mode,'100644');
   const raw=coreGitBytes(coreRoot,b.sourceSHA,proposalPath);
   assert.equal(sha(raw),EXAMPLE_FONT_PROPOSAL_SHA256);
   assert.deepEqual(raw,coreFile(coreRoot,proposalPath));
  }
 }

 const program="import sys,json,importlib.abc,importlib.util,importlib.machinery;from pathlib import Path;from types import SimpleNamespace\nengine=Path(sys.argv[1])/'workflow'\nclass SourceOnly(importlib.machinery.SourceFileLoader):\n def get_code(self,fullname):return compile(Path(self.path).read_bytes(),self.path,'exec',dont_inherit=True)\nclass Finder(importlib.abc.MetaPathFinder):\n def find_spec(self,fullname,path=None,target=None):\n  if '.' not in fullname and (engine/(fullname+'.py')).is_file():\n   p=engine/(fullname+'.py');return importlib.util.spec_from_loader(fullname,SourceOnly(fullname,str(p)))\nsys.meta_path.insert(0,Finder())\nfrom definitions import DEFINITION_HASH\nfrom production import implementation_manifest\nfrom capabilities import implementation_hash\nr=Path(sys.argv[1]);print(json.dumps({'platform':sys.platform,'definitionHash':DEFINITION_HASH,'implementationHash':implementation_hash(SimpleNamespace(root=r)),'serviceFiles':implementation_manifest(r)},sort_keys=True,separators=(',',':')))";
 const computed=JSON.parse(execFileSync('python',['-I','-S','-B','-c',program,coreRoot],{cwd:coreRoot,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'},encoding:'utf8',maxBuffer:8*1024*1024}));assert.ok(['win32','linux'].includes(computed.platform));
 const services=normalizeCheckpointServiceMap(computed.serviceFiles);assert.deepEqual(services,b.serviceFiles);assert.equal(computed.implementationHash,computed.platform==='win32'?b.implementationHash:b.canonicalImplementationHash,'CHECKPOINT_REAL_PLATFORM_IMPLEMENTATION_HASH');
 const observed={coreHead:b.sourceSHA,materialHead:b.sourceSHA,treeSHA:b.treeSHA,changed,coreChanged,workflowFiles:coreInventory(coreRoot,'workflow'),serviceFiles:services,definitionHash:computed.definitionHash,implementationHash:computed.implementationHash,platform:computed.platform,coreApp:coreDeclared(coreRoot,b.appFiles),materialApp:coreDeclared(materialRoot,b.appFiles),coreSrc:coreInventory(coreRoot,'src'),corePublic:coreInventory(coreRoot,'public'),materialSrc:coreInventory(materialRoot,'src'),materialPublic:coreInventory(materialRoot,'public')};
 assert.deepEqual(coreDeclared(coreRoot,union),union,'CHECKPOINT_BYTES_CHANGED_DURING_COLLECTION');return observed;
}
export function validateCheckpointCoreObservation(observed,b){
 validateCheckpointPlatformServiceBinding(b);assert.equal(observed.coreHead,b.sourceSHA);assert.equal(observed.materialHead,b.sourceSHA);assert.equal(observed.treeSHA,b.treeSHA);assert.deepEqual(observed.changed,[...b.git32Diff.allChangedPaths].sort());assert.deepEqual(observed.coreChanged,b.git32Diff.coreChangedPaths);assert.deepEqual(observed.workflowFiles,b.workflowFiles);assert.deepEqual(observed.serviceFiles,b.serviceFiles);assert.equal(observed.definitionHash,b.definitionHash);assert.ok(['win32','linux'].includes(observed.platform));assert.equal(observed.implementationHash,observed.platform==='linux'?b.canonicalImplementationHash:b.implementationHash);
 assert.deepEqual(observed.coreApp,b.appFiles);assert.deepEqual(observed.materialApp,b.appFiles);for(const[name,prefix]of [['coreSrc','src/'],['materialSrc','src/'],['corePublic','public/'],['materialPublic','public/']])assert.deepEqual(observed[name],Object.fromEntries(Object.entries(b.appFiles).filter(([p])=>p.startsWith(prefix))));
 return{schemaVersion:'qf01-checkpoint-actual-core-binding/1',status:'PASS',sourceSHA:b.sourceSHA,coreSHA:b.sourceSHA,treeSHA:b.treeSHA,definitionHash:b.definitionHash,nativeImplementationHash:b.implementationHash,observedImplementationHash:observed.implementationHash,canonicalImplementationHash:b.canonicalImplementationHash,observedPlatform:observed.platform,platformNormalizationVerified:true,coreBindingSHA256:nativeDigest(b),workflowFiles:Object.keys(b.workflowFiles).length,serviceFiles:Object.keys(b.serviceFiles).length,appFiles:Object.keys(b.appFiles).length,publicationAuthorized:false};
}

// Retained shims compare the file object itself; semantic readers use assertContract.
export function retainedWireContract(contractPath,semanticContract){const wire=read(contractPath);assert.deepEqual(assertContract(wire),assertContract(semanticContract),'RETAINED_WIRE_SEMANTIC_CONTRACT');return wire;}
function env(){const sourceRoot=path.resolve(process.env.SOURCE_ROOT??'.'),publisherRoot=path.resolve(process.env.PUBLISHER_ROOT??path.join(path.dirname(fileURLToPath(import.meta.url)),'../..')),baselineRoot=path.resolve(process.env.BASELINE_ROOT??'../baseline-1ac'),contractPath=path.resolve(process.env.QF01_CONTRACT??path.join(publisherRoot,'tools/release/qf01-publish-contract.json')),manifestPath=path.resolve(process.env.QF01_DIST_MANIFEST??'../qf01-artifact/DIST_MANIFEST.json'),distRoot=path.resolve(process.env.DIST_ROOT??path.join(sourceRoot,'dist')),out=path.resolve(process.env.OUT??'../qf01-evidence');return{sourceRoot,publisherRoot,baselineRoot,contractPath,manifestPath,distRoot,out,contract:read(contractPath),publisherSHA:process.env.PUBLISHER_SHA};}
// CP source-CI transport. Producer paths below belong to this release job;
// proof.rawInputs paths are historical identities, never paths to open here.
import {tmpdir as cpSCITempRoot} from 'node:os';
const CP_SCI_ROLES=['artifacts','build','ledger','manifest','qa','run'];
const CP_SCI_POLICY_FIELDS=['schemaVersion','work','sourceSHA','releaseUnit','definitionHash','implementationHash','checkpointEpoch','core','methodAuthorityRef','r06','bundleEvidenceID','publisherBeforeSHA','ownerBeforeManifest','ownerAfterManifest','publisherFiles','contractSHA256','publisherRoot','technicalExecutionRoot','materialRoot','coreRoot','sourcePrefix','sourceManifest','authorityCache','branch','workflow','widths','counts','maxBuildBytes','maxQABytes','buildArtifactName','qaArtifactName','validatorSHA256'].sort();
const CP_SCI_PROOF_FIELDS=['schemaVersion','status','canRegisterSourceCI','source_sha','head_sha','runID','attempt','qaArchiveSHA256','images','reports','policySHA256','policy_work','policyRef','bundleEvidenceID','bundleSHA256','ownerCandidateSHA','work','releaseUnit','definitionHash','implementationHash','checkpointEpoch','methodAuthorityRef','r06','contractRawSHA256','materialAuthoritySHA256','rawInputs','buildArchiveSHA256','distManifestSHA256','ownerT04ResultRef','ciEvidenceRef','widths','counts','validatorSHA256'].sort();
const CP_SCI_CONTEXTS=new WeakSet();
function cpSCIRelative(value){relative(value);assert.ok(value!=='.'&&!value.includes(':')&&!/[\x00\r\n]/.test(value)&&!path.win32.isAbsolute(value),'CHECKPOINT_SOURCE_CI_SAFE_RELATIVE_IDENTITY');return value;}
function cpSCIExact(value,keys,label){assert.ok(cpPlain(value),label);assert.deepEqual(Object.keys(value).sort(),[...keys].sort(),label);}
function cpSCIActualEvidence(event,kind,work=CP_PRIMARY){assert.equal(event.kind,'evidence');assert.equal(event.work,work);const p=event.payload;cpSCIExact(p,['id','kind','data','source_ref','verification_level'],'CHECKPOINT_SOURCE_CI_ACTUAL_EVIDENCE_FIELDS');assert.equal(p.kind,kind);assert.ok(typeof p.id==='string'&&p.id.trim()===p.id&&p.id.length);assert.equal(event.id,'evidence-'+p.id);assert.ok(typeof p.source_ref==='string'&&p.source_ref.trim());assert.ok(['local_execution','tool_result_transcribed'].includes(p.verification_level),'CHECKPOINT_SOURCE_CI_REAL_EVIDENCE_LEVEL');return p;}
function cpSCIRawRows(rows){cpSCIExact(rows,CP_SCI_ROLES,'CHECKPOINT_SOURCE_CI_EXACT_SIX_RAW_INPUTS');for(const row of Object.values(rows)){cpSCIExact(row,['path','sha256'],'CHECKPOINT_SOURCE_CI_RAW_FIELDS');cpSCIRelative(row.path);cpHash(row.sha256);}assert.equal(new Set(Object.values(rows).map(r=>r.path)).size,6,'CHECKPOINT_SOURCE_CI_DISTINCT_RAW_PATHS');}
function cpSCIPositive(value,label){assert.ok(Number.isSafeInteger(value)&&value>0,label);}
function cpSCIRead(filename,limit){assert.equal(typeof filename,'string');const absolute=path.resolve(filename);let cursor=absolute;for(;;){const stat=fs.lstatSync(cursor);assert.ok(!stat.isSymbolicLink(),'CHECKPOINT_SOURCE_CI_NO_INPUT_LINK');if(cursor===absolute){assert.ok(stat.isFile());assert.ok(stat.size<=limit);}const parent=path.dirname(cursor);if(parent===cursor)break;cursor=parent;}assert.equal(fs.realpathSync.native(absolute).toLowerCase(),absolute.toLowerCase(),'CHECKPOINT_SOURCE_CI_NO_INPUT_ALIAS');return fs.readFileSync(absolute);}
function cpSCITree(root){const result={};const visit=(directory,prefix='')=>{assert.ok(fs.lstatSync(directory).isDirectory()&&!fs.lstatSync(directory).isSymbolicLink());for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const name=prefix+entry.name;cpSCIRelative(name);const filename=path.join(directory,entry.name),stat=fs.lstatSync(filename);assert.ok(!stat.isSymbolicLink(),'CHECKPOINT_SOURCE_CI_NO_QA_LINK');if(stat.isDirectory())visit(filename,name+'/');else{assert.ok(stat.isFile());result[name]=sha(fs.readFileSync(filename));}}};visit(path.resolve(root));return result;}
function cpSCIArchive(filename,maxBytes){
 const program=`import sys,json,zipfile,stat,pathlib,hashlib,math\ndef pairs(items):\n d={}\n for k,v in items:\n  assert k not in d, 'CHECKPOINT_SOURCE_CI_DUPLICATE_JSON_KEY';d[k]=v\n return d\ndef bad(s):raise ValueError('CHECKPOINT_SOURCE_CI_NONFINITE_JSON')\ndef valid(v):\n if isinstance(v,str):v.encode('utf-8','strict')\n elif isinstance(v,float):assert math.isfinite(v), 'CHECKPOINT_SOURCE_CI_NONFINITE_JSON'\n elif isinstance(v,dict):\n  for k,x in v.items():valid(k);valid(x)\n elif isinstance(v,list):\n  for x in v:valid(x)\np=sys.argv[1];maximum=int(sys.argv[2]);actual={};folded=set();files=set();total=0\nwith zipfile.ZipFile(p) as z:\n assert len(z.infolist())<=100000, 'CHECKPOINT_SOURCE_CI_ZIP_ENTRY_LIMIT'\n for i in z.infolist():\n  n=i.filename;q=pathlib.PurePosixPath(n);mode=i.external_attr>>16\n  assert n and n.rstrip('/')==q.as_posix() and not q.is_absolute() and '..' not in q.parts and chr(92) not in n and ':' not in n and all(c not in n for c in ('\\x00','\\r','\\n')), 'CHECKPOINT_SOURCE_CI_ZIP_PATH'\n  f=n.rstrip('/').casefold();assert f not in folded, 'CHECKPOINT_SOURCE_CI_ZIP_CASE_COLLISION';folded.add(f)\n  assert not stat.S_ISLNK(mode) and (stat.S_IFMT(mode) in (0,stat.S_IFREG,stat.S_IFDIR)), 'CHECKPOINT_SOURCE_CI_ZIP_TYPE'\n  if not i.is_dir():\n   total+=i.file_size;assert total<=maximum, 'CHECKPOINT_SOURCE_CI_ZIP_EXPANDED_LIMIT';files.add(f);raw=z.read(i);assert len(raw)==i.file_size;actual[n]=hashlib.sha256(raw).hexdigest()\n   if n.endswith('.json'):valid(json.loads(raw.decode('utf-8'),object_pairs_hook=pairs,parse_constant=bad))\n for n in folded:\n  assert not any(str(p) in files for p in pathlib.PurePosixPath(n).parents if str(p)!='.'), 'CHECKPOINT_SOURCE_CI_ZIP_FILE_ANCESTOR'\nprint(json.dumps({'files':actual,'expandedBytes':total},sort_keys=True,separators=(',',':')))`;
 return JSON.parse(execFileSync('python',['-I','-S','-B','-c',program,filename,String(maxBytes)],{encoding:'utf8',maxBuffer:16*1024*1024,windowsHide:true}));
}
function cpSCIValidatorSHA(coreRoot){const program="import ast,sys,hashlib;from pathlib import Path\nt=ast.parse((Path(sys.argv[1])/'workflow/adapters.py').read_bytes());v=[ast.literal_eval(n.value) for n in t.body if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='_SOURCE_CI_CHECKPOINT_VALIDATOR_JS' for x in n.targets)];assert len(v)==1 and isinstance(v[0],str);print(hashlib.sha256(v[0].encode('utf-8')).hexdigest())";const result=execFileSync('python',['-I','-S','-B','-c',program,coreRoot],{encoding:'utf8',windowsHide:true}).trim();cpHash(result);return result;}
function cpSCIProducerCheckout(publisherRoot,publisherSHA,c,files,deployment){
 verifyPublisherTree(publisherRoot,c);assert.equal(coreGit(publisherRoot,'rev-parse','HEAD'),publisherSHA,'CHECKPOINT_SOURCE_CI_PUBLISHER_ACTUAL_HEAD');assert.equal(coreGit(publisherRoot,'rev-parse',publisherSHA+'^'),c.producerBaseSHA,'CHECKPOINT_SOURCE_CI_PUBLISHER_ACTUAL_PARENT');const remote=coreGit(publisherRoot,'remote','get-url','origin');assert.ok(['https://github.com/rrikunagasige-dot/kyotsu-step-web','https://github.com/rrikunagasige-dot/kyotsu-step-web.git','git@github.com:rrikunagasige-dot/kyotsu-step-web.git'].includes(remote),'CHECKPOINT_SOURCE_CI_PUBLISHER_ACTUAL_REPOSITORY');const tree=checkpointGitTree(publisherRoot,publisherSHA,CP_TECHNICAL_PATHS);assert.deepEqual(Object.keys(tree).sort(),CP_TECHNICAL_PATHS);for(const name of CP_TECHNICAL_PATHS){assert.equal(tree[name].mode,'100644','CHECKPOINT_SOURCE_CI_REGULAR_PUBLISHER_GIT_ENTRY');assert.equal(coreSHA(coreGitBytes(publisherRoot,publisherSHA,name)),files[name]);assert.equal(coreSHA(coreFile(publisherRoot,name)),files[name]);}
 const modules=['qf01-publish-check.mjs','qf01-browser.mjs','qf01-retained-adapters.mjs'];
 const moduleRoot=path.dirname(fileURLToPath(import.meta.url));
 let executedFiles=files;
 if(deployment){
  const checkout=g3DeploymentCheckouts.get(deployment);
  assert.ok(checkout,'G3_VERIFIED_DEPLOYMENT_CONTEXT_REQUIRED');
  assert.equal(deployment.publisherSHA,publisherSHA,'G3_CHECKOUT_PRODUCER_BINDING');
  assert.equal(fs.realpathSync(path.resolve(moduleRoot,'../..')),checkout.root,'G3_EXECUTED_DEPLOYMENT_CHECKOUT');
  executedFiles=checkout.files;
 }
 for(const name of modules)assert.equal(sha(fs.readFileSync(path.join(moduleRoot,name))),executedFiles['tools/release/'+name],'CHECKPOINT_SOURCE_CI_EXECUTED_PUBLISHER_MODULE_BYTES');
}
function collectCheckpointSourceCIProducerWithQARoot({contract:c,contractPath,coreRoot,materialRoot,publisherRoot,distRoot,qaRoot,runPath,artifactsPath,ledgerPath,manifestPath,buildArchive,qaArchive,publisherSHA,runID,attempt,deployment}){
 assertCheckpointContract(c);validateCheckpointBuildAuthority(c);assert.match(publisherSHA??'',/^[a-f0-9]{40}$/);cpSCIPositive(Number(runID),'CHECKPOINT_SOURCE_CI_RUN');cpSCIPositive(Number(attempt),'CHECKPOINT_SOURCE_CI_ATTEMPT');
 const locations={run:runPath,artifacts:artifactsPath,ledger:ledgerPath,manifest:manifestPath,build:buildArchive,qa:qaArchive},raw={};for(const[k,p]of Object.entries(locations))raw[k]=cpSCIRead(p,k==='build'?100000000:k==='qa'?600000000:8000000);
 const contractRaw=cpSCIRead(contractPath,8000000);assert.ok(contractRaw.equals(Buffer.from(contractRaw.toString('utf8'),'utf8')),'CHECKPOINT_SOURCE_CI_CONTRACT_STRICT_UTF8');assert.deepEqual(parseNearbyJSON(contractRaw.toString('utf8')),c,'CHECKPOINT_SOURCE_CI_ACTUAL_CONTRACT_RAW');
 const decode=role=>{const text=raw[role].toString('utf8');assert.ok(raw[role].equals(Buffer.from(text,'utf8')),'CHECKPOINT_SOURCE_CI_RAW_STRICT_UTF8');const value=parseNearbyJSON(text);cpData(value);return value;},run=decode('run'),artifacts=decode('artifacts'),ledger=decode('ledger'),manifest=decode('manifest');
 assert.deepEqual({id:run.repository?.id,full_name:run.repository?.full_name},{id:1391122224,full_name:'rrikunagasige-dot/kyotsu-step-web'});
 cpSCIProducerCheckout(publisherRoot,publisherSHA,c,manifest.publisherFiles,deployment);const coreProof=verifyCoreBinding({coreRoot,materialRoot,contract:c});verifyDist({distRoot,manifest,contract:c,contractRaw,publisherSHA,publisherRoot});
 validateRevision3Producer({run,artifacts:artifacts.artifacts,ledger,manifest,contract:c,manifestRaw:raw.manifest,publisherSHA,expectedRunID:runID,expectedAttempt:attempt});
 const buildObserved=cpSCIArchive(buildArchive,200000000),qaObserved=cpSCIArchive(qaArchive,1500000000),buildFiles=buildObserved.files,qaFiles=qaObserved.files,expectedBuild={...Object.fromEntries(Object.entries(manifest.files).map(([p,h])=>['material/dist/'+p,h])),'sealed/DIST_MANIFEST.json':sha(raw.manifest)};assert.deepEqual(buildFiles,expectedBuild,'CHECKPOINT_SOURCE_CI_EXACT_BUILD_ARCHIVE');assert.deepEqual(cpSCITree(qaRoot),qaFiles,'CHECKPOINT_SOURCE_CI_QA_TREE_IS_ACTUAL_ARCHIVE');
 for(const role of ['build','qa']){const projected=ledger[role+'Artifact'];cpSCIPositive(projected.id,'CHECKPOINT_SOURCE_CI_ARTIFACT_ID');cpSCIExact(projected,['id','name','digest'],'CHECKPOINT_SOURCE_CI_ARTIFACT_PROJECTION');const matches=artifacts.artifacts.filter(a=>a.id===projected.id);assert.equal(matches.length,1);const a=matches[0];assert.equal(a.digest,'sha256:'+sha(raw[role]));assert.equal(a.size_in_bytes,raw[role].length);for(const key of ['repository_id','head_repository_id'])assert.equal(a.workflow_run[key],1391122224);assert.equal(a.workflow_run.head_branch,c.producerBranch);}
 const images={};const references=(value,prefix)=>{if(Array.isArray(value)){for(const v of value)references(v,prefix);}else if(cpPlain(value)){if(Object.hasOwn(value,'file')&&Object.hasOwn(value,'sha256')){const name=prefix+cpSCIRelative(value.file);cpHash(value.sha256);assert.equal(qaFiles[name],value.sha256,'CHECKPOINT_SOURCE_CI_REFERENCED_QA_BYTES');if(name.endsWith('.png')){const bytes=fs.readFileSync(path.join(qaRoot,name));assert.ok(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));images[name]=value.sha256;}}for(const v of Object.values(value))references(v,prefix);}};
 for(const width of c.expectedWidths){const prefix=String(width)+'/',receiptRaw=fs.readFileSync(path.join(qaRoot,prefix,'QA_RECEIPT.json')),receipt=parseNearbyJSON(receiptRaw.toString('utf8'));assert.deepEqual(receipt,ledger.receipts.find(r=>r.width===width));assert.equal(sha(receiptRaw),ledger.receiptFiles[width]);const qfRoot=path.join(qaRoot,prefix,'qf01-qa/qf01'),retainedRoot=path.join(qaRoot,prefix,'qf01-qa/w051-width'),qfRaw=fs.readFileSync(path.join(qfRoot,'REPORT.json')),retainedRaw=fs.readFileSync(path.join(retainedRoot,'REPORT.json')),qf=parseNearbyJSON(qfRaw.toString('utf8')),retained=parseNearbyJSON(retainedRaw.toString('utf8'));assert.equal(sha(qfRaw),receipt.reportHashes.qf);assert.equal(sha(retainedRaw),receipt.reportHashes.retained);validateRevision3QA({qf,retained,width,manifest,contract:c,qfRoot,retainedRoot,sourceRoot:materialRoot,captureRunID:runID,captureAttempt:attempt});for(const[k,v]of [['qf',qf],['retained',retained]]){assert.equal(v.sourceSHA,c.sourceSHA);assert.equal(v.states.length,k==='qf'?179:2111);assert.equal(v.images.length,k==='qf'?179:43);references(v,prefix+'qf01-qa/'+(k==='qf'?'qf01':'w051-width')+'/');}}
 assert.ok(Object.keys(images).length,'CHECKPOINT_SOURCE_CI_REAL_QA_IMAGES');
 const context={publisherSHA,runID:Number(runID),attempt:Number(attempt),contractRawSHA256:sha(contractRaw),materialAuthoritySHA256:nativeDigest(c.currentNativeAuthority),rawHashes:Object.fromEntries(Object.entries(raw).map(([k,b])=>[k,sha(b)])),rawBytes:Object.fromEntries(Object.entries(raw).map(([k,b])=>[k,b.length])),archiveExpandedBytes:{build:buildObserved.expandedBytes,qa:qaObserved.expandedBytes},run,ledger,manifest,images,reports:8,coreProof,validatorSHA256:cpSCIValidatorSHA(coreRoot),publisherFiles:manifest.publisherFiles,buildArtifactName:ledger.buildArtifact.name,qaArtifactName:ledger.qaArtifact.name};
 for(const[k,p]of Object.entries(locations))assert.equal(sha(cpSCIRead(p,k==='build'?100000000:k==='qa'?600000000:8000000)),context.rawHashes[k],'CHECKPOINT_SOURCE_CI_INPUT_CHANGED');assert.equal(sha(cpSCIRead(contractPath,8000000)),context.contractRawSHA256);verifyCoreBinding({coreRoot,materialRoot,contract:c});verifyDist({distRoot,manifest,contract:c,contractRaw,publisherSHA,publisherRoot});assert.deepEqual(cpSCITree(qaRoot),qaFiles,'CHECKPOINT_SOURCE_CI_QA_CHANGED');cpSCIProducerCheckout(publisherRoot,publisherSHA,c,manifest.publisherFiles,deployment);
 // Private branding prevents a caller from replacing archive/QA validation with
 // an object bearing status:'PASS'. Nested structures must also remain sealed.
 const freeze=value=>{if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;};freeze(context);CP_SCI_CONTEXTS.add(context);return context;
}
function cpSCIEvent(events,work,kind,id,beforeSeq){const matches=events.filter(e=>e.work===work&&e.kind===kind&&e.payload.id===id&&e.seq<beforeSeq);assert.equal(matches.length,1,'CHECKPOINT_SOURCE_CI_ACTUAL_UNIQUE_EVENT');return matches[0];}
function cpSCIStateReady(s){assert.equal(s.paused,false);for(const p of Object.values(s.patches??{}))assert.ok(p.completed,'CHECKPOINT_SOURCE_CI_UNFINISHED_PATCH');for(const p of Object.values(s.external??{}))assert.ok(p.outcome,'CHECKPOINT_SOURCE_CI_UNFINISHED_EXTERNAL');}
function checkCheckpointSourceCIProof({event,frame,replayed:r,contract:c,producer:o,bundles,usedBundles}){
 const s=frame.state,owner=frame.technicalStates[CHECKPOINT_PUBLISHER_WORK],p=cpSCIActualEvidence(event,'source_ci'),d=p.data;assert.equal(event.work,CP_PRIMARY);assert.equal(p.kind,'source_ci');assert.notEqual(p.verification_level,'simulation');cpSCIExact(d,CP_SCI_PROOF_FIELDS,'CHECKPOINT_SOURCE_CI_PROOF_FIELDS');assert.equal(d.schemaVersion,'qf01-checkpoint-source-ci-proof/1');assert.equal(d.status,'PASS_SOURCE_BACKED_CI_BUNDLE');assert.equal(d.canRegisterSourceCI,true);assert.ok(owner,'CHECKPOINT_SOURCE_CI_ACTUAL_PUBLISHER_STATE');cpSCIStateReady(s);cpSCIStateReady(owner);
 const policy=owner.plan.proposal.sourceCIPolicy;cpSCIExact(policy,CP_SCI_POLICY_FIELDS,'CHECKPOINT_SOURCE_CI_STATIC_POLICY_FIELDS');assert.equal(policy.schemaVersion,'qf01-checkpoint-source-ci-policy/1');const policyHash=nativeDigest(policy);assert.equal(owner.plan.proposal.sourceCIPolicySHA256,policyHash);assert.equal(d.policySHA256,policyHash);assert.equal(d.policyRef,policyHash);assert.equal(d.policy_work,CHECKPOINT_PUBLISHER_WORK);
 assert.equal(s.candidate_sha,c.sourceSHA);assert.equal(d.source_sha,c.sourceSHA);assert.equal(policy.sourceSHA,c.sourceSHA);assert.equal(d.work,CP_PRIMARY);assert.equal(policy.work,CP_PRIMARY);assert.equal(policy.releaseUnit,CURRENT_UNIT);assert.equal(d.releaseUnit,CURRENT_UNIT);assert.equal(s.release_versions[CURRENT_UNIT],c.sourceSHA);
 assert.equal(d.definitionHash,c.checkpointAuthority.core.definitionHash);assert.equal(d.definitionHash,s.definition_hash);assert.equal(d.definitionHash,owner.definition_hash);assert.equal(policy.definitionHash,d.definitionHash);assert.deepEqual(policy.core,frame.activeCore);assert.equal(frame.activeCore.definitionHash,d.definitionHash);assert.equal(d.implementationHash,c.checkpointAuthority.core.implementationHash);assert.equal(policy.implementationHash,d.implementationHash);assert.equal(frame.activeImplementationHash,d.implementationHash);assert.equal(d.checkpointEpoch,frame.checkpointEpoch);assert.equal(policy.checkpointEpoch,d.checkpointEpoch);assert.equal(d.methodAuthorityRef,s.informed_review_method?.authorityRef);assert.equal(d.methodAuthorityRef,r.state.informed_review_method?.authorityRef);assert.equal(d.checkpointEpoch,r.checkpointEpoch);assert.deepEqual(frame.activeCore,r.activeCore);assert.ok(s.informed_review_method&&!s.informed_review_method.revoked);assert.equal(policy.methodAuthorityRef,d.methodAuthorityRef);
 assert.equal(d.ownerCandidateSHA,o.publisherSHA);assert.equal(d.head_sha,o.publisherSHA);assert.equal(owner.candidate_sha,o.publisherSHA);assert.equal(d.runID,o.runID);assert.equal(d.attempt,o.attempt);cpSCIPositive(d.runID);cpSCIPositive(d.attempt);assert.equal(policy.publisherBeforeSHA,c.publisherBaseSHA);assert.deepEqual(policy.ownerBeforeManifest,c.technicalBeforeFiles);assert.deepEqual(policy.ownerAfterManifest,o.publisherFiles);assert.deepEqual(policy.publisherFiles,o.publisherFiles);assert.deepEqual(owner.candidate_manifest,o.publisherFiles);if(owner.plan.proposal.publisherRevision!=null){assert.equal(owner.plan.proposal.publisherRevision.predecessorCandidateSHA,c.publisherBaseSHA);assert.deepEqual(owner.plan.proposal.sourceCIPolicy.ownerBeforeManifest,c.technicalBeforeFiles);}else{assert.equal(owner.plan.source_sha,c.publisherBaseSHA);assert.deepEqual(owner.plan.source_manifest,c.technicalBeforeFiles);}assert.equal(owner.plan.parent_work,CP_PRIMARY);assert.equal(owner.plan.profile,'technical');assert.equal(owner.plan.command,'GOVERNANCE');assert.ok(!owner.plan.workflow_version&&!owner.plan.simulation);assert.deepEqual([...owner.plan.scope.paths].sort(),CP_TECHNICAL_PATHS);assert.equal(owner.plan.scope.paths.length,7);assert.deepEqual(owner.plan.rules,s.plan.rules);
 assert.equal(d.contractRawSHA256,o.contractRawSHA256);assert.equal(policy.contractSHA256,o.contractRawSHA256);assert.equal(d.materialAuthoritySHA256,o.materialAuthoritySHA256);assert.equal(d.validatorSHA256,o.validatorSHA256);assert.equal(policy.validatorSHA256,o.validatorSHA256);assert.equal(policy.workflow,'.github/workflows/qf01-publisher-g3.yml');assert.equal(policy.branch,c.producerBranch);assert.deepEqual(policy.widths,[320,390,430,1440]);assert.deepEqual(d.widths,policy.widths);assert.deepEqual(policy.counts,{qfStates:179,qfImages:179,retainedStates:2111,retainedImages:43});assert.deepEqual(d.counts,policy.counts);assert.equal(policy.buildArtifactName,o.buildArtifactName);assert.equal(policy.qaArtifactName,o.qaArtifactName);assert.ok(Number.isSafeInteger(policy.maxBuildBytes)&&policy.maxBuildBytes>0&&policy.maxBuildBytes<=200000000);assert.ok(Number.isSafeInteger(policy.maxQABytes)&&policy.maxQABytes>0&&policy.maxQABytes<=1500000000);assert.ok(o.archiveExpandedBytes.build<=policy.maxBuildBytes&&o.archiveExpandedBytes.qa<=policy.maxQABytes,'CHECKPOINT_SOURCE_CI_POLICY_ARCHIVE_LIMIT');
 for(const key of ['publisherRoot','technicalExecutionRoot','materialRoot','coreRoot'])if(policy[key]!=='.')cpSCIRelative(policy[key]);assert.equal(policy.coreRoot,'.','CHECKPOINT_SOURCE_CI_CURRENT_CORE_ROOT');assert.equal(policy.materialRoot,'.','CHECKPOINT_SOURCE_CI_CURRENT_MATERIAL_ROOT');assert.equal(policy.sourcePrefix,'','CHECKPOINT_SOURCE_CI_PRIMARY_SOURCE_ROOT');const sourceManifest={};for(const key of ['currentSourceFiles','currentPublicFiles','buildConfigFiles'])for(const[p,h]of Object.entries(c[key])){cpSCIRelative(p);assert.ok(!Object.hasOwn(sourceManifest,p)||sourceManifest[p]===h);sourceManifest[p]=h;}if(owner.plan.proposal.publisherRevision==null)assert.deepEqual(policy.sourceManifest,sourceManifest);else verifyG3SourceInventories({app:sourceManifest,core:c.checkpointAuthority.core,material:c.currentNativeAuthority.candidateManifest,policy:policy.sourceManifest});cpSCIExact(policy.authorityCache,['path','sha256']);cpSCIRelative(policy.authorityCache.path);cpHash(policy.authorityCache.sha256);assert.equal(policy.authorityCache.sha256,c.checkpointAuthority.currentExport.descriptor.blobSHA256);
 cpSCIExact(d.r06,['node','resultRef','proofRef','compileInputRef','compileOutputRef'],'CHECKPOINT_SOURCE_CI_R06_FIELDS');assert.deepEqual(policy.r06,d.r06);assert.equal(d.r06.node,'R06_PATCH@'+CURRENT_BLOCK);const result=s.results[d.r06.node];assert.equal(result?.artifact,d.r06.resultRef);assert.equal(result.verdict,'PASS');assert.deepEqual(result,r.state.results[d.r06.node],'CHECKPOINT_SOURCE_CI_SAME_CURRENT_R06');const resultBody=r.get(result.artifact),proof=r.get(d.r06.proofRef);assert.equal(resultBody.verdict,'PASS');assert.equal(resultBody.checkpoint_candidate_proof_ref,d.r06.proofRef);for(const key of ['compileInputRef','compileOutputRef']){assert.equal(proof[key],d.r06[key]);assert.equal(nativeDigest(r.get(d.r06[key])),d.r06[key]);}assert.equal(proof.work,CP_PRIMARY);assert.equal(proof.candidateSHA,c.sourceSHA);assert.equal(proof.checkpointEpoch,d.checkpointEpoch);assert.equal(proof.reviewMethodAuthorityRef,d.methodAuthorityRef);assert.deepEqual(proof.core,frame.activeCore);assert.equal(proof.implementationHash,d.implementationHash);const reconciled=r.events.filter(e=>e.work===CP_PRIMARY&&e.kind==='checkpoint_candidate_reconciled'&&e.payload.proofRef===d.r06.proofRef);assert.equal(reconciled.length,1);assert.ok(reconciled[0].seq<event.seq);assert.equal(reconciled[0].previous,proof.ledgerHead);
 // Re-run the actual publisher history, including current T02 and patch guards,
 // at the source_ci event's prefix. No future T04 can certify an earlier proof.
 let technical;if(owner.plan.proposal.publisherRevision!=null)technical=publisherCurrentTechnical(r,c,o.publisherFiles,{publisherSHA:o.publisherSHA,producerRunID:o.runID,producerAttempt:o.attempt,beforeSeq:event.seq});else{technical={state:null,publisherSHA:o.publisherSHA,producerRunID:o.runID,producerAttempt:o.attempt,patchIntentCount:0,patchAppliedCount:0};for(const e of r.events)if(e.seq<event.seq&&e.work===CHECKPOINT_PUBLISHER_WORK)replayTechnical(e,technical,r.get,c,o.publisherFiles,r);}assert.ok(technical.approval&&technical.patchIntentCount===1&&technical.patchAppliedCount===1);for(const key of Object.keys(technical.state))assert.deepEqual(technical.state[key],owner[key],'CHECKPOINT_SOURCE_CI_ACTUAL_TECHNICAL_PREFIX '+key);
 for(const id of ['S00_RECOVER','S01_ROUTE','T01_ANALYSIS','T02_APPROVAL','T03_BUILD','T04_VERIFY']){const n=technicalNodes()[id],row=owner.results[id];assert.equal(row?.verdict,'PASS');assert.equal(row.input_hash,technicalInput(owner,n,{checkpoint:true}));assert.equal(r.get(row.artifact).verdict,'PASS');const events=r.events.filter(e=>e.work===CHECKPOINT_PUBLISHER_WORK&&e.kind==='result'&&e.payload.node===id&&e.seq<event.seq);assert.ok(events.length);assert.deepEqual(events.at(-1).payload,row);}
 assert.equal(d.ownerT04ResultRef,owner.results.T04_VERIFY.artifact);const ci=owner.evidence[d.ciEvidenceRef],t04=r.get(d.ownerT04ResultRef);assert.ok(t04.evidence_refs.includes(d.ciEvidenceRef));assert.equal(ci?.kind,'ci');assert.notEqual(ci.verification_level,'simulation');const ciEvent=cpSCIEvent(r.events,CHECKPOINT_PUBLISHER_WORK,'evidence',d.ciEvidenceRef,event.seq);cpSCIActualEvidence(ciEvent,'ci',CHECKPOINT_PUBLISHER_WORK);assert.deepEqual(ciEvent.payload,ci);const t04Event=r.events.filter(e=>e.work===CHECKPOINT_PUBLISHER_WORK&&e.kind==='result'&&e.payload.artifact===d.ownerT04ResultRef&&e.seq<event.seq);assert.equal(t04Event.length,1);assert.ok(ciEvent.seq<t04Event[0].seq);for(const[k,v]of Object.entries({id:o.runID,run_attempt:o.attempt,head_sha:o.publisherSHA,status:'completed',conclusion:'success',event:'push',path:policy.workflow,head_branch:policy.branch}))assert.equal(ci.data[k],v);assert.equal(ci.data.html_url,'https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/'+o.runID);
 assert.equal(d.bundleEvidenceID,policy.bundleEvidenceID);const bundleEvidence=s.evidence[d.bundleEvidenceID],bundleEvent=cpSCIEvent(r.events,CP_PRIMARY,'evidence',d.bundleEvidenceID,event.seq);cpSCIActualEvidence(bundleEvent,'file');assert.deepEqual(bundleEvent.payload,bundleEvidence);assert.equal(bundleEvidence.kind,'file');assert.notEqual(bundleEvidence.verification_level,'simulation');const bd=bundleEvidence.data;for(const[k,v]of Object.entries({source_sha:c.sourceSHA,definitionHash:d.definitionHash,implementationHash:d.implementationHash,checkpointEpoch:d.checkpointEpoch}))assert.equal(bd[k],v);cpSCIRelative(bd.path);assert.equal(bd.sha256,d.bundleSHA256);const transport=bundles[bd.path];cpSCIExact(transport,['rawUTF8','sha256'],'CHECKPOINT_SOURCE_CI_ACTUAL_BUNDLE_TRANSPORT');assert.equal(typeof transport.rawUTF8,'string');assert.ok(Buffer.byteLength(transport.rawUTF8)<=1048576);assert.equal(Buffer.from(transport.rawUTF8,'utf8').toString('utf8'),transport.rawUTF8,'CHECKPOINT_SOURCE_CI_BUNDLE_STRICT_UTF8');assert.equal(sha(Buffer.from(transport.rawUTF8,'utf8')),bd.sha256);assert.equal(transport.sha256,bd.sha256);usedBundles.add(bd.path);const bundle=parseNearbyJSON(transport.rawUTF8);cpSCIExact(bundle,['schemaVersion','work','sourceSHA','definitionHash','implementationHash','checkpointEpoch','producerSHA','ciEvidenceRef','inputs'],'CHECKPOINT_SOURCE_CI_BUNDLE_FIELDS');assert.equal(bundle.schemaVersion,'qf01-checkpoint-source-ci-inputs/1');for(const[k,v]of Object.entries({work:CP_PRIMARY,sourceSHA:c.sourceSHA,definitionHash:d.definitionHash,implementationHash:d.implementationHash,checkpointEpoch:d.checkpointEpoch,producerSHA:o.publisherSHA,ciEvidenceRef:d.ciEvidenceRef}))assert.equal(bundle[k],v);cpSCIRawRows(bundle.inputs);assert.deepEqual(d.rawInputs,bundle.inputs);for(const role of CP_SCI_ROLES)assert.equal(d.rawInputs[role].sha256,o.rawHashes[role],'CHECKPOINT_SOURCE_CI_DOWNLOADED_RAW_'+role);assert.equal(d.buildArchiveSHA256,o.rawHashes.build);assert.equal(d.qaArchiveSHA256,o.rawHashes.qa);assert.equal(d.distManifestSHA256,o.rawHashes.manifest);assert.deepEqual(d.images,o.images);assert.equal(d.reports,8);return d;
}
// Pure mapping guards. They do not accept an event, approve a source-CI proof,
// or replace the branded archive/core context required by the transport entry.
export function validateCheckpointSourceCICaptureData({event,source,producer,sourceSHA}){
 const p=cpSCIActualEvidence(event,'capture'),d=p.data;assert.notEqual(p.verification_level,'simulation');cpSCIExact(d,['ci_ref','source_ci_ref','source_sha','producer_head_sha','artifact_sha256','files','image_entries'],'CHECKPOINT_SOURCE_CI_CAPTURE_FIELDS');assert.ok(source&&source.event.seq<event.seq,'CHECKPOINT_SOURCE_CI_CAPTURE_ACTUAL_PRECEDING_PROOF');assert.equal(source.event.work,CP_PRIMARY);assert.equal(source.event.payload.kind,'source_ci');assert.equal(source.event.payload.id,d.source_ci_ref);assert.deepEqual(source.event.payload.data,source.proof);assert.equal(source.proof.schemaVersion,'qf01-checkpoint-source-ci-proof/1');assert.equal(source.proof.source_sha,sourceSHA);assert.equal(source.proof.head_sha,producer.publisherSHA);assert.equal(d.ci_ref,d.source_ci_ref);assert.equal(d.source_sha,sourceSHA);assert.equal(d.producer_head_sha,producer.publisherSHA);assert.equal(d.artifact_sha256,producer.rawHashes.qa);assert.ok(cpPlain(d.files)&&Object.keys(d.files).length);assert.ok(cpPlain(d.image_entries));assert.deepEqual(Object.keys(d.files).sort(),Object.keys(d.image_entries).sort());for(const[name,h]of Object.entries(d.files)){cpSCIRelative(name);const entry=cpSCIRelative(d.image_entries[name]);assert.ok(entry.endsWith('.png'));cpHash(h);assert.equal(source.proof.images[entry],h,'CHECKPOINT_SOURCE_CI_CAPTURE_ACTUAL_ARCHIVE_IMAGE');assert.equal(producer.images[entry],h);}return d;
}
export function validateCheckpointSourceCIScreenshotData({event,capture,producer,sourceSHA}){
 const p=cpSCIActualEvidence(event,'screenshot'),d=p.data;cpSCIExact(d,['path','sha256','capture_ref','source_sha'],'CHECKPOINT_SOURCE_CI_SCREENSHOT_FIELDS');assert.ok(capture&&capture.event.seq<event.seq,'CHECKPOINT_SOURCE_CI_SCREENSHOT_ACTUAL_CAPTURE');assert.equal(capture.event.work,CP_PRIMARY);assert.equal(capture.event.payload.kind,'capture');assert.equal(capture.event.payload.id,d.capture_ref);assert.deepEqual(capture.event.payload.data,capture.data);assert.notEqual(p.verification_level,'simulation');assert.equal(d.source_sha,sourceSHA);assert.equal(capture.data.source_sha,sourceSHA);assert.equal(capture.data.producer_head_sha,producer.publisherSHA);cpSCIRelative(d.path);cpHash(d.sha256);assert.equal(capture.data.files[d.path],d.sha256,'CHECKPOINT_SOURCE_CI_SCREENSHOT_CAPTURE_BYTES');assert.equal(producer.images[capture.data.image_entries[d.path]],d.sha256);return d;
}
export function validateCheckpointSourceCITransport({replayed:r,contract:c,producer}){
 assertCheckpointContract(c);assert.ok(CP_SCI_CONTEXTS.has(producer),'CHECKPOINT_SOURCE_CI_ACTUAL_PRODUCER_CONTEXT_REQUIRED');assert.equal(producer.publisherSHA,producer.manifest.publisherSHA);const after=c.checkpointAuthority.currentExport.anchor.events,bundles=r.sourceCIBundles??{};assert.ok(cpPlain(bundles));const usedBundles=new Set(),proofs=new Map(),captures=new Map();
 for(const event of r.events){if(event.work!==CP_PRIMARY||event.kind!=='evidence'||event.seq<=after)continue;const p=event.payload,frame=r.evidenceFrames.get(event.hash);if(p.kind==='source_ci'){assert.ok(frame,'CHECKPOINT_SOURCE_CI_ACTUAL_EVIDENCE_FRAME');const proof=checkCheckpointSourceCIProof({event,frame,replayed:r,contract:c,producer,bundles,usedBundles});proofs.set(p.id,{event,proof});}else if(p.kind==='capture'){const source=proofs.get(p.data.source_ci_ref),d=validateCheckpointSourceCICaptureData({event,source,producer,sourceSHA:c.sourceSHA});captures.set(p.id,{event,data:d});}else if(p.kind==='screenshot'){validateCheckpointSourceCIScreenshotData({event,capture:captures.get(p.data.capture_ref),producer,sourceSHA:c.sourceSHA});}else if(p.kind==='local_capture')assert.fail('CHECKPOINT_QF_LOCAL_CAPTURE_REMAINS_UNSUPPORTED');}
 assert.ok(proofs.size&&captures.size,'CHECKPOINT_SOURCE_CI_CURRENT_PROOF_AND_CAPTURE_REQUIRED');assert.deepEqual(Object.keys(bundles).sort(),[...usedBundles].sort(),'CHECKPOINT_SOURCE_CI_NO_UNUSED_BUNDLE_TRANSPORT');return{sourceCIProofs:proofs.size,captures:captures.size,rawInputsRevalidated:6,sourceSHA:c.sourceSHA,publisherSHA:producer.publisherSHA,userAcceptance:false};
}


export function collectCheckpointSourceCIProducer(options){
 assertCheckpointContract(options.contract);
 if(options.qaRoot)return collectCheckpointSourceCIProducerWithQARoot(options);
 const root=fs.realpathSync.native(cpSCITempRoot()),created=fs.mkdtempSync(path.join(root,'qf01-sci-')),destination=path.join(created,'qa');fs.mkdirSync(destination);
 try{
  const expected=cpSCIArchive(options.qaArchive,1500000000).files;
  const program="import sys,zipfile,pathlib\nd=pathlib.Path(sys.argv[2]).resolve();assert d.is_dir() and not any(d.iterdir())\nwith zipfile.ZipFile(sys.argv[1]) as z:\n for i in z.infolist():\n  p=d/pathlib.PurePosixPath(i.filename);assert p.resolve().is_relative_to(d)\n  if i.is_dir():p.mkdir(parents=True,exist_ok=True)\n  else:\n   p.parent.mkdir(parents=True,exist_ok=True)\n   with p.open('xb') as f:f.write(z.read(i))";
  execFileSync('python',['-I','-S','-B','-c',program,options.qaArchive,destination],{windowsHide:true,maxBuffer:1024*1024});assert.deepEqual(cpSCITree(destination),expected,'CHECKPOINT_SOURCE_CI_FRESH_EXTRACT_BYTES');return collectCheckpointSourceCIProducerWithQARoot({...options,qaRoot:destination});
 }finally{const actual=fs.realpathSync.native(created);assert.equal(actual,created);assert.equal(path.dirname(actual),root);assert.ok(path.basename(actual).startsWith('qf01-sci-'));fs.rmSync(actual,{recursive:true,force:false});}
}

async function main(mode){if(process.env.GITHUB_ACTIONS){assert.equal(process.env.GITHUB_REPOSITORY,'rrikunagasige-dot/kyotsu-step-web');assert.equal(process.env.GITHUB_REPOSITORY_ID,'1391122224');}const e=env(),c=assertContract(e.contract),SOURCE=sourceFor(c),TECHNICAL_WORK=technicalWorkFor(c);process.env.QF01_CONTRACT=e.contractPath;const coreBinding=verifyCoreBinding({coreRoot:process.env.CORE_ROOT,materialRoot:e.sourceRoot,contract:c});await hydrateBuildAuthority(c);validateBuildAuthority(c);if(mode!=='qa')write(path.join(e.out,'CORE_BINDING.json'),coreBinding.proof);if(mode==='prepare-build-authority'||mode==='core-binding'){console.log(JSON.stringify(coreBinding.proof));return;}const local='http://127.0.0.1:4179'+c.basePath;
 if(mode==='source'){console.log(JSON.stringify(verifySource({...e})));return;}
 if(mode==='prepare'){const p=prepareRetainedAdapters({...e,outputRoot:path.resolve(process.env.ADAPTER_ROOT)});write(path.join(e.out,'PREPARED_REF.json'),{path:path.join(p.outputRoot,'PREPARED.json')});return;}
 if(mode==='build'){
  validateBuildAuthority(c);verifySource({...e});assert.ok(!fs.existsSync(e.distRoot),'BUILD_ONCE_FRESH_DIST');assert.equal(e.distRoot,path.join(e.sourceRoot,'dist'));assert.equal(process.env.VITE_STORAGE_NAMESPACE,c.storageKey);assert.equal(process.env.VITE_BASE_PATH,c.basePath);assert.equal(process.env.VITE_PREVIEW_COMMIT,SOURCE);
  execFileSync('pnpm',['run','typecheck'],{cwd:e.sourceRoot,stdio:'inherit'});execFileSync('pnpm',['run','build'],{cwd:e.sourceRoot,stdio:'inherit'});
  execFileSync(process.execPath,['work/items/W-MATH-003-numbers-expressions-creation/NE01_NE02/export-runtime.mjs'],{cwd:e.sourceRoot,stdio:'inherit'});
  const prepared=read(process.env.QF01_PREPARED);for(const mode of ['w047-manifest','w046-manifest','w048-manifest'])runRetained({prepared,mode,appURL:local,evidenceRoot:path.join(e.out,mode),contract:retainedWireContract(e.contractPath,c)});
  write(path.join(e.distRoot,'w050-release.json'),{schemaVersion:'qf01-retained-compatibility/1',sourceSHA:SOURCE,publisherSHA:e.publisherSHA,storageKey:c.storageKey,originalMaterialSHA:c.historicalRefs.historicalT,currentWork:TECHNICAL_WORK,originalNativeProofIsHistoricalOnly:true,userAcceptance:false});
  write(path.join(e.distRoot,'w051-release.json'),{schemaVersion:'qf01-current-w051-material/1',sourceSHA:SOURCE,publisherSHA:e.publisherSHA,storageKey:c.storageKey,sourceProjection:c.exactSourceProjection,sourceOverlay:c.sourceOverlay,original120DistProofIsHistoricalOnly:true,userAcceptance:false});
  sealDist({...e,buildRunID:process.env.GITHUB_RUN_ID??'local',attempt:process.env.GITHUB_RUN_ATTEMPT??1});verifySource({...e});return;
 }
 const manifest=read(e.manifestPath),contractRaw=fs.readFileSync(e.contractPath),args={...e,manifest,contractRaw};verifyDist(args);
 if(mode==='verify-dist')return;
 if(mode==='qa'){
  const width=Number(process.env.WIDTH),base=process.env.APP_URL;assert.ok(base===local||base===c.publicBase);assert.ok(!fs.existsSync(e.out),'FRESH_QA_OUTPUT');fs.mkdirSync(e.out,{recursive:true});write(path.join(e.out,'CORE_BINDING.json'),coreBinding.proof);await awaitExactManifest({base,expectedSHA256:manifest.files['qf01-release.json']});
  execFileSync(process.execPath,[path.join(e.publisherRoot,'tools/release/qf01-browser.mjs')],{cwd:e.sourceRoot,stdio:'inherit',env:{...process.env,OUT:path.join(e.out,'qf01'),QF01_CONTRACT:e.contractPath,QF01_DIST_MANIFEST:e.manifestPath,SOURCE_ROOT:e.sourceRoot,DIST_ROOT:e.distRoot,PUBLISHER_SHA:e.publisherSHA}});
  const prepared=read(process.env.QF01_PREPARED),run=(mode)=>runRetained({prepared,mode,width,appURL:base,evidenceRoot:path.join(e.out,mode),contract:retainedWireContract(e.contractPath,c),env:{GITHUB_SHA:e.publisherSHA,W051_QA_DIST_DIR:e.distRoot}});run('w051-width');const legacyModes=width===390?['w046-verify','w047-verify','w048-verify','focused','w048-current']:[];for(const mode of legacyModes)run(mode);
  const qfPath=path.join(e.out,'qf01/REPORT.json'),retainedPath=path.join(e.out,'w051-width/REPORT.json'),qf=read(qfPath),retained=read(retainedPath);(r3(c)?validateRevision3QA:validateQA)({qf,retained,width,manifest,contract:c,sourceRoot:e.sourceRoot,qfRoot:path.dirname(qfPath),retainedRoot:path.dirname(retainedPath),captureRunID:process.env.GITHUB_RUN_ID??manifest.buildRunID,captureAttempt:process.env.GITHUB_RUN_ATTEMPT??manifest.attempt});verifyDist(args);verifySource({...e});write(path.join(e.out,'QA_RECEIPT.json'),{...(checkpointRequested(c)?checkpointBrowserFields(c):{}),status:'PASS',sourceSHA:SOURCE,publisherSHA:e.publisherSHA,width,distManifestSHA256:sha(fs.readFileSync(e.manifestPath)),qfStates:r3(c)?179:124,retainedStates:2111,legacyModes,...(r3(c)?{revision:3,phase:R3_NORMAL_QA_PHASE,qfImages:179,qfSupplements:57,r3AssertionBodySHA256:c.r3AssertionBodySHA256}:{currentAssertionBodySHA256:CURRENT_ASSERTION_BODY_SHA256}),navigationActions:7,normalInputActions:width===320?(r3(c)?13:11):0,boundedInputHashes:validateBoundedInputEvidence({root:path.dirname(qfPath),width,manifest,contract:c,captureRunID:process.env.GITHUB_RUN_ID??manifest.buildRunID,captureAttempt:process.env.GITHUB_RUN_ATTEMPT??manifest.attempt}),reportHashes:{qf:sha(fs.readFileSync(qfPath)),retained:sha(fs.readFileSync(retainedPath))},runID:process.env.GITHUB_RUN_ID??'local',attempt:Number(process.env.GITHUB_RUN_ATTEMPT??1),userAcceptance:false});return;
 }
 if(mode==='matrix'){const receipts=c.expectedWidths.map(w=>read(path.join(process.env.RECEIPT_ROOT,String(w),'QA_RECEIPT.json')));(r3(c)?validateRevision3Matrix:validateMatrix)({receipts,manifest,contract:c,manifestRaw:fs.readFileSync(e.manifestPath)});write(path.join(e.out,'QA_LEDGER.json'),{...(checkpointRequested(c)?checkpointBrowserFields(c):{}),...(r3(c)?{phase:R3_NORMAL_QA_PHASE}:{}),sourceSHA:SOURCE,publisherSHA:e.publisherSHA,runID:process.env.GITHUB_RUN_ID,attempt:Number(process.env.GITHUB_RUN_ATTEMPT),distManifestSHA256:sha(fs.readFileSync(e.manifestPath)),receipts,receiptFiles:Object.fromEntries(c.expectedWidths.map(w=>[w,sha(fs.readFileSync(path.join(process.env.RECEIPT_ROOT,String(w),'QA_RECEIPT.json')))])),buildArtifact:read(process.env.BUILD_ARTIFACT_METADATA),qaArtifact:read(process.env.QA_ARTIFACT_METADATA)});return;}
 if(mode==='producer'||mode==='producer-metadata'){(r3(c)?validateRevision3Producer:validateProducer)({run:read(process.env.RUN_METADATA),artifacts:read(process.env.ARTIFACTS_METADATA).artifacts,ledger:read(process.env.QA_LEDGER),manifest,contract:c,manifestRaw:fs.readFileSync(e.manifestPath),publisherSHA:e.publisherSHA,expectedRunID:process.env.VERIFIED_RUN_ID,expectedAttempt:process.env.VERIFIED_ATTEMPT});if(mode==='producer-metadata')return;const ledger=read(process.env.QA_LEDGER);verifyDownloadedArchive({zipPath:process.env.BUILD_ARCHIVE,artifact:ledger.buildArtifact,expectedFiles:{...Object.fromEntries(Object.entries(manifest.files).map(([p,h])=>['material/dist/'+p,h])),'sealed/DIST_MANIFEST.json':sha(fs.readFileSync(e.manifestPath))},exact:true});const subset={};for(const r of ledger.receipts){subset[r.width+'/QA_RECEIPT.json']=ledger.receiptFiles[r.width];subset[r.width+'/qf01-qa/qf01/REPORT.json']=r.reportHashes.qf;subset[r.width+'/qf01-qa/w051-width/REPORT.json']=r.reportHashes.retained;for(const[file,h]of Object.entries(r.boundedInputHashes??{}))subset[r.width+'/qf01-qa/qf01/'+relative(file)]=h;}verifyDownloadedArchive({zipPath:process.env.QA_ARCHIVE,artifact:ledger.qaArtifact,expectedFiles:subset,exact:false});return;}
 if(mode==='intent'){
  const deploymentRoot=process.env.QF01_DEPLOYMENT_ROOT, deploymentSHA=process.env.QF01_DEPLOYMENT_SHA;
  if(deploymentRoot||deploymentSHA){
   assert.ok(deploymentRoot&&deploymentSHA&&checkpointRequested(c),'G3_EXACT_CONSUMER_CONFIGURATION');
   if(process.env.GITHUB_ACTIONS){
    assert.equal(process.env.GITHUB_EVENT_NAME,'workflow_dispatch','G3_EXPLICIT_DEPLOY_EVENT');
    assert.equal(process.env.GITHUB_REF,'refs/heads/main','G3_PRODUCTION_REF');
    assert.equal(process.env.GITHUB_SHA,deploymentSHA,'G3_ACTUAL_WORKFLOW_SHA');
   }
  }
  const deployment=deploymentRoot?verifyG3DeploymentCheckout({deploymentRoot,deploymentSHA,publisherRoot:e.publisherRoot,contract:c}):undefined;
  const sourceCIProducer=checkpointRequested(c)?collectCheckpointSourceCIProducer({contract:c,contractPath:e.contractPath,coreRoot:process.env.CORE_ROOT,materialRoot:e.sourceRoot,publisherRoot:e.publisherRoot,distRoot:e.distRoot,qaRoot:process.env.RECEIPT_ROOT,runPath:process.env.RUN_METADATA,artifactsPath:process.env.ARTIFACTS_METADATA,ledgerPath:process.env.QA_LEDGER,manifestPath:e.manifestPath,buildArchive:process.env.BUILD_ARCHIVE,qaArchive:process.env.QA_ARCHIVE,publisherSHA:e.publisherSHA,runID:process.env.VERIFIED_RUN_ID,attempt:process.env.VERIFIED_ATTEMPT,deployment}):undefined;
  const g3Base=deployment?{input:decodeCheckpointBuildAuthority(c).checkpointInput,
   expandedSHA256:c.checkpointAuthority.currentExport.descriptor.expandedSHA256}:undefined;
  const authority=await hydrateNativeAuthority(JSON.parse(process.env.NATIVE_INTENT_CHAIN),{g3Base});
  write(path.join(e.out,'NATIVE_DEPLOY_INTENT.json'),validateNativeIntent(authority,c,{publisherSHA:e.publisherSHA,publisherFiles:manifest.publisherFiles,producerRunID:process.env.VERIFIED_RUN_ID,producerAttempt:process.env.VERIFIED_ATTEMPT,distManifestSHA256:sha(fs.readFileSync(e.manifestPath)),sourceCIProducer,deployment}));
  return;
 }
 if(mode==='host'){const wanted=manifest.files['qf01-release.json'];let ready=false;for(let i=0;i<60;i++){const response=await fetch(new URL('qf01-release.json',c.publicBase),{cache:'no-store',signal:AbortSignal.timeout(30000)}).catch(()=>null);if(response?.ok&&sha(Buffer.from(await response.arrayBuffer()))===wanted){ready=true;break;}await new Promise(r=>setTimeout(r,2000));}assert.ok(ready,'PUBLIC_SOURCE_PROPAGATION');write(path.join(e.out,'ACTUAL_HOST_BYTES.json'),await verifyHost({...args,base:process.env.APP_URL}));return;}
 assert.fail('UNKNOWN_MODE '+mode);
}
async function command([mode,...args]){
 if(mode==='pack-build-authority')return packCheckpointBundleFiles(...args);
 if(mode==='test-successor')return runSuccessorRegression(env().publisherRoot);
 if(mode==='preflight-candidate'){
  await main('prepare-build-authority');
  return runSuccessorRegression(env().publisherRoot);
 }
 return main(mode);
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 command(process.argv.slice(2)).catch(error=>{console.error(error);process.exitCode=1;});
}
