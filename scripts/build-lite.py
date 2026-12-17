"""Build Full and Lite archives from the tracked checkout. Run on a clean revision."""
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
MEDIA = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.ttf', '.otf', '.woff', '.woff2', '.pdf', '.mp4', '.mov'}


def omit(path):
    return path.parts[0] == 'sources' and path.suffix.lower() in MEDIA


def build(lite=True):
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT)
    if git('status', '--porcelain', '--untracked-files=no'):
        raise RuntimeError('Build from a clean checkout')
    files = sorted(Path(s) for s in git('ls-files', '-z').decode().split('\0') if s)
    version = json.loads((ROOT / 'graph.json').read_text(encoding='utf8'))['orchestrator_version']
    kind = 'lite' if lite else 'full'
    name = 'design-master-' + kind + '-' + version
    lock = ROOT / 'package-lock.json'
    if not lock.is_file() or lock.is_symlink() or json.loads(lock.read_text())['version'] != version:
        raise RuntimeError('Generate a matching lock with npm install --package-lock-only --ignore-scripts')
    archive = ROOT / (name + '.zip')
    checksum = ROOT / (archive.name + '.sha256')
    if archive.exists() or checksum.exists():
        raise FileExistsError('Choose a clean output directory')
    omitted = [p for p in files if lite and omit(p)]
    report = dict(version=version, revision=git('rev-parse', 'HEAD').decode().strip(),
                  skills=sum(p.name == 'SKILL.md' and p.parts[0] == 'sources' for p in files),
                  omittedBytes=sum((ROOT / p).stat().st_size for p in omitted),
                  omitted=[p.as_posix() for p in omitted])
    with tempfile.TemporaryDirectory() as temp:
        dest = Path(temp)
        candidate = dest / archive.name
        with zipfile.ZipFile(candidate, 'x') as out:
            def add(path, data):
                info = zipfile.ZipInfo(name + '/' + path)
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                out.writestr(info, data)
            for path in files:
                if path.is_absolute() or '..' in path.parts or (ROOT / path).is_symlink():
                    raise ValueError(path)
                if not lite or not omit(path):
                    add(path.as_posix(), (ROOT / path).read_bytes())
            if Path('package-lock.json') not in files:
                add('package-lock.json', lock.read_bytes())
            if lite:
                add('LITE.json', json.dumps(report, indent=2).encode())
        with zipfile.ZipFile(candidate) as z:
            z.extractall(dest)
        unpacked = dest / name
        subprocess.run(['node', 'scripts/dm.mjs', 'doctor'], cwd=unpacked, check=True)
        subprocess.run(['node', 'scripts/check-readmes.mjs'], cwd=unpacked, check=True)
        subprocess.run(['node', 'scripts/check-lite.mjs', str(unpacked)], cwd=ROOT, check=True)
        subprocess.run(['node', 'scripts/smoke.mjs', kind], cwd=unpacked, check=True)
        data = candidate.read_bytes()
        with archive.open('xb') as f:
            f.write(data)
        digest = hashlib.sha256(data).hexdigest()
        with checksum.open('x', encoding='ascii', newline='\n') as f:
            f.write(digest + '  ' + archive.name + '\n')
        print(kind, len(data), 'archive bytes,', len(omitted), 'assets omitted,',
              report['omittedBytes'], 'uncompressed bytes omitted, SHA256', digest)


if __name__ == '__main__':
    build(False)
    build(True)
