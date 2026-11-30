"""Unadopted, read-only QF01 checkpoint proof and suffix-chain prototype.

This is not Store/Runtime bootstrap and cannot write events or accept a Gate.
Complete suffix events, authentic prefix subsets, and payload projections are
different interfaces. No missing historical event envelope is synthesized.
"""
import base64
import copy
import gzip
import hashlib
import io
import json
import math
import re
import stat
from pathlib import Path


FIXED_CONTRACT_SHA256 = 'b5f49f53b3895a8169f817a91efd376b4e73b17526d5b08bcb77e2b7fa4aee30'
FIXED_WORK = 'W-MATH-QF01-FULL-RELEASE-P035-20261115'
FIXED_SOURCE = '325b70035cafa70a8078944ccf903c53ce763545'
FIXED_ANCHOR = {'events': 13742, 'head': '586be1a3dfeb92e9699cc82ef330131d10b22a78353c165d5610f181d6201106'}
SHA256 = re.compile(r'[0-9a-f]{64}\Z')
EVENT_ID = re.compile(r'[A-Za-z0-9_-]+\Z')
MAX_SAFE_INTEGER = 2**53 - 1


class CheckpointRejected(ValueError):
    pass


class UnknownContext(CheckpointRejected):
    pass


def require(condition, message):
    if not condition:
        raise CheckpointRejected(message)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def canonical(value):
    try:
        return json.dumps(value, ensure_ascii=False, sort_keys=True,
                          separators=(',', ':'), allow_nan=False).encode('utf-8')
    except (TypeError, ValueError, UnicodeError) as error:
        raise CheckpointRejected('NONCANONICAL_VALUE') from error


def digest(value):
    return sha(canonical(value))


def strict_json(raw):
    def pairs(rows):
        result = {}
        for key, value in rows:
            require(key not in result, 'DUPLICATE_JSON_KEY')
            result[key] = value
        return result

    def invalid_constant(value):
        raise CheckpointRejected('NONFINITE_JSON_CONSTANT:' + value)

    try:
        result = json.loads(raw.decode('utf-8', errors='strict'),
                            object_pairs_hook=pairs, parse_constant=invalid_constant)
        canonical(result)  # Reject float overflow such as 1e999 too.
        return result
    except (UnicodeError, json.JSONDecodeError) as error:
        raise CheckpointRejected('INVALID_UTF8_OR_JSON') from error


def read_regular(path, limit):
    path = Path(path)
    require(not path.is_symlink(), 'SYMLINK_INPUT')
    before = path.stat()
    require(stat.S_ISREG(before.st_mode) and 0 < before.st_size <= limit, 'INPUT_SIZE_OR_KIND')
    with path.open('rb') as stream:
        raw = stream.read(limit + 1)
    after = path.stat()
    require(len(raw) <= limit and (before.st_dev, before.st_ino, before.st_size,
            before.st_mtime_ns) == (after.st_dev, after.st_ino, after.st_size,
                                   after.st_mtime_ns), 'INPUT_CHANGED_DURING_READ')
    return raw


def decode_gzip(encoded, limit):
    try:
        compressed = base64.b64decode(encoded, validate=True)
        require(base64.b64encode(compressed).decode('ascii') == encoded, 'NONCANONICAL_BASE64')
        with gzip.GzipFile(fileobj=io.BytesIO(compressed)) as stream:
            raw = stream.read(limit + 1)
        require(len(raw) <= limit, 'EXPANDED_SIZE_LIMIT')
        return raw
    except (ValueError, OSError, EOFError) as error:
        if isinstance(error, CheckpointRejected):
            raise
        raise CheckpointRejected('INVALID_COMPRESSED_PAYLOAD') from error


def event_body(event):
    return {key: value for key, value in event.items() if key != 'hash'}


def decode_reference(metadata, schema):
    require(isinstance(metadata, dict) and set(metadata) == {
        'schemaVersion', 'referenceMetadataEncoding', 'canonicalJSON', 'canonicalSHA256'}, 'REFERENCE_SCHEMA')
    require(metadata['schemaVersion'] == schema and metadata['referenceMetadataEncoding'] == 'canonical-json-text/1', 'REFERENCE_ENCODING')
    require(isinstance(metadata['canonicalJSON'], str), 'REFERENCE_TEXT_TYPE')
    raw = metadata['canonicalJSON'].encode('utf-8')
    require(0 < len(raw) <= 1024 * 1024 and sha(raw) == metadata['canonicalSHA256'], 'REFERENCE_TEXT_HASH')
    value = strict_json(raw)
    require(canonical(value) == raw, 'REFERENCE_CANONICAL_BYTES')
    return value


def validate_event(event):
    require(isinstance(event, dict) and set(event) == {
        'seq', 'previous', 'id', 'time', 'kind', 'work', 'payload', 'hash'}, 'EVENT_SCHEMA')
    require(type(event['seq']) is int and 0 < event['seq'] <= MAX_SAFE_INTEGER, 'EVENT_SEQ_TYPE')
    require(isinstance(event['previous'], str) and SHA256.fullmatch(event['previous'])
            and isinstance(event['hash'], str) and SHA256.fullmatch(event['hash']), 'EVENT_HASH_TYPE')
    require(isinstance(event['id'], str) and EVENT_ID.fullmatch(event['id']), 'EVENT_ID')
    timestamp = event['time']
    require((type(timestamp) is int and 0 <= timestamp <= MAX_SAFE_INTEGER)
            or (type(timestamp) is float and math.isfinite(timestamp)
                and 0 <= timestamp <= MAX_SAFE_INTEGER), 'EVENT_TIME')
    require(isinstance(event['kind'], str) and event['kind'] and isinstance(event['work'], str)
            and event['work'] and isinstance(event['payload'], dict), 'EVENT_PAYLOAD_TYPE')
    require(digest(event_body(event)) == event['hash'], 'EVENT_CONTENT_HASH')


class VerifiedSuffix:
    """Hash-valid suffix only; semantic/approval validity is deliberately unproved."""
    def __init__(self, anchor, events, known_work):
        self._anchor = copy.deepcopy(anchor)
        self._events = copy.deepcopy(events)
        self._known_work = known_work

    @property
    def head(self):
        return self._events[-1]['hash'] if self._events else self._anchor['head']

    @property
    def last_seq(self):
        return self._events[-1]['seq'] if self._events else self._anchor['events']

    def events(self, work=None):
        if work is not None and work != self._known_work and not any(e['work'] == work for e in self._events):
            raise UnknownContext('WORK_NOT_COVERED_BY_CHECKPOINT_OR_SUFFIX')
        return copy.deepcopy([e for e in self._events if work is None or e['work'] == work])

    def summary(self):
        return {'schemaVersion': 'qf01-suffix-chain-diagnostic/1', 'events': len(self._events),
                'head': self.head, 'lastSeq': self.last_seq, 'hashChainVerified': True,
                'semanticValidityVerified': False, 'runtimeAccepted': False,
                'prefixNonceCoverage': 'INCOMPLETE'}


class VerifiedCheckpoint:
    def __init__(self, authority, seed, nodes, team_events, feedback, known_prefix):
        self._authority = copy.deepcopy(authority)
        self._seed = copy.deepcopy(seed)
        self._nodes = copy.deepcopy(nodes)
        self._team = copy.deepcopy(team_events)
        self._feedback = copy.deepcopy(feedback)
        self._known_prefix = copy.deepcopy(known_prefix)

    @property
    def anchor(self):
        return copy.deepcopy(self._authority['anchor'])

    def state_snapshot(self, work):
        if work != FIXED_WORK:
            raise UnknownContext('UNKNOWN_WORK_STATE')
        return copy.deepcopy(self._seed['baseState'])

    def object(self, reference):
        if reference not in self._seed['objects']:
            raise UnknownContext('OBJECT_NOT_IN_VERIFIED_CHECKPOINT:' + reference)
        return copy.deepcopy(self._seed['objects'][reference])

    def nodes(self):
        return copy.deepcopy(self._nodes)

    def team_prefix_subset(self, work):
        if work != FIXED_WORK:
            raise UnknownContext('UNKNOWN_WORK_TEAM_HISTORY')
        return {'kind': 'AUTHENTIC_PREFIX_SUBSET', 'completeLedger': False,
                'events': copy.deepcopy(self._team)}

    def feedback_payload_projection(self, work):
        if work != FIXED_WORK:
            raise UnknownContext('UNKNOWN_WORK_FEEDBACK')
        return {'kind': 'PAYLOAD_PROJECTION', 'eventEnvelopesAvailable': False,
                'rows': copy.deepcopy(self._feedback)}

    def known_prefix_envelope_subset(self):
        return {'kind': 'AUTHENTIC_PREFIX_SUBSET', 'completeLedger': False,
                'events': copy.deepcopy(self._known_prefix)}

    def global_queue(self):
        raise UnknownContext('GLOBAL_QUEUE_COVERAGE_NOT_RECOVERED')

    def verify_suffix(self, rows):
        require(isinstance(rows, list), 'SUFFIX_MUST_BE_LIST')
        result, ids = [], set()
        prefix_ids = {event['id'] for event in self._known_prefix}
        previous = self._authority['anchor']['head']
        seq = self._authority['anchor']['events']
        for row in rows:
            event = strict_json(row) if isinstance(row, bytes) else copy.deepcopy(row)
            if isinstance(row, bytes):
                require(row in (canonical(event), canonical(event) + b'\n'), 'NONCANONICAL_EVENT_BYTES')
            validate_event(event)
            require(event['seq'] == seq + 1, 'SUFFIX_SEQUENCE_GAP_OR_REORDER')
            require(event['previous'] == previous, 'SUFFIX_PREVIOUS_MISMATCH')
            require(event['id'] not in ids and event['id'] not in prefix_ids, 'DUPLICATE_KNOWN_EVENT_ID')
            ids.add(event['id']); result.append(event)
            seq, previous = event['seq'], event['hash']
        return VerifiedSuffix(self.anchor, result, FIXED_WORK)

    def summary(self):
        state = self._seed['baseState']
        return {'schemaVersion': 'qf01-checkpoint-read-diagnostic/1', 'contractSHA256': FIXED_CONTRACT_SHA256,
                'work': FIXED_WORK, 'candidateSHA': state['candidate_sha'], 'anchor': self.anchor,
                'seedObjects': len(self._seed['objects']), 'nodes': len(self._nodes),
                'teamPrefixSubsetEvents': len(self._team), 'feedbackPayloadRows': len(self._feedback),
                'knownPrefixEnvelopeSubsetEvents': len(self._known_prefix),
                'fullHistoricalLedgerRecovered': False, 'globalQueueCoverage': 'UNKNOWN',
                'openedSourceSnapshot': 'NOT_IN_CHECKPOINT',
                'versionTransitionArchiveAvailable': state.get('version_transition', {}).get('archive') in self._seed['objects'],
                'runtimeBootstrapped': False, 'gateAccepted': False, 'readOnlyPrototype': True}


def load_qf01_checkpoint(contract_path, blob_path):
    contract_raw = read_regular(contract_path, 2 * 1024 * 1024)
    require(sha(contract_raw) == FIXED_CONTRACT_SHA256, 'FIXED_CONTRACT_HASH')
    contract = strict_json(contract_raw)
    authority = contract['currentNativeAuthority']
    require(authority['work'] == FIXED_WORK and authority['sourceSHA'] == FIXED_SOURCE
            and authority['anchor'] == FIXED_ANCHOR, 'FIXED_WORK_SOURCE_ANCHOR')
    ref = authority['buildAuthority']
    require(ref['schemaVersion'] == 'qf01-build-authority-blob-ref/1'
            and ref['repository'] == 'rrikunagasige-dot/kyotsu-step-web'
            and ref['encoding'] == 'gzip-base64', 'BUILD_REFERENCE_IDENTITY')
    blob = read_regular(blob_path, 5 * 1024 * 1024)
    require(len(blob) == ref['blobBytes'] and sha(blob) == ref['blobSHA256'], 'BLOB_BYTES_OR_HASH')
    git_sha = hashlib.sha1(b'blob ' + str(len(blob)).encode('ascii') + b'\0' + blob).hexdigest()
    require(git_sha == ref['blobSHA'], 'GIT_BLOB_IDENTITY')
    expanded = decode_gzip(blob.decode('ascii'), 20 * 1024 * 1024)
    require(len(expanded) == ref['expandedBytes'] and sha(expanded) == ref['expandedSHA256'], 'EXPANDED_BYTES_OR_HASH')
    seed = strict_json(expanded)
    require(seed.get('schemaVersion') == 'qf01-approved-material-seed/1', 'SEED_SCHEMA')
    state, objects = seed['baseState'], seed['objects']
    require(digest(state) == authority['baseStateSHA256'], 'BASE_STATE_HASH')
    require(state['plan']['work_id'] == FIXED_WORK and state['candidate_sha'] == FIXED_SOURCE
            and state['definition_hash'] == authority['definitionHash'], 'STATE_IDENTITY')
    require(isinstance(objects, dict) and len(objects) == 299, 'OBJECT_INVENTORY')
    for reference, value in objects.items():
        require(SHA256.fullmatch(reference) and digest(value) == reference, 'OBJECT_CONTENT_HASH')
    nodes_raw = decode_gzip(authority['nodesGzipBase64'], 1024 * 1024)
    require(sha(nodes_raw) == authority['nodesSHA256'], 'NODES_HASH')
    nodes = strict_json(nodes_raw)
    require(canonical(nodes) == nodes_raw, 'NODES_CANONICAL_BYTES')
    team_raw = decode_gzip(authority['teamHistory']['gzipBase64'], 5 * 1024 * 1024)
    require(sha(team_raw) == authority['teamHistory']['sha256'], 'TEAM_SUBSET_HASH')
    team = strict_json(team_raw)
    require(canonical(team) == team_raw and len(team) == authority['teamHistory']['events'], 'TEAM_SUBSET_CANONICAL_COUNT')
    previous_seq, ids = 0, set()
    for event in team:
        validate_event(event)
        require(event['work'] == FIXED_WORK and previous_seq < event['seq'] <= FIXED_ANCHOR['events'], 'TEAM_SUBSET_SCOPE_ORDER')
        require(event['id'] not in ids, 'TEAM_SUBSET_DUPLICATE_ID')
        previous_seq = event['seq']; ids.add(event['id'])
    feedback_raw = authority['feedbackCapturedCanonicalJSON'].encode('utf-8')
    require(sha(feedback_raw) == authority['feedbackCapturedSHA256'], 'FEEDBACK_PROJECTION_HASH')
    feedback = strict_json(feedback_raw)
    require(canonical(feedback) == feedback_raw and isinstance(feedback, list), 'FEEDBACK_PROJECTION_CANONICAL')
    bridge = decode_reference(authority['approvalCoverageMigration'], 'qf01-r3-approval-coverage-reference/1')
    # The outer reference schema and its decoded value use different schema names.
    require(bridge['schemaVersion'] == 'qf01-r3-existing-approval-coverage/1', 'APPROVAL_BRIDGE_SCHEMA')
    original_user = decode_reference(contract['r3Authorization']['originalR3UserEvent'], 'qf01-r3-original-user-event-reference/1')
    prefix = sorted(team + [bridge['originalUserEvent'], bridge['migrationEvent'], original_user], key=lambda event: event['seq'])
    seen_ids, seen_seq = {}, {}
    for event in prefix:
        validate_event(event)
        require(event['work'] == FIXED_WORK and event['seq'] <= FIXED_ANCHOR['events'], 'KNOWN_PREFIX_SCOPE')
        require(event['id'] not in seen_ids and event['seq'] not in seen_seq, 'KNOWN_PREFIX_DUPLICATE')
        seen_ids[event['id']] = event; seen_seq[event['seq']] = event
    return VerifiedCheckpoint(authority, seed, nodes, team, feedback, prefix)

# Anchored persistence; explicit native integration is provided below.
from store import Conflict as NativeStoreConflict
import copy
import json
import os
import stat
import time
import uuid
from contextlib import contextmanager
from pathlib import Path



class TailConflict(CheckpointRejected, NativeStoreConflict):
    pass


MAX_EVENT_BYTES = 20 * 1024 * 1024
MAX_ARTIFACT_BYTES = 30 * 1024 * 1024


def validate_append_deadline(deadline, event_time=None):
    # Same strict comparison as the existing producer claim/event guard.
    require((type(deadline) is int and 0 <= deadline <= MAX_SAFE_INTEGER)
            or (type(deadline) is float and math.isfinite(deadline)
                and 0 <= deadline <= MAX_SAFE_INTEGER),
            'CHECKPOINT_APPEND_DEADLINE_TYPE')
    if event_time is not None:
        require(deadline > event_time, 'CHECKPOINT_APPEND_DEADLINE_EXPIRED')


class CheckpointTail:
    def __init__(self, directory, checkpoint, *, context=None):
        self.root = Path(directory).absolute()
        require(self.root == self.root.resolve() and self.root.is_dir()
                and not self.root.is_symlink(), 'TAIL_ROOT_ALIAS_OR_MISSING')
        self._checkpoint = checkpoint
        for child in ['events', 'artifacts']:
            target = self.root / child
            require(target.is_dir() and not target.is_symlink()
                    and target.resolve() == target, 'TAIL_CHILD_KIND')
        state = checkpoint.state_snapshot(FIXED_WORK)
        self._origin = {'schemaVersion': 'qf01-checkpoint-tail-prototype/1',
                        'contractSHA256': FIXED_CONTRACT_SHA256,
                        'work': FIXED_WORK, 'sourceSHA': state['candidate_sha'],
                        'baseStateSHA256': digest(state), 'anchor': checkpoint.anchor,
                        'missingHistoricalPrefix': True, 'semanticAdoption': False}
        if context is not None:
            self._origin['context'] = copy.deepcopy(context)
        self._origin_bytes = canonical(self._origin) + b'\n'
        self._validate_origin()

    @classmethod
    def create(cls, directory, checkpoint, *, context=None):
        root = Path(directory).absolute()
        require(root == root.resolve() and root.parent.is_dir()
                and not root.exists() and not root.is_symlink(), 'TAIL_DESTINATION_MUST_BE_NEW')
        # Never initialize or overwrite an existing native Store.
        root.mkdir()
        (root / 'events').mkdir(); (root / 'artifacts').mkdir()
        state = checkpoint.state_snapshot(FIXED_WORK)
        origin = {'schemaVersion': 'qf01-checkpoint-tail-prototype/1',
                  'contractSHA256': FIXED_CONTRACT_SHA256,
                  'work': FIXED_WORK, 'sourceSHA': state['candidate_sha'],
                  'baseStateSHA256': digest(state), 'anchor': checkpoint.anchor,
                  'missingHistoricalPrefix': True, 'semanticAdoption': False}
        if context is not None:
            origin['context'] = copy.deepcopy(context)
        with (root / 'CHECKPOINT_ORIGIN.json').open('xb') as stream:
            stream.write(canonical(origin) + b'\n'); stream.flush(); os.fsync(stream.fileno())
        return cls(root, checkpoint, context=context)

    def _validate_origin(self):
        require(self.root.is_dir() and not self.root.is_symlink()
                and self.root.resolve() == self.root, 'TAIL_ROOT_CHANGED')
        require(read_regular(self.root / 'CHECKPOINT_ORIGIN.json', 8192) == self._origin_bytes,
                'TAIL_ORIGIN_CHANGED')
        for name in ['events', 'artifacts']:
            child = self.root / name
            require(child.is_dir() and not child.is_symlink()
                    and child.resolve() == child, 'TAIL_CHILD_CHANGED')

    def events(self):
        self._validate_origin()
        files = sorted((self.root / 'events').iterdir())
        raw_rows, names = [], []
        for file in files:
            require(file.suffix == '.json' and file.is_file() and not file.is_symlink(),
                    'TAIL_PARTIAL_OR_UNEXPECTED_FILE')
            raw_rows.append(read_regular(file, MAX_EVENT_BYTES)); names.append(file.name)
        suffix = self._checkpoint.verify_suffix(raw_rows)
        rows = suffix.events()
        require(all(name == f'{row["seq"]:08d}-{row["id"]}.json'
                    for name, row in zip(names, rows)), 'TAIL_EVENT_FILENAME_MISMATCH')
        return rows

    @property
    def head(self):
        rows = self.events()
        return rows[-1]['hash'] if rows else self._checkpoint.anchor['head']

    def summary(self):
        suffix = self._checkpoint.verify_suffix(self.events())
        return {**suffix.summary(), 'persistentTail': True,
                'semanticAdoption': False, 'originalPrefixAvailable': False,
                'globalQueueCoverage': 'UNKNOWN', 'staleLockRecovery': 'UNSUPPORTED'}

    @contextmanager
    def _exclusive(self):
        self._validate_origin()
        lock = self.root / '.writer-lock'
        raw = canonical({'schemaVersion': 'checkpoint-exclusive-owner-token/1',
                         'token': uuid.uuid4().hex, 'originSHA256': sha(self._origin_bytes)})
        try:
            fd = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        except FileExistsError as error:
            raise TailConflict('TAIL_LOCK_PRESENT_NO_LIVENESS_GUESS') from error
        identity = os.fstat(fd)
        try:
            os.write(fd, raw); os.fsync(fd)
            yield
        finally:
            os.close(fd)
            current = lock.lstat()
            require(stat.S_ISREG(current.st_mode) and not lock.is_symlink()
                    and (current.st_dev, current.st_ino) == (identity.st_dev, identity.st_ino)
                    and lock.read_bytes() == raw, 'TAIL_LOCK_OWNERSHIP_CHANGED')
            lock.unlink()

    def append(self, kind, work, payload, *, expected, event_id=None, not_after=None):
        if not_after is not None:
            validate_append_deadline(not_after)
        require(isinstance(expected, str) and SHA256.fullmatch(expected), 'EXPECTED_HEAD_REQUIRED')
        require(isinstance(kind, str) and kind and isinstance(work, str) and work
                and isinstance(payload, dict), 'APPEND_SCHEMA')
        require(not (kind == 'opened' and work == FIXED_WORK), 'CANNOT_REOPEN_CHECKPOINT_WORK')
        eid = str(uuid.uuid4()) if event_id is None else event_id
        require(isinstance(eid, str) and 0 < len(eid) <= 128
                and EVENT_ID.fullmatch(eid), 'APPEND_EVENT_ID')
        # This only bounds serialization; Runtime must validate operation semantics.
        body_payload = strict_json(canonical(payload))
        with self._exclusive():
            rows = self.events()
            head = rows[-1]['hash'] if rows else self._checkpoint.anchor['head']
            if head != expected:
                raise TailConflict('TAIL_EXPECTED_HEAD_CHANGED')
            for row in rows:
                if row['id'] == eid:
                    if (row['kind'], row['work'], row['payload']) == (kind, work, body_payload):
                        if not_after is not None:
                            validate_append_deadline(not_after, row['time'])
                        return copy.deepcopy(row)
                    raise TailConflict('TAIL_EVENT_ID_REUSED_WITH_DIFFERENT_CONTENT')
            seq = rows[-1]['seq'] + 1 if rows else self._checkpoint.anchor['events'] + 1
            event = {'seq': seq, 'previous': head, 'id': eid, 'time': time.time(),
                     'kind': kind, 'work': work, 'payload': body_payload}
            if not_after is not None:
                validate_append_deadline(not_after, event['time'])
            event['hash'] = digest(event)
            event_bytes = canonical(event) + b'\n'
            require(len(event_bytes) <= MAX_EVENT_BYTES, 'TAIL_EVENT_SIZE_LIMIT')
            self._checkpoint.verify_suffix(rows + [event])
            target = self.root / 'events' / f'{seq:08d}-{eid}.json'
            temporary = self.root / 'events' / ('.' + uuid.uuid4().hex + '.tmp')
            with temporary.open('xb') as stream:
                stream.write(event_bytes); stream.flush(); os.fsync(stream.fileno())
            # Hard-link creation is exclusive on both POSIX and NTFS. Never replace
            # a pre-existing event. A crash leaves a lock/tmp that blocks reuse.
            os.link(temporary, target)
            temporary.unlink()
            return copy.deepcopy(event)

    def get(self, reference):
        require(isinstance(reference, str) and SHA256.fullmatch(reference), 'ARTIFACT_REFERENCE')
        self._validate_origin()
        target = self.root / 'artifacts' / (reference + '.json')
        if not target.exists() and not target.is_symlink():
            return self._checkpoint.object(reference)
        raw = read_regular(target, MAX_ARTIFACT_BYTES)
        value = strict_json(raw)
        require(raw in (canonical(value), canonical(value) + b'\n') and digest(value) == reference,
                'TAIL_ARTIFACT_CONTENT_HASH')
        return value

    def put(self, value):
        raw = canonical(value)
        require(len(raw) + 1 <= MAX_ARTIFACT_BYTES, 'TAIL_ARTIFACT_SIZE_LIMIT')
        reference = digest(value)
        with self._exclusive():
            # A corrupt existing object is never repaired by silent replacement.
            target = self.root / 'artifacts' / (reference + '.json')
            if target.exists() or target.is_symlink():
                require(self.get(reference) == value, 'TAIL_ARTIFACT_CONFLICT')
                return reference
            try:
                original = self._checkpoint.object(reference)
            except UnknownContext:
                checkpoint_has_object = False
            else:
                checkpoint_has_object = True
            if checkpoint_has_object:
                require(original == value, 'CHECKPOINT_ARTIFACT_CONFLICT')
                return reference
            temporary = self.root / 'artifacts' / ('.' + uuid.uuid4().hex + '.tmp')
            with temporary.open('xb') as stream:
                stream.write(raw + b'\n'); stream.flush(); os.fsync(stream.fileno())
            os.link(temporary, target); temporary.unlink()
            return reference


# Explicit, adopted native entry. Diagnostic codecs above grant no permission.
RECOVERY_PROPOSAL_SHA256 = '1d167fe02fa7e6fa8480f45e5c0bb02d5d401f869e82952940311103284ee86b'
RECOVERY_WORK = 'W-TECH-QF01-CHECKPOINT-RECOVERY-20261122'
PUBLISHER_WORK = 'W-TECH-QF01-CHECKPOINT-PUBLISHER-20261122'
NEW_TECHNICAL_WORKS = frozenset((RECOVERY_WORK, PUBLISHER_WORK))
INFORMED_REVIEW_PROPOSAL_SHA256 = '706ac7b5231831cfee8d67fe2a6080a05e2bb7c9770c3d246ec5a8ca8bcb5c60'
INFORMED_REVIEWERS = ('/root/authority_review', '/root/axis_review')
INFORMED_REVIEW_NODES = ('R04_PROPOSAL@qf01-full-lesson',
    'R07_SEMANTIC@qf01-full-lesson', 'G2_AUDIT@qf01-p035')
INFORMED_FIRST_PASS_REFS = ('47f83f587abc5c97f4bc3b35cd7cc742a1aaf8b1390f5960d04daa32b1d6f660',
    'edf10aa967a23b94e68e96f7975a322e31886f16fc8ebcf3144d32043e72fff3')
INFORMED_PROPOSAL_PATH = 'work/items/'+RECOVERY_WORK+'/REVIEW_METHOD_PROPOSAL_D02.md'
INFORMED_ADOPTION_CALL_ID = 'call_27be7afbeef843249d088b530a5701b7'
INFORMED_AUTHORITY_FIELDS = frozenset(('schemaVersion','method','proposalSHA256','work',
    'checkpointEpoch','expectedHead','originalPlanSHA256','originalUsersSHA256',
    'originalContractSHA256','originalAnchor','originalSourceSHA','currentSourceSHA',
    'candidateManifestSHA256','definitionHash','implementationHash','core','reviewerRefs',
    'nodeIDs','historicalFirstPassRefs','authorMatrix','adoption','evidenceRefs',
    'independent','sourceFirst','firstPass','globalQueueCoverage'))
CURRENT_REPAIR_AFTER = {
    'src/components/textbook/GuidedMathReadingFlow.tsx': '8e07c4fd4d67b43c1de2209296c85f2a8c7852b181d819ee13f579531c34f818',
    'src/components/textbook/guided-math-reading.css': 'ca65220a401bcff9c325fe8e7f25c0be3306511092a5a6f9cb52df3f581383a8',
    'src/components/textbook/QF01ReadingRevision3.test.tsx': 'fae8664194de2344533ead564fe190be46c86b2424d3e0f9bfd4b95a41fa36d0',
    'src/domain/transformationReading.ts': '3f81a3852d477b9da6d34f18f79442dbfcebbe1b4561e6b83af64e4669957774',
    'src/domain/readingSourceViews.test.ts': '7a2916a7afc966e7bf6b2b79769e7f751931c0630140acfe547a9ade539b5b9c'}
NEARBY_REPAIR_PROPOSAL_SHA256 = '6e072c442c602947169f63bc5711e559377e685a5adffa872eccf5b56f3332cf'
NEARBY_REPAIR_PROPOSAL_PATH = 'work/items/'+RECOVERY_WORK+'/NEARBY_VISIBILITY_PROPOSAL_D03.md'
NEARBY_REPAIR_BASELINE = '247cb09b1d852d4e4fa469b3d74fb29bee053c53'
NEARBY_REPAIR_ADOPTION_CALL_ID = 'call_d8bca8dac40a458ca60d5346bbd6e8d5'
NEARBY_REPAIR_ADOPTION_QUOTE = 'D03案V2を採用し、記載範囲の公開反映とCIも許可する'
NEARBY_REPAIR_PRODUCT_PATHS = ('src/components/textbook/GuidedMathReadingFlow.tsx',
    'src/components/textbook/QF01ReadingRevision3.test.tsx')
NEARBY_REPAIR_CORE_PATHS = frozenset('workflow/'+name for name in (
    'checkpoint.py','adapters.py','runtime.py','team.py','cli.py','integration.py','definitions.py',
    'test_checkpoint.py','test_checkpoint_runtime.py','test_checkpoint_definition.py','INTEGRATION_RUNBOOK.md'))
NEARBY_REPAIR_FIELDS = frozenset(('schemaVersion','proposalSHA256','evidenceRef','transcriptionSHA256',
    'quote','source_ref','verification_level','baselineSourceSHA','candidateBeforeSHA','candidateAfterSHA',
    'allowedProductPaths','beforeRepair','afterRepair','definitionHash','implementationHash','checkpointEpoch'))


def validate_nearby_repair_record(record, *, epoch=None, check=require):
    """Validate the adopted two-path supplement without reinterpreting old proofs."""
    check(isinstance(record,dict) and set(record)==NEARBY_REPAIR_FIELDS,'D03_REPAIR_RECORD_FIELDS')
    check(record.get('schemaVersion')=='qf01-nearby-visibility-supplement/1'
        and record.get('proposalSHA256')==NEARBY_REPAIR_PROPOSAL_SHA256
        and record.get('baselineSourceSHA')==NEARBY_REPAIR_BASELINE,'D03_FIXED_PROPOSAL_BASELINE')
    check(record.get('quote')==NEARBY_REPAIR_ADOPTION_QUOTE
        and record.get('source_ref')=='request_user_input_async/'+NEARBY_REPAIR_ADOPTION_CALL_ID
        and record.get('verification_level')=='conversation_transcribed','D03_ACTUAL_ADOPTION_REQUIRED')
    for name in ('transcriptionSHA256','definitionHash','implementationHash','checkpointEpoch'):
        check(isinstance(record.get(name),str) and SHA256.fullmatch(record[name]),'D03_REPAIR_HASH:'+name)
    check(epoch is None or record['checkpointEpoch']==epoch,'D03_REPAIR_EPOCH')
    check(isinstance(record.get('evidenceRef'),str) and EVENT_ID.fullmatch(record['evidenceRef']),
          'D03_REPAIR_EVIDENCE_ID')
    for name in ('candidateBeforeSHA','candidateAfterSHA'):
        check(isinstance(record.get(name),str) and re.fullmatch(r'[0-9a-f]{40}',record[name]),
              'D03_REPAIR_CANDIDATE_SHA:'+name)
    check(record['candidateAfterSHA'] not in (record['candidateBeforeSHA'],NEARBY_REPAIR_BASELINE),
          'D03_REPAIR_NEW_CANDIDATE_REQUIRED')
    before={name:CURRENT_REPAIR_AFTER[name] for name in NEARBY_REPAIR_PRODUCT_PATHS}
    check(record.get('allowedProductPaths')==list(NEARBY_REPAIR_PRODUCT_PATHS)
        and record.get('beforeRepair')==before,'D03_EXACT_TWO_PATH_PREIMAGE')
    after=record.get('afterRepair')
    check(isinstance(after,dict) and set(after)==set(before)
        and all(isinstance(value,str) and SHA256.fullmatch(value) for value in after.values())
        and after!=before,'D03_EXACT_TWO_PATH_AFTERIMAGE')
    return copy.deepcopy(record)


def nearby_repair_adoption_file(rt, state, reference):
    """Read the actual supplemental adoption; do not mint a material approval."""
    from contracts import need, file
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,
         'D03_CHECKPOINT_WORK_REQUIRED')
    evidence=state['evidence'].get(reference,{})
    need(evidence.get('kind')=='file' and evidence.get('verification_level')!='simulation',
         'D03_ACTUAL_ADOPTION_FILE_REQUIRED')
    data=evidence.get('data',{});path=file(rt.root,data['path'])
    need(path.stat().st_size<=1_048_576,'D03_ADOPTION_FILE_LIMIT')
    raw=path.read_bytes();need(sha(raw)==data.get('sha256'),'D03_ADOPTION_FILE_CHANGED')
    adopted=strict_json(raw)
    need(adopted.get('schemaVersion')=='qf01-d03-v2-actual-user-adoption/1'
        and adopted.get('proposalSHA256')==NEARBY_REPAIR_PROPOSAL_SHA256
        and adopted.get('quote')==NEARBY_REPAIR_ADOPTION_QUOTE
        and adopted.get('source_ref')=='request_user_input_async/'+NEARBY_REPAIR_ADOPTION_CALL_ID
        and adopted.get('verification_level')=='conversation_transcribed' and adopted.get('adopted') is True,
        'D03_EXACT_ACTUAL_USER_ADOPTION')
    need(adopted.get('productPaths')==list(NEARBY_REPAIR_PRODUCT_PATHS)
        and adopted.get('publicCodePathMaximum')==20
        and adopted.get('publicProposalPath')==NEARBY_REPAIR_PROPOSAL_PATH
        and adopted.get('nativeLedgerOrLearningOrCredentialsIncluded') is False,
        'D03_ACTUAL_ADOPTION_SCOPE')
    need(sha(file(rt.root,NEARBY_REPAIR_PROPOSAL_PATH).read_bytes())==NEARBY_REPAIR_PROPOSAL_SHA256,
         'D03_FIXED_PROPOSAL_BYTES')
    return {'evidenceRef':reference,'transcriptionSHA256':sha(raw),'quote':adopted['quote'],
            'source_ref':adopted['source_ref'],'verification_level':adopted['verification_level']}


def current_nearby_repair(rt, state):
    """A supplement is current only for its actual migrated source/code/input."""
    from contracts import need, file
    from capabilities import implementation_hash
    migration=state.get('checkpoint_definition_migration',{})
    record=migration.get('repairAdoption')
    if record is None:return None
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,
         'D03_CHECKPOINT_WORK_REQUIRED')
    record=validate_nearby_repair_record(record,epoch=rt.store.checkpoint_epoch,check=need)
    need(state['plan']['work_id']==FIXED_WORK
        and record['candidateAfterSHA']==state['candidate_sha']==migration.get('candidateSHA')
        and record['definitionHash']==state['definition_hash']==migration.get('to')
        and record['implementationHash']==implementation_hash(rt),'D03_CURRENT_SOURCE_DEFINITION_SERVICE')
    adopted=nearby_repair_adoption_file(rt,state,record['evidenceRef'])
    need(all(record.get(key)==value for key,value in adopted.items()),'D03_REPAIR_ADOPTION_CHANGED')
    effective={**CURRENT_REPAIR_AFTER,**record['afterRepair']}
    need(all(sha(file(rt.root,name).read_bytes())==value for name,value in effective.items()),
         'D03_CURRENT_PRODUCT_BYTES')
    return record


MATH_RENDERING_REPAIR_PROPOSAL_SHA256 = '09a4c45c229d1b18190541a1441ee18d2b9d5d07dc62020b684b64b033d6fd85'
MATH_RENDERING_REPAIR_PROPOSAL_PATH = 'work/items/'+RECOVERY_WORK+'/MATH_PROSE_RENDERING_PROPOSAL_D04.md'
MATH_RENDERING_REPAIR_BASELINE = '900642faf76267546c5c7420b7d50a010516ca6e'
MATH_RENDERING_REPAIR_ADOPTION_CALL_ID = 'call_93a584b6ba4842a3badb87262bb07b2b'
MATH_RENDERING_REPAIR_ADOPTION_QUOTE = 'D04案を採用し、記載範囲の公開反映とCIも許可する'
MATH_RENDERING_REPAIR_PRODUCT_PATHS = NEARBY_REPAIR_PRODUCT_PATHS
MATH_RENDERING_REPAIR_CORE_PATHS = NEARBY_REPAIR_CORE_PATHS
MATH_RENDERING_REPAIR_BEFORE = {
    'src/components/textbook/GuidedMathReadingFlow.tsx':'4fb2042b5647620d504a30d334a9d36688b28f7d80fee380c0efbdd5c09ad964',
    'src/components/textbook/QF01ReadingRevision3.test.tsx':'41cdfc2a6a75e29bb68ccb959e88cbec9c6a9c96235cade13ca363fca78fc320'}
MATH_RENDERING_REPAIR_D03_EVENT_HASH = 'bad3d783c3d3c9ac40b566bf5a6d4a3eec45b0d5e8ab8f82c1a90b48a7b2f108'
MATH_RENDERING_REPAIR_D03_SUPPLEMENT_SHA256 = 'f8ebbd59f53e025d59ff1f888b5d3cb7e4f76cba6b2108087081db16ddc8e00b'
MATH_RENDERING_REPAIR_FIELDS = NEARBY_REPAIR_FIELDS | frozenset((
    'candidateBeforeManifestSHA256','originalD03MigrationEventHash','originalD03SupplementSHA256'))
MATH_RENDERING_REPAIR_IMMUTABLE_FIELDS = frozenset((
    'proposalSHA256','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level',
    'baselineSourceSHA','allowedProductPaths','beforeRepair','originalD03MigrationEventHash',
    'originalD03SupplementSHA256','checkpointEpoch'))


def validate_math_rendering_repair_record(record, *, epoch=None, check=require):
    """D04 is a separate permission; the actual D03 C record is never retagged."""
    check(isinstance(record,dict) and set(record)==MATH_RENDERING_REPAIR_FIELDS,'D04_REPAIR_RECORD_FIELDS')
    check(record.get('schemaVersion')=='qf01-math-prose-rendering-supplement/1'
        and record.get('proposalSHA256')==MATH_RENDERING_REPAIR_PROPOSAL_SHA256
        and record.get('baselineSourceSHA')==MATH_RENDERING_REPAIR_BASELINE,'D04_FIXED_PROPOSAL_BASELINE')
    check(record.get('quote')==MATH_RENDERING_REPAIR_ADOPTION_QUOTE
        and record.get('source_ref')=='request_user_input_async/'+MATH_RENDERING_REPAIR_ADOPTION_CALL_ID
        and record.get('verification_level')=='conversation_transcribed','D04_ACTUAL_ADOPTION_REQUIRED')
    for key in ('transcriptionSHA256','candidateBeforeManifestSHA256','definitionHash','implementationHash','checkpointEpoch'):
        check(isinstance(record.get(key),str) and SHA256.fullmatch(record[key]),'D04_REPAIR_HASH:'+key)
    check(epoch is None or record['checkpointEpoch']==epoch,'D04_REPAIR_EPOCH')
    check(isinstance(record.get('evidenceRef'),str) and len(record['evidenceRef'])<=128
        and EVENT_ID.fullmatch(record['evidenceRef']),'D04_REPAIR_EVIDENCE_ID')
    check(record.get('originalD03MigrationEventHash')==MATH_RENDERING_REPAIR_D03_EVENT_HASH
        and record.get('originalD03SupplementSHA256')==MATH_RENDERING_REPAIR_D03_SUPPLEMENT_SHA256,
        'D04_FIXED_D03_PREDECESSOR')
    for key in ('candidateBeforeSHA','candidateAfterSHA'):
        check(isinstance(record.get(key),str) and re.fullmatch(r'[0-9a-f]{40}',record[key]),'D04_REPAIR_CANDIDATE_SHA:'+key)
    check(record['candidateAfterSHA'] not in (record['candidateBeforeSHA'],MATH_RENDERING_REPAIR_BASELINE),
          'D04_NEW_CANDIDATE_REQUIRED')
    check(record.get('allowedProductPaths')==list(MATH_RENDERING_REPAIR_PRODUCT_PATHS)
        and record.get('beforeRepair')==MATH_RENDERING_REPAIR_BEFORE,'D04_EXACT_C_TWO_PATH_PREIMAGE')
    after=record.get('afterRepair')
    check(isinstance(after,dict) and set(after)==set(MATH_RENDERING_REPAIR_BEFORE)
        and all(isinstance(v,str) and SHA256.fullmatch(v) for v in after.values())
        and after!=MATH_RENDERING_REPAIR_BEFORE,'D04_EXACT_TWO_PATH_AFTERIMAGE')
    return copy.deepcopy(record)


def validate_math_rendering_repair_continuation(previous, current, *, earlier_after=(), check=require):
    validate_math_rendering_repair_record(current,check=check)
    if previous is None:
        check(current['candidateBeforeSHA']==MATH_RENDERING_REPAIR_BASELINE,'D04_FIRST_MIGRATION_REQUIRES_C')
    else:
        validate_math_rendering_repair_record(previous,check=check)
        check(all(current[k]==previous[k] for k in MATH_RENDERING_REPAIR_IMMUTABLE_FIELDS),
              'D04_PRESERVED_SUPPLEMENTAL_ADOPTION')
        check(current['candidateBeforeSHA']==previous['candidateAfterSHA'],'D04_ACTUAL_PREVIOUS_CANDIDATE')
        check(current['afterRepair']==previous['afterRepair']
            or current['afterRepair'] not in earlier_after,'D04_OLD_AFTERIMAGE_ROLLBACK')
    return copy.deepcopy(current)


def math_rendering_repair_adoption_file(rt, state, reference):
    from contracts import need, file
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,
         'D04_CHECKPOINT_WORK_REQUIRED')
    evidence=state['evidence'].get(reference,{})
    need(evidence.get('kind')=='file' and evidence.get('verification_level')!='simulation',
         'D04_ACTUAL_ADOPTION_FILE_REQUIRED')
    data=evidence.get('data',{});path=file(rt.root,data['path'])
    need(path.stat().st_size<=1_048_576,'D04_ADOPTION_FILE_LIMIT')
    raw=path.read_bytes();need(sha(raw)==data.get('sha256'),'D04_ADOPTION_FILE_CHANGED')
    adopted=strict_json(raw)
    need(adopted.get('schemaVersion')=='qf01-d04-actual-user-adoption/1'
        and adopted.get('proposalSHA256')==MATH_RENDERING_REPAIR_PROPOSAL_SHA256
        and adopted.get('quote')==MATH_RENDERING_REPAIR_ADOPTION_QUOTE
        and adopted.get('source_ref')=='request_user_input_async/'+MATH_RENDERING_REPAIR_ADOPTION_CALL_ID
        and adopted.get('verification_level')=='conversation_transcribed' and adopted.get('adopted') is True,
        'D04_EXACT_ACTUAL_USER_ADOPTION')
    need(adopted.get('baselineSourceSHA')==MATH_RENDERING_REPAIR_BASELINE
        and adopted.get('productPaths')==list(MATH_RENDERING_REPAIR_PRODUCT_PATHS)
        and adopted.get('publicCodePathMaximum')==20
        and adopted.get('publicProposalPath')==MATH_RENDERING_REPAIR_PROPOSAL_PATH
        and adopted.get('nativeLedgerOrLearningOrCredentialsIncluded') is False
        and adopted.get('originalD03MigrationEventHash')==MATH_RENDERING_REPAIR_D03_EVENT_HASH
        and adopted.get('originalD03SupplementSHA256')==MATH_RENDERING_REPAIR_D03_SUPPLEMENT_SHA256,
        'D04_ACTUAL_ADOPTION_SCOPE')
    need(sha(file(rt.root,MATH_RENDERING_REPAIR_PROPOSAL_PATH).read_bytes())==MATH_RENDERING_REPAIR_PROPOSAL_SHA256,
         'D04_FIXED_PROPOSAL_BYTES')
    return {'evidenceRef':reference,'transcriptionSHA256':sha(raw),'quote':adopted['quote'],
            'source_ref':adopted['source_ref'],'verification_level':adopted['verification_level']}


def preserved_nearby_repair(rt, state):
    """For D04, authenticate historical C without pretending its core is D."""
    from contracts import need
    migration=state.get('checkpoint_definition_migration',{})
    math_repair=migration.get('mathRenderingRepair')
    if math_repair is None:return current_nearby_repair(rt,state)
    validate_math_rendering_repair_record(math_repair,epoch=rt.store.checkpoint_epoch,check=need)
    original=[e for e in rt.store.suffix_events() if e['hash']==MATH_RENDERING_REPAIR_D03_EVENT_HASH]
    need(len(original)==1 and original[0]['work']==FIXED_WORK
        and original[0]['kind']=='checkpoint_definition_migrated','D04_AUTHENTIC_D03_EVENT_REQUIRED')
    payload=original[0]['payload'];nearby=payload.get('repairAdoption')
    validate_nearby_repair_record(nearby,epoch=rt.store.checkpoint_epoch,check=need)
    need(digest(nearby)==MATH_RENDERING_REPAIR_D03_SUPPLEMENT_SHA256
        and payload.get('candidateSHA')==nearby['candidateAfterSHA']==MATH_RENDERING_REPAIR_BASELINE
        and nearby['afterRepair']==MATH_RENDERING_REPAIR_BEFORE
        and migration.get('repairAdoption')==nearby,'D04_PRESERVED_D03_C_RECORD')
    adopted=nearby_repair_adoption_file(rt,state,nearby['evidenceRef'])
    need(all(nearby.get(k)==v for k,v in adopted.items()),'D04_ORIGINAL_D03_ADOPTION_CHANGED')
    return copy.deepcopy(nearby)


def current_math_rendering_repair(rt, state):
    from contracts import need, file
    from capabilities import implementation_hash
    migration=state.get('checkpoint_definition_migration',{})
    record=migration.get('mathRenderingRepair')
    if record is None:return None
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,'D04_CHECKPOINT_WORK_REQUIRED')
    record=validate_math_rendering_repair_record(record,epoch=rt.store.checkpoint_epoch,check=need)
    need(record['candidateAfterSHA']==state['candidate_sha']==migration.get('candidateSHA')
        and record['definitionHash']==state['definition_hash']==migration.get('to')
        and record['implementationHash']==implementation_hash(rt),'D04_CURRENT_SOURCE_DEFINITION_SERVICE')
    adopted=math_rendering_repair_adoption_file(rt,state,record['evidenceRef'])
    need(all(record.get(k)==v for k,v in adopted.items()),'D04_REPAIR_ADOPTION_CHANGED')
    preserved_nearby_repair(rt,state)
    effective={**CURRENT_REPAIR_AFTER,**record['afterRepair']}
    need(all(sha(file(rt.root,p).read_bytes())==v for p,v in effective.items()),'D04_CURRENT_PRODUCT_BYTES')
    return record


MIXED_INLINE_REPAIR_PROPOSAL_SHA256 = '68fe1a1431a1ac915bab6f4cbf7225aa380448cbbb611e2a68dc1cfe6de03000'
MIXED_INLINE_REPAIR_INVENTORY_SHA256 = '474f3e40d743bdfdbb35c361049c165b605dedd160b0fb63f17779eb0a5d09e8'
MIXED_INLINE_REPAIR_PROPOSAL_PATH = 'work/items/'+RECOVERY_WORK+'/MIXED_INLINE_SURFACES_PROPOSAL_D05.md'
MIXED_INLINE_REPAIR_BASELINE = '249cc8ee4648bc86897e66e3c9b5847e5592e5c1'
MIXED_INLINE_REPAIR_ADOPTION_CALL_ID = 'call_cdb41ee1e0fc4a1c94d7a17ddc35cc30'
MIXED_INLINE_REPAIR_ADOPTION_QUOTE = 'D05 V2を採用し、記載範囲の公開反映とCIも許可する'
MIXED_INLINE_REPAIR_PRODUCT_PATHS = NEARBY_REPAIR_PRODUCT_PATHS
MIXED_INLINE_REPAIR_CORE_PATHS = NEARBY_REPAIR_CORE_PATHS
MIXED_INLINE_REPAIR_BEFORE = {
    'src/components/textbook/GuidedMathReadingFlow.tsx':'a6cdaeff9ab4e1b7b8e78006475a9ef19ce1b1bdb57546ccff7c8dad1980ee6c',
    'src/components/textbook/QF01ReadingRevision3.test.tsx':'c72637c2de40e5fab336f9eba896862d74dda11a4477036b4236c345acb1cebe'}
MIXED_INLINE_REPAIR_D04_EVENT_HASH = '166dc5ce79778d4efa2772f258a80c9b91db6b245ad067e4504ee1b075bc0a50'
MIXED_INLINE_REPAIR_D04_SUPPLEMENT_SHA256 = '39564d4973394141a0b1e50b7e4c1ee7712c0230ca14f5ce4ed318446ef173cb'
MIXED_INLINE_REPAIR_FIELDS = (MATH_RENDERING_REPAIR_FIELDS - {
    'originalD03MigrationEventHash','originalD03SupplementSHA256'}) | {
    'inventorySHA256','originalD04MigrationEventHash','originalD04SupplementSHA256'}
MIXED_INLINE_REPAIR_IMMUTABLE_FIELDS = (MATH_RENDERING_REPAIR_IMMUTABLE_FIELDS - {
    'originalD03MigrationEventHash','originalD03SupplementSHA256'}) | {
    'inventorySHA256','originalD04MigrationEventHash','originalD04SupplementSHA256'}


def validate_mixed_inline_repair_record(record, *, epoch=None, check=require):
    check(isinstance(record,dict) and set(record)==MIXED_INLINE_REPAIR_FIELDS,'D05_REPAIR_RECORD_FIELDS')
    check(record.get('schemaVersion')=='qf01-mixed-inline-surfaces-supplement/1'
        and record.get('proposalSHA256')==MIXED_INLINE_REPAIR_PROPOSAL_SHA256
        and record.get('inventorySHA256')==MIXED_INLINE_REPAIR_INVENTORY_SHA256
        and record.get('baselineSourceSHA')==MIXED_INLINE_REPAIR_BASELINE,'D05_FIXED_PROPOSAL_BASELINE_INVENTORY')
    check(record.get('quote')==MIXED_INLINE_REPAIR_ADOPTION_QUOTE
        and record.get('source_ref')=='request_user_input_async/'+MIXED_INLINE_REPAIR_ADOPTION_CALL_ID
        and record.get('verification_level')=='conversation_transcribed','D05_ACTUAL_ADOPTION_REQUIRED')
    for key in ('transcriptionSHA256','candidateBeforeManifestSHA256','definitionHash','implementationHash','checkpointEpoch'):
        check(isinstance(record.get(key),str) and SHA256.fullmatch(record[key]),'D05_REPAIR_HASH:'+key)
    check(epoch is None or record['checkpointEpoch']==epoch,'D05_REPAIR_EPOCH')
    check(isinstance(record.get('evidenceRef'),str) and len(record['evidenceRef'])<=128
        and EVENT_ID.fullmatch(record['evidenceRef']),'D05_REPAIR_EVIDENCE_ID')
    check(record.get('originalD04MigrationEventHash')==MIXED_INLINE_REPAIR_D04_EVENT_HASH
        and record.get('originalD04SupplementSHA256')==MIXED_INLINE_REPAIR_D04_SUPPLEMENT_SHA256,
        'D05_FIXED_D04_PREDECESSOR')
    for key in ('candidateBeforeSHA','candidateAfterSHA'):
        check(isinstance(record.get(key),str) and re.fullmatch(r'[0-9a-f]{40}',record[key]),'D05_REPAIR_CANDIDATE_SHA:'+key)
    check(record['candidateAfterSHA'] not in (record['candidateBeforeSHA'],MIXED_INLINE_REPAIR_BASELINE),'D05_NEW_CANDIDATE_REQUIRED')
    check(record.get('allowedProductPaths')==list(MIXED_INLINE_REPAIR_PRODUCT_PATHS)
        and record.get('beforeRepair')==MIXED_INLINE_REPAIR_BEFORE,'D05_EXACT_D3_TWO_PATH_PREIMAGE')
    after=record.get('afterRepair')
    check(isinstance(after,dict) and set(after)==set(MIXED_INLINE_REPAIR_BEFORE)
        and all(isinstance(v,str) and SHA256.fullmatch(v) for v in after.values())
        and after!=MIXED_INLINE_REPAIR_BEFORE,'D05_EXACT_TWO_PATH_AFTERIMAGE')
    return copy.deepcopy(record)


def validate_mixed_inline_repair_continuation(previous, current, *, earlier_after=(), check=require):
    validate_mixed_inline_repair_record(current,check=check)
    if previous is None:
        check(current['candidateBeforeSHA']==MIXED_INLINE_REPAIR_BASELINE,'D05_FIRST_MIGRATION_REQUIRES_D3')
        check(current['afterRepair'] not in earlier_after,'D05_OLD_AFTERIMAGE_ROLLBACK')
    else:
        validate_mixed_inline_repair_record(previous,check=check)
        check(all(current[k]==previous[k] for k in MIXED_INLINE_REPAIR_IMMUTABLE_FIELDS),'D05_PRESERVED_SUPPLEMENTAL_ADOPTION')
        check(current['candidateBeforeSHA']==previous['candidateAfterSHA'],'D05_ACTUAL_PREVIOUS_CANDIDATE')
        check(current['afterRepair']==previous['afterRepair'] or current['afterRepair'] not in earlier_after,'D05_OLD_AFTERIMAGE_ROLLBACK')
    return copy.deepcopy(current)


def mixed_inline_earlier_after(math_records, *, check=require):
    """Known B/C preimages and authenticated D04 afterimages remain forbidden."""
    check(isinstance(math_records,list),'D05_ACTUAL_D04_HISTORY_REQUIRED')
    for record in math_records:validate_math_rendering_repair_record(record,check=check)
    return [{p:CURRENT_REPAIR_AFTER[p] for p in MIXED_INLINE_REPAIR_PRODUCT_PATHS},
        copy.deepcopy(MATH_RENDERING_REPAIR_BEFORE),*[copy.deepcopy(r['afterRepair']) for r in math_records]]


def mixed_inline_repair_adoption_file(rt, state, reference):
    from contracts import need, file
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,'D05_CHECKPOINT_WORK_REQUIRED')
    evidence=state['evidence'].get(reference,{})
    need(evidence.get('kind')=='file' and evidence.get('verification_level')!='simulation','D05_ACTUAL_ADOPTION_FILE_REQUIRED')
    data=evidence.get('data',{});path=file(rt.root,data['path'])
    need(path.stat().st_size<=1_048_576,'D05_ADOPTION_FILE_LIMIT')
    raw=path.read_bytes();need(sha(raw)==data.get('sha256'),'D05_ADOPTION_FILE_CHANGED')
    adopted=strict_json(raw)
    need(adopted.get('schemaVersion')=='qf01-d05-actual-user-adoption/1'
        and adopted.get('proposalSHA256')==MIXED_INLINE_REPAIR_PROPOSAL_SHA256
        and adopted.get('inventorySHA256')==MIXED_INLINE_REPAIR_INVENTORY_SHA256
        and adopted.get('quote')==MIXED_INLINE_REPAIR_ADOPTION_QUOTE
        and adopted.get('source_ref')=='request_user_input_async/'+MIXED_INLINE_REPAIR_ADOPTION_CALL_ID
        and adopted.get('verification_level')=='conversation_transcribed' and adopted.get('adopted') is True,'D05_EXACT_ACTUAL_USER_ADOPTION')
    need(adopted.get('baselineSourceSHA')==MIXED_INLINE_REPAIR_BASELINE
        and adopted.get('productPaths')==list(MIXED_INLINE_REPAIR_PRODUCT_PATHS)
        and adopted.get('beforeRepair')==MIXED_INLINE_REPAIR_BEFORE
        and adopted.get('publicCodePathMaximum')==20 and adopted.get('publicProposalPath')==MIXED_INLINE_REPAIR_PROPOSAL_PATH
        and adopted.get('nativeLedgerOrLearningOrCredentialsIncluded') is False
        and adopted.get('originalD04MigrationEventHash')==MIXED_INLINE_REPAIR_D04_EVENT_HASH
        and adopted.get('originalD04SupplementSHA256')==MIXED_INLINE_REPAIR_D04_SUPPLEMENT_SHA256,'D05_ACTUAL_ADOPTION_SCOPE')
    need(sha(file(rt.root,MIXED_INLINE_REPAIR_PROPOSAL_PATH).read_bytes())==MIXED_INLINE_REPAIR_PROPOSAL_SHA256,'D05_FIXED_PROPOSAL_BYTES')
    return {'evidenceRef':reference,'transcriptionSHA256':sha(raw),'quote':adopted['quote'],
            'source_ref':adopted['source_ref'],'verification_level':adopted['verification_level']}


def preserved_math_rendering_repair(rt, state):
    from contracts import need
    migration=state.get('checkpoint_definition_migration',{})
    mixed=migration.get('mixedInlineRepair')
    if mixed is None:return current_math_rendering_repair(rt,state)
    validate_mixed_inline_repair_record(mixed,epoch=rt.store.checkpoint_epoch,check=need)
    original=[e for e in rt.store.suffix_events() if e['hash']==MIXED_INLINE_REPAIR_D04_EVENT_HASH]
    need(len(original)==1 and original[0]['work']==FIXED_WORK
        and original[0]['kind']=='checkpoint_definition_migrated','D05_AUTHENTIC_D04_EVENT_REQUIRED')
    payload=original[0]['payload'];math_repair=payload.get('mathRenderingRepair')
    validate_math_rendering_repair_record(math_repair,epoch=rt.store.checkpoint_epoch,check=need)
    need(digest(math_repair)==MIXED_INLINE_REPAIR_D04_SUPPLEMENT_SHA256
        and payload.get('candidateSHA')==math_repair['candidateAfterSHA']==MIXED_INLINE_REPAIR_BASELINE
        and math_repair['afterRepair']==MIXED_INLINE_REPAIR_BEFORE
        and migration.get('mathRenderingRepair')==math_repair,'D05_PRESERVED_D04_D3_RECORD')
    adopted=math_rendering_repair_adoption_file(rt,state,math_repair['evidenceRef'])
    need(all(math_repair.get(k)==v for k,v in adopted.items()),'D05_ORIGINAL_D04_ADOPTION_CHANGED')
    preserved_nearby_repair(rt,state)
    return copy.deepcopy(math_repair)


def current_mixed_inline_repair(rt, state):
    from contracts import need, file
    from capabilities import implementation_hash
    migration=state.get('checkpoint_definition_migration',{});record=migration.get('mixedInlineRepair')
    if record is None:return None
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,'D05_CHECKPOINT_WORK_REQUIRED')
    record=validate_mixed_inline_repair_record(record,epoch=rt.store.checkpoint_epoch,check=need)
    need(record['candidateAfterSHA']==state['candidate_sha']==migration.get('candidateSHA')
        and record['definitionHash']==state['definition_hash']==migration.get('to')
        and record['implementationHash']==implementation_hash(rt),'D05_CURRENT_SOURCE_DEFINITION_SERVICE')
    adopted=mixed_inline_repair_adoption_file(rt,state,record['evidenceRef'])
    need(all(record.get(k)==v for k,v in adopted.items()),'D05_REPAIR_ADOPTION_CHANGED')
    preserved_math_rendering_repair(rt,state)
    need(all(sha(file(rt.root,p).read_bytes())==v for p,v in {**CURRENT_REPAIR_AFTER,**record['afterRepair']}.items()),'D05_CURRENT_PRODUCT_BYTES')
    return record


INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256 = 'de658139cbba61090ff66976a539cf15fb3b60f1147cbc73be4e1a82a1cef7f1'
INLINE_LAYOUT_REPAIR_PROPOSAL_PATH = 'work/items/'+RECOVERY_WORK+'/INLINE_LAYOUT_WIDTH_PROPOSAL_D06.md'
INLINE_LAYOUT_REPAIR_ADOPTION_CALL_ID = 'call_0076d49fb62e4803bbb4e8a70ead98f6'
INLINE_LAYOUT_REPAIR_ADOPTION_QUOTE = 'D06案を採用し、記載範囲の公開反映とCIも許可する'
INLINE_LAYOUT_ORIGINAL_D05_ADOPTION_SHA256 = '474e62a3fa2fce89bb65c2efea8b486cfc4896c7a1a05de5fe23ea01bdb9f4cb'
INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256 = '3de5ae111f4b42daf543e77f5e410477a7c91227787bedfa8242b75437e94bbb'
INLINE_LAYOUT_WORKING_D05_PRODUCT = {
    'src/components/textbook/GuidedMathReadingFlow.tsx':'b891ae407065fbedc4631b5eb949e9568a298ec8a026162f9caf495dff665126',
    'src/components/textbook/QF01ReadingRevision3.test.tsx':'f62b79a47e859d4b7ce64bca5544df1e58f92f849a43de21eaeba8364ebba270'}
INLINE_LAYOUT_REPAIR_FIELDS = frozenset(('schemaVersion','proposalSHA256','evidenceRef','transcriptionSHA256',
    'quote','source_ref','verification_level','mixedInlineRepairSHA256','checkpointEpoch','allowedProductPaths'))


def validate_inline_layout_repair_record(record, *, mixed=None, epoch=None, check=require):
    check(isinstance(record,dict) and set(record)==INLINE_LAYOUT_REPAIR_FIELDS,'D06_EXACT_LAYOUT_RECORD_FIELDS')
    check(record.get('schemaVersion')=='qf01-mixed-inline-layout-supplement/1'
        and record.get('proposalSHA256')==INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256,'D06_FIXED_LAYOUT_PROPOSAL')
    check(record.get('quote')==INLINE_LAYOUT_REPAIR_ADOPTION_QUOTE
        and record.get('source_ref')=='request_user_input_async/'+INLINE_LAYOUT_REPAIR_ADOPTION_CALL_ID
        and record.get('verification_level')=='conversation_transcribed','D06_ACTUAL_ADOPTION_REQUIRED')
    for key in ('transcriptionSHA256','mixedInlineRepairSHA256','checkpointEpoch'):
        check(isinstance(record.get(key),str) and SHA256.fullmatch(record[key]),'D06_LAYOUT_HASH:'+key)
    check(epoch is None or record['checkpointEpoch']==epoch,'D06_LAYOUT_EPOCH')
    check(isinstance(record.get('evidenceRef'),str) and len(record['evidenceRef'])<=128
        and EVENT_ID.fullmatch(record['evidenceRef']),'D06_LAYOUT_EVIDENCE_ID')
    check(record.get('allowedProductPaths')==list(MIXED_INLINE_REPAIR_PRODUCT_PATHS),'D06_EXACT_TWO_PRODUCT_PATHS')
    if mixed is not None:
        validate_mixed_inline_repair_record(mixed,epoch=record['checkpointEpoch'],check=check)
        check(record['mixedInlineRepairSHA256']==digest(mixed),'D06_SAME_EVENT_D05_RECORD_REQUIRED')
        check(mixed['transcriptionSHA256']==INLINE_LAYOUT_ORIGINAL_D05_ADOPTION_SHA256,'D06_ORIGINAL_ACTUAL_D05_ADOPTION_REQUIRED')
    return copy.deepcopy(record)


def validate_inline_layout_repair_continuation(previous,current, *, mixed,previous_mixed=None,check=require):
    check(isinstance(mixed,dict),'D06_CURRENT_D05_ALIAS_REQUIRED')
    validate_inline_layout_repair_record(current,mixed=mixed,check=check)
    if previous is not None:
        check(isinstance(previous_mixed,dict),'D06_PREVIOUS_D05_ALIAS_REQUIRED')
        validate_inline_layout_repair_record(previous,mixed=previous_mixed,check=check)
        check(all(current[k]==previous[k] for k in INLINE_LAYOUT_REPAIR_FIELDS if k!='mixedInlineRepairSHA256'),
            'D06_PRESERVED_SUPPLEMENTAL_ADOPTION')
    return copy.deepcopy(current)


def inline_layout_repair_adoption_file(rt,state,reference):
    from contracts import need,file
    need(getattr(rt.store,'checkpoint_mode',False) and state['plan']['work_id']==FIXED_WORK,'D06_CHECKPOINT_WORK_REQUIRED')
    evidence=state['evidence'].get(reference,{})
    need(evidence.get('kind')=='file' and evidence.get('verification_level')!='simulation','D06_ACTUAL_ADOPTION_FILE_REQUIRED')
    data=evidence.get('data',{});path=file(rt.root,data['path'])
    need(path.stat().st_size<=1_048_576,'D06_ADOPTION_FILE_LIMIT')
    raw=path.read_bytes();need(sha(raw)==data.get('sha256')==INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256,'D06_ADOPTION_FILE_CHANGED');adopted=strict_json(raw)
    need(adopted.get('schemaVersion')=='qf01-d06-actual-user-adoption/1'
        and adopted.get('proposalSHA256')==INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256
        and adopted.get('quote')==INLINE_LAYOUT_REPAIR_ADOPTION_QUOTE
        and adopted.get('source_ref')=='request_user_input_async/'+INLINE_LAYOUT_REPAIR_ADOPTION_CALL_ID
        and adopted.get('verification_level')=='conversation_transcribed' and adopted.get('adopted') is True,
        'D06_EXACT_ACTUAL_USER_ADOPTION')
    need(adopted.get('baselineSourceSHA')==MIXED_INLINE_REPAIR_BASELINE
        and adopted.get('productPaths')==list(MIXED_INLINE_REPAIR_PRODUCT_PATHS)
        and adopted.get('workingD05ProductSHA256')==INLINE_LAYOUT_WORKING_D05_PRODUCT
        and adopted.get('originalD05ProposalSHA256')==MIXED_INLINE_REPAIR_PROPOSAL_SHA256
        and adopted.get('originalD05ActualAdoptionSHA256')==INLINE_LAYOUT_ORIGINAL_D05_ADOPTION_SHA256
        and adopted.get('publicCodePathMaximum')==20 and adopted.get('publicProposalPathMaximum')==2
        and adopted.get('publicProposalPath')==INLINE_LAYOUT_REPAIR_PROPOSAL_PATH
        and adopted.get('originalD05PublicProposalPath')==MIXED_INLINE_REPAIR_PROPOSAL_PATH
        and adopted.get('CIExecutionAuthorized') is True and adopted.get('nativeLedgerOrLearningOrCredentialsIncluded') is False
        and adopted.get('jointMigrationRequired') is True and adopted.get('intermediateD05MigrationOrT02Performed') is False,
        'D06_ACTUAL_ADOPTION_SCOPE_AND_JOINT_MIGRATION')
    need(sha(file(rt.root,INLINE_LAYOUT_REPAIR_PROPOSAL_PATH).read_bytes())==INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256,
        'D06_FIXED_PROPOSAL_BYTES')
    return {'evidenceRef':reference,'transcriptionSHA256':sha(raw),'quote':adopted['quote'],
        'source_ref':adopted['source_ref'],'verification_level':adopted['verification_level']}


def current_inline_layout_repair(rt,state, *, mixed=None):
    from contracts import need
    migration=state.get('checkpoint_definition_migration',{});record=migration.get('inlineLayoutRepair')
    if record is None:return None
    mixed=current_mixed_inline_repair(rt,state) if mixed is None else mixed
    need(mixed is not None,'D06_CURRENT_D05_RECORD_REQUIRED')
    record=validate_inline_layout_repair_record(record,mixed=mixed,epoch=rt.store.checkpoint_epoch,check=need)
    adopted=inline_layout_repair_adoption_file(rt,state,record['evidenceRef'])
    need(all(record.get(k)==v for k,v in adopted.items()),'D06_REPAIR_ADOPTION_CHANGED')
    return record


EXAMPLE_MARKER_FONT_PROPOSAL_SHA256 = '489a885be971ed7486355002c7938ef568c64993605c7a30b21d1684632a09d6'
EXAMPLE_MARKER_FONT_PROPOSAL_ID = 'P-QF01-EXAMPLE-MARKER-MATH-FONT-D07'
EXAMPLE_MARKER_FONT_PROPOSAL_PATH = 'work/items/'+RECOVERY_WORK+'/EXAMPLE_MARKER_MATH_FONT_PROPOSAL_D07.md'
EXAMPLE_MARKER_FONT_TRANSCRIPT_SHA256 = '1564aa5ff71e6df6ab9adb3049b0bfbb178d304bfff0cb4fc19e3c838afbbc77'
EXAMPLE_MARKER_FONT_BASELINE = '3918123a43ea6c413f30a5a83cf641a554bf7a00'
EXAMPLE_MARKER_FONT_BEFORE = dict(zip(MIXED_INLINE_REPAIR_PRODUCT_PATHS, (
    '4cae8980953fbff2ad3e4f6315b9621ce17e1dd1b8cf1db47b229684a4fa8aa0',
    'effbd220021f6ffa01261e394015ce146f275707e1b28b37650b72576cc5a9eb',
)))
EXAMPLE_MARKER_FONT_AFTER = dict(zip(MIXED_INLINE_REPAIR_PRODUCT_PATHS, (
    '57a54db09b7291aff465e681d9ddc65d548c99cd52ad6064d926af4197a04c4b',
    'e805b6aced78fb03fafc3657ab4513b73cc13003f8483a2fef08b253297bb350',
)))

def example_marker_font_transcript(record):
    return {key:record.get(key) for key in ('schemaVersion','proposalSHA256','quote','source_ref',
        'questionItemIndex','verification_level')}


def example_marker_font_adoption_file(rt, state, reference):
    from contracts import file, need
    evidence=state['evidence'].get(reference,{})
    data=evidence.get('data',{})
    need(evidence.get('kind')=='file' and evidence.get('verification_level')=='tool_result_transcribed'
        and data.get('sha256')==EXAMPLE_MARKER_FONT_TRANSCRIPT_SHA256,'D07_ACTUAL_ADOPTION_FILE_REQUIRED')
    raw=read_regular(file(rt.root,data['path']),4096)
    need(sha(raw)==EXAMPLE_MARKER_FONT_TRANSCRIPT_SHA256,'D07_ACTUAL_ADOPTION_BYTES')
    adopted=strict_json(raw)
    need(isinstance(adopted,dict) and adopted==example_marker_font_transcript(adopted)
        and evidence.get('source_ref')==adopted['source_ref'],'D07_EXACT_ACTUAL_ADOPTION')
    need(sha(read_regular(file(rt.root,EXAMPLE_MARKER_FONT_PROPOSAL_PATH),65536))
        ==EXAMPLE_MARKER_FONT_PROPOSAL_SHA256,'D07_FIXED_PROPOSAL_BYTES')
    return {**adopted,'evidenceRef':reference,'transcriptionSHA256':sha(raw)}


def validate_example_marker_font_transition(previous, current, *, previous_mixed, mixed,
                                            previous_layout, layout, check=require):
    if current is None:
        check(previous is None,'D07_ADOPTION_CANNOT_BE_STRIPPED')
        if previous_layout is not None:
            check(isinstance(mixed,dict) and mixed.get('afterRepair')==previous_mixed['afterRepair'],
                'D06_PRODUCT_CHANGE_REQUIRES_ADOPTION')
        return
    check(isinstance(current,dict) and set(current)=={'schemaVersion','proposalSHA256','quote','source_ref',
        'questionItemIndex','verification_level','evidenceRef','transcriptionSHA256'},'D07_EXACT_REPAIR_FIELDS')
    transcript=example_marker_font_transcript(current)
    raw=(json.dumps(transcript,ensure_ascii=False,indent=2)+'\n').encode('utf-8')
    check(current['schemaVersion']=='qf01-d07-actual-user-adoption/1'
        and current['proposalSHA256']==EXAMPLE_MARKER_FONT_PROPOSAL_SHA256
        and sha(raw)==EXAMPLE_MARKER_FONT_TRANSCRIPT_SHA256
        and type(current['questionItemIndex']) is int and current['questionItemIndex']==0
        and current['verification_level']=='conversation_transcribed'
        and current['transcriptionSHA256']==EXAMPLE_MARKER_FONT_TRANSCRIPT_SHA256
        and isinstance(current['evidenceRef'],str) and EVENT_ID.fullmatch(current['evidenceRef']),
        'D07_EXACT_ADOPTION_RECORD')
    check(previous_layout is not None and layout is not None and previous_mixed is not None and mixed is not None,
        'D07_PRESERVED_D06_REQUIRED')
    check(mixed['afterRepair']==EXAMPLE_MARKER_FONT_AFTER,'D07_EXACT_PRODUCT_AFTERIMAGE')
    if previous is None:
        check(mixed['candidateBeforeSHA']==EXAMPLE_MARKER_FONT_BASELINE
            and previous_mixed['afterRepair']==EXAMPLE_MARKER_FONT_BEFORE,'D07_EXACT_D06_PREIMAGE')
    else:
        check(current==previous and previous_mixed['afterRepair']==EXAMPLE_MARKER_FONT_AFTER,
            'D07_PRESERVED_ADOPTION_AND_PRODUCT')


def current_product_repair_context(rt, state):
    mixed=current_mixed_inline_repair(rt,state)
    math_repair=preserved_math_rendering_repair(rt,state) if mixed else current_math_rendering_repair(rt,state)
    nearby=preserved_nearby_repair(rt,state) if math_repair else current_nearby_repair(rt,state)
    layout=current_inline_layout_repair(rt,state,mixed=mixed)
    font=state.get('checkpoint_definition_migration',{}).get('exampleMarkerFontRepair')
    if font is not None:
        from contracts import need
        need(layout is not None and mixed['afterRepair']==EXAMPLE_MARKER_FONT_AFTER,'D07_CURRENT_REPAIR_BYTES')
        need(font==example_marker_font_adoption_file(rt,state,font['evidenceRef']),'D07_REPAIR_ADOPTION_CHANGED')
    return {'nearbyRepair':nearby,'mathRenderingRepair':math_repair,'mixedInlineRepair':mixed,'inlineLayoutRepair':layout,
            'exampleMarkerFontRepair':font,
            'effectiveAfter':{**CURRENT_REPAIR_AFTER,**((mixed or math_repair or nearby or {}).get('afterRepair',{}))},
            'ownerProposalSHA256':EXAMPLE_MARKER_FONT_PROPOSAL_SHA256 if font else INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256 if layout else MIXED_INLINE_REPAIR_PROPOSAL_SHA256 if mixed else MATH_RENDERING_REPAIR_PROPOSAL_SHA256 if math_repair else
                NEARBY_REPAIR_PROPOSAL_SHA256 if nearby else INFORMED_REVIEW_PROPOSAL_SHA256}


def validate_math_rendering_owner_revision(owner_state, primary_state, new_plan, *,
                                          original_plan, math_records, epoch, mixed_records=None, layout_records=None, check=require):
    """Only rebind the already adopted D04 owner's source and two protections.

    Inputs are actual prior replay states, not a caller's historical claim.
    No file, Git, artifact or ledger access occurs here. Runtime additionally
    checks the current adoption/Git/core and CAS; suffix replay supplies only
    previously authenticated records and the last actual owner proof.
    """
    before=owner_state.get('plan',{});after=new_plan
    migration=primary_state.get('checkpoint_definition_migration',{})
    font=migration.get('exampleMarkerFontRepair')
    before_proposal=before.get('proposal',{}).get('hash')
    had_font=before_proposal==EXAMPLE_MARKER_FONT_PROPOSAL_SHA256
    is_layout=had_font or before_proposal==INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256
    is_mixed=is_layout or before.get('proposal',{}).get('hash')==MIXED_INLINE_REPAIR_PROPOSAL_SHA256
    proposal=INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256 if is_layout else MIXED_INLINE_REPAIR_PROPOSAL_SHA256 if is_mixed else MATH_RENDERING_REPAIR_PROPOSAL_SHA256
    repair_key='mixedInlineRepair' if is_mixed else 'mathRenderingRepair'
    records=mixed_records if is_mixed else math_records
    validate=validate_mixed_inline_repair_record if is_mixed else validate_math_rendering_repair_record
    continuation=validate_mixed_inline_repair_continuation if is_mixed else validate_math_rendering_repair_continuation
    check(isinstance(after,dict) and isinstance(before,dict)
        and before.get('work_id')==after.get('work_id')==RECOVERY_WORK
        and before.get('profile')==after.get('profile')=='technical'
        and before.get('parent_work')==after.get('parent_work')==FIXED_WORK
        and not before.get('workflow_version') and not before.get('simulation'),
        'D04_OWNER_REVISION_WORK_SCOPE')
    for state in (owner_state,primary_state):
        check(not state.get('claims') and state.get('paused',False) is False
            and not any(not p.get('completed') for p in state.get('patches',{}).values())
            and not any(not p.get('outcome') for p in state.get('external',{}).values()),
            'D04_OWNER_REVISION_OPERATION_UNCERTAIN')
    bp=before.get('proposal',{});ap=after.get('proposal',{})
    next_proposal=proposal
    proposal_changes={'currentMaterialSourceSHA'}
    if font is not None:
        check(is_layout and ap.get('id')==EXAMPLE_MARKER_FONT_PROPOSAL_ID,'D07_OWNER_NEW_ADOPTION_REQUIRED')
        next_proposal=EXAMPLE_MARKER_FONT_PROPOSAL_SHA256
        if not had_font:
            proposal_changes.update(('id','hash'))
    check(not had_font or font is not None,'D07_OWNER_ADOPTION_CANNOT_BE_STRIPPED')
    check(isinstance(bp,dict) and isinstance(ap,dict)
        and bp.get('hash')==(EXAMPLE_MARKER_FONT_PROPOSAL_SHA256 if had_font else proposal) and ap.get('hash')==next_proposal,
        'D04_OWNER_REVISION_SAME_ADOPTION_REQUIRED')
    check(set(before)==set(after)
        and all(before[k]==after[k] for k in before if k not in ('proposal','protected_manifest'))
        and set(bp)==set(ap) and 'currentMaterialSourceSHA' in bp
        and all(bp[k]==ap[k] for k in bp if k not in proposal_changes),
        'D04_OWNER_REVISION_ONLY_SOURCE_AND_TWO_PROTECTIONS')
    check(isinstance(original_plan,dict) and original_plan.get('work_id')==RECOVERY_WORK
        and original_plan.get('proposal',{}).get('hash')==RECOVERY_PROPOSAL_SHA256
        and len(original_plan.get('source_manifest',{}))==22
        and all(before.get(k)==original_plan.get(k) for k in
            ('source_sha','source_manifest','rules','scope','parent_work','agent_team','source_extension')),
        'D04_OWNER_REVISION_ORIGINAL_SOURCE_AND_SCOPE')
    check(is_layout or migration.get('inlineLayoutRepair') is None,'D06_OWNER_CANNOT_REUSE_EARLIER_ADOPTION')
    check(is_mixed or migration.get('mixedInlineRepair') is None,'D05_OWNER_CANNOT_REUSE_D04_ADOPTION')
    current=migration.get(repair_key)
    validate(current,epoch=epoch,check=check)
    if is_mixed:
        historical=migration.get('mathRenderingRepair')
        validate_math_rendering_repair_record(historical,epoch=epoch,check=check)
        check(digest(historical)==MIXED_INLINE_REPAIR_D04_SUPPLEMENT_SHA256
            and historical['candidateAfterSHA']==MIXED_INLINE_REPAIR_BASELINE
            and historical['afterRepair']==MIXED_INLINE_REPAIR_BEFORE
            and isinstance(math_records,list) and sum(r==historical for r in math_records)==1,
            'D05_OWNER_REVISION_PRESERVED_D04_HISTORY')
    check(primary_state.get('plan',{}).get('work_id')==FIXED_WORK
        and primary_state.get('candidate_sha')==current['candidateAfterSHA']
        and primary_state.get('definition_hash')==current['definitionHash'],
        'D04_OWNER_REVISION_CURRENT_PRIMARY')
    check(isinstance(records,list) and records and records[-1]==current,
        'D04_OWNER_REVISION_ACTUAL_MATH_HISTORY')
    previous=None;after_history=mixed_inline_earlier_after(math_records,check=check) if is_mixed else []
    for record in records:
        validate(record,epoch=epoch,check=check)
        continuation(previous,record,earlier_after=after_history,check=check)
        previous=record;after_history.append(record['afterRepair'])
    if is_layout:
        current_layout=migration.get('inlineLayoutRepair')
        validate_inline_layout_repair_record(current_layout,mixed=current,epoch=epoch,check=check)
        check(isinstance(layout_records,list) and len(layout_records)==len(records) and layout_records[-1]==current_layout,
            'D06_OWNER_REVISION_ACTUAL_JOINT_HISTORY')
        previous_layout=None;previous_mixed=None
        for layout,mixed in zip(layout_records,records):
            validate_inline_layout_repair_record(layout,mixed=mixed,epoch=epoch,check=check)
            validate_inline_layout_repair_continuation(previous_layout,layout,mixed=mixed,previous_mixed=previous_mixed,check=check)
            previous_layout=layout;previous_mixed=mixed
    method=primary_state.get('informed_review_method',{})
    check(isinstance(method,dict),'D04_OWNER_REVISION_CURRENT_AUTHORITY')
    body=method.get('authority',{})
    check(method.get('revoked',False) is False and isinstance(body,dict)
        and method.get('authorityRef')==digest(body)
        and body.get('schemaVersion')=='qf01-informed-rereview-authority/1'
        and body.get('proposalSHA256')==INFORMED_REVIEW_PROPOSAL_SHA256
        and body.get('work')==FIXED_WORK and body.get('checkpointEpoch')==epoch
        and body.get('currentSourceSHA')==current['candidateAfterSHA']
        and body.get('candidateManifestSHA256')==digest(primary_state.get('candidate_manifest',{}))
        and body.get('definitionHash')==body.get('core',{}).get('definitionHash')==current['definitionHash']
        and body.get('implementationHash')==current['implementationHash']
        and current['evidenceRef'] in body.get('evidenceRefs',[])
        and (not is_layout or current_layout['evidenceRef'] in body.get('evidenceRefs',[]))
        and (font is None or font['evidenceRef'] in body.get('evidenceRefs',[]))
        and all(body.get(k) is False for k in ('independent','sourceFirst','firstPass')),
        'D04_OWNER_REVISION_CURRENT_AUTHORITY')
    wrapper=owner_state.get('informed_technical_candidate_reconciliation',{})
    check(isinstance(wrapper,dict),'D04_OWNER_REVISION_LAST_ACTUAL_OWNER_PROOF')
    proof=wrapper.get('proof',{})
    check(isinstance(proof,dict) and wrapper.get('proofRef')==digest(proof)
        and proof.get('schemaVersion')=='qf01-informed-technical-candidate-proof/1'
        and proof.get('work')==RECOVERY_WORK and proof.get('parentWork')==FIXED_WORK
        and proof.get('proposalSHA256')==bp['hash']
        and proof.get('checkpointEpoch')==epoch and proof.get('planSHA256')==digest(before)
        and proof.get('originalSourceSHA')==original_plan.get('source_sha')
        and proof.get('sourceManifestSHA256')==digest(original_plan.get('source_manifest',{}))
        and proof.get('candidateSHA')==owner_state.get('candidate_sha')==bp['currentMaterialSourceSHA']
        and proof.get('candidateManifest')==owner_state.get('candidate_manifest')
        and proof.get('writesExecuted') is False and proof.get('oldResultsTransferred') is False,
        'D04_OWNER_REVISION_LAST_ACTUAL_OWNER_PROOF')
    old_math=proof.get('gitProof',{}).get('currentMaterialGitProof',{}).get(repair_key)
    if is_mixed:
        check(proof.get('gitProof',{}).get('currentMaterialGitProof',{}).get('mathRenderingRepair')==historical,
            'D05_OWNER_REVISION_PRESERVED_D04_PROOF')
    matches=[r for r in records if r==old_math]
    check(len(matches)==1 and old_math['candidateAfterSHA']==owner_state['candidate_sha']
        and proof.get('core',{}).get('definitionHash')==old_math['definitionHash']
        and proof.get('implementationHash')==old_math['implementationHash'],
        'D04_OWNER_REVISION_OLD_SOURCE_HISTORY')
    if is_layout:
        old_layout=proof.get('gitProof',{}).get('currentMaterialGitProof',{}).get('inlineLayoutRepair')
        check(old_layout in layout_records and layout_records[records.index(old_math)]==old_layout,
            'D06_OWNER_REVISION_LAST_PROOF_JOINT_RECORDS')
        validate_inline_layout_repair_record(old_layout,mixed=old_math,epoch=epoch,check=check)
    check(proof.get('gitProof',{}).get('currentMaterialGitProof',{}).get('exampleMarkerFontRepair')
        ==(font if had_font else None),'D07_OWNER_LAST_PROOF_ADOPTION')
    original=original_plan.get('protected_manifest',{})
    old=before.get('protected_manifest',{});new=after.get('protected_manifest',{})
    check(isinstance(old,dict) and isinstance(new,dict) and len(original)==418
        and set(old)==set(new)==set(original)
        and all(original.get(p)==CURRENT_REPAIR_AFTER[p] for p in MATH_RENDERING_REPAIR_PRODUCT_PATHS)
        and all(old.get(p)==old_math['afterRepair'][p] and new.get(p)==current['afterRepair'][p]
                for p in MATH_RENDERING_REPAIR_PRODUCT_PATHS)
        and all(old[p]==new[p]==original[p] for p in original if p not in MATH_RENDERING_REPAIR_PRODUCT_PATHS),
        'D04_OWNER_REVISION_418_PROTECTIONS')
    check(ap['currentMaterialSourceSHA']==primary_state['candidate_sha']
        and ap['currentMaterialSourceSHA']!=bp['currentMaterialSourceSHA'],
        'D04_OWNER_REVISION_CURRENT_SOURCE_REQUIRED')
    return copy.deepcopy(after)


ADOPTION_CALL_ID = 'call_d1c88a5dde794be288a201a5ea8de0cc'
ORIGIN_NAMES = frozenset(('publisher-contract.json', 'BUILD_AUTHORITY.blob',
    'APPROVED_MATERIAL_SEED.json', 'NODES.json', 'ORIGIN_SOURCE_PROOF.json',
    'ORIGIN_SOURCE_SNAPSHOT.json', 'TEAM_PREFIX_SUBSET.json',
    'KNOWN_PREFIX_ENVELOPES.json', 'FEEDBACK_PROJECTION.json'))


def _source_recovery(view, proof_raw, snapshot_raw):
    proof, snapshot = strict_json(proof_raw), strict_json(snapshot_raw)
    state = view.state_snapshot(FIXED_WORK)
    require(proof.get('schemaVersion') == 'qf01-git-origin-source-recovery/1'
            and proof.get('repository') == 'rrikunagasige-dot/kyotsu-step-web'
            and proof.get('repositoryId') == 1391122224
            and proof.get('work') == FIXED_WORK, 'SOURCE_RECOVERY_IDENTITY')
    require(snapshot.get('source_sha') == state['plan']['source_sha']
            and set(snapshot.get('files_hex', {})) == set(state['plan']['source_manifest']),
            'SOURCE_RECOVERY_MANIFEST')
    require(digest(snapshot) == proof.get('snapshotSHA256')
            == '08d0e50a4a8bf7c7f823f016a7389b02815285334902da09d037e7ad98e88b2a',
            'SOURCE_RECOVERY_SNAPSHOT_HASH')
    require(proof.get('sourceManifest') == state['plan']['source_manifest']
            and proof.get('sourceSHA') == state['plan']['source_sha']
            and proof.get('checkpointAnchor') == view.anchor
            and proof.get('snapshotBytes') == len(canonical(snapshot))
            and proof.get('originalOpenedEventRecovered') is False
            and proof.get('nativeStoreWritten') is False, 'SOURCE_RECOVERY_PROVENANCE')
    expected_blobs = {'src/components/textbook/GuidedMathReadingFlow.tsx': '472d5306b607ce89977e99283a598ef44133002a',
        'src/data/textbook/math/quadratic/qf01Lesson.test.tsx': 'e668d363e64d35ae5b18406d6942857b454afb56'}
    rows = proof.get('files')
    require(isinstance(rows, list) and len(rows) == 2 and all(isinstance(row, dict) for row in rows)
            and {row.get('path') for row in rows} == set(expected_blobs), 'SOURCE_RECOVERY_ROWS')
    for name, encoded in snapshot['files_hex'].items():
        try:
            raw = bytes.fromhex(encoded)
        except (TypeError, ValueError) as error:
            raise CheckpointRejected('SOURCE_RECOVERY_HEX') from error
        require(sha(raw) == state['plan']['source_manifest'][name], 'SOURCE_RECOVERY_FILE_HASH')
        require(hashlib.sha1(b'blob ' + str(len(raw)).encode('ascii') + b'\0' + raw).hexdigest()
                == expected_blobs[name], 'SOURCE_RECOVERY_GIT_BLOB')
        row = next(row for row in rows if row['path'] == name)
        require(row.get('bytes') == len(raw) and row.get('sha256') == sha(raw)
                and row.get('gitBlobSHA') == expected_blobs[name], 'SOURCE_RECOVERY_ROW_HASH')
    return proof, snapshot


PUBLISHER_REVISION_FAILURE_PURPOSE = 'D06_PUBLISHER_REVISION_CI_FAILURE'
PUBLISHER_REVISION_RAW_LIMIT = 8_000_000
PUBLISHER_REVISION_FIELDS = frozenset((
    'ordinal', 'predecessorRevisionEventHash', 'predecessorPlanSHA256',
    'predecessorCandidateSHA', 'predecessorManifestSHA256',
    'predecessorT03ResultRef', 'predecessorBindEventHash', 'buildCutHead',
    'reasonEvidenceRefs'))
PUBLISHER_REVISION_PATHS = frozenset((
    '.github/workflows/qf01-publisher-g3.yml',
    'tools/release/qf01-browser.mjs', 'tools/release/qf01-publish-check.mjs',
    'tools/release/qf01-publish-check.test.mjs',
    'tools/release/qf01-publish-contract.json',
    'tools/release/qf01-retained-adapters.mjs',
    'tools/release/qf01-retained-adapters.test.mjs'))
PUBLISHER_PRODUCER_BRANCH = 'work/qf01-p046-r3-publisher-20261116'
PUBLISHER_PRODUCER_WORKFLOW = '.github/workflows/qf01-publisher-g3.yml'


def _publisher_positive_integer(value):
    return type(value) is int and 0 < value <= MAX_SAFE_INTEGER


def publisher_failure_raw_object(value):
    """原API object carrierを検証し、refを生成・書込しない。"""
    require(type(value) is dict and set(value) == {'rawUTF8', 'sha256'},
            'PUB_REVISION_RAW_OBJECT_FIELDS')
    require(type(value['rawUTF8']) is str and type(value['sha256']) is str
            and SHA256.fullmatch(value['sha256']), 'PUB_REVISION_RAW_OBJECT_TYPES')
    try:
        raw = value['rawUTF8'].encode('utf-8')
    except UnicodeError as error:
        raise CheckpointRejected('PUB_REVISION_RAW_UTF8') from error
    require(0 < len(raw) <= PUBLISHER_REVISION_RAW_LIMIT
            and sha(raw) == value['sha256'], 'PUB_REVISION_RAW_BYTES')
    try:
        parsed = strict_json(raw)
    except RecursionError as error:
        raise CheckpointRejected('PUB_REVISION_RAW_DEPTH') from error
    def bounded(value, depth=0):
        require(depth <= 256, 'PUB_REVISION_RAW_DEPTH')
        if isinstance(value, dict):
            for child in value.values():
                bounded(child, depth + 1)
        elif isinstance(value, list):
            for child in value:
                bounded(child, depth + 1)
    bounded(parsed)
    require(type(parsed) is dict, 'PUB_REVISION_RAW_API_OBJECT')
    return parsed


def validate_publisher_failure_objects(run_object, jobs_object, candidate, policy):
    """失敗由来の照合だけ。戻り値をproducer QA/T04の合格にしない。"""
    require(type(candidate) is str and re.fullmatch(r'[0-9a-f]{40}', candidate),
            'PUB_REVISION_FAILURE_CANDIDATE')
    require(type(policy) is dict and policy.get('branch') == PUBLISHER_PRODUCER_BRANCH
            and policy.get('workflow') == PUBLISHER_PRODUCER_WORKFLOW,
            'PUB_REVISION_FAILURE_PRODUCER_POLICY')
    run = publisher_failure_raw_object(run_object)
    jobs = publisher_failure_raw_object(jobs_object)
    require(_publisher_positive_integer(run.get('id'))
            and _publisher_positive_integer(run.get('run_attempt')),
            'PUB_REVISION_FAILURE_RUN_ID_ATTEMPT')
    require(run.get('repository', {}).get('id') == 1391122224
            and type(run['repository']['id']) is int
            and run['repository'].get('full_name') == 'rrikunagasige-dot/kyotsu-step-web',
            'PUB_REVISION_FAILURE_REPOSITORY')
    require(run.get('head_sha') == candidate
            and run.get('head_branch') == policy['branch']
            and run.get('path') == policy['workflow'] and run.get('event') == 'push'
            and run.get('status') == 'completed' and run.get('conclusion') == 'failure',
            'PUB_REVISION_COMPLETED_PRODUCER_FAILURE_REQUIRED')
    require(run.get('html_url') == 'https://github.com/rrikunagasige-dot/'
            'kyotsu-step-web/actions/runs/' + str(run['id']),
            'PUB_REVISION_FAILURE_RUN_URL')
    require(type(jobs.get('jobs')) is list and jobs['jobs']
            and type(jobs.get('total_count')) is int
            and jobs['total_count'] == len(jobs['jobs']) <= 100,
            'PUB_REVISION_COMPLETE_SINGLE_JOBS_PAGE_REQUIRED')
    ids, failed = set(), []
    for row in jobs['jobs']:
        require(type(row) is dict and _publisher_positive_integer(row.get('id'))
                and row['id'] not in ids, 'PUB_REVISION_UNIQUE_JOB_ID')
        ids.add(row['id'])
        require(type(row.get('run_id')) is int and row['run_id'] == run['id']
                and type(row.get('run_attempt')) is int
                and row['run_attempt'] == run['run_attempt']
                and row.get('head_sha') == candidate and row.get('status') == 'completed'
                and type(row.get('conclusion')) is str and row['conclusion'],
                'PUB_REVISION_JOB_RUN_ATTEMPT_HEAD_COMPLETED')
        if row['conclusion'] == 'failure':
            failed.append(row['id'])
    require(failed, 'PUB_REVISION_ACTUAL_FAILED_JOB_REQUIRED')
    return {'runID': run['id'], 'attempt': run['run_attempt'],
            'candidateSHA': candidate, 'failedJobIDs': sorted(failed),
            'runRawSHA256': run_object['sha256'],
            'jobsRawSHA256': jobs_object['sha256'],
            'producerQAPassed': False, 'formalT04Accepted': False}


def validate_publisher_failure_evidence(evidence, candidate, policy, get):
    require(type(evidence) is dict and evidence.get('kind') == 'check'
            and evidence.get('verification_level') in
            ('tool_result_transcribed', 'local_execution'),
            'PUB_REVISION_REAL_FAILURE_CHECK_REQUIRED')
    data = evidence.get('data', {})
    checks = data.get('checks', {})
    fields = {'purpose', 'runRawRef', 'jobsRawRef', 'runRawSHA256',
              'jobsRawSHA256', 'failedJobIDs', 'producerQAPassed',
              'formalT04Accepted'}
    require(type(data) is dict and set(data) == {'status', 'source_sha', 'checks'}
            and data.get('status') == 'PASS' and data.get('source_sha') == candidate
            and type(checks) is dict and set(checks) == fields
            and checks.get('purpose') == PUBLISHER_REVISION_FAILURE_PURPOSE,
            'PUB_REVISION_FAILURE_CHECK_FIELDS')
    for name in ('runRawRef', 'jobsRawRef'):
        require(type(checks[name]) is str and SHA256.fullmatch(checks[name]),
                'PUB_REVISION_FAILURE_RAW_REF')
    run, jobs = get(checks['runRawRef']), get(checks['jobsRawRef'])
    require(digest(run) == checks['runRawRef'] and digest(jobs) == checks['jobsRawRef'],
            'PUB_REVISION_FAILURE_OBJECT_HASH')
    result = validate_publisher_failure_objects(run, jobs, candidate, policy)
    require(type(checks['failedJobIDs']) is list
            and all(_publisher_positive_integer(value) for value in checks['failedJobIDs'])
            and all(checks[key] == result[key] for key in
                ('runRawSHA256', 'jobsRawSHA256', 'failedJobIDs'))
            and checks['producerQAPassed'] is False
            and checks['formalT04Accepted'] is False,
            'PUB_REVISION_FAILURE_CHECK_IS_NOT_QA_ACCEPTANCE')
    require(evidence.get('source_ref') == 'https://github.com/rrikunagasige-dot/'
            'kyotsu-step-web/actions/runs/' + str(result['runID']),
            'PUB_REVISION_FAILURE_SOURCE_REF')
    return result


def publisher_revision_input(state, node):
    """checkpoint PUBの通常technical入力。callerは検証済みPUB stateだけを渡す。"""
    plan = state['plan']
    base = {'definition': state['definition_hash'], 'rules': plan['rules'],
            'node': node['id'], 'subject': plan['subject'], 'mode': plan['mode'],
            'source': plan['source_manifest']}
    if node['watch'] == 'candidate':
        base['candidate_sha'] = state['candidate_sha']
    if node['watch'] in ('candidate', 'all'):
        base['candidate_manifest'] = state['candidate_manifest']
    base['dependencies'] = {name: state['results'].get(name, {}).get('artifact')
                            for name in node['depends_on']}
    if node['watch'] in ('learning', 'all'):
        base['quality_events'] = {name: user for name, user in state['users'].items()
                                 if user['intent'] in ('quality_positive', 'quality_negative',
                                                       'reject_block', 'reject_app')}
        base['issues'] = state['issues']
        base['result_refs'] = {name: result['artifact'] for name, result in state['results'].items()
                              if name != node['id'] and not name.startswith('Z01')}
    if node['id'].startswith(('T02', 'T03')):
        base['proposal'], base['scope'] = plan['proposal'], plan['scope']
    revision = plan['proposal'].get('publisherRevision')
    if revision is not None:
        base['publisher_revision'] = digest(revision)
    return digest(base)


def publisher_revision_patch(plan, before, after, get):
    require(type(before) is dict and type(after) is dict
            and set(before) == set(after) == PUBLISHER_REVISION_PATHS,
            'PUB_REVISION_FULL_SEVEN_BEFORE_AFTER')
    require(all(type(value) is str and SHA256.fullmatch(value)
                for mapping in (before, after) for value in mapping.values()),
            'PUB_REVISION_FULL_SEVEN_HASH')
    reference = plan.get('proposal', {}).get('patch_hash')
    require(type(reference) is str and SHA256.fullmatch(reference),
            'PUB_REVISION_ACTUAL_PATCH_REF')
    patch = get(reference)
    require(digest(patch) == reference and type(patch) is dict
            and set(patch) == {'files'} and type(patch['files']) is list
            and patch['files'], 'PUB_REVISION_NONEMPTY_PATCH')
    changed = {name for name in before if before[name] != after[name]}
    require(len(patch['files']) == len(changed)
            and all(type(row) is dict and set(row) ==
                    {'path', 'before_sha256', 'after_sha256', 'after_text'}
                    for row in patch['files'])
            and {row['path'] for row in patch['files']} == changed,
            'PUB_REVISION_DECLARED_EXACT_CHANGED_SUBSET')
    for row in patch['files']:
        require(type(row['after_text']) is str
                and row['before_sha256'] == before[row['path']]
                and row['after_sha256'] == after[row['path']]
                and sha(row['after_text'].encode('utf-8')) == row['after_sha256'],
                'PUB_REVISION_ACTUAL_PATCH_UTF8')
    return sorted(changed)


def validate_publisher_revision_plan(original, predecessor, new_plan, primary, get, cut):
    """内部plan照合。predecessor/primary/cutは全履歴の検証済み投影だけを使う。"""
    old = predecessor['state']['plan']
    revision = new_plan.get('proposal', {}).get('publisherRevision')
    require(type(revision) is dict and set(revision) == PUBLISHER_REVISION_FIELDS
            and _publisher_positive_integer(revision.get('ordinal'))
            and revision['ordinal'] == predecessor['ordinal'] + 1,
            'PUB_REVISION_EXACT_NEXT_ORDINAL')
    require(old.get('work_id') == new_plan.get('work_id') == PUBLISHER_WORK
            and old.get('parent_work') == new_plan.get('parent_work') == FIXED_WORK
            and old.get('profile') == new_plan.get('profile') == 'technical'
            and old.get('command') == new_plan.get('command') == 'GOVERNANCE'
            and not old.get('workflow_version') and not new_plan.get('workflow_version')
            and not old.get('simulation') and not new_plan.get('simulation'),
            'PUB_REVISION_SAME_EXISTING_OWNER')
    mutable_plan = {'proposal', 'scope', 'protected_manifest'}
    require(set(original) == set(old) == set(new_plan)
            and all(new_plan[key] == original[key] for key in original
                    if key not in mutable_plan), 'PUB_REVISION_ORIGINAL_PLAN_FIELDS')
    require(new_plan['source_sha'] == original['source_sha']
            and new_plan['source_manifest'] == original['source_manifest']
            and new_plan['rules'] == original['rules'] == primary['rules'],
            'PUB_REVISION_IMMUTABLE_OPENED_SOURCE_RULES')
    mutable_proposal = {'patch_hash', 'publisherRevision', 'sourceCIPolicy',
                        'sourceCIPolicySHA256', 'publisherAdoptionBinding',
                        'materialBinding', 'materialAuthorityBinding'}
    require(set(new_plan['proposal']) == set(original['proposal']) | {'publisherRevision'}
            and all(new_plan['proposal'][key] == original['proposal'][key]
                    for key in original['proposal'] if key not in mutable_proposal)
            and new_plan['proposal'].get('hash') == INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256,
            'PUB_REVISION_GENUINE_SAME_D06_PROPOSAL')
    state = predecessor['state']
    require(not state['claims'] and not state['paused'] and state['candidate_sha']
            and not state['external'] and predecessor['t03ResultEvent']
            and predecessor['bindEvent'] and predecessor['patchIntent']
            and predecessor['patchApplied'], 'PUB_REVISION_SETTLED_ACTUAL_PREDECESSOR')
    closed = state['results'].get('Z01_CLOSE', {})
    require(not (closed.get('verdict') == 'PASS' and closed.get('input_hash') ==
        publisher_revision_input(state, {'id': 'Z01_CLOSE', 'watch': 'all', 'depends_on': ['L01_LEARNING']})),
        'PUB_REVISION_ALREADY_CURRENT_DONE_NOT_RECOVERABLE')
    require(revision['predecessorRevisionEventHash'] == predecessor['boundary']['hash']
            and revision['predecessorPlanSHA256'] == digest(old)
            and revision['predecessorCandidateSHA'] == state['candidate_sha']
            and revision['predecessorManifestSHA256'] == digest(state['candidate_manifest'])
            and revision['predecessorT03ResultRef'] == predecessor['t03ResultEvent']['payload']['artifact']
            and revision['predecessorBindEventHash'] == predecessor['bindEvent']['hash'],
            'PUB_REVISION_ACTUAL_PREDECESSOR_CHAIN')
    require(type(cut) is dict and revision['buildCutHead'] == cut['hash']
            and predecessor['bindEvent']['seq'] < cut['seq'],
            'PUB_REVISION_EXACT_CUT_AFTER_ACTUAL_BOUND')
    refs = revision['reasonEvidenceRefs']
    require(type(refs) is list and refs and len(set(refs)) == len(refs)
            and all(type(ref) is str for ref in refs), 'PUB_REVISION_FAILURE_REASON_REFS')
    for ref in refs:
        event = predecessor['evidenceEvents'].get(ref)
        require(event and predecessor['bindEvent']['seq'] < event['seq'] <= cut['seq'],
                'PUB_REVISION_FAILURE_CHECK_AFTER_BOUND_BEFORE_CUT')
        validate_publisher_failure_evidence(event['payload'], state['candidate_sha'],
                                           old['proposal']['sourceCIPolicy'], get)
    policy = new_plan['proposal'].get('sourceCIPolicy')
    require(type(policy) is dict and set(policy) == set(old['proposal']['sourceCIPolicy'])
            and new_plan['proposal'].get('sourceCIPolicySHA256') == digest(policy)
            and policy.get('schemaVersion') == 'qf01-checkpoint-source-ci-policy/1',
            'PUB_REVISION_UNCHANGED_POLICY_SCHEMA')
    require(policy.get('work') == FIXED_WORK
            and policy.get('sourceSHA') == primary['sourceSHA']
            and policy.get('checkpointEpoch') == primary['epoch']
            and policy.get('definitionHash') == primary['core']['definitionHash']
            and policy.get('core') == primary['core']
            and policy.get('implementationHash') == primary['implementationHash']
            and policy.get('methodAuthorityRef') == primary['methodAuthorityRef']
            and policy.get('r06') == primary['r06'],
            'PUB_REVISION_ACTUAL_CURRENT_PRIMARY_BINDING')
    require(policy.get('publisherBeforeSHA') == state['candidate_sha']
            and policy.get('ownerBeforeManifest') == state['candidate_manifest']
            and policy.get('ownerAfterManifest') == policy.get('publisherFiles'),
            'PUB_REVISION_EFFECTIVE_BEFORE_AFTER')
    before, after = policy['ownerBeforeManifest'], policy['ownerAfterManifest']
    changed = publisher_revision_patch(new_plan, before, after, get)
    require(type(new_plan['scope']) is dict and set(new_plan['scope']) == {'paths', 'preserve'}
            and new_plan['scope']['paths'] == original['scope']['paths']
            and len(new_plan['scope']['paths']) == 7
            and set(new_plan['scope']['paths']) == PUBLISHER_REVISION_PATHS,
            'PUB_REVISION_SAME_EXACT_SEVEN_SCOPE')
    preserve = new_plan['scope']['preserve']
    expected_preserve = ((set(original['scope']['preserve']) - PUBLISHER_REVISION_PATHS)
                         | (PUBLISHER_REVISION_PATHS - set(changed)))
    require(type(preserve) is list and len(preserve) == len(set(preserve))
            and set(preserve) == expected_preserve,
            'PUB_REVISION_EXACT_CURRENT_PRESERVE_SET')
    source_manifest = policy.get('sourceManifest')
    require(type(source_manifest) is dict and source_manifest == primary['sourceManifest']
            and len(source_manifest) == 610
            and all(type(name) is str and type(value) is str and SHA256.fullmatch(value)
                    for name, value in source_manifest.items())
            and all(source_manifest.get('workflow/' + name) == value
                    for name, value in primary['core']['files'].items()),
            'PUB_REVISION_CURRENT_FULL_SOURCE_MANIFEST')
    protected = {}
    for mapping in (source_manifest, primary['rules'],
                    {name: before[name] for name in PUBLISHER_REVISION_PATHS - set(changed)}):
        for name, value in mapping.items():
            require(name not in protected or protected[name] == value,
                    'PUB_REVISION_PROTECTED_HASH_CONFLICT')
            protected[name] = value
    require(new_plan['protected_manifest'] == protected,
            'PUB_REVISION_EXACT_CURRENT_PROTECTED_MANIFEST')
    require(set(original['protected_manifest']) - PUBLISHER_REVISION_PATHS
            <= set(protected), 'PUB_REVISION_SCOPE_OUTSIDE_PROTECTION_REMOVAL')
    require(new_plan['proposal'].get('materialBinding') == primary['materialBinding']
            and new_plan['proposal'].get('materialAuthorityBinding') == primary['materialAuthorityBinding'],
            'PUB_REVISION_CURRENT_MATERIAL_AUTHORITY')
    adoption = new_plan['proposal'].get('publisherAdoptionBinding', {})
    require(type(adoption) is dict and set(adoption) ==
            set(original['proposal']['publisherAdoptionBinding'])
            and adoption.get('schemaVersion') == 'qf01-checkpoint-publisher-technical-adoption/1'
            and adoption.get('proposalSHA256') == INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256
            and adoption.get('transcriptionSHA256') == INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256
            and adoption.get('evidenceRef') == primary['adoptionEvidenceRef']
            and adoption.get('materialAuthoritySHA256') == primary['materialAuthoritySHA256']
            and adoption.get('publisherBeforeFilesSHA256') == digest(before),
            'PUB_REVISION_GENUINE_D06_CURRENT_ADOPTION_BINDING')
    return copy.deepcopy(new_plan)


def _publisher_opened_state(plan, definition):
    return {'plan': copy.deepcopy(plan), 'definition_hash': definition,
            'claims': {}, 'results': {}, 'evidence': {}, 'users': {}, 'issues': {},
            'paused': False, 'candidate_sha': plan['source_sha'],
            'candidate_manifest': copy.deepcopy(plan['source_manifest']),
            'revised': False, 'external': {}, 'patches': {}, 'closed': None,
            'block_contexts': {}, 'release_versions': {}}


def _publisher_new_frame(state, boundary, ordinal, raw_seven):
    return {'state': copy.deepcopy(state), 'boundary': copy.deepcopy(boundary),
            'ordinal': ordinal, 'patchIntent': None, 'patchApplied': None,
            'bindEvent': None, 't03ResultEvent': None, 'resultEvents': {},
            'userEvents': {}, 'evidenceEvents': {}, 'claimEvents': {}, 'events': [],
            'migrationEvent': None, 'rawSeven': copy.deepcopy(raw_seven)}


def publisher_revision_approval(frame):
    """改訂後の新T01とuser記録だけを現在の承認へ使う。"""
    state, plan = frame['state'], frame['state']['plan']
    require(frame['ordinal'] > 0 and plan['proposal'].get('publisherRevision') is not None,
            'PUB_REVISION_APPROVAL_CURRENT_FRAME')
    analysis = frame['resultEvents'].get('T01_ANALYSIS')
    if not analysis or analysis['payload'].get('verdict') != 'PASS':
        return None
    effective_before = plan['proposal']['sourceCIPolicy']['publisherBeforeSHA']
    intent = frame['patchIntent']
    for event in reversed(list(frame['userEvents'].values())):
        user = event['payload']
        if (frame['boundary']['seq'] < analysis['seq'] < event['seq']
                and (intent is None or event['seq'] < intent['seq'])
                and user.get('intent') == 'approve_proposal'
                and user.get('proposal_hash') == plan['proposal']['hash']
                and user.get('reply_to') == plan['proposal']['hash']
                and user.get('scope') == plan['scope']
                and user.get('candidate_sha') == effective_before
                and user.get('quote') == INLINE_LAYOUT_REPAIR_ADOPTION_QUOTE
                and user.get('source_ref') == 'request_user_input_async/'
                    + INLINE_LAYOUT_REPAIR_ADOPTION_CALL_ID
                and user.get('verification_level') == 'conversation_transcribed'):
            return copy.deepcopy(user)
    return None


def _publisher_legacy_approval(frame):
    state = frame['state']
    return next((user for user in reversed(list(state['users'].values()))
                 if user.get('intent') == 'approve_proposal'
                 and user.get('proposal_hash') == state['plan']['proposal']['hash']
                 and user.get('scope') == state['plan']['scope']), None)


def publisher_revision_carrier(plan):
    require(type(plan) is dict and type(plan.get('proposal')) is dict,
            'PUB_REVISION_CARRIER_REQUIRED')
    revision=plan['proposal'].get('publisherRevision')
    require(type(revision) is dict and set(revision)==PUBLISHER_REVISION_FIELDS
            and _publisher_positive_integer(revision.get('ordinal')),
            'PUB_REVISION_CARRIER_REQUIRED')
    require(type(plan['proposal'].get('sourceCIPolicy')) is dict
            and type(plan['proposal'].get('patch_hash')) is str
            and SHA256.fullmatch(plan['proposal']['patch_hash']),
            'PUB_REVISION_TYPED_SOURCE_CI_POLICY_REQUIRED')
    return revision


def _publisher_revision_contract(original, predecessor, plan, context, get, cut):
    """実patch/snapshot bytesと型付き履歴から内部bindingを得る。

    本純関数はcallerの独立した現在Git/FS map照合の代わりではない。
    Runtime.reviseと最終consumerはそのmapも別途照合する。
    """
    publisher_revision_carrier(plan)
    patch = get(plan['proposal']['patch_hash'])
    require(digest(patch) == plan['proposal']['patch_hash'], 'PUB_REVISION_PATCH_OBJECT_HASH')
    raw = predecessor['rawSeven'].get('tools/release/qf01-publish-contract.json')
    for row in patch.get('files', []):
        if row.get('path') == 'tools/release/qf01-publish-contract.json':
            raw = row.get('after_text')
    require(type(raw) is str and len(raw.encode('utf-8')) <= 8_000_000,
            'PUB_REVISION_CONTRACT_ACTUAL_RAW')
    contract = strict_json(raw.encode('utf-8'))
    authority = contract.get('currentNativeAuthority', {})
    binding = contract.get('checkpointAuthority', {}).get('core', {})
    exported = contract.get('checkpointAuthority', {}).get('currentExport', {})
    policy = plan['proposal']['sourceCIPolicy']
    anchor = {'events': cut['seq'], 'head': cut['hash']}
    require(contract.get('authorityVariant') == 'qf01-checkpoint-recovery/1'
            and contract.get('sourceSHA') == context['sourceSHA']
            and contract.get('publisherBaseSHA') == contract.get('producerBaseSHA')
                == predecessor['state']['candidate_sha']
            and contract.get('technicalBeforeFiles') == contract.get('publisherBeforeFiles')
                == predecessor['state']['candidate_manifest']
            and authority.get('anchor') == exported.get('anchor') == anchor,
            'PUB_REVISION_CONTRACT_EXACT_PRE_REVISION_CUT')
    require(authority.get('sourceSHA') == context['sourceSHA']
            and authority.get('definitionHash') == context['core']['definitionHash']
            and authority.get('implementationHash') == context['implementationHash']
            and authority.get('work') == FIXED_WORK
            and authority.get('candidateManifest') == context['candidateManifest']
            and binding.get('sourceSHA') == context['sourceSHA']
            and binding.get('definitionHash') == context['core']['definitionHash']
            and binding.get('implementationHash') == context['implementationHash'],
            'PUB_REVISION_CURRENT_CONTRACT_AUTHORITY')
    maps = [binding.get(name) for name in ('workflowFiles', 'serviceFiles', 'appFiles')]
    require(all(type(mapping) is dict for mapping in maps), 'PUB_REVISION_CANONICAL_610_MAPS')
    source = {}
    for mapping in maps:
        for name, value in mapping.items():
            require(type(name) is str and '\\' not in name and not name.startswith('/')
                    and all(part not in ('', '.', '..') for part in name.split('/'))
                    and type(value) is str and SHA256.fullmatch(value)
                    and (name not in source or source[name] == value),
                    'PUB_REVISION_CANONICAL_SOURCE_MAP_CONFLICT')
            source[name] = value
    require(len(maps[0]) == 47 and len(maps[1]) == 396 and len(maps[2]) == 401
            and len(source) == 610 and context['candidateManifest']
            and all(maps[2].get(name) == value
                    for name, value in context['candidateManifest'].items())
            and authority.get('serviceManifestSHA256') == digest(binding.get('nativeServiceFiles'))
            and all(maps[0].get('workflow/' + name) == value
                    for name, value in context['core']['files'].items()),
            'PUB_REVISION_CONTRACT_610_CORE_APP_NATIVE_SERVICE')
    r06 = policy.get('r06', {})
    require(type(r06) is dict and set(r06) ==
            {'node', 'resultRef', 'proofRef', 'compileInputRef', 'compileOutputRef'},
            'PUB_REVISION_CURRENT_R06_FIELDS')
    actual_result = context['results'].get(r06['node'], {})
    require(actual_result.get('artifact') == r06['resultRef']
            and actual_result.get('verdict') == 'PASS', 'PUB_REVISION_CURRENT_R06_RESULT')
    result, proof = get(r06['resultRef']), get(r06['proofRef'])
    require(digest(result) == r06['resultRef'] and digest(proof) == r06['proofRef']
            and result.get('verdict') == 'PASS'
            and result.get('checkpoint_candidate_proof_ref') == r06['proofRef']
            and proof.get('candidateSHA') == context['sourceSHA']
            and proof.get('core') == context['core']
            and proof.get('implementationHash') == context['implementationHash']
            and proof.get('reviewMethodAuthorityRef') == context['methodAuthorityRef']
            and proof.get('checkpointEpoch') == context['epoch']
            and all(proof.get(key) == r06[key] and digest(get(r06[key])) == r06[key]
                    for key in ('compileInputRef', 'compileOutputRef')),
            'PUB_REVISION_CURRENT_R06_TYPED_PROOF')
    primary = {'sourceSHA': context['sourceSHA'], 'epoch': context['epoch'],
               'core': copy.deepcopy(context['core']),
               'implementationHash': context['implementationHash'],
               'methodAuthorityRef': context['methodAuthorityRef'], 'r06': copy.deepcopy(r06),
               'rules': copy.deepcopy(context['rules']), 'sourceManifest': source,
               'materialBinding': {'work': FIXED_WORK, 'sourceSHA': context['sourceSHA'],
                                   'releaseUnit': authority.get('releaseUnit')},
               'materialAuthorityBinding': {'work': FIXED_WORK,
                   'sourceSHA': context['sourceSHA'],
                   'implementationHash': context['implementationHash'],
                   'baseStateSHA256': authority.get('baseStateSHA256'),
                   'planSHA256': authority.get('unchangedMaterialPlan', {}).get('planSHA256'),
                   'proposalSHA256': authority.get('proposalSHA256')},
               'adoptionEvidenceRef': context['adoptionEvidenceRef'],
               'materialAuthoritySHA256': digest(authority)}
    require(primary['materialAuthorityBinding']['planSHA256'] ==
            original['proposal']['materialAuthorityBinding']['planSHA256']
            and primary['materialAuthorityBinding']['proposalSHA256'] ==
            original['proposal']['materialAuthorityBinding']['proposalSHA256'],
            'PUB_REVISION_ORIGINAL_MATERIAL_PLAN_BASE')
    return primary, maps[2]


def publisher_revision_frames(rows, get, origin, epoch, nodes):
    """完全なanchored suffix内の全PUB revisionを照合する。

    primary/recoveryの意味検証は既存の完全callerが先に行う。
    本関数は全envelope連鎖と全PUB eventを独立に照合する。
    内部戻り値はexportされるRuntime stateへfieldを追加しない。
    """
    require(type(rows) is list and rows, 'PUB_REVISION_FULL_SUFFIX_REQUIRED')
    previous, seq, ids = FIXED_ANCHOR['head'], FIXED_ANCHOR['events'], set()
    for event in rows:
        validate_event(event)
        require(event['seq'] == seq + 1 and event['previous'] == previous
                and event['id'] not in ids, 'PUB_REVISION_FULL_ANCHORED_CHAIN')
        require(event['work'] in {FIXED_WORK, RECOVERY_WORK, PUBLISHER_WORK},
                'PUB_REVISION_GLOBAL_WORK_SCOPE')
        ids.add(event['id']); previous, seq = event['hash'], event['seq']
    bootstrap = rows[0]
    require(bootstrap['work'] == FIXED_WORK and bootstrap['kind'] == 'checkpoint_recovered'
            and bootstrap['payload'].get('originSHA256') == epoch,
            'PUB_REVISION_AUTHENTIC_BOOTSTRAP')
    context = {'sourceSHA': origin['candidate_sha'], 'candidateManifest': copy.deepcopy(origin['candidate_manifest']),
               'core': copy.deepcopy(bootstrap['payload']['core']),
               'implementationHash': None, 'epoch': epoch,
               'methodAuthorityRef': None, 'adoptionEvidenceRef': None,
               'rules': copy.deepcopy(origin['plan']['rules']), 'results': copy.deepcopy(origin['results'])}
    frames, frame, original = [], None, None
    prior_event = None
    for event in rows:
        payload, kind = event['payload'], event['kind']
        if event['work'] == FIXED_WORK:
            if kind == 'checkpoint_definition_migrated':
                preflight = get(payload['preflightRef'])
                require(digest(preflight) == payload['preflightRef'], 'PUB_REVISION_PRIMARY_PREFLIGHT_REF')
                context['core'] = copy.deepcopy(preflight['core'])
                context['implementationHash'] = preflight['implementationHash']
                context['sourceSHA'] = payload['candidateSHA']
                context['candidateManifest'] = copy.deepcopy(payload['candidateManifest'])
                context['methodAuthorityRef'] = None
                layout = payload.get('inlineLayoutRepair')
                context['adoptionEvidenceRef'] = layout.get('evidenceRef') if layout else None
            elif kind == 'informed_review_method_adopted':
                authority = get(payload['authorityRef'])
                require(digest(authority) == payload['authorityRef']
                        and authority.get('core') == context['core'],
                        'PUB_REVISION_PRIMARY_ACTUAL_METHOD')
                context['methodAuthorityRef'] = payload['authorityRef']
            elif kind == 'informed_review_method_revoked':
                if payload.get('authorityRef') == context['methodAuthorityRef']:
                    context['methodAuthorityRef'] = None
            elif kind == 'result':
                context['results'][payload['node']] = copy.deepcopy(payload)
            elif kind == 'result_reopened':
                context['results'].pop(payload['node'], None)
        if event['work'] != PUBLISHER_WORK:
            prior_event = event
            continue
        if kind == 'opened':
            require(frame is None and not frames, 'PUB_REVISION_OPENED_EXACTLY_ONCE')
            original = copy.deepcopy(payload['plan'])
            require(original.get('work_id') == PUBLISHER_WORK
                    and original.get('parent_work') == FIXED_WORK
                    and original.get('profile') == 'technical'
                    and original.get('command') == 'GOVERNANCE'
                    and not original.get('workflow_version') and not original.get('simulation')
                    and 'publisherRevision' not in original.get('proposal', {})
                    and payload['definition_hash'] == context['core']['definitionHash']
                    and len(original['scope']['paths']) == 7
                    and set(original['scope']['paths']) == PUBLISHER_REVISION_PATHS,
                    'PUB_REVISION_LEGACY_GENESIS')
            snapshot = get(payload['original_snapshot'])
            require(digest(snapshot) == payload['original_snapshot']
                    and snapshot.get('source_sha') == original['source_sha']
                    and set(snapshot.get('files_hex', {})) == PUBLISHER_REVISION_PATHS,
                    'PUB_REVISION_IMMUTABLE_OPENED_SNAPSHOT')
            raw = {}
            for name, encoded in snapshot['files_hex'].items():
                require(type(encoded) is str, 'PUB_REVISION_SNAPSHOT_HEX')
                data = bytes.fromhex(encoded)
                require(sha(data) == original['source_manifest'][name], 'PUB_REVISION_SNAPSHOT_BYTES')
                raw[name] = data.decode('utf-8')
            frame = _publisher_new_frame(_publisher_opened_state(original, payload['definition_hash']),
                                         event, 0, raw)
        elif kind == 'revised':
            require(frame is not None and prior_event is not None,
                    'PUB_REVISION_ACTUAL_GENESIS_REQUIRED')
            primary, _ = _publisher_revision_contract(original, frame, payload['plan'], context,
                                                      get, prior_event)
            validate_publisher_revision_plan(original, frame, payload['plan'], primary,
                                             get, prior_event)
            require(event['previous'] == payload['plan']['proposal']['publisherRevision']['buildCutHead'],
                    'PUB_REVISION_CURRENT_NOT_IN_OWN_BUILD_CUT')
            frames.append(copy.deepcopy(frame))
            state = copy.deepcopy(frame['state'])
            state['plan'], state['revised'], state['closed'] = copy.deepcopy(payload['plan']), True, None
            old_evidence = frame['evidenceEvents']
            frame = _publisher_new_frame(state, event, frame['ordinal'] + 1, frame['rawSeven'])
            frame['evidenceEvents'] = copy.deepcopy(old_evidence)
            frame['primaryBinding'] = primary
        else:
            require(frame is not None, 'PUB_REVISION_ACTUAL_GENESIS_REQUIRED')
            state, plan = frame['state'], frame['state']['plan']
            policy = plan['proposal']['sourceCIPolicy']
            if kind == 'definition_migrated':
                require(frame['ordinal'] > 0 and frame['migrationEvent'] is None
                        and not frame['resultEvents'] and not state['claims']
                        and payload.get('from') == state['definition_hash']
                        and payload.get('to') == context['core']['definitionHash']
                        == policy['definitionHash'] and payload['from'] != payload['to']
                        and payload.get('evidence_refs'), 'PUB_REVISION_NORMAL_MIGRATION_ORDER')
                state['definition_hash'] = payload['to']
                frame['migrationEvent'] = copy.deepcopy(event)
            elif kind == 'claimed':
                node = nodes.get(payload.get('node'))
                require(node is not None and node['actor'] in ('AI', 'AUDITOR', 'TOOL')
                        and not state['claims'] and not state['paused']
                        and state['definition_hash'] == policy['definitionHash'] == context['core']['definitionHash']
                        and payload.get('input_hash') == publisher_revision_input(state, node)
                        and state['results'].get(payload['node'], {}).get('input_hash') != payload['input_hash']
                        and payload.get('task_id') == digest({'work': PUBLISHER_WORK,
                            'node': payload['node'], 'input_hash': payload['input_hash']})
                        and type(payload.get('actor')) is str and payload['actor']
                        and type(payload.get('token')) is str and re.fullmatch('[0-9a-f]{32}', payload['token'])
                        and type(payload.get('expires_at')) in (int, float)
                        and math.isfinite(payload['expires_at']) and 0 <= payload['expires_at'] <= MAX_SAFE_INTEGER
                        and all(state['results'].get(name, {}).get('verdict') == 'PASS'
                            and state['results'][name].get('input_hash') == publisher_revision_input(state, nodes[name])
                            for name in node['depends_on']),
                        'PUB_REVISION_CURRENT_NORMAL_CLAIM_INPUT')
                state['claims'][payload['node']] = copy.deepcopy(payload)
                frame['claimEvents'][payload['node']] = copy.deepcopy(event)
            elif kind == 'claim_reconciled':
                require(payload.get('node') in state['claims']
                        and payload.get('outcome') in ('FAILED', 'NOT_EXECUTED', 'RESULT_LOST_REVIEW_REQUIRED')
                        and payload.get('evidence_refs'), 'PUB_REVISION_ACTUAL_FAILED_CLAIM_RECONCILIATION')
                state['claims'].pop(payload['node'])
            elif kind == 'user':
                require(payload.get('id') not in state['users'], 'PUB_REVISION_UNIQUE_USER')
                state['users'][payload['id']] = copy.deepcopy(payload)
                frame['userEvents'][payload['id']] = copy.deepcopy(event)
            elif kind == 'evidence':
                require(payload.get('id') not in state['evidence'], 'PUB_REVISION_UNIQUE_EVIDENCE')
                state['evidence'][payload['id']] = copy.deepcopy(payload)
                frame['evidenceEvents'][payload['id']] = copy.deepcopy(event)
                if payload.get('kind') == 'check' and isinstance(payload.get('data', {}).get('checks'), dict) \
                        and payload['data']['checks'].get('purpose') == PUBLISHER_REVISION_FAILURE_PURPOSE:
                    require(frame['bindEvent'] is not None, 'PUB_REVISION_FAILURE_ONLY_AFTER_ACTUAL_BOUND')
                    validate_publisher_failure_evidence(payload, state['candidate_sha'], policy, get)
            elif kind == 'paused':
                require(type(payload.get('value')) is bool, 'PUB_REVISION_PAUSED_BOOL')
                state['paused'] = payload['value']
            elif kind == 'issue':
                require(payload.get('id') not in state['issues'], 'PUB_REVISION_UNIQUE_ISSUE')
                state['issues'][payload['id']] = copy.deepcopy(payload)
            elif kind == 'issue_resolved':
                require(payload.get('id') in state['issues'], 'PUB_REVISION_ACTUAL_ISSUE')
                state['issues'][payload['id']]['resolved_by'] = payload['child']
            elif kind == 'result_reopened':
                node = nodes.get(payload.get('node'))
                result = state['results'].get(payload.get('node'))
                claim = state['claims'].get(payload.get('node'))
                require(node and result and payload.get('previous_result') == result.get('artifact')
                        and ((claim and (claim.get('input_hash') != publisher_revision_input(state, node)
                                         or claim.get('expires_at', 0) <= event['time']))
                             or (not claim and result.get('input_hash') == publisher_revision_input(state, node)
                                 and result.get('verdict') != 'PASS'))
                        and payload.get('reason') and type(payload.get('evidence_refs')) is list
                        and payload['evidence_refs']
                        and all(ref in state['evidence'] or ref in state['users']
                                for ref in payload['evidence_refs']),
                        'PUB_REVISION_REOPEN_ONLY_ACTUAL_CURRENT_FAILED_OR_BLOCKED_RESULT')
                state['results'].pop(payload['node'])
                frame['resultEvents'].pop(payload['node'], None)
            elif kind == 'patch_intent':
                approval = publisher_revision_approval(frame) if frame['ordinal'] else _publisher_legacy_approval(frame)
                approved = frame['resultEvents'].get('T02_APPROVAL')
                claim = state['claims'].get('T03_BUILD')
                require(frame['patchIntent'] is None and frame['patchApplied'] is None
                        and payload.get('node') == 'T03_BUILD' and approval and approved and claim
                        and get(approved['payload']['artifact']).get('user_event') == approval['id']
                        and approved['seq'] < event['seq'] and claim.get('input_hash') ==
                            publisher_revision_input(state, nodes['T03_BUILD'])
                        and payload.get('patch_hash') == plan['proposal']['patch_hash']
                        and state['candidate_manifest'] == policy['ownerBeforeManifest'],
                        'PUB_REVISION_ONE_CURRENT_APPROVED_PATCH_INTENT')
                changed = publisher_revision_patch(plan, policy['ownerBeforeManifest'],
                                                    policy['ownerAfterManifest'], get)
                require(payload.get('before') == {name: policy['ownerBeforeManifest'][name] for name in changed}
                        and 'completed' not in payload, 'PUB_REVISION_PATCH_INTENT_EXACT_BEFORE')
                frame['patchIntent'] = copy.deepcopy(event)
                state['patches'][event['id']] = copy.deepcopy(payload)
            elif kind == 'patch_applied':
                intent = frame['patchIntent']
                require(intent and frame['patchApplied'] is None and payload.get('node') == 'T03_BUILD'
                        and payload.get('operation') == intent['id'] and intent['seq'] < event['seq'],
                        'PUB_REVISION_EXACT_ONE_PATCH_APPLIED')
                changed = publisher_revision_patch(plan, policy['ownerBeforeManifest'],
                                                    policy['ownerAfterManifest'], get)
                require(payload.get('after_manifest') == {name: policy['ownerAfterManifest'][name]
                                                          for name in changed},
                        'PUB_REVISION_EXACT_APPLIED_SUBSET')
                state['candidate_manifest'].update(payload['after_manifest'])
                require(state['candidate_manifest'] == policy['ownerAfterManifest'],
                        'PUB_REVISION_FULL_AFTER_SEVEN')
                state['candidate_sha'] = None
                state['patches'][intent['id']]['completed'] = True
                frame['patchApplied'] = copy.deepcopy(event)
                for row in get(plan['proposal']['patch_hash'])['files']:
                    frame['rawSeven'][row['path']] = row['after_text']
            elif kind == 'candidate':
                require(frame['patchApplied'] and frame['t03ResultEvent']
                        and frame['bindEvent'] is None
                        and frame['patchApplied']['seq'] < frame['t03ResultEvent']['seq'] < event['seq']
                        and type(payload.get('sha')) is str and re.fullmatch('[0-9a-f]{40}', payload['sha'])
                        and payload['sha'] != policy['publisherBeforeSHA']
                        and payload.get('manifest') == state['candidate_manifest'] == policy['ownerAfterManifest']
                        and policy.get('buildArtifactName') == 'qf01-build-' + payload['sha'] + '-1'
                        and policy.get('qaArtifactName') == 'qf01-reports-' + payload['sha'] + '-1',
                        'PUB_REVISION_BIND_ONLY_AFTER_ACTUAL_T03')
                state['candidate_sha'] = payload['sha']
                frame['bindEvent'] = copy.deepcopy(event)
            elif kind == 'result':
                node = nodes.get(payload.get('node'))
                require(node is not None, 'PUB_REVISION_ONLY_NORMAL_TECHNICAL_NODES')
                require(state['results'].get(payload['node'], {}).get('input_hash') != payload.get('input_hash'),
                        'PUB_REVISION_DUPLICATE_CURRENT_RESULT')
                if node['actor'] in ('AI', 'AUDITOR', 'TOOL'):
                    claim = state['claims'].get(payload['node'])
                    actual_claim = frame['claimEvents'].get(payload['node'])
                    require(claim and actual_claim and actual_claim['seq'] < event['seq']
                            and actual_claim['payload'] == claim and claim.get('node') == payload['node']
                            and claim.get('input_hash') == payload.get('input_hash')
                            and claim.get('actor') == payload.get('actor'),
                            'PUB_REVISION_RESULT_REQUIRES_CURRENT_CLAIM')
                require(state['definition_hash'] == context['core']['definitionHash'],
                        'PUB_REVISION_RESULT_CURRENT_CORE_DEFINITION')
                out = get(payload['artifact'])
                require(digest(out) == payload['artifact'] and out.get('verdict') == payload.get('verdict'),
                        'PUB_REVISION_REAL_RESULT_ARTIFACT')
                require(payload.get('input_hash') == publisher_revision_input(state, node),
                        'PUB_REVISION_RESULT_ACTUAL_REVISION_INPUT')
                if payload['verdict'] == 'PASS':
                    require(all(state['results'].get(name, {}).get('verdict') == 'PASS'
                                and state['results'][name].get('input_hash') ==
                                    publisher_revision_input(state, nodes[name])
                                for name in node['depends_on']), 'PUB_REVISION_FRESH_NORMAL_DEPENDENCIES')
                    require(state['definition_hash'] == policy['definitionHash'],
                            'PUB_REVISION_CURRENT_DEFINITION_BEFORE_RESULTS')
                    if payload['node'] == 'T02_APPROVAL':
                        approval = publisher_revision_approval(frame) if frame['ordinal'] else _publisher_legacy_approval(frame)
                        require(approval and out.get('user_event') == approval['id']
                                and approval.get('candidate_sha') == policy['publisherBeforeSHA']
                                and approval.get('quote') == INLINE_LAYOUT_REPAIR_ADOPTION_QUOTE
                                and approval.get('source_ref') == 'request_user_input_async/'
                                    + INLINE_LAYOUT_REPAIR_ADOPTION_CALL_ID,
                                'PUB_REVISION_CURRENT_FRESH_T02_USER')
                    if payload['node'] == 'T03_BUILD':
                        require(frame['patchApplied'] and frame['patchApplied']['seq'] < event['seq'],
                                'PUB_REVISION_T03_AFTER_ONE_ACTUAL_PATCH')
                        require(any(frame['evidenceEvents'].get(ref, {}).get('seq', 0) > frame['patchApplied']['seq']
                            and state['evidence'].get(ref, {}).get('kind') == 'file'
                            and state['evidence'][ref].get('source_ref') == frame['patchIntent']['id']
                            and state['evidence'][ref]['data'].get('path') in frame['patchApplied']['payload']['after_manifest']
                            and state['evidence'][ref]['data'].get('sha256') ==
                                state['candidate_manifest'][state['evidence'][ref]['data']['path']]
                            for ref in out.get('evidence_refs', [])),
                            'PUB_REVISION_T03_CURRENT_ACTUAL_FILE_EVIDENCE')
                        frame['t03ResultEvent'] = copy.deepcopy(event)
                    if payload['node'] == 'T04_VERIFY':
                        require(frame['bindEvent'] and any(
                            state['evidence'].get(ref, {}).get('kind') == 'ci'
                            and state['evidence'][ref].get('verification_level') != 'simulation'
                            and _publisher_positive_integer(state['evidence'][ref]['data'].get('id'))
                            and type(state['evidence'][ref]['data'].get('run_attempt')) is int
                            and state['evidence'][ref]['data']['run_attempt'] == 1
                            and state['evidence'][ref]['data'].get('head_sha') == state['candidate_sha']
                            and state['evidence'][ref]['data'].get('status') == 'completed'
                            and state['evidence'][ref]['data'].get('conclusion') == 'success'
                            and state['evidence'][ref]['data'].get('event') == 'push'
                            and state['evidence'][ref]['data'].get('path') == policy['workflow']
                            and state['evidence'][ref]['data'].get('head_branch') == policy['branch']
                            for ref in out.get('evidence_refs', [])), 'PUB_REVISION_T04_ACTUAL_SUCCESS_CI_ONLY')
                    if payload['node'] == 'L01_LEARNING':
                        require(out.get('unresolved') == [], 'PUB_REVISION_LEARNING_UNRESOLVED_REMAINS')
                state['results'][payload['node']] = copy.deepcopy(payload)
                state['claims'].pop(payload['node'], None)
                frame['resultEvents'][payload['node']] = copy.deepcopy(event)
            else:
                require(False, 'PUB_REVISION_UNKNOWN_OR_FORBIDDEN_EVENT:' + kind)
        frame['events'].append(copy.deepcopy(event))
        prior_event = event
    if frame is not None:
        frames.append(copy.deepcopy(frame))
    return {'frames': frames, 'current': frames[-1] if frames else None,
            'primary': copy.deepcopy(context)}


class CheckpointStore:
    """Scoped recovered state plus a new complete suffix; never a full old ledger."""
    checkpoint_mode = True

    def __init__(self, directory, *, _initializing=False):
        self._initializing = _initializing
        self.root = Path(directory).absolute()
        origin_raw = read_regular(self.root / 'CHECKPOINT_ORIGIN.json', 1024 * 1024)
        origin = strict_json(origin_raw)
        require(origin_raw == canonical(origin) + b'\n', 'NATIVE_ORIGIN_CANONICAL')
        context = origin.get('context', {})
        require(context.get('schemaVersion') == 'qf01-native-checkpoint-origin/1'
                and context.get('proposalSHA256') == RECOVERY_PROPOSAL_SHA256
                and set(context.get('newTechnicalWorks', [])) == NEW_TECHNICAL_WORKS,
                'NATIVE_ORIGIN_SCOPE')
        core = context.get('bootstrapCore')
        require(isinstance(core, dict) and set(core) == {'definitionHash', 'files'}
                and isinstance(core['definitionHash'], str) and re.fullmatch(r'[0-9a-f]{64}', core['definitionHash'])
                and isinstance(core['files'], dict) and core['files']
                and all(isinstance(name, str) and '/' not in name and '\\' not in name
                        and isinstance(value, str) and re.fullmatch(r'[0-9a-f]{64}', value)
                        for name, value in core['files'].items())
                and isinstance(context.get('executor'), str) and context['executor'].strip(),
                'NATIVE_BOOTSTRAP_CODE_EXECUTOR_REQUIRED')
        adoption = context.get('adoption', {})
        require(adoption.get('quote') == 'この限定案を採用して進める'
                and adoption.get('verification_level') == 'conversation_transcribed'
                and ADOPTION_CALL_ID in adoption.get('source_ref', '')
                and adoption.get('proposal_sha256') == RECOVERY_PROPOSAL_SHA256,
                'NATIVE_ADOPTION_REQUIRED')
        hashes = context.get('originFilesSHA256', {})
        require(set(hashes) == ORIGIN_NAMES, 'NATIVE_ORIGIN_FILE_INVENTORY')
        self._origin_signatures = {}
        for name, expected in hashes.items():
            source = self.root / 'origin' / name
            raw = read_regular(source, 30 * 1024 * 1024)
            require(sha(raw) == expected, 'NATIVE_ORIGIN_FILE_HASH:' + name)
            self._origin_signatures[name] = self._signature(source)
        self._view = load_qf01_checkpoint(self.root / 'origin/publisher-contract.json',
                                          self.root / 'origin/BUILD_AUTHORITY.blob')
        self._tail = CheckpointTail(self.root, self._view, context=context)
        self._context = copy.deepcopy(context)
        self.checkpoint_epoch = sha(origin_raw)
        self._source_proof, self._source_snapshot = _source_recovery(self._view,
            read_regular(self.root / 'origin/ORIGIN_SOURCE_PROOF.json', 1024 * 1024),
            read_regular(self.root / 'origin/ORIGIN_SOURCE_SNAPSHOT.json', 1024 * 1024))
        self._validate_projection_files()
        self.suffix_events()

    @staticmethod
    def _signature(path):
        value = path.lstat()
        require(stat.S_ISREG(value.st_mode) and not path.is_symlink(), 'ORIGIN_NOT_REGULAR')
        return value.st_dev, value.st_ino, value.st_size, value.st_mtime_ns

    def _validate_origin(self):
        self._tail._validate_origin()
        require((self.root / 'origin').resolve() == self.root / 'origin', 'ORIGIN_DIRECTORY_ALIAS')
        for name, expected in self._origin_signatures.items():
            require(self._signature(self.root / 'origin' / name) == expected,
                    'ORIGIN_CHANGED_AFTER_OPEN:' + name)

    def _validate_projection_files(self):
        source = self.root / 'origin'
        require(digest(strict_json(read_regular(source / 'APPROVED_MATERIAL_SEED.json', 20 * 1024 * 1024)))
                == digest(self._view._seed), 'ORIGIN_SEED_PROJECTION')
        require(strict_json(read_regular(source / 'NODES.json', 1024 * 1024)) == self._view.nodes(), 'ORIGIN_NODES_PROJECTION')
        require(strict_json(read_regular(source / 'TEAM_PREFIX_SUBSET.json', 5 * 1024 * 1024))
                == self._view.team_prefix_subset(FIXED_WORK)['events'], 'ORIGIN_TEAM_PROJECTION')
        require(strict_json(read_regular(source / 'KNOWN_PREFIX_ENVELOPES.json', 6 * 1024 * 1024))
                == self._view.known_prefix_envelope_subset()['events'], 'ORIGIN_KNOWN_PROJECTION')
        require(strict_json(read_regular(source / 'FEEDBACK_PROJECTION.json', 1024 * 1024))
                == self._view.feedback_payload_projection(FIXED_WORK)['rows'], 'ORIGIN_FEEDBACK_PROJECTION')

    @classmethod
    def initialize(cls, directory, root, *, contract_path, blob_path, proposal_path,
                   adoption, source_proof_path, source_snapshot_path, executor='M/root'):
        root = Path(root).resolve()
        destination = Path(directory).absolute()
        require(destination == root / 'work/recovery-checkpoints/qf01-p046-r3'
                and destination == destination.resolve() and not destination.exists(),
                'NATIVE_CHECKPOINT_DEDICATED_NEW_PATH')
        proposal = read_regular(proposal_path, 1024 * 1024)
        require(sha(proposal) == RECOVERY_PROPOSAL_SHA256, 'ADOPTED_PROPOSAL_BYTES')
        require(isinstance(adoption, dict) and adoption.get('quote') == 'この限定案を採用して進める'
                and adoption.get('verification_level') == 'conversation_transcribed'
                and adoption.get('proposal_sha256') == RECOVERY_PROPOSAL_SHA256
                and ADOPTION_CALL_ID in adoption.get('source_ref', ''), 'NATIVE_ADOPTION_REQUIRED')
        require(isinstance(executor, str) and executor.strip() == executor and executor,
                'NATIVE_EXECUTOR_REQUIRED')
        bootstrap_core = current_core_identity()
        view = load_qf01_checkpoint(contract_path, blob_path)
        proof_raw = read_regular(source_proof_path, 1024 * 1024)
        snapshot_raw = read_regular(source_snapshot_path, 1024 * 1024)
        _source_recovery(view, proof_raw, snapshot_raw)
        contract_raw, blob_raw = read_regular(contract_path, 2 * 1024 * 1024), read_regular(blob_path, 5 * 1024 * 1024)
        seed_raw = decode_gzip(blob_raw.decode('ascii'), 20 * 1024 * 1024)
        files = {'publisher-contract.json': contract_raw, 'BUILD_AUTHORITY.blob': blob_raw,
                 'APPROVED_MATERIAL_SEED.json': seed_raw, 'NODES.json': canonical(view.nodes()),
                 'ORIGIN_SOURCE_PROOF.json': proof_raw, 'ORIGIN_SOURCE_SNAPSHOT.json': snapshot_raw,
                 'TEAM_PREFIX_SUBSET.json': canonical(view.team_prefix_subset(FIXED_WORK)['events']),
                 'KNOWN_PREFIX_ENVELOPES.json': canonical(view.known_prefix_envelope_subset()['events']),
                 'FEEDBACK_PROJECTION.json': canonical(view.feedback_payload_projection(FIXED_WORK)['rows'])}
        context = {'schemaVersion': 'qf01-native-checkpoint-origin/1',
                   'proposalSHA256': RECOVERY_PROPOSAL_SHA256, 'adoption': copy.deepcopy(adoption),
                   'bootstrapCore': bootstrap_core, 'executor': executor,
                   'newTechnicalWorks': sorted(NEW_TECHNICAL_WORKS),
                   'originFilesSHA256': {name: sha(raw) for name, raw in files.items()},
                   'historicalPrefixCoverage': 'MISSING', 'globalQueueCoverage': 'UNKNOWN'}
        destination.parent.mkdir(parents=True, exist_ok=True)
        CheckpointTail.create(destination, view, context=context)
        (destination / 'origin').mkdir()
        for name, raw in files.items():
            with (destination / 'origin' / name).open('xb') as stream:
                stream.write(raw); stream.flush(); os.fsync(stream.fileno())
        store = cls(destination, _initializing=True)
        store.append('checkpoint_recovered', FIXED_WORK,
                     {'schemaVersion': 'qf01-checkpoint-recovered/1',
                      'originSHA256': store.checkpoint_epoch, 'adoption': copy.deepcopy(adoption),
                      'core': bootstrap_core, 'executor': executor,
                      'missingHistoricalPrefix': True, 'gateAccepted': False},
                     expected=view.anchor['head'])
        store._initializing = False
        store.suffix_events()
        return store

    @property
    def checkpoint_anchor(self):
        return self._view.anchor

    @property
    def head(self):
        rows = self.suffix_events()
        return rows[-1]['hash'] if rows else self._view.anchor['head']

    def events(self):
        raise UnknownContext('CHECKPOINT_LEGACY_FULL_EVENTS_UNAVAILABLE_USE_TYPED_API')

    def suffix_events(self):
        self._validate_origin()
        rows = self._tail.events()
        require(rows or self._initializing, 'NATIVE_BOOTSTRAP_RECORD_MISSING')
        if rows:
            bootstrap = rows[0]
            require(bootstrap['kind'] == 'checkpoint_recovered' and bootstrap['work'] == FIXED_WORK
                    and bootstrap['payload'].get('schemaVersion') == 'qf01-checkpoint-recovered/1'
                    and bootstrap['payload'].get('originSHA256') == self.checkpoint_epoch
                    and bootstrap['payload'].get('adoption') == self._context['adoption']
                    and bootstrap['payload'].get('core') == self._context['bootstrapCore']
                    and bootstrap['payload'].get('executor') == self._context['executor']
                    and bootstrap['payload'].get('gateAccepted') is False,
                    'NATIVE_BOOTSTRAP_RECORD_MISMATCH')
            require(not any(row['kind'] == 'checkpoint_recovered' for row in rows[1:]),
                    'NATIVE_BOOTSTRAP_DUPLICATED')
        allowed = {FIXED_WORK} | NEW_TECHNICAL_WORKS
        require(all(row['work'] in allowed for row in rows), 'SUFFIX_WORK_OUTSIDE_ADOPTED_SCOPE')
        require(not any(row['kind'] == 'opened' and row['work'] == FIXED_WORK for row in rows), 'CHECKPOINT_WORK_REOPENED')
        for work in NEW_TECHNICAL_WORKS:
            selected = [row for row in rows if row['work'] == work]
            opened = [row for row in selected if row['kind'] == 'opened']
            require(not selected or len(opened) == 1 and selected[0] == opened[0], 'TECHNICAL_WORK_GENESIS_REQUIRED')
        # These are new actual criterion records, never reconstructed prefix events.
        # Historical method identities remain readable after later source changes;
        # current-code/target validity is rechecked by Runtime/team at use time.
        active_method = None
        origin = self._view.state_snapshot(FIXED_WORK)
        primary_candidate=origin['candidate_sha']
        primary_manifest=copy.deepcopy(origin['candidate_manifest'])
        primary_definition=origin['definition_hash']
        active_repair=None
        active_math_repair=None;math_after_history=[];math_records=[]
        active_mixed_repair=None;mixed_after_history=[];mixed_records=[]
        active_layout_repair=None;layout_records=[]
        active_font_repair=None
        d06_adoption_refs=set()
        d07_adoption_refs={}
        owner_candidate=None;owner_manifest=None;owner_plan=None
        owner_original_plan=None;owner_last_reconciliation=None
        operation_flags={FIXED_WORK:{key:copy.deepcopy(origin.get(key,default)) for key,default in
            (('claims',{}),('patches',{}),('external',{}),('paused',False))},
            RECOVERY_WORK:{'claims':{},'patches':{},'external':{},'paused':False}}
        for row in rows:
            payload = row['payload']; kind = row['kind']
            if (kind=='evidence' and row['work']==FIXED_WORK and payload.get('kind')=='file'
                and payload.get('verification_level')!='simulation'
                and payload.get('data',{}).get('sha256')==INLINE_LAYOUT_ACTUAL_ADOPTION_SHA256):
                d06_adoption_refs.add(payload['id'])
            if (kind=='evidence' and row['work']==FIXED_WORK and payload.get('kind')=='file'
                and payload.get('verification_level')=='tool_result_transcribed'
                and payload.get('data',{}).get('sha256')==EXAMPLE_MARKER_FONT_TRANSCRIPT_SHA256):
                d07_adoption_refs[payload['id']]=payload['source_ref']
            require(not isinstance(payload,dict) or payload.get('mathRenderingRepair') is None
                or kind=='checkpoint_definition_migrated' and row['work']==FIXED_WORK,
                'D04_MIGRATION_EVENT_SCOPE')
            require(not isinstance(payload,dict) or payload.get('mixedInlineRepair') is None
                or kind=='checkpoint_definition_migrated' and row['work']==FIXED_WORK,'D05_MIGRATION_EVENT_SCOPE')
            require(not isinstance(payload,dict) or payload.get('inlineLayoutRepair') is None
                or kind=='checkpoint_definition_migrated' and row['work']==FIXED_WORK,'D06_MIGRATION_EVENT_SCOPE')
            require(payload.get('exampleMarkerFontRepair') is None
                or kind=='checkpoint_definition_migrated' and row['work']==FIXED_WORK,'D07_MIGRATION_EVENT_SCOPE')
            if kind=='patch_intent':
                require('completed' not in payload,'CHECKPOINT_PATCH_INTENT_SELF_COMPLETION')
            elif kind=='external_intent':
                require('outcome' not in payload,'CHECKPOINT_EXTERNAL_INTENT_SELF_OUTCOME')
            flags=operation_flags.get(row['work'])
            if flags is not None:
                if kind=='claimed':flags['claims'][payload['node']]=payload
                elif kind in ('claim_reconciled','result'):flags['claims'].pop(payload['node'],None)
                elif kind=='paused':flags['paused']=payload['value']
                elif kind=='patch_intent':flags['patches'][row['id']]={**copy.deepcopy(payload),'completed':False}
                elif kind in ('patch_applied','patch_aborted'):
                    flags['patches'].setdefault(payload['operation'],{})['completed']=True
                elif kind=='external_intent':flags['external'][payload['id']]={**copy.deepcopy(payload),'outcome':None}
                elif kind=='external_outcome':
                    flags['external'].setdefault(payload['id'],{})['outcome']=payload['outcome']
            if row['work']==RECOVERY_WORK:
                if kind=='opened':
                    owner_plan=payload['plan'];owner_candidate=owner_plan['source_sha']
                    owner_manifest=copy.deepcopy(owner_plan['source_manifest'])
                    owner_original_plan=copy.deepcopy(owner_plan)
                elif kind=='revised':
                    after=payload['plan']
                    if (owner_plan['proposal']['hash']==after['proposal']['hash'] or active_font_repair is not None
                            or after['proposal']['hash']==EXAMPLE_MARKER_FONT_PROPOSAL_SHA256):
                        owner_state={**operation_flags[RECOVERY_WORK],'plan':owner_plan,
                            'candidate_sha':owner_candidate,'candidate_manifest':owner_manifest,
                            'informed_technical_candidate_reconciliation':owner_last_reconciliation}
                        primary_state={**operation_flags[FIXED_WORK],'plan':origin['plan'],
                            'candidate_sha':primary_candidate,'candidate_manifest':primary_manifest,
                            'definition_hash':primary_definition,
                            'checkpoint_definition_migration':{'mathRenderingRepair':active_math_repair,'mixedInlineRepair':active_mixed_repair,
                                'inlineLayoutRepair':active_layout_repair,'exampleMarkerFontRepair':active_font_repair},
                            'informed_review_method':{'authorityRef':active_method,'authority':self.get(active_method)} if active_method else None}
                        validate_math_rendering_owner_revision(owner_state,primary_state,after,
                            original_plan=owner_original_plan,math_records=math_records,mixed_records=mixed_records,
                            layout_records=layout_records,epoch=self.checkpoint_epoch)
                    owner_plan=after
                elif kind=='candidate':
                    owner_candidate=payload['sha'];owner_manifest=copy.deepcopy(payload['manifest'])
                elif kind=='patch_applied':
                    owner_candidate=None;owner_manifest.update(payload['after_manifest'])
            if kind=='checkpoint_definition_migrated' and row['work']==FIXED_WORK:
                repair=payload.get('repairAdoption')
                require(active_repair is None or repair is not None,'D03_SUPPLEMENT_CANNOT_BE_STRIPPED')
                math_repair=payload.get('mathRenderingRepair')
                require(active_math_repair is None or math_repair is not None,'D04_SUPPLEMENT_CANNOT_BE_STRIPPED')
                mixed=payload.get('mixedInlineRepair')
                require(active_mixed_repair is None or mixed is not None,'D05_SUPPLEMENT_CANNOT_BE_STRIPPED')
                layout=payload.get('inlineLayoutRepair')
                font=payload.get('exampleMarkerFontRepair')
                require(not d07_adoption_refs or isinstance(font,dict) and font.get('evidenceRef') in d07_adoption_refs,
                    'D07_PRIOR_ACTUAL_ADOPTION_FILE_EVENT')
                require(font is None or isinstance(font,dict)
                    and d07_adoption_refs.get(font.get('evidenceRef'))==font.get('source_ref'),
                    'D07_PRIOR_ACTUAL_ADOPTION_FILE_EVENT')
                validate_example_marker_font_transition(active_font_repair,font,previous_mixed=active_mixed_repair,
                    mixed=mixed,previous_layout=active_layout_repair,layout=layout)
                active_font_repair=copy.deepcopy(font)
                require(active_layout_repair is None or layout is not None,'D06_SUPPLEMENT_CANNOT_BE_STRIPPED')
                require(not d06_adoption_refs or isinstance(layout,dict) and layout.get('evidenceRef') in d06_adoption_refs,
                    'D06_ACTUAL_ADOPTION_REQUIRES_JOINT_FIRST_MIGRATION')
                require(layout is None or mixed is not None,'D06_JOINT_D05_MIGRATION_REQUIRED')
                layout_preflight=self.get(payload['preflightRef'])
                require(layout_preflight.get('exampleMarkerFontRepair')==font,'D07_PREFLIGHT_EVENT_REPAIR_ALIAS')
                require(layout_preflight.get('inlineLayoutRepair')==layout if layout is not None
                    else 'inlineLayoutRepair' not in layout_preflight,'D06_PREFLIGHT_EVENT_LAYOUT_ALIAS')
                if mixed is not None:
                    mixed=validate_mixed_inline_repair_record(mixed,epoch=self.checkpoint_epoch)
                    validate_mixed_inline_repair_continuation(active_mixed_repair,mixed,
                        earlier_after=mixed_inline_earlier_after(math_records)+mixed_after_history)
                    original=[e for e in rows if e['seq']<row['seq'] and e['hash']==MIXED_INLINE_REPAIR_D04_EVENT_HASH]
                    require(len(original)==1 and original[0]['work']==FIXED_WORK
                        and original[0]['kind']=='checkpoint_definition_migrated','D05_AUTHENTIC_D04_EVENT_REQUIRED')
                    original_payload=original[0]['payload'];original_math=original_payload.get('mathRenderingRepair')
                    validate_math_rendering_repair_record(original_math,epoch=self.checkpoint_epoch)
                    require(digest(original_math)==MIXED_INLINE_REPAIR_D04_SUPPLEMENT_SHA256
                        and original_payload.get('candidateSHA')==original_math['candidateAfterSHA']==MIXED_INLINE_REPAIR_BASELINE
                        and original_math['afterRepair']==MIXED_INLINE_REPAIR_BEFORE
                        and math_repair==active_math_repair==original_math
                        and repair==active_repair==original_payload.get('repairAdoption'),'D05_PRESERVED_D04_D3_RECORD')
                    preflight=self.get(payload['preflightRef'])
                    expected=dict(origin['candidate_manifest']);expected.update(CURRENT_REPAIR_AFTER);expected.update(mixed['afterRepair'])
                    require(preflight.get('mixedInlineRepair')==mixed and preflight.get('mathRenderingRepair')==math_repair
                        and preflight.get('repairAdoption')==repair and preflight.get('ledgerHead')==row['previous']
                        and preflight.get('checkpointEpoch')==payload.get('checkpointEpoch')==self.checkpoint_epoch
                        and preflight.get('fromDefinition')==payload.get('from')==primary_definition
                        and mixed['candidateBeforeSHA']==preflight.get('candidateBeforeSHA')==primary_candidate
                        and mixed['candidateBeforeManifestSHA256']==digest(primary_manifest)
                        and mixed['candidateAfterSHA']==preflight.get('candidateAfterSHA')==payload.get('candidateSHA')
                        and mixed['definitionHash']==preflight.get('toDefinition')==preflight.get('core',{}).get('definitionHash')==payload.get('to')
                        and mixed['implementationHash']==preflight.get('implementationHash')
                        and preflight.get('candidateManifest')==payload.get('candidateManifest')==expected
                        and preflight.get('changedCandidatePaths')=={p:v for p,v in expected.items() if primary_manifest.get(p)!=v}
                        and preflight.get('reviewMethodAdoption') is not None,'D05_MIGRATION_CURRENT_PREVIOUS_BINDING')
                    if active_mixed_repair is None:
                        require(primary_candidate==MIXED_INLINE_REPAIR_BASELINE
                            and all(primary_manifest.get(p)==v for p,v in MIXED_INLINE_REPAIR_BEFORE.items()),'D05_FIRST_MIGRATION_D3_PREIMAGE')
                    evidence=[e for e in rows if e['seq']<row['seq'] and e['work']==FIXED_WORK
                        and e['kind']=='evidence' and e['payload'].get('id')==mixed['evidenceRef']]
                    require(len(evidence)==1 and evidence[0]['payload'].get('kind')=='file'
                        and evidence[0]['payload'].get('verification_level')!='simulation'
                        and evidence[0]['payload'].get('data',{}).get('sha256')==mixed['transcriptionSHA256'],
                        'D05_PRIOR_ACTUAL_ADOPTION_FILE_EVENT')
                    if layout is not None:
                        validate_inline_layout_repair_record(layout,mixed=mixed,epoch=self.checkpoint_epoch)
                        require(active_layout_repair is not None or active_mixed_repair is None,
                            'D06_FIRST_LAYOUT_REQUIRES_JOINT_D3_MIGRATION')
                        validate_inline_layout_repair_continuation(active_layout_repair,layout,mixed=mixed,
                            previous_mixed=active_mixed_repair)
                        require(preflight.get('inlineLayoutRepair')==layout,'D06_PREFLIGHT_EVENT_LAYOUT_ALIAS')
                        layout_evidence=[e for e in rows if e['seq']<row['seq'] and e['work']==FIXED_WORK
                            and e['kind']=='evidence' and e['payload'].get('id')==layout['evidenceRef']]
                        require(len(layout_evidence)==1 and layout_evidence[0]['payload'].get('kind')=='file'
                            and layout_evidence[0]['payload'].get('verification_level')!='simulation'
                            and layout_evidence[0]['payload'].get('data',{}).get('sha256')==layout['transcriptionSHA256'],
                            'D06_PRIOR_ACTUAL_ADOPTION_FILE_EVENT')
                        active_layout_repair=copy.deepcopy(layout);layout_records.append(copy.deepcopy(layout))
                    else:
                        require(preflight.get('inlineLayoutRepair') is None,'D06_UNADOPTED_PREFLIGHT_LAYOUT')
                    active_mixed_repair=mixed;mixed_after_history.append(copy.deepcopy(mixed['afterRepair']));mixed_records.append(copy.deepcopy(mixed))
                elif math_repair is not None:
                    math_repair=validate_math_rendering_repair_record(math_repair,epoch=self.checkpoint_epoch)
                    validate_math_rendering_repair_continuation(active_math_repair,math_repair,
                        earlier_after=math_after_history)
                    original=[e for e in rows if e['seq']<row['seq']
                        and e['hash']==MATH_RENDERING_REPAIR_D03_EVENT_HASH]
                    require(len(original)==1 and original[0]['work']==FIXED_WORK
                        and original[0]['kind']=='checkpoint_definition_migrated','D04_AUTHENTIC_D03_EVENT_REQUIRED')
                    original_payload=original[0]['payload'];original_repair=original_payload.get('repairAdoption')
                    validate_nearby_repair_record(original_repair,epoch=self.checkpoint_epoch)
                    require(digest(original_repair)==MATH_RENDERING_REPAIR_D03_SUPPLEMENT_SHA256
                        and original_payload.get('candidateSHA')==original_repair['candidateAfterSHA']==MATH_RENDERING_REPAIR_BASELINE
                        and original_repair['afterRepair']==MATH_RENDERING_REPAIR_BEFORE
                        and repair==active_repair==original_repair,'D04_PRESERVED_D03_C_RECORD')
                    preflight=self.get(payload['preflightRef'])
                    expected=dict(origin['candidate_manifest']);expected.update(CURRENT_REPAIR_AFTER)
                    expected.update(math_repair['afterRepair'])
                    require(preflight.get('mathRenderingRepair')==math_repair
                        and preflight.get('repairAdoption')==repair
                        and preflight.get('ledgerHead')==row['previous']
                        and preflight.get('checkpointEpoch')==payload.get('checkpointEpoch')==self.checkpoint_epoch
                        and preflight.get('fromDefinition')==payload.get('from')==primary_definition
                        and math_repair['candidateBeforeSHA']==preflight.get('candidateBeforeSHA')==primary_candidate
                        and math_repair['candidateBeforeManifestSHA256']==digest(primary_manifest)
                        and math_repair['candidateAfterSHA']==preflight.get('candidateAfterSHA')==payload.get('candidateSHA')
                        and math_repair['definitionHash']==preflight.get('toDefinition')==preflight.get('core',{}).get('definitionHash')==payload.get('to')
                        and math_repair['implementationHash']==preflight.get('implementationHash')
                        and preflight.get('candidateManifest')==payload.get('candidateManifest')==expected
                        and preflight.get('changedCandidatePaths')=={p:v for p,v in expected.items() if primary_manifest.get(p)!=v}
                        and preflight.get('reviewMethodAdoption') is not None,'D04_MIGRATION_CURRENT_PREVIOUS_BINDING')
                    if active_math_repair is None:
                        require(primary_candidate==MATH_RENDERING_REPAIR_BASELINE
                            and all(primary_manifest.get(p)==v for p,v in MATH_RENDERING_REPAIR_BEFORE.items()),
                            'D04_FIRST_MIGRATION_C_PREIMAGE')
                    evidence=[e for e in rows if e['seq']<row['seq'] and e['work']==FIXED_WORK
                        and e['kind']=='evidence' and e['payload'].get('id')==math_repair['evidenceRef']]
                    require(len(evidence)==1 and evidence[0]['payload'].get('kind')=='file'
                        and evidence[0]['payload'].get('verification_level')!='simulation'
                        and evidence[0]['payload'].get('data',{}).get('sha256')==math_repair['transcriptionSHA256'],
                        'D04_PRIOR_ACTUAL_ADOPTION_FILE_EVENT')
                    active_math_repair=math_repair;math_after_history.append(copy.deepcopy(math_repair['afterRepair']))
                    math_records.append(copy.deepcopy(math_repair))
                elif repair is not None:
                    repair=validate_nearby_repair_record(repair,epoch=self.checkpoint_epoch)
                    preflight=self.get(payload['preflightRef'])
                    require(preflight.get('repairAdoption')==repair
                        and preflight.get('ledgerHead')==row['previous']
                        and repair['candidateBeforeSHA']==preflight.get('candidateBeforeSHA')==primary_candidate
                        and repair['candidateAfterSHA']==preflight.get('candidateAfterSHA')==payload.get('candidateSHA')
                        and repair['definitionHash']==preflight.get('toDefinition')==payload.get('to')
                        and repair['implementationHash']==preflight.get('implementationHash')
                        and preflight.get('reviewMethodAdoption') is not None,'D03_MIGRATION_CURRENT_PREVIOUS_BINDING')
                    if active_repair is None:
                        require(primary_candidate==NEARBY_REPAIR_BASELINE,'D03_FIRST_MIGRATION_REQUIRES_B')
                    else:
                        require(all(repair[key]==active_repair[key] for key in
                            ('proposalSHA256','baselineSourceSHA','evidenceRef','transcriptionSHA256','quote','source_ref','verification_level','beforeRepair','allowedProductPaths')),
                            'D03_PRESERVED_SUPPLEMENTAL_ADOPTION')
                    evidence=[e for e in rows if e['seq']<row['seq'] and e['work']==FIXED_WORK
                        and e['kind']=='evidence' and e['payload'].get('id')==repair['evidenceRef']]
                    require(len(evidence)==1 and evidence[0]['payload'].get('kind')=='file'
                        and evidence[0]['payload'].get('verification_level')!='simulation'
                        and evidence[0]['payload'].get('data',{}).get('sha256')==repair['transcriptionSHA256'],
                        'D03_PRIOR_ACTUAL_ADOPTION_FILE_EVENT')
                    active_repair=repair
                primary_candidate=payload['candidateSHA']
                primary_manifest=copy.deepcopy(payload['candidateManifest']);primary_definition=payload['to']
            elif kind=='candidate' and row['work']==FIXED_WORK:
                primary_candidate=payload['sha']
                primary_manifest=copy.deepcopy(payload['manifest'])
            if kind == 'checkpoint_definition_migrated' and payload.get('reviewMethodAdoption') is not None:
                added=payload['reviewMethodAdoption'];preflight=self.get(payload['preflightRef'])
                require(row['work']==FIXED_WORK and isinstance(added,dict)
                        and set(added)=={'proposalSHA256','evidenceRef','transcriptionSHA256',
                                        'quote','source_ref','verification_level'}
                        and added.get('proposalSHA256')==INFORMED_REVIEW_PROPOSAL_SHA256
                        and added.get('quote')=='限定D02案を採用して進める'
                        and added.get('source_ref')=='request_user_input_async/'+INFORMED_ADOPTION_CALL_ID
                        and added.get('verification_level')=='conversation_transcribed'
                        and preflight.get('reviewMethodAdoption')==added,
                        'D02_SUBSEQUENT_MIGRATION_ADOPTION_EVENT')
                require(preflight.get('ledgerHead')==row['previous']
                        and preflight.get('checkpointEpoch')==payload.get('checkpointEpoch')==self.checkpoint_epoch
                        and preflight.get('fromDefinition')==payload.get('from')
                        and preflight.get('toDefinition')==preflight.get('core',{}).get('definitionHash')==payload.get('to')
                        and preflight.get('candidateAfterSHA')==payload.get('candidateSHA')
                        and preflight.get('candidateManifest')==payload.get('candidateManifest')
                        and preflight.get('resultDispositions')==payload.get('resultDispositions')
                        and preflight.get('proposalSHA256')==payload.get('adoptionProposalSHA256')==RECOVERY_PROPOSAL_SHA256,
                        'D02_SUBSEQUENT_MIGRATION_LINKS')
                prior_evidence=[e for e in rows if e['seq']<row['seq'] and e['work']==FIXED_WORK
                                and e['kind']=='evidence' and e['payload'].get('id')==added['evidenceRef']]
                require(len(prior_evidence)==1 and prior_evidence[0]['payload'].get('kind')=='file'
                        and prior_evidence[0]['payload'].get('data',{}).get('sha256')==added['transcriptionSHA256'],
                        'D02_SUBSEQUENT_MIGRATION_ADOPTION_EVIDENCE')
            elif kind == 'informed_review_method_adopted':
                require(row['work']==FIXED_WORK and set(payload)=={'authorityRef','authority'},
                        'D02_AUTHORITY_EVENT_SCOPE')
                body=payload['authority'];ref=payload['authorityRef']
                require(isinstance(body,dict) and set(body)==INFORMED_AUTHORITY_FIELDS
                        and digest(body)==ref and self.get(ref)==body,'D02_AUTHORITY_EVENT_ARTIFACT')
                adoption=body.get('adoption',{})
                require(body.get('schemaVersion')=='qf01-informed-rereview-authority/1'
                        and body.get('method')=='qf01-informed-rereview/1'
                        and body.get('proposalSHA256')==INFORMED_REVIEW_PROPOSAL_SHA256
                        and adoption.get('quote')=='限定D02案を採用して進める'
                        and adoption.get('verification_level')=='conversation_transcribed'
                        and INFORMED_ADOPTION_CALL_ID in adoption.get('source_ref',''),
                        'D02_EXACT_ADOPTION_EVENT_REQUIRED')
                require(body.get('work')==FIXED_WORK and body.get('checkpointEpoch')==self.checkpoint_epoch
                        and body.get('expectedHead')==row['previous']
                        and body.get('originalContractSHA256')==FIXED_CONTRACT_SHA256
                        and body.get('originalAnchor')==self.checkpoint_anchor
                        and body.get('originalPlanSHA256')==digest(origin['plan'])
                        and body.get('originalUsersSHA256')==digest(origin['users'])
                        and body.get('originalSourceSHA')==origin['plan']['source_sha'],
                        'D02_AUTHORITY_EVENT_ORIGIN_HEAD')
                require(body.get('reviewerRefs')==list(INFORMED_REVIEWERS)
                        and body.get('nodeIDs')==list(INFORMED_REVIEW_NODES)
                        and body.get('historicalFirstPassRefs')==list(INFORMED_FIRST_PASS_REFS)
                        and all(body.get(k) is False for k in ('independent','sourceFirst','firstPass'))
                        and body.get('globalQueueCoverage')=='UNKNOWN','D02_AUTHORITY_EVENT_CRITERION')
                current_repair=active_mixed_repair or active_math_repair or active_repair
                if current_repair is not None:
                    require(body.get('currentSourceSHA')==current_repair['candidateAfterSHA']
                        and body.get('definitionHash')==current_repair['definitionHash']
                        and body.get('implementationHash')==current_repair['implementationHash']
                        and current_repair['evidenceRef'] in body.get('evidenceRefs',[])
                        and (active_math_repair is None or active_math_repair['evidenceRef'] in body.get('evidenceRefs',[]))
                        and (active_layout_repair is None or active_layout_repair['evidenceRef'] in body.get('evidenceRefs',[]))
                        and (active_font_repair is None or active_font_repair['evidenceRef'] in body.get('evidenceRefs',[]))
                        and active_repair['evidenceRef'] in body.get('evidenceRefs',[]),
                        'D03_AUTHORITY_SUPPLEMENT_BINDING')
                active_method=ref
            elif kind == 'informed_review_method_revoked':
                require(row['work']==FIXED_WORK and payload.get('authorityRef')==active_method
                        and active_method is not None and payload.get('expectedHead')==row['previous']
                        and payload.get('verification_level')=='conversation_transcribed'
                        and all(isinstance(payload.get(k),str) and payload[k].strip()
                                for k in ('quote','reason','source_ref')),'D02_REVOCATION_EVENT_SCOPE')
                active_method=None
            elif kind == 'informed_technical_candidate_reconciled':
                require(row['work']==RECOVERY_WORK and set(payload)=={'proofRef','proof'}
                        and active_method is not None,'D02_TECHNICAL_EVENT_SCOPE')
                proof=payload['proof'];authority=self.get(active_method)
                require(isinstance(proof,dict) and digest(proof)==payload['proofRef']
                        and self.get(payload['proofRef'])==proof,'D02_TECHNICAL_EVENT_ARTIFACT')
                current_repair=active_mixed_repair or active_math_repair
                if current_repair:
                    require(proof.get('candidateSHA')==current_repair['candidateAfterSHA']
                        and proof.get('core',{}).get('definitionHash')==current_repair['definitionHash']
                        and proof.get('implementationHash')==current_repair['implementationHash'],
                        'D04_TECHNICAL_CURRENT_SUPPLEMENT_BINDING')
                require(proof.get('schemaVersion')=='qf01-informed-technical-candidate-proof/1'
                        and proof.get('work')==RECOVERY_WORK and proof.get('parentWork')==FIXED_WORK
                        and proof.get('methodAuthorityRef')==active_method
                        and proof.get('proposalSHA256')==(EXAMPLE_MARKER_FONT_PROPOSAL_SHA256 if active_font_repair else INLINE_LAYOUT_REPAIR_PROPOSAL_SHA256 if active_layout_repair else MIXED_INLINE_REPAIR_PROPOSAL_SHA256 if active_mixed_repair else MATH_RENDERING_REPAIR_PROPOSAL_SHA256 if active_math_repair else NEARBY_REPAIR_PROPOSAL_SHA256 if active_repair else INFORMED_REVIEW_PROPOSAL_SHA256)
                        and proof.get('checkpointEpoch')==self.checkpoint_epoch
                        and proof.get('expectedHead')==row['previous']
                        and proof.get('candidateSHA')==authority.get('currentSourceSHA')
                        and proof.get('core')==authority.get('core')
                        and proof.get('implementationHash')==authority.get('implementationHash')
                        and proof.get('writesExecuted') is False
                        and proof.get('oldResultsTransferred') is False,'D02_TECHNICAL_EVENT_BINDING')
                genesis=next(e for e in rows if e['work']==RECOVERY_WORK and e['kind']=='opened')
                original=genesis['payload']['plan'];snapshot=genesis['payload']['original_snapshot']
                require(genesis['seq']<row['seq']
                        and proof.get('originalSourceSHA')==original['source_sha']
                        and proof.get('sourceManifestSHA256')==digest(original['source_manifest'])
                        and proof.get('originalSnapshotRef')==snapshot
                        and set(proof.get('candidateManifest',{}))==set(original['source_manifest'])
                        and bool(proof.get('verificationRefs'))
                        and isinstance(proof.get('resultDispositions'),list),
                        'D02_TECHNICAL_EVENT_ORIGIN')
                if active_repair is not None:
                    protected=copy.deepcopy(original.get('protected_manifest',{}))
                    require(all(protected.get(name)==value for name,value in active_repair['beforeRepair'].items()),
                            'D03_OWNER_ORIGINAL_PROTECTION')
                    protected.update(active_repair['afterRepair'])
                    if active_math_repair:protected.update(active_math_repair['afterRepair'])
                    if active_mixed_repair:protected.update(active_mixed_repair['afterRepair'])
                    require(owner_plan is not None and owner_plan['source_sha']==original['source_sha']
                        and all(owner_plan.get(key)==original.get(key) for key in ('source_manifest','rules','scope'))
                        and owner_plan.get('protected_manifest',{})==protected
                        and owner_plan['proposal']['hash']==proof['proposalSHA256']
                        and proof.get('planSHA256')==digest(owner_plan)
                        and proof.get('previousCandidateSHA')==owner_candidate
                        and proof.get('previousCandidateManifestSHA256')==digest(owner_manifest),
                        'D03_OWNER_PLAN_AND_ACTUAL_PREVIOUS_BINDING')
                    gitproof=proof.get('gitProof',{})
                    require(gitproof.get('previousCandidateSHA')==owner_candidate
                        and gitproof.get('retainedManifestSHA256')==digest(owner_manifest)
                        and gitproof.get('currentMaterialGitProof',{}).get('nearbyRepair')==active_repair,
                        'D03_OWNER_GIT_SUPPLEMENT_BINDING')
                    if active_math_repair:
                        require(gitproof.get('currentMaterialGitProof',{}).get('mathRenderingRepair')==active_math_repair,
                                'D04_OWNER_GIT_SUPPLEMENT_BINDING')
                    if active_mixed_repair:
                        require(gitproof.get('currentMaterialGitProof',{}).get('mixedInlineRepair')==active_mixed_repair,
                                'D05_OWNER_GIT_SUPPLEMENT_BINDING')
                    if active_layout_repair:
                        require(gitproof.get('currentMaterialGitProof',{}).get('inlineLayoutRepair')==active_layout_repair,
                            'D06_OWNER_GIT_SUPPLEMENT_BINDING')
                    if active_font_repair:
                        require(gitproof.get('currentMaterialGitProof',{}).get('exampleMarkerFontRepair')==active_font_repair,
                            'D07_OWNER_GIT_SUPPLEMENT_BINDING')
                owner_candidate=proof['candidateSHA'];owner_manifest=copy.deepcopy(proof['candidateManifest'])
                owner_last_reconciliation=copy.deepcopy(payload)
            elif kind == 'informed_review_receipt_sealed':
                require(row['work']==FIXED_WORK
                        and set(payload)=={'node','inputHash','methodAuthorityRef','methodReceiptRef'}
                        and payload.get('node') in INFORMED_REVIEW_NODES
                        and payload.get('methodAuthorityRef')==active_method and active_method is not None,
                        'D02_REVIEW_SEAL_EVENT_SCOPE')
                receipt=self.get(payload['methodReceiptRef'])
                require(receipt.get('schemaVersion')=='qf01-informed-rereview-receipt/1'
                        and receipt.get('authorityRef')==active_method
                        and receipt.get('node')==payload['node']
                        and receipt.get('inputHash')==payload['inputHash']
                        and all(receipt.get(k) is False for k in ('independent','sourceFirst','firstPass')),
                        'D02_REVIEW_SEAL_EVENT_ARTIFACT')
        if any(row['work']==PUBLISHER_WORK and (row['kind']=='revised'
                or row['kind']=='opened' and 'publisherRevision' in row['payload'].get('plan',{}).get('proposal',{}))
                for row in rows):
            from definitions import instantiate
            opened=next(row for row in rows if row['work']==PUBLISHER_WORK and row['kind']=='opened')
            publisher_revision_frames(rows,self.get,origin,self.checkpoint_epoch,instantiate(opened['payload']['plan']))
        return rows

    def state_base(self, work):
        self._validate_origin()
        if work == FIXED_WORK:
            return self._view.state_snapshot(work)
        if work in NEW_TECHNICAL_WORKS and work in self.work_ids():
            return None
        raise UnknownContext('WORK_STATE_NOT_IN_ADOPTED_CHECKPOINT_OR_NEW_SUFFIX')

    def can_open(self, work):
        require(work in NEW_TECHNICAL_WORKS, 'ONLY_ADOPTED_NEW_TECHNICAL_WORKS_CAN_OPEN')
        return work not in self.work_ids()

    def work_ids(self):
        return {FIXED_WORK} | {row['work'] for row in self.suffix_events() if row['kind'] == 'opened'}

    def history_events(self, purpose, work=None):
        suffix = self.suffix_events()
        if purpose in ('suffix', 'capability-bindings'):
            rows = suffix
        elif purpose == 'team':
            rows = self._view.team_prefix_subset(FIXED_WORK)['events'] + suffix
        elif purpose == 'authorization':
            rows = self._view.known_prefix_envelope_subset()['events'] + suffix
        elif purpose == 'complete' and work in NEW_TECHNICAL_WORKS and work in self.work_ids():
            rows = suffix
        else:
            raise UnknownContext('HISTORICAL_COVERAGE_NOT_RECOVERED:' + purpose)
        return copy.deepcopy([row for row in rows if work is None or row['work'] == work])

    def feedback_payloads(self, work):
        if work not in self.work_ids():
            raise UnknownContext('FEEDBACK_WORK_UNKNOWN')
        rows = self._view.feedback_payload_projection(work)['rows'] if work == FIXED_WORK else []
        return rows + [copy.deepcopy(row['payload']) for row in self.suffix_events()
                       if row['work'] == work and row['kind'] == 'feedback_captured']

    def source_snapshot(self, work):
        if work == FIXED_WORK:
            self._validate_origin()
            return {'snapshot': copy.deepcopy(self._source_snapshot),
                    'sourceKind': 'GIT_RECOVERED_CHECKPOINT_SOURCE', 'proof': copy.deepcopy(self._source_proof)}
        events = self.history_events('complete', work)
        opened = next(row for row in events if row['kind'] == 'opened')
        return {'snapshot': self.get(opened['payload']['original_snapshot']), 'sourceKind': 'IMMUTABLE_OPEN_SNAPSHOT'}

    def append(self, kind, work, payload, *, expected=None, event_id=None, not_after=None):
        self._validate_origin()
        require(kind != 'checkpoint_recovered' or self._initializing and not self._tail.events(),
                'BOOTSTRAP_ONLY_AT_EXPLICIT_INITIALIZATION')
        require(work == FIXED_WORK or work in NEW_TECHNICAL_WORKS, 'APPEND_OUTSIDE_ADOPTED_WORKS')
        if work in NEW_TECHNICAL_WORKS and work not in self.work_ids():
            require(kind == 'opened', 'NEW_TECHNICAL_WORK_MUST_OPEN_FIRST')
        if kind == 'opened':
            require(self.can_open(work), 'WORK_ALREADY_EXISTS')
        require(expected is not None, 'NATIVE_EXPECTED_HEAD_REQUIRED')
        return self._tail.append(kind, work, payload, expected=expected, event_id=event_id,
                                 not_after=not_after)

    def get(self, reference):
        self._validate_origin(); return self._tail.get(reference)

    def put(self, value):
        self._validate_origin(); return self._tail.put(value)

    def recover_lock(self):
        raise UnknownContext('CHECKPOINT_LOCK_REQUIRES_EXPLICIT_RECONCILIATION_NO_PID_GUESS')

    def summary(self):
        return {'schemaVersion':'qf01-native-checkpoint-store/1','work':FIXED_WORK,
                'checkpointEpoch':self.checkpoint_epoch,'anchor':self.checkpoint_anchor,
                'head':self.head,'suffixEvents':len(self.suffix_events()),
                'proposalSHA256':RECOVERY_PROPOSAL_SHA256,'fullHistoricalLedgerRecovered':False,
                'globalQueueCoverage':'UNKNOWN','gateAccepted':False}


def history_events(rt, purpose, work=None):
    if getattr(rt.store, 'checkpoint_mode', False):
        return rt.store.history_events(purpose, work)
    return [row for row in rt.store.events() if work is None or row['work'] == work]


def feedback_payloads(rt, work):
    if getattr(rt.store, 'checkpoint_mode', False):
        return rt.store.feedback_payloads(work)
    return [row['payload'] for row in rt.store.events() if row['work'] == work and row['kind'] == 'feedback_captured']


def known_work_ids(rt):
    if getattr(rt.store, 'checkpoint_mode', False):
        return rt.store.work_ids()
    return {row['work'] for row in rt.store.events() if row['kind'] == 'opened'}


def queue_coverage(rt):
    if getattr(rt.store, 'checkpoint_mode', False):
        return {'status': 'UNKNOWN', 'reason': 'GLOBAL_PREFIX_AND_INTAKE_NOT_RECOVERED',
                'knownWorks': sorted(rt.store.work_ids())}
    return {'status': 'COMPLETE'}


def source_snapshot(rt, work):
    if getattr(rt.store, 'checkpoint_mode', False):
        return rt.store.source_snapshot(work)
    opened = next(row for row in rt.store.events() if row['work'] == work and row['kind'] == 'opened')
    return {'snapshot': rt.store.get(opened['payload']['original_snapshot']), 'sourceKind': 'IMMUTABLE_OPEN_SNAPSHOT'}


def current_core_identity():
    """Fresh source-only process; no Runtime/Store constructor is called."""
    import subprocess
    import sys
    engine = Path(__file__).resolve().parent
    # -B prevents pyc writes, but still permits reads. Use source-only loaders
    # for every local module, including definitions/store, to reject a stale
    # timestamp-and-size-valid cache instead of deriving a false current hash.
    program = r'''
import sys,json,hashlib,importlib.abc,importlib.util,importlib.machinery
from pathlib import Path
root=Path(sys.argv[1]).resolve()
class SourceOnly(importlib.machinery.SourceFileLoader):
 def get_code(self,fullname):return compile(Path(self.path).read_bytes(),self.path,'exec',dont_inherit=True)
class Finder(importlib.abc.MetaPathFinder):
 def find_spec(self,fullname,path=None,target=None):
  if '.' not in fullname and (root/(fullname+'.py')).is_file():
   p=root/(fullname+'.py');return importlib.util.spec_from_loader(fullname,SourceOnly(fullname,str(p)))
sys.meta_path.insert(0,Finder())
import definitions
print(json.dumps({'definitionHash':definitions.DEFINITION_HASH,
 'files':{n:hashlib.sha256((root/n).read_bytes()).hexdigest() for n in definitions.IMPLEMENTATION_FILES}},sort_keys=True))
'''
    result = subprocess.run([sys.executable, '-I', '-S', '-B', '-c', program, str(engine)],
                            capture_output=True, text=True, encoding='utf-8', timeout=30)
    require(result.returncode == 0, 'FRESH_CORE_IDENTITY_FAILED:' + result.stderr[-1000:])
    value = strict_json(result.stdout.encode('utf-8'))
    from definitions import DEFINITION_HASH
    require(value.get('definitionHash') == DEFINITION_HASH, 'RUNNING_CORE_IMPORT_IS_STALE')
    require(all(sha((engine / name).read_bytes()) == wanted for name, wanted in value['files'].items()),
            'CORE_CHANGED_DURING_FRESH_IDENTITY')
    return value


def verify_candidate_git(root, candidate_sha, candidate_manifest):
    import subprocess
    require(isinstance(candidate_sha, str) and re.fullmatch(r'[0-9a-f]{40}', candidate_sha), 'CANDIDATE_GIT_SHA')
    environment = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    result = subprocess.run(['git', '-C', str(root), 'rev-parse', 'HEAD'], capture_output=True,
                            text=True, encoding='utf-8', env=environment, timeout=30)
    require(result.returncode == 0 and result.stdout.strip() == candidate_sha, 'CANDIDATE_NOT_CURRENT_GIT_HEAD')
    remote = subprocess.run(['git', '-C', str(root), 'remote', 'get-url', 'origin'],
                            capture_output=True, text=True, env=environment, timeout=30)
    require(remote.returncode == 0 and remote.stdout.strip().removesuffix('.git')
            == 'https://github.com/rrikunagasige-dot/kyotsu-step-web', 'CANDIDATE_REPOSITORY_IDENTITY')
    for name, wanted in candidate_manifest.items():
        result = subprocess.run(['git', '-C', str(root), 'show', candidate_sha + ':' + name],
                                capture_output=True, env=environment, timeout=30)
        require(result.returncode == 0 and sha(result.stdout) == wanted, 'CANDIDATE_GIT_FILE_HASH:' + name)
