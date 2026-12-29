const IMusicProvider = require('./IMusicProvider');
const Song = require('./Song');

// Deezer Adapter : adapte le classement JSON de Deezer au contrat IMusicProvider
class DeezerProvider extends IMusicProvider {
  constructor() {
    super('deezer');
  }

  async fetchTop(limit) {
    const url = `https://api.deezer.com/chart/0/tracks?limit=${limit}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Deezer a répondu avec le code ' + response.status);
    }
    const donnees = await response.json();
    if (donnees.error) {
      throw new Error('Deezer : ' + donnees.error.message);
    }
    return donnees.data.map((c, index) =>
      new Song(c.position ?? index + 1, c.title, c.artist.name, c.album.cover_medium)
    );
  }
}

module.exports = DeezerProvider;