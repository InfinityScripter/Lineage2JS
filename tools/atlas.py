#!/usr/bin/env python3
"""Collects the monsters of the server for the atlas window: level, places, drop and spoil.
Usage: atlas.py <game folder of the server> <out.json>
Names are left out: the client takes them from its own files."""
import json, re, sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

game, out = Path(sys.argv[1]) / 'data', Path(sys.argv[2])
CELL = 3000  # world units, 15 points of the world map
HERBS = range(8600, 8615)
MONSTERS = {'Monster', 'Chest', 'FeedableBeast', 'TamedBeast', 'RaidBoss', 'GrandBoss'}


def drops(npc, kind):
    rows = {}
    for block in npc.findall(f'dropLists/{kind}'):
        for item, share in [(i, 100.0) for i in block.findall('item')] + [(i, float(g.get('chance'))) for g in block.findall('group') for i in g.findall('item')]:
            number, chance = int(item.get('id')), share * float(item.get('chance')) / 100
            if number in HERBS: continue
            low, high, before = int(item.get('min')), int(item.get('max')), rows.get(number)
            rows[number] = [min(low, before[1]), max(high, before[2]), min(100, chance + before[3])] if before else [low, high, chance]
            rows[number] = [number, *rows[number]]
    return [[*row[:3], float(f'{row[3]:.3g}')] for row in sorted(rows.values(), key=lambda row: -row[3])]


def center(spawn):
    nodes = [(float(n.get('x')), float(n.get('y'))) for n in spawn.findall('territory/node')]
    return tuple(sum(axis) / len(nodes) for axis in zip(*nodes)) if nodes else None


places = defaultdict(lambda: defaultdict(list))
for path in sorted(game.glob('spawns/**/*.xml')):
    root = ET.parse(path).getroot()
    if root.get('enabled') == 'false': continue
    for spawn in root.iter('spawn'):
        middle = center(spawn)
        for npc in spawn.iter('npc'):
            spot = (float(npc.get('x')), float(npc.get('y'))) if npc.get('x') else middle
            if spot: places[int(npc.get('id'))][int(spot[0] // CELL), int(spot[1] // CELL)].append((*spot, int(npc.get('count', 1))))

for table in ('raidboss_spawnlist', 'grandboss_data'):  # bosses live in the database
    for row in re.finditer(r'^\((\d+), *(-?\d+), *(-?\d+)', (game.parents[1] / f'db_installer/sql/game/{table}.sql').read_text(), re.M):
        number, x, y = map(int, row.groups())
        if x: places[number][x // CELL, y // CELL] = [(x, y, 1)]

con_bonus = {int(s.get('value')): float(s.get('bonus')) for s in ET.parse(game / 'stats/statBonus.xml').getroot().findall('CON/stat')}
hp_skill = next(s for p in game.glob('stats/skills/*.xml') for s in ET.parse(p).getroot() if s.get('id') == '4408' and s.tag == 'skill')
hp_factors = hp_skill.find("table[@name='#maxhp']").text.split()


def max_hp(npc):  # base, CON and the passive "HP Increase", as the server counts it
    level = next((int(s.get('level')) for s in npc.findall('skillList/skill') if s.get('id') == '4408'), 1)
    return float(npc.find('stats/vitals').get('hp')) * con_bonus[int(npc.find('stats').get('con'))] * float(hp_factors[level - 1])


monsters = []
for path in sorted(game.glob('stats/npcs/*.xml')):
    for npc in ET.parse(path).getroot().iter('npc'):
        number, kind = int(npc.get('id')), npc.get('type')
        if kind not in MONSTERS or number not in places: continue
        spots = []
        for group in places[number].values():
            total = sum(n for *_, n in group)
            spots.append([round(sum(x * n for x, _, n in group) / total), round(sum(y * n for _, y, n in group) / total), total])
        acquire, ai = npc.find('acquire'), npc.find('ai')
        monsters.append({
            'id': number, 'level': int(npc.get('level', 1)), 'boss': kind.endswith('Boss'), 'aggressive': ai is not None and ai.get('isAggressive') == 'true',
            'hp': int(max_hp(npc)), 'exp': int(float(acquire.get('exp', 0))) if acquire is not None else 0,
            'drop': drops(npc, 'drop'), 'spoil': drops(npc, 'spoil'), 'spots': sorted(spots, key=lambda spot: -spot[2])})

monsters.sort(key=lambda m: (m['level'], m['id']))
out.write_text(json.dumps(monsters, separators=(',', ':')))
print(len(monsters), 'monsters,', sum(len(m['spots']) for m in monsters), 'places,', sum(len(m['spoil']) > 0 for m in monsters), 'with spoil,', out.stat().st_size, 'bytes')
