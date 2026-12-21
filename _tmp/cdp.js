var cp = require('child_process'), http = require('http'), fs = require('fs');
var url = process.argv[2], w = +process.argv[3], code = fs.readFileSync(process.argv[4], 'utf8'), port = 9333 + Math.floor(Math.random() * 500);
var edge = cp.spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', ['--headless=new', '--remote-debugging-port=' + port, '--window-size=' + w + ',900', '--user-data-dir=' + process.env.TEMP + '\\cdp' + port, 'about:blank'], { stdio: 'ignore' });
function get(p) { return new Promise(function (r, j) { http.get({ host: '127.0.0.1', port: port, path: p }, function (res) { var d = ''; res.on('data', function (c) { d += c; }); res.on('end', function () { r(d); }); }).on('error', j); }); }
(async function () {
  var tabs; for (var i = 0; i < 40; i++) { try { tabs = JSON.parse(await get('/json')); break; } catch (e) { await new Promise(function (r) { setTimeout(r, 300); }); } }
  var t = tabs.filter(function (x) { return x.type === 'page'; })[0];
  var ws = new WebSocket(t.webSocketDebuggerUrl), id = 0, pend = {}, logs = [];
  ws.onmessage = function (m) { var d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + (d.params.exceptionDetails.exception && d.params.exceptionDetails.exception.description || d.params.exceptionDetails.text)); };
  await new Promise(function (r) { ws.onopen = r; });
  function send(method, params) { return new Promise(function (r) { var n = ++id; pend[n] = r; ws.send(JSON.stringify({ id: n, method: method, params: params || {} })); }); }
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: url });
  await new Promise(function (r) { setTimeout(r, 3500); });
  var res = await send('Runtime.evaluate', { expression: '(async function(){' + code + '})()', awaitPromise: true, returnByValue: true });
  console.log(res.result.exceptionDetails ? JSON.stringify(res.result.exceptionDetails.exception.description) : res.result.result.value);
  if (logs.length) console.log(logs.join('\n'));
  if (process.argv[5]) { var s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(process.argv[5], Buffer.from(s.result.data, 'base64')); }
  ws.close(); edge.kill(); process.exit(0);
})().catch(function (e) { console.log('ERR', e); edge.kill(); process.exit(1); });
