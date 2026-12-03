const { test } = require('node:test');
const assert = require('node:assert/strict');
const { handler } = require('../index');

for (const declaration of ['var', 'let', 'const']) {
  test(`generated ${declaration} result does not collide with the handler`, async () => {
    const response = await handler({code: `${declaration} result = 42;`});
    assert.equal(response.body.success, true);
    assert.equal(JSON.stringify(JSON.parse(response.body.result)), '[]');
    assert.equal(JSON.parse(JSON.stringify(response)).body.result, '[]');
  });
}
test('normal algorithm with undefined completion is successful', async () => {
  const response = await handler({body: JSON.stringify({code: 'function search() { return 42; } search(); void 0;'})});
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.result, '[]');
});
test('visualization commands are returned without explicit exports', async () => {
  const response = await handler({code: 'const logger = new LogTracer(); logger.println("hello"); Tracer.delay();'});
  const commands = JSON.parse(response.body.result);
  assert(commands.some(command => command.method === 'println' && command.args[0] === 'hello'));
  assert(commands.some(command => command.method === 'delay'));
});
test('existing export template and require imports remain supported', async () => {
  const response = await handler({code: 'const { LogTracer, Commander } = require("algorithm-visualizer"); const logger = new LogTracer(); logger.println("export"); module.exports = JSON.stringify(Commander.commands);'});
  assert.equal(response.body.success, true);
  assert(JSON.parse(response.body.result).some(command => command.method === 'println'));
});
test('requests have independent globals and command buffers', async () => {
  await handler({code: 'var previousRequest = true; const logger = new LogTracer(); logger.println("old");'});
  const next = await handler({code: 'if (typeof previousRequest !== "undefined") throw Error("leaked");'});
  assert.equal(next.body.success, true);
  assert.equal(next.body.result, '[]');
});
test('syntax and runtime errors still fail with source locations', async () => {
  for (const code of ['const x = ;', 'throw new Error("bad code");']) {
    const response = await handler({code});
    assert.equal(response.body.success, false);
    assert.match(response.body.error, /Ln: 1/);
  }
});
test('missing code and malformed request return structured errors', async () => {
  for (const event of [{}, {code: 42}, {body: '{'}]) {
    assert.equal((await handler(event)).statusCode, 400);
  }
});
