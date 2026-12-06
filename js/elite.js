const ELITE = {
 "units": [
  {
   "id": "e_titan",
   "key": "titan",
   "img": "img/elite/titan.jpg",
   "name": {
    "cs": "Titán",
    "en": "Titan"
   },
   "full": {
    "cs": "Supertank Titán",
    "en": "Titan Super Tank"
   },
   "cls": {
    "cs": "Supertank",
    "en": "Super tank"
   },
   "hl": {
    "cs": "Nejtěžší pancíř ve hře",
    "en": "Heaviest armour in the game"
   },
   "price": {
    "CZK": "149.00",
    "EUR": "5.99"
   },
   "atk": 33,
   "df": 24,
   "hp": 210,
   "rng": null,
   "vs": {
    "name": {
     "cs": "Hlavní bojový tank",
     "en": "Main battle tank"
    },
    "atk": 24,
    "df": 16,
    "hp": 150,
    "rng": null
   },
   "role": {
    "cs": "Elitní supertank: nejtěžší pancíř a největší kanón ve hře, rozdrtí jakoukoli frontu.",
    "en": "An elite super-tank: the heaviest armor and biggest gun in the game, it crushes any front."
   },
   "desc": {
    "cs": "Bezosádková věž, 140mm kanón a aktivní ochrana. Zdraví 210, útok 33 a obrana 24: víc než kterýkoli běžný tank. Pásový podvozek.",
    "en": "An unmanned turret, a 140 mm gun and active protection. Health 210, attack 33 and defense 24: more than any regular tank. Tracked."
   },
   "tip": {
    "cs": "Elitní jednotka z obchodu: nepotřebuje výzkum a státy řízené počítačem ji nikdy nedostanou. Chraňte ji před stíhači tanků.",
    "en": "An elite shop unit: needs no research and computer-controlled states never get it. Guard it from tank destroyers."
   },
   "train": {
    "bld": {
     "cs": "Zbrojovka",
     "en": "Arms factory"
    },
    "days": 14,
    "cost": {
     "money": 380,
     "metal": 52,
     "oil": 10,
     "electronics": 10,
     "manpower": 5
    }
   }
  },
  {
   "id": "e_phoenix",
   "key": "phoenix",
   "img": "img/elite/phoenix.jpg",
   "name": {
    "cs": "Fénix",
    "en": "Phoenix"
   },
   "full": {
    "cs": "Stíhačka Fénix",
    "en": "Phoenix Fighter"
   },
   "cls": {
    "cs": "Stíhačka 6. generace",
    "en": "6th-gen fighter"
   },
   "hl": {
    "cs": "Vládne obloze",
    "en": "Rules the sky"
   },
   "price": {
    "CZK": "199.00",
    "EUR": "7.99"
   },
   "atk": 29,
   "df": 23,
   "hp": 120,
   "rng": 950,
   "vs": {
    "name": {
     "cs": "Stealth stíhačka",
     "en": "Stealth fighter"
    },
    "atk": 21,
    "df": 17,
    "hp": 95,
    "rng": 750
   },
   "role": {
    "cs": "Elitní stíhačka 6. generace: ovládne oblohu a sestřelí i neviditelné stroje.",
    "en": "An elite 6th-generation fighter: owns the sky and shoots down even invisible aircraft."
   },
   "desc": {
    "cs": "Bez ocasních ploch, rychlost 150 a dosah 950 km. Útok 29 a obrana 23: nejsilnější stroj na obloze. Jako každý stíhač chrání pozemní vojska před nálety.",
    "en": "Tailless design, speed 150 and range 950 km. Attack 29 and defense 23: the strongest machine in the sky. Like any fighter, it shields ground troops from air raids."
   },
   "tip": {
    "cs": "Elitní jednotka z obchodu. Drží vzdušnou převahu nad frontou a krytím bombardérů; cvičí se na Letišti.",
    "en": "An elite shop unit. Holds air superiority over the front and covers bombers; trained at an Airfield."
   },
   "train": {
    "bld": {
     "cs": "Letiště",
     "en": "Airfield"
    },
    "days": 16,
    "cost": {
     "money": 560,
     "metal": 38,
     "oil": 7,
     "electronics": 24,
     "manpower": 2
    }
   }
  },
  {
   "id": "e_harpy",
   "key": "harpy",
   "img": "img/elite/harpy.jpg",
   "name": {
    "cs": "Harpyje",
    "en": "Harpy"
   },
   "full": {
    "cs": "Vrtulník Harpyje",
    "en": "Harpy Gunship"
   },
   "cls": {
    "cs": "Bitevní vrtulník",
    "en": "Attack helicopter"
   },
   "hl": {
    "cs": "Rychlý lovec tanků",
    "en": "Fast tank hunter"
   },
   "price": {
    "CZK": "129.00",
    "EUR": "4.99"
   },
   "atk": 21,
   "df": 12,
   "hp": 100,
   "rng": 540,
   "vs": {
    "name": {
     "cs": "Bitevní vrtulník",
     "en": "Attack helicopter"
    },
    "atk": 12,
    "df": 6,
    "hp": 70,
    "rng": 350
   },
   "role": {
    "cs": "Elitní bitevní vrtulník: dvakrát rychlejší než běžný, lovec tanků a pěchoty.",
    "en": "An elite attack helicopter: twice as fast as a regular one, a hunter of tanks and infantry."
   },
   "desc": {
    "cs": "Dva protiběžné rotory a tlačná vrtule: rychlost 115 a dosah 540 km. Útok 21, zdraví 100. Na rozdíl od běžných vrtulníků nemá slabinu proti stíhačkám (×1 místo ×0,5).",
    "en": "Two counter-rotating rotors and a pusher propeller: speed 115, range 540 km. Attack 21, health 100. Unlike regular helicopters it has no weakness against fighters (×1 instead of ×0.5)."
   },
   "tip": {
    "cs": "Elitní jednotka z obchodu. Rychlé zásahy na pohybující se kolony; cvičí se na Letišti.",
    "en": "An elite shop unit. Fast strikes on moving columns; trained at an Airfield."
   },
   "train": {
    "bld": {
     "cs": "Letiště",
     "en": "Airfield"
    },
    "days": 12,
    "cost": {
     "money": 300,
     "metal": 26,
     "oil": 5,
     "electronics": 9,
     "manpower": 2
    }
   }
  },
  {
   "id": "e_vulkan",
   "key": "vulkan",
   "img": "img/elite/vulkan.jpg",
   "name": {
    "cs": "Vulkán",
    "en": "Vulcan"
   },
   "full": {
    "cs": "Raketový komplet Vulkán",
    "en": "Vulcan Missile System"
   },
   "cls": {
    "cs": "Raketový komplet",
    "en": "Missile system"
   },
   "hl": {
    "cs": "Nejsilnější úder na zemi",
    "en": "Strongest ground strike"
   },
   "price": {
    "CZK": "169.00",
    "EUR": "6.99"
   },
   "atk": 36,
   "df": 7,
   "hp": 95,
   "rng": null,
   "vs": {
    "name": {
     "cs": "Salvový raketomet",
     "en": "Rocket launcher"
    },
    "atk": 24,
    "df": 2,
    "hp": 55,
    "rng": null
   },
   "role": {
    "cs": "Elitní hypersonické rakety: zničí obranu i dělostřelectvo dřív, než stihne odpovědět.",
    "en": "Elite hypersonic missiles: destroy defenses and artillery before they can reply."
   },
   "desc": {
    "cs": "Desetikolový podvozek, útok 36, ale obrana jen 7 a o 15 % větší ztráty. Ničí cokoli na dohled fronty; kolový podvozek je pomalý v lese a horách.",
    "en": "A ten-wheeled chassis, attack 36, but only 7 defense and 15% heavier losses. Destroys anything within reach of the front; the wheels are slow in forests and mountains."
   },
   "tip": {
    "cs": "Elitní jednotka z obchodu. Používejte ji jako dělostřelectvo a vždy ji kryjte.",
    "en": "An elite shop unit. Use it like artillery and always cover it."
   },
   "train": {
    "bld": {
     "cs": "Zbrojovka",
     "en": "Arms factory"
    },
    "days": 12,
    "cost": {
     "money": 330,
     "metal": 34,
     "oil": 4,
     "electronics": 10,
     "manpower": 4
    }
   }
  },
  {
   "id": "e_poseidon",
   "key": "poseidon",
   "img": "img/elite/poseidon.jpg",
   "name": {
    "cs": "Poseidon",
    "en": "Poseidon"
   },
   "full": {
    "cs": "Torpédoborec Poseidon",
    "en": "Poseidon Destroyer"
   },
   "cls": {
    "cs": "Stealth torpédoborec",
    "en": "Stealth destroyer"
   },
   "hl": {
    "cs": "Railgun a 80 sil",
    "en": "Railgun and 80 cells"
   },
   "price": {
    "CZK": "229.00",
    "EUR": "8.99"
   },
   "atk": 32,
   "df": 24,
   "hp": 280,
   "rng": null,
   "vs": {
    "name": {
     "cs": "Křižník",
     "en": "Cruiser"
    },
    "atk": 21,
    "df": 16,
    "hp": 190,
    "rng": null
   },
   "role": {
    "cs": "Elitní stealth torpédoborec s railgunem: rozhodne každou námořní bitvu.",
    "en": "An elite stealth destroyer with a railgun: decides every naval battle."
   },
   "desc": {
    "cs": "Elektromagnetický railgun a 80 odpalovacích sil. Zdraví 280, útok 32 a obrana 24: útok i obrana jsou vyšší než u kterékoli běžné lodi. Cvičí se v přístavu.",
    "en": "An electromagnetic railgun and 80 launch silos. Health 280, attack 32 and defense 24: attack and defense are higher than on any regular ship. Trained in a port."
   },
   "tip": {
    "cs": "Elitní jednotka z obchodu. Hlavní loď flotily; potřebuje jen doprovod proti ponorkám.",
    "en": "An elite shop unit. The flagship of a fleet; it only needs an escort against submarines."
   },
   "train": {
    "bld": {
     "cs": "Přístav",
     "en": "Port"
    },
    "days": 20,
    "cost": {
     "money": 720,
     "metal": 110,
     "oil": 18,
     "electronics": 22,
     "manpower": 6
    }
   }
  }
 ],
 "bundle": {
  "CZK": "599.00",
  "EUR": "23.99"
 }
};
