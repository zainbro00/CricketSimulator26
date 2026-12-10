import { buildFcLeagueBundle, FcRawTeamSpec } from './fcBuilders';

/* ==========================================================================
   5. SOUTH AFRICA — CSA 4-DAY DOMESTIC SERIES (ALL 15: DIV 1 [8] & DIV 2 [7])
   ========================================================================== */
export const FC_SA_SPECS: FcRawTeamSpec[] = [
  // DIVISION 1 (8)
  {
    id: 'SA_LIO', name: 'DP World Lions', short: 'LIO', c1: '#dc2626', c2: '#111827', group: 'DIVISION 1',
    squad: [
      ['Dominic Hendricks', 'OPN', 76, 12, 60], ['Joshua Richards', 'OPN', 74, 12, 62],
      ['Zubayr Hamza', 'MID', 78, 14, 64], 'Temba Bavuma',
      'Ryan Rickelton', ['Mitchell van Buuren', 'MID', 75, 16, 64],
      ['Wiaan Mulder', 'AR', 73, 79, 68], ['Delano Potgieter', 'AR', 68, 76, 66],
      ['Bjorn Fortuin', 'AR', 58, 79, 58], 'Kagiso Rabada',
      ['Codi Yusuf', 'BWL', 24, 80, 26], ['Lutho Sipamla', 'STK', 18, 78, 22],
      ['Kwena Maphaka', 'STK', 18, 79, 20], ['Rassie van der Dussen', 'MID', 79, 14, 68],
      ['Evan Jones', 'BWL', 32, 76, 36]
    ]
  },
  {
    id: 'SA_TIT', name: 'Momentum Titans', short: 'TIT', c1: '#0284c7', c2: '#fbbf24', group: 'DIVISION 1',
    squad: [
      ['Neil Brand', 'OPN', 78, 42, 62], ['Joshua van Heerden', 'OPN', 73, 12, 62],
      'Aiden Markram', ['Dewald Brevis', 'MID', 76, 32, 82],
      ['Sibonelo Makhanya', 'MID', 74, 24, 64], ['Rivaldo Moonsamy', 'MID', 73, 10, 68],
      ['Heinrich Klaasen', 'MID', 78, 10, 82], ['Dayyaan Galiem', 'AR', 66, 78, 64],
      ['Corbin Bosch', 'AR', 65, 80, 66], 'Gerald Coetzee',
      ['Lungi Ngidi', 'STK', 18, 81, 20], ['Junior Dala', 'STK', 20, 77, 22],
      ['Lizaad Williams', 'STK', 20, 79, 22], ['Merrick Brett', 'BWL', 24, 76, 26],
      ['Matthew Boast', 'BWL', 28, 75, 30]
    ]
  },
  {
    id: 'SA_DOL', name: 'Hollywoodbets Dolphins', short: 'DOL', c1: '#15803d', c2: '#facc15', group: 'DIVISION 1',
    squad: [
      ['Sarel Erwee', 'OPN', 78, 12, 62], ['Tshepang Dithole', 'OPN', 72, 12, 62],
      ['Marques Ackerman', 'MID', 78, 20, 68], ['Jason Smith', 'MID', 74, 48, 66],
      ['Khaya Zondo', 'MID', 75, 16, 62], ['Bryce Parsons', 'AR', 71, 68, 66],
      ['Andile Phehlukwayo', 'AR', 64, 77, 68], 'Keshav Maharaj',
      ['Prenelan Subrayen', 'BWL', 34, 80, 36], ['Daryn Dupavillon', 'STK', 18, 79, 20],
      ['Okuhle Cele', 'STK', 18, 77, 20], ['Eathan Bosch', 'BWL', 38, 78, 40],
      ['Ottniel Baartman', 'STK', 18, 79, 20], ['JJ Smuts', 'AR', 71, 68, 68],
      ['Banele Cele', 'MID', 69, 14, 62]
    ]
  },
  {
    id: 'SA_WP', name: 'Western Province', short: 'WPR', c1: '#1d4ed8', c2: '#f8fafc', group: 'DIVISION 1',
    squad: [
      'Tony de Zorzi', ['Eddie Moore', 'OPN', 77, 12, 62],
      ['Daniel Smith', 'OPN', 72, 10, 62], 'David Bedingham',
      'Kyle Verreynne', ['Valentine Kitime', 'MID', 72, 14, 64],
      ['George Linde', 'AR', 66, 80, 70], ['Mihlali Mpongwana', 'AR', 64, 77, 62],
      ['Kyle Simmonds', 'AR', 58, 77, 58], ['Dane Paterson', 'STK', 20, 82, 22],
      'Nandre Burger', ['Beuran Hendricks', 'STK', 20, 78, 22],
      ['Dane Piedt', 'BWL', 28, 79, 30], ['Onke Nyaku', 'AR', 62, 74, 62],
      ['Wesley Bedja', 'BWL', 20, 74, 22]
    ]
  },
  {
    id: 'SA_WAR', name: 'Gbets Warriors', short: 'WAR', c1: '#b91c1c', c2: '#fbbf24', group: 'DIVISION 1',
    squad: [
      ['Matthew Breetzke', 'OPN', 78, 10, 70], ['Jordan Hermann', 'OPN', 76, 12, 66],
      ['Diego Rosier', 'MID', 75, 16, 62], 'Tristan Stubbs',
      ['Sinethemba Qeshile', 'MID', 74, 10, 64], ['Patrick Kruger', 'AR', 68, 76, 68],
      ['Senuran Muthusamy', 'AR', 68, 79, 60], ['Beyers Swanepoel', 'AR', 64, 80, 64],
      'Marco Jansen', 'Anrich Nortje', ['Sisanda Magala', 'BWL', 28, 78, 34],
      ['Glenton Stuurman', 'STK', 18, 78, 20], ['Liam Alder', 'BWL', 24, 75, 26],
      ['JP King', 'MID', 70, 14, 62], ['Siya Simetu', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'SA_NWD', name: 'North West Dragons', short: 'NWD', c1: '#ca8a04', c2: '#15803d', group: 'DIVISION 1',
    squad: [
      ['Lesiba Ngoepe', 'OPN', 75, 14, 64], ['Meeka-eel Prince', 'OPN', 72, 10, 62],
      ['Raynard van Tonder', 'MID', 77, 14, 62], ['Ruan de Swardt', 'AR', 72, 76, 64],
      ['Wihan Lubbe', 'AR', 71, 68, 72], ['Rubin Hermann', 'MID', 74, 10, 68],
      ['Senuran Muthusamy', 'AR', 68, 78, 60], ['Migael Pretorius', 'BWL', 34, 78, 38],
      ['Kerwin Mungroo', 'STK', 18, 76, 20], ['Duan Jansen', 'BWL', 28, 78, 32],
      ['Gideon Peters', 'BWL', 24, 77, 26], ['Caleb Seleka', 'BWL', 24, 75, 26],
      ['Bamanye Xenxe', 'BWL', 22, 74, 24], ['Tiaan van Vuuren', 'AR', 60, 74, 60],
      ['Janneman Malan', 'OPN', 76, 12, 68]
    ]
  },
  {
    id: 'SA_BOL', name: 'Gbets Rocks (Boland)', short: 'BOL', c1: '#991b1b', c2: '#e2e8f0', group: 'DIVISION 1',
    squad: [
      ['Pieter Malan', 'OPN', 80, 14, 58], ['Janneman Malan', 'OPN', 76, 12, 68],
      ['Keegan Petersen', 'MID', 78, 14, 64], ['Clyde Fortuin', 'MID', 72, 10, 62],
      ['Aviwe Mgijima', 'MID', 71, 16, 62], ['Ferisco Adams', 'AR', 64, 77, 64],
      ['Shaun von Berg', 'AR', 60, 78, 60], ['Hardus Viljoen', 'BWL', 26, 80, 30],
      ['Imran Manack', 'BWL', 26, 76, 28], ['Akhona Mnyaka', 'STK', 18, 77, 20],
      ['Glenton Stuurman', 'STK', 18, 78, 20], ['Ayabulela Gqamane', 'AR', 58, 75, 60],
      ['Michael Copeland', 'MID', 70, 14, 62], ['Siyabonga Mahima', 'BWL', 22, 74, 24],
      ['Blayde Capell', 'OPN', 70, 12, 62]
    ]
  },
  {
    id: 'SA_KNI', name: 'Knights', short: 'KNI', c1: '#0f172a', c2: '#38bdf8', group: 'DIVISION 1',
    squad: [
      ['Jacques Snyman', 'OPN', 75, 45, 72], ['Isaac Dikgale', 'OPN', 70, 12, 60],
      ['Gihahn Cloete', 'OPN', 74, 10, 66], ['Patrick Botha', 'AR', 71, 74, 64],
      ['Clayton Bosch', 'MID', 71, 16, 62], ['Pite van Biljon', 'MID', 74, 14, 68],
      ['Aubrey Swanepoel', 'AR', 64, 75, 62], ['Dian Forrester', 'AR', 66, 75, 62],
      ['Aaron Phangiso', 'BWL', 26, 76, 28], ['Malusi Siboto', 'STK', 18, 78, 20],
      ['Tshepo Ntuli', 'BWL', 22, 76, 24], ['Dane Piedt', 'BWL', 28, 78, 30],
      ['Garnett Tarr', 'MID', 70, 10, 62], ['Nhlakanipho Mpungose', 'BWL', 22, 73, 24],
      ['Sithembele Langa', 'STK', 20, 73, 22]
    ]
  },

  // DIVISION 2 (7)
  {
    id: 'SA_SWD', name: 'South Western Districts', short: 'SWD', c1: '#047857', c2: '#fbbf24', group: 'DIVISION 2',
    squad: [
      ['Yaseen Valli', 'OPN', 72, 22, 60], ['Jean du Plessis', 'OPN', 73, 10, 62],
      ['Kelly Smuts', 'MID', 72, 48, 62], ['Matthew Christensen', 'MID', 70, 14, 60],
      ['Jhedli van Briesies', 'MID', 69, 14, 62], ['Heath Richards', 'AR', 64, 72, 62],
      ['Thomas Kaber', 'AR', 60, 74, 60], ['Sintu Majeza', 'BWL', 22, 74, 24],
      ['Hershell America', 'BWL', 20, 73, 22], ['Pheko Moletsane', 'BWL', 24, 72, 26],
      ['Marcelo Piedt', 'STK', 20, 74, 22], ['Andre Malan', 'MID', 73, 14, 62],
      ['Blayde Capell', 'MID', 70, 12, 62], ['Liyabona Malife', 'BWL', 20, 71, 22],
      ['Sean Whitehead', 'BWL', 26, 73, 28]
    ]
  },
  {
    id: 'SA_EAS', name: 'Eastern Storm (Easterns)', short: 'EAS', c1: '#0284c7', c2: '#e2e8f0', group: 'DIVISION 2',
    squad: [
      ['Wesley Marshall', 'OPN', 72, 12, 72], ['Grant Thomson', 'MID', 73, 28, 64],
      ['Duanne Olivier', 'STK', 20, 81, 22], ['Aron Visser', 'OPN', 69, 12, 60],
      ['Mark Pearse', 'MID', 71, 14, 62], ['Danie Rossouw', 'MID', 70, 10, 62],
      ['Amaandeo Mokoena', 'AR', 60, 71, 60], ['Andrew Rasemene', 'BWL', 22, 74, 24],
      ['Martin Khumalo', 'STK', 20, 73, 22], ['Thula Ngcobo', 'BWL', 20, 72, 22],
      ['Divan Posthumus', 'AR', 64, 73, 62], ['Shayne Dadswell', 'MID', 70, 16, 68],
      ['Tumelo Simelane', 'BWL', 22, 72, 24], ['Jesse Albanie', 'MID', 68, 12, 60],
      ['Kabelo Sekhukhune', 'OPN', 70, 12, 62]
    ]
  },
  {
    id: 'SA_NC', name: 'Northern Cape Heat', short: 'NC', c1: '#b45309', c2: '#fef08a', group: 'DIVISION 2',
    squad: [
      ['Jonathan Vandiar', 'OPN', 73, 12, 64], ['Victor Mahlangu', 'OPN', 69, 12, 60],
      ['Ernest Kemm', 'MID', 72, 22, 60], ['CP Klijnhans', 'MID', 71, 10, 62],
      ['Grant Mokoena', 'MID', 70, 14, 62], ['Romano Terblanche', 'AR', 64, 73, 62],
      ['Johan van Dyk', 'BWL', 26, 75, 28], ['Basheeru-Deen Walters', 'STK', 18, 75, 20],
      ['Tshepo Ntuli', 'BWL', 22, 74, 24], ['Zakhele Qwabe', 'BWL', 22, 73, 24],
      ['Benjamin van Rensburg', 'BWL', 20, 72, 22], ['Hanro Swanepoel', 'MID', 68, 14, 60],
      ['Evan Jones', 'AR', 62, 74, 64], ['Modiri Litheko', 'OPN', 68, 12, 60],
      ['Jason Oakes', 'BWL', 22, 72, 24]
    ]
  },
  {
    id: 'SA_BOR', name: 'Border Bears', short: 'BOR', c1: '#7f1d1d', c2: '#f8fafc', group: 'DIVISION 2',
    squad: [
      ['Marco Marais', 'OPN', 74, 14, 74], ['Jason Niemand', 'OPN', 72, 24, 62],
      ['Jerome Bossr', 'MID', 70, 14, 60], ['Mncedisi Malika', 'MID', 69, 10, 62],
      ['Jerry Nqolo', 'AR', 62, 73, 60], ['Thabile Hlatuka', 'AR', 60, 72, 58],
      ['Clayton Bosch', 'AR', 64, 73, 60], ['Phaphama Fojela', 'STK', 18, 74, 20],
      ['Gideon Peters', 'BWL', 24, 75, 26], ['Ntabozuko Nqweniso', 'BWL', 20, 72, 22],
      ['Joshua van Heerden', 'MID', 71, 14, 62], ['Chad Classen', 'BWL', 22, 72, 24],
      ['Christiaan Jonker', 'MID', 72, 14, 70], ['Thozama Ngxoweni', 'STK', 18, 71, 20],
      ['Alindile Mhletywa', 'BWL', 20, 71, 22]
    ]
  },
  {
    id: 'SA_KZNI', name: 'KwaZulu-Natal Inland', short: 'KZNI', c1: '#059669', c2: '#e2e8f0', group: 'DIVISION 2',
    squad: [
      ['Cameron Delport', 'OPN', 74, 28, 78], ['Thamsanqa Kumalo', 'OPN', 70, 12, 62],
      ['Yvan Mitchley', 'MID', 71, 14, 60], ['Malcolm Nofal', 'AR', 72, 68, 62],
      ['Dilivio Ridgaard', 'MID', 70, 10, 62], ['Michael Erlank', 'AR', 71, 68, 62],
      ['Keith Dudgeon', 'AR', 60, 75, 62], ['Kyle Nipper', 'AR', 64, 72, 60],
      ['Mbulelo Budaza', 'STK', 18, 75, 20], ['Kurtlyn Mannikam', 'BWL', 22, 73, 24],
      ['Stefan Tait', 'STK', 18, 74, 20], ['Alindile Mhletywa', 'BWL', 20, 72, 22],
      ['Cameron Shekleton', 'MID', 69, 10, 62], ['Tian Koekemoer', 'OPN', 70, 12, 60],
      ['Smangaliso Nhlebela', 'BWL', 22, 72, 24]
    ]
  },
  {
    id: 'SA_MPU', name: 'Mpumalanga Rhinos', short: 'MPU', c1: '#f97316', c2: '#1e293b', group: 'DIVISION 2',
    squad: [
      ['Yassar Cook', 'OPN', 71, 12, 62], ['Benjamin van Niekerk', 'OPN', 70, 10, 62],
      ['Rubin Hermann', 'MID', 73, 10, 66], ['Alex Kok', 'MID', 70, 14, 62],
      ['Hermann Rolfes', 'MID', 69, 14, 60], ['Jon Hinrichsen', 'AR', 62, 74, 62],
      ['Gregory Mahlokwana', 'BWL', 24, 74, 26], ['Kieran Kenny', 'BWL', 22, 73, 24],
      ['Bamanye Xenxe', 'BWL', 22, 73, 24], ['Thula Ngcobo', 'BWL', 20, 72, 22],
      ['Blake Schraader', 'MID', 68, 12, 60], ['Jurie Snyman', 'AR', 62, 72, 62],
      ['Gareth Dukes', 'STK', 18, 72, 20], ['Akulile Mzini', 'BWL', 20, 71, 22],
      ['Karabo Mogotsi', 'MID', 67, 14, 60]
    ]
  },
  {
    id: 'SA_LIM', name: 'Limpopo Impalas', short: 'LIM', c1: '#16a34a', c2: '#fbbf24', group: 'DIVISION 2',
    squad: [
      ['Ludwig Kaestner', 'OPN', 70, 12, 62], ['Liam Peters', 'OPN', 69, 12, 60],
      ['Sizwe Masondo', 'MID', 70, 10, 62], ['Ruan Haasbroek', 'MID', 72, 10, 64],
      ['Morne Venter', 'AR', 66, 73, 62], ['Daniel van der Merwe', 'MID', 68, 14, 60],
      ['Eldred Hawken', 'STK', 20, 76, 22], ['Don Radebe', 'BWL', 22, 74, 24],
      ['Kgaudise Molefe', 'BWL', 22, 73, 24], ['Heinrich Pieterse', 'BWL', 24, 73, 26],
      ['Sithembele Langa', 'STK', 18, 73, 20], ['Atwell Mokgolobotho', 'BWL', 20, 71, 22],
      ['Thomas Hobson', 'MID', 67, 14, 58], ['Maphekgola Pootona', 'BWL', 22, 72, 24],
      ['Sahil Patel', 'OPN', 68, 12, 60]
    ]
  }
];

/* ==========================================================================
   6. NEW ZEALAND — PLUNKET SHIELD (ALL 6 MAJOR ASSOCIATIONS)
   ========================================================================== */
export const FC_NZ_SPECS: FcRawTeamSpec[] = [
  {
    id: 'NZ_AKL', name: 'Auckland Aces', short: 'AKL', c1: '#1d4ed8', c2: '#e2e8f0',
    squad: [
      ['Sean Solia', 'OPN', 76, 58, 64], ['William O\'Donnell', 'OPN', 74, 12, 64],
      ['Robert O\'Donnell', 'MID', 77, 16, 66], ['Mark Chapman', 'MID', 76, 28, 72],
      ['Cam Fletcher', 'MID', 73, 10, 66], ['Bevon Jacobs', 'MID', 72, 14, 74],
      ['Simon Keene', 'AR', 64, 77, 64], ['Jock McKenzie', 'AR', 64, 76, 66],
      ['Aditya Ashok', 'BWL', 26, 78, 28], ['Lockie Ferguson', 'STK', 20, 81, 24],
      ['Ben Lister', 'STK', 18, 78, 20], ['Danru Ferns', 'BWL', 24, 78, 26],
      ['Louis Delport', 'BWL', 24, 76, 26], ['Siddhesh Dixit', 'MID', 69, 14, 62],
      ['Harjot Johal', 'MID', 68, 12, 60]
    ]
  },
  {
    id: 'NZ_WEL', name: 'Wellington Firebirds', short: 'WEL', c1: '#eab308', c2: '#111827',
    squad: [
      'Devon Conway', ['Tim Robinson', 'OPN', 74, 12, 72],
      'Rachin Ravindra', ['Nick Kelly', 'MID', 77, 18, 66],
      ['Muhammad Abbas', 'AR', 72, 72, 66], 'Tom Blundell',
      ['Jesse Tashkoff', 'MID', 71, 26, 62], ['Nathan Smith', 'AR', 66, 82, 66],
      ['Logan van Beek', 'AR', 64, 80, 66], ['Peter Younghusband', 'BWL', 32, 77, 34],
      ['Ben Sears', 'STK', 18, 82, 20], ['Michael Snedden', 'BWL', 24, 78, 26],
      ['Liam Dudding', 'STK', 20, 77, 22], ['Gareth Severin', 'MID', 71, 14, 62],
      ['Iain McPeake', 'STK', 18, 77, 20]
    ]
  },
  {
    id: 'NZ_CAN', name: 'Canterbury', short: 'CAN', c1: '#b91c1c', c2: '#111827',
    squad: [
      'Tom Latham', ['Chad Bowes', 'OPN', 74, 12, 70],
      ['Henry Nicholls', 'MID', 79, 14, 64], 'Daryl Mitchell',
      ['Cole McConchie', 'AR', 73, 72, 64], 'Mitchell Hay',
      ['Michael Rippon', 'AR', 68, 75, 64], ['Zakary Foulkes', 'AR', 64, 80, 66],
      'Matt Henry', ['Kyle Jamieson', 'BWL', 34, 84, 38],
      'Will O\'Rourke', ['Ish Sodhi', 'BWL', 30, 78, 34],
      ['Fraser Sheat', 'BWL', 24, 77, 26], ['Angus McKenzie', 'STK', 20, 76, 22],
      ['Rhys Mariu', 'OPN', 76, 12, 66]
    ]
  },
  {
    id: 'NZ_ND', name: 'Northern Districts', short: 'ND', c1: '#7f1d1d', c2: '#fbbf24',
    squad: [
      ['Jeet Raval', 'OPN', 78, 14, 62], ['Henry Cooper', 'OPN', 75, 14, 60],
      'Kane Williamson', ['Joe Carter', 'MID', 76, 14, 64],
      ['Bharat Popli', 'MID', 75, 12, 60], ['Tim Seifert', 'MID', 75, 10, 74],
      'Mitchell Santner', ['Brett Hampton', 'AR', 68, 78, 68],
      ['Kristian Clarke', 'AR', 64, 79, 64], 'Tim Southee',
      ['Neil Wagner', 'STK', 24, 83, 28], ['Scott Kuggeleijn', 'BWL', 38, 79, 44],
      ['Matthew Fisher', 'STK', 18, 77, 20], ['Freddy Walker', 'BWL', 24, 75, 26],
      ['Sandeep Patel', 'MID', 70, 14, 62]
    ]
  },
  {
    id: 'NZ_CD', name: 'Central Stags', short: 'CD', c1: '#15803d', c2: '#fef08a',
    squad: [
      'Will Young', ['Greg Hay', 'OPN', 78, 12, 58],
      ['Brad Schmulian', 'MID', 76, 38, 62], ['Dane Cleaver', 'MID', 76, 10, 66],
      ['Tom Bruce', 'MID', 78, 18, 70], ['Josh Clarkson', 'AR', 73, 73, 72],
      ['Doug Bracewell', 'AR', 66, 80, 68], ['Brett Randell', 'BWL', 30, 81, 32],
      ['Blair Tickner', 'STK', 20, 80, 22], 'Ajaz Patel',
      ['Ray Toole', 'STK', 18, 79, 20], ['Joey Field', 'BWL', 24, 76, 26],
      ['Jayden Lennox', 'BWL', 22, 76, 24], ['Curtis Heaphy', 'OPN', 73, 12, 62],
      ['Jack Boyle', 'OPN', 72, 12, 64]
    ]
  },
  {
    id: 'NZ_OTG', name: 'Otago Volts', short: 'OTG', c1: '#1e40af', c2: '#facc15',
    squad: [
      ['Jacob Cumming', 'OPN', 72, 12, 60], ['Thorn Parkes', 'OPN', 73, 14, 62],
      ['Dale Phillips', 'MID', 76, 14, 66], ['Dean Foxcroft', 'AR', 76, 68, 66],
      ['Leo Carter', 'MID', 74, 16, 64], ['Max Chu', 'MID', 73, 10, 64],
      ['Luke Georgeson', 'AR', 68, 76, 62], ['Ben Lockrose', 'AR', 60, 75, 58],
      'Glenn Phillips', ['Jacob Duffy', 'STK', 20, 82, 22],
      ['Andrew Hazeldine', 'STK', 18, 78, 20], ['Travis Muller', 'BWL', 24, 77, 26],
      ['Matthew Bacon', 'BWL', 22, 76, 24], ['Jarrod McKay', 'BWL', 22, 75, 24],
      ['Llew Johnson', 'MID', 71, 14, 66]
    ]
  }
];

/* ==========================================================================
   7. WEST INDIES — WEST INDIES CHAMPIONSHIP (ALL 8 REGIONAL/CWI TEAMS)
   ========================================================================== */
export const FC_WI_SPECS: FcRawTeamSpec[] = [
  {
    id: 'WI_BAR', name: 'Barbados Pride', short: 'BAR', c1: '#1d4ed8', c2: '#fbbf24',
    squad: [
      'Kraigg Brathwaite', ['Zachary McCaskie', 'OPN', 72, 12, 60],
      ['Shayne Moseley', 'OPN', 73, 12, 60], ['Jonathan Drakes', 'MID', 73, 14, 62],
      'Shai Hope', ['Shane Dowrich', 'MID', 74, 10, 62],
      'Roston Chase', 'Jason Holder', ['Raymon Reifer', 'AR', 66, 75, 62],
      'Jomel Warrican', 'Kemar Roach', ['Chemar Holder', 'STK', 18, 78, 20],
      ['Akeem Jordan', 'BWL', 22, 77, 24], ['Jair McAllister', 'STK', 18, 76, 20],
      ['Kevin Wickham', 'MID', 72, 14, 64]
    ]
  },
  {
    id: 'WI_GUY', name: 'Guyana Harpy Eagles', short: 'GUY', c1: '#15803d', c2: '#facc15',
    squad: [
      'Tagenarine Chanderpaul', ['Matthew Nandu', 'OPN', 72, 32, 60],
      ['Kevlon Anderson', 'MID', 74, 14, 64], ['Kemol Savory', 'MID', 72, 10, 62],
      ['Tevin Imlach', 'MID', 73, 10, 62], ['Shimron Hetmyer', 'MID', 76, 10, 78],
      ['Keemo Paul', 'AR', 64, 78, 70], ['Kevin Sinclair', 'AR', 64, 79, 64],
      'Gudakesh Motie', 'Shamar Joseph', ['Nial Smith', 'BWL', 22, 77, 24],
      ['Veerasammy Permaul', 'BWL', 26, 81, 28], ['Ronaldo Alimohamed', 'BWL', 28, 76, 30],
      ['Isai Thorne', 'STK', 18, 76, 20], ['Raymond Perez', 'OPN', 70, 12, 60]
    ]
  },
  {
    id: 'WI_JAM', name: 'Jamaica Scorpions', short: 'JAM', c1: '#eab308', c2: '#111827',
    squad: [
      'John Campbell', ['Kirk McKenzie', 'OPN', 74, 12, 64],
      ['Jermaine Blackwood', 'MID', 78, 20, 68], 'Brandon King',
      ['Abhijai Mansingh', 'AR', 68, 74, 62], ['Romaine Morris', 'MID', 69, 10, 62],
      ['Chadwick Walton', 'MID', 73, 10, 68], ['Carlos Brathwaite', 'AR', 65, 76, 72],
      ['Derval Green', 'AR', 62, 75, 64], ['Marquino Mindley', 'STK', 18, 79, 20],
      ['Ojay Shields', 'STK', 18, 76, 20], ['Gordon Bryan', 'BWL', 20, 76, 22],
      ['Peat Salmon', 'BWL', 26, 75, 28], ['Javelle Glen', 'MID', 69, 24, 62],
      ['Odeane Smith', 'BWL', 32, 75, 42]
    ]
  },
  {
    id: 'WI_LEE', name: 'Leeward Islands Hurricanes', short: 'LEE', c1: '#0284c7', c2: '#f8fafc',
    squad: [
      'Mikyle Louis', ['Kieran Powell', 'OPN', 76, 12, 64],
      'Keacy Carty', ['Jewel Andrew', 'MID', 72, 10, 68],
      ['Jahmar Hamilton', 'MID', 72, 10, 64], ['Justin Greaves', 'AR', 72, 76, 66],
      ['Rahkeem Cornwall', 'AR', 54, 75, 68], ['Hayden Walsh', 'BWL', 28, 76, 30],
      'Alzarri Joseph', ['Jeremiah Louis', 'BWL', 26, 79, 28],
      ['Oshane Thomas', 'STK', 18, 77, 22], ['Colin Archibald', 'BWL', 24, 76, 26],
      ['Daniel Doram', 'BWL', 22, 76, 24], ['Kofi James', 'AR', 66, 74, 64],
      ['Karima Gore', 'MID', 70, 22, 62]
    ]
  },
  {
    id: 'WI_TT', name: 'Trinidad & Tobago Red Force', short: 'T&T', c1: '#dc2626', c2: '#111827',
    squad: [
      ['Vikash Mohan', 'OPN', 72, 14, 60], ['Kamil Pooran', 'OPN', 70, 12, 62],
      ['Darren Bravo', 'MID', 79, 12, 66], ['Jason Mohammed', 'MID', 76, 36, 64],
      ['Amir Jangoo', 'MID', 74, 10, 66], ['Joshua Da Silva', 'MID', 76, 10, 60],
      ['Jyd Goolie', 'MID', 73, 24, 64], ['Yannic Cariah', 'AR', 68, 77, 62],
      ['Bryan Charles', 'BWL', 28, 80, 30], ['Khary Pierre', 'BWL', 30, 79, 32],
      'Jayden Seales', ['Anderson Phillip', 'STK', 18, 80, 20],
      ['Shannon Gabriel', 'STK', 18, 80, 20], ['Terrance Hinds', 'AR', 60, 76, 64],
      ['Tion Webster', 'MID', 70, 32, 68]
    ]
  },
  {
    id: 'WI_WIN', name: 'Windward Islands Volcanoes', short: 'WIN', c1: '#ea580c', c2: '#1e293b',
    squad: [
      ['Jeremy Solozano', 'OPN', 73, 12, 60], ['Kimani Melius', 'OPN', 72, 12, 64],
      'Kavem Hodge', 'Alick Athanaze', ['Sunil Ambris', 'MID', 75, 10, 68],
      ['Tevyn Walcott', 'MID', 70, 10, 62], ['Ryan John', 'AR', 64, 77, 64],
      ['Shamar Springer', 'AR', 64, 77, 66], ['Kenneth Dember', 'BWL', 28, 77, 30],
      ['Shermon Lewis', 'STK', 18, 78, 20], ['Darius Martin', 'STK', 18, 76, 20],
      ['Darel Cyrus', 'BWL', 22, 76, 24], ['Preston McSween', 'BWL', 24, 76, 26],
      ['Stephan Pascal', 'OPN', 70, 12, 64], ['Gilon Tyson', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'WI_CCC', name: 'Combined Campuses & Colleges', short: 'CCC', c1: '#7c3aed', c2: '#fbbf24',
    squad: [
      ['Kieran Powell', 'OPN', 75, 12, 64], ['Damel Evelyn', 'OPN', 70, 12, 60],
      ['Jonathan Carter', 'MID', 74, 24, 66], ['Shamarh Brooks', 'MID', 76, 12, 64],
      ['Demario Richards', 'MID', 69, 10, 62], ['Yannick Ottley', 'AR', 68, 73, 62],
      ['Romario Greaves', 'AR', 62, 74, 60], ['Abhijai Mansingh', 'BWL', 34, 74, 36],
      ['Amari Goodridge', 'BWL', 24, 75, 26], ['Akeem Jordan', 'STK', 20, 76, 22],
      ['Zishan Motara', 'BWL', 22, 74, 24], ['Jediah Blades', 'STK', 18, 74, 20],
      ['Sadique Henry', 'OPN', 68, 12, 60], ['Johann Jeremiah', 'MID', 69, 14, 62],
      ['Chemar Holder', 'STK', 18, 76, 20]
    ]
  },
  {
    id: 'WI_ACA', name: 'West Indies Academy', short: 'WIA', c1: '#831843', c2: '#facc15',
    squad: [
      ['Matthew Nandu', 'OPN', 72, 28, 60], ['Ackeem Auguste', 'OPN', 73, 12, 66],
      ['Teddy Bishop', 'MID', 73, 14, 64], ['Jordan Johnson', 'MID', 72, 14, 66],
      ['Carlon Bowen-Tuckett', 'MID', 69, 10, 62], ['Nyeem Young', 'AR', 64, 75, 66],
      ['Joshua Bishop', 'AR', 60, 78, 60], ['Ashmead Nedd', 'BWL', 24, 76, 26],
      ['Johann Layne', 'BWL', 28, 77, 30], ['McKenny Clarke', 'STK', 18, 76, 20],
      ['Kelvin Pitman', 'STK', 18, 75, 20], ['Ramon Simmonds', 'STK', 18, 76, 20],
      ['Zishan Motara', 'BWL', 22, 73, 24], ['Rivaldo Clarke', 'MID', 69, 10, 62],
      ['Mbeki Joseph', 'OPN', 68, 12, 60]
    ]
  }
];

/* ==========================================================================
   8. SRI LANKA — MAJOR LEAGUE TOURNAMENT (ALL 18 CLUBS: GROUP A [9] & B [9])
   ========================================================================== */
export const FC_SL_SPECS: FcRawTeamSpec[] = [
  // GROUP A (9)
  {
    id: 'SL_SSC', name: 'Sinhalese Sports Club', short: 'SSC', c1: '#1d4ed8', c2: '#fbbf24', group: 'GROUP A',
    squad: [
      'Dimuth Karunaratne', ['Shevon Daniel', 'OPN', 73, 16, 68],
      ['Avishka Fernando', 'OPN', 75, 12, 74], ['Nuwanidu Fernando', 'MID', 76, 24, 66],
      'Charith Asalanka', ['Roshen Silva', 'MID', 76, 14, 60],
      ['Manoj Sarathchandra', 'MID', 72, 10, 62], ['Dasun Shanaka', 'AR', 69, 73, 76],
      'Prabath Jayasuriya', ['Kasun Rajitha', 'STK', 20, 81, 22],
      ['Kalana Perera', 'STK', 18, 77, 20], ['Nisala Tharaka', 'BWL', 32, 77, 34],
      ['Jeffrey Vandersay', 'BWL', 26, 79, 28], ['Krishan Sanjula', 'MID', 71, 10, 62],
      ['Pramod Madushan', 'STK', 20, 78, 22]
    ]
  },
  {
    id: 'SL_NCC', name: 'Nondescripts CC', short: 'NCC', c1: '#dc2626', c2: '#1e3a8a', group: 'GROUP A',
    squad: [
      'Pathum Nissanka', ['Lahiru Udara', 'OPN', 76, 10, 68],
      ['Kamil Mishara', 'OPN', 75, 12, 68], ['Sadeera Samarawickrama', 'MID', 77, 10, 66],
      ['Niroshan Dickwella', 'MID', 76, 10, 72], ['Ahan Wickramasinghe', 'MID', 74, 14, 66],
      'Wanindu Hasaranga', ['Chamika Karunaratne', 'AR', 64, 76, 66],
      'Lahiru Kumara', ['Dushmantha Chameera', 'STK', 18, 81, 22],
      ['Lasith Embuldeniya', 'BWL', 24, 81, 26], ['Ashian Daniel', 'BWL', 24, 76, 26],
      ['Sahan Arachchige', 'AR', 68, 72, 62], ['Mathisha Pathirana', 'STK', 18, 77, 20],
      ['Sampath Nissanka', 'BWL', 22, 75, 24]
    ]
  },
  {
    id: 'SL_TAM', name: 'Tamil Union C&AC', short: 'TAM', c1: '#15803d', c2: '#facc15', group: 'GROUP A',
    squad: [
      ['Navod Paranavithana', 'OPN', 74, 14, 62], ['Sithara Gimhan', 'OPN', 71, 10, 62],
      ['Sadeera Samarawickrama', 'MID', 77, 10, 66], ['Ravindu Fernando', 'MID', 72, 34, 62],
      ['Sahan Nanayakkara', 'MID', 70, 14, 60], ['Kavindu Pathiratne', 'AR', 64, 74, 62],
      ['Dhananjaya de Silva', 'AR', 80, 76, 66], ['Dilum Sudeera', 'BWL', 26, 80, 28],
      ['Shiran Fernando', 'STK', 18, 78, 20], ['Vijayakanth Viyaskanth', 'BWL', 22, 77, 24],
      ['Lahiru Samarakoon', 'BWL', 28, 76, 30], ['Isuru Udana', 'AR', 58, 76, 68],
      ['Sachitha Jayatilake', 'BWL', 24, 75, 26], ['Raveen de Silva', 'MID', 71, 28, 62],
      ['Kamesh Nirmal', 'MID', 70, 14, 62]
    ]
  },
  {
    id: 'SL_COL', name: 'Colts CC', short: 'COL', c1: '#0284c7', c2: '#f8fafc', group: 'GROUP A',
    squad: [
      ['Dhananjaya Lakshan', 'OPN', 74, 62, 64], ['Hashan Dumindu', 'OPN', 72, 14, 60],
      'Angelo Mathews', 'Kusal Janith Perera', 'Dinesh Chandimal',
      ['Dunith Wellalage', 'AR', 69, 80, 62], ['Sangeeth Cooray', 'AR', 72, 66, 62],
      ['Akila Dananjaya', 'BWL', 32, 80, 34], ['Vishad Randika', 'MID', 71, 10, 64],
      ['Udith Madushan', 'STK', 20, 77, 22], ['Kavishka Anjula', 'BWL', 26, 76, 28],
      ['Muditha Lakshan', 'AR', 66, 72, 62], ['Sheran Fonseka', 'BWL', 22, 75, 24],
      ['Jehan Daniel', 'AR', 62, 74, 64], ['Rohan Sanjaya', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'SL_CHI', name: 'Chilaw Marians CC', short: 'CHI', c1: '#7c3aed', c2: '#e2e8f0', group: 'GROUP A',
    squad: [
      ['Lasith Croospulle', 'OPN', 74, 14, 70], ['Kasun Vidura', 'OPN', 71, 14, 62],
      ['Raveen Yasas', 'MID', 72, 18, 62], ['Pulina Tharanga', 'AR', 68, 76, 64],
      ['Kasun Abeyrathne', 'MID', 70, 10, 62], ['Chamindu Wijesinghe', 'AR', 66, 75, 64],
      ['Thikshila de Silva', 'AR', 66, 73, 66], ['Nimesh Vimukthi', 'BWL', 28, 79, 30],
      ['Avindu Theekshana', 'BWL', 22, 75, 24], ['Swapnil Gugale', 'MID', 73, 16, 62],
      ['Lasith Lakshan', 'BWL', 22, 74, 24], ['Chathuranga Kumara', 'STK', 18, 75, 20],
      ['Dasun Seneviratne', 'MID', 69, 14, 60], ['Keshan Wijerathne', 'BWL', 22, 73, 24],
      ['Harsha Cooray', 'OPN', 70, 12, 60]
    ]
  },
  {
    id: 'SL_BAD', name: 'Badureliya SC', short: 'BAD', c1: '#ca8a04', c2: '#1e293b', group: 'GROUP A',
    squad: [
      ['Sandun Weerakkody', 'OPN', 73, 10, 70], ['Dunith Jayatunga', 'OPN', 70, 12, 60],
      ['Alankara Asanka Silva', 'AR', 68, 75, 62], ['Anuk Fernando', 'AR', 64, 74, 62],
      ['Gihan Rupasinghe', 'MID', 71, 14, 62], ['Ranesh Silva', 'MID', 70, 14, 60],
      ['Buddika Sanjeewa', 'BWL', 26, 76, 28], ['Chalana de Silva', 'BWL', 24, 76, 26],
      ['Ruchira Koshitha', 'STK', 18, 74, 20], ['Nirmala Rathnayake', 'BWL', 22, 74, 24],
      ['Parvez Rasool', 'AR', 69, 76, 60], ['Malinda Pushpakumara', 'BWL', 24, 80, 26],
      ['Mithun Jayawickrama', 'BWL', 22, 73, 24], ['Suminda Lakshan', 'MID', 69, 28, 62],
      ['Lahiru Milantha', 'MID', 72, 10, 66]
    ]
  },
  {
    id: 'SL_RAG', name: 'Ragama CC', short: 'RAG', c1: '#0f766e', c2: '#fef08a', group: 'GROUP A',
    squad: [
      ['Nishan Madushka', 'OPN', 79, 10, 64], ['Saminda Fernando', 'OPN', 71, 12, 62],
      ['Janith Liyanage', 'MID', 76, 58, 66], ['Lahiru Thirimanne', 'MID', 78, 12, 60],
      ['Avishka Tharindu', 'MID', 72, 14, 62], ['Dellon Peiris', 'AR', 64, 74, 60],
      ['Sanjula Bandara', 'MID', 71, 14, 62], ['Shashika Dulshan', 'BWL', 26, 78, 28],
      ['Hareen Buddila', 'BWL', 24, 76, 26], ['Binura Fernando', 'STK', 18, 79, 20],
      ['Eshan Malinga', 'STK', 18, 77, 20], ['Nipun Malinga', 'BWL', 22, 75, 24],
      ['Nushal Dharmarathna', 'MID', 69, 14, 60], ['Ranmith Jayasena', 'MID', 70, 12, 62],
      ['Janaka Sampath', 'AR', 62, 72, 60]
    ]
  },
  {
    id: 'SL_BRC', name: 'Burgher RC', short: 'BRC', c1: '#991b1b', c2: '#f8fafc', group: 'GROUP A',
    squad: [
      ['Leo Fransisco', 'OPN', 71, 10, 62], ['Bhanuka Rajapaksa', 'MID', 74, 14, 78],
      ['Dilan Jayalath', 'MID', 73, 14, 62], ['Mirantha Wijewardena', 'MID', 70, 14, 60],
      ['Lahiru Samarakoon', 'AR', 64, 76, 62], ['Dushan Hemantha', 'AR', 66, 77, 64],
      ['Duvindu Tillakaratne', 'BWL', 28, 77, 30], ['Chameera Dissanayake', 'BWL', 22, 74, 24],
      ['Murvin Abinash', 'BWL', 22, 75, 24], ['Mohamed Shiraz', 'STK', 18, 77, 20],
      ['Tiran Baskaran', 'MID', 70, 14, 60], ['Umesh Kasun', 'BWL', 22, 73, 24],
      ['Moditha Ranatunga', 'OPN', 70, 12, 60], ['Danushka Sandaruwan', 'MID', 69, 14, 60],
      ['Malinda Pushpakumara', 'BWL', 24, 79, 26]
    ]
  },
  {
    id: 'SL_KUR', name: 'Kurunegala Youth CC', short: 'KUR', c1: '#059669', c2: '#e2e8f0', group: 'GROUP A',
    squad: [
      ['Gayan Maneeshan', 'OPN', 72, 12, 60], ['Dhanushka Dharmasiri', 'OPN', 70, 14, 60],
      ['Muditha Premadasa', 'MID', 71, 14, 62], ['Asitha Wanninayake', 'MID', 71, 14, 60],
      ['Sanjeewan Priyadharshana', 'MID', 69, 10, 62], ['Sameera Sadamal', 'AR', 64, 74, 60],
      ['Dinushka Malan', 'AR', 62, 73, 60], ['Sakindu Wijerathne', 'BWL', 24, 75, 26],
      ['Aravinda Premaratne', 'BWL', 22, 74, 24], ['Naveen Jagoda', 'STK', 18, 74, 20],
      ['Lahiru Jayaratne', 'BWL', 22, 74, 24], ['Randeera Ranasinghe', 'MID', 68, 16, 60],
      ['Dilshan Kollure', 'MID', 68, 10, 60], ['Dinuka Tennakoon', 'BWL', 22, 72, 24],
      ['Kavindu Ediriweera', 'BWL', 20, 72, 22]
    ]
  },

  // GROUP B (9)
  {
    id: 'SL_CCC', name: 'Colombo CC', short: 'CCC', c1: '#7f1d1d', c2: '#fbbf24', group: 'GROUP B',
    squad: [
      ['Minod Bhanuka', 'OPN', 75, 10, 66], ['Lasith Croospulle', 'OPN', 74, 14, 70],
      'Kamindu Mendis', ['Sonal Dinusha', 'AR', 73, 75, 62],
      ['Pavan Rathnayake', 'MID', 75, 18, 64], ['Anjala Bandara', 'MID', 72, 10, 62],
      ['Chamindu Wijesinghe', 'AR', 66, 76, 64], ['Ashan Priyanjan', 'AR', 73, 68, 64],
      'Asitha Fernando', 'Vishwa Fernando', ['Lakshan Sandakan', 'BWL', 24, 78, 26],
      ['Nishan Peiris', 'BWL', 26, 79, 28], ['Inuka Karannagoda', 'BWL', 22, 75, 24],
      ['Chathuranga de Silva', 'AR', 62, 75, 60], ['Nimesha Gunasinghe', 'OPN', 71, 14, 62]
    ]
  },
  {
    id: 'SL_BLO', name: 'Bloomfield C&AC', short: 'BLO', c1: '#1e3a8a', c2: '#facc15', group: 'GROUP B',
    squad: [
      ['Hasitha Boyagoda', 'OPN', 73, 12, 64], ['Ron Chandraguptha', 'OPN', 74, 12, 60],
      ['Nipun Karunanayake', 'MID', 74, 18, 62], ['Janith Liyanage', 'MID', 76, 56, 66],
      ['Lahiru Madushanka', 'AR', 68, 76, 66], ['Asitha Wanninayake', 'MID', 72, 14, 62],
      ['Jeffrey Vandersay', 'BWL', 26, 79, 28], ['Ravindu Fernando', 'AR', 62, 76, 60],
      ['Sahan Kosala', 'MID', 71, 10, 64], ['Kaveen Bandara', 'OPN', 71, 12, 62],
      ['Dileepa Jayalath', 'BWL', 22, 75, 24], ['Ashen Fernando', 'BWL', 22, 74, 24],
      ['Kaveesha Dulanjana', 'STK', 18, 74, 20], ['Charitha Kumarasinghe', 'MID', 70, 14, 60],
      ['Savin Gunasekara', 'BWL', 22, 73, 24]
    ]
  },
  {
    id: 'SL_MOO', name: 'Moors SC', short: 'MOO', c1: '#16a34a', c2: '#1e293b', group: 'GROUP B',
    squad: [
      ['Pasindu Sooriyabandara', 'OPN', 77, 12, 62], ['Sohan de Livera', 'OPN', 74, 10, 64],
      ['Janishka Perera', 'MID', 72, 14, 62], ['Sadeera Samarawickrama', 'MID', 77, 10, 66],
      ['Ramesh Mendis', 'AR', 70, 80, 64], ['Dinuka Dilshan', 'MID', 71, 14, 62],
      ['Milan Rathnayake', 'AR', 66, 79, 64], ['Theesan Vithushan', 'BWL', 24, 77, 26],
      ['Praveen Jayawickrama', 'BWL', 22, 79, 24], ['Shiran Fernando', 'STK', 18, 77, 20],
      ['Garuka Sanketh', 'STK', 18, 76, 20], ['Mohammed Shamaaz', 'OPN', 70, 12, 62],
      ['Yashodha Lanka', 'MID', 72, 14, 64], ['Tilanga Udeeshana', 'BWL', 22, 74, 24],
      ['Tharindu Kaushal', 'BWL', 24, 76, 26]
    ]
  },
  {
    id: 'SL_POL', name: 'Police SC', short: 'POL', c1: '#1e293b', c2: '#38bdf8', group: 'GROUP B',
    squad: [
      ['Dhanuja Induwara', 'OPN', 72, 12, 62], ['Heshan Dhanushka', 'OPN', 71, 12, 60],
      ['Ashen Bandara', 'MID', 75, 22, 66], ['Chamikara Edirisinghe', 'AR', 62, 76, 60],
      ['Nadeera Balasooriya', 'MID', 71, 14, 60], ['Priyamal Perera', 'MID', 73, 18, 62],
      ['Vishad Randika', 'MID', 70, 10, 62], ['Nalin Priyadarshana', 'BWL', 24, 78, 26],
      ['Charuka Pramod', 'STK', 18, 75, 20], ['Dilum Sudeera', 'BWL', 24, 78, 26],
      ['Supun Madushanka', 'BWL', 22, 74, 24], ['Gitansh Khera', 'MID', 70, 10, 62],
      ['Chathura Randunu', 'BWL', 22, 74, 24], ['Kusal Perera', 'MID', 75, 10, 74],
      ['Malinda Pushpakumara', 'BWL', 24, 79, 26]
    ]
  },
  {
    id: 'SL_ACE', name: 'Ace Capital CC', short: 'ACE', c1: '#0284c7', c2: '#fbbf24', group: 'GROUP B',
    squad: [
      ['Thanuka Dabare', 'OPN', 73, 16, 68], ['Oshada Fernando', 'OPN', 77, 16, 62],
      ['Pawantha Weerasinghe', 'MID', 72, 14, 62], ['Sakuna Liyanage', 'MID', 70, 14, 60],
      ['Lasith Croospulle', 'OPN', 73, 14, 68], ['Sammu Ashan', 'MID', 73, 24, 64],
      ['Roshan Jayatissa', 'BWL', 26, 77, 28], ['Wanuja Sahan', 'AR', 64, 77, 62],
      ['Nimsara Atharagalla', 'STK', 18, 76, 20], ['Sithum Disanayaka', 'BWL', 22, 75, 24],
      ['Ravindu Rathnayake', 'MID', 70, 14, 60], ['Harsha Rajapaksha', 'MID', 70, 10, 62],
      ['Udayawansha Parakrama', 'AR', 62, 72, 60], ['Kavindu Amantha', 'BWL', 22, 73, 24],
      ['Roshan Anuruddha', 'AR', 60, 72, 58]
    ]
  },
  {
    id: 'SL_NEG', name: 'Negombo CC', short: 'NEG', c1: '#0f766e', c2: '#e2e8f0', group: 'GROUP B',
    squad: [
      ['Angelo Jayasinghe', 'OPN', 73, 18, 64], ['Umesh Lakshan', 'OPN', 70, 12, 60],
      ['Pasindu Lakshanka', 'MID', 72, 14, 62], ['Dimuth Sandaruwan', 'MID', 71, 14, 60],
      ['Madhawa Warnapura', 'MID', 72, 20, 60], ['Jatin Saxena', 'AR', 64, 74, 62],
      ['Upul Indrasiri', 'BWL', 24, 77, 26], ['Danushka Sandaruwan', 'BWL', 26, 75, 28],
      ['Nishan Peiris', 'BWL', 26, 78, 28], ['Dilshan Munaweera', 'AR', 68, 66, 72],
      ['Sandaruwan Chinthaka', 'STK', 18, 74, 20], ['Shehan Weerasinghe', 'MID', 69, 10, 62],
      ['Kevin Perera', 'MID', 69, 14, 60], ['Chamod Sandaru', 'BWL', 20, 73, 22],
      ['Amoda Widanapathirana', 'MID', 68, 14, 60]
    ]
  },
  {
    id: 'SL_PAN', name: 'Panadura SC', short: 'PAN', c1: '#dc2626', c2: '#e2e8f0', group: 'GROUP B',
    squad: [
      ['Oshada Fernando', 'OPN', 77, 16, 62], ['Lakshan Rodrigo', 'OPN', 72, 12, 62],
      ['Nimesh Vimukthi', 'AR', 66, 79, 60], ['Sasanka Nirmal', 'MID', 71, 14, 60],
      ['Koshan Danushka', 'AR', 66, 73, 62], ['Irosh Samarasooriya', 'MID', 72, 16, 62],
      ['Roshan Wijenayake', 'MID', 70, 14, 60], ['Vishwa Lahiru', 'BWL', 22, 76, 24],
      ['Kaumal Nanayakkara', 'BWL', 24, 77, 26], ['Dushan Hemantha', 'AR', 66, 77, 64],
      ['Ashen Daniel', 'BWL', 24, 75, 26], ['Raminda Wijesooriya', 'MID', 69, 14, 60],
      ['Pawan De Silva', 'MID', 68, 10, 62], ['Imthiyas Slasa', 'STK', 18, 74, 20],
      ['Nirmal Silva', 'BWL', 20, 73, 22]
    ]
  },
  {
    id: 'SL_NUG', name: 'Nugegoda SWC', short: 'NUG', c1: '#ca8a04', c2: '#0f172a', group: 'GROUP B',
    squad: [
      ['Pathum Kumara', 'OPN', 72, 12, 62], ['Kevin Alwis', 'OPN', 70, 10, 62],
      ['Rumesh Buddhika', 'MID', 73, 18, 62], ['Pramud Hettiwatte', 'MID', 72, 20, 62],
      ['Sahan Arachchige', 'AR', 70, 74, 64], ['Tillakaratne Sampath', 'AR', 68, 74, 66],
      ['Suwath Mendis', 'BWL', 24, 75, 26], ['Sanka Poorna', 'BWL', 22, 74, 24],
      ['Chaminda Bandara', 'STK', 18, 76, 20], ['Dilshan Abeysinghe', 'BWL', 24, 74, 26],
      ['Ranitha Liyanarachchi', 'MID', 69, 14, 60], ['Rahul Gunasekara', 'MID', 68, 14, 60],
      ['Roshan Lakmal', 'BWL', 22, 73, 24], ['Naveen Fernando', 'BWL', 20, 72, 22],
      ['Abhishek Anandakumar', 'MID', 68, 10, 60]
    ]
  },
  {
    id: 'SL_KAN', name: 'Kandy Customs CC', short: 'KAN', c1: '#0369a1', c2: '#fbbf24', group: 'GROUP B',
    squad: [
      ['Sahan Kosala', 'OPN', 72, 10, 64], ['Thaveesha Abhishek', 'OPN', 71, 14, 62],
      ['Rashmika Madushanka', 'MID', 70, 14, 60], ['Imesh Udayanga', 'MID', 71, 16, 62],
      ['Sachithra Perera', 'AR', 64, 75, 60], ['Kaumal Nanayakkara', 'BWL', 24, 76, 26],
      ['Methushan Thilina', 'BWL', 22, 74, 24], ['Umega Chaturanga', 'BWL', 24, 75, 26],
      ['Yohan Maddege', 'BWL', 22, 74, 24], ['Mithun Jayawickrama', 'BWL', 22, 74, 24],
      ['Chanaka Ruwansiri', 'AR', 64, 72, 64], ['Malith Mahela', 'MID', 69, 14, 60],
      ['Hasitha Nirmal', 'MID', 68, 14, 60], ['Nadun Dilshan', 'STK', 18, 72, 20],
      ['Harsha Rajapaksha', 'MID', 69, 10, 62]
    ]
  }
];

/* ==========================================================================
   9. BANGLADESH — NATIONAL CRICKET LEAGUE (ALL 8 DIVISIONAL TEAMS)
   ========================================================================== */
export const FC_BAN_SPECS: FcRawTeamSpec[] = [
  {
    id: 'BAN_DHA', name: 'Dhaka Division', short: 'DHA', c1: '#15803d', c2: '#fbbf24',
    squad: [
      ['Joyraz Sheik', 'OPN', 72, 12, 60], ['Rony Talukdar', 'OPN', 74, 10, 70],
      ['Mahidul Islam Ankon', 'MID', 75, 10, 62], ['Ariful Islam', 'MID', 73, 14, 64],
      ['Shuvagata Hom', 'AR', 70, 74, 64], ['Taibur Rahman', 'AR', 68, 72, 60],
      ['Mosaddek Hossain', 'AR', 72, 70, 66], ['Nazmul Islam Apu', 'BWL', 24, 76, 26],
      ['Sumon Khan', 'STK', 18, 77, 20], ['Ripon Mondol', 'STK', 18, 76, 20],
      ['Salauddin Sakil', 'BWL', 22, 74, 24], ['Saif Hassan', 'OPN', 75, 24, 62],
      ['Ashikur Rahman Shibli', 'OPN', 71, 10, 62], ['Anamul Haque', 'BWL', 22, 74, 24],
      ['Rohanat Doullah Borson', 'BWL', 20, 73, 22]
    ]
  },
  {
    id: 'BAN_DMP', name: 'Dhaka Metropolis', short: 'DMP', c1: '#0284c7', c2: '#f8fafc',
    squad: [
      'Shadman Islam', ['Naim Sheikh', 'OPN', 73, 10, 68],
      ['Marshall Ayub', 'MID', 76, 14, 60], ['Mahmudullah', 'MID', 75, 48, 66],
      ['Shamsur Rahman', 'MID', 73, 12, 64], ['Tahjibul Islam', 'MID', 70, 10, 62],
      ['Aminul Islam Biplob', 'AR', 66, 73, 64], ['Abu Hider Rony', 'BWL', 30, 76, 36],
      'Taskin Ahmed', ['Rakibul Hasan', 'BWL', 28, 77, 30],
      ['Shahidul Islam', 'BWL', 26, 77, 28], ['Maruf Mridha', 'STK', 18, 75, 20],
      ['Aich Mollah', 'MID', 71, 16, 62], ['Aliss Al Islam', 'BWL', 22, 75, 24],
      ['Gazi Tahjibul', 'MID', 69, 10, 60]
    ]
  },
  {
    id: 'BAN_CTG', name: 'Chattogram Division', short: 'CTG', c1: '#b91c1c', c2: '#fbbf24',
    squad: [
      'Mahmudul Hasan Joy', ['Parvez Hossain Emon', 'OPN', 73, 10, 72],
      'Mominul Haque', ['Shahadat Hossain Dipu', 'MID', 75, 14, 62],
      ['Yasir Ali', 'MID', 75, 14, 70], ['Irfan Sukkur', 'MID', 72, 10, 64],
      ['Naeem Hasan', 'BWL', 34, 80, 36], 'Hasan Mahmud',
      ['Mehedi Hasan Rana', 'STK', 18, 76, 20], ['Ifran Hossain', 'STK', 18, 75, 20],
      ['Hasan Murad', 'BWL', 24, 79, 26], ['Sajjadul Haque Ripon', 'MID', 70, 14, 60],
      ['Pinak Ghosh', 'OPN', 70, 12, 60], ['Ahmed Sharif', 'BWL', 22, 74, 24],
      ['Fahad Hossain', 'BWL', 20, 73, 22]
    ]
  },
  {
    id: 'BAN_KHL', name: 'Khulna Division', short: 'KHL', c1: '#ca8a04', c2: '#111827',
    squad: [
      ['Anamul Haque Bijoy', 'OPN', 77, 10, 68], ['Soumya Sarkar', 'OPN', 72, 48, 72],
      ['Amit Majumder', 'MID', 75, 12, 60], 'Mushfiqur Rahim',
      ['Mithun Ali', 'MID', 74, 10, 64], 'Mehidy Hasan Miraz',
      ['Nurul Hasan', 'MID', 74, 10, 68], ['Afif Hossain', 'AR', 72, 58, 70],
      'Mustafizur Rahman', ['Al-Amin Hossain', 'STK', 18, 77, 20],
      ['Tipu Sultan', 'BWL', 24, 76, 26], ['Halim Islam', 'BWL', 22, 75, 24],
      ['Ziaur Rahman', 'AR', 64, 73, 70], ['Sheikh Mahedi Hasan', 'AR', 64, 77, 64],
      ['Nahidul Islam', 'AR', 60, 75, 60]
    ]
  },
  {
    id: 'BAN_RAJ', name: 'Rajshahi Division', short: 'RAJ', c1: '#047857', c2: '#e2e8f0',
    squad: [
      ['Habibur Rahman Sohan', 'OPN', 72, 12, 72], ['Sabbir Hossain', 'OPN', 71, 14, 66],
      'Najmul Hossain Shanto', ['Pritom Kumar', 'MID', 73, 10, 62],
      ['Sunzamul Islam', 'AR', 58, 77, 58], ['Farhad Reza', 'AR', 64, 75, 66],
      ['Sabbir Rahman', 'MID', 71, 24, 70], 'Taijul Islam',
      'Nahid Rana', ['Shohidul Islam', 'BWL', 26, 76, 28], ['Mohor Sheikh', 'STK', 18, 75, 20],
      ['Shafiqul Islam', 'STK', 18, 76, 20], ['Towhid Hridoy', 'MID', 76, 14, 70],
      ['Tanzid Hasan', 'OPN', 73, 10, 72], ['SM Meherob', 'AR', 64, 73, 62]
    ]
  },
  {
    id: 'BAN_RAN', name: 'Rangpur Division', short: 'RAN', c1: '#dc2626', c2: '#fde047',
    squad: [
      'Litton Das', ['Mehedi Maruf', 'OPN', 71, 10, 68],
      ['Naim Islam', 'MID', 76, 36, 62], ['Nasir Hossain', 'AR', 73, 70, 64],
      ['Ariful Haque', 'AR', 71, 68, 68], ['Akbar Ali', 'MID', 74, 10, 68],
      ['Tanbir Hayder', 'AR', 66, 72, 60], ['Mukidul Islam', 'STK', 18, 77, 20],
      ['Rishad Hossain', 'BWL', 34, 78, 44], ['Robiul Haque', 'STK', 18, 76, 20],
      ['Abu Hashim', 'BWL', 24, 75, 26], ['Shohidul Islam', 'BWL', 26, 76, 28],
      ['Chowdhury Md Rizwan', 'OPN', 70, 12, 60], ['Mim Mosaddeak', 'MID', 69, 14, 60],
      ['Abdullah Al Mamun', 'AR', 62, 74, 62]
    ]
  },
  {
    id: 'BAN_SYL', name: 'Sylhet Division', short: 'SYL', c1: '#0369a1', c2: '#fbbf24',
    squad: [
      'Zakir Hasan', ['Toufiq Khan', 'OPN', 71, 12, 64],
      ['Pinak Ghosh', 'OPN', 71, 12, 60], ['Amit Hasan', 'MID', 76, 14, 62],
      'Jaker Ali', ['Asadulla Al Galib', 'MID', 72, 14, 62],
      ['Nabil Samad', 'BWL', 26, 76, 28], 'Khaled Ahmed',
      ['Ebadot Hossain', 'STK', 18, 78, 20], ['Rejaur Rahman Raja', 'STK', 18, 77, 20],
      'Tanzim Hasan Sakib', ['Rahatul Ferdous', 'AR', 60, 74, 58],
      ['Abu Jayed Rahi', 'STK', 18, 77, 20], ['Nasum Ahmed', 'BWL', 28, 76, 32],
      ['Mubin Ahmed Dishan', 'MID', 69, 12, 60]
    ]
  },
  {
    id: 'BAN_BAR', name: 'Barishal Division', short: 'BAR', c1: '#7c3aed', c2: '#f8fafc',
    squad: [
      ['Iftakhar Hossain Ifti', 'OPN', 72, 14, 62], ['Abdul Mazid', 'OPN', 73, 12, 60],
      ['Fazle Mahmud Rabbi', 'MID', 75, 36, 62], ['Salman Hossain Emon', 'MID', 73, 14, 62],
      ['Sohag Gazi', 'AR', 64, 76, 64], ['Moin Khan', 'MID', 71, 16, 62],
      ['Kamrul Islam Rabbi', 'STK', 18, 78, 20], ['Tanvir Islam', 'BWL', 26, 79, 28],
      ['Ruyel Miah', 'STK', 18, 76, 20], ['Mehedi Hasan', 'BWL', 24, 75, 26],
      ['Tawhidul Islam Rasel', 'BWL', 22, 74, 24], ['Nuruzzaman', 'MID', 70, 14, 60],
      ['Mynul Islam', 'AR', 60, 74, 58], ['Tasamul Haque', 'MID', 71, 14, 60],
      ['Shamsul Islam Anik', 'BWL', 20, 72, 22]
    ]
  }
];

/* ==========================================================================
   10. ZIMBABWE — LOGAN CUP (ALL 5 FRANCHISES)
   ========================================================================== */
export const FC_ZIM_SPECS: FcRawTeamSpec[] = [
  {
    id: 'ZIM_EAG', name: 'Mashonaland Eagles', short: 'EAG', c1: '#1d4ed8', c2: '#fbbf24',
    squad: [
      ['Tinashe Kamunhukamwe', 'OPN', 72, 12, 66], ['Chamu Chibhabha', 'OPN', 73, 45, 62],
      ['Nick Welch', 'MID', 75, 14, 66], 'Craig Ervine',
      ['Wessly Madhevere', 'AR', 70, 62, 64], ['Tadiwanashe Marumani', 'MID', 71, 10, 68],
      ['Tony Munyonga', 'MID', 69, 24, 64], ['Tapiwa Mufudza', 'BWL', 26, 75, 28],
      'Richard Ngarava', ['Tanaka Chivanga', 'STK', 18, 75, 20],
      ['Faraz Akram', 'AR', 60, 74, 62], ['Brad Evans', 'BWL', 34, 76, 38],
      ['Kudzai Maunze', 'MID', 68, 14, 60], ['Wallace Mubayiwa', 'BWL', 22, 72, 24],
      ['Rodney Mupfudza', 'OPN', 68, 12, 60]
    ]
  },
  {
    id: 'ZIM_MNT', name: 'Mountaineers', short: 'MNT', c1: '#047857', c2: '#e2e8f0',
    squad: [
      ['Joylord Gumbie', 'OPN', 72, 10, 60], ['Kevin Kasuza', 'OPN', 73, 12, 60],
      ['Peter Moor', 'MID', 73, 10, 64], ['Dion Myers', 'MID', 74, 34, 64],
      ['Timycen Maruma', 'MID', 70, 26, 62], ['Donald Tiripano', 'AR', 64, 75, 60],
      ['Wellington Masakadza', 'BWL', 32, 76, 34], 'Blessing Muzarabani',
      ['Tendai Chatara', 'STK', 18, 77, 20], ['Victor Nyauchi', 'STK', 18, 76, 20],
      ['John Masara', 'BWL', 24, 73, 26], ['Shingirai Masakadza', 'BWL', 28, 74, 32],
      ['Spencer Magodo', 'MID', 69, 14, 60], ['Tony Munyonga', 'MID', 69, 22, 62],
      ['Salman Mirza', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'ZIM_RHI', name: 'Mid West Rhinos', short: 'RHI', c1: '#ca8a04', c2: '#111827',
    squad: [
      ['Takudzwanashe Kaitano', 'OPN', 73, 12, 60], ['Ben Curran', 'OPN', 76, 12, 64],
      ['Antum Naqvi', 'AR', 78, 73, 68], ['Tarisai Musakanda', 'MID', 72, 14, 64],
      ['Prince Masvaure', 'OPN', 72, 36, 58], ['Ryan Burl', 'AR', 71, 66, 70],
      ['Brandon Mavuta', 'AR', 58, 75, 58], ['Carl Mumba', 'STK', 20, 75, 22],
      ['Trevor Gwandu', 'STK', 18, 75, 20], ['Michael Chinouya', 'BWL', 22, 74, 24],
      ['Manson Chikowero', 'BWL', 22, 72, 24], ['Nyasha Mayavo', 'MID', 68, 10, 62],
      ['Kudakwashe Macheka', 'BWL', 22, 72, 24], ['Wallace Mubayiwa', 'BWL', 22, 72, 24],
      ['Jono Campbell', 'MID', 71, 20, 62]
    ]
  },
  {
    id: 'ZIM_ROC', name: 'Southern Rocks', short: 'ROC', c1: '#b91c1c', c2: '#fbbf24',
    squad: [
      ['Brian Bennett', 'OPN', 76, 56, 70], ['Tafadzwa Tsiga', 'OPN', 70, 10, 60],
      ['Jonathan Campbell', 'MID', 72, 36, 62], 'Sikandar Raza',
      ['Innocent Kaia', 'OPN', 73, 14, 64], ['Roy Kaia', 'AR', 70, 66, 60],
      ['Richmond Mutumbami', 'MID', 71, 10, 64], ['William Mashinge', 'AR', 62, 74, 62],
      ['Newman Nyamhuri', 'BWL', 22, 75, 24], ['Tendai Chisoro', 'BWL', 30, 75, 34],
      ['Dylan Hondo', 'BWL', 22, 73, 24], ['Cuthbert Musoko', 'STK', 18, 73, 20],
      ['Jalil Khan', 'MID', 69, 14, 60], ['Priviledge Chesa', 'BWL', 22, 72, 24],
      ['Cephas Zhuwao', 'OPN', 69, 14, 74]
    ]
  },
  {
    id: 'ZIM_TUS', name: 'Matabeleland Tuskers', short: 'TUS', c1: '#1e3a8a', c2: '#e2e8f0',
    squad: [
      ['Brian Chari', 'OPN', 71, 14, 60], ['Nkosana Mpofu', 'OPN', 70, 14, 60],
      'Sean Williams', ['Clive Madande', 'MID', 72, 10, 64],
      ['Milton Shumba', 'MID', 72, 48, 64], ['Luke Jongwe', 'AR', 62, 75, 66],
      ['Ainsley Ndlovu', 'BWL', 28, 75, 30], ['Ernest Masuku', 'BWL', 24, 76, 26],
      ['Nkosilathi Nungu', 'STK', 18, 74, 20], ['Charlton Tshuma', 'STK', 18, 74, 20],
      ['Sheunopa Musekwa', 'BWL', 22, 73, 24], ['Mgcini Dube', 'AR', 60, 72, 60],
      ['Alvin Chiradza', 'MID', 68, 14, 60], ['Cunningham Ncube', 'MID', 68, 10, 60],
      ['Tanunurwa Makoni', 'OPN', 69, 12, 60]
    ]
  }
];

/* ==========================================================================
   11. AFGHANISTAN — AHMAD SHAH ABDALI 4-DAY TOURNAMENT (ALL 6 REGIONS)
   ========================================================================== */
export const FC_AFG_SPECS: FcRawTeamSpec[] = [
  {
    id: 'AFG_AMO', name: 'Amo Region', short: 'AMO', c1: '#1d4ed8', c2: '#fbbf24',
    squad: [
      'Abdul Malik', ['Zubaid Akbari', 'OPN', 69, 52, 64],
      ['Ijaz Ahmad Mehri', 'MID', 69, 14, 60], 'Darwish Rasooli',
      ['Sharafuddin Ashraf', 'AR', 64, 75, 62], ['Afsar Zazai', 'MID', 68, 10, 60],
      ['Kamil Kakar', 'BWL', 24, 74, 26], ['Zahir Khan', 'BWL', 22, 76, 24],
      ['Yamin Ahmadzai', 'STK', 24, 77, 26], ['Abdul Wasi', 'AR', 60, 74, 58],
      ['Mohammad Saleem', 'STK', 20, 75, 22], ['Hayatullah Nasiri', 'MID', 67, 14, 60],
      ['Allah Mohammad Ghazanfar', 'BWL', 26, 76, 28], ['Qais Ahmad', 'BWL', 28, 75, 30],
      ['Asadullah Matani', 'BWL', 20, 72, 22]
    ]
  },
  {
    id: 'AFG_BEA', name: 'Band-e-Amir Region', short: 'BEA', c1: '#0284c7', c2: '#e2e8f0',
    squad: [
      ['Riaz Hassan', 'OPN', 72, 12, 60], ['Sediqullah Atal', 'OPN', 73, 14, 66],
      'Hashmatullah Shahidi', ['Bahar Shinwari', 'MID', 71, 14, 60],
      'Ikram Alikhil', ['Karim Janat', 'AR', 64, 74, 64],
      ['Nijat Masood', 'STK', 20, 77, 22], ['Amir Hamza Hotak', 'BWL', 26, 78, 28],
      ['Khalil Ahmad', 'BWL', 22, 74, 24], ['Bilal Sami', 'STK', 22, 75, 24],
      ['Islam Zazai', 'MID', 68, 14, 60], ['Shamsurrahman', 'AR', 62, 73, 60],
      ['Mohammadullah Logari', 'BWL', 22, 73, 24], ['Arab Gul', 'BWL', 24, 74, 26],
      ['Noor Ahmad', 'BWL', 24, 77, 28]
    ]
  },
  {
    id: 'AFG_BOO', name: 'Boost Region', short: 'BOO', c1: '#b91c1c', c2: '#fef08a',
    squad: [
      ['Imran Mir', 'OPN', 71, 12, 62], ['Hazratullah Zazai', 'OPN', 66, 12, 76],
      'Rahmat Shah', ['Najibullah Zadran', 'MID', 68, 14, 68],
      ['Ijaz Ahmadzai', 'MID', 69, 48, 62], ['Gulbadin Naib', 'AR', 66, 72, 66],
      ['Zia-ur-Rehman', 'BWL', 28, 77, 30], ['Faridoon Dawoodzai', 'BWL', 22, 74, 24],
      ['Fareed Ahmad', 'STK', 18, 75, 20], ['Abdullah Ahmadzai', 'STK', 20, 74, 22],
      ['Bashir Ahmad', 'BWL', 22, 73, 24], ['Masood Gurbaz', 'MID', 68, 10, 62],
      ['Nasir Jamal', 'MID', 72, 14, 60], ['Mohammad Yunus', 'BWL', 22, 72, 24],
      ['Wafiullah Tarakhil', 'MID', 69, 14, 62]
    ]
  },
  {
    id: 'AFG_MIS', name: 'Mis Ainak Region', short: 'MIS', c1: '#15803d', c2: '#fbbf24',
    squad: [
      'Ibrahim Zadran', ['Hassan Eisakhil', 'OPN', 70, 12, 64],
      ['Bahir Shah', 'MID', 75, 16, 60], ['Shahidullah Kamal', 'AR', 71, 72, 62],
      ['Afsar Zazai', 'MID', 69, 10, 60], 'Mohammad Nabi',
      ['Nangeyalia Kharote', 'AR', 64, 76, 60], 'Mujeeb Ur Rahman',
      ['Naveen-ul-Haq', 'STK', 20, 74, 22], ['Ziaur Rahman Sharifi', 'BWL', 28, 76, 30],
      ['Khalil Gurbaz', 'BWL', 22, 75, 24], ['Ibrahim Abdulrahimzai', 'STK', 18, 74, 20],
      ['Naveed Zadran', 'BWL', 24, 77, 26], ['Sohail Khan Zurmati', 'MID', 69, 14, 60],
      ['Barkatullah Ibrahimzai', 'OPN', 68, 12, 60]
    ]
  },
  {
    id: 'AFG_SPE', name: 'Speen Ghar Region', short: 'SPE', c1: '#ca8a04', c2: '#1e293b',
    squad: [
      'Rahmanullah Gurbaz', ['Shabikullah', 'OPN', 69, 12, 60],
      ['Ishaq Rahimi', 'MID', 70, 10, 62], ['Samiullah Shinwari', 'AR', 71, 72, 64],
      ['Azmatullah Omarzai', 'AR', 72, 77, 68], ['Mohammad Ishaq', 'MID', 70, 10, 64],
      'Rashid Khan', ['Tahir Adil', 'BWL', 24, 74, 26],
      ['Iftikhar Ahmad', 'BWL', 22, 74, 24], 'Fazalhaq Farooqi',
      ['Ismat Alam', 'AR', 66, 74, 62], ['Batin Shah', 'MID', 70, 14, 60],
      ['Aftab Alam', 'STK', 18, 74, 20], ['Zia-ul-Haq', 'BWL', 22, 73, 24],
      ['Jalaludin Niazi', 'BWL', 20, 72, 22]
    ]
  },
  {
    id: 'AFG_PAM', name: 'Pamir Legends', short: 'PAM', c1: '#7c3aed', c2: '#e2e8f0',
    squad: [
      ['Noor-ul-Rahman', 'OPN', 70, 12, 62], ['Khaibar Wali', 'OPN', 69, 12, 60],
      ['Javed Ahmadi', 'MID', 71, 38, 64], ['Usman Ghani', 'MID', 71, 12, 66],
      ['Munir Ahmad Kakar', 'MID', 70, 10, 62], ['Nisar Wahdat', 'MID', 69, 14, 60],
      ['Sayed Shirzad', 'STK', 18, 76, 20], ['Rokhan Barakzai', 'BWL', 24, 75, 26],
      ['Dawlat Zadran', 'STK', 22, 75, 26], ['Shapoor Zadran', 'STK', 18, 74, 20],
      ['Nijat Masood', 'BWL', 22, 76, 24], ['Wasim Akram', 'BWL', 24, 74, 26],
      ['Numan Shah', 'MID', 68, 10, 60], ['Tariq Stanikzai', 'AR', 62, 72, 60],
      ['Zahidullah Salimi', 'BWL', 22, 72, 24]
    ]
  }
];

/* ==========================================================================
   12. IRELAND — INTER-PROVINCIAL CHAMPIONSHIP (ALL 4 PROVINCIAL UNIONS)
   ========================================================================== */
export const FC_IRE_SPECS: FcRawTeamSpec[] = [
  {
    id: 'IRE_LEI', name: 'Leinster Lightning', short: 'LEI', c1: '#1d4ed8', c2: '#f8fafc',
    squad: [
      'Andy Balbirnie', ['Tim Tector', 'OPN', 72, 14, 66],
      'Harry Tector', 'Lorcan Tucker', 'George Dockrell',
      ['Fionn Hand', 'AR', 62, 74, 66], ['Simi Singh', 'AR', 66, 76, 60],
      'Barry McCarthy', 'Josh Little', ['Gavin Hoey', 'BWL', 26, 75, 28],
      ['Liam McCarthy', 'STK', 20, 75, 22], ['Christopher De Freitas', 'MID', 69, 14, 62],
      ['Seamus Lynch', 'MID', 68, 10, 64], ['David Delany', 'STK', 18, 74, 20],
      ['John Anderson', 'MID', 71, 18, 60]
    ]
  },
  {
    id: 'IRE_NOR', name: 'Northern Knights', short: 'NKN', c1: '#ca8a04', c2: '#111827',
    squad: [
      'Paul Stirling', ['James McCollum', 'OPN', 74, 12, 60],
      ['Cade Carmichael', 'MID', 73, 14, 62], ['Neil Rock', 'MID', 71, 10, 66],
      ['Ruhan Pretorius', 'AR', 68, 74, 64], 'Mark Adair',
      ['Morgan Topping', 'MID', 71, 14, 62], ['Tom Mayes', 'BWL', 26, 76, 28],
      'Matthew Humphreys', ['Theo van Woerkom', 'BWL', 24, 75, 26],
      ['Tyron Koen', 'BWL', 24, 74, 26], ['Ben Calitz', 'MID', 69, 10, 62],
      ['Jordan Neill', 'AR', 64, 73, 62], ['Matthew Foster', 'STK', 18, 75, 20],
      ['Ross Adair', 'OPN', 70, 12, 74]
    ]
  },
  {
    id: 'IRE_NWW', name: 'North West Warriors', short: 'NWW', c1: '#15803d', c2: '#e2e8f0',
    squad: [
      ['Stephen Doheny', 'OPN', 74, 10, 66], ['Cameron Melly', 'OPN', 70, 12, 60],
      ['Shane Getkate', 'MID', 71, 56, 66], ['Andy McBrine', 'AR', 68, 79, 60],
      ['William McClintock', 'MID', 69, 18, 68], ['Scott Macbeth', 'AR', 64, 74, 62],
      ['Jared Wilson', 'AR', 62, 74, 62], 'Craig Young',
      ['Graham Hume', 'BWL', 34, 78, 36], ['Trent McKeegan', 'BWL', 22, 73, 24],
      ['Ryan Macbeth', 'BWL', 24, 74, 26], ['Tommy Orr', 'MID', 68, 14, 60],
      ['Conor Olphert', 'STK', 18, 74, 20], ['Liam Doherty', 'AR', 60, 72, 58],
      ['Gavin Roulston', 'OPN', 69, 12, 60]
    ]
  },
  {
    id: 'IRE_MUN', name: 'Munster Reds', short: 'MUN', c1: '#b91c1c', c2: '#fbbf24',
    squad: [
      ['PJ Moor', 'OPN', 74, 10, 64], ['Murray Commins', 'OPN', 73, 12, 62],
      ['Curtis Campher', 'AR', 74, 77, 66], ['Gareth Delany', 'AR', 70, 74, 68],
      ['Tyrone Kane', 'AR', 64, 76, 64], ['Liam McCarthy', 'BWL', 24, 75, 26],
      ['Josh Manley', 'STK', 18, 75, 20], ['Mike Frost', 'BWL', 24, 75, 26],
      ['Matthew Ford', 'MID', 71, 14, 64], ['Alistair Frost', 'AR', 64, 73, 62],
      ['Brandon Kruger', 'AR', 64, 72, 60], ['Kian Hilton', 'MID', 69, 10, 62],
      ['Byron McDonough', 'BWL', 22, 73, 24], ['Ben White', 'BWL', 20, 75, 22],
      ['Suliman Safi', 'MID', 69, 14, 62]
    ]
  }
];

export const FC_SA_BUNDLE = buildFcLeagueBundle('fc_sa', 'SA', FC_SA_SPECS);
export const FC_NZ_BUNDLE = buildFcLeagueBundle('fc_nz', 'NZ', FC_NZ_SPECS);
export const FC_WI_BUNDLE = buildFcLeagueBundle('fc_wi', 'WI', FC_WI_SPECS);
export const FC_SL_BUNDLE = buildFcLeagueBundle('fc_sl', 'SL', FC_SL_SPECS);
export const FC_BAN_BUNDLE = buildFcLeagueBundle('fc_ban', 'BAN', FC_BAN_SPECS);
export const FC_ZIM_BUNDLE = buildFcLeagueBundle('fc_zim', 'ZIM', FC_ZIM_SPECS);
export const FC_AFG_BUNDLE = buildFcLeagueBundle('fc_afg', 'AFG', FC_AFG_SPECS);
export const FC_IRE_BUNDLE = buildFcLeagueBundle('fc_ire', 'IRE', FC_IRE_SPECS);
