self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request).catch(() => new Response('', {
      status: 503,
      statusText: 'Offline'
    }))
  );
});