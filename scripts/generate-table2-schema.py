#!/usr/bin/env python3
"""Generate lib/othr/table2-schema.ts from the ESMA MiCA taxonomy (Table 2, OTHR).

Usage:
  python3 -I scripts/generate-table2-schema.py <taxonomy-dir> > lib/othr/table2-schema.ts

<taxonomy-dir> is the 2025-03-31 folder inside ESMA's taxonomy package
(mica_taxonomy_2025.zip -> www.esma.europa.eu/taxonomy/mica/2025-03-31). The
output is the single source of truth for the OTHR exporter: concept names,
labels, data types, period types, enumeration members, typed dimensions and
ESMA's own validation messages. Re-run it when ESMA publishes a new taxonomy.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET

T = sys.argv[1]
XL = '{http://www.w3.org/1999/xlink}'
LB = '{http://www.xbrl.org/2003/linkbase}'
XS = '{http://www.w3.org/2001/XMLSchema}'
ENUM_NS = 'http://xbrl.org/2020/extensible-enumerations-2.0'
MICA_URI = 'https://www.esma.europa.eu/taxonomy/2025-03-31/mica/'


def frag(href):
    return href.split('#', 1)[1].replace('mica_', '', 1)


concepts = {}
for el in ET.parse(f'{T}/mica_cor.xsd').getroot().iter(XS + 'element'):
    a = el.attrib
    # Linkbases point at the element id, which does not always match its name.
    concepts[a.get('id', 'mica_' + a['name']).replace('mica_', '', 1)] = {
        'name': a['name'],
        'type': a.get('type'),
        'periodType': a.get('{http://www.xbrl.org/2003/instance}periodType'),
        'abstract': a.get('abstract') == 'true',
        'enumDomain': a.get('{%s}domain' % ENUM_NS),
        'headUsable': a.get('{%s}headUsable' % ENUM_NS) == 'true',
        'typedDomainRef': a.get('{http://xbrl.org/2005/xbrldt}typedDomainRef'),
    }

labels = {}
for ll in ET.parse(f'{T}/mica_cor-lab-en.xml').getroot().iter(LB + 'labelLink'):
    locs = {l.get(XL + 'label'): frag(l.get(XL + 'href')) for l in ll.iter(LB + 'loc')}
    res = {}
    for r in ll.iter(LB + 'label'):
        res.setdefault(r.get(XL + 'label'), []).append(
            (r.get(XL + 'role').rsplit('/', 1)[1], re.sub(r'\s+', ' ', (r.text or '')).strip()))
    for arc in ll.iter(LB + 'labelArc'):
        c = locs.get(arc.get(XL + 'from'))
        for role, text in res.get(arc.get(XL + 'to'), []) if c else []:
            labels.setdefault(c, {})[role] = text


def links(path, linktag, arctag):
    out = {}
    for pl in ET.parse(path).getroot().iter(LB + linktag):
        locs = {l.get(XL + 'label'): frag(l.get(XL + 'href')) for l in pl.iter(LB + 'loc')}
        kids, childs = {}, set()
        for arc in pl.iter(LB + arctag):
            f, t = locs[arc.get(XL + 'from')], locs[arc.get(XL + 'to')]
            kids.setdefault(f, []).append((float(arc.get('order', '0')), t, arc.get(XL + 'arcrole').rsplit('/', 1)[1]))
            childs.add(t)
        for v in kids.values():
            v.sort(key=lambda x: x[0])
        out[pl.get(XL + 'role').rsplit('/', 1)[1]] = {'kids': kids, 'roots': sorted(set(kids) - childs)}
    return out


pre = links(f'{T}/mica-pre-table_2.xml', 'presentationLink', 'presentationArc')
dfn = links(f'{T}/mica-def-table_2.xml', 'definitionLink', 'definitionArc')
cdef = links(f'{T}/mica_cor-def.xml', 'definitionLink', 'definitionArc')

# typed axis for each primary item of the dimensional tables (2a..2d)
typed_axis = {}
for role, t in dfn.items():
    axis = None
    root = None
    for f, ks in t['kids'].items():
        for _, k, arcrole in ks:
            if arcrole == 'all':
                root = f
            if arcrole == 'hypercube-dimension':
                axis = k
    if not axis or not root:
        continue
    ref = concepts[axis]['typedDomainRef'].lstrip('#').replace('mica_', '', 1)

    def mark(n):
        for _, k, arcrole in t['kids'].get(n, []):
            if arcrole == 'domain-member':
                typed_axis[k] = {'axis': 'mica:' + concepts[axis]['name'],
                                 'domainElement': 'mica:' + concepts[ref]['name']}
                mark(k)
    mark(root)

DATA_TYPES = {
    'xbrli:stringItemType': 'string', 'dtr-types:textBlockItemType': 'textBlock',
    'xbrli:booleanItemType': 'boolean', 'xbrli:dateItemType': 'date',
    'xbrli:integerItemType': 'integer', 'xbrli:decimalItemType': 'decimal',
    'xbrli:monetaryItemType': 'monetary', 'dtr-types:percentItemType': 'percent',
    'dtr-types:energyItemType': 'energy', 'dtr-types:ghgEmissionsItemType': 'ghgEmissions',
    'dtr-types:massItemType': 'mass', 'dtr-types:volumeItemType': 'volume',
    'lei:leiItemType': 'lei', 'enum2:enumerationItemType': 'enumeration',
    'enum2:enumerationSetItemType': 'enumerationSet',
}

enum_role = [r for r in cdef if r.endswith('mica-enum')]


def enum_members(domain, head_usable):
    if not domain or not domain.startswith('mica:'):
        return None
    local = domain.split(':', 1)[1]
    members = []

    def rec(n):
        for r in enum_role:
            for _, k, _ in cdef[r]['kids'].get(n, []):
                members.append({'uri': MICA_URI + '#' + k,
                                'label': labels.get(k, {}).get('label') or labels.get(k, {}).get('terseLabel') or k})
                rec(k)
    rec(local)
    if not members and head_usable:
        members.append({'uri': MICA_URI + '#' + local, 'label': labels.get(local, {}).get('label', local)})
    return members


CODE_RE = re.compile(r'^((?:[A-Z]{1,2}|S)\.\d+|\d{2})\s+(.*)$')
nodes = []
codes_seen = {}


def walk(n, depth, parent, inherited_code):
    c = concepts[n]
    L = labels.get(n, {})
    terse = L.get('terseLabel') or L.get('label') or n
    m = CODE_RE.match(terse)
    code = m.group(1) if m else ''
    title = m.group(2) if m else terse
    node = {
        'qname': 'mica:' + c['name'],
        'code': code,
        'parentCode': inherited_code if not code else '',
        'label': terse,
        'title': title,
        'abstract': c['abstract'],
        'depth': depth,
        'parent': ('mica:' + concepts[parent]['name']) if parent else None,
        'periodType': c['periodType'],
    }
    if not c['abstract']:
        node['dataType'] = DATA_TYPES[c['type']]
        if c['enumDomain']:
            node['enumDomain'] = c['enumDomain']
            opts = enum_members(c['enumDomain'], c['headUsable'])
            if opts is not None:
                node['enumOptions'] = opts
        if n in typed_axis:
            node['typedAxis'] = typed_axis[n]
        if L.get('documentation'):
            node['documentation'] = L['documentation']
    nodes.append(node)
    for _, k, _ in pre['mica-table2']['kids'].get(n, []):
        walk(k, depth + 1, n, code or inherited_code)


for r in pre['mica-table2']['roots']:
    walk(r, 0, None, '')

# ESMA assertions (validation rules) with severity and message
fr = ET.parse(f'{T}/mica-for-table_2.xml').getroot()
assertions = {}
for el in fr.iter():
    tag = el.tag.split('}')[-1]
    if tag in ('valueAssertion', 'existenceAssertion'):
        assertions[el.get(XL + 'label')] = {'id': el.get('id'), 'severity': 'error', 'message': ''}
for link in fr.iter('{http://xbrl.org/2008/generic}link'):
    res = {el.get(XL + 'label'): el for el in link if el.get(XL + 'label')}
    for arc in link:
        f, t = arc.get(XL + 'from'), arc.get(XL + 'to')
        if f not in assertions:
            continue
        if t in res and res[t].tag.endswith('message'):
            assertions[f]['message'] = re.sub(r'\s+', ' ', res[t].text or '').strip()
        if 'severity' in (arc.get(XL + 'arcrole') or ''):
            href = arc.get(XL + 'href') or ''
            loc = res.get(t)
            target = (loc.get(XL + 'href') if loc is not None else href) or ''
            assertions[f]['severity'] = 'warning' if 'warning' in target.lower() else 'error'
ordered = sorted(assertions.values(), key=lambda a: a['id'] or '')

out = []
out.append('// GENERATED FILE - do not edit by hand.')
out.append('// Source: ESMA MiCA taxonomy 2025-03-31, Table 2 (white papers for crypto-assets')
out.append('// other than asset-referenced tokens or e-money tokens).')
out.append('// Regenerate with: python3 -I scripts/generate-table2-schema.py <taxonomy-dir> > lib/othr/table2-schema.ts')
out.append("import type { Table2Assertion, Table2Node } from './types'")
out.append('')
out.append("export const TABLE2_SCHEMA_REF =\n  'https://www.esma.europa.eu/taxonomy/mica/2025-03-31/mica_entry_table_2.xsd'")
out.append("export const MICA_NAMESPACE = '%s'" % MICA_URI)
out.append('')
out.append('export const TABLE2_NODES: readonly Table2Node[] = ' + json.dumps(nodes, ensure_ascii=False, indent=2))
out.append('')
out.append('export const TABLE2_ASSERTIONS: readonly Table2Assertion[] = ' + json.dumps(ordered, ensure_ascii=False, indent=2))
print('\n'.join(out))
