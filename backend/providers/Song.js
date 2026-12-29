// Classe Song : représente UNE chanson du Top 10.
// C'est le format commun à toutes les sources (pas de méthodes) :
// AppleRSSProvider et DeezerProvider en créent une par chanson reçue,
// puis server.js les affiche.
class Song {
    constructor(rank, title, artist, image){
        this.rank = rank;       // position dans le classement (1 à 10)
        this.title = title;     // titre de la chanson
        this.artist = artist;   // nom de l'artiste
        this.image = image;     // URL de la pochette (100x100 chez Apple, 250x250 chez Deezer)
    }
}

//rendre la classe utilisable dans les autres fichiers
module.exports = Song;
