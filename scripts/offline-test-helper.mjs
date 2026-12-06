export async function waitForOffline(page) {
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
  const result = await page.evaluate(() => new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => reject(Error('Background offline check timed out')), 30000);
    channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data); };
    navigator.serviceWorker.controller.postMessage({type:'OFFLINE_STATUS'}, [channel.port2]);
  }));
  if (!result.ready) throw Error('Background offline cache is incomplete');
}
