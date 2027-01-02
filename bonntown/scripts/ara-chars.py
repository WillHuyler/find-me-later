# Writes one ara3d character file per Bonntown character (40 kids) and per townsperson.
# Usage: python3 -I ara-chars.py OUTDIR
import json, sys, os
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
E = {'af': dict(african=1, asian=0, caucasian=0.08), 'as': dict(african=0, asian=1, caucasian=0.15),
     'ca': dict(african=0, asian=0, caucasian=1), 'la': dict(african=0.12, asian=0.1, caucasian=0.85),
     'sa': dict(african=0.18, asian=0.35, caucasian=0.7), 'mx': dict(african=0.45, asian=0.05, caucasian=0.55)}
SKIN = {'af': 'young_african', 'as': 'young_asian', 'ca': 'young_caucasian', 'la': 'young_caucasian', 'sa': 'young_caucasian', 'mx': 'young_african'}
TINT = {'la': '#e9c9a8', 'sa': '#d4a782', 'mx': '#f2dcc8'}
def S(col, pat='solid', col2=None):
    d = {'pattern': pat, 'color': col}
    if col2: d['color2'] = col2
    return d
def C(cid, g, eth, eyes, hair, hc, top=None, bottom=None, shoes='sneakers', jacket='none', hat='none', acc=(), styles=None, outfit='none', tint=None, otint=None, opat=None, brows=None, seed=1, weight=0.45, height=0.5, carry='none', earrings='none', age=12):
    f = g == 'g'
    p = dict(name=cid, seed=seed, gender=0 if f else 1, ageYears=age, weight=weight, height=height, muscle=0.45, **E[eth])
    p['skin'] = SKIN[eth] + ('_female' if f else '_male')
    if eth in TINT: p['skinTint'] = TINT[eth]
    p.update(eyes=eyes, hair=hair, eyebrows=brows or ('eyebrow010' if f else 'eyebrow003'), eyelashes='eyelashes02' if f else 'eyelashes01')
    if hair in ('afro01', 'bob01', 'bob02', 'braid01', 'long01', 'ponytail01', 'short01', 'short02', 'short03', 'short04') or hair.startswith(('culturalibre', 'elvs', 'rehman', 'toigo')): p['hairTint'] = hc
    else: p['hairColor'] = hc
    p['outfit'] = outfit
    if outfit == 'none':
        p.update(top=top or 'oversized_tee', bottom=bottom or 'cargo_shorts', jacket=jacket)
    if otint: p['outfitTint'] = otint
    if opat: p['outfitPattern'] = opat
    p.update(shoes=shoes, hat=hat, accessories=list(acc), carry=carry, earrings=earrings, garmentStyles=styles or {})
    p.update(expression='happy', faceShapes=False, teeth='none', tongue=False, detail='low', rig='game_lite')
    json.dump({'kind': 'ara-character', 'version': 1, 'params': p}, open(os.path.join(out, cid + '.json'), 'w'), indent=1)
K = []
def add(*a, **k): K.append(a[0]); C(*a, **k)
# ---- 20 girls ----
add('g_spy', 'g', 'ca', 'blue', 'elvs_french_braid_variation', '#6b4226', top='long_tunic', bottom='trousers', shoes='combat_boots', acc=('belt', 'neck_scarf'), styles={'long_tunic': S('#2a3a5a', 'linen'), 'trousers': S('#e8e0d0', 'linen'), 'neck_scarf': S('#efe6d2')}, carry='none', seed=101)
add('g_fashion', 'g', 'la', 'brown', 'toigo_blunt_bob', '#1f1612', top='peplum_top', bottom='pencil_skirt_midi', shoes='loafers', acc=('sunglasses_sleek', 'bangles'), styles={'peplum_top': S('#ff6fae'), 'pencil_skirt_midi': S('#ffffff')}, earrings='studs', seed=102)
add('g_inventor', 'g', 'ca', 'green', 'rehmanpolanski_hair_bun_brown', '#b8452a', top='uniform_shirt', bottom='cargo_pants', acc=('goggles', 'utility_belt'), styles={'uniform_shirt': S('#3a7ae8', 'workwear'), 'cargo_pants': S('#4a4a52', 'workwear')}, seed=103)
add('g_rider', 'g', 'ca', 'bluegreen', 'ponytail01', '#c98c4c', top='silk_blouse', bottom='trousers', shoes='combat_boots', hat='none', acc=('cowboy_hat', 'gloves'), styles={'silk_blouse': S('#ffffff'), 'trousers': S('#e8e0d0', 'linen'), 'cowboy_hat': S('#8a5a3a', 'leather')}, seed=104)
add('g_princess', 'g', 'mx', 'brown', 'long01', '#3b2419', outfit='toigo_dress_with_tiered_skirt', otint='#c04ad8', opat='solid', shoes='loafers', acc=('pearl_necklace',), earrings='pearl_drops', seed=105)
add('g_detective', 'g', 'ca', 'grey', 'toigo_curled_under_bob', '#b8452a', top='silk_blouse', jacket='overcoat', bottom='trousers', shoes='loafers', acc=('beret',), styles={'overcoat': S('#c8a878', 'suiting'), 'silk_blouse': S('#7a1e2e'), 'trousers': S('#4a4a52', 'suiting'), 'beret': S('#7a1e2e')}, seed=106)
add('g_historian', 'g', 'af', 'darkbrown', 'box_braids', '#1f1612', top='silk_blouse', jacket='suit_jacket', bottom='pencil_skirt_midi', shoes='loafers', acc=('fine_pendant', 'watch'), styles={'silk_blouse': S('#f2d8e8'), 'suit_jacket': S('#7a1e2e'), 'pencil_skirt_midi': S('#2d5a3a')}, seed=107)
add('g_architect', 'g', 'la', 'brown', 'ponytail01', '#3b2419', top='camp_shirt', bottom='trousers', shoes='sneakers', hat='hard_hat', acc=('reflective_vest',), styles={'camp_shirt': S('#2fb6d8'), 'trousers': S('#1e2230', 'suiting')}, seed=108)
add('g_explorer', 'g', 'as', 'darkbrown', 'elvs_double_mh_braid', '#1f1612', top='fatigue_shirt', bottom='cargo_shorts', shoes='combat_boots', acc=('utility_belt', 'watch'), carry='backpack', styles={'fatigue_shirt': S('#c8a878', 'khaki'), 'cargo_shorts': S('#8a5a3a', 'khaki')}, seed=109)
add('g_racer', 'g', 'ca', 'green', 'ponytail01', '#e0663a', top='racer_casual_shirt', jacket='racing_jacket', bottom='trousers', shoes='sneakers', acc=('sport_gloves',), styles={'racing_jacket': S('#e84a4a'), 'trousers': S('#1e2230')}, seed=110)
add('g_rescuer', 'g', 'af', 'brown', 'afro01', '#1f1612', top='oversized_tee', bottom='cargo_shorts', shoes='sneakers', acc=('watch',), carry='backpack', styles={'oversized_tee': S('#2fb88a'), 'cargo_shorts': S('#3a7ae8', 'denim')}, seed=111)
add('g_pirate', 'g', 'la', 'bluegreen', 'culturalibre_hair_02', '#9a6236', top='long_tunic', bottom='trousers', shoes='combat_boots', acc=('waist_sash', 'small_hoops' and 'belt'), earrings='big_hoops', styles={'long_tunic': S('#7a1e2e', 'velvet'), 'trousers': S('#1e2230', 'linen'), 'waist_sash': S('#ffc83d', 'satin')}, seed=112)
add('g_scientist', 'g', 'af', 'darkbrown', 'cornrows', '#1f1612', top='scrub_top', jacket='none', bottom='trousers', shoes='sneakers', acc=('goggles', 'watch'), styles={'scrub_top': S('#ffffff'), 'trousers': S('#6a4ad8', 'suiting')}, seed=113)
add('g_entre', 'g', 'ca', 'blue', 'long01', '#e8c67a', outfit='toigo_female_suit', otint='#1d3a6e', opat='solid', shoes='loafers', acc=('watch_silver',), earrings='studs', seed=114)
add('g_journalist', 'g', 'ca', 'green', 'bob02', '#c98c4c', top='silk_blouse', jacket='racing_jacket', bottom='trousers', shoes='sneakers', acc=('camera',), styles={'racing_jacket': S('#ffc83d'), 'silk_blouse': S('#ffffff'), 'trousers': S('#1e2230', 'suiting')}, seed=115)
add('g_agent', 'g', 'mx', 'darkbrown', 'elvs_reverse_french_braid_bun', '#1f1612', top='silk_blouse', jacket='suit_jacket', bottom='suit_trousers', shoes='loafers', acc=('sunglasses_sleek', 'earpiece'), styles={'silk_blouse': S('#ffffff'), 'suit_jacket': S('#1e2230'), 'suit_trousers': S('#1e2230')}, seed=116)
add('g_artist', 'g', 'as', 'brown', 'toigo_inverted_bob_with_bangs', '#ff8ac4', top='oversized_tee', bottom='baggy_jeans', shoes='sneakers', acc=('apron',), styles={'oversized_tee': S('#ffffff'), 'baggy_jeans': S('#2fb6d8', 'denim'), 'apron': S('#ff6fae', 'linen')}, seed=117)
add('g_ranger', 'g', 'ca', 'bluegreen', 'braid01', '#9a6236', top='fatigue_shirt', bottom='cargo_pants', shoes='combat_boots', hat='none', acc=('utility_belt',), carry='backpack', styles={'fatigue_shirt': S('#2d5a3a', 'khaki'), 'cargo_pants': S('#8a5a3a', 'khaki')}, seed=118)
add('g_engineer', 'g', 'sa', 'darkbrown', 'ponytail01', '#1f1612', top='uniform_shirt', bottom='cargo_pants', shoes='combat_boots', hat='hard_hat', acc=('reflective_vest', 'gloves'), styles={'uniform_shirt': S('#ff8a3d', 'workwear'), 'cargo_pants': S('#4a4a52', 'workwear')}, seed=119)
add('g_mayor', 'g', 'af', 'darkbrown', 'toigo_curled_under_bob_with_bangs', '#3b2419', outfit='toigo_female_double-breasted_suit', otint='#7a1e2e', opat='solid', shoes='loafers', acc=('gold_necklace',), earrings='pearl_drops', seed=120)
# ---- 20 boys ----
add('b_messenger', 'b', 'ca', 'blue', 'short02', '#6b4226', top='long_tunic', bottom='trousers', shoes='combat_boots', acc=('crossed_straps',), styles={'long_tunic': S('#1d3a6e', 'linen'), 'trousers': S('#e8e0d0', 'linen')}, seed=201)
add('b_mechanic', 'b', 'la', 'brown', 'short01', '#1f1612', outfit='male_worksuit01', otint='#3a7ae8', opat='solid', shoes='combat_boots', hat='baseball_cap', acc=('gloves',), styles={'baseball_cap': S('#e84a4a')}, seed=202)
add('b_explorer', 'b', 'ca', 'green', 'short03', '#e8c67a', top='fatigue_shirt', bottom='cargo_shorts', shoes='combat_boots', acc=('utility_belt', 'watch'), carry='backpack', styles={'fatigue_shirt': S('#c8a878', 'khaki'), 'cargo_shorts': S('#8a5a3a', 'khaki')}, seed=203)
add('b_captain', 'b', 'mx', 'darkbrown', 'waves', '#1f1612', top='uniform_shirt_long', bottom='uniform_trousers', shoes='oxfords', acc=('epaulette_accent',), styles={'uniform_shirt_long': S('#ffffff'), 'uniform_trousers': S('#1e2230', 'suiting')}, seed=204)
add('b_detective', 'b', 'ca', 'grey', 'short04', '#b8452a', top='suit_shirt_tie', jacket='overcoat', bottom='trousers', shoes='oxfords', hat='fedora01', styles={'overcoat': S('#8a5a3a', 'suiting'), 'trousers': S('#4a4a52', 'suiting')}, seed=205)
add('b_inventor', 'b', 'ca', 'blue', 'short04', '#e8c67a', top='scrub_top', bottom='cargo_pants', shoes='sneakers', acc=('goggles', 'utility_belt'), styles={'scrub_top': S('#ffffff'), 'cargo_pants': S('#4a4a52', 'workwear')}, seed=206)
add('b_architect', 'b', 'la', 'brown', 'crop_taper', '#3b2419', top='camp_shirt', bottom='trousers', shoes='loafers', hat='hard_hat', styles={'camp_shirt': S('#2fb6d8'), 'trousers': S('#4a4a52', 'suiting')}, seed=207)
add('b_historian', 'b', 'af', 'darkbrown', 'buzz', '#1f1612', top='camp_shirt', jacket='suit_jacket', bottom='trousers', shoes='loafers', acc=('watch',), styles={'camp_shirt': S('#ffffff'), 'suit_jacket': S('#2d5a3a'), 'trousers': S('#c8a878')}, seed=208)
add('b_racer', 'b', 'ca', 'brown', 'short01', '#1f1612', top='racer_casual_shirt', jacket='racing_jacket', bottom='trousers', shoes='sneakers', acc=('sport_gloves',), styles={'racing_jacket': S('#3a7ae8', 'solid'), 'trousers': S('#1e2230')}, seed=209)
add('b_farmer', 'b', 'ca', 'bluegreen', 'short03', '#c98c4c', top='camp_shirt', bottom='baggy_jeans', shoes='combat_boots', acc=('cowboy_hat',), styles={'camp_shirt': S('#e84a4a', 'striped', '#ffffff'), 'baggy_jeans': S('#3a7ae8', 'denim'), 'cowboy_hat': S('#c8a878', 'leather')}, seed=210)
add('b_agent', 'b', 'af', 'blackbrown', 'buzz', '#1f1612', outfit='set_suit_tie', otint='#1e2230', shoes='oxfords', acc=('sunglasses', 'earpiece'), seed=211)
add('b_rescuer', 'b', 'ca', 'green', 'short04', '#6b4226', top='oversized_tee', bottom='cargo_shorts', shoes='sneakers', carry='backpack', styles={'oversized_tee': S('#2fb88a'), 'cargo_shorts': S('#c8a878', 'khaki')}, seed=212)
add('b_scientist', 'b', 'sa', 'darkbrown', 'short02', '#1f1612', top='scrub_top', bottom='trousers', shoes='sneakers', acc=('goggles',), styles={'scrub_top': S('#ffffff'), 'trousers': S('#1d3a6e', 'suiting')}, seed=213)
add('b_entre', 'b', 'mx', 'brown', 'crop_taper', '#3b2419', outfit='toigo_suit_with_jacket_and_bowtie', otint='#1d3a6e', opat='solid', shoes='oxfords', acc=('watch_silver',), seed=214)
add('b_blacksmith', 'b', 'af', 'darkbrown', 'short01', '#1f1612', top='camp_shirt', bottom='trousers', shoes='combat_boots', acc=('apron', 'gloves'), styles={'camp_shirt': S('#efe6d2'), 'trousers': S('#8a5a3a', 'linen'), 'apron': S('#4a4a52', 'leather')}, seed=215)
add('b_journalist', 'b', 'ca', 'brown', 'short02', '#c98c4c', top='camp_shirt', jacket='suit_jacket', bottom='trousers', shoes='loafers', acc=('camera',), styles={'suit_jacket': S('#7a1e2e', 'suiting'), 'camp_shirt': S('#ffffff'), 'trousers': S('#4a4a52', 'suiting')}, seed=216)
add('b_ranger', 'b', 'la', 'darkbrown', 'short03', '#3b2419', top='fatigue_shirt', bottom='cargo_pants', shoes='combat_boots', acc=('utility_belt',), carry='backpack', styles={'fatigue_shirt': S('#2d5a3a', 'khaki'), 'cargo_pants': S('#2d5a3a', 'khaki')}, seed=217)
add('b_artist', 'b', 'mx', 'brown', 'culturalibre_hair_05', '#1f1612', top='tropical_short_shirt', bottom='cargo_shorts', shoes='sneakers', acc=('headphones',), styles={'tropical_short_shirt': S('#ffc83d', 'tropical', '#e84a4a'), 'cargo_shorts': S('#3a7ae8', 'denim')}, seed=218)
add('b_engineer', 'b', 'af', 'blackbrown', 'buzz', '#1f1612', top='uniform_shirt', bottom='cargo_pants', shoes='combat_boots', hat='hard_hat', acc=('reflective_vest', 'gloves'), styles={'uniform_shirt': S('#ff8a3d', 'workwear'), 'cargo_pants': S('#4a4a52', 'workwear')}, seed=219)
add('b_timetraveler', 'b', 'ca', 'lightblue', 'short04', '#f2e2b0', top='long_tunic', jacket='overcoat', bottom='trousers', shoes='combat_boots', acc=('goggles', 'watch_gold'), styles={'overcoat': S('#6a4ad8', 'velvet'), 'long_tunic': S('#2fb6d8', 'linen'), 'trousers': S('#1e2230')}, seed=220)
json.dump(K, open(os.path.join(out, 'list.json'), 'w'))
print(len(K))
# ---- three friends and eight townspeople ----
T = []
def town(*a, **k): T.append(a[0]); C(*a, **k)
town('f_marigold', 'g', 'la', 'green', 'elvs_double_mh_braid', '#e0663a', outfit='toigo_dress_with_tiered_skirt', otint='#ffc83d', opat='solid', shoes='sneakers', seed=301)
town('f_theo', 'b', 'as', 'darkbrown', 'short03', '#1f1612', top='oversized_tee', bottom='cargo_shorts', shoes='sneakers', hat='baseball_cap', styles={'oversized_tee': S('#2fb6d8', 'jersey'), 'cargo_shorts': S('#4a4a52', 'solid'), 'baseball_cap': S('#ffd23c', 'jersey')}, seed=302)
town('f_wren', 'g', 'af', 'darkbrown', 'rehmanpolanski_hair_bun_brown', '#9a9ea6', top='uniform_shirt_long', jacket='overcoat', bottom='trousers', shoes='oxfords', acc=('neck_scarf',), styles={'overcoat': S('#1d3a6e', 'suiting'), 'uniform_shirt_long': S('#ffffff'), 'trousers': S('#1e2230', 'solid')}, seed=303, age=64, weight=0.55)
town('t_chef', 'b', 'ca', 'blue', 'short02', '#3b2419', top='chef_jacket', bottom='trousers', shoes='oxfords', hat='chef_hat', styles={'trousers': S('#1e2230', 'solid')}, seed=401, age=42, weight=0.6)
town('t_tourist', 'g', 'ca', 'blue', 'ponytail01', '#e8c67a', top='tropical_short_shirt', bottom='resort_shorts', shoes='sandals', hat='baseball_cap', carry='straw_tote', acc=('sunglasses',), styles={'tropical_short_shirt': S('#2fb6d8', 'tropical', '#ffffff'), 'baseball_cap': S('#ffffff', 'jersey')}, seed=402, age=36)
town('t_business', 'g', 'af', 'darkbrown', 'toigo_curled_under_bob', '#1f1612', top='silk_blouse', jacket='suit_jacket', bottom='suit_trousers', shoes='loafers', acc=('watch_silver',), styles={'suit_jacket': S('#4a4a52'), 'suit_trousers': S('#4a4a52'), 'silk_blouse': S('#ffffff')}, seed=403, age=41)
town('t_elder', 'b', 'la', 'brown', 'short04', '#c8c8c8', top='camp_shirt', bottom='trousers', shoes='loafers', hat='fedora01', styles={'camp_shirt': S('#c8a878', 'linen'), 'trousers': S('#4a4a52', 'solid')}, seed=404, age=72, weight=0.55)
town('t_dad', 'b', 'af', 'darkbrown', 'crop_taper', '#1f1612', top='oversized_tee', bottom='baggy_jeans', shoes='sneakers', acc=('watch',), styles={'oversized_tee': S('#7ad04a', 'jersey'), 'baggy_jeans': S('#1d3a6e', 'denim')}, seed=405, age=38, weight=0.55)
town('t_photog', 'g', 'as', 'brown', 'toigo_blunt_bob_with_bangs', '#1f1612', top='silk_blouse', bottom='trousers', shoes='sneakers', acc=('camera',), styles={'silk_blouse': S('#ff8a3d'), 'trousers': S('#e8e0d0', 'solid')}, seed=406, age=29)
town('t_jogger', 'b', 'ca', 'green', 'short01', '#9a6236', top='oversized_tee', bottom='cargo_shorts', shoes='sneakers', acc=('headphones', 'watch'), styles={'oversized_tee': S('#e84a4a', 'jersey'), 'cargo_shorts': S('#1e2230', 'solid')}, seed=407, age=26)
town('t_gardener', 'g', 'ca', 'bluegreen', 'braid01', '#c98c4c', top='camp_shirt', bottom='cargo_pants', shoes='combat_boots', acc=('apron', 'gloves'), styles={'camp_shirt': S('#ffffff', 'linen'), 'cargo_pants': S('#2d5a3a', 'khaki'), 'apron': S('#2d5a3a', 'linen')}, seed=408, age=48, weight=0.55)
json.dump(T, open(os.path.join(out, 'town.json'), 'w'))
