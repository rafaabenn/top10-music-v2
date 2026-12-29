const IMusicProvider = require('./IMusicProvider');
const Song = require('./Song');

// Apple RSS Adapter : adapte le flux JSON d'Apple Music au contrat IMusicProvider
class AppleRSSProvider extends IMusicProvider {
  constructor(pays = 'us') {
    super('apple');
    this.pays = pays;
    // Tailles de classement proposées par le flux d'Apple
    this.taillesDisponibles = [10, 25, 50, 100];
  }

  async fetchTop(limit) {
    // On demande la plus petite taille d'Apple qui contient "limit" chansons,
    // puis on ne garde que les "limit" premières (ex. : limit 15 -> on demande 25)
    const taille = this.taillesDisponibles.find((t) => t >= limit);
    const url = `https://rss.marketingtools.apple.com/api/v2/${this.pays}/music/most-played/${taille}/songs.json`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Apple a répondu avec le code ' + response.status);
    }
    const donnees = await response.json();

    return donnees.feed.results.slice(0, limit).map((c, index) =>
      new Song(index + 1, c.name, c.artistName, c.artworkUrl100)
    );
  }
}

module.exports = AppleRSSProvider;