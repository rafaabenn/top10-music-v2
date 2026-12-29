const express = require('express');
const AppleRSSProvider = require('./providers/AppleRSSProvider');
const DeezerProvider = require('./providers/DeezerProvider');
const MusicService = require('./services/MusicService');

const app = express();

// On crée les adaptateurs, puis on les donne au service (injection de dépendances)
const musicService = new MusicService({
  apple: new AppleRSSProvider(),
  deezer: new DeezerProvider(),
});

// Lit le paramètre de l'adresse : ?provider=deezer
function lireProvider(req) {
  return req.query.provider || 'apple';
}

// Route / : la page avec le tableau
app.get('/', async (req, res) => {
  const nom = lireProvider(req);

  let chansons;
  try {
    chansons = await musicService.getTop(nom);
  } catch (erreur) {
    console.error('Erreur :', erreur.message);
    return res.status(erreur.status || 500)
      .send(`<h1>Chansons indisponibles</h1><p>${erreur.message}</p><p><a href="/">Retour</a></p>`);
  }

  const onglets = musicService.listProviders().map((n) => `
    <a href="/?provider=${n}" class="${n === nom ? 'actif' : ''}">${n}</a>
  `).join('');

  const lignes = chansons.map((s) => `
    <tr>
      <td>${s.rank}</td>
      <td><img src="${s.image}" width="50"></td>
      <td>${s.title}</td>
      <td>${s.artist}</td>
    </tr>
  `).join('');

  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Top ${chansons.length} – ${nom}</title>
      <style>
        body { font-family: system-ui, sans-serif; max-width: 750px; margin: 40px auto; padding: 0 16px; background: #f5f5f7; color: #1d1d1f; }
        h1 { color: #fa2d48; }
        nav { display: flex; gap: 8px; margin-bottom: 20px; }
        nav a { padding: 8px 18px; border-radius: 20px; background: white; color: #1d1d1f; text-decoration: none; text-transform: capitalize; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
        nav a.actif { background: #fa2d48; color: white; }
        table { width: 100%; border-collapse: collapse; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        th { background: #fa2d48; color: white; padding: 12px; text-align: left; }
        td { padding: 10px 12px; border-bottom: 1px solid #eee; }
        tr:nth-child(even) td { background: #fafafa; }
        tr:hover td { background: #ffeef1; }
        td:first-child { font-size: 20px; font-weight: bold; color: #fa2d48; text-align: center; width: 40px; }
        img { border-radius: 6px; display: block; }
        td:nth-child(3) { font-weight: 600; }
        td:nth-child(4) { color: #6e6e73; }
      </style>
    </head>
    <body>
      <h1>Top ${chansons.length} Music</h1>
      <nav>${onglets}</nav>
      <table>
        <tr><th>#</th><th></th><th>Titre</th><th>Artiste</th></tr>
        ${lignes}
      </table>
    </body>
    </html>
  `);
});

// Route /api/songs : le top 10 en JSON (?provider=...)
app.get('/api/songs', async (req, res) => {
  const nom = lireProvider(req);
  try {
    res.json(await musicService.getTop(nom));
  } catch (erreur) {
    res.status(erreur.status || 500).json({ erreur: erreur.message });
  }
});

app.listen(3000, () => {
  console.log('Serveur démarré sur http://localhost:3000');
});