"""SQLite teaching fixture; NOT a Doris performance benchmark."""
import sqlite3
db=sqlite3.connect(':memory:')
db.execute('create table atom(org text, period text, metric text, val integer, primary key(org,period,metric))')
db.executemany('insert into atom values (?,?,?,?)', [('A','P1','X',100),('A','P1','Y',80),('B','P1','X',900),('B','P1','Y',360)])
sql = """WITH inputs AS (
 SELECT org, period,
 MAX(CASE WHEN metric='X' THEN val END) AS x,
 MAX(CASE WHEN metric='Y' THEN val END) AS y
 FROM atom WHERE period='P1' AND metric IN ('X','Y')
 GROUP BY org, period
), derived AS (
 SELECT org, period, x-y AS d, x FROM inputs
)
SELECT period, SUM(d) AS d, SUM(d+x) AS e
FROM derived GROUP BY period
HAVING COUNT(*)=2 AND COUNT(d)=2 AND COUNT(d+x)=2"""
baseline = db.execute(sql).fetchall()
assert baseline==[('P1',560,1560)]
db.execute('create table materialized as '+sql)
assert db.execute('select * from materialized').fetchall()==baseline
db.execute("update atom set val=60 where org='A' and metric='Y'")
assert db.execute(sql).fetchall()==[('P1',580,1580)]
assert db.execute('select * from materialized').fetchall()==baseline
db.execute('delete from materialized')
db.execute('insert into materialized '+sql)
assert db.execute('select * from materialized').fetchall()==[('P1',580,1580)]
db.execute("delete from atom where org='A' and metric='Y'")
assert db.execute(sql).fetchall()==[]
print('6 checks passed (SQLite educational fixture; no Doris benchmark)')
