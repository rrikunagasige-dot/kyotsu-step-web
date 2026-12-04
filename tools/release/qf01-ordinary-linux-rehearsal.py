from pathlib import Path
import json
import shutil
import sys

import hashlib, os, platform
assert platform.system()=="Linux"
oldcore=Path(sys.argv[1]).resolve()
evidence=Path(sys.argv[2]).resolve()
scratch=Path(os.environ["RUNNER_TEMP"])/"qf01-registration-rehearsal"
root=scratch/"source"
ledger=scratch/"private-ledger"
candidate="7b748b90fe59d70a58fbf8c031152d4f3c6952b5"
build_sha="ca31666490c52a655497e634b422cfcd0ce120d5b08aa4bfe766c5c82d8aa5b1"
proof={"candidateSHA":candidate,"run":47367002709,"contractSHA256":"c7092cfeaeaf94555b32404d3c509b2d6d4aeaf364f8255c96fd52fddcd62c15","payload":{"buildManifestSHA256":build_sha,"filesVerified":258}}
raw=(evidence/"build-manifest.json").read_bytes()
assert hashlib.sha256(raw).hexdigest()==build_sha
build=json.loads(raw)
assert (build["candidateSHA"],build["runId"],build["attempt"])==(candidate,"47367002709",1)
assert len(build["files"])==258
sys.path.insert(0,str(oldcore/'workflow'))
from runtime import Runtime
from contracts import sha, manifest
from definitions import instantiate
from store import _observe_proc
assert _observe_proc()['procfsPid']>0

assert not scratch.exists()
filemap={
  'governance/CONSTITUTION.md':oldcore/'governance/CONSTITUTION.md',
  'governance/WORK_SYSTEM.md':oldcore/'governance/WORK_SYSTEM.md',
  'governance/REVIEW_POLICY.json':oldcore/'governance/REVIEW_POLICY.json',
  'tools/release/qf01-revision5-contract.json':oldcore/'tools/release/qf01-revision5-contract.json',
  'proof/build-manifest.json':evidence/'build-manifest.json',
}
for name,path in filemap.items():
 dest=root/name
 dest.parent.mkdir(parents=True,exist_ok=True)
 shutil.copyfile(path,dest)
assert sha(root/'tools/release/qf01-revision5-contract.json')==proof['contractSHA256']
assert sha(root/'proof/build-manifest.json')==proof['payload']['buildManifestSHA256']
work='W-TECH-QF01-P013-ORDINARY-REHEARSAL'
sources=['tools/release/qf01-revision5-contract.json','proof/build-manifest.json']
plan={
 'work_id':work,'profile':'technical','command':'GOVERNANCE','subject':'math','mode':'textbook',
 'source_sha':proof['candidateSHA'],'rules':manifest(root,[p for p in filemap if p.startswith('governance/')]),
 'proposal':{'id':'SYNTHETIC_REGISTRATION_REHEARSAL','hash':build_sha},
 'scope':{'paths':sources,'preserve':[p for p in filemap if p.startswith('governance/')]},
 'blocks':[{'id':'qf01-edition5-release-evidence','sources':sources}],
 'source_manifest':manifest(root,sources),'simulation':True,
}
rt=Runtime(ledger,root)
assert not getattr(rt.store,'checkpoint_mode',False)
rt.open(plan)
rt.execute(work,'S00_RECOVER')
rt.execute(work,'S01_ROUTE')
build='proof/build-manifest.json'
evidence=rt.evidence(work,'file',{'path':build,'sha256':sha(root/build)},source_ref='https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/47367002709/artifacts/15856902394',verification_level='local_execution')
claim=rt.claim(work,'T01_ANALYSIS','p012-local-technical-rehearsal')
rt.submit(work,'T01_ANALYSIS',claim['claim_token'],{
 'verdict':'PASS','evidence_refs':[evidence],
 'rule_mapping':['Work規則§11:具体案の承認','Work規則§12A:同一候補と既存アプリの照合'],
 'design':{'candidate':proof['candidateSHA'],'ciRun':proof['run'],'buildManifest':proof['payload']['buildManifestSHA256']},
 'protected_scope':list(plan['rules']),
 'unknowns':[],
})
wait=rt.next(work)
assert wait['status']=='WAITING' and wait['task']['node']['id']=='T02_APPROVAL'
fixture_user=rt.user(work,'approve_proposal','Isolated CI fixture approval',plan['proposal']['hash'],'fixture:public-registration-rehearsal',verification_level='simulation')
rt.accept(work,'T02_APPROVAL',fixture_user)
claim=rt.claim(work,'T03_BUILD','p012-local-technical-rehearsal')
rt.tool_result(work,'T03_BUILD',claim['claim_token'],[evidence])
rt.bind_candidate(work,proof['candidateSHA'])
s=rt.state(work)
nodes=instantiate(s['plan'])
nxt=rt.next(work)
assert nxt['status']=='READY' and nxt['task']['node']['id']=='T04_VERIFY',nxt
stage_names=('S00_RECOVER','S01_ROUTE','T01_ANALYSIS','T02_APPROVAL','T03_BUILD')
assert all(rt.node_status(s,nodes[n])=='PASSED' for n in stage_names)
assert s['plan']['simulation'] is True
print(json.dumps({'state':'ISOLATED_REHEARSAL_ONLY','nativeLinuxLock':True,'candidate':candidate,'run':47367002709,'passedRehearsalStages':stage_names,'nextStage':'T04_VERIFY','officialStageRecorded':False}))
