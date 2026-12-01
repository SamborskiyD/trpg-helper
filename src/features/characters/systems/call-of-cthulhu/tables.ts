/**
 * Backstory random tables and Period Names from the Call of Cthulhu 7th Edition Investigator
 * Handbook, Chapter 3: Creating Investigators (printed pages 52-56 for the backstory tables,
 * 54-55 for Period Names). The book rolls 1d10 on each backstory table; Period Names is 1d100.
 */

export const IDEOLOGIES = [
  "There is a higher power that you worship and pray to",
  "Mankind can do fine without religions",
  "Science has all the answers",
  "A belief in fate",
  "Member of a society or secret society",
  "There is evil in society that should be rooted out",
  "The occult",
  "Politics",
  "“Money is power, and I’m going to get all I can”",
  "Campaigner/Activist",
] as const;

export const SIGNIFICANT_PEOPLE_WHO = [
  "Parent",
  "Grandparent",
  "Sibling",
  "Child",
  "Partner",
  "Person who taught you your highest occupational skill",
  "Childhood Friend",
  "A famous person — your idol or hero",
  "A fellow investigator",
  "A non-player character",
] as const;

export const SIGNIFICANT_PEOPLE_WHY = [
  "You are indebted to them",
  "They taught you something",
  "They give your life meaning",
  "You wronged them and seek reconciliation",
  "Shared experience",
  "You seek to prove yourself to them",
  "You idolize them",
  "A feeling of regret",
  "You wish to prove yourself better than them",
  "They have crossed you and you seek revenge",
] as const;

export const MEANINGFUL_LOCATIONS = [
  "Your seat of learning",
  "Your hometown",
  "The place you met your first love",
  "A place for quiet contemplation",
  "A place for socializing",
  "A place connected with your ideology/belief",
  "The grave of a significant person",
  "Your family home",
  "The place you were happiest in your life",
  "Your workplace",
] as const;

export const TREASURED_POSSESSIONS = [
  "An item connected with your highest skill",
  "An essential item for your occupation",
  "A memento from your childhood",
  "A memento of a departed person",
  "Something given to you by your Significant Person",
  "Your collection",
  "Something you found but you don’t know what it is",
  "A sporting item",
  "A weapon",
  "A pet",
] as const;

export const TRAITS = [
  "Generous",
  "Good with Animals",
  "Dreamer",
  "Hedonist",
  "Gambler and a risk-taker",
  "Good Cook",
  "Ladies’ man/seductress",
  "Loyal",
  "A good reputation",
  "Ambitious",
] as const;

/** The book says "choose rather than roll" for these; the generator rolls uniformly among them. */
export const PERSONAL_DESCRIPTIONS = [
  "Rugged", "Handsome", "Ungainly", "Pretty", "Glamorous", "Baby-faced", "Smart", "Untidy", "Dull",
  "Dirty", "Dazzler", "Bookish", "Youthful", "Weary", "Plump", "Stout", "Hairy", "Slim", "Elegant",
  "Scruffy", "Stocky", "Pale", "Sullen", "Ordinary", "Rosy", "Tanned", "Wrinkled", "Stuffy", "Mousy",
  "Sharp", "Brawny", "Dainty", "Muscular", "Strapping", "Gawky", "Frail",
] as const;

export const MALE_NAMES = [
  "Aaron", "Abraham", "Addison", "Amos", "Anderson", "Archibald", "August", "Barnabas", "Barney", "Baxter",
  "Blair", "Caleb", "Cecil", "Chester", "Clifford", "Clinton", "Cornelius", "Curtis", "Dayton", "Delbert",
  "Douglas", "Dudley", "Ernest", "Eldridge", "Elijah", "Emanuel", "Emmet", "Enoch", "Ephraim", "Everett",
  "Ezekiel", "Forest", "Gilbert", "Granville", "Gustaf", "Hampton", "Harmon", "Henderson", "Herman", "Hilliard",
  "Howard", "Hudson", "Irvin", "Issac", "Jackson", "Jacob", "Jeremiah", "Jonah", "Josiah",
  "Kirk", "Larkin", "Leland", "Leopold", "Lloyd", "Luther", "Manford", "Marcellus", "Martin", "Mason", "Maurice",
  "Maynard", "Melvin", "Miles", "Milton", "Morgan", "Mortimer", "Moses", "Napoleon", "Nelson", "Newton",
  "Noble", "Oliver", "Orson", "Oswald", "Pablo", "Percival", "Porter", "Quincy", "Randall", "Reginald",
  "Richmond", "Rodney", "Roscoe", "Rowland", "Rupert", "Sampson", "Sanford", "Sebastian", "Shelby", "Sidney",
  "Solomon", "Squire", "Sterling", "Sidney", "Thaddeus", "Walter", "Wilbur", "Wilfred", "Zadok", "Zebedee",
] as const;

export const FEMALE_NAMES = [
  "Adele", "Agatha", "Agnes", "Albertina", "Almeda", "Amelia", "Anastasia", "Annabelle", "Asenath", "Augusta",
  "Barbara", "Bernadette", "Bernice", "Beryl", "Beulah", "Camilla", "Carmen", "Caroline", "Cecilia", "Celeste",
  "Charity", "Christina", "Clarissa", "Claudia", "Constance", "Cordelia", "Cynthia", "Daisy", "Dolores", "Doris",
  "Edith", "Edna", "Eloise", "Elsie", "Estelle", "Ethel", "Eudora", "Eugenie", "Eunice", "Florence",
  "Frieda", "Genevieve", "Gertrude", "Gladys", "Gretchen", "Hannah", "Henrietta", "Hoshea", "Ingrid",
  "Irene", "Iris", "Ivy", "Jeanette", "Jezebel", "Josephine", "Joyce", "Juanita", "Keziah", "Laverne", "Leonora",
  "Letitia", "Loretta", "Lucretia", "Mabel", "Madeleine", "Margery", "Marguerite", "Marjorie", "Matilda", "Melinda",
  "Melissa", "Mercedes", "Mildred", "Millicent", "Muriel", "Myrtle", "Naomi", "Nora", "Octavia", "Ophelia",
  "Pansy", "Patience", "Pearle", "Phoebe", "Phyllis", "Rosemary", "Ruby", "Sadie", "Selina", "Selma",
  "Sibyl", "Sylvia", "Tabitha", "Ursula", "Veronica", "Violet", "Virginia", "Wanda", "Wilhelmina", "Winifred",
] as const;

export const SURNAMES = [
  "Abraham", "Adler", "Ankins", "Avery", "Barnham", "Bentz", "Bessler", "Blakely", "Bleeker", "Bouche",
  "Bretz", "Brock", "Buchman", "Butts", "Caffey", "Click", "Cordova", "Crabtree", "Crankovitch", "Cuthburt",
  "Cuttling", "Dorman", "Eakley", "Eddie", "Elsner", "Fandrick", "Farwell", "Feigel", "Felten", "Fenske",
  "Fillman", "Finley", "Firske", "Flanagan", "Franklin", "Freeman", "Frisbe", "Gore", "Greenwald", "Hahn",
  "Hammermeister", "Heminger", "Hogue", "Hollister", "Kasper", "Kisro", "Kleeman", "Lake", "Levard",
  "Lockhart", "Luckstrim", "Lynch", "Madison", "Mantei", "Marsh", "McBurney", "McCarney", "Moses", "Nickels", "O'Neil",
  "Olson", "Ozanich", "Patterson", "Patzer", "Peppin", "Porter", "Posch", "Raslo", "Razner", "Rifenberg",
  "Riley", "Ripley", "Rossini", "Schiltgan", "Schmidt", "Schroeder", "Schwartz", "Shane", "Shattuck", "Shea",
  "Slaughter", "Smith", "Speltzer", "Stimac", "Strenburg", "Strong", "Swanson", "Tillinghast", "Traver", "Urton",
  "Vallier", "Wagner", "Walsted", "Wang", "Warner", "Webber", "Welch", "Winters", "Yarbrough", "Yeske",
] as const;
