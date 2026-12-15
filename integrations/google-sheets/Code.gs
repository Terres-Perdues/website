/**
 * Terres Perdues — réception des inscriptions
 *
 * Script Google Apps Script lié à une feuille Google Sheets.
 * Il reçoit le formulaire du site, ajoute une ligne dans l'onglet « Inscriptions »
 * et envoie deux courriels : une confirmation au joueur et le dossier complet à l'équipe.
 *
 * Réglage obligatoire (Paramètres du projet > Propriétés du script) :
 *   ADMIN_EMAIL = terresperdues2027@gmail.com
 *
 * Installation pas à pas : voir README.md dans ce dossier.
 */

const ONGLET = 'Inscriptions';
const COLONNES = [
  'Date', 'Demande', 'Compte', 'Courriel', 'Personnage', 'Race', 'Classe de début',
  'Histoire et origines', 'Description physique', 'Psychologie et personnalité',
  'Aspirations et motivations', 'Statut',
];

// Mêmes classes que le formulaire du site
const CLASSES = {
  'Humain': ['Moine', 'Soldat', 'Mage', 'Troubadour'],
  'Elfe': ['Archer', 'Épéiste', 'Lancier', 'Mage elfe'],
  'Drow': ['Arbalétrier', 'Lancier', 'Troupe de choc', 'Prophète'],
  'Nain': ['Marteleur', 'Mineur', 'Soulard', 'Forgeron'],
  'Mort-vivant': ['Squelette', 'Fantôme', 'Humain mort-vivant'],
};

const LONGUEURS = {
  compte: 64, courriel: 254, personnage: 100,
  histoire: 20000, physique: 6000, psychologie: 6000, aspirations: 6000,
};

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Piège anti-robots : on fait semblant d'accepter sans rien enregistrer
    if (d.site) return repondre({ ok: true });

    // Vérifications
    for (const cle of Object.keys(LONGUEURS)) {
      d[cle] = String(d[cle] || '').trim();
      if (!d[cle]) return repondre({ ok: false, erreur: 'Un champ obligatoire est vide.' });
      if (d[cle].length > LONGUEURS[cle]) return repondre({ ok: false, erreur: 'Un champ dépasse la longueur permise.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.courriel)) {
      return repondre({ ok: false, erreur: 'L’adresse courriel semble invalide.' });
    }
    if (!CLASSES[d.race] || CLASSES[d.race].indexOf(d.classe) === -1) {
      return repondre({ ok: false, erreur: 'Choisissez une classe correspondant à cette race.' });
    }
    const demande = d.demande === 'second' ? 'Second personnage' : 'Premier personnage';

    const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAIL') || 'terresperdues2027@gmail.com';
    if (!admin) throw new Error('ADMIN_EMAIL non configuré');

    const verrou = LockService.getScriptLock();
    verrou.waitLock(15000);
    try {
      // Limite : un envoi par courriel toutes les 10 minutes (évite les doubles clics et le spam)
      const cache = CacheService.getScriptCache();
      const cleCache = 'envoi:' + d.courriel.toLowerCase();
      if (cache.get(cleCache)) {
        return repondre({ ok: false, erreur: 'Un dossier vient déjà d’être envoyé avec ce courriel. Réessayez dans quelques minutes.' });
      }

      feuille().appendRow([
        new Date(), demande, d.compte, d.courriel, d.personnage, d.race, d.classe,
        d.histoire, d.physique, d.psychologie, d.aspirations, 'En attente',
      ].map(texteSur));
      cache.put(cleCache, '1', 600);
    } finally {
      verrou.releaseLock();
    }

    // Confirmation au joueur
    MailApp.sendEmail({
      to: d.courriel,
      replyTo: admin,
      name: 'Terres Perdues',
      subject: 'Terres Perdues — dossier reçu : ' + d.personnage,
      body:
        'Bonjour,\n\n' +
        'Nous avons bien reçu le dossier de votre personnage « ' + d.personnage + ' » (' + d.race + ', ' + d.classe + ').\n\n' +
        'Il sera étudié par l’équipe avant toute acceptation. Vous recevrez une réponse dès que possible. ' +
        'En attendant, rejoignez-nous sur Discord : https://discord.gg/9549RWNZPa\n\n' +
        'Ce message ne vaut pas acceptation.\n\n' +
        '— L’équipe des Terres Perdues',
    });

    // Dossier complet à l'équipe
    MailApp.sendEmail({
      to: admin,
      replyTo: d.courriel,
      name: 'Terres Perdues — Inscriptions',
      subject: 'Nouvelle inscription : ' + d.personnage + ' (' + d.race + ', ' + d.classe + ')',
      body: [
        ['Demande', demande], ['Compte', d.compte], ['Courriel', d.courriel],
        ['Personnage', d.personnage], ['Race', d.race], ['Classe de début', d.classe],
        ['Histoire et origines', d.histoire], ['Description physique', d.physique],
        ['Psychologie et personnalité', d.psychologie], ['Aspirations et motivations', d.aspirations],
      ].map(function (p) { return p[0] + '\n' + p[1]; }).join('\n\n') +
        '\n\nFeuille des inscriptions : ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    });

    return repondre({ ok: true });
  } catch (err) {
    console.error(err);
    return repondre({ ok: false, erreur: 'L’envoi a échoué. Réessayez dans quelques minutes ou contactez-nous sur Discord.' });
  }
}

// Test rapide : ouvrir l'URL du déploiement dans un navigateur
function doGet() {
  return repondre({ ok: true, service: 'Terres Perdues — inscriptions' });
}

function feuille() {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  let f = classeur.getSheetByName(ONGLET);
  if (!f) f = classeur.insertSheet(ONGLET);
  if (f.getLastRow() === 0) {
    f.appendRow(COLONNES);
    f.setFrozenRows(1);
    f.getRange(1, 1, 1, COLONNES.length).setFontWeight('bold');
  }
  return f;
}

// Empêche qu'un texte commençant par = + - @ soit interprété comme une formule
function texteSur(valeur) {
  if (typeof valeur === 'string' && /^[=+\-@]/.test(valeur)) return "'" + valeur;
  return valeur;
}

function repondre(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}
