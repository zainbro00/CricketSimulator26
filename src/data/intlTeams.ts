export type PlayerRole = 'OPN' | 'MID' | 'AR' | 'BWL' | 'STK';

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  bat: number;
  bowl: number;
  pwr: number;
}

// [name, role, t20Bat, t20Bowl, t20Pwr, testBat, testBowl, testPwr]
export type RawPlayerTuple = [string, PlayerRole, number, number, number, number, number, number];

export interface RawTeamDef {
  id: string;
  name: string;
  short: string;
  c1: string;
  c2: string;
  t20XI: string[];
  t20Bench: string[];
  testXI: string[];
  testBench: string[];
  p: RawPlayerTuple[];
}

export interface IntlTeam {
  id: string;
  name: string;
  short: string;
  c1: string;
  c2: string;
  t20XI: string[];
  t20Bench: string[];
  testXI: string[];
  testBench: string[];
  players: Player[];
  testPlayers: Player[];
}

export const INTL_RAW: Record<string, RawTeamDef> = {
  AFG: {
    id: 'AFG',
    name: 'Afghanistan',
    short: 'AFG',
    c1: '#1d4ed8',
    c2: '#dc2626',
    t20XI: [
      'Rahmanullah Gurbaz', 'Ibrahim Zadran', 'Sediqullah Atal', 'Darwish Rasooli', 'Gulbadin Naib',
      'Azmatullah Omarzai', 'Mohammad Nabi', 'Rashid Khan', 'Mujeeb Ur Rahman', 'Noor Ahmad', 'Fazalhaq Farooqi'
    ],
    t20Bench: [
      'Shahidullah Kamal', 'Mohammad Ishaq', 'Ziaur Rahman Sharifi', 'Abdullah Ahmadzai'
    ],
    testXI: [
      'Abdul Malik', 'Sediqullah Atal', 'Rahmat Shah', 'Hashmatullah Shahidi', 'Ikram Alikhil',
      'Azmatullah Omarzai', 'Shahidullah Kamal', 'Nangeyalia Kharote', 'Zia-ur-Rehman', 'Yamin Ahmadzai', 'Bilal Sami'
    ],
    testBench: [
      'Ibrahim Zadran', 'Bahir Shah', 'AM Ghazanfar', 'Mohammad Saleem'
    ],
    p: [
      ['Rahmanullah Gurbaz', 'OPN', 86, 10, 90, 70, 10, 72],
      ['Ibrahim Zadran', 'OPN', 83, 15, 76, 74, 14, 64],
      ['Sediqullah Atal', 'MID', 80, 15, 79, 69, 14, 63],
      ['Darwish Rasooli', 'MID', 75, 15, 77, 65, 14, 61],
      ['Najibullah Zadran', 'MID', 74, 15, 81, 60, 14, 62],
      ['Azmatullah Omarzai', 'AR', 75, 80, 77, 68, 74, 66],
      ['Mohammad Nabi', 'AR', 68, 81, 74, 61, 72, 60],
      ['Rashid Khan', 'BWL', 54, 95, 67, 52, 81, 54],
      ['Mujeeb Ur Rahman', 'BWL', 30, 86, 35, 28, 74, 30],
      ['Noor Ahmad', 'BWL', 26, 89, 31, 24, 74, 28],
      ['Fazalhaq Farooqi', 'STK', 18, 86, 21, 18, 73, 21],
      ['Naveen-ul-Haq', 'STK', 23, 84, 29, 21, 70, 24],
      ['AM Ghazanfar', 'BWL', 29, 84, 34, 26, 74, 29],
      ['Gulbadin Naib', 'AR', 71, 76, 78, 60, 65, 61],
      ['Nangeyalia Kharote', 'AR', 59, 79, 62, 57, 72, 56],
      ['Rahmat Shah', 'MID', 64, 25, 58, 77, 26, 62],
      ['Hashmatullah Shahidi', 'MID', 62, 15, 54, 76, 20, 60],
      ['Abdul Malik', 'OPN', 58, 10, 56, 70, 12, 60],
      ['Ikram Alikhil', 'MID', 60, 10, 58, 68, 12, 59],
      ['Shahidullah Kamal', 'AR', 64, 69, 62, 65, 70, 60],
      ['Zia-ur-Rehman', 'BWL', 24, 74, 28, 28, 74, 30],
      ['Yamin Ahmadzai', 'STK', 22, 72, 26, 26, 75, 28],
      ['Mohammad Ishaq', 'MID', 73, 10, 75, 63, 12, 60],
      ['Ziaur Rahman Sharifi', 'BWL', 31, 78, 36, 30, 72, 32],
      ['Abdullah Ahmadzai', 'STK', 20, 78, 24, 20, 70, 23],
      ['Hazratullah Zazai', 'OPN', 75, 10, 85, 57, 12, 66],
      ['Karim Janat', 'AR', 64, 74, 71, 56, 66, 58],
      ['Qais Ahmad', 'BWL', 30, 80, 35, 28, 72, 30],
      ['Fareed Ahmad', 'BWL', 20, 79, 24, 19, 70, 22],
      ['Riaz Hassan', 'OPN', 61, 10, 58, 67, 12, 59],
      ['Bahir Shah', 'MID', 58, 12, 54, 71, 16, 58],
      ['Afsar Zazai', 'MID', 57, 10, 54, 65, 12, 58],
      ['Zahir Khan', 'BWL', 18, 76, 22, 22, 73, 24],
      ['Mohammad Saleem', 'STK', 20, 78, 24, 21, 72, 24],
      ['Bilal Sami', 'BWL', 22, 77, 26, 24, 73, 26],
      ['Zubaid Akbari', 'OPN', 66, 52, 66, 63, 50, 60],
      ['Ijaz Ahmadzai', 'AR', 61, 69, 66, 56, 64, 58]
    ]
  },
  AUS: {
    id: 'AUS',
    name: 'Australia',
    short: 'AUS',
    c1: '#eab308',
    c2: '#15803d',
    t20XI: [
      'Travis Head', 'Mitchell Marsh', 'Josh Inglis', 'Tim David', 'Jake Fraser-McGurk',
      'Glenn Maxwell', 'Marcus Stoinis', 'Pat Cummins', 'Nathan Ellis', 'Adam Zampa', 'Josh Hazlewood'
    ],
    t20Bench: [
      'Cameron Green', 'Matthew Short', 'Cooper Connolly', 'Xavier Bartlett'
    ],
    testXI: [
      'Travis Head', 'Jake Weatherald', 'Marnus Labuschagne', 'Steve Smith', 'Alex Carey',
      'Cameron Green', 'Beau Webster', 'Pat Cummins', 'Mitchell Starc', 'Nathan Lyon', 'Josh Hazlewood'
    ],
    testBench: [
      'Matthew Renshaw', 'Josh Inglis', 'Scott Boland', 'Matthew Kuhnemann'
    ],
    p: [
      ['Travis Head', 'OPN', 93, 42, 95, 90, 48, 87],
      ['Mitchell Marsh', 'OPN', 89, 68, 91, 79, 72, 81],
      ['Josh Inglis', 'MID', 87, 10, 89, 82, 10, 80],
      ['Tim David', 'MID', 87, 30, 95, 54, 20, 68],
      ['Jake Fraser-McGurk', 'OPN', 83, 10, 93, 58, 10, 72],
      ['Glenn Maxwell', 'AR', 81, 79, 90, 68, 68, 76],
      ['Marcus Stoinis', 'AR', 77, 79, 85, 56, 64, 66],
      ['Pat Cummins', 'BWL', 48, 91, 56, 52, 95, 55],
      ['Nathan Ellis', 'BWL', 28, 90, 34, 24, 75, 28],
      ['Adam Zampa', 'BWL', 20, 93, 24, 18, 70, 20],
      ['Josh Hazlewood', 'STK', 18, 92, 21, 18, 94, 20],
      ['Cameron Green', 'AR', 80, 81, 84, 82, 85, 76],
      ['Matthew Short', 'OPN', 83, 68, 86, 65, 55, 70],
      ['Cooper Connolly', 'AR', 75, 76, 79, 66, 68, 68],
      ['Xavier Bartlett', 'BWL', 34, 87, 42, 30, 79, 34],
      ['Jake Weatherald', 'OPN', 76, 10, 79, 84, 10, 74],
      ['Steve Smith', 'MID', 83, 25, 81, 94, 45, 74],
      ['Marnus Labuschagne', 'MID', 70, 45, 68, 86, 54, 70],
      ['Alex Carey', 'MID', 76, 10, 75, 86, 10, 76],
      ['Beau Webster', 'AR', 68, 76, 72, 76, 83, 73],
      ['Mitchell Starc', 'STK', 42, 91, 52, 46, 95, 54],
      ['Nathan Lyon', 'BWL', 26, 79, 28, 32, 92, 33],
      ['Scott Boland', 'STK', 18, 79, 20, 22, 93, 24],
      ['Matthew Renshaw', 'OPN', 71, 20, 70, 83, 25, 70],
      ['Matthew Kuhnemann', 'BWL', 22, 77, 24, 24, 86, 25],
      ['Spencer Johnson', 'BWL', 19, 86, 23, 18, 77, 22],
      ['Mitchell Owen', 'OPN', 82, 74, 91, 64, 62, 72],
      ['Nikhil Chaudhary', 'AR', 71, 75, 77, 56, 62, 64],
      ['Jack Edwards', 'AR', 67, 78, 71, 65, 79, 68],
      ['Sam Harper', 'MID', 79, 10, 82, 66, 10, 68],
      ['Joel Davies', 'AR', 67, 77, 73, 58, 67, 64],
      ['Riley Meredith', 'STK', 18, 84, 22, 16, 73, 20],
      ['Billy Stanlake', 'STK', 17, 82, 22, 15, 72, 19],
      ['Usman Khawaja', 'OPN', 72, 10, 68, 84, 10, 67],
      ['Sam Konstas', 'OPN', 74, 10, 76, 80, 10, 74],
      ['Nic Maddinson', 'OPN', 75, 20, 76, 77, 24, 71],
      ['Michael Neser', 'AR', 54, 81, 60, 59, 87, 61],
      ['Brendan Doggett', 'STK', 19, 80, 23, 20, 85, 24],
      ['Ben Dwarshuis', 'BWL', 36, 84, 44, 30, 74, 36],
      ['Sean Abbott', 'BWL', 45, 83, 54, 40, 76, 46],
      ['Aaron Hardie', 'AR', 70, 79, 73, 66, 78, 68],
      ['Todd Murphy', 'BWL', 24, 75, 26, 26, 85, 27]
    ]
  },
  BAN: {
    id: 'BAN',
    name: 'Bangladesh',
    short: 'BAN',
    c1: '#15803d',
    c2: '#dc2626',
    t20XI: [
      'Tanzid Hasan', 'Parvez Hossain Emon', 'Litton Das', 'Towhid Hridoy', 'Saif Hassan',
      'Mahedi Hasan', 'Rishad Hossain', 'Tanzim Hasan Sakib', 'Taskin Ahmed', 'Nasum Ahmed', 'Mustafizur Rahman'
    ],
    t20Bench: [
      'Nurul Hasan', 'Shamim Hossain', 'Mohammad Saifuddin', 'Shoriful Islam'
    ],
    testXI: [
      'Shadman Islam', 'Tanzid Hasan', 'Mominul Haque', 'Najmul Hossain Shanto', 'Mushfiqur Rahim',
      'Mehidy Hasan Miraz', 'Nayeem Hasan', 'Taijul Islam', 'Hasan Mahmud', 'Taskin Ahmed', 'Nahid Rana'
    ],
    testBench: [
      'Litton Das', 'Towhid Hridoy', 'Mahfijul Islam', 'Shoriful Islam'
    ],
    p: [
      ['Tanzid Hasan', 'OPN', 78, 10, 81, 71, 10, 66],
      ['Parvez Hossain Emon', 'OPN', 76, 10, 80, 65, 10, 66],
      ['Litton Das', 'MID', 79, 15, 78, 77, 14, 69],
      ['Towhid Hridoy', 'MID', 80, 15, 81, 71, 14, 68],
      ['Saif Hassan', 'MID', 73, 38, 73, 68, 34, 64],
      ['Mahedi Hasan', 'AR', 62, 80, 64, 52, 72, 54],
      ['Rishad Hossain', 'AR', 59, 84, 70, 48, 72, 55],
      ['Tanzim Hasan Sakib', 'BWL', 34, 80, 40, 28, 72, 32],
      ['Taskin Ahmed', 'BWL', 28, 84, 34, 25, 81, 29],
      ['Nasum Ahmed', 'BWL', 24, 80, 28, 21, 72, 24],
      ['Mustafizur Rahman', 'STK', 18, 88, 21, 15, 76, 18],
      ['Nurul Hasan', 'MID', 71, 10, 75, 65, 12, 63],
      ['Shamim Hossain', 'MID', 71, 38, 77, 59, 32, 62],
      ['Mohammad Saifuddin', 'AR', 58, 77, 63, 50, 69, 53],
      ['Shoriful Islam', 'STK', 22, 80, 26, 20, 77, 24],
      ['Shadman Islam', 'OPN', 63, 12, 60, 73, 12, 60],
      ['Mominul Haque', 'MID', 61, 22, 56, 79, 26, 59],
      ['Najmul Hossain Shanto', 'MID', 74, 20, 72, 78, 20, 66],
      ['Mushfiqur Rahim', 'MID', 72, 12, 68, 81, 12, 66],
      ['Mehidy Hasan Miraz', 'AR', 64, 79, 64, 69, 82, 62],
      ['Nayeem Hasan', 'BWL', 30, 74, 32, 36, 78, 36],
      ['Taijul Islam', 'BWL', 26, 75, 28, 28, 84, 29],
      ['Hasan Mahmud', 'BWL', 20, 77, 24, 20, 79, 23],
      ['Nahid Rana', 'STK', 16, 77, 19, 15, 81, 18],
      ['Mahfijul Islam', 'OPN', 65, 14, 62, 69, 14, 60],
      ['Jaker Ali', 'MID', 72, 12, 77, 69, 12, 66],
      ['Soumya Sarkar', 'OPN', 71, 46, 74, 63, 44, 63],
      ['Shakib Al Hasan', 'AR', 69, 80, 70, 68, 80, 65],
      ['Afif Hossain', 'AR', 65, 48, 68, 57, 44, 59],
      ['Zakir Hasan', 'OPN', 63, 12, 60, 70, 12, 60],
      ['Khaled Ahmed', 'BWL', 18, 73, 21, 18, 75, 21],
      ['Ebadot Hossain', 'STK', 16, 75, 19, 16, 77, 19],
      ['Mahmudul Hasan Joy', 'OPN', 62, 16, 60, 71, 16, 60],
      ['Hasan Murad', 'BWL', 21, 74, 24, 21, 77, 24],
      ['Anamul Haque', 'OPN', 68, 12, 68, 65, 12, 60]
    ]
  },
  ENG: {
    id: 'ENG',
    name: 'England',
    short: 'ENG',
    c1: '#1e3a8a',
    c2: '#dc2626',
    t20XI: [
      'Phil Salt', 'Ben Duckett', 'Jos Buttler', 'Harry Brook', 'Tom Banton',
      'Will Jacks', 'Sam Curran', 'Jamie Overton', 'Liam Dawson', 'Adil Rashid', 'Jofra Archer'
    ],
    t20Bench: [
      'Jacob Bethell', 'Jordan Cox', 'Rehan Ahmed', 'Luke Wood'
    ],
    testXI: [
      'Ben Duckett', 'Emilio Gay', 'Joe Root', 'Harry Brook', 'Jamie Smith',
      'Jacob Bethell', 'Gus Atkinson', 'Liam Patterson-White', 'Ollie Robinson', 'Jofra Archer', 'Josh Tongue'
    ],
    testBench: [
      'Dan Lawrence', 'Jordan Cox', 'Sam Cook', 'Sonny Baker'
    ],
    p: [
      ['Phil Salt', 'OPN', 90, 10, 95, 68, 10, 78],
      ['Ben Duckett', 'OPN', 87, 10, 87, 87, 10, 84],
      ['Jos Buttler', 'MID', 90, 10, 92, 74, 10, 77],
      ['Harry Brook', 'MID', 93, 25, 92, 93, 30, 88],
      ['Tom Banton', 'MID', 83, 10, 87, 68, 10, 72],
      ['Will Jacks', 'AR', 76, 76, 84, 67, 68, 73],
      ['Sam Curran', 'AR', 72, 86, 77, 64, 77, 68],
      ['Jamie Overton', 'BWL', 52, 88, 65, 48, 82, 58],
      ['Liam Dawson', 'BWL', 51, 86, 56, 48, 78, 52],
      ['Adil Rashid', 'BWL', 32, 95, 36, 30, 78, 34],
      ['Jofra Archer', 'STK', 34, 92, 44, 35, 90, 44],
      ['Jacob Bethell', 'AR', 81, 72, 83, 78, 71, 76],
      ['Jordan Cox', 'MID', 82, 10, 85, 79, 10, 76],
      ['Rehan Ahmed', 'AR', 60, 83, 66, 56, 79, 59],
      ['Luke Wood', 'STK', 25, 84, 31, 22, 74, 26],
      ['Emilio Gay', 'OPN', 72, 10, 74, 81, 10, 73],
      ['Joe Root', 'MID', 79, 52, 74, 96, 65, 75],
      ['Jamie Smith', 'MID', 80, 10, 84, 87, 10, 82],
      ['Gus Atkinson', 'BWL', 40, 82, 48, 44, 89, 49],
      ['Liam Patterson-White', 'AR', 58, 76, 60, 62, 82, 61],
      ['Ollie Robinson', 'BWL', 28, 76, 31, 33, 90, 35],
      ['Josh Tongue', 'BWL', 20, 79, 24, 21, 87, 25],
      ['Dan Lawrence', 'MID', 77, 50, 79, 79, 55, 74],
      ['Sam Cook', 'STK', 22, 80, 25, 24, 86, 26],
      ['Sonny Baker', 'STK', 19, 81, 23, 20, 83, 24],
      ['Zak Crawley', 'OPN', 74, 10, 80, 82, 10, 80],
      ['Ollie Pope', 'MID', 73, 10, 74, 83, 10, 75],
      ['Ben Stokes', 'AR', 74, 77, 79, 79, 84, 79],
      ['Mark Wood', 'STK', 26, 87, 34, 27, 89, 34],
      ['Liam Livingstone', 'AR', 74, 72, 86, 62, 62, 74],
      ['James Coles', 'AR', 69, 78, 74, 68, 78, 70],
      ['Aneurin Donald', 'OPN', 79, 10, 85, 68, 10, 74],
      ['Henry Crocombe', 'STK', 19, 80, 23, 20, 82, 24],
      ['Brydon Carse', 'BWL', 42, 84, 51, 44, 85, 50],
      ['Shoaib Bashir', 'BWL', 16, 74, 19, 18, 83, 20],
      ['Jack Leach', 'BWL', 22, 74, 25, 27, 84, 29],
      ['Chris Woakes', 'AR', 56, 81, 62, 60, 85, 62],
      ['Matthew Potts', 'BWL', 26, 78, 31, 28, 84, 32],
      ['Ben Foakes', 'MID', 68, 10, 64, 80, 10, 68]
    ]
  },
  IND: {
    id: 'IND',
    name: 'India',
    short: 'IND',
    c1: '#0284c7',
    c2: '#f97316',
    t20XI: [
      'Abhishek Sharma', 'Sanju Samson', 'Ishan Kishan', 'Suryakumar Yadav', 'Tilak Varma',
      'Hardik Pandya', 'Axar Patel', 'Kuldeep Yadav', 'Varun Chakaravarthy', 'Arshdeep Singh', 'Jasprit Bumrah'
    ],
    t20Bench: [
      'Shreyas Iyer', 'Rinku Singh', 'Shivam Dube', 'Mohammed Siraj'
    ],
    testXI: [
      'Yashasvi Jaiswal', 'KL Rahul', 'Devdutt Padikkal', 'Shubman Gill', 'Rishabh Pant',
      'Ravindra Jadeja', 'Washington Sundar', 'Akash Deep', 'Anshul Kamboj', 'Mohammed Siraj', 'Jasprit Bumrah'
    ],
    testBench: [
      'Dhruv Jurel', 'Nitish Kumar Reddy', 'Prasidh Krishna', 'Kuldeep Yadav'
    ],
    p: [
      ['Abhishek Sharma', 'OPN', 94, 62, 96, 66, 48, 76],
      ['Sanju Samson', 'OPN', 90, 10, 93, 68, 10, 74],
      ['Ishan Kishan', 'MID', 88, 10, 91, 73, 10, 78],
      ['Suryakumar Yadav', 'MID', 91, 15, 93, 66, 15, 70],
      ['Tilak Varma', 'MID', 90, 42, 88, 75, 35, 73],
      ['Hardik Pandya', 'AR', 82, 85, 89, 66, 76, 74],
      ['Axar Patel', 'AR', 75, 88, 79, 72, 85, 69],
      ['Kuldeep Yadav', 'BWL', 25, 91, 29, 26, 89, 28],
      ['Varun Chakaravarthy', 'BWL', 18, 94, 22, 16, 74, 20],
      ['Arshdeep Singh', 'BWL', 21, 91, 25, 20, 79, 24],
      ['Jasprit Bumrah', 'STK', 22, 97, 27, 23, 97, 26],
      ['Shreyas Iyer', 'MID', 88, 15, 87, 81, 15, 76],
      ['Rinku Singh', 'MID', 86, 22, 91, 68, 18, 74],
      ['Shivam Dube', 'AR', 81, 64, 89, 60, 56, 72],
      ['Mohammed Siraj', 'BWL', 20, 87, 24, 21, 89, 25],
      ['Yashasvi Jaiswal', 'OPN', 89, 15, 90, 92, 20, 86],
      ['KL Rahul', 'OPN', 85, 10, 82, 89, 10, 78],
      ['Devdutt Padikkal', 'MID', 80, 10, 79, 83, 10, 75],
      ['Shubman Gill', 'MID', 86, 15, 84, 92, 15, 82],
      ['Rishabh Pant', 'MID', 84, 10, 89, 91, 10, 89],
      ['Ravindra Jadeja', 'AR', 74, 86, 76, 78, 90, 71],
      ['Washington Sundar', 'AR', 69, 83, 71, 72, 86, 67],
      ['Akash Deep', 'BWL', 28, 82, 32, 31, 86, 34],
      ['Anshul Kamboj', 'AR', 50, 80, 55, 54, 83, 56],
      ['Dhruv Jurel', 'MID', 78, 10, 79, 82, 10, 74],
      ['Nitish Kumar Reddy', 'AR', 76, 76, 81, 75, 79, 75],
      ['Prasidh Krishna', 'STK', 19, 82, 23, 20, 86, 23],
      ['Naman Dhir', 'AR', 72, 62, 80, 60, 50, 68],
      ['Mayank Yadav', 'STK', 18, 86, 22, 17, 79, 21],
      ['Bhuvneshwar Kumar', 'BWL', 35, 84, 40, 36, 83, 39],
      ['Harshit Rana', 'BWL', 35, 85, 44, 34, 83, 40],
      ['Gurnoor Brar', 'STK', 20, 80, 25, 20, 82, 24],
      ['Sai Sudharsan', 'OPN', 82, 10, 79, 84, 10, 74],
      ['Sarfaraz Khan', 'MID', 72, 12, 74, 85, 15, 76],
      ['Ruturaj Gaikwad', 'OPN', 85, 10, 82, 77, 10, 72],
      ['Ravi Bishnoi', 'BWL', 20, 86, 24, 18, 74, 21],
      ['Virat Kohli', 'MID', 87, 18, 83, 89, 18, 78],
      ['Rohit Sharma', 'OPN', 89, 20, 91, 86, 20, 83],
      ['Mohammed Shami', 'STK', 26, 88, 32, 27, 90, 32],
      ['Ravichandran Ashwin', 'AR', 60, 85, 58, 66, 91, 58],
      ['Karun Nair', 'MID', 72, 15, 71, 82, 18, 72]
    ]
  },
  IRE: {
    id: 'IRE',
    name: 'Ireland',
    short: 'IRE',
    c1: '#16a34a',
    c2: '#1e3a8a',
    t20XI: [
      'Paul Stirling', 'Ross Adair', 'Harry Tector', 'Lorcan Tucker', 'Tim Tector',
      'Curtis Campher', 'George Dockrell', 'Gareth Delany', 'Mark Adair', 'Matthew Humphreys', 'Josh Little'
    ],
    t20Bench: [
      'Ben Calitz', 'Barry McCarthy', 'Ben White', 'Craig Young'
    ],
    testXI: [
      'Andy Balbirnie', 'Stephen Doheny', 'Cade Carmichael', 'Harry Tector', 'Lorcan Tucker',
      'Curtis Campher', 'Andy McBrine', 'Mark Adair', 'Liam McCarthy', 'Matthew Humphreys', 'Reuben Wilson'
    ],
    testBench: [
      'Paul Stirling', 'Barry McCarthy', 'Craig Young', 'Thomas Mayes'
    ],
    p: [
      ['Paul Stirling', 'OPN', 78, 38, 82, 68, 30, 66],
      ['Ross Adair', 'OPN', 73, 16, 79, 60, 14, 64],
      ['Harry Tector', 'MID', 79, 36, 78, 75, 32, 68],
      ['Lorcan Tucker', 'MID', 76, 12, 75, 71, 12, 64],
      ['Tim Tector', 'MID', 71, 20, 72, 64, 18, 61],
      ['Curtis Campher', 'AR', 67, 77, 70, 64, 74, 63],
      ['George Dockrell', 'AR', 65, 75, 69, 57, 70, 58],
      ['Gareth Delany', 'AR', 63, 76, 70, 53, 68, 58],
      ['Mark Adair', 'BWL', 46, 82, 54, 46, 79, 50],
      ['Matthew Humphreys', 'BWL', 25, 78, 29, 25, 75, 28],
      ['Josh Little', 'STK', 21, 81, 26, 20, 75, 24],
      ['Ben Calitz', 'MID', 70, 12, 71, 63, 12, 60],
      ['Barry McCarthy', 'BWL', 31, 78, 38, 29, 75, 33],
      ['Ben White', 'BWL', 18, 75, 22, 18, 70, 21],
      ['Craig Young', 'STK', 20, 77, 25, 20, 74, 24],
      ['Andy Balbirnie', 'OPN', 72, 18, 69, 74, 18, 63],
      ['Stephen Doheny', 'OPN', 67, 12, 68, 67, 12, 61],
      ['Cade Carmichael', 'MID', 68, 18, 67, 68, 18, 61],
      ['Andy McBrine', 'AR', 54, 75, 55, 60, 77, 56],
      ['Liam McCarthy', 'BWL', 23, 76, 27, 23, 74, 26],
      ['Reuben Wilson', 'STK', 19, 75, 23, 19, 73, 23],
      ['Thomas Mayes', 'STK', 20, 74, 24, 20, 72, 24],
      ['Gavin Hoey', 'BWL', 27, 76, 31, 26, 73, 29],
      ['Neil Rock', 'MID', 68, 12, 72, 63, 12, 62],
      ['Fionn Hand', 'AR', 57, 75, 62, 52, 70, 55],
      ['Graham Hume', 'BWL', 28, 76, 33, 28, 74, 31],
      ['Peter Moor', 'MID', 67, 12, 69, 65, 12, 62],
      ['Jordan Neill', 'AR', 61, 74, 64, 56, 71, 57],
      ['Theo van Woerkom', 'BWL', 20, 74, 24, 20, 71, 23],
      ['Morgan Topping', 'MID', 67, 20, 69, 63, 18, 60],
      ['Sam Topping', 'OPN', 67, 12, 70, 63, 12, 61],
      ['Matthew Foster', 'BWL', 19, 74, 23, 19, 71, 22]
    ]
  },
  NZ: {
    id: 'NZ',
    name: 'New Zealand',
    short: 'NZ',
    c1: '#111827',
    c2: '#9ca3af',
    t20XI: [
      'Finn Allen', 'Tim Seifert', 'Rachin Ravindra', 'Daryl Mitchell', 'Glenn Phillips',
      'Michael Bracewell', 'Mitchell Santner', 'Matt Henry', 'Kyle Jamieson', 'Lockie Ferguson', 'Jacob Duffy'
    ],
    t20Bench: [
      'Devon Conway', 'Mark Chapman', 'James Neesham', 'Ish Sodhi'
    ],
    testXI: [
      'Tom Latham', 'Devon Conway', 'Kane Williamson', 'Rachin Ravindra', 'Daryl Mitchell',
      'Glenn Phillips', 'Mitchell Santner', 'Nathan Smith', 'Kyle Jamieson', 'Matt Henry', "Will O'Rourke"
    ],
    testBench: [
      'Henry Nicholls', 'Tom Blundell', 'Jacob Duffy', 'Ajaz Patel'
    ],
    p: [
      ['Finn Allen', 'OPN', 87, 10, 93, 64, 10, 74],
      ['Tim Seifert', 'OPN', 86, 10, 89, 64, 10, 70],
      ['Rachin Ravindra', 'MID', 86, 75, 84, 88, 75, 79],
      ['Daryl Mitchell', 'MID', 87, 60, 86, 87, 62, 80],
      ['Glenn Phillips', 'MID', 87, 73, 91, 82, 70, 82],
      ['Michael Bracewell', 'AR', 71, 82, 76, 67, 76, 69],
      ['Mitchell Santner', 'AR', 68, 89, 71, 68, 85, 66],
      ['Matt Henry', 'BWL', 34, 90, 42, 35, 92, 41],
      ['Kyle Jamieson', 'BWL', 40, 86, 46, 42, 88, 46],
      ['Lockie Ferguson', 'BWL', 23, 89, 29, 20, 78, 24],
      ['Jacob Duffy', 'STK', 21, 87, 25, 21, 83, 24],
      ['Devon Conway', 'OPN', 84, 10, 80, 85, 10, 74],
      ['Mark Chapman', 'MID', 83, 40, 85, 68, 35, 70],
      ['James Neesham', 'AR', 69, 77, 78, 56, 68, 66],
      ['Ish Sodhi', 'BWL', 27, 85, 33, 24, 75, 28],
      ['Tom Latham', 'OPN', 74, 10, 72, 85, 10, 72],
      ['Kane Williamson', 'MID', 81, 30, 75, 94, 38, 73],
      ['Nathan Smith', 'AR', 56, 80, 62, 59, 83, 61],
      ["Will O'Rourke", 'STK', 19, 82, 24, 20, 88, 24],
      ['Henry Nicholls', 'MID', 70, 10, 69, 84, 10, 71],
      ['Tom Blundell', 'MID', 69, 10, 69, 81, 10, 71],
      ['Ajaz Patel', 'BWL', 20, 75, 22, 22, 84, 23],
      ['Will Young', 'OPN', 76, 10, 74, 83, 10, 72],
      ['Ben Sears', 'BWL', 19, 84, 23, 19, 84, 22],
      ['Adam Milne', 'BWL', 25, 84, 33, 21, 75, 26],
      ['Tim Robinson', 'OPN', 80, 10, 85, 65, 10, 70],
      ['Zakary Foulkes', 'AR', 57, 81, 65, 58, 81, 62],
      ['Bevon Jacobs', 'MID', 78, 22, 85, 64, 18, 70],
      ['Muhammad Abbas', 'AR', 67, 73, 70, 64, 72, 66],
      ['Mitchell Hay', 'MID', 78, 10, 79, 72, 10, 72],
      ['Cole McConchie', 'AR', 64, 76, 66, 60, 72, 62],
      ['Tim Southee', 'STK', 36, 83, 46, 38, 85, 45],
      ['Dean Foxcroft', 'AR', 67, 71, 68, 63, 68, 63],
      ['Blair Tickner', 'BWL', 17, 79, 21, 18, 79, 21]
    ]
  },
  PAK: {
    id: 'PAK',
    name: 'Pakistan',
    short: 'PAK',
    c1: '#10b981',
    c2: '#064e3b',
    t20XI: [
      'Sahibzada Farhan', 'Saim Ayub', 'Fakhar Zaman', 'Salman Ali Agha', 'Hasan Nawaz',
      'Shadab Khan', 'Mohammad Nawaz', 'Arafat Minhas', 'Shaheen Shah Afridi', 'Salman Mirza', 'Abrar Ahmed'
    ],
    t20Bench: [
      'Babar Azam', 'Khawaja Nafay', 'Naseem Shah', 'Sufiyan Muqeem'
    ],
    testXI: [
      'Abdullah Shafique', 'Azan Awais', 'Babar Azam', 'Saud Shakeel', 'Mohammad Rizwan',
      'Salman Ali Agha', 'Aamer Jamal', 'Sajid Khan', 'Noman Ali', 'Shaheen Shah Afridi', 'Mohammad Abbas'
    ],
    testBench: [
      'Shan Masood', 'Muhammad Tayyab Arif', 'Naseem Shah', 'Abrar Ahmed'
    ],
    p: [
      ['Sahibzada Farhan', 'OPN', 90, 10, 90, 68, 10, 70],
      ['Saim Ayub', 'OPN', 86, 70, 88, 76, 58, 78],
      ['Fakhar Zaman', 'MID', 85, 22, 88, 69, 18, 75],
      ['Salman Ali Agha', 'AR', 78, 74, 76, 80, 75, 72],
      ['Hasan Nawaz', 'MID', 82, 28, 87, 66, 20, 72],
      ['Shadab Khan', 'AR', 70, 84, 76, 58, 72, 64],
      ['Mohammad Nawaz', 'AR', 67, 85, 72, 58, 75, 62],
      ['Arafat Minhas', 'AR', 67, 81, 70, 60, 75, 62],
      ['Shaheen Shah Afridi', 'BWL', 32, 90, 42, 32, 87, 40],
      ['Salman Mirza', 'BWL', 20, 85, 25, 18, 76, 22],
      ['Abrar Ahmed', 'STK', 17, 90, 19, 18, 86, 20],
      ['Babar Azam', 'MID', 84, 15, 76, 85, 18, 73],
      ['Khawaja Nafay', 'MID', 80, 15, 83, 66, 12, 70],
      ['Naseem Shah', 'BWL', 28, 86, 34, 29, 86, 33],
      ['Sufiyan Muqeem', 'BWL', 16, 85, 20, 15, 74, 18],
      ['Abdullah Shafique', 'OPN', 72, 10, 70, 81, 10, 69],
      ['Azan Awais', 'OPN', 68, 10, 68, 78, 10, 68],
      ['Saud Shakeel', 'MID', 70, 20, 66, 87, 25, 69],
      ['Mohammad Rizwan', 'MID', 82, 10, 78, 85, 10, 74],
      ['Aamer Jamal', 'AR', 58, 78, 65, 61, 83, 65],
      ['Sajid Khan', 'BWL', 26, 74, 30, 30, 85, 34],
      ['Noman Ali', 'BWL', 28, 74, 30, 34, 87, 34],
      ['Mohammad Abbas', 'BWL', 17, 74, 19, 19, 87, 21],
      ['Shan Masood', 'OPN', 72, 10, 71, 79, 10, 69],
      ['Muhammad Tayyab Arif', 'MID', 74, 15, 74, 78, 15, 70],
      ['Maaz Sadaqat', 'OPN', 79, 70, 81, 70, 64, 72],
      ['Abdul Samad', 'MID', 79, 20, 85, 65, 16, 71],
      ['Mohammad Taha', 'OPN', 74, 15, 74, 76, 15, 70],
      ['Usman Khan', 'MID', 80, 10, 84, 65, 10, 70],
      ['Mohammad Haris', 'MID', 79, 10, 86, 62, 10, 71],
      ['Irfan Khan Niazi', 'MID', 78, 52, 84, 64, 42, 70],
      ['Haris Rauf', 'STK', 16, 86, 20, 14, 75, 18],
      ['Faheem Ashraf', 'AR', 61, 79, 68, 58, 76, 63],
      ['Usman Tariq', 'BWL', 20, 83, 25, 18, 74, 22],
      ['Razaullah', 'AR', 65, 76, 69, 60, 74, 63],
      ['Saqib Khan', 'STK', 19, 81, 23, 19, 78, 22],
      ['Kamran Ghulam', 'MID', 72, 42, 72, 79, 48, 71],
      ['Mir Hamza', 'BWL', 17, 78, 19, 18, 82, 20],
      ['Khurram Shahzad', 'STK', 20, 78, 23, 21, 83, 24]
    ]
  },
  SA: {
    id: 'SA',
    name: 'South Africa',
    short: 'SA',
    c1: '#16a34a',
    c2: '#eab308',
    t20XI: [
      'Quinton de Kock', 'Aiden Markram', 'Ryan Rickelton', 'Dewald Brevis', 'Tristan Stubbs',
      'Donovan Ferreira', 'Marco Jansen', 'Corbin Bosch', 'Keshav Maharaj', 'Kagiso Rabada', 'Anrich Nortje'
    ],
    t20Bench: [
      'David Miller', 'George Linde', 'Lungi Ngidi', 'Kwena Maphaka'
    ],
    testXI: [
      'Aiden Markram', 'Tony de Zorzi', 'Temba Bavuma', 'David Bedingham', 'Ryan Rickelton',
      'Wiaan Mulder', 'Marco Jansen', 'Simon Harmer', 'Keshav Maharaj', 'Kagiso Rabada', 'Anrich Nortje'
    ],
    testBench: [
      'Tristan Stubbs', 'Kyle Verreynne', 'Gerald Coetzee', 'Dane Paterson'
    ],
    p: [
      ['Quinton de Kock', 'OPN', 88, 10, 90, 77, 10, 76],
      ['Aiden Markram', 'OPN', 88, 66, 86, 87, 65, 79],
      ['Ryan Rickelton', 'MID', 84, 10, 85, 84, 10, 78],
      ['Dewald Brevis', 'MID', 87, 42, 91, 74, 38, 80],
      ['Tristan Stubbs', 'MID', 86, 42, 90, 82, 36, 78],
      ['Donovan Ferreira', 'AR', 75, 64, 85, 58, 55, 68],
      ['Marco Jansen', 'AR', 64, 90, 74, 67, 93, 70],
      ['Corbin Bosch', 'AR', 64, 84, 71, 64, 83, 66],
      ['Keshav Maharaj', 'BWL', 38, 87, 42, 40, 89, 42],
      ['Kagiso Rabada', 'BWL', 32, 92, 40, 33, 95, 39],
      ['Anrich Nortje', 'STK', 19, 89, 25, 19, 89, 24],
      ['David Miller', 'MID', 87, 15, 91, 66, 12, 74],
      ['George Linde', 'AR', 63, 81, 69, 60, 80, 62],
      ['Lungi Ngidi', 'BWL', 20, 85, 25, 20, 85, 24],
      ['Kwena Maphaka', 'STK', 17, 82, 21, 17, 80, 21],
      ['Tony de Zorzi', 'OPN', 72, 10, 71, 83, 10, 72],
      ['Temba Bavuma', 'MID', 75, 15, 71, 90, 15, 73],
      ['David Bedingham', 'MID', 73, 15, 74, 84, 15, 74],
      ['Wiaan Mulder', 'AR', 68, 79, 69, 77, 86, 72],
      ['Simon Harmer', 'BWL', 38, 78, 40, 43, 91, 44],
      ['Kyle Verreynne', 'MID', 70, 10, 70, 82, 10, 72],
      ['Gerald Coetzee', 'BWL', 36, 84, 46, 37, 86, 45],
      ['Dane Paterson', 'BWL', 18, 78, 22, 20, 86, 23],
      ['Marques Ackerman', 'MID', 78, 30, 75, 83, 32, 73],
      ['Matthew Breetzke', 'OPN', 82, 10, 81, 79, 10, 75],
      ['Heinrich Klaasen', 'MID', 90, 10, 94, 72, 10, 78],
      ['Lhuan-dre Pretorius', 'OPN', 81, 10, 86, 75, 10, 76],
      ['Bjorn Fortuin', 'BWL', 39, 84, 43, 36, 78, 39],
      ['Jason Smith', 'AR', 67, 75, 73, 64, 74, 67],
      ['Senuran Muthusamy', 'AR', 60, 78, 60, 65, 82, 61],
      ['Reeza Hendricks', 'OPN', 81, 15, 80, 68, 12, 68],
      ['Tabraiz Shamsi', 'BWL', 15, 86, 19, 14, 74, 18],
      ['Nandre Burger', 'BWL', 21, 84, 25, 22, 85, 25],
      ['Ottneil Baartman', 'BWL', 19, 84, 23, 18, 79, 22]
    ]
  },
  SL: {
    id: 'SL',
    name: 'Sri Lanka',
    short: 'SL',
    c1: '#1d4ed8',
    c2: '#eab308',
    t20XI: [
      'Pathum Nissanka', 'Kusal Mendis', 'Kamil Mishara', 'Charith Asalanka', 'Kusal Janith Perera',
      'Dasun Shanaka', 'Kamindu Mendis', 'Wanindu Hasaranga', 'Maheesh Theekshana', 'Dushmantha Chameera', 'Matheesha Pathirana'
    ],
    t20Bench: [
      'Janith Liyanage', 'Dunith Wellalage', 'Nuwan Thushara', 'Eshan Malinga'
    ],
    testXI: [
      'Pathum Nissanka', 'Lahiru Udara', 'Kusal Mendis', 'Dinesh Chandimal', 'Kamindu Mendis',
      'Dhananjaya de Silva', 'Sonal Dinusha', 'Prabath Jayasuriya', 'Milan Rathnayake', 'Asitha Fernando', 'Lahiru Kumara'
    ],
    testBench: [
      'Nishan Madushka', 'Pasindu Sooriyabandara', 'Ramesh Mendis', 'Dilshan Madushanka'
    ],
    p: [
      ['Pathum Nissanka', 'OPN', 86, 15, 84, 84, 15, 76],
      ['Kusal Mendis', 'OPN', 82, 10, 83, 82, 10, 76],
      ['Kamil Mishara', 'MID', 78, 15, 78, 75, 15, 71],
      ['Charith Asalanka', 'MID', 83, 58, 82, 76, 52, 72],
      ['Kusal Janith Perera', 'MID', 81, 10, 86, 73, 10, 75],
      ['Dasun Shanaka', 'AR', 70, 76, 79, 58, 66, 66],
      ['Kamindu Mendis', 'AR', 76, 72, 75, 88, 76, 76],
      ['Wanindu Hasaranga', 'AR', 63, 91, 72, 54, 78, 60],
      ['Maheesh Theekshana', 'BWL', 26, 88, 30, 22, 76, 25],
      ['Dushmantha Chameera', 'BWL', 22, 85, 26, 20, 81, 24],
      ['Matheesha Pathirana', 'STK', 15, 89, 19, 14, 74, 18],
      ['Janith Liyanage', 'AR', 69, 73, 71, 68, 71, 66],
      ['Dunith Wellalage', 'AR', 64, 83, 67, 62, 80, 62],
      ['Nuwan Thushara', 'BWL', 15, 85, 19, 14, 74, 18],
      ['Eshan Malinga', 'BWL', 20, 82, 23, 18, 75, 21],
      ['Lahiru Udara', 'OPN', 72, 10, 72, 80, 10, 71],
      ['Dinesh Chandimal', 'MID', 74, 10, 70, 86, 10, 72],
      ['Dhananjaya de Silva', 'AR', 71, 72, 70, 80, 78, 71],
      ['Sonal Dinusha', 'AR', 66, 74, 65, 73, 79, 67],
      ['Prabath Jayasuriya', 'BWL', 20, 74, 22, 24, 90, 26],
      ['Milan Rathnayake', 'AR', 56, 76, 60, 58, 82, 60],
      ['Asitha Fernando', 'BWL', 19, 80, 22, 20, 88, 23],
      ['Lahiru Kumara', 'STK', 16, 79, 20, 17, 84, 21],
      ['Nishan Madushka', 'OPN', 71, 10, 70, 80, 10, 70],
      ['Pasindu Sooriyabandara', 'MID', 70, 15, 70, 78, 15, 70],
      ['Ramesh Mendis', 'AR', 54, 76, 56, 60, 82, 58],
      ['Dilshan Madushanka', 'BWL', 17, 83, 21, 17, 82, 21],
      ['Pavan Rathnayake', 'MID', 73, 22, 74, 76, 22, 71],
      ['Sahan Arachchige', 'AR', 65, 72, 67, 66, 71, 64],
      ['Chamindu Wickramasinghe', 'AR', 62, 77, 65, 60, 76, 62],
      ['Pramod Madushan', 'BWL', 21, 81, 25, 20, 79, 23],
      ['Angelo Mathews', 'AR', 68, 68, 69, 77, 73, 69],
      ['Avishka Fernando', 'OPN', 78, 10, 80, 69, 10, 69],
      ['Jeffrey Vandersay', 'BWL', 26, 82, 30, 24, 79, 28],
      ['Dimuth Karunaratne', 'OPN', 66, 10, 62, 82, 15, 65],
      ['Vishwa Fernando', 'BWL', 18, 76, 20, 19, 83, 21]
    ]
  },
  WI: {
    id: 'WI',
    name: 'West Indies',
    short: 'WI',
    c1: '#7f1d1d',
    c2: '#f59e0b',
    t20XI: [
      'Brandon King', 'Shai Hope', 'Nicholas Pooran', 'Shimron Hetmyer', 'Sherfane Rutherford',
      'Roston Chase', 'Romario Shepherd', 'Jason Holder', 'Akeal Hosein', 'Gudakesh Motie', 'Shamar Joseph'
    ],
    t20Bench: [
      'Johnson Charles', 'Rovman Powell', 'Matthew Forde', 'Jayden Seales'
    ],
    testXI: [
      'Kraigg Brathwaite', 'Tagenarine Chanderpaul', 'Kavem Hodge', 'Alick Athanaze', 'Joshua Da Silva',
      'Roston Chase', 'Justin Greaves', 'Jason Holder', 'Jomel Warrican', 'Jayden Seales', 'Shamar Joseph'
    ],
    testBench: [
      'John Campbell', 'Keacy Carty', 'Kemar Roach', 'Alzarri Joseph'
    ],
    p: [
      ['Brandon King', 'OPN', 83, 10, 86, 65, 10, 68],
      ['Shai Hope', 'MID', 87, 10, 85, 76, 10, 71],
      ['Nicholas Pooran', 'MID', 90, 10, 94, 68, 10, 76],
      ['Shimron Hetmyer', 'MID', 84, 10, 90, 71, 10, 74],
      ['Sherfane Rutherford', 'MID', 81, 52, 88, 63, 40, 70],
      ['Roston Chase', 'AR', 69, 79, 69, 73, 78, 67],
      ['Romario Shepherd', 'AR', 60, 83, 76, 50, 73, 62],
      ['Jason Holder', 'BWL', 56, 83, 64, 60, 83, 62],
      ['Akeal Hosein', 'BWL', 39, 86, 45, 34, 76, 38],
      ['Gudakesh Motie', 'BWL', 32, 86, 37, 32, 83, 35],
      ['Shamar Joseph', 'STK', 22, 84, 28, 24, 86, 29],
      ['Johnson Charles', 'OPN', 80, 10, 87, 58, 10, 68],
      ['Rovman Powell', 'AR', 75, 44, 87, 58, 38, 70],
      ['Matthew Forde', 'AR', 60, 80, 67, 54, 77, 60],
      ['Jayden Seales', 'BWL', 20, 83, 24, 21, 86, 25],
      ['Kraigg Brathwaite', 'OPN', 60, 15, 54, 79, 25, 63],
      ['Tagenarine Chanderpaul', 'OPN', 58, 10, 54, 77, 12, 61],
      ['Kavem Hodge', 'MID', 66, 52, 65, 79, 62, 69],
      ['Alick Athanaze', 'MID', 73, 25, 75, 80, 30, 73],
      ['Joshua Da Silva', 'MID', 65, 10, 63, 77, 12, 68],
      ['Justin Greaves', 'AR', 62, 72, 63, 73, 78, 67],
      ['Jomel Warrican', 'BWL', 20, 74, 23, 26, 84, 28],
      ['John Campbell', 'OPN', 72, 25, 74, 77, 29, 71],
      ['Keacy Carty', 'MID', 72, 15, 71, 79, 16, 70],
      ['Kemar Roach', 'BWL', 24, 76, 28, 27, 85, 31],
      ['Alzarri Joseph', 'STK', 30, 85, 39, 29, 82, 36],
      ['Evin Lewis', 'OPN', 82, 10, 89, 58, 10, 68],
      ['Andre Russell', 'AR', 74, 80, 88, 52, 64, 68],
      ['Quentin Sampson', 'AR', 67, 76, 76, 56, 68, 64],
      ['Mikyle Louis', 'OPN', 66, 10, 65, 75, 10, 67],
      ['Jewel Andrew', 'OPN', 76, 10, 82, 71, 10, 72],
      ['Kevin Sinclair', 'AR', 56, 76, 60, 57, 77, 58],
      ['Kyle Mayers', 'AR', 70, 74, 77, 65, 72, 69],
      ['Obed McCoy', 'BWL', 19, 82, 24, 16, 71, 20],
      ['Kirk McKenzie', 'MID', 64, 10, 64, 73, 10, 65]
    ]
  },
  ZIM: {
    id: 'ZIM',
    name: 'Zimbabwe',
    short: 'ZIM',
    c1: '#dc2626',
    c2: '#eab308',
    t20XI: [
      'Brian Bennett', 'Tadiwanashe Marumani', 'Brendan Taylor', 'Dion Myers', 'Clive Madande',
      'Sikandar Raza', 'Ryan Burl', 'Bradley Evans', 'Wellington Masakadza', 'Richard Ngarava', 'Blessing Muzarabani'
    ],
    t20Bench: [
      'Tony Munyonga', 'Tashinga Musekiwa', 'Graeme Cremer', 'Tinotenda Maposa'
    ],
    testXI: [
      'Ben Curran', 'Tadiwanashe Marumani', 'Brian Bennett', 'Craig Ervine', 'Sean Williams',
      'Wessly Madhevere', 'Antum Naqvi', 'Bradley Evans', 'Wellington Masakadza', 'Richard Ngarava', 'Blessing Muzarabani'
    ],
    testBench: [
      'Sikandar Raza', 'Graeme Cremer', 'Clive Madande', 'Newman Nyamhuri'
    ],
    p: [
      ['Brian Bennett', 'OPN', 82, 56, 83, 74, 52, 70],
      ['Tadiwanashe Marumani', 'OPN', 73, 12, 77, 65, 12, 64],
      ['Brendan Taylor', 'MID', 74, 12, 73, 73, 12, 66],
      ['Dion Myers', 'MID', 71, 36, 72, 67, 34, 63],
      ['Clive Madande', 'MID', 69, 12, 71, 64, 12, 62],
      ['Sikandar Raza', 'AR', 82, 83, 84, 74, 75, 70],
      ['Ryan Burl', 'AR', 67, 75, 73, 61, 70, 63],
      ['Bradley Evans', 'BWL', 40, 79, 46, 40, 76, 44],
      ['Wellington Masakadza', 'BWL', 30, 76, 33, 29, 73, 32],
      ['Richard Ngarava', 'BWL', 22, 80, 26, 22, 78, 25],
      ['Blessing Muzarabani', 'STK', 24, 83, 28, 24, 81, 28],
      ['Tony Munyonga', 'MID', 67, 38, 70, 62, 36, 61],
      ['Tashinga Musekiwa', 'MID', 68, 34, 74, 61, 32, 63],
      ['Graeme Cremer', 'BWL', 31, 76, 35, 30, 74, 34],
      ['Tinotenda Maposa', 'BWL', 28, 75, 34, 26, 72, 30],
      ['Ben Curran', 'OPN', 68, 14, 66, 70, 16, 63],
      ['Craig Ervine', 'MID', 70, 12, 67, 74, 12, 63],
      ['Sean Williams', 'AR', 70, 73, 69, 73, 75, 65],
      ['Wessly Madhevere', 'AR', 63, 67, 66, 62, 68, 60],
      ['Antum Naqvi', 'AR', 67, 73, 70, 64, 71, 63],
      ['Newman Nyamhuri', 'STK', 19, 75, 22, 19, 74, 22],
      ['Takudzwanashe Kaitano', 'OPN', 64, 12, 62, 66, 12, 59],
      ['Roy Kaia', 'AR', 60, 69, 60, 61, 69, 57],
      ['Faraz Akram', 'AR', 58, 72, 64, 56, 70, 59],
      ['Milton Shumba', 'MID', 66, 48, 68, 63, 46, 61],
      ['Trevor Gwandu', 'BWL', 20, 75, 24, 20, 73, 23],
      ['Joylord Gumbie', 'OPN', 64, 12, 62, 65, 12, 59],
      ['Brandon Mavuta', 'BWL', 34, 74, 42, 32, 72, 38],
      ['Tendai Chatara', 'BWL', 21, 75, 24, 21, 74, 23],
      ['Victor Nyauchi', 'BWL', 19, 73, 22, 19, 73, 22],
      ['Luke Jongwe', 'AR', 54, 73, 60, 52, 70, 55]
    ]
  }
};

function orderSquadByXI(allPlayers: Player[], xiNames: string[], benchNames: string[] = []): Player[] {
  const priority = [...xiNames, ...benchNames];
  if (!priority.length) return allPlayers.map(p => ({ ...p }));
  const byName = new Map(allPlayers.map(p => [p.name, p]));
  const out: Player[] = [];
  const used = new Set<string>();
  priority.forEach(name => {
    const p = byName.get(name);
    if (p && !used.has(p.name)) {
      out.push({ ...p });
      used.add(p.name);
    }
  });
  allPlayers.forEach(p => {
    if (!used.has(p.name)) {
      out.push({ ...p });
      used.add(p.name);
    }
  });
  return out;
}

export function hydrateIntlTeams(rawMap: Record<string, RawTeamDef> = INTL_RAW): Record<string, IntlTeam> {
  const out: Record<string, IntlTeam> = {};
  Object.keys(rawMap).forEach(tid => {
    const t = rawMap[tid];
    const t20BasePlayers: Player[] = t.p.map((row, idx) => ({
      id: `${tid.toLowerCase()}_${idx + 1}`,
      name: row[0],
      role: row[1],
      bat: row[2],
      bowl: row[3],
      pwr: row[4]
    }));
    const testBasePlayers: Player[] = t.p.map((row, idx) => ({
      id: `${tid.toLowerCase()}_${idx + 1}`,
      name: row[0],
      role: row[1],
      bat: row[5],
      bowl: row[6],
      pwr: row[7]
    }));
    out[tid] = {
      id: t.id,
      name: t.name,
      short: t.short,
      c1: t.c1,
      c2: t.c2,
      t20XI: t.t20XI || t20BasePlayers.slice(0, 11).map(p => p.name),
      t20Bench: t.t20Bench || t20BasePlayers.slice(11, 15).map(p => p.name),
      testXI: t.testXI || testBasePlayers.slice(0, 11).map(p => p.name),
      testBench: t.testBench || testBasePlayers.slice(11, 15).map(p => p.name),
      players: orderSquadByXI(t20BasePlayers, t.t20XI, t.t20Bench),
      testPlayers: orderSquadByXI(testBasePlayers, t.testXI, t.testBench)
    };
  });
  return out;
}

export const INTL_TEAMS: Record<string, IntlTeam> = hydrateIntlTeams(INTL_RAW);
