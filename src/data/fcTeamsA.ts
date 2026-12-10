import { buildFcLeagueBundle, FcRawTeamSpec } from './fcBuilders';

/* ==========================================================================
   1. INDIA — RANJI TROPHY (ALL 38 ASSOCIATIONS: 32 ELITE + 6 PLATE)
   ========================================================================== */
export const FC_IND_SPECS: FcRawTeamSpec[] = [
  // ELITE GROUP A (8)
  {
    id: 'IND_MUM', name: 'Mumbai', short: 'MUM', c1: '#1d4ed8', c2: '#fbbf24', group: 'ELITE A',
    squad: [
      'Rohit Sharma', 'Yashasvi Jaiswal', 'Shreyas Iyer',
      ['Ajinkya Rahane', 'MID', 79, 12, 66], ['Sarfaraz Khan', 'MID', 81, 14, 72],
      ['Prithvi Shaw', 'OPN', 75, 10, 82], ['Suryakumar Yadav', 'MID', 77, 14, 80],
      'Shivam Dube', ['Hardik Tamore', 'MID', 68, 10, 64],
      ['Shams Mulani', 'AR', 69, 77, 62], ['Tanush Kotian', 'AR', 66, 78, 60],
      ['Shardul Thakur', 'AR', 52, 74, 62], ['Tushar Deshpande', 'STK', 24, 76, 28],
      ['Mohit Avasthi', 'BWL', 20, 75, 22], ['Royston Dias', 'STK', 18, 73, 20]
    ]
  },
  {
    id: 'IND_BRD', name: 'Baroda', short: 'BRD', c1: '#f97316', c2: '#1e3a8a', group: 'ELITE A',
    squad: [
      ['Shashwat Rawat', 'OPN', 74, 12, 62], ['Jyotsnil Singh', 'OPN', 70, 12, 60],
      ['Vishnu Solanki', 'MID', 74, 14, 65], ['Mitesh Patel', 'MID', 68, 10, 62],
      ['Shivalik Sharma', 'MID', 70, 16, 66], 'Hardik Pandya',
      ['Krunal Pandya', 'AR', 72, 74, 70], ['Atit Sheth', 'AR', 63, 75, 62],
      ['Ninad Rathva', 'AR', 60, 74, 58], ['Mahesh Pithiya', 'BWL', 32, 75, 34],
      ['Bhargav Bhatt', 'BWL', 24, 77, 26], ['Lukman Meriwala', 'STK', 18, 74, 22],
      ['Akash Singh', 'STK', 19, 73, 22], ['Bhanu Pania', 'MID', 67, 22, 66],
      ['Rasikh Salam', 'BWL', 22, 74, 26]
    ]
  },
  {
    id: 'IND_JK', name: 'Jammu & Kashmir', short: 'J&K', c1: '#0f766e', c2: '#e2e8f0', group: 'ELITE A',
    squad: [
      ['Shubham Khajuria', 'OPN', 73, 12, 62], ['Qamran Iqbal', 'OPN', 70, 12, 60],
      ['Paras Dogra', 'MID', 77, 14, 64], ['Abdul Samad', 'MID', 72, 24, 79],
      ['Kanhaiya Wadhawan', 'MID', 68, 10, 62], ['Abid Mushtaq', 'AR', 62, 75, 60],
      ['Sahil Lotra', 'AR', 60, 74, 58], ['Auqib Nabi', 'BWL', 34, 79, 36],
      ['Yudhvir Singh', 'STK', 30, 75, 38], ['Umran Malik', 'STK', 18, 76, 22],
      ['Umar Nazir Mir', 'BWL', 22, 74, 24], ['Vivrant Sharma', 'AR', 68, 66, 68],
      ['Yawer Hassan', 'MID', 67, 12, 60], ['Lone Nasir', 'MID', 65, 18, 60],
      ['Vanshaj Sharma', 'BWL', 24, 72, 26]
    ]
  },
  {
    id: 'IND_ODS', name: 'Odisha', short: 'ODS', c1: '#eab308', c2: '#7c2d12', group: 'ELITE A',
    squad: [
      ['Anurag Sarangi', 'OPN', 70, 14, 60], ['Swastik Samal', 'OPN', 69, 12, 60],
      ['Subhranshu Senapati', 'MID', 75, 14, 62], ['Govinda Poddar', 'MID', 73, 45, 62],
      ['Sandeep Pattnaik', 'MID', 70, 12, 60], ['Rajesh Dhuper', 'MID', 68, 10, 60],
      ['Biplab Samantray', 'AR', 66, 68, 62], ['Suryakant Pradhan', 'AR', 55, 73, 60],
      ['Sumit Sharma', 'AR', 58, 72, 56], ['Rajesh Mohanty', 'BWL', 24, 76, 26],
      ['Debabrata Pradhan', 'BWL', 22, 74, 24], ['Basant Mohanty', 'STK', 20, 75, 22],
      ['Tarani Sa', 'BWL', 22, 72, 24], ['Kartik Biswal', 'MID', 67, 18, 60],
      ['Tapas Das', 'STK', 18, 71, 20]
    ]
  },
  {
    id: 'IND_MAH', name: 'Maharashtra', short: 'MAH', c1: '#f59e0b', c2: '#111827', group: 'ELITE A',
    squad: [
      'Ruturaj Gaikwad', ['Siddhesh Veer', 'OPN', 71, 45, 62],
      ['Ankit Bawne', 'MID', 76, 14, 64], ['Sachin Dhas', 'MID', 71, 14, 68],
      ['Nikhil Naik', 'MID', 69, 10, 65], ['Arshin Kulkarni', 'AR', 69, 68, 72],
      ['Azim Kazi', 'AR', 66, 73, 62], ['Satyajeet Bachhav', 'BWL', 34, 76, 36],
      ['Mukesh Choudhary', 'STK', 20, 77, 22], ['Rajvardhan Hangargekar', 'BWL', 36, 76, 46],
      ['Ramakrishna Ghosh', 'AR', 60, 73, 62], ['Prashant Solanki', 'BWL', 22, 74, 24],
      ['Hitesh Walunj', 'BWL', 24, 74, 26], ['Murtaza Trunkwala', 'OPN', 68, 12, 58],
      ['Mandar Bhandari', 'MID', 67, 10, 60]
    ]
  },
  {
    id: 'IND_SER', name: 'Services', short: 'SER', c1: '#475569', c2: '#38bdf8', group: 'ELITE A',
    squad: [
      ['Shubham Rohilla', 'OPN', 72, 12, 60], ['Suraj Vashisht', 'OPN', 69, 12, 60],
      ['Ravi Chauhan', 'MID', 73, 18, 62], ['Rajat Paliwal', 'MID', 75, 16, 64],
      ['Mohit Ahlawat', 'MID', 69, 10, 66], ['Lovekesh Bansal', 'MID', 68, 10, 60],
      ['Pulkit Narang', 'AR', 62, 77, 60], ['Arjun Sharma', 'AR', 60, 75, 58],
      ['Jayant Goyat', 'AR', 58, 72, 56], ['Varun Choudhary', 'BWL', 22, 75, 24],
      ['Poonam Poonia', 'STK', 20, 74, 22], ['Nitin Yadav', 'BWL', 20, 73, 22],
      ['Diwesh Pathania', 'BWL', 24, 74, 26], ['Nitin Tanwar', 'BWL', 24, 72, 24],
      ['Amit Shukla', 'BWL', 22, 73, 24]
    ]
  },
  {
    id: 'IND_MGL', name: 'Meghalaya', short: 'MGL', c1: '#16a34a', c2: '#fef08a', group: 'ELITE A',
    squad: [
      ['Kishan Lyngdoh', 'OPN', 67, 12, 58], ['Arpit Bhatewara', 'OPN', 66, 10, 58],
      ['Sumit Kumar', 'MID', 68, 10, 60], ['Ajay Duhan', 'MID', 69, 14, 60],
      ['Bamanbha Shangpliang', 'MID', 64, 14, 58], ['Jaskirat Singh Sachdeva', 'AR', 64, 66, 60],
      ['Dippu Sangma', 'AR', 62, 69, 60], ['Anirudh B', 'MID', 67, 14, 60],
      ['Swarajeet Das', 'BWL', 26, 70, 28], ['Chengkam Sangma', 'BWL', 22, 71, 24],
      ['Aryan Bora', 'BWL', 24, 71, 26], ['Akash Choudhary', 'STK', 30, 73, 36],
      ['Roshan Warbah', 'MID', 63, 18, 58], ['Ram Gurung', 'BWL', 22, 69, 24],
      ['Nafees Siddiqui', 'BWL', 20, 68, 22]
    ]
  },
  {
    id: 'IND_TRP', name: 'Tripura', short: 'TRP', c1: '#dc2626', c2: '#fde047', group: 'ELITE A',
    squad: [
      ['Bikramkumar Das', 'OPN', 69, 12, 60], ['Jeevanjot Singh', 'OPN', 72, 12, 60],
      ['Mandeep Singh', 'MID', 75, 16, 64], ['Sridam Paul', 'MID', 70, 12, 60],
      ['Srinivas Sharath', 'MID', 68, 10, 60], ['Rajat Dey', 'MID', 69, 16, 60],
      ['Parvez Sultan', 'AR', 61, 72, 60], ['Sankar Paul', 'AR', 58, 72, 56],
      ['Manisankar Murasingh', 'AR', 66, 77, 64], ['Rana Dutta', 'BWL', 24, 75, 26],
      ['Abhijit Sarkar', 'STK', 20, 74, 22], ['Ajay Sarkar', 'BWL', 22, 73, 24],
      ['Saurabh Das', 'BWL', 24, 71, 26], ['Tejasvi Jaiswal', 'OPN', 67, 12, 60],
      ['Bikramjit Debnath', 'BWL', 20, 71, 22]
    ]
  },

  // ELITE GROUP B (8)
  {
    id: 'IND_VID', name: 'Vidarbha', short: 'VID', c1: '#b91c1c', c2: '#facc15', group: 'ELITE B',
    squad: [
      ['Atharva Taide', 'OPN', 76, 18, 66], ['Dhruv Shorey', 'OPN', 77, 12, 64],
      ['Karun Nair', 'MID', 82, 18, 68], ['Yash Rathod', 'MID', 77, 14, 66],
      ['Danish Malewar', 'MID', 74, 14, 62], ['Akshay Wadkar', 'MID', 78, 10, 64],
      ['Jitesh Sharma', 'MID', 66, 10, 74], ['Harsh Dubey', 'AR', 68, 82, 64],
      ['Aditya Sarwate', 'AR', 62, 79, 58], ['Parth Rekhade', 'AR', 60, 75, 58],
      ['Umesh Yadav', 'STK', 34, 75, 48], ['Yash Thakur', 'STK', 22, 77, 26],
      ['Darshan Nalkande', 'BWL', 28, 76, 32], ['Nachiket Bhute', 'BWL', 30, 75, 34],
      ['Praful Hinge', 'STK', 18, 73, 20]
    ]
  },
  {
    id: 'IND_GUJ', name: 'Gujarat', short: 'GUJ', c1: '#ea580c', c2: '#0f172a', group: 'ELITE B',
    squad: [
      ['Priyank Panchal', 'OPN', 79, 12, 64], ['Aarya Desai', 'OPN', 73, 14, 62],
      ['Manan Hingrajia', 'MID', 74, 14, 62], ['Jaymeet Patel', 'MID', 73, 18, 62],
      ['Urvil Patel', 'MID', 72, 10, 74], ['Umang Kumar', 'MID', 70, 14, 60],
      'Axar Patel', ['Vishal Jayswal', 'AR', 62, 74, 60],
      ['Siddharth Desai', 'BWL', 30, 79, 32], ['Chintan Gaja', 'BWL', 32, 78, 34],
      ['Arzan Nagwaswalla', 'STK', 20, 78, 22], ['Priyajitsing Jadeja', 'BWL', 24, 75, 26],
      ['Ravi Bishnoi', 'BWL', 26, 77, 30], ['Tejas Patel', 'BWL', 22, 74, 24],
      ['Kshitij Patel', 'MID', 68, 14, 60]
    ]
  },
  {
    id: 'IND_HP', name: 'Himachal Pradesh', short: 'HP', c1: '#0284c7', c2: '#fef3c7', group: 'ELITE B',
    squad: [
      ['Prashant Chopra', 'OPN', 75, 12, 64], ['Shubham Arora', 'OPN', 72, 12, 62],
      ['Ankit Kalsi', 'MID', 74, 18, 62], ['Nikhil Gangta', 'MID', 73, 14, 62],
      ['Ekant Sen', 'MID', 71, 14, 62], ['Prashant Tomar', 'MID', 68, 12, 60],
      ['Rishi Dhawan', 'AR', 71, 78, 68], ['Mayank Dagar', 'AR', 58, 76, 60],
      ['Akash Vasisht', 'AR', 68, 72, 64], ['Vaibhav Arora', 'STK', 20, 77, 22],
      ['Kanwar Abhinay', 'BWL', 22, 74, 24], ['Divesh Sharma', 'BWL', 22, 73, 24],
      ['Mukul Negi', 'BWL', 24, 73, 26], ['Arpit Guleria', 'STK', 20, 74, 22],
      ['Sumeet Verma', 'MID', 69, 20, 64]
    ]
  },
  {
    id: 'IND_RAJ', name: 'Rajasthan', short: 'RAJ', c1: '#db2777', c2: '#fde047', group: 'ELITE B',
    squad: [
      ['Abhijeet Tomar', 'OPN', 72, 12, 64], ['Yash Kothari', 'OPN', 71, 12, 60],
      ['Deepak Hooda', 'MID', 75, 58, 72], ['Mahipal Lomror', 'MID', 76, 48, 70],
      ['Salman Khan', 'MID', 72, 12, 62], ['Kunal Singh Rathore', 'MID', 71, 10, 64],
      ['Manav Suthar', 'AR', 64, 79, 60], ['Kukna Ajay Singh', 'AR', 60, 73, 58],
      ['Deepak Chahar', 'AR', 46, 71, 56], 'Ravi Bishnoi', ['Khaleel Ahmed', 'STK', 18, 76, 22],
      ['Aniket Choudhary', 'BWL', 20, 77, 22], ['Arafat Khan', 'BWL', 22, 74, 24],
      ['Ram Chouhan', 'MID', 69, 14, 60], ['Sahil Dhiwan', 'STK', 20, 73, 22]
    ]
  },
  {
    id: 'IND_HYD', name: 'Hyderabad', short: 'HYD', c1: '#f97316', c2: '#1e293b', group: 'ELITE B',
    squad: [
      ['Tanmay Agarwal', 'OPN', 77, 14, 65], ['Abhirath Reddy', 'OPN', 72, 12, 62],
      'Tilak Varma', ['Rohit Rayudu', 'MID', 74, 38, 62],
      ['Rahul Singh Gahlaut', 'MID', 72, 14, 62], ['K Nitesh Reddy', 'MID', 70, 12, 62],
      ['Chandan Sahani', 'MID', 69, 14, 60], ['Tanay Thyagarajan', 'AR', 62, 77, 60],
      ['Aniketh Reddy', 'AR', 58, 75, 58], 'Mohammed Siraj',
      ['Chama Milind', 'STK', 26, 77, 30], ['Rakshann Readdi', 'BWL', 22, 74, 24],
      ['Saranu Nishanth', 'BWL', 20, 73, 22], ['Pragnay Reddy', 'MID', 67, 10, 60],
      ['T Ravi Teja', 'AR', 60, 74, 60]
    ]
  },
  {
    id: 'IND_UTK', name: 'Uttarakhand', short: 'UTK', c1: '#059669', c2: '#fffbeb', group: 'ELITE B',
    squad: [
      ['Priyanshu Khanduri', 'OPN', 71, 14, 60], ['Avneesh Sudha', 'OPN', 70, 18, 60],
      ['Kunal Chandela', 'MID', 74, 16, 62], ['Aditya Tare', 'MID', 72, 10, 64],
      ['Ravikumar Samarth', 'MID', 75, 14, 62], ['Yuvraj Chaudhary', 'AR', 68, 68, 66],
      ['Swapnil Singh', 'AR', 64, 75, 62], ['Deepak Dhapola', 'BWL', 26, 77, 28],
      ['Mayank Mishra', 'BWL', 28, 76, 28], ['Abhay Negi', 'BWL', 28, 74, 30],
      ['Devendra Singh Bora', 'STK', 20, 73, 22], ['Rajan Kumar', 'BWL', 20, 73, 22],
      ['Akhil Rawat', 'MID', 67, 10, 60], ['Shashwat Dangwal', 'MID', 68, 12, 60],
      ['Himanshu Bisht', 'BWL', 22, 72, 24]
    ]
  },
  {
    id: 'IND_AND', name: 'Andhra', short: 'AND', c1: '#2563eb', c2: '#facc15', group: 'ELITE B',
    squad: [
      ['CR Gnaneshwar', 'OPN', 71, 12, 60], ['Shaik Rasheed', 'OPN', 74, 14, 62],
      ['Hanuma Vihari', 'MID', 79, 32, 64], ['Ricky Bhui', 'MID', 78, 14, 65],
      ['Karan Shinde', 'MID', 72, 16, 62], ['Srikar Bharat', 'MID', 73, 10, 62],
      'Nitish Kumar Reddy', ['Tripurana Vijay', 'AR', 60, 75, 58],
      ['Lalith Mohan', 'BWL', 24, 76, 26], ['Shoaib Md Khan', 'AR', 58, 75, 56],
      ['Cheepurapalli Stephen', 'STK', 20, 76, 22], ['KV Sasikanth', 'BWL', 26, 76, 28],
      ['Prithvi Raj Yarra', 'STK', 18, 75, 22], ['Ashwin Hebbar', 'MID', 71, 42, 66],
      ['PVSN Raju', 'BWL', 20, 72, 22]
    ]
  },
  {
    id: 'IND_PDC', name: 'Puducherry', short: 'PDC', c1: '#0891b2', c2: '#f8fafc', group: 'ELITE B',
    squad: [
      ['Ajay Rohera', 'OPN', 70, 10, 62], ['Neyan Shyam Kangayan', 'OPN', 68, 12, 58],
      ['Paras Ratnaparkhe', 'MID', 70, 14, 60], ['Anand Bais', 'MID', 69, 12, 60],
      ['Arun Karthik', 'MID', 73, 10, 62], ['Marimuthu Vikneshwaran', 'MID', 67, 14, 58],
      ['Fabid Ahmed', 'AR', 62, 73, 60], ['Aman Hakim Khan', 'AR', 66, 71, 68],
      ['Sagar Udeshi', 'BWL', 22, 76, 24], ['Gourav Yadav', 'STK', 24, 78, 26],
      ['Ankit Sharma', 'BWL', 38, 75, 40], ['Saurabh Yadav', 'BWL', 22, 73, 24],
      ['Abhishek Nayar', 'AR', 65, 68, 62], ['Premraj Rajavelu', 'MID', 66, 12, 58],
      ['Vijai Raja', 'STK', 18, 71, 20]
    ]
  },

  // ELITE GROUP C (8)
  {
    id: 'IND_HAR', name: 'Haryana', short: 'HAR', c1: '#15803d', c2: '#fbbf24', group: 'ELITE C',
    squad: [
      ['Ankit Kumar', 'OPN', 76, 14, 64], ['Lakshhya Dalal', 'OPN', 71, 12, 62],
      ['Himanshu Rana', 'MID', 75, 16, 64], ['Yuvraj Singh', 'MID', 71, 14, 62],
      ['Nishant Sindhu', 'AR', 72, 76, 65], ['Kapil Hooda', 'MID', 70, 10, 62],
      ['Sumit Kumar', 'AR', 66, 76, 64], ['Rahul Tewatia', 'AR', 69, 73, 72],
      ['Jayant Yadav', 'AR', 61, 77, 58], ['Anshul Kamboj', 'BWL', 30, 81, 34],
      ['Harshal Patel', 'STK', 30, 77, 36], ['Aman Kumar', 'BWL', 24, 75, 26],
      ['Ajit Chahal', 'STK', 20, 76, 22], ['Yuzvendra Chahal', 'BWL', 16, 70, 20],
      ['Rohit Sharma', 'MID', 70, 10, 62]
    ]
  },
  {
    id: 'IND_KER', name: 'Kerala', short: 'KER', c1: '#047857', c2: '#facc15', group: 'ELITE C',
    squad: [
      ['Rohan Kunnummal', 'OPN', 76, 12, 70], ['Akshay Chandran', 'OPN', 71, 56, 60],
      'Sanju Samson', ['Sachin Baby', 'MID', 79, 22, 65],
      ['Salman Nizar', 'MID', 74, 14, 64], ['Mohammed Azharuddeen', 'MID', 74, 10, 68],
      ['Jalaj Saxena', 'AR', 68, 82, 62], ['Aditya Sarwate', 'AR', 62, 78, 58],
      ['Baba Aparajith', 'MID', 74, 58, 62], ['Basil Thampi', 'STK', 22, 76, 26],
      ['MD Nidheesh', 'BWL', 24, 78, 26], ['Nedumankuzhy Basil', 'STK', 20, 75, 22],
      ['Eden Apple Tom', 'BWL', 22, 74, 24], ['Vishnu Vinod', 'MID', 72, 10, 70],
      ['Vaisakh Chandran', 'BWL', 22, 73, 24]
    ]
  },
  {
    id: 'IND_KAR', name: 'Karnataka', short: 'KAR', c1: '#eab308', c2: '#b91c1c', group: 'ELITE C',
    squad: [
      ['Mayank Agarwal', 'OPN', 80, 12, 68], ['Nikin Jose', 'OPN', 74, 14, 62],
      'KL Rahul', ['Devdutt Padikkal', 'MID', 78, 14, 68],
      ['Karun Nair', 'MID', 78, 16, 65], ['Smaran Ravichandran', 'MID', 75, 14, 64],
      ['Krishnan Shrijith', 'MID', 71, 10, 62], ['Shreyas Gopal', 'AR', 65, 79, 62],
      ['Hardik Raj', 'AR', 58, 74, 60], 'Prasidh Krishna',
      ['Vidwath Kaverappa', 'BWL', 22, 81, 24], ['Vasuki Koushik', 'STK', 20, 79, 22],
      ['Vijaykumar Vyshak', 'BWL', 26, 78, 28], ['Abhilash Shetty', 'STK', 18, 76, 20],
      ['Manish Pandey', 'MID', 75, 14, 65]
    ]
  },
  {
    id: 'IND_BEN', name: 'Bengal', short: 'BEN', c1: '#0f172a', c2: '#38bdf8', group: 'ELITE C',
    squad: [
      ['Abhimanyu Easwaran', 'OPN', 81, 12, 64], ['Sudip Chatterjee', 'OPN', 75, 14, 62],
      ['Sudip Kumar Gharami', 'MID', 76, 14, 64], ['Anustup Majumdar', 'MID', 78, 14, 64],
      ['Abishek Porel', 'MID', 74, 10, 68], ['Wriddhiman Saha', 'MID', 75, 10, 64],
      ['Shahbaz Ahmed', 'AR', 69, 78, 66], ['Pradipta Pramanik', 'AR', 60, 74, 58],
      'Mohammed Shami', 'Akash Deep', ['Mukesh Kumar', 'STK', 18, 76, 22],
      ['Ishan Porel', 'STK', 20, 76, 22], ['Suraj Sindhu Jaiswal', 'BWL', 28, 76, 30],
      ['Rohit Kumar', 'BWL', 22, 74, 24], ['Sumanta Gupta', 'MID', 69, 14, 60]
    ]
  },
  {
    id: 'IND_PUN', name: 'Punjab', short: 'PUN', c1: '#dc2626', c2: '#f8fafc', group: 'ELITE C',
    squad: [
      'Shubman Gill', ['Prabhsimran Singh', 'OPN', 75, 10, 76],
      ['Anmolpreet Singh', 'MID', 75, 14, 64], ['Nehal Wadhera', 'MID', 74, 16, 70],
      ['Naman Dhir', 'MID', 73, 42, 72], ['Pukhraj Mann', 'MID', 70, 14, 62],
      ['Sanvir Singh', 'AR', 66, 70, 66], ['Ramandeep Singh', 'AR', 68, 68, 72],
      'Abhishek Sharma', 'Arshdeep Singh', ['Gurnoor Brar', 'BWL', 24, 77, 28],
      ['Mayank Markande', 'BWL', 28, 77, 30], ['Baltej Singh', 'STK', 22, 76, 24],
      ['Siddarth Kaul', 'STK', 20, 75, 22], ['Jass Inder', 'BWL', 20, 73, 22]
    ]
  },
  {
    id: 'IND_UP', name: 'Uttar Pradesh', short: 'UP', c1: '#0284c7', c2: '#dc2626', group: 'ELITE C',
    squad: [
      ['Aryan Juyal', 'OPN', 76, 10, 66], ['Madhav Kaushik', 'OPN', 73, 12, 62],
      ['Priyam Garg', 'MID', 74, 14, 65], 'Rinku Singh',
      ['Nitish Rana', 'MID', 74, 48, 72], 'Dhruv Jurel',
      ['Sameer Rizvi', 'MID', 73, 18, 74], ['Saurabh Kumar', 'AR', 64, 80, 62],
      ['Shivam Mavi', 'BWL', 32, 77, 36], 'Kuldeep Yadav',
      ['Yash Dayal', 'STK', 18, 79, 20], ['Bhuvneshwar Kumar', 'BWL', 38, 79, 40],
      ['Ankit Rajpoot', 'STK', 20, 75, 22], ['Aqib Khan', 'BWL', 22, 75, 24],
      ['Vipraj Nigam', 'AR', 62, 75, 64]
    ]
  },
  {
    id: 'IND_MP', name: 'Madhya Pradesh', short: 'MP', c1: '#2563eb', c2: '#fef08a', group: 'ELITE C',
    squad: [
      ['Yash Dubey', 'OPN', 76, 12, 62], ['Harsh Gawli', 'OPN', 74, 10, 64],
      ['Shubham Sharma', 'MID', 78, 28, 64], ['Rajat Patidar', 'MID', 79, 14, 70],
      ['Harpreet Singh Bhatia', 'MID', 75, 14, 64], ['Venkatesh Iyer', 'AR', 75, 71, 74],
      ['Saransh Jain', 'AR', 67, 79, 62], ['Kumar Kartikeya', 'BWL', 26, 80, 28],
      ['Avesh Khan', 'STK', 20, 79, 24], ['Kulwant Khejroliya', 'STK', 18, 76, 20],
      ['Anubhav Agarwal', 'BWL', 22, 75, 24], ['Aryan Pandey', 'BWL', 22, 74, 24],
      ['Mantri Himanshu', 'MID', 71, 10, 62], ['Gaurav Yadav', 'BWL', 24, 77, 26],
      ['Arshad Khan', 'AR', 60, 74, 62]
    ]
  },
  {
    id: 'IND_BHR', name: 'Bihar', short: 'BHR', c1: '#ca8a04', c2: '#1e3a8a', group: 'ELITE C',
    squad: [
      ['Vaibhav Suryavanshi', 'OPN', 73, 12, 78], ['Sharman Nigrodh', 'OPN', 68, 12, 58],
      ['Sakibul Gani', 'MID', 75, 28, 64], ['Babul Kumar', 'MID', 71, 14, 60],
      ['Raghavendra Pratap', 'MID', 68, 14, 60], ['Bipin Saurabh', 'MID', 70, 10, 64],
      ['Ayush Loharuka', 'MID', 68, 10, 60], ['Sachin Kumar Singh', 'AR', 60, 72, 58],
      ['Rishav Raj', 'AR', 62, 68, 60], ['Veer Pratap Singh', 'STK', 20, 76, 22],
      ['Ashutosh Aman', 'BWL', 28, 77, 28], ['Himanshu Singh', 'BWL', 24, 73, 24],
      ['Sakib Hussain', 'STK', 20, 74, 22], ['Nawaz Khan', 'BWL', 22, 71, 24],
      ['Malay Raj', 'BWL', 20, 70, 22]
    ]
  },

  // ELITE GROUP D (8)
  {
    id: 'IND_SAU', name: 'Saurashtra', short: 'SAU', c1: '#f97316', c2: '#0f172a', group: 'ELITE D',
    squad: [
      ['Harvik Desai', 'OPN', 75, 10, 64], ['Tarang Gohel', 'OPN', 71, 12, 60],
      ['Cheteshwar Pujara', 'MID', 83, 12, 56], ['Sheldon Jackson', 'MID', 77, 10, 66],
      ['Arpit Vasavada', 'MID', 76, 24, 62], ['Chirag Jani', 'AR', 69, 77, 64],
      'Ravindra Jadeja', ['Prerak Mankad', 'AR', 68, 73, 66],
      ['Dharmendrasinh Jadeja', 'BWL', 32, 81, 34], ['Jaydev Unadkat', 'STK', 30, 82, 34],
      ['Chetan Sakariya', 'STK', 20, 76, 22], ['Parth Bhut', 'BWL', 36, 76, 38],
      ['Yuvrajsinh Dodiya', 'BWL', 24, 75, 26], ['Vishvaraj Jadeja', 'MID', 72, 18, 64],
      ['Hiten Kanbi', 'BWL', 20, 73, 22]
    ]
  },
  {
    id: 'IND_TN', name: 'Tamil Nadu', short: 'TN', c1: '#fbbf24', c2: '#991b1b', group: 'ELITE D',
    squad: [
      ['N Jagadeesan', 'OPN', 78, 10, 66], 'Sai Sudharsan',
      ['Baba Indrajith', 'MID', 79, 24, 64], ['Pradosh Ranjan Paul', 'MID', 76, 14, 64],
      ['Vijay Shankar', 'AR', 73, 66, 66], ['Shahrukh Khan', 'MID', 72, 32, 74],
      ['Andre Siddarth', 'MID', 73, 14, 62], 'Washington Sundar',
      'Ravichandran Ashwin', ['R Sai Kishore', 'BWL', 36, 82, 38],
      ['Sandeep Warrier', 'STK', 20, 78, 22], 'Varun Chakaravarthy',
      ['Gurjapneet Singh', 'BWL', 22, 77, 24], ['Mohamed Ali', 'AR', 60, 74, 58],
      ['Sonu Yadav', 'BWL', 26, 75, 28]
    ]
  },
  {
    id: 'IND_DEL', name: 'Delhi', short: 'DEL', c1: '#1e40af', c2: '#38bdf8', group: 'ELITE D',
    squad: [
      ['Sanat Sangwan', 'OPN', 74, 12, 62], ['Yash Dhull', 'OPN', 75, 14, 64],
      'Virat Kohli', 'Rishabh Pant', ['Ayush Badoni', 'MID', 75, 42, 70],
      ['Himmat Singh', 'MID', 74, 16, 65], ['Anuj Rawat', 'MID', 71, 10, 68],
      ['Sumit Mathur', 'AR', 64, 73, 60], ['Hrithik Shokeen', 'AR', 62, 74, 60],
      'Harshit Rana', ['Navdeep Saini', 'STK', 24, 78, 28],
      ['Ishant Sharma', 'STK', 22, 78, 24], ['Simarjeet Singh', 'BWL', 22, 76, 26],
      ['Siddhant Sharma', 'STK', 20, 75, 22], ['Shivam Sharma', 'BWL', 24, 74, 26]
    ]
  },
  {
    id: 'IND_RLY', name: 'Railways', short: 'RLY', c1: '#1e293b', c2: '#fbbf24', group: 'ELITE D',
    squad: [
      ['Vivek Singh', 'OPN', 73, 12, 64], ['Suraj Ahuja', 'OPN', 70, 12, 60],
      ['Pratham Singh', 'MID', 75, 14, 64], ['Mohammad Saif', 'MID', 73, 14, 62],
      ['Upendra Yadav', 'MID', 76, 10, 65], ['Ashutosh Sharma', 'MID', 72, 16, 76],
      ['Karn Sharma', 'AR', 63, 77, 64], ['Yuvraj Singh', 'BWL', 26, 75, 28],
      ['Himanshu Sangwan', 'BWL', 24, 78, 26], ['Akash Pandey', 'BWL', 26, 75, 28],
      ['Kunal Yadav', 'STK', 20, 74, 22], ['Ayan Chaudhari', 'BWL', 22, 73, 24],
      ['Shivam Chaudhary', 'MID', 70, 32, 62], ['Bhargav Merai', 'MID', 72, 14, 62],
      ['Adarsh Singh', 'OPN', 69, 12, 60]
    ]
  },
  {
    id: 'IND_CHD', name: 'Chandigarh', short: 'CHD', c1: '#059669', c2: '#f43f5e', group: 'ELITE D',
    squad: [
      ['Manan Vohra', 'OPN', 76, 12, 68], ['Arslan Khan', 'OPN', 73, 12, 62],
      ['Shivam Bhambri', 'MID', 72, 14, 62], ['Ankit Kaushik', 'MID', 72, 24, 62],
      ['Mayank Sidhu', 'MID', 70, 10, 62], ['Kunal Mahajan', 'MID', 71, 14, 60],
      ['Raj Angad Bawa', 'AR', 67, 74, 68], ['Gurinder Singh', 'AR', 60, 75, 58],
      ['Nishunk Birla', 'BWL', 28, 76, 30], ['Vishu Kashyap', 'BWL', 26, 75, 28],
      ['Sandeep Sharma', 'STK', 20, 79, 22], ['Jagjit Singh Sandhu', 'BWL', 22, 75, 24],
      ['Rohit Dhanda', 'BWL', 22, 73, 24], ['Amrit Lubana', 'AR', 62, 70, 60],
      ['Taranpreet Singh', 'MID', 68, 14, 60]
    ]
  },
  {
    id: 'IND_JHK', name: 'Jharkhand', short: 'JHK', c1: '#15803d', c2: '#facc15', group: 'ELITE D',
    squad: [
      ['Nazim Siddiqui', 'OPN', 72, 12, 64], ['Sharandeep Singh', 'OPN', 71, 12, 60],
      ['Virat Singh', 'MID', 76, 14, 65], 'Ishan Kishan',
      ['Kumar Kushagra', 'MID', 74, 10, 68], ['Saurabh Tiwary', 'MID', 75, 12, 66],
      ['Anukul Roy', 'AR', 66, 77, 66], ['Utkarsh Singh', 'AR', 68, 74, 62],
      ['Shahbaz Nadeem', 'BWL', 32, 78, 34], ['Varun Aaron', 'STK', 20, 76, 24],
      ['Vikash Kumar', 'BWL', 24, 75, 26], ['Vivekanand Tiwari', 'BWL', 22, 74, 24],
      ['Manishi', 'BWL', 24, 74, 24], ['Supriyo Chakraborty', 'STK', 20, 73, 22],
      ['Aryaman Sen', 'MID', 69, 14, 60]
    ]
  },
  {
    id: 'IND_CHH', name: 'Chhattisgarh', short: 'CHH', c1: '#0e7490', c2: '#fde047', group: 'ELITE D',
    squad: [
      ['Eknath Kerkar', 'OPN', 71, 10, 64], ['Anuj Tiwary', 'OPN', 70, 14, 60],
      ['Amandeep Khare', 'MID', 77, 16, 64], ['Sanjeet Desai', 'MID', 72, 14, 62],
      ['Ayush Pandey', 'MID', 71, 12, 62], ['Ashutosh Singh', 'MID', 71, 14, 62],
      ['Shashank Singh', 'AR', 72, 68, 74], ['Ajay Mandal', 'AR', 64, 77, 62],
      ['Sumit Ruikar', 'BWL', 28, 76, 28], ['Ravi Kiran', 'STK', 20, 75, 22],
      ['Ashish Chouhan', 'BWL', 22, 74, 24], ['Sourabh Majumdar', 'BWL', 22, 74, 24],
      ['Jivesh Butte', 'BWL', 24, 73, 24], ['Gagandeep Singh', 'AR', 58, 72, 58],
      ['Shubham Agarwal', 'BWL', 24, 73, 26]
    ]
  },
  {
    id: 'IND_ASM', name: 'Assam', short: 'ASM', c1: '#1d4ed8', c2: '#dc2626', group: 'ELITE D',
    squad: [
      ['Rahul Hazarika', 'OPN', 71, 12, 60], ['Parvez Aziz', 'OPN', 70, 12, 60],
      ['Riyan Parag', 'MID', 78, 66, 76], ['Sibsankar Roy', 'MID', 73, 30, 62],
      ['Denish Das', 'MID', 72, 14, 62], ['Sumit Ghadigaonkar', 'MID', 70, 10, 62],
      ['Swarupam Purkayastha', 'AR', 64, 73, 60], ['Abhishek Thakuri', 'MID', 68, 10, 62],
      ['Mukhtar Hussain', 'BWL', 24, 76, 26], ['Rahul Singh', 'BWL', 26, 76, 28],
      ['Akash Sengupta', 'BWL', 24, 74, 26], ['Mrinmoy Dutta', 'STK', 20, 73, 22],
      ['Bhargav Dutta', 'BWL', 22, 72, 24], ['Kunal Saikia', 'MID', 69, 10, 60],
      ['Darshan Rajbongshi', 'BWL', 20, 72, 22]
    ]
  },

  // PLATE GROUP (6)
  {
    id: 'IND_GOA', name: 'Goa', short: 'GOA', c1: '#0284c7', c2: '#fbbf24', group: 'PLATE',
    squad: [
      ['Suyash Prabhudessai', 'OPN', 76, 18, 66], ['Ishaan Gadekar', 'OPN', 71, 12, 60],
      ['Snehal Kauthankar', 'MID', 77, 22, 65], ['Kashyap Bakhale', 'MID', 74, 14, 62],
      ['Darshan Misal', 'AR', 70, 76, 62], ['Krishnamurthy Siddharth', 'MID', 73, 14, 62],
      ['Samar Dubhashi', 'MID', 68, 10, 62], ['Arjun Tendulkar', 'AR', 58, 74, 62],
      ['Mohit Redkar', 'BWL', 32, 76, 34], ['Heramb Parab', 'BWL', 26, 74, 28],
      ['Lakshay Garg', 'STK', 22, 75, 24], ['Vijesh Prabhudessai', 'BWL', 20, 73, 22],
      ['Deepraj Gaonkar', 'AR', 60, 72, 60], ['Manthan Khutkar', 'MID', 67, 14, 60],
      ['Shubham Tari', 'BWL', 20, 72, 22]
    ]
  },
  {
    id: 'IND_NGL', name: 'Nagaland', short: 'NGL', c1: '#0f766e', c2: '#fbbf24', group: 'PLATE',
    squad: [
      ['Joshua Ozukum', 'OPN', 67, 12, 58], ['Sedezhalie Rupreo', 'OPN', 68, 12, 58],
      ['Rongsen Jonathan', 'MID', 72, 28, 62], ['Chetan Bist', 'MID', 71, 10, 62],
      ['Nischal Dega', 'MID', 70, 14, 60], ['Hem Chetri', 'MID', 66, 12, 58],
      ['Jagadeesha Suchith', 'AR', 62, 77, 62], ['Imliwati Lemtur', 'AR', 58, 73, 58],
      ['Nagaho Chishi', 'BWL', 24, 71, 26], ['Dip Borah', 'BWL', 22, 71, 24],
      ['Khrievitso Kense', 'BWL', 24, 72, 24], ['Chopise Hopongkyu', 'STK', 20, 70, 22],
      ['Tahmeed Rahman', 'BWL', 20, 69, 22], ['Orenthung Ngullie', 'MID', 64, 14, 58],
      ['Akavi Yeptho', 'BWL', 20, 68, 22]
    ]
  },
  {
    id: 'IND_MIZ', name: 'Mizoram', short: 'MIZ', c1: '#2563eb', c2: '#f8fafc', group: 'PLATE',
    squad: [
      ['Lalhmangaiha', 'OPN', 65, 12, 56], ['Marty Lalrinhlua', 'OPN', 64, 12, 56],
      ['Agni Chopra', 'MID', 76, 14, 68], ['Jehu Anderson', 'MID', 68, 10, 60],
      ['KC Cariappa', 'BWL', 30, 74, 34], ['Mohit Jangra', 'AR', 62, 74, 62],
      ['Vikash Kumar', 'MID', 66, 18, 58], ['G Lalbiakvela', 'AR', 56, 70, 56],
      ['Remruatdika Ralte', 'BWL', 22, 69, 24], ['Bobby Zothansanga', 'STK', 20, 70, 22],
      ['Sumit Lama', 'BWL', 22, 69, 24], ['Lalhruaizela', 'MID', 64, 14, 58],
      ['F Lalmuanzuala', 'MID', 63, 12, 58], ['Naveen Gurung', 'BWL', 20, 68, 22],
      ['Joseph Lalthankhuma', 'MID', 62, 14, 56]
    ]
  },
  {
    id: 'IND_SIK', name: 'Sikkim', short: 'SIK', c1: '#b91c1c', c2: '#e2e8f0', group: 'PLATE',
    squad: [
      ['Nilesh Lamichaney', 'OPN', 68, 12, 58], ['Pankaj Kumar Rawat', 'OPN', 66, 12, 58],
      ['Ashish Thapa', 'MID', 70, 10, 60], ['Arun Chettri', 'MID', 67, 14, 58],
      ['Ankur Malik', 'AR', 64, 72, 60], ['Palzor Tamang', 'AR', 60, 73, 58],
      ['Lee Yong Lepcha', 'MID', 66, 18, 58], ['Parth Palawat', 'MID', 65, 14, 58],
      ['Md Saptulla', 'BWL', 24, 71, 26], ['Sumit Singh', 'BWL', 22, 71, 24],
      ['Roshan Kumar Prasad', 'STK', 20, 70, 22], ['Tarun Sharma', 'BWL', 22, 69, 24],
      ['Bhim Luitel', 'BWL', 20, 69, 22], ['Kranthi Kumar', 'MID', 64, 14, 58],
      ['Robin Limboo', 'MID', 63, 12, 56]
    ]
  },
  {
    id: 'IND_MNP', name: 'Manipur', short: 'MNP', c1: '#7c3aed', c2: '#fde047', group: 'PLATE',
    squad: [
      ['Karnajit Yumnam', 'OPN', 67, 12, 58], ['Basir Rahman', 'OPN', 66, 12, 58],
      ['Langlonyamba Meitan Keishangbam', 'MID', 69, 14, 60], ['Johnson Singh', 'MID', 68, 16, 60],
      ['Prafullomani Singh', 'MID', 67, 10, 60], ['Kangabam Priyojit', 'MID', 66, 14, 58],
      ['Pheiroijam Jotin', 'AR', 60, 73, 60], ['Kishan Singha', 'BWL', 26, 73, 28],
      ['Bishworjit Konthoujam', 'BWL', 24, 73, 26], ['Rex Rajkumar', 'STK', 26, 74, 28],
      ['L Kishan Singha', 'BWL', 22, 70, 24], ['Al Bashid Muhammed', 'MID', 65, 14, 58],
      ['Chingakham Bidash', 'BWL', 20, 70, 22], ['Ulenyai Khwairakpam', 'OPN', 64, 12, 58],
      ['Sultan Karim', 'BWL', 20, 69, 22]
    ]
  },
  {
    id: 'IND_ARP', name: 'Arunachal Pradesh', short: 'ARP', c1: '#0369a1', c2: '#fef08a', group: 'PLATE',
    squad: [
      ['Neelam Obi', 'OPN', 66, 12, 58], ['Techi Doria', 'OPN', 65, 14, 58],
      ['Kamsha Yangfo', 'MID', 68, 10, 60], ['Siddharth Balodi', 'MID', 67, 14, 58],
      ['Hardik Varma', 'MID', 66, 14, 58], ['Nabam Abo', 'AR', 58, 71, 58],
      ['Nabam Tempol', 'AR', 58, 70, 56], ['Yab Niya', 'BWL', 22, 70, 24],
      ['TNR Mohith', 'BWL', 24, 71, 26], ['Sandeep Thakur', 'STK', 20, 70, 22],
      ['Biki Kumar', 'BWL', 20, 69, 22], ['Prince Yadav', 'STK', 22, 72, 24],
      ['Limar Dabi', 'BWL', 20, 68, 22], ['Techi Neri', 'MID', 64, 14, 56],
      ['Licha Tehi', 'MID', 63, 12, 56]
    ]
  }
];

/* ==========================================================================
   2. ENGLAND — COUNTY CHAMPIONSHIP (ALL 18 COUNTIES: DIV 1 [10] & DIV 2 [8])
   ========================================================================== */
export const FC_ENG_SPECS: FcRawTeamSpec[] = [
  // DIVISION 1 (10)
  {
    id: 'ENG_SUR', name: 'Surrey', short: 'SUR', c1: '#78350f', c2: '#38bdf8', group: 'DIVISION 1',
    squad: [
      ['Rory Burns', 'OPN', 80, 12, 64], ['Dom Sibley', 'OPN', 79, 12, 58],
      'Ollie Pope', 'Jamie Smith', ['Ben Foakes', 'MID', 78, 10, 62],
      ['Dan Lawrence', 'MID', 77, 45, 68], ['Sam Curran', 'AR', 71, 78, 70],
      ['Will Jacks', 'AR', 74, 68, 74], ['Jordan Clark', 'AR', 66, 77, 66],
      ['Tom Lawes', 'BWL', 36, 78, 38], 'Gus Atkinson',
      ['Dan Worrall', 'STK', 22, 82, 24], ['Kemar Roach', 'STK', 22, 81, 24],
      ['Sean Abbott', 'BWL', 40, 77, 46], ['Cameron Steel', 'AR', 62, 73, 60]
    ]
  },
  {
    id: 'ENG_HAM', name: 'Hampshire', short: 'HAM', c1: '#1e3a8a', c2: '#facc15', group: 'DIVISION 1',
    squad: [
      ['Fletcha Middleton', 'OPN', 73, 12, 62], ['Toby Albert', 'OPN', 72, 12, 62],
      ['Nick Gubbins', 'MID', 77, 16, 62], ['James Vince', 'MID', 80, 16, 68],
      ['Tom Prest', 'MID', 74, 38, 66], ['Ben Brown', 'MID', 76, 10, 64],
      ['Liam Dawson', 'AR', 74, 81, 66], ['James Fuller', 'AR', 62, 77, 66],
      ['Keith Barker', 'AR', 58, 79, 60], ['Felix Organ', 'AR', 64, 75, 58],
      ['Kyle Abbott', 'STK', 22, 84, 24], ['Mohammad Abbas', 'STK', 18, 83, 20],
      ['Brad Wheal', 'BWL', 20, 77, 22], ['John Turner', 'STK', 18, 76, 20],
      ['Sonny Baker', 'BWL', 20, 75, 22]
    ]
  },
  {
    id: 'ENG_SOM', name: 'Somerset', short: 'SOM', c1: '#7f1d1d', c2: '#e2e8f0', group: 'DIVISION 1',
    squad: [
      ['Sean Dickson', 'OPN', 74, 12, 62], ['Andrew Umeed', 'OPN', 72, 14, 62],
      ['Tom Lammonby', 'OPN', 75, 26, 66], ['Tom Abell', 'MID', 79, 32, 64],
      ['Tom Banton', 'MID', 77, 10, 74], ['James Rew', 'MID', 80, 10, 66],
      ['Lewis Gregory', 'AR', 67, 81, 66], ['Craig Overton', 'AR', 60, 82, 62],
      ['Kasey Aldridge', 'AR', 60, 76, 62], 'Jack Leach',
      'Shoaib Bashir', ['Migael Pretorius', 'BWL', 32, 78, 36],
      ['Josh Davey', 'BWL', 28, 77, 30], ['Archie Vaughan', 'AR', 62, 73, 58],
      ['Jake Ball', 'STK', 20, 75, 22]
    ]
  },
  {
    id: 'ENG_ESS', name: 'Essex', short: 'ESS', c1: '#1d4ed8', c2: '#facc15', group: 'DIVISION 1',
    squad: [
      ['Nick Browne', 'OPN', 74, 12, 60], ['Dean Elgar', 'OPN', 82, 20, 60],
      ['Tom Westley', 'MID', 78, 22, 62], ['Jordan Cox', 'MID', 79, 10, 70],
      ['Matt Critchley', 'AR', 72, 77, 68], ['Paul Walter', 'AR', 70, 74, 66],
      ['Michael Pepper', 'MID', 75, 10, 72], ['Simon Harmer', 'AR', 60, 85, 58],
      ['Shane Snater', 'BWL', 36, 78, 40], ['Sam Cook', 'STK', 20, 83, 22],
      ['Jamie Porter', 'STK', 22, 83, 24], ['Aaron Beard', 'BWL', 24, 75, 26],
      ['Noah Thain', 'AR', 62, 72, 62], ['Charlie Allison', 'MID', 70, 14, 62],
      ['Robin Das', 'MID', 69, 14, 64]
    ]
  },
  {
    id: 'ENG_NOT', name: 'Nottinghamshire', short: 'NOT', c1: '#15803d', c2: '#facc15', group: 'DIVISION 1',
    squad: [
      'Ben Duckett', ['Haseeb Hameed', 'OPN', 79, 12, 58],
      ['Freddie McCann', 'MID', 74, 24, 66], ['Joe Clarke', 'MID', 78, 10, 72],
      ['Jack Haynes', 'MID', 75, 16, 64], ['Kyle Verreynne', 'MID', 77, 10, 66],
      ['Liam Patterson-White', 'AR', 64, 77, 62], ['Lyndon James', 'AR', 68, 75, 64],
      ['Brett Hutton', 'BWL', 34, 80, 36], 'Josh Tongue',
      ['Dillon Pennington', 'STK', 20, 80, 22], ['Dane Paterson', 'STK', 20, 79, 22],
      ['Olly Stone', 'STK', 20, 78, 24], ['Calvin Harrison', 'BWL', 30, 75, 34],
      ['Matthew Montgomery', 'AR', 68, 66, 64]
    ]
  },
  {
    id: 'ENG_WAR', name: 'Warwickshire', short: 'WAR', c1: '#1e293b', c2: '#fbbf24', group: 'DIVISION 1',
    squad: [
      ['Alex Davies', 'OPN', 78, 10, 68], ['Rob Yates', 'OPN', 76, 34, 64],
      ['Will Rhodes', 'OPN', 75, 60, 62], ['Sam Hain', 'MID', 81, 14, 66],
      ['Dan Mousley', 'MID', 75, 58, 68], ['Ed Barnard', 'AR', 70, 77, 64],
      ['Michael Burgess', 'MID', 71, 10, 66], ['Jacob Bethell', 'AR', 74, 64, 72],
      'Chris Woakes', ['Oliver Hannon-Dalby', 'STK', 20, 81, 22],
      ['Chris Rushworth', 'STK', 20, 80, 22], ['Hassan Ali', 'BWL', 26, 79, 30],
      ['Danny Briggs', 'BWL', 30, 75, 34], ['Craig Miles', 'BWL', 24, 76, 26],
      ['Ethan Bamber', 'STK', 20, 77, 22]
    ]
  },
  {
    id: 'ENG_DUR', name: 'Durham', short: 'DUR', c1: '#0284c7', c2: '#fbbf24', group: 'DIVISION 1',
    squad: [
      ['Alex Lees', 'OPN', 79, 18, 62], ['Ben McKinney', 'OPN', 74, 18, 66],
      ['Scott Borthwick', 'MID', 74, 48, 60], ['David Bedingham', 'MID', 82, 12, 70],
      ['Colin Ackermann', 'MID', 76, 60, 64], ['Ollie Robinson', 'MID', 75, 10, 66],
      'Ben Stokes', 'Brydon Carse', ['Matthew Potts', 'BWL', 36, 82, 38],
      'Mark Wood', ['Ben Raine', 'AR', 60, 80, 60],
      ['Callum Parkinson', 'BWL', 32, 76, 34], ['Paul Coughlin', 'AR', 58, 74, 60],
      ['Bas de Leede', 'AR', 66, 75, 66], ['George Drissell', 'BWL', 24, 73, 26]
    ]
  },
  {
    id: 'ENG_WOR', name: 'Worcestershire', short: 'WOR', c1: '#15803d', c2: '#fef08a', group: 'DIVISION 1',
    squad: [
      ['Jake Libby', 'OPN', 77, 14, 62], ['Gareth Roderick', 'OPN', 74, 10, 60],
      ['Kashif Ali', 'MID', 75, 16, 68], ['Adam Hose', 'MID', 75, 14, 68],
      ['Brett D\'Oliveira', 'AR', 72, 68, 64], ['Rob Jones', 'MID', 72, 14, 62],
      ['Matthew Waite', 'AR', 66, 75, 64], ['Ethan Brookes', 'AR', 66, 70, 66],
      ['Joe Leach', 'AR', 58, 78, 60], ['Tom Taylor', 'BWL', 34, 77, 36],
      ['Nathan Smith', 'BWL', 34, 79, 36], ['Ben Gibbon', 'STK', 18, 75, 20],
      ['Adam Finch', 'STK', 20, 74, 22], ['Amar Virdi', 'BWL', 24, 74, 26],
      ['Ed Pollock', 'OPN', 70, 12, 74]
    ]
  },
  {
    id: 'ENG_YOR', name: 'Yorkshire', short: 'YOR', c1: '#1d4ed8', c2: '#f8fafc', group: 'DIVISION 1',
    squad: [
      ['Adam Lyth', 'OPN', 78, 22, 68], ['Finlay Bean', 'OPN', 76, 12, 64],
      ['James Wharton', 'MID', 75, 14, 64], 'Joe Root',
      'Harry Brook', ['Jonny Bairstow', 'MID', 79, 10, 76],
      ['George Hill', 'AR', 68, 77, 64], ['Jordan Thompson', 'AR', 64, 76, 68],
      ['Matthew Fisher', 'BWL', 28, 79, 30], ['Ben Coad', 'STK', 22, 81, 24],
      ['Matt Milnes', 'BWL', 22, 76, 24], ['Dom Bess', 'AR', 56, 76, 56],
      ['Dawid Malan', 'MID', 76, 18, 66], ['Will Luxton', 'MID', 71, 14, 64],
      ['Daniel Moriarty', 'BWL', 24, 75, 26]
    ]
  },
  {
    id: 'ENG_SUS', name: 'Sussex', short: 'SUS', c1: '#0369a1', c2: '#e2e8f0', group: 'DIVISION 1',
    squad: [
      ['Tom Haines', 'OPN', 77, 20, 64], ['Daniel Hughes', 'OPN', 76, 12, 62],
      ['Tom Clark', 'MID', 74, 18, 62], ['James Coles', 'AR', 75, 72, 66],
      ['John Simpson', 'MID', 76, 10, 64], ['Cheteshwar Pujara', 'MID', 82, 12, 56],
      ['Fynn Hudson-Prentice', 'AR', 68, 75, 66], ['Jack Carson', 'AR', 56, 79, 58],
      ['Ollie Robinson', 'STK', 30, 84, 34], ['Jayden Seales', 'STK', 18, 81, 20],
      ['Sean Hunt', 'STK', 20, 76, 22], ['Nathan McAndrew', 'BWL', 34, 78, 38],
      ['Henry Crocombe', 'BWL', 22, 75, 24], ['Danny Lamb', 'AR', 62, 74, 62],
      ['Oli Carter', 'MID', 71, 10, 66]
    ]
  },

  // DIVISION 2 (8)
  {
    id: 'ENG_LAN', name: 'Lancashire', short: 'LAN', c1: '#b91c1c', c2: '#f8fafc', group: 'DIVISION 2',
    squad: [
      ['Keaton Jennings', 'OPN', 80, 14, 60], ['Luke Wells', 'OPN', 75, 42, 66],
      ['Josh Bohannon', 'MID', 79, 28, 64], ['Marcus Harris', 'OPN', 78, 12, 64],
      ['Matty Hurst', 'MID', 73, 10, 66], ['George Balderson', 'AR', 70, 75, 64],
      ['Tom Bailey', 'BWL', 32, 81, 34], ['Saqib Mahmood', 'STK', 22, 80, 24],
      ['James Anderson', 'STK', 18, 88, 20], ['Nathan Lyon', 'BWL', 30, 87, 32],
      ['Tom Hartley', 'AR', 56, 78, 60], ['Will Williams', 'STK', 20, 78, 22],
      ['George Bell', 'MID', 72, 10, 64], ['Liam Livingstone', 'AR', 74, 64, 80],
      ['Luke Wood', 'BWL', 28, 77, 34]
    ]
  },
  {
    id: 'ENG_KEN', name: 'Kent', short: 'KEN', c1: '#1e3a8a', c2: '#dc2626', group: 'DIVISION 2',
    squad: [
      ['Ben Compton', 'OPN', 79, 12, 56], 'Zak Crawley',
      ['Daniel Bell-Drummond', 'MID', 77, 14, 68], ['Jack Leaning', 'MID', 75, 42, 62],
      ['Tawanda Muyeye', 'MID', 73, 14, 70], ['Harry Finch', 'MID', 72, 10, 64],
      ['Joey Evison', 'AR', 68, 75, 64], ['Grant Stewart', 'AR', 62, 76, 68],
      ['Matt Parkinson', 'BWL', 20, 77, 22], ['Nathan Gilchrist', 'STK', 18, 76, 20],
      ['Wes Agar', 'STK', 22, 76, 26], ['George Garrett', 'BWL', 22, 74, 24],
      ['Sam Billings', 'MID', 74, 10, 72], ['Jaydn Denly', 'AR', 66, 68, 62],
      ['Jas Singh', 'BWL', 22, 73, 24]
    ]
  },
  {
    id: 'ENG_MID', name: 'Middlesex', short: 'MID', c1: '#1e293b', c2: '#ec4899', group: 'DIVISION 2',
    squad: [
      ['Sam Robson', 'OPN', 77, 14, 60], ['Mark Stoneman', 'OPN', 76, 12, 64],
      ['Max Holden', 'MID', 75, 14, 64], ['Leus du Plooy', 'MID', 80, 24, 68],
      ['Ryan Higgins', 'AR', 74, 80, 66], ['Jack Davies', 'MID', 71, 10, 62],
      ['Luke Hollman', 'AR', 64, 75, 64], ['Toby Roland-Jones', 'BWL', 34, 81, 36],
      ['Ethan Bamber', 'STK', 20, 78, 22], ['Tom Helm', 'STK', 20, 77, 22],
      ['Blake Cullen', 'BWL', 22, 75, 24], ['Zafar Gohar', 'AR', 58, 77, 58],
      ['Nathan Fernandes', 'MID', 70, 32, 62], ['Josh de Caires', 'AR', 62, 73, 60],
      ['Henry Brookes', 'BWL', 24, 75, 26]
    ]
  },
  {
    id: 'ENG_GLA', name: 'Glamorgan', short: 'GLA', c1: '#1d4ed8', c2: '#fbbf24', group: 'DIVISION 2',
    squad: [
      ['Billy Root', 'OPN', 74, 22, 62], ['Eddie Byrom', 'OPN', 73, 12, 64],
      ['Marnus Labuschagne', 'MID', 84, 38, 64], ['Colin Ingram', 'MID', 79, 14, 68],
      ['Sam Northeast', 'MID', 80, 12, 64], ['Kiran Carlson', 'MID', 76, 22, 66],
      ['Chris Cooke', 'MID', 75, 10, 66], ['James Harris', 'AR', 60, 77, 60],
      ['Timm van der Gugten', 'BWL', 34, 79, 36], ['Mason Crane', 'BWL', 24, 76, 26],
      ['Mir Hamza', 'STK', 18, 79, 20], ['Jamie McIlroy', 'BWL', 20, 75, 22],
      ['Ben Kellaway', 'AR', 64, 73, 62], ['Asa Tribe', 'MID', 70, 16, 62],
      ['Andy Gorvin', 'BWL', 24, 74, 26]
    ]
  },
  {
    id: 'ENG_GLO', name: 'Gloucestershire', short: 'GLO', c1: '#ca8a04', c2: '#0f172a', group: 'DIVISION 2',
    squad: [
      ['Cameron Bancroft', 'OPN', 80, 10, 62], ['Ben Charlesworth', 'OPN', 74, 34, 64],
      ['Miles Hammond', 'MID', 74, 18, 68], ['James Bracey', 'MID', 77, 10, 64],
      ['Ollie Price', 'AR', 75, 64, 64], ['Graeme van Buuren', 'AR', 72, 72, 64],
      ['Zaman Akhter', 'BWL', 26, 76, 28], ['Marchant de Lange', 'BWL', 30, 78, 36],
      ['Josh Shaw', 'STK', 20, 77, 22], ['Ajeet Singh Dale', 'STK', 18, 76, 20],
      ['Matt Taylor', 'BWL', 22, 76, 24], ['Tom Price', 'AR', 60, 76, 62],
      ['Jack Taylor', 'MID', 70, 26, 72], ['David Payne', 'BWL', 24, 77, 26],
      ['Dom Goodman', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'ENG_LEI', name: 'Leicestershire', short: 'LEI', c1: '#15803d', c2: '#dc2626', group: 'DIVISION 2',
    squad: [
      ['Rishi Patel', 'OPN', 77, 14, 68], ['Sol Budinger', 'OPN', 72, 12, 72],
      ['Lewis Hill', 'MID', 76, 12, 64], ['Peter Handscomb', 'MID', 80, 10, 64],
      ['Rehan Ahmed', 'AR', 69, 77, 68], ['Ben Cox', 'MID', 73, 10, 64],
      ['Ian Holland', 'AR', 68, 77, 62], ['Tom Scriven', 'AR', 62, 75, 62],
      ['Ben Mike', 'AR', 60, 76, 66], ['Josh Hull', 'STK', 20, 77, 22],
      ['Chris Wright', 'STK', 20, 77, 22], ['Liam Trevaskis', 'BWL', 34, 74, 36],
      ['Scott Currie', 'BWL', 26, 75, 28], ['Louis Kimber', 'MID', 73, 18, 74],
      ['Matt Salisbury', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'ENG_DER', name: 'Derbyshire', short: 'DER', c1: '#7f1d1d', c2: '#e2e8f0', group: 'DIVISION 2',
    squad: [
      ['Harry Came', 'OPN', 73, 14, 62], ['Luis Reece', 'OPN', 74, 68, 62],
      ['Brooke Guest', 'MID', 76, 10, 64], ['Wayne Madsen', 'MID', 81, 20, 66],
      ['David Lloyd', 'MID', 74, 52, 66], ['Aneurin Donald', 'MID', 72, 10, 74],
      ['Alex Thomson', 'AR', 58, 76, 58], ['Anuj Dal', 'AR', 68, 75, 62],
      ['Zak Chappell', 'AR', 58, 78, 62], ['Blair Tickner', 'STK', 20, 78, 22],
      ['Sam Conners', 'STK', 20, 76, 22], ['Pat Brown', 'BWL', 22, 75, 24],
      ['Jack Morley', 'BWL', 26, 75, 28], ['Martin Andersson', 'AR', 64, 72, 62],
      ['Nick Potts', 'BWL', 22, 73, 24]
    ]
  },
  {
    id: 'ENG_NOR', name: 'Northamptonshire', short: 'NOR', c1: '#7f1d1d', c2: '#fbbf24', group: 'DIVISION 2',
    squad: [
      ['Emilio Gay', 'OPN', 76, 12, 64], ['Ricardo Vasconcelos', 'OPN', 75, 10, 64],
      ['Prithvi Shaw', 'OPN', 76, 10, 80], ['Karun Nair', 'MID', 81, 16, 66],
      ['Saif Zaib', 'MID', 75, 62, 66], ['Rob Keogh', 'AR', 72, 70, 62],
      ['Lewis McManus', 'MID', 72, 10, 64], ['Justin Broad', 'AR', 66, 74, 62],
      ['Ben Sanderson', 'STK', 20, 82, 22], ['Luke Procter', 'AR', 72, 75, 60],
      ['Jack White', 'STK', 20, 78, 22], ['Raphael Weatherall', 'BWL', 22, 74, 24],
      ['Siddharth Kaul', 'STK', 20, 75, 22], ['George Bartlett', 'MID', 71, 14, 62],
      ['Freddie Heldreich', 'BWL', 22, 74, 24]
    ]
  }
];

/* ==========================================================================
   3. AUSTRALIA — SHEFFIELD SHIELD (ALL 6 STATE TEAMS)
   ========================================================================== */
export const FC_AUS_SPECS: FcRawTeamSpec[] = [
  {
    id: 'AUS_NSW', name: 'New South Wales', short: 'NSW', c1: '#38bdf8', c2: '#1e3a8a',
    squad: [
      'Sam Konstas', ['Nic Maddinson', 'OPN', 76, 22, 70],
      'Steve Smith', ['Kurtis Patterson', 'MID', 78, 12, 62],
      ['Oliver Davies', 'MID', 75, 14, 74], ['Matthew Gilkes', 'MID', 72, 10, 68],
      ['Jack Edwards', 'AR', 71, 77, 68], ['Sean Abbott', 'AR', 64, 79, 68],
      'Pat Cummins', 'Mitchell Starc', 'Josh Hazlewood',
      'Nathan Lyon', ['Chris Tremain', 'STK', 20, 80, 22],
      ['Tanveer Sangha', 'BWL', 28, 77, 30], ['Jackson Bird', 'STK', 20, 80, 22]
    ]
  },
  {
    id: 'AUS_VIC', name: 'Victoria', short: 'VIC', c1: '#1e3a8a', c2: '#e2e8f0',
    squad: [
      ['Marcus Harris', 'OPN', 79, 12, 64], ['Campbell Kellaway', 'OPN', 74, 14, 62],
      ['Peter Handscomb', 'MID', 80, 10, 64], ['Matthew Short', 'MID', 75, 58, 74],
      ['Sam Harper', 'MID', 74, 10, 70], ['Glenn Maxwell', 'AR', 76, 66, 84],
      ['Will Sutherland', 'AR', 68, 82, 68], ['Mitchell Perry', 'BWL', 34, 79, 36],
      'Scott Boland', ['Fergus O\'Neill', 'BWL', 32, 83, 34],
      ['Todd Murphy', 'BWL', 30, 81, 32], ['Sam Elliott', 'BWL', 28, 77, 30],
      ['Peter Siddle', 'STK', 24, 79, 26], ['Ashley Chandrasinghe', 'OPN', 71, 12, 56],
      ['Thomas Rogers', 'MID', 72, 14, 64]
    ]
  },
  {
    id: 'AUS_WA', name: 'Western Australia', short: 'WA', c1: '#eab308', c2: '#111827',
    squad: [
      ['Cameron Bancroft', 'OPN', 80, 10, 62], ['Sam Whiteman', 'OPN', 78, 10, 62],
      ['Jayden Goodwin', 'MID', 74, 14, 60], ['Hilton Cartwright', 'MID', 77, 45, 68],
      'Josh Inglis', 'Cameron Green', 'Mitchell Marsh',
      ['Aaron Hardie', 'AR', 72, 78, 68], ['Cooper Connolly', 'AR', 70, 72, 70],
      ['Ashton Agar', 'AR', 62, 77, 64], ['Joel Paris', 'BWL', 34, 83, 36],
      ['Jhye Richardson', 'BWL', 32, 82, 36], ['Lance Morris', 'STK', 18, 81, 22],
      ['Corey Rocchiccioli', 'BWL', 24, 79, 26], ['Charlie Stobo', 'BWL', 24, 77, 26]
    ]
  },
  {
    id: 'AUS_QLD', name: 'Queensland', short: 'QLD', c1: '#7f1d1d', c2: '#facc15',
    squad: [
      'Usman Khawaja', ['Matt Renshaw', 'OPN', 79, 18, 62],
      'Marnus Labuschagne', ['Jack Clayton', 'MID', 75, 14, 64],
      ['Lachlan Hearne', 'MID', 73, 14, 64], ['Jimmy Peirson', 'MID', 76, 10, 64],
      ['Michael Neser', 'AR', 68, 83, 66], ['Jack Wildermuth', 'AR', 64, 77, 66],
      ['Mark Steketee', 'BWL', 28, 81, 30], ['Xavier Bartlett', 'BWL', 30, 81, 34],
      ['Mitchell Swepson', 'BWL', 26, 78, 28], ['Gurinder Sandhu', 'BWL', 28, 78, 30],
      ['Tom Whitney', 'STK', 20, 75, 22], ['Angus Lovell', 'OPN', 72, 12, 60],
      ['Ben McDermott', 'MID', 74, 10, 72]
    ]
  },
  {
    id: 'AUS_SA', name: 'South Australia', short: 'SOA', c1: '#dc2626', c2: '#111827',
    squad: [
      ['Henry Hunt', 'OPN', 76, 12, 62], ['Conor McInerney', 'OPN', 72, 12, 60],
      ['Nathan McSweeney', 'MID', 79, 36, 62], 'Travis Head',
      'Alex Carey', ['Jake Lehmann', 'MID', 75, 16, 66],
      ['Liam Scott', 'AR', 68, 76, 64], ['Ben Manenti', 'AR', 62, 77, 64],
      ['Nathan McAndrew', 'BWL', 36, 81, 38], ['Jordan Buckingham', 'STK', 20, 80, 22],
      ['Brendan Doggett', 'STK', 20, 80, 22], ['Wes Agar', 'STK', 22, 77, 26],
      ['Lloyd Pope', 'BWL', 20, 76, 22], ['Jason Sangha', 'MID', 75, 22, 64],
      ['Daniel Drew', 'MID', 73, 14, 62]
    ]
  },
  {
    id: 'AUS_TAS', name: 'Tasmania', short: 'TAS', c1: '#15803d', c2: '#fbbf24',
    squad: [
      ['Tim Ward', 'OPN', 76, 12, 60], ['Caleb Jewell', 'OPN', 75, 12, 68],
      ['Jake Weatherald', 'OPN', 77, 12, 66], ['Charlie Wakim', 'MID', 75, 14, 62],
      ['Jordan Silk', 'MID', 78, 12, 62], ['Matthew Wade', 'MID', 77, 10, 72],
      'Beau Webster', ['Bradley Hope', 'AR', 68, 75, 64],
      ['Kieran Elliott', 'BWL', 24, 78, 26], ['Gabe Bell', 'STK', 20, 80, 22],
      ['Lawrence Neil-Smith', 'BWL', 26, 78, 28], ['Riley Meredith', 'STK', 18, 78, 22],
      ['Matthew Kuhnemann', 'BWL', 22, 79, 24], ['Nikhil Chaudhary', 'AR', 68, 70, 70],
      ['Iain Carlisle', 'STK', 20, 76, 22]
    ]
  }
];

/* ==========================================================================
   4. PAKISTAN — QUAID-E-AZAM TROPHY (ALL 18 REGIONS: POOL A [9] & POOL B [9])
   ========================================================================== */
export const FC_PAK_SPECS: FcRawTeamSpec[] = [
  // POOL A (9)
  {
    id: 'PAK_LHW', name: 'Lahore Whites', short: 'LHW', c1: '#e2e8f0', c2: '#16a34a', group: 'POOL A',
    squad: [
      ['Ali Zaryab', 'OPN', 76, 14, 62], ['Attayab Ahmed', 'OPN', 71, 12, 62],
      'Babar Azam', ['Saad Nasim', 'MID', 74, 48, 64],
      ['Obaid Shahid', 'MID', 72, 12, 62], ['Tayyab Tahir', 'MID', 76, 14, 68],
      'Salman Ali Agha', ['Aamir Jamal', 'AR', 66, 79, 68],
      ['Muhammad Rameez Jnr', 'BWL', 26, 78, 28], 'Naseem Shah',
      ['Ahmed Daniyal', 'BWL', 26, 77, 30], ['Ubaid Shah', 'STK', 20, 77, 22],
      ['Mohammad Waheed', 'BWL', 22, 75, 24], ['Junaid Ali', 'MID', 70, 10, 62],
      ['Hasan Ali', 'BWL', 34, 79, 40]
    ]
  },
  {
    id: 'PAK_KRW', name: 'Karachi Whites', short: 'KRW', c1: '#1d4ed8', c2: '#f8fafc', group: 'POOL A',
    squad: [
      ['Khurram Manzoor', 'OPN', 78, 12, 62], ['Saim Ayub', 'OPN', 79, 48, 76],
      'Shan Masood', 'Saud Shakeel', ['Sarfaraz Ahmed', 'MID', 73, 10, 62],
      ['Asad Shafiq', 'MID', 77, 16, 62], ['Danish Aziz', 'AR', 70, 73, 66],
      'Noman Ali', 'Mir Hamza', 'Khurram Shahzad',
      ['Shahnawaz Dahani', 'STK', 18, 76, 22], ['Aftab Ibrahim', 'BWL', 24, 75, 26],
      ['Saad Baig', 'OPN', 71, 10, 66], ['Raza ul Mustafa', 'BWL', 22, 74, 24],
      ['Ghulam Mudassar', 'STK', 20, 74, 22]
    ]
  },
  {
    id: 'PAK_RWP', name: 'Rawalpindi', short: 'RWP', c1: '#dc2626', c2: '#1e293b', group: 'POOL A',
    squad: [
      ['Abdul Faseeh', 'OPN', 74, 12, 64], ['Zeeshan Malik', 'OPN', 73, 12, 64],
      ['Haider Ali', 'MID', 75, 12, 72], ['Umar Amin', 'MID', 76, 24, 64],
      ['Taimur Khan', 'MID', 72, 14, 62], ['Raza Hasan', 'AR', 54, 76, 56],
      ['Mubasir Khan', 'AR', 70, 77, 66], ['Kashif Ali', 'BWL', 26, 79, 28],
      ['Mohammad Amir', 'STK', 30, 77, 40], ['Mehran Mumtaz', 'BWL', 28, 78, 30],
      ['Munir Riaz', 'BWL', 24, 76, 26], ['Shadab Khan', 'AR', 70, 74, 70],
      ['Aqib Shah', 'MID', 71, 14, 62], ['Muhammad Awais Anwar', 'STK', 18, 74, 20],
      ['Bilal Anwar', 'BWL', 22, 73, 24]
    ]
  },
  {
    id: 'PAK_PSH', name: 'Peshawar', short: 'PSH', c1: '#fbbf24', c2: '#0f172a', group: 'POOL A',
    squad: [
      ['Sahibzada Farhan', 'OPN', 77, 10, 72], ['Maaz Sadaqat', 'OPN', 74, 52, 66],
      ['Kamran Ghulam', 'MID', 80, 52, 66], ['Israrullah', 'MID', 73, 14, 64],
      ['Nabi Gul', 'MID', 71, 14, 62], ['Mohammad Haris', 'MID', 73, 10, 74],
      ['Iftikhar Ahmed', 'AR', 68, 56, 70], 'Sajid Khan', ['Niaz Khan', 'BWL', 24, 79, 26],
      'Shaheen Shah Afridi', ['Mohammad Amir Khan', 'STK', 20, 76, 22],
      ['Abbas Afridi', 'BWL', 32, 77, 36], ['Abuzar Tariq', 'MID', 69, 14, 62],
      ['Noor Wali', 'BWL', 22, 74, 24], ['Ahmed Khan', 'AR', 60, 73, 60]
    ]
  },
  {
    id: 'PAK_SLT', name: 'Sialkot', short: 'SLT', c1: '#059669', c2: '#fbbf24', group: 'POOL A',
    squad: [
      'Abdullah Shafique', ['Azan Awais', 'OPN', 75, 12, 62],
      ['Ashir Mehmood', 'MID', 73, 14, 62], ['Mohsin Riaz', 'MID', 73, 38, 64],
      ['Afzaal Manzoor', 'MID', 70, 10, 62], ['Shoaib Malik', 'AR', 70, 58, 66],
      ['Amad Butt', 'AR', 64, 77, 68], ['Usama Mir', 'BWL', 32, 77, 36],
      ['Mohammad Ali', 'STK', 20, 82, 22], ['Shoaib Akhtar Jnr', 'BWL', 24, 76, 26],
      ['Ali Raza', 'STK', 18, 78, 20], ['Awais Ali', 'BWL', 22, 75, 24],
      ['Ahsan Hafeez Bhatti', 'AR', 66, 73, 66], ['Shahzaib Bhatti', 'BWL', 24, 75, 26],
      ['Fahad Jamil', 'MID', 69, 12, 60]
    ]
  },
  {
    id: 'PAK_MLT', name: 'Multan', short: 'MLT', c1: '#0284c7', c2: '#facc15', group: 'POOL A',
    squad: [
      ['Zain Abbas', 'OPN', 76, 12, 62], ['Waqar Hussain', 'OPN', 72, 10, 62],
      ['Imam-ul-Haq', 'OPN', 79, 12, 64], ['Sharoon Siraj', 'MID', 75, 16, 64],
      'Mohammad Rizwan', ['Haseebullah Khan', 'MID', 74, 10, 66],
      'Salman Ali Agha', ['Arafat Minhas', 'AR', 65, 76, 64],
      ['Mohammad Ismail', 'BWL', 24, 76, 26], ['Faisal Akram', 'BWL', 22, 76, 24],
      ['Tahir Hussain', 'BWL', 22, 75, 24], ['Mohammad Sadaqat', 'BWL', 24, 74, 26],
      ['Ali Usman', 'BWL', 26, 77, 28], ['Zeeshan Ashraf', 'MID', 72, 10, 68],
      ['Waseem Akram Jnr', 'BWL', 22, 74, 24]
    ]
  },
  {
    id: 'PAK_HYD', name: 'Hyderabad', short: 'HYD', c1: '#047857', c2: '#e2e8f0', group: 'POOL A',
    squad: [
      ['Saad Khan', 'OPN', 75, 14, 62], ['Daniyal Hussain Rajput', 'OPN', 71, 12, 60],
      ['Rizwan Mehmood', 'MID', 73, 14, 62], ['Mohammad Suleman', 'MID', 73, 14, 62],
      ['Sharjeel Khan', 'OPN', 73, 10, 80], ['Kashif Bhatti', 'AR', 64, 76, 60],
      ['Jawad Ali', 'BWL', 24, 75, 26], ['Majid Asghar', 'BWL', 22, 74, 24],
      ['Bilal Irshad', 'BWL', 24, 75, 26], ['Mustafa Nasir', 'BWL', 22, 73, 24],
      ['Noman Ali', 'BWL', 34, 83, 36], ['Rameez Raja Jnr', 'MID', 70, 14, 62],
      ['Azeem Ghumman', 'MID', 71, 16, 60], ['Asad Malik', 'BWL', 20, 72, 22],
      ['Shehryar Baloch', 'MID', 68, 10, 60]
    ]
  },
  {
    id: 'PAK_LRK', name: 'Larkana', short: 'LRK', c1: '#0f766e', c2: '#fde047', group: 'POOL A',
    squad: [
      ['Malhar Rasool', 'OPN', 69, 12, 60], ['Umar Khalid', 'OPN', 68, 12, 58],
      ['Mohsin Raza', 'MID', 71, 14, 60], ['Aamir Ali Brohi', 'MID', 70, 14, 60],
      ['Sabit Ali', 'MID', 69, 10, 62], ['Zahid Mahmood', 'BWL', 30, 77, 32],
      ['Shahnawaz Dahani', 'STK', 18, 77, 22], ['Mushtaq Ahmed Kalhoro', 'BWL', 24, 74, 26],
      ['Asif Ali Chandio', 'BWL', 22, 73, 24], ['Aamir Ali Taheem', 'BWL', 22, 72, 24],
      ['Shahzad Ali', 'AR', 60, 71, 58], ['Faraz Aziz', 'MID', 68, 14, 58],
      ['Hidayatullah', 'BWL', 20, 71, 22], ['Imtiaz Laghari', 'AR', 58, 70, 58],
      ['Bilal Qureshi', 'STK', 20, 70, 22]
    ]
  },
  {
    id: 'PAK_QTA', name: 'Quetta', short: 'QTA', c1: '#7c3aed', c2: '#fbbf24', group: 'POOL A',
    squad: [
      ['Abdul Wahid Bangalzai', 'OPN', 75, 12, 64], ['Hazrat Wali', 'OPN', 70, 12, 60],
      ['Haseebullah Khan', 'MID', 76, 10, 68], ['Bismillah Khan', 'MID', 74, 10, 68],
      ['Shahbaz Khan', 'MID', 72, 16, 62], ['Jalaluddin', 'MID', 69, 14, 60],
      ['Gohar Faiz', 'BWL', 24, 75, 26], ['Mohammad Ibrahim', 'BWL', 26, 75, 28],
      ['Najeebullah Achakzai', 'BWL', 22, 74, 24], ['Mohammad Idrees', 'BWL', 22, 74, 24],
      ['Jalil Ahmad', 'AR', 60, 72, 60], ['Yasir Shah', 'BWL', 26, 79, 28],
      ['Taimur Ali', 'MID', 71, 14, 60], ['Salahuddin', 'AR', 60, 72, 58],
      ['Khushdil Shah', 'AR', 70, 62, 72]
    ]
  },

  // POOL B (9)
  {
    id: 'PAK_LHB', name: 'Lahore Blues', short: 'LHB', c1: '#2563eb', c2: '#fbbf24', group: 'POOL B',
    squad: [
      ['Imran Butt', 'OPN', 76, 12, 62], ['Umar Siddiq', 'OPN', 74, 10, 64],
      ['Hussain Talat', 'MID', 76, 58, 66], ['Qasim Akram', 'AR', 73, 74, 66],
      ['Rizwan Hussain', 'MID', 72, 14, 64], ['Junaid Ali', 'MID', 71, 10, 62],
      ['Nisar Ahmad', 'BWL', 22, 78, 24], ['Hunain Shah', 'BWL', 24, 77, 26],
      ['Salman Mirza', 'STK', 18, 76, 20], ['Mohammad Abbas', 'STK', 18, 84, 20],
      ['Bilawal Bhatti', 'AR', 60, 75, 62], ['Wahab Riaz', 'STK', 24, 77, 28],
      ['Usman Qadir', 'BWL', 24, 75, 26], ['Sameen Gul', 'STK', 20, 76, 22],
      ['Asif Ali', 'MID', 70, 12, 78]
    ]
  },
  {
    id: 'PAK_KRB', name: 'Karachi Blues', short: 'KRB', c1: '#1e3a8a', c2: '#38bdf8', group: 'POOL B',
    squad: [
      ['Omair Bin Yousuf', 'OPN', 78, 12, 64], ['Ammad Alam', 'OPN', 74, 14, 64],
      ['Fawad Alam', 'MID', 80, 32, 60], ['Saad Baig', 'MID', 73, 10, 66],
      ['Rameez Aziz', 'MID', 73, 24, 62], ['Ghazi Ghori', 'MID', 71, 10, 62],
      ['Tabish Khan', 'STK', 18, 80, 20], ['Sohail Khan', 'STK', 24, 78, 28],
      ['Saqib Khan', 'BWL', 22, 77, 24], ['Aarish Ali Khan', 'BWL', 24, 76, 26],
      ['Fawad Khan', 'BWL', 22, 75, 24], ['Kashif Ali', 'MID', 72, 14, 64],
      ['Tariq Jameel', 'STK', 20, 74, 22], ['Mohammad Asghar', 'BWL', 28, 75, 30],
      ['Mohammad Taha', 'MID', 71, 16, 62]
    ]
  },
  {
    id: 'PAK_ISB', name: 'Islamabad', short: 'ISB', c1: '#dc2626', c2: '#facc15', group: 'POOL B',
    squad: [
      ['Shamyl Hussain', 'OPN', 74, 12, 64], ['Hasan Nawaz', 'OPN', 74, 12, 72],
      ['Raja Hamza Waheed', 'MID', 73, 14, 62], ['Rohail Nazir', 'MID', 74, 10, 64],
      ['Sarmad Bhatti', 'MID', 73, 14, 62], 'Faheem Ashraf',
      ['Nauman Ali', 'BWL', 34, 80, 36], ['Musa Khan', 'STK', 20, 77, 22],
      ['Shayan Sheikh', 'BWL', 22, 75, 24], ['Kaleem Dil', 'BWL', 22, 75, 24],
      ['Nusratullah', 'BWL', 24, 74, 26], ['Arsal Sheikh', 'AR', 62, 74, 60],
      ['Haris Rauf', 'STK', 18, 78, 22], ['Umair Riaz', 'BWL', 24, 74, 26],
      ['Rizwan Ali', 'MID', 70, 14, 62]
    ]
  },
  {
    id: 'PAK_FSD', name: 'Faisalabad', short: 'FSD', c1: '#ca8a04', c2: '#1e293b', group: 'POOL B',
    squad: [
      ['Muhammad Hurraira', 'OPN', 80, 12, 66], ['Faham-ul-Haq', 'OPN', 73, 12, 62],
      ['Atiq-ur-Rehman', 'MID', 74, 14, 62], ['Irfan Khan Niazi', 'MID', 74, 18, 72],
      ['Asif Ali', 'MID', 72, 12, 78], ['Ali Shan', 'MID', 72, 10, 64],
      ['Ahmed Safi Abdullah', 'AR', 64, 77, 62], ['Khurram Shahzad', 'STK', 20, 81, 22],
      ['Mohammad Ali', 'STK', 20, 79, 22], ['Asad Raza', 'BWL', 22, 76, 24],
      ['Shehzad Gul', 'BWL', 22, 75, 24], ['Mudassar Riaz', 'MID', 70, 14, 62],
      ['Awais Zafar', 'MID', 69, 14, 60], ['Arshad Iqbal', 'STK', 18, 75, 20],
      ['Faheem Ashraf', 'AR', 66, 76, 68]
    ]
  },
  {
    id: 'PAK_FAT', name: 'FATA', short: 'FAT', c1: '#047857', c2: '#fde047', group: 'POOL B',
    squad: [
      ['Fakhar Zaman', 'OPN', 75, 12, 78], ['Samiullah Jnr', 'OPN', 71, 12, 64],
      ['Salman Khan Jnr', 'MID', 74, 14, 64], ['Mohammad Farooq', 'MID', 72, 14, 64],
      ['Rehan Afridi', 'MID', 71, 10, 64], ['Khushdil Shah', 'AR', 72, 64, 72],
      ['Asif Afridi', 'AR', 58, 79, 58], ['Akif Javed', 'STK', 18, 77, 20],
      ['Sameen Gul', 'STK', 20, 77, 22], ['Shahid Aziz', 'BWL', 26, 76, 28],
      ['Sirajuddin', 'BWL', 22, 74, 24], ['Mohammad Wasim Jnr', 'BWL', 32, 77, 36],
      ['Aitzaz Habib Khan', 'MID', 69, 14, 60], ['Mohammad Usman', 'BWL', 22, 73, 24],
      ['Hayatullah', 'BWL', 20, 72, 22]
    ]
  },
  {
    id: 'PAK_ABT', name: 'Abbottabad', short: 'ABT', c1: '#0e7490', c2: '#f8fafc', group: 'POOL B',
    squad: [
      ['Fakhar Zaman', 'OPN', 75, 12, 78], ['Sajjad Ali Hashmi', 'OPN', 72, 10, 62],
      ['Kamran Ghulam', 'MID', 79, 48, 66], ['Afaq Ahmad', 'MID', 72, 14, 62],
      ['Khalid Usman', 'AR', 62, 78, 60], ['Shahab Khan', 'AR', 64, 75, 62],
      ['Adil Naz', 'BWL', 24, 77, 26], ['Israr Hussain', 'BWL', 22, 76, 24],
      ['Aqib Khan', 'STK', 20, 76, 22], ['Shadab Khan', 'BWL', 24, 74, 26],
      ['Fayyaz Khan', 'BWL', 22, 74, 24], ['Khayam Khan', 'MID', 70, 10, 62],
      ['Yasir Shah', 'BWL', 24, 78, 26], ['Ahmad Jamal', 'BWL', 20, 73, 22],
      ['Mansoor Ali', 'MID', 68, 14, 60]
    ]
  },
  {
    id: 'PAK_BWP', name: 'Bahawalpur', short: 'BWP', c1: '#d97706', c2: '#f8fafc', group: 'POOL B',
    squad: [
      ['Abid Ali', 'OPN', 78, 12, 60], ['Mohammad Basit', 'OPN', 71, 12, 62],
      ['Saadullah', 'MID', 72, 14, 62], ['Ali Hamza Wasim', 'MID', 71, 14, 62],
      ['Mubashir Nawaz', 'MID', 70, 10, 62], ['Mohammad Imran', 'AR', 62, 75, 62],
      ['Mehran Sanwal', 'BWL', 26, 76, 28], ['Gulfam Aziz', 'BWL', 24, 75, 26],
      ['Mohammad Junaid', 'STK', 20, 75, 22], ['Zaman Khan', 'STK', 18, 76, 20],
      ['Imran Randhawa', 'BWL', 24, 74, 26], ['Umer Khan', 'BWL', 22, 73, 24],
      ['Shoaib Manzoor', 'MID', 69, 14, 60], ['Khaqan Arsal', 'MID', 68, 14, 60],
      ['Asif Mehmood', 'BWL', 24, 73, 26]
    ]
  },
  {
    id: 'PAK_AJK', name: 'Azad Jammu & Kashmir', short: 'AJK', c1: '#15803d', c2: '#f8fafc', group: 'POOL B',
    squad: [
      ['Hasan Raza', 'OPN', 72, 14, 62], ['Hasnain Shamir', 'OPN', 69, 12, 60],
      ['Awais Akram Minhas', 'MID', 71, 16, 62], ['Nadeem Khalil', 'MID', 70, 14, 60],
      ['Usman Maroof', 'MID', 69, 10, 62], ['Zaman Khan', 'STK', 18, 76, 20],
      ['Salman Irshad', 'STK', 18, 76, 22], ['Faizan Saleem', 'AR', 62, 73, 60],
      ['Amir Hamza', 'BWL', 24, 73, 26], ['Taj Wali', 'STK', 20, 75, 22],
      ['basit Ali', 'BWL', 22, 72, 24], ['Raja Farhan', 'MID', 68, 14, 58],
      ['Daniyal Allah Ditta', 'BWL', 22, 71, 24], ['Aqib Liaqat', 'BWL', 24, 72, 26],
      ['Saad Asif', 'MID', 67, 14, 58]
    ]
  },
  {
    id: 'PAK_DMJ', name: 'Dera Murad Jamali', short: 'DMJ', c1: '#92400e', c2: '#fef08a', group: 'POOL B',
    squad: [
      ['Nasir Khan', 'OPN', 70, 12, 60], ['Tariq Nawaz', 'OPN', 68, 12, 58],
      ['Dawood Khan', 'MID', 71, 14, 60], ['Taimur Ali', 'MID', 72, 14, 60],
      ['Aqib Junaid', 'MID', 68, 10, 60], ['Fahad Hussain', 'AR', 62, 72, 60],
      ['Rasool Bakhsh', 'BWL', 22, 74, 24], ['Abubakar', 'BWL', 22, 73, 24],
      ['Danish Khan', 'BWL', 24, 72, 26], ['Basit Ali', 'STK', 20, 72, 22],
      ['Shoaib Ahmed', 'BWL', 20, 71, 22], ['Zainullah', 'MID', 67, 14, 58],
      ['Najeebullah', 'AR', 58, 70, 58], ['Majid Ali', 'BWL', 20, 70, 22],
      ['Imran Khan Snr', 'STK', 20, 75, 22]
    ]
  }
];

export const FC_IND_BUNDLE = buildFcLeagueBundle('fc_ind', 'IND', FC_IND_SPECS);
export const FC_ENG_BUNDLE = buildFcLeagueBundle('fc_eng', 'ENG', FC_ENG_SPECS);
export const FC_AUS_BUNDLE = buildFcLeagueBundle('fc_aus', 'AUS', FC_AUS_SPECS);
export const FC_PAK_BUNDLE = buildFcLeagueBundle('fc_pak', 'PAK', FC_PAK_SPECS);
