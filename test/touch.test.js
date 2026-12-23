import test from 'node:test';
import assert from 'node:assert/strict';
import { bindTouch, stickSector } from '../src/touch.js';

test('stick uses eight directions and resists jitter around the centre and edges', () => {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    assert.equal(stickSector(Math.cos(a), Math.sin(a)), i);
  }
  assert.equal(stickSector(.24, 0), -1);
  assert.equal(stickSector(.24, 0, 0), 0);
  assert.equal(stickSector(.1, 0, 0), -1);
  assert.equal(stickSector(1, -.45, 0), 0);
  assert.equal(stickSector(1, -.85, 0), 7);
});

test('stick and button can hold jump together, cancel and pause release all inputs', () => {
  const keys = new Set();
  const battle = {press:k=>keys.add(k),release:k=>keys.delete(k)};
  const handle = {style:{}};
  const stick = {setPointerCapture(){},querySelector:()=>handle,
    getBoundingClientRect:()=>({width:100,height:100,left:0,top:0})};
  const button = {dataset:{touch:'jump'},setPointerCapture(){},classList:{add(){},remove(){}}};
  const panel = {querySelector:()=>stick,querySelectorAll:()=>[button]};
  const reset = bindTouch({querySelector:()=>panel},battle);
  const point = (pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,preventDefault(){}});
  stick.onpointerdown(point(1,50,5));
  button.onpointerdown(point(2));
  stick.onpointermove(point(1,90,50));
  assert.deepEqual([...keys],['jump','right']);
  button.onpointercancel(point(2));
  assert.deepEqual([...keys],['right']);
  button.onpointerdown(point(3));
  reset();
  assert.equal(keys.size,0);
  assert.equal(handle.style.transform,'');
  battle.paused=true;
  stick.onpointerdown(point(1,50,5));
  button.onpointerdown(point(2));
  assert.equal(keys.size,0);
});
