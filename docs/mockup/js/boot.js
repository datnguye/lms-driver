const params = new URLSearchParams(location.search);
scenario(params.get('scenario') || 'catalog');
S.theme = params.get('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
if (location.hash && location.hash !== S.route && !params.get('scenario')) S.route = location.hash;
location.hash = S.route;
render();
