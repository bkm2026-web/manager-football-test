"""Reproduce the four diagnostic pilots (old engine, no production changes).
Usage: python scripts/check-r25-10-16-diagnostics.py /path/old.zip /path/out [workers]
"""
import os, sys, tempfile, subprocess, zipfile
from pathlib import Path
archive,out=Path(sys.argv[1]).resolve(),Path(sys.argv[2]).resolve()
workers=sys.argv[3] if len(sys.argv)>3 else '4'; out.mkdir(parents=True,exist_ok=True)
audit=Path(__file__).with_name('check-r25-10-16-audit.cjs').resolve()
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    with zipfile.ZipFile(archive) as z:
        for n in z.namelist():
            if n.startswith('js/') and not n.endswith('/'):
                z.extract(n,root)
    p=root/'js/r23-match.js'; original=p.read_text()
    for variant in ['control','freeze','restart','both','holdout-baseline']:
        code=original
        if variant in ('freeze','both'):
            assert code.count('return {plan,changes};\n}')==1
            code=code.replace('return {plan,changes};\n}', 'return {plan:checkPlan(s.plan),changes};\n}')
        if variant in ('restart','both'):
            assert code.count("spatialKick(m,op,outcome==='goal');return;")==1
            assert code.count("spatialKick(m,otherSide(side),outcome==='goal');")==1
            code=code.replace("spatialKick(m,op,outcome==='goal');return;",'spatialKick(m,op,false);return;').replace("spatialKick(m,otherSide(side),outcome==='goal');",'spatialKick(m,otherSide(side),false);')
        p.write_text(code)
        folder=out/variant;folder.mkdir(exist_ok=True)
        env={**os.environ,'MFW_LEGACY':'1','MFW_PILOT':'0' if variant=='holdout-baseline' else '1','MFW_HOLDOUT':'1' if variant=='holdout-baseline' else '0','MFW_NEUTRAL':'0'}
        with (folder/'run.log').open('w') as log:subprocess.run(['node',str(audit),str(root),str(folder),workers],env=env,stdout=log,stderr=subprocess.STDOUT,check=True)
        print(variant,'PASS',flush=True)
