/**
 * Every word the app shows, in English and French. Code stays in English; only these strings
 * change. Adding a key to `Strings` makes TypeScript require it in both languages.
 * Dates stay DD-MM-YYYY in both languages (ADR 0003).
 */
export type Lang = 'en' | 'fr';
/** What the user chose in Me: a language, or "auto" (follow the phone). */
export type LangChoice = Lang | 'auto';

export interface Strings {
  tabs: {
    today: string;
    food: string;
    body: string;
    mind: string;
    home: string;
    budget: string;
    me: string;
  };
  soon: {
    title: string;
    intro: string;
    food: string[];
    body: string[];
    mind: string[];
    home: string[];
  };
  common: { undo: string; remove: string; removeNamed: (name: string) => string };
  today: {
    title: string;
    parts: { overview: string; hello: string; money: string };
    partsLabel: string;
    greeting: { morning: string; afternoon: string; evening: string; night: string };
    helloAgain: string;
    up: string;
    upAt: (time: string) => string;
    notYet: string;
    notUpYet: string;
    upHint: string;
    focus: (time: string) => string;
    dip: (time: string) => string;
    secondWind: (time: string) => string;
    bed: (time: string) => string;
    openMoney: string;
    openSettings: string;
  };
  budget: {
    title: string;
    subtitle: string;
    leftToSpend: string;
    setUpIntro: string;
    setUp: string;
    opensBudget: string;
    over: (amount: string) => string;
    perDay: (amount: string, date: string) => string;
    accounts: string;
    name: string;
    balance: string;
    accountPlaceholder: string;
    updated: (date: string) => string;
    addAccount: string;
    fixedCosts: string;
    perMonth: (amount: string) => string;
    costPlaceholder: string;
    amount: string;
    dayOfMonth: string;
    addFixedCost: string;
    income: string;
    lastPayment: string;
    nextExpected: (date: string) => string;
    noIncomeYet: string;
    removed: (name: string) => string;
    account: string;
    fixedCost: string;
  };
  me: { title: string; subtitle: string };
  reminder: {
    title: string;
    off: string;
    everyDay: (time: string) => string;
    time: string;
    blocked: string;
    webOnly: string;
    notificationTitle: string;
    notificationBody: string;
    channel: string;
  };
  language: { title: string; auto: string; en: string; fr: string };
  account: {
    title: string;
    intro: string;
    email: string;
    send: string;
    sent: (email: string) => string;
    otherEmail: string;
    failed: string;
    signedInAs: (email: string) => string;
    signOut: string;
  };
  welcome: {
    tagline: string;
    sameStep: string;
    continue: string;
    checkTitle: string;
    checkText: (email: string) => string;
    code: string;
    codeHint: string;
    verify: string;
    wrongCode: string;
  };
}

const en: Strings = {
  tabs: {
    today: 'Today',
    food: 'Food',
    body: 'Body',
    mind: 'Mind',
    home: 'Home',
    budget: 'Money',
    me: 'Me',
  },
  soon: {
    title: 'Being built',
    intro: 'This part is on its way. Here is what it will do:',
    food: [
      "Today's meals at a glance",
      'What to eat next',
      'Pantry, and grocery lists to share',
      'Scan a receipt to fill the pantry',
    ],
    body: [
      'Your whole cycle, if you have one',
      'A sleep plan from when you get up',
      'Gym sessions and progress',
      'Weight and routine goals',
    ],
    mind: [
      'Note a strong moment in a few taps',
      'Emotion cards and DBT skills',
      'Patterns over the weeks',
      'Help in a crisis, always one tap away',
    ],
    home: [
      'Chores that come back every few days',
      'Shared with someone you live with',
      'Gentle reminders, easy to snooze',
    ],
  },
  common: { undo: 'Undo', remove: 'Remove', removeNamed: (name) => `Remove ${name}` },
  today: {
    title: 'Today',
    parts: { overview: 'Overview', hello: 'Hello', money: 'Money' },
    partsLabel: 'Parts of today',
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Hello',
    },
    helloAgain: 'Hello again',
    up: "I'm up",
    upAt: (time) => `Up at ${time}`,
    notYet: 'Not yet',
    notUpYet: 'Not up yet',
    upHint: 'Tap when you are up: your day plan appears here.',
    focus: (time) => `Most awake around ${time}`,
    dip: (time) => `A dip around ${time}`,
    secondWind: (time) => `A second wind around ${time}`,
    bed: (time) => `Bed around ${time}`,
    openMoney: 'Open Money',
    openSettings: 'Settings',
  },
  budget: {
    title: 'Money',
    subtitle: 'Typed in by hand until bank connection.',
    leftToSpend: 'Left to spend',
    setUpIntro:
      'Add your accounts and fixed costs once, and this shows what is left until the next CAF payment.',
    setUp: 'Set up budget',
    opensBudget: 'Opens your budget',
    over: (amount) => `${amount} over`,
    perDay: (amount, date) => `About ${amount} a day until ${date}`,
    accounts: 'Accounts',
    name: 'Name',
    balance: 'Balance (€)',
    accountPlaceholder: 'e.g. Revolut',
    updated: (date) => `Updated ${date}`,
    addAccount: '+ Add account',
    fixedCosts: 'Fixed costs',
    perMonth: (amount) => `${amount} a month`,
    costPlaceholder: 'e.g. Rent',
    amount: 'Amount (€)',
    dayOfMonth: 'Day of month',
    addFixedCost: '+ Add fixed cost',
    income: 'CAF payment',
    lastPayment: 'Last payment (DD-MM-YYYY)',
    nextExpected: (date) => `Next one expected on ${date}`,
    noIncomeYet: 'Until this is set, fixed costs are counted to the end of the month.',
    removed: (name) => `Removed ${name}`,
    account: 'account',
    fixedCost: 'fixed cost',
  },
  me: { title: 'Me', subtitle: 'Your settings. Everything here can be turned off.' },
  reminder: {
    title: 'Morning reminder',
    off: 'Off',
    everyDay: (time) => `Every day at ${time}`,
    time: 'Time (HH:MM)',
    blocked: 'Notifications are blocked for Feel. You can allow them in your phone settings.',
    webOnly: 'The web version cannot send notifications. Try it on your phone.',
    notificationTitle: 'Good morning',
    notificationBody: 'Tap when you are up and your day plan will be ready.',
    channel: 'Daily reminders',
  },
  language: { title: 'Language', auto: 'Like my phone', en: 'English', fr: 'Français' },
  account: {
    title: 'Account',
    intro:
      'New or already have an account? Same step: type your email and we send you a sign-in link. No password.',
    email: 'Email',
    send: 'Sign in or create my account',
    sent: (email) =>
      `Sent to ${email}. Open the email on this device and tap the link: you will come back here signed in.`,
    otherEmail: 'Use another email',
    failed: 'That did not work. Check the email address and try again.',
    signedInAs: (email) => `Signed in as ${email}. Your settings are saved in your account.`,
    signOut: 'Sign out',
  },
  welcome: {
    tagline: 'Plans your day around how you feel.',
    sameStep: 'New here or already have an account: same step. No password.',
    continue: 'Continue with email',
    checkTitle: 'Check your email',
    checkText: (email) => `We sent a sign-in email to ${email}. Tap the link in it.`,
    code: 'Or type the code from the email',
    codeHint: 'Useful when the link opens in another browser.',
    verify: 'Sign in with the code',
    wrongCode: 'That code did not work. Check it, or ask for a new email.',
  },
};

const fr: Strings = {
  tabs: {
    today: "Aujourd'hui",
    food: 'Repas',
    body: 'Corps',
    mind: 'Esprit',
    home: 'Maison',
    budget: 'Argent',
    me: 'Moi',
  },
  soon: {
    title: 'En construction',
    intro: 'Cette partie arrive. Voici ce qu’elle fera :',
    food: [
      'Les repas du jour en un coup d’œil',
      'Quoi manger ensuite',
      'Le placard, et des listes de courses à partager',
      'Scanner un ticket pour remplir le placard',
    ],
    body: [
      'Tout ton cycle, si tu en as un',
      'Un plan de sommeil à partir de ton réveil',
      'Les séances de sport et les progrès',
      'Objectifs de poids et de routine',
    ],
    mind: [
      'Noter un moment fort en quelques touches',
      'Cartes des émotions et compétences TCD',
      'Les tendances sur plusieurs semaines',
      'De l’aide en cas de crise, toujours à une touche',
    ],
    home: [
      'Les tâches qui reviennent tous les quelques jours',
      'Partagées avec la personne avec qui tu vis',
      'Des rappels doux, faciles à repousser',
    ],
  },
  common: { undo: 'Annuler', remove: 'Supprimer', removeNamed: (name) => `Supprimer ${name}` },
  today: {
    title: "Aujourd'hui",
    parts: { overview: 'Résumé', hello: 'Bonjour', money: 'Argent' },
    partsLabel: 'Parties de la journée',
    greeting: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
      night: 'Salut',
    },
    helloAgain: 'Re-bonjour',
    up: 'Je suis debout',
    upAt: (time) => `Debout à ${time}`,
    notYet: 'Pas encore',
    notUpYet: 'Pas encore debout',
    upHint: 'Touche quand tu es debout : le plan de ta journée apparaît ici.',
    focus: (time) => `Le plus en forme vers ${time}`,
    dip: (time) => `Un creux vers ${time}`,
    secondWind: (time) => `Un regain vers ${time}`,
    bed: (time) => `Au lit vers ${time}`,
    openMoney: "Ouvrir l'argent",
    openSettings: 'Réglages',
  },
  budget: {
    title: 'Argent',
    subtitle: 'Saisi à la main en attendant la connexion bancaire.',
    leftToSpend: 'Reste à dépenser',
    setUpIntro:
      'Ajoute tes comptes et tes frais fixes une fois, et tu verras ce qu’il te reste jusqu’au prochain versement de la CAF.',
    setUp: 'Configurer le budget',
    opensBudget: 'Ouvre ton budget',
    over: (amount) => `${amount} de dépassement`,
    perDay: (amount, date) => `Environ ${amount} par jour jusqu’au ${date}`,
    accounts: 'Comptes',
    name: 'Nom',
    balance: 'Solde (€)',
    accountPlaceholder: 'ex. Revolut',
    updated: (date) => `Mis à jour le ${date}`,
    addAccount: '+ Ajouter un compte',
    fixedCosts: 'Frais fixes',
    perMonth: (amount) => `${amount} par mois`,
    costPlaceholder: 'ex. Loyer',
    amount: 'Montant (€)',
    dayOfMonth: 'Jour du mois',
    addFixedCost: '+ Ajouter un frais fixe',
    income: 'Versement CAF',
    lastPayment: 'Dernier versement (JJ-MM-AAAA)',
    nextExpected: (date) => `Prochain versement prévu le ${date}`,
    noIncomeYet:
      'Tant que ce n’est pas rempli, les frais fixes sont comptés jusqu’à la fin du mois.',
    removed: (name) => `${name} supprimé`,
    account: 'Compte',
    fixedCost: 'Frais fixe',
  },
  me: { title: 'Moi', subtitle: 'Tes réglages. Tout peut être désactivé.' },
  reminder: {
    title: 'Rappel du matin',
    off: 'Désactivé',
    everyDay: (time) => `Tous les jours à ${time}`,
    time: 'Heure (HH:MM)',
    blocked:
      'Les notifications sont bloquées pour Feel. Tu peux les autoriser dans les réglages du téléphone.',
    webOnly: 'La version web ne peut pas envoyer de notifications. Essaie sur ton téléphone.',
    notificationTitle: 'Bonjour',
    notificationBody: 'Touche quand tu es debout, ton plan de la journée sera prêt.',
    channel: 'Rappels quotidiens',
  },
  language: { title: 'Langue', auto: 'Comme mon téléphone', en: 'English', fr: 'Français' },
  account: {
    title: 'Compte',
    intro:
      'Nouveau compte ou compte existant ? Même étape : tape ton e-mail et on t’envoie un lien de connexion. Pas de mot de passe.',
    email: 'E-mail',
    send: 'Me connecter ou créer mon compte',
    sent: (email) =>
      `Envoyé à ${email}. Ouvre l’e-mail sur cet appareil et touche le lien : tu reviendras ici connecté·e.`,
    otherEmail: 'Utiliser un autre e-mail',
    failed: 'Ça n’a pas marché. Vérifie l’adresse e-mail et réessaie.',
    signedInAs: (email) =>
      `Connecté·e avec ${email}. Tes réglages sont enregistrés dans ton compte.`,
    signOut: 'Se déconnecter',
  },
  welcome: {
    tagline: 'Organise ta journée selon comment tu te sens.',
    sameStep: 'Nouveau compte ou compte existant : même étape. Pas de mot de passe.',
    continue: 'Continuer avec mon e-mail',
    checkTitle: 'Regarde tes e-mails',
    checkText: (email) => `On a envoyé un e-mail de connexion à ${email}. Touche le lien dedans.`,
    code: 'Ou tape le code de l’e-mail',
    codeHint: 'Pratique quand le lien s’ouvre dans un autre navigateur.',
    verify: 'Me connecter avec le code',
    wrongCode: 'Ce code n’a pas marché. Vérifie-le, ou demande un nouvel e-mail.',
  },
};

const STRINGS: Record<Lang, Strings> = { en, fr };

export function stringsFor(lang: Lang): Strings {
  return STRINGS[lang];
}

/** French if the device prefers French, English otherwise. */
export function resolveLang(choice: LangChoice, deviceLocale: string): Lang {
  if (choice !== 'auto') return choice;
  return deviceLocale.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function isLangChoice(value: unknown): value is LangChoice {
  return value === 'auto' || value === 'en' || value === 'fr';
}
