// Effets possibles quand on sollicite sa divinité (.solicite), par divinité.
// Clé = nom de la divinité tel qu'il apparaît sur la page ; « note » = précision affichée sous la liste.
export const faveurs: Record<string, { effets: string; note?: string }> = {
  Illuvatar: { effets: "10 % corps électrique (parchemin d'éclair à la place si déjà actif) · 10 % parchemin d'éclair · 48 % mana ×2 · 32 % soin" },
  Yuro: { effets: "10 % élémental de terre · 10 % corps de fer · 48 % PV ×2 (au-delà du max) · 32 % soin" },
  Lotonar: { effets: "10 % élémental d'eau · 10 % corps de glace · 80 % soin" },
  Missel: { effets: "10 % élémental d'air · 10 % lévitation · 80 % soin" },
  Pukarm: { effets: "10 % élémental de feu mineur · 10 % déflagration sur les ennemis · 80 % soin" },
  Shakoyolin: { effets: "10 % liche noire · 10 % armure d'ossements · 80 % soin" },
  Gaïa: { effets: "10 % monstre de forêt · 10 % ours noir · 10 % loup · 10 % porc · 60 % soin" },
  Pochas: { effets: "10 % élémental de poison · 10 % sang acide · 80 % soin" },
  Clearis: { effets: "10 % vortex · 90 % soin" },
  Aulë: { effets: "10 % vortex · 10 % chanson de folie · 80 % soin" },
  Miriu: { effets: "10 % élémental de chair · 10 % chanson de folie · 80 % soin" },
  Caria: { effets: "10 % évite une mort (une seule fois) · 10 % protection contre le mal + bénédiction + concentration · 27 % dévotion remise au max · 53 % soin + mana au max" },
  Elitea: { effets: "10 % vortex · 10 % chanson de folie · 80 % soin" },
  Mirmiton: { effets: "10 % Okunga · 10 % PV ×2 · 80 % soin" },
  Salsalah: { effets: "10 % évite une mort · 10 % protection contre le mal + bénédiction + concentration · 27 % changement de sexe · 53 % soin + mana au max" },
  Oromë: { effets: "10 % monstre de forêt · 10 % ours noir · 10 % loup · 10 % porc · 60 % soin" },
  Couros: { effets: "10 % liche noire · 10 % armure d'ossements · 80 % soin" },
  Kcaïos: { effets: "10 % élémental d'ombre mineur · 10 % invisibilité · 80 % soin" },
}

/** « 10 % corps de fer » → ["Chance de 10 %", "corps de fer"] */
export const effetsDe = (texte: string) =>
  texte.split(' · ').map((e) => {
    const m = /^(\d+ %) (.*)$/.exec(e.trim())
    return m ? { chance: `Chance de ${m[1]}`, effet: m[2] } : { chance: '', effet: e }
  })
