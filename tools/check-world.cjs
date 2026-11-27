'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const scope = vm.createContext({});
for (const filename of ['exam.js','world.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','bell',filename),'utf8'),scope);
}
const variants = new Set();
for (let seed=0;seed<100;seed++) {
  const city=scope.cityPlan(seed);
  assert.deepEqual(city,scope.cityPlan(seed));
  for (const lot of city.lots) {
    for (const x of city.xs) assert.ok(Math.abs(lot.x-x)>lot.w/2+2.7);
    for (const z of city.zs) assert.ok(Math.abs(lot.z-z)>lot.d/2+2.7);
  }
  for (let floor=0;floor<3;floor++) {
    const layout=scope.floorPlan(seed,floor), dist=layout.distances(layout.start);
    const fingerprint=Buffer.from(layout.open).toString('base64');
    assert.equal(fingerprint,Buffer.from(scope.floorPlan(seed,floor).open).toString('base64'));
    assert.ok(!variants.has(fingerprint));variants.add(fingerprint);
    assert.equal(new Set([layout.start,...layout.objectives,layout.exit]).size,5);
    for(const cell of layout.walk) {
      assert.ok(dist[cell]>=0);
      assert.ok(layout.free(...layout.center(cell)));
    }
  }
}
console.log('100 reproducible city layouts with clear street corridors; 300 distinct connected tower layouts.');
