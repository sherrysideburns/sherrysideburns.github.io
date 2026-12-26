// Zet de downloadknoppen op de nieuwste versie van GitHub. Lukt dat niet,
// dan blijven de gewone links in de pagina werken.
for (const app of new Set([...document.querySelectorAll('[data-dl]')].map(b => b.dataset.dl))) {
  fetch(`https://api.github.com/repos/sherrysideburns/${app}/releases/latest`)
    .then(r => r.ok ? r.json() : null)
    .then(r => {
      const zip = r?.assets?.find(a => a.name.endsWith('.zip'));
      if (!zip) return;
      const version = r.tag_name.replace(/^v/, '');
      for (const b of document.querySelectorAll(`[data-dl="${app}"]`)) {
        b.href = zip.browser_download_url;
        b.textContent = `Download ${app} ${version}`;
      }
      for (const v of document.querySelectorAll(`[data-version="${app}"]`)) v.textContent = version;
      for (const f of document.querySelectorAll(`[data-file="${app}"]`)) f.textContent = zip.name;
    })
    .catch(() => {});
}
