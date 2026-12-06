const assert=require("node:assert/strict");const fs=require("node:fs");const {plans,base,source,categories,budgetFor,matchesPlan,routeKilometers}=require("./dist/app.js");
assert.equal(plans.length,30);assert.equal(new Set(plans.map(p=>p.id)).size,30);
for(const c of Object.keys(categories))assert.equal(plans.filter(p=>p.cat===c).length,10);
const expected={blue:"ca. CHF 33",islands:"ca. CHF 129",west:"ca. CHF 29",north:"ca. CHF 11",penny:"ca. CHF 12",sugar:"ca. CHF 44","blue-long":"ca. CHF 72",benitiers:"ca. CHF 155",ebony:"ca. CHF 22",ferney:"ca. CHF 42",vanille:"ca. CHF 35",labourd:"ca. CHF 27"};
const routes=JSON.parse(fs.readFileSync("dist/routes.json","utf8"));
assert.equal(routes.hotel,null);assert.equal(Object.values(routes).filter(Boolean).length,29);
for(const p of plans){assert.ok(p.duration&&p.drive&&p.budget&&p.warning);assert.ok(p.stops.length>=1);
for(const s of [base,...p.stops])assert.ok(s[0]&&s[1]>57.2&&s[1]<57.9&&s[2]<-19.85&&s[2]>-20.55,p.id);
p.refs.forEach(k=>assert.equal(new URL(source[k][1]).protocol,"https:"));if(p.image)assert.ok(fs.existsSync("dist/"+p.image+".webp"));
assert.equal(budgetFor(p),expected[p.id]||"",p.id);
if(p.id!=="hotel"){const r=routes[p.id];assert.ok(r.line.length>40);assert.deepEqual(r.line[0],r.line.at(-1));assert.ok(r.km>=30&&r.km<=160);}
}
const ids=q=>plans.filter(p=>matchesPlan(p,q)).map(p=>p.id);
assert.deepEqual(ids("Bootsausflüge"),["blue","islands","blue-long","gabriel","benitiers"]);
assert.deepEqual(ids("Bootsausfluege"),ids("Bootsausflüge"));
assert.deepEqual(ids("mahebourg"),["blue"]);
assert.ok(ids("MUSEEN").includes("dodo"));
assert.ok(ids("wasserfall").includes("west"));
assert.deepEqual(ids("unbekannter Suchbegriff"),[]);
assert.equal(ids("").length,30);
assert.ok(JSON.parse(fs.readFileSync("dist/island.json","utf8")).length>20);
console.log("30 Pläne / 10 je Kategorie; 29 Rundfahrten, 12 CHF-Preiswerte, Links, Suchtags und Quellverweise geprüft.");

assert.deepEqual(routeKilometers(94,0),{done:"0.0",total:"94"});
assert.deepEqual(routeKilometers(94,.25),{done:"23.5",total:"94"});
assert.deepEqual(routeKilometers(94,1),{done:"94.0",total:"94"});
assert.deepEqual(routeKilometers(94,1.2),routeKilometers(94,1));
assert.deepEqual(routeKilometers(94,-.2),routeKilometers(94,0));
console.log("Kilometerwerte für Start, Viertel, Ziel und Werte ausserhalb des Bereichs geprüft.");
