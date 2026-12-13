// Editorial selections. Each entry is a listed model, not an individual cabinet.
export const reviewed='2026-12-13';
export const collections=[
  {
    place:'Ottawa, ON', country:'Canada', name:'Ottawa Pinball & Amusements · Pinball History Exhibit',
    url:'https://www.ottawapinball.com/pinball-history-exhibit',
    listings:[
      [1931,'Gottlieb','Baffle Ball'],
      [1932,'Gottlieb','Cloverleaf'],
      [1933,'Bally','Blue Ribbon'],
      [1937,'Genco','Junior'],
      [1946,'United','Havana'],
      [1947,'Gottlieb','Humpty Dumpty'],
      [1952,'Williams','Hong Kong'],
      [1953,'Gottlieb','Skill Pool'],
      [1954,'Williams','Regatta'],
      [1955,'Williams','Jolly Joker']
    ]
  },
  {
    place:'Alfred, ON', country:'Canada', name:'The Canadian Pinball Museum',
    url:'https://canadianpinballmuseum.ca/games-list/',
    listings:[
      [1974,'Gottlieb','Sky Jump'],
      [1977,'Gottlieb','Jacks Open'],
      [1978,'Bally','Bobby Orr’s Power Play'],
      [1978,'Bally','Mata Hari'],
      [1979,'Bally','Dolly Parton'],
      [1979,'Stern','Meteor'],
      [1979,'Atari','Superman'],
      [1980,'Bally','Xenon'],
      [1980,'Bally','Skateball'],
      [1981,'Stern','Freefall'],
      [1981,'Bally','Eight Ball Deluxe'],
      [1982,'Bally','Spectrum'],
      [1983,'Zaccaria','Farfalla']
    ]
  },
  {
    place:'Fredericton, NB', country:'Canada', name:'Flippins Bar Arcade',
    url:'https://www.flippins.ca/games',
    listings:[
      [1971,'Williams','Doodle Bug'],
      [1975,'Gottlieb','Super Soccer'],
      [1976,'Bally','Old Chicago'],
      [1980,'Williams','Black Knight'],
      [1981,'Bally','Eight Ball Deluxe'],
      [1983,'Bally','Centaur II'],
      [1990,'Williams','Rollergames'],
      [1992,'Williams','Fish Tales'],
      [1994,'Bally','World Cup Soccer ’94'],
      [1995,'Sega','Baywatch'],
      [2007,'Stern','Wheel of Fortune'],
      [2017,'Stern','Star Wars (Pro)'],
      [2021,'Stern','Godzilla (Pro)'],
      [2023,'Stern','Foo Fighters (Pro)'],
      [2024,'Stern','Jaws (Pro)'],
      [2025,'Stern','King Kong (Pro)']
    ]
  },
  {
    place:'Roanoke, VA', country:'United States', name:'Roanoke Pinball Museum',
    url:'https://roanokepinball.org/our-machines',
    listings:[
      [1947,'Gottlieb','Humpty Dumpty'],
      [1960,'Bally','Beach Queens'],
      [1963,'Williams','Beat the Clock'],
      [1967,'Williams','Apollo'],
      [1971,'Williams','Doodle Bug'],
      [1972,'Bally','Fireball'],
      [1979,'Williams','Gorgar'],
      [1981,'Bally','Eight Ball Deluxe'],
      [1983,'Bally','Centaur II'],
      [1984,'Williams','Space Shuttle'],
      [1988,'Williams','Cyclone'],
      [1990,'Williams','FunHouse'],
      [1992,'Bally','The Addams Family'],
      [1999,'Bally','Revenge from Mars'],
      [2003,'Stern','The Lord of the Rings'],
      [2018,'Stern','The Beatles'],
      [2023,'Jersey Jack','Elton John (Platinum)']
    ]
  },
  {
    place:'Rotterdam', country:'Netherlands', name:'Dutch Pinball Museum',
    url:'https://dutchpinballmuseum.com/gb/museum/collection/',
    listings:[
      [1949,'Bally','Hot-Rods'],
      [1963,'Gottlieb','Gigi'],
      [1964,'Gottlieb','Bowling Queen'],
      [1965,'Williams','Pretty Baby'],
      [1972,'Bally','Fireball'],
      [1975,'Zaccaria','Red Show'],
      [1978,'Atari','Middle Earth'],
      [1979,'Bally','Dolly Parton'],
      [1979,'Williams','Gorgar'],
      [1989,'Williams','Black Knight 2000'],
      [1992,'Williams','Fish Tales'],
      [1992,'Bally','The Addams Family'],
      [1993,'Bally','Twilight Zone'],
      [1994,'Data East','Guns N’ Roses'],
      [1995,'Capcom','Pinball Magic'],
      [2003,'Stern','Terminator 3']
    ]
  }
];

export const example = collections.flatMap(({place,country,name,url,listings}) =>
  listings.map(([year,maker,title])=>({title,maker,year,place,country,name,url})));
