// MusicService : la logique métier de l'application.
// Il ne connaît aucune source en particulier, seulement le contrat IMusicProvider.
class MusicService {
  // Règle métier : l'utilisateur voit toujours le top 10
  static TAILLE_TOP = 10;

  // Les providers sont donnés de l'extérieur (injection de dépendances)
  constructor(providers) {
    this.providers = providers;   // ex. : { apple: AppleRSSProvider, deezer: DeezerProvider }
  }

  // La liste des noms de providers disponibles (pour les onglets)
  listProviders() {
    return Object.keys(this.providers);
  }

  // Renvoie le top 10 du provider demandé (c'est le service qui décide du nombre)
  async getTop(nomProvider = 'apple') {
    const provider = this.providers[nomProvider];
    if (!provider) {
      const erreur = new Error('Provider inconnu : ' + nomProvider);
      erreur.status = 404;   // le serveur saura quel code HTTP renvoyer
      throw erreur;
    }

    try {
      return await provider.getTop(MusicService.TAILLE_TOP);
    } catch (erreur) {
      // La source a échoué
      erreur.status = 502;
      throw erreur;
    }
  }
}

module.exports = MusicService;