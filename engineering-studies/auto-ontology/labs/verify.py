"""Run only with the trusted NVIDIA checkout named in verification.md.
Python 3.11+, pydantic 2. No model, MCP process or remote database.
"""
import ast
import json
import logging
import sqlite3
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from pydantic import BaseModel, Field

root = Path(sys.argv[1]) / 'mcp' / 'auto_ontology_mcp'
spec = json.loads((root/'auto-ontology-api.json').read_text(encoding='utf8'))
logger = logging.getLogger('lab')

def select(file, names):
    tree = ast.parse((root/file).read_text(encoding='utf8'))
    keep = []
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            key = node.name
        elif isinstance(node, (ast.Assign, ast.AnnAssign)):
            key = getattr(node.target if isinstance(node, ast.AnnAssign) else node.targets[0], 'id', '')
        else:
            continue
        if key in names.split():
            keep.append(node)
    exec(compile(ast.Module(body=keep, type_ignores=[]), file, 'exec'), globals())
    return [n.name for n in ast.walk(tree) if isinstance(n,ast.AsyncFunctionDef) and n.name in ('ask_question','check_readiness')]

select('tools.py','ToolSpec CURATED _by_route missing_from_spec names_by_operation_id')
manual = select('readiness.py','STATUS_PATH CONNECTIONS_PATH DATABASES_PATH _Forbidden FORBIDDEN Readiness _summarise')
manual += select('chat.py','MAX_ROWS DataAnswer _parse_rows _build_answer _SSE_DATA_PREFIX _SSE_DONE _decode_event')
ops = sum(m in {'get','put','post','patch','delete','head','options','trace'} for v in spec['paths'].values() for m in v)
assert not missing_from_spec(spec)
names = names_by_operation_id(spec)
assert len(names)==6 and len(manual)==2
print('operations',ops,'mapped',len(names),'manual',manual)
for t in CURATED:
    op=spec['paths'][t.path][t.method.lower()]
    print(t.name, t.path, [p['name'] for p in op.get('parameters',[])])
del spec['paths']['/api/terms']['get']
assert missing_from_spec(spec)==['GET /api/terms']
print('drift',missing_from_spec(spec))

s,c,d={'calculated':True},{'count':1},{'data':[{'name':'demo'}]}
for label,args,expected in [
    ('all',(s,c,d),(True,0,0)),('zero',(s,{'count':0},d),(False,1,0)),
    ('status403',(FORBIDDEN,c,d),(False,1,0)),('conn403',(s,FORBIDDEN,d),(True,0,1)),
    ('catalog403',(s,c,FORBIDDEN),(True,0,1)),('missing',(s,c,None),(False,1,0))]:
    r=_summarise(*args)
    actual=(r.ready,len(r.blockers),len(r.unverified))
    print(label,actual)
    assert actual==expected

for n in (0,100,101,137):
    rows=[{'id':i} for i in range(n)]
    result=_build_answer({'sql_response_from_db':[json.dumps(rows)]})
    print(n, result.row_count, len(result.rows),result.truncated)
    assert (result.row_count,len(result.rows),result.truncated)==(n,min(n,100),n>100)
assert _decode_event(': ping') is None and _decode_event('data: [DONE]') is None
assert _decode_event('data: {"type":"result"}')['type']=='result'
assert _parse_rows(['not-json'])==[]

db=sqlite3.connect(':memory:')
db.executescript("""
create table fact(branch text, revenue int, profit int);
insert into fact values ('A',100,20),('B',900,45);
create table tags(branch text, tag text);
insert into tags values ('A','x'),('A','y'),('B','x');
""")
def calc(source):
    return db.execute('select count(*),sum(revenue),sum(profit),round(100.0*sum(profit)/sum(revenue),4) from '+source).fetchone()
base=calc('fact')
bad=calc('fact join tags using(branch)')
fixed=calc("fact where exists(select 1 from tags where tags.branch=fact.branch)")
print('base / fanout / exists',base,bad,fixed)
assert base==fixed==(2,1000,65,6.5) and bad==(3,1100,85,7.7273)
print('OK')
