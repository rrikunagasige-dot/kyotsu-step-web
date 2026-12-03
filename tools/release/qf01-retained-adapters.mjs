// Successor metadata adapters. Original learner assertions and publisher files stay intact.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as checkpointChecker from './qf01-publish-check.mjs';

export const SOURCE='9e6d6798ac40624373db0a87e53e7d8938fb317a';
const HISTORICAL_CCD='ccd434a38faa1826caa9f671df4551dc8adc33df';
export const BASELINE='1ac9f31ec205424f393a488f0d17cb3bb8bc75fd';
const MAIN='1efb90d5cc1303500efa220ab9fe91985776f0db';
const ENGINE='a23df3e005fbbcd7bc47ae43db0a32381f1b73238692399f6797b19b18d87c52';
const OLD_CONTRACT='eb7b6c7390b03fd03c76e675d8b79dec8ddb7798a189c01ecd8be3d5b14061be';
const PROJECTION='1b367dff0a5a9fcef810a4ed4863f39a536d19f05fcc5b72e2c3221a969a6f77';
const QA='work/items/W-MATH-051-n0106-visual-consistency/B_QA';
const PAGE='src/pages/TextbookUnitPage.tsx';
const NESTED='src/domain/textbookNestedContract.test.ts';
const NESTED_OLD='602ce098699789ff44233677c008a855049f4d6af54ebcc80a6260103dd59e20';
const NESTED_NEW='6607e24957033f655956c298bd4a8035e3107e5972b00a23b161b7349efc07a1';
const W047_VALIDATOR='tools/textbook/transformation/validate.mjs';
const W047_VALIDATOR_BEFORE='c0d5750dee3056441c5f973a1f4c7b3c6e84eb6f4d775e515ee0229fd5f06591';
const W047_VALIDATOR_AFTER='80011e6774200ebd14fbff7ce9ac353674ada3a572689e43ae515290972ccb5b';
const hash=b=>createHash('sha256').update(b).digest('hex');
const sha=p=>hash(fs.readFileSync(p));
const read=p=>JSON.parse(fs.readFileSync(p));
const write=(p,v)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');};
const git=(root,...args)=>execFileSync('git',args,{cwd:root,maxBuffer:64*1024*1024});
const contains=(a,b)=>{const r=path.relative(a,b);return r===''||(!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r));};
function isCheckpointContract(c){return Boolean(c&&typeof c==='object'&&(Object.hasOwn(c,'authorityVariant')||Object.hasOwn(c,'checkpointAuthority')));}
function realFuture(p){let q=path.resolve(p),tail=[];while(!fs.existsSync(q)){tail.unshift(path.basename(q));q=path.dirname(q);}return path.resolve(fs.realpathSync(q),...tail);}
function separate(out,...roots){out=realFuture(out);for(const r of roots){const actual=fs.realpathSync(r);assert.ok(!contains(actual,out)&&!contains(out,actual),'EXTERNAL_OUTPUT_REQUIRED');}return out;}
export function replaceExact(text,before,after,label,records=[]){assert.ok(before.length>0);assert.equal(text.split(before).length-1,1,'EXACT_SINGLE_ADAPTER_SITE '+label);const result=text.replace(before,after);records.push({label,before,after,count:1,beforeSHA256:hash(text),afterSHA256:hash(result)});return result;}

export function projectContract(old,projection){
 assert.equal(hash(JSON.stringify(projection)),PROJECTION,'FROZEN_EXACT_SOURCE_PROJECTION');
 const c=structuredClone(old),protectedKey=Object.hasOwn(c,'protectedSourceHashes')?'protectedSourceHashes':'retained319';
 const protectedMap=c[protectedKey];assert.equal(Object.keys(protectedMap).length,319);assert.equal(Object.keys(c.productHashes).length,8);
 const seen=new Set();for(const row of projection.changedOriginalProtected){assert.ok(!seen.has(row.path));seen.add(row.path);assert.equal(protectedMap[row.path],row.beforeSHA256,'EXACT_OLD_PROTECTED '+row.path);protectedMap[row.path]=row.afterSHA256;}
 for(const row of projection.addedCurrentProtected){assert.ok(!seen.has(row.path));seen.add(row.path);assert.ok(!Object.hasOwn(protectedMap,row.path)&&!Object.hasOwn(c.productHashes,row.path));protectedMap[row.path]=row.afterSHA256;}
 assert.equal(projection.changedOriginalProtected.length,15);assert.equal(projection.addedCurrentProtected.length,5);
 assert.equal(projection.productRebinding.length,1);for(const row of projection.productRebinding){assert.equal(row.path,PAGE);assert.equal(c.productHashes[row.path],row.beforeSHA256);c.productHashes[row.path]=row.afterSHA256;}
 assert.equal(Object.keys(protectedMap).length,324);assert.equal(new Set([...Object.keys(protectedMap),...Object.keys(c.productHashes)]).size,332);
 return c;
}


export const HISTORICAL_SOURCE='46af88381ceba8d5e01ae5e26c64477eab42dbe9';
export const SOURCE_OVERLAY_SHA256='3eb22c59e93f98a5c8c6658b4de0c2d7a3ece09c26ee4a5a5e207f13e0514051';
const SOURCE_OVERLAY={"schema":"qf01-six-path-overlay/1","beforeSourceSHA":"46af88381ceba8d5e01ae5e26c64477eab42dbe9","afterSourceSHA":"384021f539967038a20fd98bd146e0e499f0df65","appByteEquivalentP011SHA":"ad5f0c22202b1cb78e1578646415aa858480b9e9","rows":[{"path":"src/data/textbook/math/mathCatalog.test.ts","beforeSHA256":"0ae2cfa4d5d25d37e07c430b2d4a15a6cf1d0e60b3454aad6f243a9774e58d18","afterSHA256":"e62d14488c4a00a35ba25426e455b77d15a36101686f5f95f3666865d4b1e615","bucket":"protected"},{"path":"src/data/textbook/math/mathCatalog.ts","beforeSHA256":"ddf09759921bfb7f254f41a4479704be8a0635f8b3eb9c972c5a9dd70a8a387e","afterSHA256":"3e89a3851bc8bfdf27d981307750f646f91724802e25af1a46d35beba46c48c6","bucket":"protected"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.ts","beforeSHA256":"e2151cb0879d80a4d0b4bb58ac587c31d4fc9ef2dd9f9ee29470654855fd9b9e","afterSHA256":"f9e1d2957dbc2160eafb6274ace8dd83449f99f9c956ae46e94c7b04228fa43a","bucket":"protected"},{"path":"src/domain/textbookMath.test.ts","beforeSHA256":"ee16ad1a1db6ffac6d9987035919ced23d10dc48b176a98df9839e2c90d28db3","afterSHA256":"9aa400c208dc733e4d30998e87d92de06343da95676b10d98517bf239b964b3c","bucket":"protected"},{"path":"src/pages/LearningSetupPage.tsx","beforeSHA256":"830707a236991cdf3d70574dfa100bb53028d50712a3e6acb0a18c7fdb5a8e22","afterSHA256":"e6d9b80ed1c5c6fa4b11c8d2ab584796e3e6aa2e5e7c92b1e2b7f3f59e98d892","bucket":"protected"},{"path":"src/pages/TextbookUnitPage.tsx","beforeSHA256":"81de2df3dfa1047ac1805f2fe43ca3ec67874f59f109fd716ab35a638b29e279","afterSHA256":"4d707eba705517612df88f04c1864bca2b6aab2d05aeda8596f4e406bfcec117","bucket":"product"}],"scope":"Same332keys; sixexistingpaths;5protected1product; no newremovedsource","evidence":"Current raw p012-repo source bytes compared to exact main611 contract map; root/CI source384 equivalence must remain independently bound."};
export function overlayCurrentSource(projected, overlay){
 assert.equal(hash(JSON.stringify(overlay)),SOURCE_OVERLAY_SHA256,'FROZEN_SIX_SOURCE_OVERLAY');
 assert.deepEqual(overlay,SOURCE_OVERLAY,'EXACT_SIX_SOURCE_OVERLAY');
 assert.equal(overlay.beforeSourceSHA,HISTORICAL_SOURCE);assert.equal(overlay.afterSourceSHA,'384021f539967038a20fd98bd146e0e499f0df65');
 const c=structuredClone(projected),key=Object.hasOwn(c,'protectedSourceHashes')?'protectedSourceHashes':'retained319';
 assert.equal(Object.keys(c[key]).length,324);assert.equal(Object.keys(c.productHashes).length,8);
 assert.equal(overlay.rows.length,6);assert.equal(new Set(overlay.rows.map(r=>r.path)).size,6);
 for(const row of overlay.rows){const map=row.bucket==='product'?c.productHashes:c[key];assert.ok(Object.hasOwn(map,row.path),'OVERLAY_EXISTING_PATH');assert.equal(map[row.path],row.beforeSHA256,'OVERLAY_BEFORE_HASH '+row.path);map[row.path]=row.afterSHA256;}
 assert.equal(overlay.rows.filter(r=>r.bucket==='product').length,1);assert.equal(overlay.rows.filter(r=>r.bucket==='protected').length,5);
 assert.equal(new Set([...Object.keys(c[key]),...Object.keys(c.productHashes)]).size,332);
 return c;
}


export const REPAIR_OVERLAY_SHA256="1e40a99b221f972d762e00bd5b13d6d313de6ab82f0b7787947ccc4dc1f8e935";
export const REPAIR_OVERLAY={"schema":"qf01-thirteen-path-repair-overlay/1","beforeSourceSHA":"384021f539967038a20fd98bd146e0e499f0df65","afterSourceSHA":"a113022f03c5d28acd06af93a845bfcca8b08ff2","rows":[{"path":"src/data/textbook/math/quadratic/qf01Unit.json","beforeSHA256":"5d0868d5ec2cdd6d1851e2e8b0c83f7c3db51ec703e7db75aa26d77074afea74","afterSHA256":"de8e6f70e33d26a7e92503401e435edcfc0639d2a4580af58080083f1fb93928","bucket":"protected"},{"path":"src/data/textbook/math/quadratic/qf01Presentation.json","beforeSHA256":"06e761a97c4c8ecd11816842b4bb392ceff7cc92568ce43056ea4539cc62d0b4","afterSHA256":"32bce9d3cb89809ee1024f986d52020cd56e4f825908d633768b1f26ef4bea6f","bucket":"protected"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.ts","beforeSHA256":"f9e1d2957dbc2160eafb6274ace8dd83449f99f9c956ae46e94c7b04228fa43a","afterSHA256":"769975c725cc3f43155a589c7b852f6aaf084429617a7ee100253741cf246cd0","bucket":"protected"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.test.tsx","beforeSHA256":"2e39e34d336b2ef91b61ea00cade9ca0317280b1069c88e53685da0479df4ca4","afterSHA256":"f9da4ba5a66ded0996c959c995bca4319406f497827ca8b76e34ce6cf9e6261d","bucket":"protected"},{"path":"src/components/textbook/GuidedMathReadingFlow.tsx","beforeSHA256":"7a3b182ab039ca811d9d7374e66cc8efc9fd661d523e32dbb00d70595aa0b99e","afterSHA256":"afa170098dd26e7703102cb79b710d6928fb40d3166a42be813d00dc16aa874c","bucket":"protected"},{"path":"src/components/textbook/guided-math-reading.css","beforeSHA256":"3ddb0eb284c9cd7c544cecbac069eb1daad5b0fab10b6ceef993d3ee914e5272","afterSHA256":"dbf8bdb4c146fc3aa8afc63f62521c69d10bc42351a48daea2b908817afc9e1e","bucket":"protected"},{"path":"src/pages/TextbookUnitPage.tsx","beforeSHA256":"4d707eba705517612df88f04c1864bca2b6aab2d05aeda8596f4e406bfcec117","afterSHA256":"e862027297c25bccfd6caa4632153927a96096310d735823086266665c887e32","bucket":"product"},{"path":"src/domain/textbook.ts","beforeSHA256":"3897884d158e27ce63f907c10e55fca6bc2264bcbdf2e3a186e599c7327e3a5a","afterSHA256":"e3682ee50cf10d377416676872f9d491e2ad4fcd6816d7159d1ca162d911444c","bucket":"protected"},{"path":"src/domain/textbook.test.ts","beforeSHA256":"a00c2583f390d6dbbd45ea1c803b6880ea77b9a3f318119969550f9f798ff3fb","afterSHA256":"62a20e50ab6dcd67e52391cf0d0b7957f01445c29d6fa3e084ce4dba12fa72a5","bucket":"protected"},{"path":"src/domain/textbookMath.test.ts","beforeSHA256":"9aa400c208dc733e4d30998e87d92de06343da95676b10d98517bf239b964b3c","afterSHA256":"034b79dc81b4d7fec62ae4b7a6ef2d87234cd211e03a951ebc5f3a90062c8ce0","bucket":"protected"},{"path":"src/data/textbook/math/mathCatalog.test.ts","beforeSHA256":"e62d14488c4a00a35ba25426e455b77d15a36101686f5f95f3666865d4b1e615","afterSHA256":"01a08515b52d2ce49aaff0d7d115ed26df7e30efa77cf1fdb0f614405c116252","bucket":"protected"},{"path":"src/domain/textbookSchema.ts","beforeSHA256":"f6156ad017672b66b0dc5b01926240efe038a215e755799c2491425ac423c246","afterSHA256":"a97764f177a1d5e5f2bcf643e56abff8d2ec399f593de30033f8493ac6dd3af3","bucket":"protected"},{"path":"src/domain/textbookSchema.test.ts","beforeSHA256":"cfcae58ab34cb5f74239f1a962af60f5df37c0a2c0d7fec60277305e8cd91e0d","afterSHA256":"c5f3feaefb76ddb02e2296b55c12ad8c4cc6267fede6ddf2020dcc6086ba67c6","bucket":"protected"}],"scope":"Same332keys; exact13approvedexistingpaths;12protected1product; no app/public/config additions or removals","proposalSHA256":"c2e9da6b90992565c00149044711435a9849400f1fd146db1710bef109724fe3","patchHash":"6f2e9f4d02ebfc18d0f00d0887246946673e8eff4f83c65e2b8bd8d91c873648"};
export function overlayRepairSource(projected,overlay){
 assert.equal(hash(JSON.stringify(overlay)),REPAIR_OVERLAY_SHA256,'FROZEN_EXACT_REPAIR_OVERLAY');assert.deepEqual(overlay,REPAIR_OVERLAY,'EXACT_APPROVED_THIRTEEN_PATH_REPAIR');
 const c=structuredClone(projected),key=Object.hasOwn(c,'protectedSourceHashes')?'protectedSourceHashes':'retained319';
 assert.equal(overlay.rows.length,13);assert.equal(new Set(overlay.rows.map(r=>r.path)).size,13);
 for(const row of overlay.rows){const map=row.bucket==='product'?c.productHashes:c[key];assert.ok(Object.hasOwn(map,row.path));assert.equal(map[row.path],row.beforeSHA256,'REPAIR_BEFORE_HASH '+row.path);map[row.path]=row.afterSHA256;}
 assert.equal(overlay.rows.filter(r=>r.bucket==='product').length,1);assert.equal(overlay.rows.filter(r=>r.bucket==='protected').length,12);assert.equal(Object.keys(c[key]).length,324);assert.equal(new Set([...Object.keys(c[key]),...Object.keys(c.productHashes)]).size,332);return c;
}

export const FONT_OVERLAY={"schema":"qf01-one-css-font-overlay/1","beforeSourceSHA":"a113022f03c5d28acd06af93a845bfcca8b08ff2","afterSourceSHA":"7885a4481249d5d754aec49140b7ccf6300c58db","proposalSHA256":"ea8c825cfbcd557c41181b2ff6d21207b7ad2f232b493549faf37bacdd5548df","patchHash":"5e03c6644cdc7ce3172705055ded4342b8fd5090e683bda09ed42d802d845cab","rows":[{"path":"src/components/textbook/guided-math-reading.css","beforeSHA256":"dbf8bdb4c146fc3aa8afc63f62521c69d10bc42351a48daea2b908817afc9e1e","afterSHA256":"e27892613c059a7774f542f2b53e108e2333fa1dc6165bf57f41bc0da187da84","bucket":"protected"}]};
export const FONT_OVERLAY_SHA256='612aec9a642fb6651e47d3b8eb162c809fb2405f36ac2348bec81ddaeca4604e';
export function overlayFontSource(projected,overlay){
 assert.equal(hash(JSON.stringify(overlay)),FONT_OVERLAY_SHA256,'FROZEN_ONE_CSS_FONT_OVERLAY');assert.deepEqual(overlay,FONT_OVERLAY,'EXACT_ONE_CSS_FONT_OVERLAY');
 const c=structuredClone(projected),key=Object.hasOwn(c,'protectedSourceHashes')?'protectedSourceHashes':'retained319',row=overlay.rows[0];assert.equal(overlay.rows.length,1);assert.equal(row.path,'src/components/textbook/guided-math-reading.css');assert.equal(c[key][row.path],row.beforeSHA256,'FONT_BEFORE_HASH');c[key][row.path]=row.afterSHA256;assert.equal(Object.keys(c[key]).length,324);assert.equal(new Set([...Object.keys(c[key]),...Object.keys(c.productHashes)]).size,332);return c;
}

export const TEST_OVERLAY={"schema":"qf01-two-test-source-overlay/1","beforeSourceSHA":"7885a4481249d5d754aec49140b7ccf6300c58db","afterSourceSHA":"ccd434a38faa1826caa9f671df4551dc8adc33df","proposalSHA256":"2e127c92e0800f05b3eb3d30f2a02d499ea9b47a16e5e2ed9ba2abc869744388","patchHash":"c98fffb829916d6b9404bde38799b18d8c9852fc654c407672be578ead6cf2e3","rows":[{"path":"src/domain/textbook.test.ts","beforeSHA256":"62a20e50ab6dcd67e52391cf0d0b7957f01445c29d6fa3e084ce4dba12fa72a5","afterSHA256":"03ead4595a1b8c47a4e0471dcf3effc3b8c845265b6a0051e8a4dbe6cf8bc572","bucket":"protected"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.test.tsx","beforeSHA256":"f9da4ba5a66ded0996c959c995bca4319406f497827ca8b76e34ce6cf9e6261d","afterSHA256":"a1a6cc5b42d9e1364b5cccdfd45f74b13f54e1bf2f771b54c9d6d41b90f5b743","bucket":"protected"}]};
export const TEST_OVERLAY_SHA256='41f0aedbbc4258b07699bd59b900c296a090937fb452fd3a2fa4cb65a9af67d3';
export function overlayTestSource(projected,overlay){
 assert.equal(hash(JSON.stringify(overlay)),TEST_OVERLAY_SHA256,'FROZEN_TWO_TEST_OVERLAY');assert.deepEqual(overlay,TEST_OVERLAY,'EXACT_TWO_TEST_OVERLAY');
 const c=structuredClone(projected),key=Object.hasOwn(c,'protectedSourceHashes')?'protectedSourceHashes':'retained319';assert.equal(c[key][FONT_OVERLAY.rows[0].path],FONT_OVERLAY.rows[0].afterSHA256,'FONT_LAYER_BEFORE_TEST_LAYER');assert.equal(overlay.rows.length,2);assert.equal(new Set(overlay.rows.map(r=>r.path)).size,2);for(const row of overlay.rows){assert.equal(row.bucket,'protected');assert.ok(Object.hasOwn(c[key],row.path));assert.equal(c[key][row.path],row.beforeSHA256,'TEST_OVERLAY_BEFORE_HASH '+row.path);c[key][row.path]=row.afterSHA256;}assert.equal(Object.keys(c[key]).length,324);assert.equal(new Set([...Object.keys(c[key]),...Object.keys(c.productHashes)]).size,332);return c;
}


export const CURRENT_SOURCE_LAYERS={"schema":"qf01-exact-five-current-source-layers/1","beforeSourceSHA":"ccd434a38faa1826caa9f671df4551dc8adc33df","afterSourceSHA":"9e6d6798ac40624373db0a87e53e7d8938fb317a","layers":[{"label":"P026","beforeSourceSHA":"ccd434a38faa1826caa9f671df4551dc8adc33df","afterSourceSHA":"90a38a9a472de2efa36014db7aaa4ac7ee2dcf7e","actualParents":["ccd434a38faa1826caa9f671df4551dc8adc33df"],"rows":[{"path":"src/components/textbook/GuidedMathReadingFlow.tsx","bucket":"protected","beforeSHA256":"afa170098dd26e7703102cb79b710d6928fb40d3166a42be813d00dc16aa874c","afterSHA256":"6ec7359b2cb5244464ce928ffc5acb312bc70c72f20d131e4b426030b1a4126b"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.test.tsx","bucket":"protected","beforeSHA256":"a1a6cc5b42d9e1364b5cccdfd45f74b13f54e1bf2f771b54c9d6d41b90f5b743","afterSHA256":"e685d7a720c61a7c8ccdeded9b6446cb8f9e6a03a2524c67098997e7ad461112"}],"fullDiffSHA256":"ff45a8635bd5ecaeab663b6a64b9e99b97b1517d26e441d6ccab6152a09975c2","srcFiles":332},{"label":"P032","beforeSourceSHA":"90a38a9a472de2efa36014db7aaa4ac7ee2dcf7e","afterSourceSHA":"0384e5f8c05f5f25d91fd320cc43b5de4ef6b084","actualParents":["90a38a9a472de2efa36014db7aaa4ac7ee2dcf7e"],"rows":[{"path":"src/components/textbook/guided-math-reading.css","bucket":"protected","beforeSHA256":"e27892613c059a7774f542f2b53e108e2333fa1dc6165bf57f41bc0da187da84","afterSHA256":"2a3821b383e222a4ae0453a6c37bc87ce290d7b37dc0d09cc35ad718e69e2b9b"}],"fullDiffSHA256":"ddf2c210949024e6eeffb590a3a6c4dd8978011be7671ce68f5836ef952f3bf8","srcFiles":332},{"label":"P033","beforeSourceSHA":"0384e5f8c05f5f25d91fd320cc43b5de4ef6b084","afterSourceSHA":"1fdfaeac4874d4b2b6cfd50b18e6a16a068db236","actualParents":["0384e5f8c05f5f25d91fd320cc43b5de4ef6b084"],"rows":[{"path":"src/components/textbook/GuidedMathReadingFlow.tsx","bucket":"protected","beforeSHA256":"6ec7359b2cb5244464ce928ffc5acb312bc70c72f20d131e4b426030b1a4126b","afterSHA256":"bfcebae9ac5f7f1ac6a362cc519b37e2a268ee9f884f1ce9261426923696b109"},{"path":"src/components/textbook/guided-math-reading.css","bucket":"protected","beforeSHA256":"2a3821b383e222a4ae0453a6c37bc87ce290d7b37dc0d09cc35ad718e69e2b9b","afterSHA256":"d89d482c0c17250be91d2ed06769f8ccdb3ab6a93dc5d7d58b7765ee4af6c1c3"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.test.tsx","bucket":"protected","beforeSHA256":"e685d7a720c61a7c8ccdeded9b6446cb8f9e6a03a2524c67098997e7ad461112","afterSHA256":"fc06eb67db22189a5507543bad9bd1a458dcefbf77c51845b6a8ec2a7d39fa0b"}],"fullDiffSHA256":"e93d30452cf4fc292c9185ce9553473171ce2a3f2129c69d282210878194c303","srcFiles":332},{"label":"P034","beforeSourceSHA":"1fdfaeac4874d4b2b6cfd50b18e6a16a068db236","afterSourceSHA":"1f10ecbcd088ca8636932c8df4c7b85293777efc","actualParents":["1fdfaeac4874d4b2b6cfd50b18e6a16a068db236"],"rows":[{"path":"src/components/textbook/GuidedMathReadingFlow.tsx","bucket":"protected","beforeSHA256":"bfcebae9ac5f7f1ac6a362cc519b37e2a268ee9f884f1ce9261426923696b109","afterSHA256":"83d1462a4ec7e6b09d29329259b1853271b93ac83d92f9d4d4df8028f454158d"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.test.tsx","bucket":"protected","beforeSHA256":"fc06eb67db22189a5507543bad9bd1a458dcefbf77c51845b6a8ec2a7d39fa0b","afterSHA256":"f39f1a993b601442a65b153f6b2a277434275c8996fbbec15ca75aa542ba703e"}],"fullDiffSHA256":"61e507ecf149dd9990def9b3fc8436eaf5d8529d7823aeff652d5f8a2be3a367","srcFiles":332},{"label":"P039","beforeSourceSHA":"1f10ecbcd088ca8636932c8df4c7b85293777efc","afterSourceSHA":"9e6d6798ac40624373db0a87e53e7d8938fb317a","actualParents":["1f10ecbcd088ca8636932c8df4c7b85293777efc"],"rows":[{"path":"src/components/textbook/GuidedMathReadingFlow.tsx","bucket":"protected","beforeSHA256":"83d1462a4ec7e6b09d29329259b1853271b93ac83d92f9d4d4df8028f454158d","afterSHA256":"abda736626448da7a480bde165489fcc72bfcd06388b06a70ac738f9d7ac5d3c"},{"path":"src/data/textbook/math/quadratic/qf01Lesson.test.tsx","bucket":"protected","beforeSHA256":"f39f1a993b601442a65b153f6b2a277434275c8996fbbec15ca75aa542ba703e","afterSHA256":"318a9b232a6031d0393ce10711b30d1e0921afb91d19229a1c08fe8376587759"}],"fullDiffSHA256":"bf9e7734b699ec6c60e17a7967577f139639f7eb9fab5d9b086ac16e8dedf797","srcFiles":332}]};
export const CURRENT_SOURCE_LAYERS_SHA256='49867422e795a6d3156ee387c646b00e3923da9581d9e42ad06f5855094e6fef';
export function overlayCurrentRepairs(projected,overlay=CURRENT_SOURCE_LAYERS){
 assert.equal(hash(JSON.stringify(overlay)),CURRENT_SOURCE_LAYERS_SHA256,'FROZEN_FIVE_CURRENT_SOURCE_LAYERS');assert.deepEqual(overlay,CURRENT_SOURCE_LAYERS,'EXACT_FIVE_CURRENT_SOURCE_LAYERS');
 const c=structuredClone(projected),key=Object.hasOwn(c,'protectedSourceHashes')?'protectedSourceHashes':'retained319';
 assert.equal(Object.keys(c[key]).length,324);assert.equal(Object.keys(c.productHashes).length,8);const original=structuredClone(c),keys=Object.keys(c[key]).sort();let source=HISTORICAL_CCD;
 for(const layer of overlay.layers){assert.equal(layer.beforeSourceSHA,source);assert.deepEqual(layer.actualParents,[source]);assert.equal(layer.srcFiles,332);assert.equal(new Set(layer.rows.map(r=>r.path)).size,layer.rows.length);for(const row of layer.rows){assert.equal(row.bucket,'protected');assert.ok(Object.hasOwn(c[key],row.path));assert.equal(c[key][row.path],row.beforeSHA256,'CURRENT_LAYER_BEFORE '+row.path);c[key][row.path]=row.afterSHA256;}source=layer.afterSourceSHA;}
 assert.equal(source,SOURCE);assert.deepEqual(Object.keys(c[key]).sort(),keys);assert.deepEqual(c.productHashes,original.productHashes);assert.equal(new Set([...keys,...Object.keys(c.productHashes)]).size,332);
 const reverse=structuredClone(c);for(const layer of [...overlay.layers].reverse())for(const row of [...layer.rows].reverse()){assert.equal(reverse[key][row.path],row.afterSHA256);reverse[key][row.path]=row.beforeSHA256;}assert.deepEqual(reverse,original,'REVERSIBLE_CURRENT_FIVE_LAYER_PROJECTION');return c;
}
function verifyCurrentRepairLineage(sourceRoot){
 for(const layer of CURRENT_SOURCE_LAYERS.layers){assert.deepEqual(git(sourceRoot,'rev-list','--parents','-n','1',layer.afterSourceSHA).toString().trim().split(' ').slice(1),layer.actualParents,'EXACT_CURRENT_REPAIR_PARENT');assert.deepEqual(git(sourceRoot,'diff','--name-only',layer.beforeSourceSHA,layer.afterSourceSHA).toString().trim().split('\n').sort(),layer.rows.map(r=>r.path).sort(),'EXACT_CURRENT_REPAIR_PATHS');assert.equal(hash(git(sourceRoot,'diff','--binary',layer.beforeSourceSHA,layer.afterSourceSHA)),layer.fullDiffSHA256,'EXACT_CURRENT_REPAIR_FULL_DIFF');for(const row of layer.rows){assert.equal(hash(git(sourceRoot,'show',layer.beforeSourceSHA+':'+row.path)),row.beforeSHA256);assert.equal(hash(git(sourceRoot,'show',layer.afterSourceSHA+':'+row.path)),row.afterSHA256);}}
}

// Only these three generated reference-metadata sites require the approved repair.
// Original input helpers/contracts remain byte-pinned; learner assertions are untouched.
export function projectRetainedRepairMetadataHistorical({w046,w047,w048},overlay=REPAIR_OVERLAY,records=[]){
 assert.equal(hash(JSON.stringify(overlay)),REPAIR_OVERLAY_SHA256,'FROZEN_EXACT_REPAIR_OVERLAY');
 assert.deepEqual(overlay,REPAIR_OVERLAY,'EXACT_APPROVED_THIRTEEN_PATH_REPAIR');
 // Full generated inputs bind every other key, hash, assertion and literal as well.
 const expected={w046:'7955e6c0d93189f98ec9735d908c5bbd9ac78486926c54d32644e1d6126db96a',w047:'005162fd594de1dd84e68ec946af213b171ab3784e60e89afdafbe77968faab8',w048:'c25481f8d4375bb1e4ff304ecb570e26958bb94dbf25cf138c95db6b5e0a11aa'};
 for(const [name,text]of Object.entries({w046,w047,w048}))assert.equal(hash(text),expected[name],'EXACT_GENERATED_REPAIR_INPUT '+name);
 const schema=overlay.rows.find(r=>r.path==='src/domain/textbookSchema.ts'),domain=overlay.rows.find(r=>r.path==='src/domain/textbook.ts');
 const before47=readJSON(w047),before48=readJSON(w048);
 assert.equal(before47.required[schema.path],schema.beforeSHA256,'EXACT_W047_SCHEMA_BEFORE');
 assert.equal(before48.requiredProductHashes[domain.path],domain.beforeSHA256,'EXACT_W048_DOMAIN_BEFORE');
 const literal=(p,h)=>JSON.stringify(p)+': '+JSON.stringify(h);
 w046=replaceExact(w046,literal(schema.path,schema.beforeSHA256),literal(schema.path,schema.afterSHA256),'approved13-W046-required-Schema',records);
 w047=replaceExact(w047,literal(schema.path,schema.beforeSHA256),literal(schema.path,schema.afterSHA256),'approved13-W047-required-Schema',records);
 w048=replaceExact(w048,literal(domain.path,domain.beforeSHA256),literal(domain.path,domain.afterSHA256),'approved13-W048-requiredProduct-domain',records);
 const expected47=structuredClone(before47),expected48=structuredClone(before48);
 expected47.required[schema.path]=schema.afterSHA256;expected48.requiredProductHashes[domain.path]=domain.afterSHA256;
 assert.deepEqual(readJSON(w047),expected47,'ONLY_W047_SCHEMA_METADATA_CHANGED');
 assert.deepEqual(readJSON(w048),expected48,'ONLY_W048_DOMAIN_METADATA_CHANGED');
 return {w046,w047,w048};
}
export function projectRetainedRepairMetadata({w046,w047,w048},overlay=REPAIR_OVERLAY,records=[]){
 // Validate the exact historical generated bytes through a reversible source-only
 // projection; the old full-file hash oracle and all assertion sites stay intact.
 const current={w046,w047,w048},rollback=[],literal=(p,h)=>JSON.stringify(p)+': '+JSON.stringify(h);
 const prior47=replaceExact(w047,literal(NESTED,NESTED_NEW),literal(NESTED,NESTED_OLD),'current-generated-W047-before-NestedContract',rollback),currentPrior47Hash=hash(prior47);
 const historicalPrior47=replaceExact(prior47,SOURCE,HISTORICAL_CCD,'historical-generated-W047-source',rollback),historicalPrior47Hash=hash(historicalPrior47);
 assert.equal(historicalPrior47Hash,'9b0ef000eb53aaa96eef951481f4e5dff27017bb6e67f01cc7ac79bd612dc7a7','EXACT_HISTORICAL_PRE_NESTED_W047');
 const history={};for(const [name,text]of Object.entries(current))history[name]=replaceExact(text,SOURCE,HISTORICAL_CCD,'historical-source-only-'+name,rollback);
 history.w048=replaceExact(history.w048,currentPrior47Hash,historicalPrior47Hash,'historical-exact-dependent-W047-digest',rollback);
 const repaired=projectRetainedRepairMetadataHistorical(history,overlay,records),result={};
 for(const [name,text]of Object.entries(repaired))result[name]=replaceExact(text,HISTORICAL_CCD,SOURCE,'restore-current-source-only-'+name,records);
 result.w048=replaceExact(result.w048,historicalPrior47Hash,currentPrior47Hash,'restore-current-dependent-W047-digest',records);
 records.push(...rollback);return result;
}
const INDEX_SHA = 'befbf159168e37da10b1258c6a37fdc2a3b94b45dc046949e79785a1718164fc';
const GENERATED_SHA = '684f10fe2cc92d73b528d27e03329acab0a4d0ea7eb6d39ca80aa1d6a2bf6ba2';
const DOMAIN = 'src/domain/textbook.ts';
const BEFORE = '3897884d158e27ce63f907c10e55fca6bc2264bcbdf2e3a186e599c7327e3a5a';
const AFTER = 'e3682ee50cf10d377416676872f9d491e2ad4fcd6816d7159d1ca162d911444c';
const OVERLAY_SHA = '1e40a99b221f972d762e00bd5b13d6d313de6ab82f0b7787947ccc4dc1f8e935';
export function projectW048CurrentDomainIndex(raw, overlay) {
  assert.equal(hash(raw), INDEX_SHA, 'EXACT_ORIGINAL_W048_R3_INDEX');
  assert.equal(hash(JSON.stringify(overlay)), OVERLAY_SHA, 'EXACT_APPROVED_13_OVERLAY');
  const index = JSON.parse(raw), rows = index.files.filter(r => r.path === DOMAIN);
  const changes = overlay.rows.filter(r => r.path === DOMAIN);
  assert.equal(rows.length, 1); assert.equal(changes.length, 1);
  assert.equal(rows[0].after_sha256, BEFORE);
  assert.equal(changes[0].beforeSHA256, BEFORE);
  assert.equal(changes[0].afterSHA256, AFTER);
  rows[0].qf01OriginalAfterSHA256 = rows[0].after_sha256;
  rows[0].after_sha256 = AFTER;
  return index;
}
export function projectW048CurrentDomainMetadata(generated, originalIndexRaw, overlay=REPAIR_OVERLAY, records=[]) {
  projectW048CurrentDomainIndex(originalIndexRaw, overlay);
  assert.equal(hash(generated), GENERATED_SHA, 'EXACT_ORIGINAL_GENERATED_W048_CURRENT');
  const site = 'const index = read(`${work}/r3/PROPOSED_PATCH_INDEX.json`);';
  assert.equal(generated.split(site).length - 1, 1, 'ONE_INDEX_READ_SITE');
  const added = `
// Exact existing13 reference-metadata composition; original assertions below are retained.
assert.equal(hash(\`\${work}/r3/PROPOSED_PATCH_INDEX.json\`), '${INDEX_SHA}', 'EXACT_ORIGINAL_W048_R3_INDEX');
const qf01DomainRows = index.files.filter(row => row.path === '${DOMAIN}');
assert.equal(qf01DomainRows.length, 1, 'ONE_ORIGINAL_DOMAIN_METADATA_ROW');
assert.equal(qf01DomainRows[0].after_sha256, '${BEFORE}', 'EXACT_13_DOMAIN_BEFORE');
qf01DomainRows[0].qf01OriginalAfterSHA256 = qf01DomainRows[0].after_sha256;
qf01DomainRows[0].after_sha256 = '${AFTER}';`;
  return replaceExact(generated, site, site + added, 'approved13-W048-current-domain-index-metadata', records);
}

function readJSON(text){return JSON.parse(text);}

export function buildPinnedContractInputs({publisherRoot,baselineRoot}){
 publisherRoot=fs.realpathSync(publisherRoot);baselineRoot=fs.realpathSync(baselineRoot);
 assert.equal(git(baselineRoot,'rev-parse','HEAD').toString().trim(),BASELINE);
 const here=path.join(publisherRoot,'tools/release'),contractFile=path.join(here,'w051-p005-release-contract.json');
 assert.equal(sha(contractFile),OLD_CONTRACT);assert.equal(sha(path.join(here,'w051-p005-publish-check.mjs')),ENGINE);
 for(const name of ['w051-p005-release-contract.json','w051-p005-publish-check.mjs'])assert.equal(hash(git(publisherRoot,'show',MAIN+':tools/release/'+name)),sha(path.join(here,name)));
 const old=read(contractFile),pins={'tools/release/w051-p005-release-contract.json':OLD_CONTRACT,'tools/release/w051-p005-publish-check.mjs':ENGINE};
 for(const [name,h]of Object.entries(old.retainedOriginalPublisherHashes)){assert.equal(sha(path.join(here,name)),h);pins['tools/release/'+name]=h;}
 assert.equal(sha(path.join(here,'w050-figure-readiness-original.py')),old.readinessHelperSHA256);pins['tools/release/w050-figure-readiness-original.py']=old.readinessHelperSHA256;
 for(const [name,h]of Object.entries(old.qa4)){assert.equal(sha(path.join(baselineRoot,QA,name)),h);assert.equal(hash(git(baselineRoot,'show',BASELINE+':'+QA+'/'+name)),h);}
 return {publisherFiles:pins,sourceFiles:old.retainedSourceScripts,qaFiles:old.qa4,baselineSHA:BASELINE,publisherInputSHA:MAIN};
}

export const REVISION3_SOURCE='325b70035cafa70a8078944ccf903c53ce763545';
export function mapRetainedSourceToCurrent(projected,after,sourceSHA){
 assert.match(sourceSHA??'',/^[a-f0-9]{40}$/);const before={...projected.productHashes,...projected.retained319};assert.equal(Object.keys(before).length,332);assert.ok(after&&typeof after==='object'&&!Array.isArray(after));assert.equal(Object.keys(after).length,343);for(const[p,h]of Object.entries(after)){assert.ok(p.startsWith('src/')&&!p.includes('\\')&&!p.split('/').includes('..'));assert.match(h,/^[a-f0-9]{64}$/);}for(const p of Object.keys(before))assert.ok(Object.hasOwn(after,p),'CHECKPOINT_NO_REMOVED_RETAINED_SOURCE');const products=Object.keys(projected.productHashes);assert.equal(products.length,8);const productHashes=Object.fromEntries(products.map(p=>[p,after[p]])),retained319=Object.fromEntries(Object.entries(after).filter(([p])=>!products.includes(p)));assert.equal(Object.keys(retained319).length,335);return{...projected,sourceSHA,productHashes,retained319};
}
export function projectCheckpointRetainedSource(projected,contract){checkpointChecker.assertCheckpointContract(contract);return mapRetainedSourceToCurrent(projected,contract.currentSourceFiles,contract.sourceSHA);}
function checkpointRawContract(contract){assert.ok(process.env.QF01_CONTRACT,'CHECKPOINT_RETAINED_EXPLICIT_RAW_CONTRACT');const raw=fs.readFileSync(process.env.QF01_CONTRACT);assert.deepEqual(JSON.parse(raw),contract,'CHECKPOINT_RETAINED_SAME_RAW_CONTRACT');return hash(raw);}
export function validateCheckpointRetainedAppTransition({current,context,observedBefore,observedAfter}){
 const effective=context.mixedInlineRepair??context.mathRenderingRepair??context.nearbyRepair;
 assert.deepEqual(Object.keys(observedBefore).sort(),Object.keys(observedAfter).sort(),'CHECKPOINT_RETAINED_IDENTICAL_APP_KEYS');assert.deepEqual(observedAfter,current.appFiles,'CHECKPOINT_RETAINED_CURRENT_APP_BYTES');
 const expected={...observedBefore};
 if(effective){
  if(context.mixedInlineRepair)checkpointChecker.validateMixedInlineRepairRecord(effective);else if(context.mathRenderingRepair)checkpointChecker.validateMathRenderingRepairRecord(effective);else checkpointChecker.validateNearbyRepairRecord(effective);
  assert.equal(effective.candidateAfterSHA,current.sourceSHA);assert.equal(effective.definitionHash,current.definitionHash);assert.equal(effective.implementationHash,current.implementationHash);
  for(const p of checkpointChecker.NEARBY_REPAIR_PRODUCT_PATHS){assert.ok(Object.hasOwn(observedBefore,p));expected[p]=effective.afterRepair[p];}
 }
 for(const[p,row]of Object.entries(current.git32Diff.repairs))assert.equal(observedBefore[p],row.afterSHA256,'CHECKPOINT_RETAINED_ORIGINAL_A_REPAIR_BYTES');
 assert.deepEqual(observedAfter,expected,'CHECKPOINT_RETAINED_ONLY_ADOPTED_PRODUCT_OVERLAY');
 return Object.keys(expected).filter(p=>expected[p]!==observedBefore[p]).sort();
}
export function checkpointRetainedProductLineage(context,git){
 assert.ok(!context.inlineLayoutRepair||context.mixedInlineRepair,'D06_LINEAGE_REQUIRES_JOINT_D05');const rows=[];
 for(const[key,pathsKey,kind]of [['nearbyRepair','nearbyChangedPaths','D03_ADOPTED_NEARBY_PRODUCT_OVERLAY'],['mathRenderingRepair','mathRenderingChangedPaths','D04_ADOPTED_PROSE_PRODUCT_OVERLAY'],['mixedInlineRepair','mixedInlineChangedPaths','D05_ADOPTED_MIXED_PRODUCT_OVERLAY']]){
  const record=context[key];if(!record)continue;const row={from:record.baselineSourceSHA,to:record.candidateAfterSHA,kind,changedPaths:git[pathsKey]};
  if(key==='mixedInlineRepair'&&context.inlineLayoutRepair){const layout=context.inlineLayoutRepair;checkpointChecker.validateInlineLayoutRepairRecord(layout,{mixed:record});row.kind='D05_D06_JOINT_ADOPTED_PRODUCT_OVERLAY';row.mixedInlineRepairSHA256=checkpointChecker.nativeDigest(record);row.inlineLayoutRepairSHA256=checkpointChecker.nativeDigest(layout);row.proposalSHA256s=[record.proposalSHA256,layout.proposalSHA256];}
  if(key==='mixedInlineRepair'&&context.exampleMarkerFontRepair){
   const font=context.exampleMarkerFontRepair;
   checkpointChecker.validateProductRepairGitProof(git);
   assert.deepEqual(git.exampleMarkerFontRepair,font,'D07_RETAINED_GIT_ADOPTION');
   row.exampleMarkerFontRepairSHA256=checkpointChecker.nativeDigest(font);
   row.proposalSHA256s.push(font.proposalSHA256);
  }
  rows.push(row);
 }
 return rows;
}
export function projectCheckpointW047ValidatorReference(value,currentServiceHash){
  assert.equal(value.required?.[W047_VALIDATOR],W047_VALIDATOR_BEFORE,'W047_HISTORICAL_VALIDATOR_PIN');
  assert.equal(currentServiceHash,W047_VALIDATOR_AFTER,'W047_CHECKPOINT_VALIDATOR_PIN');
  return {...value,required:{...value.required,[W047_VALIDATOR]:currentServiceHash}};
}

function verifyCheckpointProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract}){
 checkpointChecker.assertCheckpointContract(contract);sourceRoot=fs.realpathSync(sourceRoot);publisherRoot=fs.realpathSync(publisherRoot);baselineRoot=fs.realpathSync(baselineRoot);const current=contract.checkpointAuthority.core,actual=checkpointChecker.verifyCoreBinding({coreRoot:process.env.CORE_ROOT??sourceRoot,materialRoot:sourceRoot,contract});checkpointChecker.verifySource({sourceRoot,publisherRoot,baselineRoot,contract});
 const input=checkpointChecker.decodeBuildAuthority(contract).checkpointInput,original=JSON.parse(input.originContractRaw);assert.equal(hash(input.originContractRaw),'b5f49f53b3895a8169f817a91efd376b4e73b17526d5b08bcb77e2b7fa4aee30');const method=input.exportEnvelope.state.informed_review_method;assert.ok(method&&!method.revoked);assert.equal(method.authority.currentSourceSHA,contract.sourceSHA);assert.equal(method.authority.proposalSHA256,checkpointChecker.INFORMED_REVIEW_PROPOSAL_SHA256);
 const pins=buildPinnedContractInputs({publisherRoot,baselineRoot});assert.deepEqual(original.inputPins,pins);if(contract.inputPins)assert.deepEqual(contract.inputPins,pins);const old=read(path.join(publisherRoot,'tools/release/w051-p005-release-contract.json')),projected=overlayCurrentRepairs(overlayTestSource(overlayFontSource(overlayRepairSource(overlayCurrentSource(projectContract(old,original.exactSourceProjection),original.sourceOverlay),original.repairOverlay),original.fontOverlay),original.testOverlay),original.currentSourceLayers),checkpointProjected=projectCheckpointRetainedSource(projected,contract);
 const app={...contract.currentSourceFiles,...contract.currentPublicFiles,...contract.buildConfigFiles};assert.deepEqual(app,current.appFiles,'CHECKPOINT_RETAINED_FULL_CURRENT_APP_MAP');assert.equal(Object.keys(contract.currentSourceFiles).length,343);assert.equal(git(sourceRoot,'rev-parse','HEAD').toString().trim(),current.sourceSHA);
 assert.deepEqual(git(sourceRoot,'rev-list','--parents','-n','1',REVISION3_SOURCE).toString().trim().split(' ').slice(1),[SOURCE],'CHECKPOINT_ORIGINAL_R3_REAL_PARENT');verifyCurrentRepairLineage(sourceRoot);const originalDelta=git(sourceRoot,'diff','--name-status',SOURCE,REVISION3_SOURCE).toString().trim().split('\n').map(row=>row.split('\t'));assert.equal(originalDelta.length,30);assert.equal(originalDelta.filter(([s])=>s==='A').length,13);for(const[s,p]of originalDelta)assert.ok(['A','M'].includes(s)&&(p.startsWith('src/')||p.startsWith('public/')||p==='tools/textbook/tests/qf01-reading-bindings.test.mjs'));
 for(const[p,h]of Object.entries({...original.currentSourceFiles,...original.currentPublicFiles,...original.buildConfigFiles}))assert.equal(hash(git(sourceRoot,'show',REVISION3_SOURCE+':'+p)),h,'CHECKPOINT_REAL_ORIGINAL_R3_BLOB '+p);
 const roots=['src','public','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','package-lock.json','npm-shrinkwrap.json','yarn.lock','bun.lock','bun.lockb'],five=git(sourceRoot,'diff','--name-only',REVISION3_SOURCE,checkpointChecker.CHECKPOINT_SOURCE,'--',...roots).toString().trim().split('\n').filter(Boolean).sort();assert.deepEqual(five,Object.keys(current.git32Diff.repairs).sort());for(const[p,row]of Object.entries(current.git32Diff.repairs)){assert.equal(hash(git(sourceRoot,'show',REVISION3_SOURCE+':'+p)),row.beforeSHA256);assert.equal(hash(git(sourceRoot,'show',checkpointChecker.CHECKPOINT_SOURCE+':'+p)),row.afterSHA256);}
 const repairContext=checkpointChecker.currentProductRepairContext(input.exportEnvelope.state),observedBefore={},observedAfter={};
 for(const[p,h]of Object.entries(app)){assert.equal(sha(path.join(sourceRoot,p)),h);observedAfter[p]=hash(git(sourceRoot,'show',current.sourceSHA+':'+p));observedBefore[p]=hash(git(sourceRoot,'show',checkpointChecker.CHECKPOINT_SOURCE+':'+p));}
 const adoptedAppDelta=validateCheckpointRetainedAppTransition({current,context:repairContext,observedBefore,observedAfter});
 assert.deepEqual(git(sourceRoot,'diff','--name-only',checkpointChecker.CHECKPOINT_SOURCE,current.sourceSHA,'--',...roots).toString().trim().split('\n').filter(Boolean).sort(),adoptedAppDelta,'CHECKPOINT_RETAINED_ACTUAL_ADOPTED_PRODUCT_DIFF');for(const[p,h]of Object.entries(pins.sourceFiles))assert.equal(sha(path.join(sourceRoot,p)),h);for(const[name,h]of Object.entries(pins.qaFiles))assert.equal(sha(path.join(sourceRoot,QA,name)),h);
 const referenceLineage=[{from:SOURCE,to:REVISION3_SOURCE,kind:'REAL_APP_COMMIT',changedPaths:originalDelta.map(([,p])=>p).sort()},{from:REVISION3_SOURCE,to:checkpointChecker.CHECKPOINT_SOURCE,kind:'CROSS_BRANCH_PRODUCT_BYTE_PROOF',changedPaths:five},{from:checkpointChecker.CHECKPOINT_SOURCE,to:repairContext.nearbyRepair?.baselineSourceSHA??current.sourceSHA,kind:'D02_CORE_ONLY_PRODUCT_BYTES_UNCHANGED',changedCorePaths:current.git32Diff.reviewMethodCoreChangedPaths??[]}];
 referenceLineage.push(...checkpointRetainedProductLineage(repairContext,current.git32Diff));
 const w047ValidatorSHA256=current.serviceFiles[W047_VALIDATOR];
 assert.equal(hash(git(sourceRoot,'show',SOURCE+':'+W047_VALIDATOR)),W047_VALIDATOR_BEFORE,'W047_REAL_HISTORICAL_VALIDATOR_BYTES');
 assert.equal(sha(path.join(sourceRoot,W047_VALIDATOR)),w047ValidatorSHA256,'W047_CURRENT_VALIDATOR_SERVICE_BYTES');
 return{projected,checkpointProjected,w047ValidatorSHA256,pins,sourceFiles:343,status:'VERIFIED_SOURCE_BYTES_ONLY',revision:3,authorityVariant:checkpointChecker.CHECKPOINT_VARIANT,originalContract:original,methodAuthorityRef:method.authorityRef,currentCoreProof:actual.proof,referenceLineage,isAncestryChain:false};
}
export function transportCheckpointMetadataValue(value,{before,after,retainedBefore,retainedAfter,sourceSHA},key){
 if(value===SOURCE&&key==='sourceSHA')return sourceSHA;if(!value||typeof value!=='object')return value;if(Array.isArray(value))return value.map(v=>transportCheckpointMetadataValue(v,{before,after,retainedBefore,retainedAfter,sourceSHA}));if(key==='retained319'||key==='protectedSourceHashes'){assert.deepEqual(value,retainedBefore,'CHECKPOINT_EXACT_OLD_GENERATED_RETAINED_MAP');return structuredClone(retainedAfter);}const out={};for(const[k,v]of Object.entries(value)){if(Object.hasOwn(before,k)&&typeof v==='string'&&v===before[k]){assert.ok(Object.hasOwn(after,k));assert.match(after[k],/^[a-f0-9]{64}$/);out[k]=after[k];}else out[k]=transportCheckpointMetadataValue(v,{before,after,retainedBefore,retainedAfter,sourceSHA},k);}return out;
}
export function transportCheckpointScriptReferences(text,{references,fileName},records=[]){for(const[b,a]of references){assert.ok(typeof b==='string'&&typeof a==='string'&&b.length===a.length&&[40,64].includes(b.length)&&/^[a-f0-9]+$/.test(b)&&/^[a-f0-9]+$/.test(a),'CHECKPOINT_ONLY_SHA_REFERENCE_SUBSTITUTIONS');const count=text.split(b).length-1;if(!count)continue;const old=text;text=text.split(b).join(a);records.push({label:'CHECKPOINT-pinned-source-reference-'+fileName,before:b,after:a,count,beforeSHA256:hash(old),afterSHA256:hash(text),assertionCodeChanged:false});}if(path.basename(fileName)==='B_verify_browser.mjs')text=replaceExact(text,'assert.equal(report.retainedHashes.length,324);','assert.equal(report.retainedHashes.length,335);','CHECKPOINT-existing-R3-full343-inventory335',records);return text;}
function transportCheckpointGeneratedMetadata(attempt,verified,records){
 const before={...verified.projected.productHashes,...verified.projected.retained319},after={...verified.checkpointProjected.productHashes,...verified.checkpointProjected.retained319},sourceSHA=verified.checkpointProjected.sourceSHA,retainedBefore=verified.projected.retained319,retainedAfter=verified.checkpointProjected.retained319,files=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isSymbolicLink())continue;if(e.isDirectory())walk(p);else if(e.isFile()&&['.json','.mjs'].includes(path.extname(p))&&!['PREPARED.json','PROVENANCE.json'].includes(e.name))files.push(p);}}walk(attempt);const original=new Map(files.map(p=>[p,fs.readFileSync(p,'utf8')])),changes=new Map();
 for(const p of files.filter(p=>p.endsWith('.json'))){const old=original.get(p);
  const relative=path.relative(attempt,p);
  let value=transportCheckpointMetadataValue(JSON.parse(old),{before,after,retainedBefore,retainedAfter,sourceSHA});
  if(relative===path.join('tools','w047-release-contract.json')){
   value=projectCheckpointW047ValidatorReference(value,verified.w047ValidatorSHA256);
  }
  const next=JSON.stringify(value,null,2)+'\n';
  fs.writeFileSync(p,next);
  if(old!==next)records.push({label:'CHECKPOINT-qualified-reference-metadata-'+relative,beforeSHA256:hash(old),afterSHA256:hash(next),assertionCodeChanged:false});
  changes.set(hash(old),hash(next));}
 for(const p of files.filter(p=>p.endsWith('.json'))){let text=fs.readFileSync(p,'utf8'),old=text;for(const[b,a]of changes)if(b!==a&&text.includes(b))text=text.split(b).join(a);if(text!==old){fs.writeFileSync(p,text);records.push({label:'CHECKPOINT-dependent-generated-contract-hash-'+path.relative(attempt,p),beforeSHA256:hash(old),afterSHA256:hash(text),assertionCodeChanged:false});changes.set(hash(original.get(p)),hash(text));}}
 const references=new Map([[SOURCE,sourceSHA]]);for(const[p,h]of Object.entries(before))if(h!==after[p]){assert.ok(!references.has(h)||references.get(h)===after[p],'CHECKPOINT_AMBIGUOUS_GENERATED_HASH_REFERENCE');references.set(h,after[p]);}for(const[b,a]of changes)if(b!==a){assert.ok(!references.has(b)||references.get(b)===a);references.set(b,a);}
 for(const p of files.filter(p=>p.endsWith('.mjs'))){const text=transportCheckpointScriptReferences(original.get(p),{references,fileName:path.relative(attempt,p)},records);fs.writeFileSync(p,text);assert.ok(!text.includes(SOURCE),'CHECKPOINT_NO_OLD_CURRENT_SOURCE_LITERAL');}
 return{schemaVersion:'qf01-checkpoint-retained-reference-transport/1',beforeSourceSHA:SOURCE,sourceSHA,referenceLineage:verified.referenceLineage,isAncestryChain:false,methodAuthorityRef:verified.methodAuthorityRef,baseSourceFiles:332,currentSourceFiles:343,retainedFiles:335,qualifiedOriginalGeneratedInputs:Object.fromEntries([...original].map(([p,text])=>[path.relative(attempt,p),hash(text)])),originalLearnerAssertionsPreserved:true,existingRevision3DerivedInventoryCountPreserved:true,independent:false,sourceFirst:false,firstPass:false};
}
export function projectRevision3RetainedSource(projected,contract){
 assert.equal(contract.qf01?.revision,3,'R3_RETAINED_OPT_IN');assert.equal(contract.sourceSHA,REVISION3_SOURCE,'R3_FIXED_RETAINED_SOURCE');
 const before={...projected.productHashes,...projected.retained319},after=contract.currentSourceFiles;assert.equal(Object.keys(before).length,332,'R3_EXACT_BASE332');assert.ok(after&&typeof after==='object'&&!Array.isArray(after));assert.equal(Object.keys(after).length,343,'R3_FULL_CURRENT343');
 for(const [p,h]of Object.entries(after)){assert.ok(p.startsWith('src/')&&!p.includes('\\')&&!p.split('/').includes('..'));assert.match(h,/^[a-f0-9]{64}$/);}
 for(const p of Object.keys(before))assert.ok(Object.hasOwn(after,p),'R3_NO_REMOVED_BASE_SOURCE '+p);
 const products=Object.keys(projected.productHashes);assert.equal(products.length,8);const productHashes=Object.fromEntries(products.map(p=>[p,after[p]])),retained319=Object.fromEntries(Object.entries(after).filter(([p])=>!products.includes(p)));
 assert.equal(Object.keys(retained319).length,335);return{...projected,sourceSHA:REVISION3_SOURCE,productHashes,retained319};
}
function verifyRevision3ProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract}){
 assert.equal(contract.baselineSHA,BASELINE);assert.equal(contract.storageKey,'kyotsu-step-gate3-math-20261023');assert.equal(contract.basePath,'/kyotsu-step-web/');assert.equal(contract.publicBase,'https://rrikunagasige-dot.github.io/kyotsu-step-web/');
 const pins=buildPinnedContractInputs({publisherRoot,baselineRoot});assert.deepEqual(contract.inputPins,pins,'R3_PRESERVE_ORIGINAL_INPUT_PINS');const old=read(path.join(publisherRoot,'tools/release/w051-p005-release-contract.json')),projected=overlayCurrentRepairs(overlayTestSource(overlayFontSource(overlayRepairSource(overlayCurrentSource(projectContract(old,contract.exactSourceProjection),contract.sourceOverlay),contract.repairOverlay),contract.fontOverlay),contract.testOverlay),contract.currentSourceLayers),r3Projected=projectRevision3RetainedSource(projected,contract);
 assert.equal(git(sourceRoot,'rev-parse','HEAD').toString().trim(),REVISION3_SOURCE);assert.deepEqual(git(sourceRoot,'rev-list','--parents','-n','1',REVISION3_SOURCE).toString().trim().split(' ').slice(1),[SOURCE],'R3_SOLE_APPROVED_APP_PARENT');verifyCurrentRepairLineage(sourceRoot);
 const delta=git(sourceRoot,'diff','--name-status',SOURCE,REVISION3_SOURCE).toString().trim().split('\n').map(line=>line.split('\t'));assert.equal(delta.length,30,'R3_EXACT_APP30_COMMIT');assert.equal(delta.filter(([status])=>status==='A').length,13,'R3_EXACT_NEW13');for(const[status,p]of delta)assert.ok(['A','M'].includes(status)&&(p.startsWith('src/')||p.startsWith('public/')||p==='tools/textbook/tests/qf01-reading-bindings.test.mjs'),'R3_APP_ONLY_DELTA');
 const bindingTest='tools/textbook/tests/qf01-reading-bindings.test.mjs';assert.equal(sha(path.join(sourceRoot,bindingTest)),hash(git(sourceRoot,'show',REVISION3_SOURCE+':'+bindingTest)),'R3_APPROVED_BINDING_TEST_BYTES');assert.equal(git(sourceRoot,'diff','--name-only','HEAD','--',bindingTest).toString().trim(),'','R3_CLEAN_BINDING_TEST');
 const maps=[contract.currentSourceFiles,contract.currentPublicFiles,contract.buildConfigFiles];for(const map of maps){assert.ok(map&&typeof map==='object'&&!Array.isArray(map));for(const[p,h]of Object.entries(map)){assert.ok(!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').includes('..'));assert.match(h,/^[a-f0-9]{64}$/);assert.equal(sha(path.join(sourceRoot,p)),h,'R3_ACTUAL_SOURCE '+p);assert.equal(hash(git(sourceRoot,'show',REVISION3_SOURCE+':'+p)),h,'R3_COMMITTED_SOURCE '+p);}}
 for(const [folder,map]of [['src',contract.currentSourceFiles],['public',contract.currentPublicFiles]]){const actual=[];function walk(dir){for(const e of fs.readdirSync(path.join(sourceRoot,dir),{withFileTypes:true})){const p=path.posix.join(dir,e.name);assert.ok(!e.isSymbolicLink());if(e.isDirectory())walk(p);else{assert.ok(e.isFile());actual.push(p);}}}walk(folder);assert.deepEqual(actual.sort(),Object.keys(map).sort(),'R3_FULL_'+folder+'_INVENTORY');}
 assert.equal(git(sourceRoot,'diff','--name-only','HEAD','--','src','public','package.json','pnpm-lock.yaml').toString().trim(),'','R3_CLEAN_SOURCE');assert.equal(git(sourceRoot,'ls-files','--others','--exclude-standard','--','src','public').toString().trim(),'','R3_NO_UNTRACKED_APP');
 for(const[p,h]of Object.entries(pins.sourceFiles)){assert.equal(sha(path.join(sourceRoot,p)),h);assert.equal(hash(git(sourceRoot,'show',REVISION3_SOURCE+':'+p)),h);}for(const[name,h]of Object.entries(pins.qaFiles))assert.equal(sha(path.join(sourceRoot,QA,name)),h);
 return{projected,r3Projected,pins,sourceFiles:343,status:'VERIFIED_SOURCE_BYTES_ONLY',revision:3};
}
function transportRevision3GeneratedMetadata(attempt,verified,records){
 const before={...verified.projected.productHashes,...verified.projected.retained319},after={...verified.r3Projected.productHashes,...verified.r3Projected.retained319},files=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isSymbolicLink())continue;if(e.isDirectory())walk(p);else if(e.isFile()&&['.json','.mjs'].includes(path.extname(p))&&!['PREPARED.json','PROVENANCE.json'].includes(e.name))files.push(p);}}walk(attempt);
 const original=new Map(files.map(p=>[p,fs.readFileSync(p,'utf8')])),changes=new Map();
 function object(value,key){if(value===SOURCE&&key==='sourceSHA')return REVISION3_SOURCE;if(!value||typeof value!=='object')return value;if(Array.isArray(value))return value.map(v=>object(v));if(key==='retained319'||key==='protectedSourceHashes'){assert.deepEqual(value,verified.projected.retained319,'R3_EXACT_OLD_RETAINED_MAP');return verified.r3Projected.retained319;}const out={};for(const[k,v]of Object.entries(value)){if(Object.hasOwn(before,k)&&typeof v==='string'&&v===before[k])out[k]=after[k];else out[k]=object(v,k);}return out;}
 for(const p of files.filter(p=>p.endsWith('.json'))){const old=original.get(p),next=JSON.stringify(object(JSON.parse(old)),null,2)+'\n';fs.writeFileSync(p,next);if(next!==old)records.push({label:'R3-qualified-reference-metadata-'+path.relative(attempt,p),beforeSHA256:hash(old),afterSHA256:hash(next),assertionCodeChanged:false});changes.set(hash(old),hash(next));}
 // W048 records the current W047 JSON hash, so this dependency is recomputed
 // after the qualified Page/source metadata transport rather than copied.
 for(const p of files.filter(p=>p.endsWith('.json'))){let text=fs.readFileSync(p,'utf8'),old=text;for(const[b,a]of changes)if(b!==a&&text.includes(b))text=text.split(b).join(a);if(text!==old){fs.writeFileSync(p,text);records.push({label:'R3-dependent-generated-contract-hash-'+path.relative(attempt,p),beforeSHA256:hash(old),afterSHA256:hash(text),assertionCodeChanged:false});changes.set(hash(original.get(p)),hash(text));}}
 for(const p of files.filter(p=>p.endsWith('.mjs'))){let text=original.get(p),old=text;const substitutions=[[SOURCE,REVISION3_SOURCE],...Object.entries(before).filter(([name,h])=>h!==after[name]).map(([name,h])=>[h,after[name]]),...[...changes].filter(([b,a])=>b!==a)];for(const[b,a]of substitutions){const count=text.split(b).length-1;if(!count)continue;const beforeText=text;text=text.split(b).join(a);records.push({label:'R3-pinned-source-reference-'+path.relative(attempt,p),before:b,after:a,count,beforeSHA256:hash(beforeText),afterSHA256:hash(text),assertionCodeChanged:false});}if(path.basename(p)==='B_verify_browser.mjs')text=replaceExact(text,'assert.equal(report.retainedHashes.length,324);','assert.equal(report.retainedHashes.length,335);','R3-full343-source-inventory-count',records);fs.writeFileSync(p,text);assert.ok(!text.includes(SOURCE),'R3_NO_OLD_CURRENT_SOURCE_LITERAL '+p);}
 return{schemaVersion:'qf01-r3-retained-reference-transport/1',beforeSourceSHA:SOURCE,sourceSHA:REVISION3_SOURCE,baseSourceFiles:332,currentSourceFiles:343,retainedFiles:335,qualifiedOriginalGeneratedInputs:Object.fromEntries([...original].map(([p,text])=>[path.relative(attempt,p),hash(text)])),originalAssertionsPreservedExceptReferenceMetadataAndDerivedInventoryCount:true};
}

export function verifyProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract}){
 if(isCheckpointContract(contract))return verifyCheckpointProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract});
 if(contract.qf01?.revision===3)return verifyRevision3ProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract});
 assert.equal(contract.sourceSHA,SOURCE);assert.equal(contract.baselineSHA,BASELINE);
 assert.equal(contract.storageKey,'kyotsu-step-gate3-math-20261023');assert.equal(contract.basePath,'/kyotsu-step-web/');
 assert.equal(contract.publicBase,'https://rrikunagasige-dot.github.io/kyotsu-step-web/');
 const pins=buildPinnedContractInputs({publisherRoot,baselineRoot});assert.deepEqual(contract.inputPins,pins,'FROZEN_INPUT_PINS');
 const old=read(path.join(publisherRoot,'tools/release/w051-p005-release-contract.json')),projected=overlayCurrentRepairs(overlayTestSource(overlayFontSource(overlayRepairSource(overlayCurrentSource(projectContract(old,contract.exactSourceProjection),contract.sourceOverlay),contract.repairOverlay),contract.fontOverlay),contract.testOverlay),contract.currentSourceLayers);
 assert.equal(git(sourceRoot,'rev-parse','HEAD').toString().trim(),SOURCE);verifyCurrentRepairLineage(sourceRoot);
 assert.equal(git(sourceRoot,'rev-parse',HISTORICAL_CCD+'^').toString().trim(),'7885a4481249d5d754aec49140b7ccf6300c58db','EXACT_TEST_SOURCE_PARENT');assert.deepEqual(git(sourceRoot,'diff','--name-only','7885a4481249d5d754aec49140b7ccf6300c58db',HISTORICAL_CCD).toString().trim().split('\n').sort(),TEST_OVERLAY.rows.map(r=>r.path).sort(),'EXACT_TWO_TEST_COMMIT');assert.equal(git(sourceRoot,'rev-parse','7885a4481249d5d754aec49140b7ccf6300c58db^').toString().trim(),'a113022f03c5d28acd06af93a845bfcca8b08ff2','EXACT_FONT_SOURCE_PARENT');assert.deepEqual(git(sourceRoot,'diff','--name-only','a113022f03c5d28acd06af93a845bfcca8b08ff2','7885a4481249d5d754aec49140b7ccf6300c58db').toString().trim().split('\n'),['src/components/textbook/guided-math-reading.css'],'EXACT_ONE_CSS_COMMIT');assert.equal(git(sourceRoot,'rev-parse','a113022f03c5d28acd06af93a845bfcca8b08ff2^').toString().trim(),'384021f539967038a20fd98bd146e0e499f0df65','EXACT_PRIOR_REPAIR_PARENT');
 assert.deepEqual(git(sourceRoot,'diff','--name-only','384021f539967038a20fd98bd146e0e499f0df65','a113022f03c5d28acd06af93a845bfcca8b08ff2').toString().trim().split('\n').sort(),REPAIR_OVERLAY.rows.map(r=>r.path).sort(),'EXACT_THIRTEEN_PATH_COMMIT');
 assert.equal(git(sourceRoot,'diff','--name-only','HEAD','--','src','public','package.json','pnpm-lock.yaml').toString().trim(),'','CLEAN_SOURCE');
 const all={...projected.productHashes,...projected.retained319};
 const actual=[];function walk(dir){for(const e of fs.readdirSync(path.join(sourceRoot,dir),{withFileTypes:true})){const p=path.posix.join(dir,e.name);assert.ok(!e.isSymbolicLink(),'NO_SRC_SYMLINK');if(e.isDirectory())walk(p);else{assert.ok(e.isFile());actual.push(p);}}}walk('src');
 assert.deepEqual(actual.sort(),Object.keys(all).sort(),'FULL_332_SOURCE_SET');
 for(const[p,h]of Object.entries(all)){assert.equal(sha(path.join(sourceRoot,p)),h,p);assert.equal(hash(git(sourceRoot,'show',SOURCE+':'+p)),h,'COMMITTED_SOURCE '+p);}
 for(const p of ['public','package.json','pnpm-lock.yaml'])assert.equal(git(sourceRoot,'rev-parse',SOURCE+':'+p).toString(),git(baselineRoot,'rev-parse',BASELINE+':'+p).toString(),'UNCHANGED_NON_SRC '+p);
 for(const[p,h]of Object.entries(pins.sourceFiles)){assert.equal(sha(path.join(sourceRoot,p)),h);assert.equal(hash(git(sourceRoot,'show',SOURCE+':'+p)),h);}
 for(const[name,h]of Object.entries(pins.qaFiles))assert.equal(sha(path.join(sourceRoot,QA,name)),h);
 return {projected,pins,sourceFiles:332,status:'VERIFIED_SOURCE_BYTES_ONLY'};
}

export function prepareRetainedAdapters({sourceRoot,publisherRoot,baselineRoot,outputRoot,contract}){
 if(isCheckpointContract(contract))checkpointChecker.assertCheckpointContract(contract);
 sourceRoot=fs.realpathSync(sourceRoot);publisherRoot=fs.realpathSync(publisherRoot);baselineRoot=fs.realpathSync(baselineRoot);
 const verified=verifyProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract});
 const projectionContract=verified.originalContract??contract,checkpointContractSHA256=isCheckpointContract(contract)?checkpointRawContract(contract):null;
 outputRoot=separate(outputRoot,sourceRoot,publisherRoot,baselineRoot);assert.ok(!fs.existsSync(outputRoot),'FRESH_ADAPTER_DIRECTORY');fs.mkdirSync(outputRoot,{recursive:true});
 const here=path.join(publisherRoot,'tools/release'),old=read(path.join(here,'w051-p005-release-contract.json'));
 const c={...old,sourceSHA:SOURCE,productHashes:verified.projected.productHashes};
 const engine=fs.readFileSync(path.join(here,'w051-p005-publish-check.mjs'),'utf8');assert.equal(hash(engine),ENGINE);
 const start=engine.indexOf('function adapters(){'),end=engine.indexOf('\nfunction currentNative(){');assert.ok(start>0&&end>start);
 const records=[],once=(s,b,a,l)=>replaceExact(s,b,a,l,records),entry=fileURLToPath(import.meta.url);
 // The engine is fixed by its full raw hash; only its generator function executes.
 const context={fs,path,assert,execFileSync,process,JSON,structuredClone,c,root:sourceRoot,here,entry,sha,read,write,hash,pagePath:PAGE,oldWork:'work/items/W-MATH-050-n0107-layout-prose',w048:'work/items/W-MATH-048-n1314-source-audit',contractPath:path.join(here,'w051-p005-release-contract.json'),once,disjoint:p=>separate(p,sourceRoot,publisherRoot,baselineRoot),pinAdapterInputs:()=>publisherRoot};
 const previous=process.cwd(),saved=process.env.W050_ADAPTER_DIR,local=process.env.W051_LOCAL_BROWSER;let prepared;
 try{process.chdir(sourceRoot);process.env.W050_ADAPTER_DIR=outputRoot;delete process.env.W051_LOCAL_BROWSER;prepared=vm.runInNewContext(engine.slice(start,end)+'\nadapters();',context,{timeout:30000});}finally{process.chdir(previous);if(saved===undefined)delete process.env.W050_ADAPTER_DIR;else process.env.W050_ADAPTER_DIR=saved;if(local===undefined)delete process.env.W051_LOCAL_BROWSER;else process.env.W051_LOCAL_BROWSER=local;}
 const dir=path.dirname(prepared.paths.w046),attempt=path.dirname(dir);
 // JSON metadata transformations also retain their complete literal and byte binding.
 for(const name of ['w047-release-contract.json','w048-release-contract.json']){
  replaceExact(fs.readFileSync(path.join(here,name),'utf8'),fs.readFileSync(path.join(here,name),'utf8'),fs.readFileSync(path.join(dir,name),'utf8'),'original-engine-complete-JSON-metadata-'+name,records);
 }
 function edit(file,before,after,label){const s=fs.readFileSync(file,'utf8');fs.writeFileSync(file,once(s,before,after,label));}
 edit(prepared.paths.w046,JSON.stringify(NESTED)+': '+JSON.stringify(NESTED_OLD),JSON.stringify(NESTED)+': '+JSON.stringify(NESTED_NEW),'P004-exact-NestedContract-metadata');
 const c47=path.join(dir,'w047-release-contract.json'),old47hash=sha(c47);
 edit(c47,JSON.stringify(NESTED)+': '+JSON.stringify(NESTED_OLD),JSON.stringify(NESTED)+': '+JSON.stringify(NESTED_NEW),'P004-exact-NestedContract-contract-metadata');
 const c48=path.join(dir,'w048-release-contract.json');
 const repaired=projectRetainedRepairMetadata({w046:fs.readFileSync(prepared.paths.w046,'utf8'),w047:fs.readFileSync(c47,'utf8'),w048:fs.readFileSync(c48,'utf8')},projectionContract.repairOverlay,records);
 fs.writeFileSync(prepared.paths.w046,repaired.w046);fs.writeFileSync(c47,repaired.w047);fs.writeFileSync(c48,repaired.w048);
 edit(c48,old47hash,sha(c47),'downstream-exact-W047-contract-digest');
 edit(prepared.paths.w048,"['dist/w048-release.json','dist/w050-release.json','dist/w051-release.json']","['dist/w048-release.json','dist/w050-release.json','dist/w051-release.json','dist/qf01-release.json']",'exact-successor-manifest-exclusion');
 const originalW048Index=fs.readFileSync(path.join(sourceRoot,'work/items/W-MATH-048-n1314-source-audit/r3/PROPOSED_PATCH_INDEX.json'),'utf8');
 fs.writeFileSync(prepared.paths.current,projectW048CurrentDomainMetadata(fs.readFileSync(prepared.paths.current,'utf8'),originalW048Index,projectionContract.repairOverlay,records));
 const qaDir=path.join(attempt,'w051-qa');fs.mkdirSync(qaDir);
 const qaContract=overlayCurrentRepairs(overlayTestSource(overlayFontSource(overlayRepairSource(overlayCurrentSource(projectContract(read(path.join(sourceRoot,QA,'B_contract.json')),projectionContract.exactSourceProjection),projectionContract.sourceOverlay),projectionContract.repairOverlay),projectionContract.fontOverlay),projectionContract.testOverlay),projectionContract.currentSourceLayers),qaContractFile=path.join(qaDir,'B_contract.json');write(qaContractFile,qaContract);
 replaceExact(fs.readFileSync(path.join(sourceRoot,QA,'B_contract.json'),'utf8'),fs.readFileSync(path.join(sourceRoot,QA,'B_contract.json'),'utf8'),fs.readFileSync(qaContractFile,'utf8'),'B-complete-frozen-319-to-324-and-Page-projection',records);
 let verifier=fs.readFileSync(path.join(sourceRoot,QA,'B_verify_browser.mjs'),'utf8');
 verifier=once(verifier,old.qa4['B_contract.json'],sha(qaContractFile),'B-fixed-derived-contract-raw-SHA');
 verifier=once(verifier,'assert.equal(report.retainedHashes.length,319);','assert.equal(report.retainedHashes.length,324);','B-full-source-inventory-count-only');
 const browser=path.join(qaDir,'B_verify_browser.mjs');fs.writeFileSync(browser,verifier);
 for(const name of ['B_display_checks.mjs','B_inline_fragment_checks.mjs'])fs.copyFileSync(path.join(sourceRoot,QA,name),path.join(qaDir,name));
 const r3Transport=contract.qf01?.revision===3&&!isCheckpointContract(contract)?transportRevision3GeneratedMetadata(attempt,verified,records):null,checkpointTransport=isCheckpointContract(contract)?transportCheckpointGeneratedMetadata(attempt,verified,records):null;
 const files=[];function inventory(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())inventory(p);else if(e.isFile()&&e.name!=='PROVENANCE.json'&&e.name!=='PREPARED.json')files.push({path:path.relative(attempt,p),sha256:sha(p)});else if(e.isSymbolicLink())assert.equal(p,path.join(attempt,'material/node_modules'));}}inventory(attempt);
 const result={schema:'qf01-retained-adapters/1',...(r3Transport?{revision:3,r3Transport}:{}),...(checkpointTransport?{revision:3,authorityVariant:checkpointChecker.CHECKPOINT_VARIANT,checkpointTransport,checkpointContractSHA256,methodAuthorityRef:verified.methodAuthorityRef,currentCoreProof:verified.currentCoreProof}:{}),sourceRoot,publisherRoot,baselineRoot,sourceSHA:contract.sourceSHA,outputRoot:attempt,paths:{...prepared.paths,browser,qaContract:qaContractFile},inputPins:verified.pins,projectionSHA256:PROJECTION,sourceOverlaySHA256:SOURCE_OVERLAY_SHA256,repairOverlaySHA256:REPAIR_OVERLAY_SHA256,fontOverlaySHA256:FONT_OVERLAY_SHA256,testOverlaySHA256:TEST_OVERLAY_SHA256,currentSourceLayersSHA256:CURRENT_SOURCE_LAYERS_SHA256,replacements:records,files,executed:false,publication:false,learnerAssertionsModified:false};
 verifyProjectedSource({sourceRoot,publisherRoot,baselineRoot,contract});if(checkpointTransport){assert.equal(checkpointRawContract(contract),checkpointContractSHA256);const provenance={schemaVersion:'qf01-checkpoint-retained-provenance/1',authorityVariant:checkpointChecker.CHECKPOINT_VARIANT,sourceSHA:contract.sourceSHA,contractSHA256:checkpointContractSHA256,methodAuthorityRef:verified.methodAuthorityRef,currentCoreProof:verified.currentCoreProof,referenceLineage:verified.referenceLineage,isAncestryChain:false,originalGeneratorProvenanceSHA256:fs.existsSync(path.join(attempt,'PROVENANCE.json'))?sha(path.join(attempt,'PROVENANCE.json')):null,originalGeneratorProvenanceDisposition:'QUALIFIED_ORIGINAL_REFERENCE_TEMPLATE_NOT_CURRENT_AUTHORITY',generatedFiles:files,replacements:records,learnerAssertionsModified:false,independent:false,sourceFirst:false,firstPass:false};write(path.join(attempt,'CHECKPOINT_PROVENANCE.json'),provenance);result.checkpointProvenanceSHA256=sha(path.join(attempt,'CHECKPOINT_PROVENANCE.json'));}write(path.join(attempt,'PREPARED.json'),result);return result;
}

export function validateCheckpointPreparedBinding(prepared,contract){
 checkpointChecker.assertCheckpointContract(contract);assert.equal(prepared.schema,'qf01-retained-adapters/1');assert.equal(prepared.authorityVariant,checkpointChecker.CHECKPOINT_VARIANT);assert.equal(prepared.sourceSHA,contract.sourceSHA);assert.equal(prepared.checkpointContractSHA256,checkpointRawContract(contract));const state=checkpointChecker.decodeBuildAuthority(contract).baseState;assert.ok(state.informed_review_method&&!state.informed_review_method.revoked);assert.equal(prepared.methodAuthorityRef,state.informed_review_method.authorityRef);assert.equal(prepared.checkpointTransport.schemaVersion,'qf01-checkpoint-retained-reference-transport/1');assert.equal(prepared.checkpointTransport.sourceSHA,contract.sourceSHA);assert.equal(prepared.checkpointTransport.methodAuthorityRef,prepared.methodAuthorityRef);assert.equal(prepared.checkpointTransport.isAncestryChain,false);assert.equal(prepared.learnerAssertionsModified,false);assert.equal(prepared.checkpointTransport.currentSourceFiles,343);assert.equal(prepared.checkpointTransport.retainedFiles,335);const proof=path.join(prepared.outputRoot,'CHECKPOINT_PROVENANCE.json');assert.equal(sha(proof),prepared.checkpointProvenanceSHA256);const body=read(proof);assert.equal(body.contractSHA256,prepared.checkpointContractSHA256);assert.equal(body.sourceSHA,contract.sourceSHA);assert.equal(body.methodAuthorityRef,prepared.methodAuthorityRef);assert.deepEqual(body.generatedFiles,prepared.files);assert.deepEqual(body.replacements,prepared.replacements);assert.deepEqual(body.currentCoreProof,prepared.currentCoreProof);assert.deepEqual(body.referenceLineage,prepared.checkpointTransport.referenceLineage);assert.equal(body.learnerAssertionsModified,false);for(const key of ['independent','sourceFirst','firstPass']){assert.equal(body[key],false);assert.equal(prepared.checkpointTransport[key],false);}for(const row of prepared.files){assert.ok(typeof row.path==='string'&&!path.isAbsolute(row.path)&&!row.path.includes('\\')&&!row.path.includes(':')&&path.posix.normalize(row.path)===row.path&&!row.path.split('/').includes('..'),'CHECKPOINT_PREPARED_RELATIVE_FILE');assert.equal(sha(path.join(prepared.outputRoot,row.path)),row.sha256);}return prepared;
}

export function runRetained({prepared,mode,appURL,evidenceRoot,width,contract,env={}}){
 if(isCheckpointContract(contract))validateCheckpointPreparedBinding(prepared,contract);
 assert.equal(prepared.schema,'qf01-retained-adapters/1');verifyProjectedSource({...prepared,contract});
 for(const row of prepared.files)assert.equal(sha(path.join(prepared.outputRoot,row.path)),row.sha256,'FROZEN_ADAPTER_BYTES');
 assert.ok(/^https?:\/\//.test(appURL)&&appURL.endsWith('/'),'EXPLICIT_APP_URL');
 const out=separate(evidenceRoot,prepared.sourceRoot,prepared.publisherRoot,prepared.baselineRoot,prepared.outputRoot);assert.ok(!fs.existsSync(out),'FRESH_EVIDENCE_DIRECTORY');
 assert.ok(process.env.QF01_CONTRACT,'EXPLICIT_CONTRACT_FILE_FOR_RETAINED_SHIM');assert.deepEqual(read(process.env.QF01_CONTRACT),contract);
 const envCurrent={...process.env,...env,APP_URL:appURL,BASE_URL:appURL,EVIDENCE_DIR:out,SOURCE_SHA:contract.sourceSHA,CANDIDATE_SHA:contract.sourceSHA,VITE_PREVIEW_COMMIT:contract.sourceSHA,STORAGE_KEY:contract.storageKey,VITE_STORAGE_NAMESPACE:contract.storageKey,VITE_BASE_PATH:contract.basePath,QF01_PREPARED:path.join(prepared.outputRoot,'PREPARED.json'),QF01_CONTRACT:path.resolve(process.env.QF01_CONTRACT)};
 let script,args=[];if(/^w0(46|47|48)-(manifest|verify|retained-check|bytes-only)$/.test(mode)){const [name,action]=mode.split('-');script=prepared.paths[name];args=[action];}else if(mode==='focused')script=prepared.paths.focused;else if(mode==='w048-current')script=prepared.paths.current;else if(mode==='w051-width'){assert.ok([320,390,430,1440].includes(width));script=prepared.paths.browser;envCurrent.W051_QA_WIDTHS=String(width);envCurrent.W051_QA_CONTRACT=prepared.paths.qaContract;delete envCurrent.W051_QA_CODES;}else assert.fail('UNKNOWN_RETAINED_MODE');
 execFileSync(process.execPath,[script,...args],{cwd:prepared.sourceRoot,env:envCurrent,stdio:'inherit'});
 verifyProjectedSource({...prepared,contract});return {mode,width:width??null,evidenceRoot:out,exitCode:0,sourceSHA:contract.sourceSHA,scope:'ORIGINAL_RETAINED_ASSERTIONS_ON_CURRENT_DIST',publication:false};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 assert.equal(process.argv[2],'w048-current','MODULE_API_OR_W048_SHIM_ONLY');
 assert.ok(process.env.QF01_PREPARED&&process.env.QF01_CONTRACT,'EXPLICIT_PREPARED_AND_CONTRACT');
 const prepared=read(process.env.QF01_PREPARED),contract=read(process.env.QF01_CONTRACT);if(isCheckpointContract(contract))validateCheckpointPreparedBinding(prepared,contract);verifyProjectedSource({...prepared,contract});
 for(const row of prepared.files)assert.equal(sha(path.join(prepared.outputRoot,row.path)),row.sha256);
 execFileSync(process.execPath,[prepared.paths.current],{cwd:prepared.sourceRoot,env:process.env,stdio:'inherit'});
 verifyProjectedSource({...prepared,contract});
}
