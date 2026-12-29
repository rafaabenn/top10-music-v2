// IMusicProvider : le contrat que tout provider de musique doit respecter.
// JavaScript n'a pas d'interfaces : on l'imite avec une classe abstraite.
// Elle gère aussi ce qui est commun à tous les providers : le cache et les erreurs.
class IMusicProvider {
  constructor(name) {
    if (new.target === IMusicProvider) {
      throw new Error('IMusicProvider est une interface : utilisez un provider concret');
    }
    this.name = name;
    this.cacheDuree = 10 * 60 * 1000;   // 10 minutes
    this.cache = new Map();             // un cache par valeur de limit : limit -> { chansons, date }
  }

  // La méthode du contrat : renvoie le top "limit" sous forme de Song
  async getTop(limit = 10) {
    // Vérification de limit : un nombre entier entre 1 et 100
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new Error('limit doit être un entier entre 1 et 100');
    }

    const enCache = this.cache.get(limit);
    if (enCache && Date.now() - enCache.date < this.cacheDuree) {
      console.log(`[${this.name}] top ${limit} depuis le cache`);
      return enCache.chansons;
    }

    try {
      const chansons = await this.fetchTop(limit);
      console.log(`[${this.name}] top ${limit} reçu de la source`);
      this.cache.set(limit, { chansons, date: Date.now() });
      return chansons;
    } catch (erreur) {
      console.error(`[${this.name}] erreur : ${erreur.message}`);
      if (enCache) return enCache.chansons;   // ancienne liste en secours
      throw erreur;
    }
  }

  // À écrire dans chaque adaptateur (AppleRSSProvider, DeezerProvider…)
  async fetchTop(limit) {
    throw new Error('fetchTop(limit) doit être écrite dans le provider');
  }
}

module.exports = IMusicProvider;