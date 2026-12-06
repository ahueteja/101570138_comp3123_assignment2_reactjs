#!/usr/bin/env python3
"""Package source and evidence without dependencies, secrets, or runtime data."""
from pathlib import Path
import hashlib
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT.parent
EXCLUDED_DIRECTORIES = {'.git', 'node_modules', 'node_module', 'dist', '__pycache__'}

def allowed(path):
    relative = path.relative_to(ROOT)
    if any(part in EXCLUDED_DIRECTORIES for part in relative.parts):
        return False
    if path.name == '.DS_Store' or path.suffix == '.zip':
        return False
    if path.name.startswith('.env') and path.name != '.env.example':
        return False
    if len(relative.parts) > 2 and relative.parts[0] == 'backend' and relative.parts[1] in {'logs', 'uploads'} and path.name != '.gitkeep':
        return False
    return path.is_file()

def package(filename, folder=None):
    target = DESTINATION / filename
    source = ROOT / folder if folder else ROOT
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as archive:
        for file in sorted(source.rglob('*')):
            if allowed(file):
                # Each archive has a single clear top-level folder.
                archive.write(file, Path(source.name) / file.relative_to(source))
    with zipfile.ZipFile(target) as archive:
        names = archive.namelist()
        assert names and archive.testzip() is None
        assert not any('node_modules' in Path(name).parts or 'node_module' in Path(name).parts for name in names)
        assert not any(Path(name).name == '.env' for name in names)
    print(f'{target.name}: {target.stat().st_size:,} bytes, {len(names)} files; verified')
    return target

if __name__ == '__main__':
    files = [
        package('101570138_COMP3123_Assignment2_Project.zip'),
        package('101570138_COMP3123_Assignment2_Backend.zip', 'backend'),
        package('101570138_COMP3123_Assignment2_Frontend.zip', 'frontend'),
        package('101570138_COMP3123_Assignment2_Evidence.zip', 'evidence'),
    ]
    (DESTINATION / 'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(file.read_bytes()).hexdigest() + '  ' + file.name + '\n' for file in files))
