"""Local counterexamples. Run with Python 3. No network or model required."""
import sqlite3
from fractions import Fraction

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE org(id INTEGER, name TEXT, region TEXT, status INTEGER, since TEXT, until TEXT);
INSERT INTO org VALUES
(1,'青岚','北京',1,'2026-01-01','2026-12-01'),
(1,'北京青岚中心','天津',1,'2026-12-01',NULL),
(2,'云溪','北京',1,'2026-01-01',NULL),
(3,'白露','北京',1,'2026-01-01','2026-11-29'),
(3,'白露','北京',2,'2026-11-29',NULL),
(4,'南山','天津',1,'2026-01-01',NULL);
CREATE TABLE wide(id INTEGER, month TEXT, revenue INTEGER, profit INTEGER, PRIMARY KEY(id,month));
INSERT INTO wide VALUES (1,'2026-11',100,20),(2,'2026-11',900,45),
 (3,'2026-11',300,12),(4,'2026-11',500,30);
CREATE TABLE tall AS SELECT id,month,'M01' metric,revenue value FROM wide
 UNION ALL SELECT id,month,'M02',profit FROM wide;
CREATE TABLE labels(id INTEGER, name TEXT);
INSERT INTO labels VALUES (1,'青岚'),(2,'云溪');
""")

def projection():
    return [db.execute(f"SELECT DISTINCT {k} FROM labels ORDER BY 1").fetchall()
            for k in ("id", "name")]

def named():
    a, b = db.execute("SELECT profit,revenue FROM wide JOIN labels USING(id) "
                      "WHERE name='青岚' AND month='2026-11'").fetchone()
    return Fraction(a, b)

before = projection()
assert named() == Fraction(1, 5)
db.execute("UPDATE labels SET id=3-id")
assert before == projection() and named() == Fraction(1, 20)
print("pair swap: same projections, 20% -> 5%")

def members(start, end):
    # Inclusive dates of interest, intersected with half-open membership intervals.
    return [x[0] for x in db.execute("""
        SELECT DISTINCT id FROM org WHERE region='北京' AND status=1
        AND since<=? AND (until IS NULL OR until>?) ORDER BY id""", (end, start))]

def rate(ids, layout):
    if not ids:
        return None
    q = ",".join("?" for _ in ids)
    if layout == "wide":
        sql = f"SELECT id,revenue,profit,1,1 FROM wide WHERE month='2026-11' AND id IN ({q})"
    else:
        sql = f"""SELECT id,
            MAX(CASE WHEN metric='M01' THEN value END),
            MAX(CASE WHEN metric='M02' THEN value END),
            SUM(metric='M01'), SUM(metric='M02')
            FROM tall WHERE month='2026-11' AND id IN ({q})
            AND metric IN ('M01','M02') GROUP BY id"""
    rows = db.execute(sql, ids).fetchall()
    if len(rows) != len(ids) or any(None in r or r[3:] != (1, 1) for r in rows):
        raise ValueError("incomplete or duplicate financial input")
    revenue = sum(r[1] for r in rows)
    return Fraction(sum(r[2] for r in rows), revenue) if revenue else None

for start, end, expected in [
    ("2026-11-30", "2026-11-30", Fraction(65, 1000)),
    ("2026-12-01", "2026-12-01", Fraction(45, 900)),
    ("2026-11-01", "2026-11-30", Fraction(77, 1300)),
]:
    ids = members(start, end)
    assert rate(ids, "wide") == rate(ids, "tall") == expected
    print(start, end, ids, f"{float(expected):.2%}")

for change in ["DELETE FROM tall WHERE id=1 AND metric='M01'",
               "INSERT INTO tall SELECT * FROM tall WHERE id=1 AND metric='M02'"]:
    db.execute("SAVEPOINT fault")
    db.execute(change)
    try:
        rate([1, 2], "tall")
    except ValueError:
        pass
    else:
        raise AssertionError(change)
    db.execute("ROLLBACK TO fault")
    db.execute("RELEASE fault")
db.execute("UPDATE tall SET value=0 WHERE metric='M01'")
assert rate([1, 2], "tall") is None
print("missing / duplicate / zero: OK")
