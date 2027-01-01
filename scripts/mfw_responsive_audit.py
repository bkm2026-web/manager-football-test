"""Passive geometry evidence from existing Android-like and desktop UI journeys.
The candidate heuristics are diagnostic; the established real click and geometry
assertions remain the acceptance gates. No product code is injected or changed.
"""
import json

def attach_responsive_audit(page, root, report):
    observations=report.setdefault('responsiveObservations', [])
    errors=report.setdefault('responsiveObserverErrors', [])
    def receive(message):
        line=message.text
        if line.startswith('MFW_RESPONSIVE '):
            try:
                observation=json.loads(line[len('MFW_RESPONSIVE '):])
                observations.append(observation)
                if observation['issues']:
                    print('RESPONSIVE FINDING', json.dumps({k:observation[k] for k in ('route','selected','viewport','theme','language','issues','surface','content','clipping')},ensure_ascii=False),flush=True)
            except Exception as error:
                errors.append(str(error))
        elif line.startswith('MFW_RESPONSIVE_ERROR '):
            errors.append(line)
    page.on('console',receive)
    page.add_script_tag(content=(root/'scripts/mfw-responsive-observer.js').read_text())

def capture_responsive(page, label):
    return page.evaluate("label=>window.__mfwResponsiveAudit?.collect(label)||null",label)
