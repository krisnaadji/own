import test from 'node:test';
import assert from 'node:assert/strict';
import { supportsWebGL } from '../src/webgl.ts';

test('detects WebGL2 and releases the probe without loading the scene',()=>{
  let released=false;
  const create=()=>({getContext:(kind:string)=>{assert.equal(kind,'webgl2');return {getExtension:()=>({loseContext:()=>{released=true;}})};}} as unknown as HTMLCanvasElement);
  assert.equal(supportsWebGL(create),true);
  assert.equal(released,true);
});
test('null and throwing WebGL contexts choose the Index fallback',()=>{
  assert.equal(supportsWebGL(()=>({getContext:()=>null} as unknown as HTMLCanvasElement)),false);
  assert.equal(supportsWebGL(()=>{throw new Error('WebGL blocked');}),false);
});
