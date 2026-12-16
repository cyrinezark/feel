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
    parts: Record<
      'overview' | 'hello' | 'mood' | 'food' | 'cycle' | 'gym' | 'money' | 'home',
      string
    >;
    partsLabel: string;
    greeting: { morning: string; afternoon: string; evening: string; night: string };
    helloAgain: string;
    thingsLeft: (count: number) => string;
    up: string;
    upAt: (time: string) => string;
    upAtLabel: string;
    notYet: string;
    notUpYet: string;
    upHint: string;
    focus: (time: string) => string;
    dip: (time: string) => string;
    bed: (time: string) => string;
    bestFocus: string;
    energyDip: string;
    bedBy: string;
    energyLabel: (focus: string, dip: string, bed: string) => string;
    sleepLink: string;
    notSetUp: string;
    setUp: string;
    openMoney: string;
    openSettings: string;
    mood: {
      title: string;
      levels: [string, string, string, string, string];
      happened: string;
      meds: string;
      medsSetUp: string;
      medsAction: string;
    };
    food: {
      energy: string;
      protein: string;
      water: string;
      setUpText: string;
      action: string;
    };
    cycle: {
      day: string;
      title: string;
      setUpText: string;
      action: string;
      phases: [string, string, string, string];
    };
    gym: {
      thisWeek: string;
      title: string;
      setUpText: string;
      action: string;
      days: [string, string, string, string, string, string, string];
    };
    money: {
      setUpText: string;
      action: string;
      perDay: (amount: string) => string;
      daysLeft: (days: number) => string;
    };
    home: { title: string; setUpText: string; action: string };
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
    signedInAs: (email: string) => string;
    signOut: string;
  };
  welcome: {
    tagline: string;
    signIn: string;
    signUp: string;
    email: string;
    password: string;
    newPassword: string;
    show: string;
    hide: string;
    passwordHint: string;
    signInAction: string;
    signUpAction: string;
    forgot: string;
    forgotTitle: string;
    forgotText: string;
    sendReset: string;
    backToSignIn: string;
    sentTitle: string;
    confirmText: (email: string) => string;
    resetText: (email: string) => string;
    newPasswordTitle: string;
    newPasswordText: string;
    save: string;
    wrong: string;
    unconfirmed: string;
    exists: string;
    failed: string;
    tooShort: string;
    badEmail: string;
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
    parts: {
      overview: 'Overview',
      hello: 'Hello',
      mood: 'Mood',
      food: 'Food',
      cycle: 'Cycle',
      gym: 'Gym',
      money: 'Money',
      home: 'Home',
    },
    partsLabel: 'Parts of today',
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Hello',
    },
    helloAgain: 'Hello again',
    thingsLeft: (count) =>
      count === 0
        ? 'Everything is done for now'
        : count === 1
          ? 'One thing left today'
          : `${count} things left today`,
    up: "I'm up",
    upAt: (time) => `Up at ${time}`,
    upAtLabel: 'Up at',
    notYet: 'Not yet',
    notUpYet: 'Not up yet',
    upHint: 'Tap when you are up: your day plan appears here.',
    focus: (time) => `Most awake around ${time}`,
    dip: (time) => `A dip around ${time}`,
    bed: (time) => `Bed around ${time}`,
    bestFocus: 'Best focus',
    energyDip: 'Energy dip',
    bedBy: 'Bed by',
    energyLabel: (focus, dip, bed) =>
      `Energy today: best focus around ${focus}, a dip around ${dip}, bed at ${bed}`,
    sleepLink: 'Sleep and nights',
    notSetUp: 'Not set up yet',
    setUp: 'Set up',
    openMoney: 'Open Money',
    openSettings: 'Settings',
    mood: {
      title: 'How are you?',
      levels: ['Low', 'Meh', 'Okay', 'Good', 'Great'],
      happened: 'Something happened?',
      meds: 'Meds',
      medsSetUp: 'Add your meds to tick them off here.',
      medsAction: 'Add meds',
    },
    food: {
      energy: 'Energy',
      protein: 'Protein',
      water: 'Water',
      setUpText: 'Meals and water show up here once Food is set up.',
      action: 'Set up Food',
    },
    cycle: {
      day: 'Day',
      title: 'Your cycle',
      setUpText:
        'Only if you have one: tell Feel when your last period started to see your phases.',
      action: 'Set up the cycle',
      phases: ['Period', 'Follicular', 'Ovulation', 'Luteal'],
    },
    gym: {
      thisWeek: 'this week',
      title: 'No gym days yet',
      setUpText: 'Pick your gym days to see your week here.',
      action: 'Set up gym days',
      days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    },
    money: {
      setUpText: 'Add your accounts once to see what is left to spend.',
      action: 'Set up Money',
      perDay: (amount) => `${amount} a day`,
      daysLeft: (days) =>
        days === 1 ? '1 day until the next payment' : `${days} days until the next payment`,
    },
    home: {
      title: 'No chores yet',
      setUpText: 'Add chores to see what is due today and who does it.',
      action: 'Add chores',
    },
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
    signedInAs: (email) => `Signed in as ${email}. Your settings are saved in your account.`,
    signOut: 'Sign out',
  },
  welcome: {
    tagline: 'Plans your day around how you feel.',
    signIn: 'Sign in',
    signUp: 'Create an account',
    email: 'Email',
    password: 'Password',
    newPassword: 'New password',
    show: 'Show',
    hide: 'Hide',
    passwordHint: 'At least 8 characters.',
    signInAction: 'Sign in',
    signUpAction: 'Create my account',
    forgot: 'Forgot your password?',
    forgotTitle: 'New password',
    forgotText:
      'Type your email: we send you a link to choose a password. Also for accounts made before passwords existed.',
    sendReset: 'Send the link',
    backToSignIn: 'Back to sign in',
    sentTitle: 'Check your email',
    confirmText: (email) =>
      `We sent a link to ${email}. Tap it to confirm your account: you come back here signed in.`,
    resetText: (email) => `We sent a link to ${email}. Tap it to choose your new password.`,
    newPasswordTitle: 'Choose a new password',
    newPasswordText: 'You will sign in with it from now on.',
    save: 'Save and continue',
    wrong: 'Wrong email or password.',
    unconfirmed: 'Confirm your email first: tap the link we sent you.',
    exists: 'This email already has an account. Sign in, or use "Forgot your password?".',
    failed: 'That did not work. Check your connection and try again.',
    tooShort: 'The password needs at least 8 characters.',
    badEmail: 'Check the email address.',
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
    parts: {
      overview: 'Résumé',
      hello: 'Bonjour',
      mood: 'Humeur',
      food: 'Repas',
      cycle: 'Cycle',
      gym: 'Sport',
      money: 'Argent',
      home: 'Maison',
    },
    partsLabel: 'Parties de la journée',
    greeting: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
      night: 'Salut',
    },
    helloAgain: 'Re-bonjour',
    thingsLeft: (count) =>
      count === 0
        ? 'Tout est fait pour l’instant'
        : count === 1
          ? 'Une chose à faire aujourd’hui'
          : `${count} choses à faire aujourd’hui`,
    up: 'Je suis debout',
    upAt: (time) => `Debout à ${time}`,
    upAtLabel: 'Debout à',
    notYet: 'Pas encore',
    notUpYet: 'Pas encore debout',
    upHint: 'Touche quand tu es debout : le plan de ta journée apparaît ici.',
    focus: (time) => `Le plus en forme vers ${time}`,
    dip: (time) => `Un creux vers ${time}`,
    bed: (time) => `Au lit vers ${time}`,
    bestFocus: 'Concentration',
    energyDip: 'Creux',
    bedBy: 'Au lit',
    energyLabel: (focus, dip, bed) =>
      `Ton énergie aujourd’hui : concentration vers ${focus}, un creux vers ${dip}, au lit à ${bed}`,
    sleepLink: 'Sommeil et nuits',
    notSetUp: 'Pas encore configuré',
    setUp: 'Configurer',
    openMoney: "Ouvrir l'argent",
    openSettings: 'Réglages',
    mood: {
      title: 'Comment ça va ?',
      levels: ['Bas', 'Bof', 'Ça va', 'Bien', 'Super'],
      happened: 'Il s’est passé quelque chose ?',
      meds: 'Médicaments',
      medsSetUp: 'Ajoute tes médicaments pour les cocher ici.',
      medsAction: 'Ajouter mes médicaments',
    },
    food: {
      energy: 'Énergie',
      protein: 'Protéines',
      water: 'Eau',
      setUpText: 'Les repas et l’eau s’affichent ici une fois Repas configuré.',
      action: 'Configurer les repas',
    },
    cycle: {
      day: 'Jour',
      title: 'Ton cycle',
      setUpText:
        'Seulement si tu en as un : indique le début de tes dernières règles pour voir tes phases.',
      action: 'Configurer le cycle',
      phases: ['Règles', 'Folliculaire', 'Ovulation', 'Lutéale'],
    },
    gym: {
      thisWeek: 'cette semaine',
      title: 'Pas encore de jours de sport',
      setUpText: 'Choisis tes jours de sport pour voir ta semaine ici.',
      action: 'Choisir mes jours',
      days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    },
    money: {
      setUpText: 'Ajoute tes comptes une fois pour voir ce qu’il te reste à dépenser.',
      action: 'Configurer l’argent',
      perDay: (amount) => `${amount} par jour`,
      daysLeft: (days) =>
        days === 1
          ? '1 jour avant le prochain versement'
          : `${days} jours avant le prochain versement`,
    },
    home: {
      title: 'Pas encore de tâches',
      setUpText: 'Ajoute des tâches pour voir ce qui est à faire aujourd’hui et par qui.',
      action: 'Ajouter des tâches',
    },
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
    signedInAs: (email) =>
      `Connecté·e avec ${email}. Tes réglages sont enregistrés dans ton compte.`,
    signOut: 'Se déconnecter',
  },
  welcome: {
    tagline: 'Organise ta journée selon comment tu te sens.',
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    email: 'E-mail',
    password: 'Mot de passe',
    newPassword: 'Nouveau mot de passe',
    show: 'Afficher',
    hide: 'Masquer',
    passwordHint: 'Au moins 8 caractères.',
    signInAction: 'Me connecter',
    signUpAction: 'Créer mon compte',
    forgot: 'Mot de passe oublié ?',
    forgotTitle: 'Nouveau mot de passe',
    forgotText:
      'Tape ton e-mail : on t’envoie un lien pour choisir un mot de passe. Aussi pour les comptes créés avant les mots de passe.',
    sendReset: 'Envoyer le lien',
    backToSignIn: 'Retour à la connexion',
    sentTitle: 'Regarde tes e-mails',
    confirmText: (email) =>
      `On a envoyé un lien à ${email}. Touche-le pour confirmer ton compte : tu reviens ici connecté·e.`,
    resetText: (email) =>
      `On a envoyé un lien à ${email}. Touche-le pour choisir ton nouveau mot de passe.`,
    newPasswordTitle: 'Choisis un nouveau mot de passe',
    newPasswordText: 'Tu te connecteras avec à partir de maintenant.',
    save: 'Enregistrer et continuer',
    wrong: 'E-mail ou mot de passe incorrect.',
    unconfirmed: 'Confirme d’abord ton e-mail : touche le lien qu’on t’a envoyé.',
    exists: 'Cet e-mail a déjà un compte. Connecte-toi, ou utilise « Mot de passe oublié ? ».',
    failed: 'Ça n’a pas marché. Vérifie ta connexion et réessaie.',
    tooShort: 'Le mot de passe doit faire au moins 8 caractères.',
    badEmail: 'Vérifie l’adresse e-mail.',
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
