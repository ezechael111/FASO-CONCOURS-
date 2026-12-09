// ===== CONFIGURATION : modifiez ici =====
const CONFIG={
 appName:"ConcoursPro",
 receveur:"+22667200308",      // numéro Orange Money qui reçoit l'argent
 whatsapp:"22654281672",       // WhatsApp pour demander le code de déblocage
 essaiJours:2, gratuitQCM:25,  // essai gratuit : 25 QCM/matière pendant 2 jours
 plans:[
  {id:"m",nom:"Pass Mensuel",jours:30,prix:2000},
  {id:"t",nom:"Pass Trimestriel",jours:90,prix:5000},
  {id:"a",nom:"Pass Annuel",jours:365,prix:15000}],
 // Codes de déblocage : 3 lettres + 1 chiffre, utilisables UNE seule fois
 codes:["ABC1","KOM2","BFA3","DRT4","ZEN5"],
 pays:[["Burkina Faso","+226"],["Côte d'Ivoire","+225"],["Mali","+223"],["Sénégal","+221"],["Niger","+227"],["Togo","+228"],["Bénin","+229"],["Guinée","+224"],["Cameroun","+237"]]
};
