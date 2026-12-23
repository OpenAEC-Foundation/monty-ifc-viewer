import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/core/archive-view.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
});
const { archiveObjects, archiveOffset } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);
const root = { id: 'root', project: { nummer: 'VOF123456' }, bouwvolgorde: { stappen: [] } };
const mesh = { id: 'mesh', speckle_type: 'Objects.Geometry.Mesh', colors: [{ referencedId: 'color' }] };
const colors = { id: 'color', data: [0xfff6b580, 0x80f6b580, 0xff123456] };
const other = { id: 'vertices', data: [0xfff6b580] };

test('only presentation colors of archive meshes change, never source objects or transparency', () => {
  const objects = [root, mesh, colors, other];
  const result = archiveObjects(root, objects);
  assert.notEqual(result[2].data[0], colors.data[0]);
  assert.deepEqual(result[2].data.slice(1), colors.data.slice(1));
  assert.equal(result[3], other);
  assert.equal(result[0], root);
  assert.equal(archiveObjects({ id: 'root' }, objects), undefined);
  assert.equal(archiveObjects({ ...root, project: { nummer: 'XYZ123456' } }, objects), undefined);
});

test('EPDM roofing is darker without recoloring gray surfaces sharing the same chunk', () => {
  const roof = { id: 'item', properties: { Montage: { Materiaal: 'EPDM' } }, displayValue: [{ referencedId: 'mesh' }] };
  const gray = { id: 'color', data: [0xffe5ebec] };
  const objects = [root, roof, mesh, gray];
  assert.notEqual(archiveObjects(root, objects)[3].data[0], gray.data[0]);
  objects.push({ ...mesh, id: 'other' });
  assert.deepEqual(archiveObjects(root, objects)[3].data, gray.data);
});

test('framing keeps the corners clear of the toolbar and timeline in both orientations', () => {
  for (const [x,y,z] of [[12,6,3],[3,12,4],[8,8,2],[5,4,9]]) {
    for (const aspect of [0.55,1,1.5,2.1]) {
      const [a,b,c] = archiveOffset(x,y,z,55,aspect);
      const d = Math.hypot(a,b,c), h = Math.hypot(a,b);
      assert.ok(c > 0 && (x>=y ? -b>a : a>b));
      for (const i of [-x/2,x/2]) for (const j of [-y/2,y/2]) for (const k of [-z/2,z/2]) {
        const half = (d - (a*i+b*j+c*k)/d) * Math.tan(55*Math.PI/360);
        assert.ok(Math.abs((b*i-a*j)/h) <= 0.81*aspect*half);
        assert.ok(Math.abs((k*h-c*(a*i+b*j)/h)/d) <= 0.62*half);
      }
    }
  }
  assert.equal(archiveOffset(0,0,0,55,1), undefined);
});
