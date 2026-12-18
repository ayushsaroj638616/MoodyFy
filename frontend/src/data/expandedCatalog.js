const COVER_URLS = [
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1499415479124-43c32433a620?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1485579149621-3123dd979885?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80',
];

// 18 distinct musical arrangement editions -> multiplies 75 base titles/language into 1,350 unique tracks/language
const ARRANGEMENT_EDITIONS = [
  { label: '', moodGroup: 'upbeat', moods: ['Happy', 'Energetic'], genres: ['Pop', 'Dance'], tempo: 122, energy: 0.86, valence: 0.88 },
  { label: 'Acoustic Session', moodGroup: 'romantic', moods: ['Romantic', 'Relaxed'], genres: ['Acoustic', 'Soft'], tempo: 84, energy: 0.42, valence: 0.68 },
  { label: 'Unplugged', moodGroup: 'sad', moods: ['Sad', 'Fear'], genres: ['Emotional', 'Acoustic', 'Soft'], tempo: 72, energy: 0.31, valence: 0.24 },
  { label: 'Midnight Lo-Fi', moodGroup: 'relaxed', moods: ['Relaxed', 'Neutral', 'Disgust'], genres: ['Lo-fi', 'Chill', 'Ambient'], tempo: 78, energy: 0.34, valence: 0.58 },
  { label: 'Club Mix', moodGroup: 'energetic', moods: ['Energetic', 'Happy', 'Surprise'], genres: ['Dance', 'EDM'], tempo: 132, energy: 0.94, valence: 0.86 },
  { label: 'Workout Cut', moodGroup: 'motivated', moods: ['Motivated', 'Energetic'], genres: ['Workout', 'Rock'], tempo: 128, energy: 0.91, valence: 0.82 },
  { label: 'Velvet Ballad', moodGroup: 'romantic', moods: ['Romantic', 'Happy'], genres: ['Romantic', 'Love Songs', 'Soft'], tempo: 88, energy: 0.49, valence: 0.74 },
  { label: 'Serenity Flow', moodGroup: 'calm', moods: ['Angry', 'Fear', 'Relaxed'], genres: ['Calm', 'Meditation', 'Ambient'], tempo: 64, energy: 0.21, valence: 0.52 },
  { label: 'Deep Focus Edit', moodGroup: 'focused', moods: ['Focused', 'Neutral'], genres: ['Instrumental', 'Lo-fi', 'Classical'], tempo: 90, energy: 0.38, valence: 0.56 },
  { label: 'Live Concert', moodGroup: 'upbeat', moods: ['Happy', 'Motivated', 'Surprise'], genres: ['Pop', 'Rock'], tempo: 118, energy: 0.88, valence: 0.85 },
  { label: 'Slowed & Reverb', moodGroup: 'sad', moods: ['Sad', 'Relaxed', 'Disgust'], genres: ['Emotional', 'Lo-fi', 'Ambient'], tempo: 68, energy: 0.28, valence: 0.31 },
  { label: 'Radio Edit', moodGroup: 'upbeat', moods: ['Happy', 'Neutral'], genres: ['Pop', 'Chill'], tempo: 112, energy: 0.76, valence: 0.8 },
  { label: 'Strings & Piano', moodGroup: 'focused', moods: ['Focused', 'Angry', 'Romantic'], genres: ['Classical', 'Instrumental', 'Soft'], tempo: 76, energy: 0.35, valence: 0.55 },
  { label: 'Festival Anthem', moodGroup: 'energetic', moods: ['Energetic', 'Motivated', 'Happy'], genres: ['Dance', 'EDM', 'Workout'], tempo: 136, energy: 0.96, valence: 0.89 },
  { label: 'Sunset Lounge', moodGroup: 'relaxed', moods: ['Relaxed', 'Romantic', 'Neutral'], genres: ['Chill', 'Lo-fi', 'Soft'], tempo: 92, energy: 0.45, valence: 0.67 },
  { label: 'Soul Reprise', moodGroup: 'sad', moods: ['Sad', 'Romantic', 'Fear'], genres: ['Emotional', 'Acoustic'], tempo: 74, energy: 0.33, valence: 0.29 },
  { label: 'Twilight Groove', moodGroup: 'neutral', moods: ['Neutral', 'Surprise', 'Happy'], genres: ['Pop', 'Chill'], tempo: 104, energy: 0.66, valence: 0.72 },
  { label: 'Deluxe Edition', moodGroup: 'motivated', moods: ['Motivated', 'Happy', 'Focused'], genres: ['Pop', 'Rock'], tempo: 116, energy: 0.83, valence: 0.79 },
];

const LANGUAGE_SPECS = [
  {
    language: 'Hindi',
    defaultGenres: ['Bollywood', 'Pop'],
    youtubeByGroup: {
      upbeat: ['II2EO3Nw4m0', 'jCEdRq3j-0c'],
      romantic: ['BddP6PYo2gs', 'Umqb9KENgmk'],
      sad: ['284Ov7ysmfA', 'sK7riqg2mr4'],
      calm: ['T94PHkuydcw', 'fSS_R91Nimw'],
      relaxed: ['fdubeMFwuGs', 'fSS_R91Nimw'],
      energetic: ['Ax0G_P2dSBw', 'II2EO3Nw4m0'],
      motivated: ['9iIX4PBplAY', 'Ax0G_P2dSBw'],
      focused: ['T94PHkuydcw', 'fdubeMFwuGs'],
      neutral: ['fdubeMFwuGs', 'BddP6PYo2gs'],
    },
    artists: [
      'Arijit Singh', 'Shreya Ghoshal', 'Pritam', 'A.R. Rahman', 'Amit Trivedi',
      'Vishal-Shekhar', 'Jubin Nautiyal', 'Sunidhi Chauhan', 'Sonu Nigam', 'KK',
      'Armaan Malik', 'Darshan Raval', 'Neha Kakkar', 'Mohit Chauhan', 'Sachin-Jigar',
      'Mithoon', 'Papon', 'Shilpa Rao', 'Atif Aslam', 'Badshah',
    ],
    albums: [
      'Aashiqui Nights', 'Ae Dil Chronicles', 'Yeh Jawaani Anthems', 'Monsoon Bollywood',
      'Midnight Mehfil', 'Dil Se Sessions', 'Sufi Horizon', 'Mumbai Drive',
      'Bollywood Unplugged', 'Starlight Cinema',
    ],
    titles: [
      'Chandni Raat', 'Dil Ki Dhadkan', 'Sapno Ka Shehar', 'Tere Bina Adhoora', 'Barish Ki Boondein',
      'Khamoshiyan Bolein', 'Safar E Ishq', 'Raabta Dil Se', 'Sajda Tera', 'Lamhe Purane',
      'Mehfil E Yaar', 'Dhoop Kinare', 'Aasmaan Ke Paar', 'Chupke Se', 'Naina Barse',
      'Muskurahat Teri', 'Humsafar Mere', 'Manzil Teri', 'Palkon Ke Tale', 'Sawan Aaya',
      'Khwabon Ka Karwaan', 'Zindagi Ek Safar', 'Alvida Na Kehna', 'Dastaan E Dil', 'Rangrez Piya',
      'Subah Ki Kirne', 'Sham E Ghazal', 'Bekhudi Mein', 'Taaron Ka Jahan', 'Dilbara Ve',
      'Roshni Ka Raasta', 'Udaan Sapno Ki', 'Jashn E Bahara', 'Yaadein Tere Naam', 'Sukun E Qalb',
      'Paheli Baarish', 'Sitare Zameen Pe', 'Dhun Teri', 'Woh Lamhe', 'Awaaz Dil Ki',
      'Chaahat Ka Samundar', 'Kinaare Pe', 'Roohaniyat', 'Banjara Man', 'Guzarish Hai',
      'Shukriya Zindagi', 'Intezaar Tera', 'Noor E Khuda', 'Meherbaan Ho', 'Pal Do Pal',
      'Junoon E Dil', 'Khwaishon Ka Ashiyana', 'Tanhai Ke Pal', 'Phir Milenge', 'Aarzoo Dil Ki',
      'Jhoome Re Man', 'Raat Kali', 'Pyaar Ki Daastan', 'Saanjhi Dhoop', 'Geet Purane',
      'Koyal Si Boli', 'Sargam Ki Leher', 'Bandish E Ishq', 'Aahista Aahista', 'Gungunati Hawa',
      'Chalte Chalte', 'Dilnasheen', 'Ishq Sufiyana', 'Savera Naya', 'Madhosh Raatein',
      'Pehla Nasha', 'Khwabida', 'Lehron Sa Man', 'Umangon Ka Mela', 'Teri Ore',
    ],
  },
  {
    language: 'English',
    defaultGenres: ['Pop', 'Indie'],
    youtubeByGroup: {
      upbeat: ['TUVcZfQe-Kw', 'ru0K8uYEZWw'],
      romantic: ['2Vv-BfVoq4g', 'GxldQ9eX2wo'],
      sad: ['hLQl3WQQoQ0', 'k4V3Mo61fJM'],
      calm: ['UfcAVejslrU', '7maJOI3QMu0'],
      relaxed: ['ApXoWvfEYVU', 'jfKfPfyJRdk'],
      energetic: ['7wtfhZwyrcc', 'JRfuAukYTKg'],
      motivated: ['JRfuAukYTKg', '7wtfhZwyrcc'],
      focused: ['_VONMkKkdf4', '1Vko01D77Fg'],
      neutral: ['ApXoWvfEYVU', 'TUVcZfQe-Kw'],
    },
    artists: [
      'Dua Lipa', 'Coldplay', 'The Weeknd', 'Ed Sheeran', 'Taylor Swift',
      'Billie Eilish', 'Imagine Dragons', 'Adele', 'Justin Timberlake', 'Bruno Mars',
      'Sia', 'Shawn Mendes', 'Calvin Harris', 'Post Malone', 'Charlie Puth',
      'Lana Del Rey', 'Maroon 5', 'David Guetta', 'Stephen Sanchez', 'OneRepublic',
    ],
    albums: [
      'Neon Skylines', 'Midnight Polaroids', 'Electric Echoes', 'Velvet Horizon',
      'Afterhours Tapes', 'Golden Hour Waves', 'Starlight Frequencies', 'City Lights',
      'Northern Drift', 'Future Nostalgia Deluxe',
    ],
    titles: [
      'Neon Skyline', 'Electric Hearts', 'Midnight Echoes', 'Golden Hour Glow', 'Chasing Satellites',
      'Velvet Thunder', 'Paper Lanterns', 'Starlight Boulevard', 'Ocean Breeze', 'Broken Compass',
      'Dancing in Shadows', 'Silver Lining', 'Summer Nostalgia', 'City of Glass', 'Faded Polaroids',
      'Gravity Falls', 'Runaway Train', 'Wildflower Dreams', 'Crystal Clear', 'Endless Summer',
      'Firefly Spark', 'Solstice Night', 'Parallel Lines', 'Dreamcatcher', 'Heartbeat Away',
      'Diamond Rain', 'Cloudburst', 'Mirage Avenue', 'Silent Symphony', 'Evergreen',
      'Astral Projection', 'Daydreamer', 'Crimson Horizon', 'Whispering Pines', 'Northern Lights',
      'Gravity Pull', 'Clockwork Sky', 'Glass Horizon', 'Horizon Line', 'Embers Glow',
      'Lucid Dreaming', 'Coastline Drive', 'Tidal Wave', 'Spectrum Light', 'Thunderstorm',
      'Paper Planes', 'Echo Chamber', 'Magnetic Field', 'Velvet Sky', 'Phoenix Rising',
      'Shooting Star', 'Sunset Strip', 'Wanderlust', 'Static Electricity', 'Open Road',
      'Deep Blue', 'Nightfall', 'Dawn Chorus', 'Prism Pulse', 'Midnight Train',
      'Afterglow', 'Brightest Spark', 'Safe Harbor', 'Skyline View', 'Moonlit Pier',
      'Solar Flare', 'Driftwood', 'Pulse Check', 'Crossroads', 'Second Wind',
      'High Voltage', 'Clear Skies', 'Homeward Bound', 'Infinite Loop', 'Bright Horizon',
    ],
  },
  {
    language: 'Punjabi',
    defaultGenres: ['Punjabi', 'Bhangra'],
    youtubeByGroup: {
      upbeat: ['cWMxCE2HTag', 'mH_LFkWxpI0'],
      romantic: ['mH_LFkWxpI0', '9xVp8m0fJSg'],
      sad: ['9xVp8m0fJSg', 'vX2cDW8LUWk'],
      calm: ['5Eqb_-j3FDA', '9xVp8m0fJSg'],
      relaxed: ['5Eqb_-j3FDA', 'mH_LFkWxpI0'],
      energetic: ['n_FCrCQ6-bA', 'cWMxCE2HTag'],
      motivated: ['n_FCrCQ6-bA', 'cWMxCE2HTag'],
      focused: ['5Eqb_-j3FDA', '9xVp8m0fJSg'],
      neutral: ['vX2cDW8LUWk', '5Eqb_-j3FDA'],
    },
    artists: [
      'Diljit Dosanjh', 'Karan Aujla', 'AP Dhillon', 'Sidhu Moose Wala', 'Shubh',
      'Gurdas Maan', 'Amrinder Gill', 'Harrdy Sandhu', 'Guru Randhawa', 'B Praak',
      'Jass Manak', 'Ammy Virk', 'Parmish Verma', 'Satinder Sartaaj', 'Sunanda Sharma',
      'Gippy Grewal', 'Garry Sandhu', 'Babbu Maan', 'Nimrat Khaira', 'Kaka',
    ],
    albums: [
      'Chandigarh Cruise', 'MoonChild Sessions', 'Patiala Royale', 'Desi Bassline',
      'Punjab Unplugged', 'Doaba Diaries', 'Sufi Sarangi', 'Majhail Anthems',
      'Highway Beats', 'Royal Heritage',
    ],
    titles: [
      'Chandigarh Nights', 'Patiala Vibe', 'Doaba Gold', 'Chan Sitare', 'Taareyan Di Loh',
      'Majhail Swagger', 'Sajjna Ve', 'Dil Da Ni Maada', 'Ambarsariya', 'Pind Di Hawa',
      'Wakhra Andaz', 'Morni Banke', 'Gaddi Kaali', 'Kala Kurta', 'Laung Laachi Vibe',
      'Sohniye Heeriye', 'Yaar Anmulle', 'Bhangra Express', 'Tere Naal', 'Gabru Jawan',
      'Desi Kalakaar', 'Soorma Anthem', 'Chan Vekhya', 'Koka Chandi Da', 'Dhol Vajda',
      'Akhiyan De Taare', 'Pindan Wale', 'Chitta Chola', 'Haan Haige Aa', 'Sardari Crown',
      'Jatt Vibe', 'Royal Turban', 'Malwa Cruise', 'Mohali Midnight', 'Ludhiana Beats',
      'Amritsar Dawn', 'Jalandhar Drive', 'Bathinda Bass', 'Phulkari Colors', 'Sarso Da Khet',
      'Heer Ranjha', 'Mirza Sahiba', 'Jugni Ji', 'Tappe Bhangra', 'Boliyan Bash',
      'Gidha Rhythm', 'Nakhra Tera', 'Suit Patiala', 'Jhumke Tere', 'Chann Makhna',
      'Mitti Di Khushboo', 'Ik Tara Bolya', 'Kismat Di Lakeer', 'Rabba Mehr Kare', 'Uchiyaan Imartan',
      'Shera Di Kaum', 'Vibe Check Punjabi', 'Midnight Turban', 'No Cap Jatt', 'Winning Streak',
      '52 Bars Flow', 'Admirin Eyes', 'Diamond Ring', 'Velvet Kurta', 'Golden Harvest',
      'Desi Swag', 'Highway Star', 'Crown On Head', 'Pagg Wali Shan', 'Billo Rani',
      'Ishq Di Baazi', 'Sufi Malang', 'Dastar Heritage', 'Giddha Fever', 'Punjabi Tadka',
    ],
  },
  {
    language: 'Haryanvi',
    defaultGenres: ['Haryanvi', 'Folk'],
    youtubeByGroup: {
      upbeat: ['CZt-rVn2BJs', 'c4i8k5fW7gE'],
      romantic: ['c4i8k5fW7gE', 'w5jP2tM3vT0'],
      sad: ['G1fS9i9L6m0', 'CZt-rVn2BJs'],
      calm: ['G1fS9i9L6m0', 'c4i8k5fW7gE'],
      relaxed: ['G1fS9i9L6m0', 'w5jP2tM3vT0'],
      energetic: ['CZt-rVn2BJs', 'w5jP2tM3vT0'],
      motivated: ['w5jP2tM3vT0', 'CZt-rVn2BJs'],
      focused: ['G1fS9i9L6m0', 'w5jP2tM3vT0'],
      neutral: ['c4i8k5fW7gE', 'G1fS9i9L6m0'],
    },
    artists: [
      'Renuka Panwar', 'Sapna Choudhary', 'Masoom Sharma', 'Raju Punjabi', 'Diler Kharkiya',
      'Gulzaar Chhaniwala', 'Khasa Aala Chahar', 'Sumit Goswami', 'KD Desi Rock', 'Ajay Hooda',
      'Pranjal Dahiya', 'Anjali Raghav', 'Amit Saini Rohtakiya', 'Ruchika Jangid', 'Sandeep Surila',
      'MD Desi Rockstar', 'Aman Jaji', 'Manisha Sharma', 'Vikas Pasoriya', 'Vinu Gaur',
    ],
    albums: [
      'Desi Dhamaka', 'Rohtak Beats', 'Khet Khalihan Mix', 'Haryanvi Mashup',
      'Ragni Heritage', 'Chhora Haryana Ka', 'Pani Chhalke', 'Desi Swag Sessions',
      'Bhangra & Dhol Haryanvi', 'Folk Gold Collection',
    ],
    titles: [
      'Desi Daman', 'Chhora Rohtak Ka', 'Gajban Pani Ne Chali', 'Chatak Matak', 'Bawli Tared',
      'Kala Joda', 'Morni Baag Ma', 'Solid Chhori', 'Moto Haryanvi', 'Teri Lat Lag Jagi',
      'Desi Desi Na Bolya Kar', 'Choudhary Swagger', 'Bahu Zamidar Ki', 'Kale Kagaj Pe', 'Gori Nache Re',
      'Chhora Haryane Ka', 'Bhangra Desi', 'Kabootar Udya', 'Chandigarh Te Rohtak', 'Challiye Re Chhori',
      'Paayal Chhanke', 'Khetan Ka Raja', 'Desi Taur', 'Haryanvi Ragni', 'Sonepat Junction',
      'Panipat Beats', 'Hisar Highway', 'Bhiwani Bass', 'Karnal Cruise', 'Jind Wale Yaar',
      'Chunri Jaipur Ki', 'Ghoonghat Ki Oat', 'Laad Piya Ke', 'Jatti Haryana Ki', 'Dhol Nagada',
      'Matak Chalungi', 'Chhail Chhabila', 'Tashan Desi', 'Hawa Haryanvi', 'Kala Chashma Desi',
      'Nakhre Wali', 'Desi Thaat', 'Bholenath Bhakt', 'Gaddi Fortuner', 'Tractor Trophy',
      'Banjare Yaar', 'Kala Suit', 'Chandi Ki Paayal', 'Desi Tadka', 'Mela Haryana Ka',
      'Pardesi Chhora', 'Saj Dhaj Ke', 'Gori Tera Gaon', 'Kisan Ka Beta', 'Basti Mein Dhoom',
      'Ragni Night', 'Jhanjhar Baje', 'Desi Rockstar', 'Chhora Desi', 'Hath Jod Ke',
      'Taal Desi', 'Dhaakad Chhori', 'Bole Tere Mithe', 'Suraj Kund', 'Kurukshetra Vibe',
      'Yamuna Kinare', 'Sapne Suhane', 'Rangila Haryana', 'Gaam Ka Chhora', 'Mitti Haryana Ki',
      'Lathi Te Loha', 'Veer Bhumi', 'Chandi Ka Chhalla', 'Gaon Ki Gali', 'Desi Crown',
    ],
  },
  {
    language: 'Marathi',
    defaultGenres: ['Marathi', 'Folk'],
    youtubeByGroup: {
      upbeat: ['95I5VaR7_gY', 'p0vL7F4G2i8'],
      romantic: ['wMR2n7S8tCg', '6E7Z9r3wE4A'],
      sad: ['wMR2n7S8tCg', '6E7Z9r3wE4A'],
      calm: ['2T1mU7Y7W4s', 'wMR2n7S8tCg'],
      relaxed: ['6E7Z9r3wE4A', 'wMR2n7S8tCg'],
      energetic: ['95I5VaR7_gY', 'p0vL7F4G2i8'],
      motivated: ['p0vL7F4G2i8', '95I5VaR7_gY'],
      focused: ['2T1mU7Y7W4s', 'wMR2n7S8tCg'],
      neutral: ['6E7Z9r3wE4A', '2T1mU7Y7W4s'],
    },
    artists: [
      'Ajay-Atul', 'Shreya Ghoshal', 'Shankar Mahadevan', 'Bela Shende', 'Adarsh Shinde',
      'Avadhoot Gupte', 'Vaishali Samant', 'Swapnil Bandodkar', 'Mahesh Kale', 'Rahul Deshpande',
      'Sonu Nigam', 'Suresh Wadkar', 'Arya Ambekar', 'Rohit Raut', 'Mugdha Vaishampayan',
      'Savaniee Ravindrra', 'Saleel Kulkarni', 'Abhay Jodhpurkar', 'Anand Shinde', 'Kunal Ganjawala',
    ],
    albums: [
      'Sahyadri Echoes', 'Pune Unplugged', 'Lavani & Rhythm', 'Sairat Melodies',
      'Ganesh Utsav Anthems', 'Natyageet Heritage', 'Konkan Breeze', 'Marathi Gold',
      'Dhol Tasha Beats', 'Bhavgeet Classics',
    ],
    titles: [
      'Dhol Tasha Garjana', 'Sahyadri Cha Wara', 'Konkan Kinara', 'Paus Aala Re', 'Chandra Nabhicha',
      'Goad Hasu Tuze', 'Man Udhan Varyache', 'Jeev Rangla', 'Kombadi Palali', 'Wajle Ki Bara',
      'Mauli Mauli', 'Deva Shree Ganesha', 'Gondhal Mandila', 'Gulabachi Kali', 'Preeticha Rang',
      'Sairat Veda', 'Zingaat Garjana', 'Morya Morya Dhol', 'Apsara Nrutya', 'Yad Tuze Re',
      'Shivba Cha Garjana', 'Powada Veerta', 'Pune Express', 'Mumbai Paus', 'Satara Sunsets',
      'Kolhapur Beats', 'Nashik Vineyards', 'Ratnagiri Waves', 'Ganesha Vandana', 'Vitthal Mauli',
      'Abhanga Dhun', 'Bhavgeet Sandhya', 'Lavani Chhaya', 'Ghungroo Chhan', 'Tujhya Vina',
      'Sukh Kalale', 'Swapna Sakar', 'Olya Sanjveli', 'Hi Chaal Turu Turu', 'Ashi Hi Banwa Banwi',
      'Chafa Bolena', 'Disla Ga Bai', 'Shravan Masi', 'Priticha Zoka', 'Dhund Madhumati',
      'Garva Wara', 'Mi Dolkara', 'Koliwada Dhol', 'Zenda Uncha', 'Marathi Abhiman',
      'Surya Ugavla', 'Chandra Chhatri', 'Mogra Phulala', 'Kasturi Gandha', 'Saptasur',
      'Raag Bhairavi Marathi', 'Naman Nataraja', 'Tutari Garjana', 'Shikhar Sahyadri', 'Palkhi Sohala',
      'Dindi Chali', 'Harinam Kirtan', 'Aarti Sai Baba', 'Vithu Mauli Tu', 'Pandharpur Wari',
      'Rang Holi Cha', 'Gudi Padwa Utsav', 'Diwali Pahat', 'Makar Sankrant', 'Bhaubeej Geet',
      'Sajna Re Tu', 'Nava Pravas', 'Umalale Phool', 'Pankh Pakhrache', 'Anandotsav',
    ],
  },
  {
    language: 'Devotional',
    defaultGenres: ['Devotional', 'Meditation'],
    youtubeByGroup: {
      upbeat: ['AETFvQonfV8', 'dx4Teh-p3A4'],
      romantic: ['y3F6yN0P0u0', 'dx4Teh-p3A4'],
      sad: ['y3F6yN0P0u0', 'Sar8kL9vY80'],
      calm: ['Sar8kL9vY80', 'y3F6yN0P0u0'],
      relaxed: ['Sar8kL9vY80', 'dx4Teh-p3A4'],
      energetic: ['hMBKmQCOeok', 'AETFvQonfV8'],
      motivated: ['hMBKmQCOeok', 'AETFvQonfV8'],
      focused: ['Sar8kL9vY80', 'hMBKmQCOeok'],
      neutral: ['y3F6yN0P0u0', 'Sar8kL9vY80'],
    },
    artists: [
      'Hariharan', 'Anuradha Paudwal', 'Shankar Mahadevan', 'Jubin Nautiyal', 'Sonu Nigam',
      'Kailash Kher', 'Suresh Wadkar', 'Pandit Jasraj', 'Hansraj Raghuwanshi', 'Maithili Thakur',
      'Jaya Kishori', 'Anup Jalota', 'Jagjit Singh', 'Kavita Krishnamurthy', 'Agam Aggarwal',
      'Sachet-Parampara', 'Vishal Mishra', 'Lata Mangeshkar', 'Gulshan Kumar', 'Rajan Ji Maharaj',
    ],
    albums: [
      'Vedic Dawn Mantras', 'Morning Aarti Collection', 'Bhakti Sagar', 'Kailash Meditations',
      'Vrindavan Kirtan', 'Ayodhya Bhakti', 'Sacred Temple Chants', 'Soulful Bhajans',
      'Shiva Tandav Series', 'Ganga Aarti Echoes',
    ],
    titles: [
      'Om Namah Shivaya', 'Hare Krishna Maha Mantra', 'Shree Ram Stuti', 'Aarti Kunj Bihari Ki', 'Om Jai Jagdish Hare',
      'Hanuman Ashtak', 'Sankat Mochan Aarti', 'Karpur Gauram', 'Maha Mrityunjaya Mantra', 'Durga Chalisa',
      'Lakshmi Aarti', 'Saraswati Vandana', 'Ganesh Atharvashirsha', 'Vakratunda Mahakaya', 'Sukhkarta Dukhharta',
      'Govind Bolo Hari Gopal Bolo', 'Raghupati Raghav Raja Ram', 'Payoji Maine Ram Ratan', 'Vaishnav Jana To', 'Shiva Panchakshara',
      'Bhairav Stotram', 'Kaal Bhairav Ashtakam', 'Vishnu Sahasranamam', 'Madhurashtakam', 'Achyutashtakam',
      'Radhe Radhe Barsane', 'Brij Ki Holi Bhajan', 'Meera Ke Prabhu', 'Tulsidas Dohavali', 'Kabir Bhajan',
      'Surdas Padavali', 'Ganga Aarti Haridwar', 'Kashi Vishwanath Stuti', 'Kedarnath Aarti', 'Badrinath Vandana',
      'Tirupati Suprabhatam', 'Venkateswara Stotram', 'Sai Baba Kakad Aarti', 'Shirdi Sai Bhajan', 'Narayana Stotram',
      'Narsimha Kavacham', 'Subrahmanya Bhujangam', 'Aigiri Nandini', 'Mahishasura Mardini', 'Lalita Sahasranama',
      'Shanti Path Mantra', 'Asato Ma Sadgamaya', 'Om Mani Padme Hum', 'Morning Gayatri Jaap', 'Pratah Smaranam',
      'Surya Namaskar Mantra', 'Aditya Hridayam', 'Chandra Shekhara Ashtakam', 'Bilvashtakam', 'Lingashtakam',
      'Rudrashtakam', 'Shiva Sahasranamam', 'Damodarashtakam', 'Radha Kripa Kataksha', 'Kunj Bihari Bhajan',
      'Shyam Teri Bansi', 'Mera Aapki Kripa Se', 'Ram Aayenge', 'Meri Jhopdi Ke Bhaag', 'Bhole Baba Ki Baraat',
      'Har Har Shambhu', 'Bhasm Aarti Ujjain', 'Mahakal Chants', 'Narmada Ashtakam', 'Yamunashtakam',
      'Shani Chalisa', 'Navgraha Stotram', 'Devi Suktam', 'Kanakadhara Stotram', 'Prabhu Darshan',
    ],
  },
  {
    language: 'Regional',
    defaultGenres: ['Regional', 'Pop'],
    regionalTags: ['Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Gujarati', 'Rajasthani', 'Bhojpuri'],
    youtubeByGroup: {
      upbeat: ['fRD_3vJagxk', 'OsU0CGZoV8E'],
      romantic: ['qLCLvzTGFVM', 'sW0mL9bB1aU'],
      sad: ['63l5u4J2J8s', 'sW0mL9bB1aU'],
      calm: ['sW0mL9bB1aU', '63l5u4J2J8s'],
      relaxed: ['qLCLvzTGFVM', 'sW0mL9bB1aU'],
      energetic: ['OsU0CGZoV8E', 'fRD_3vJagxk'],
      motivated: ['OsU0CGZoV8E', 'fRD_3vJagxk'],
      focused: ['63l5u4J2J8s', 'sW0mL9bB1aU'],
      neutral: ['qLCLvzTGFVM', 'fRD_3vJagxk'],
    },
    artists: [
      'Anirudh Ravichander', 'A.R. Rahman', 'Ilaiyaraaja', 'Devi Sri Prasad', 'Sid Sriram',
      'Thaman S', 'Vijay Prakash', 'Vineeth Sreenivasan', 'K.S. Chithra', 'Anupam Roy',
      'Nachiketa Chakraborty', 'Aditya Gadhvi', 'Mame Khan', 'Pawan Singh', 'Khesari Lal Yadav',
      'Benny Dayal', 'Sanjith Hegde', 'Karthik', 'Haricharan', 'Chinmayi Sripada',
    ],
    albums: [
      'Chennai Rhythm Factory', 'Hyderabad Tollywood Hits', 'Kochi Backwaters Acoustic', 'Bengaluru Synth',
      'Kolkata Rabindra Folk', 'Garba & Dandiya Nights', 'Thar Desert Folk', 'Deccan Heritage',
      'Pan-India Folk Fusion', 'Southern Breeze',
    ],
    titles: [
      'Madras Monsoon', 'Marina Beach Breeze', 'Charminar Nights', 'Godavari Sunset', 'Kochi Backwaters',
      'Malabar Mist', 'Bengaluru Rain', 'Mysore Palace Lights', 'Howrah Bridge Dawn', 'Shantiniketan Song',
      'Garba Dandiya Beat', 'Kutch Horizon', 'Jaisalmer Dunes', 'Padharo Mhare Desh', 'Bhojpuri Festival',
      'Kaveri Flow', 'Nilgiri Echoes', 'Ooty Morning', 'Kanyakumari Sunrise', 'Tirumala Hills',
      'Vellore Rhythm', 'Madurai Temple Bells', 'Coimbatore Groove', 'Visakhapatnam Tide', 'Vijayawada Express',
      'Munnar Tea Mist', 'Alleppey Boat Song', 'Wayanad Canopy', 'Coorg Coffee Rain', 'Hampi Stones',
      'Sundarbans Wind', 'Darjeeling Toy Train', 'Durga Puja Dhak', 'Baul Ektara', 'Tagore Dawn',
      'Navratri Raas', 'Dwarka Coast', 'Gir Forest Song', 'Udaipur Lakefront', 'Jodhpur Blue Sky',
      'Pushkar Fair', 'Bikaner Folk', 'Chhath Ghat Song', 'Varanasi Crossing', 'Gomti Flow',
      'Assam Bihu Dance', 'Brahmaputra Mist', 'Shillong Clouds', 'Puri Ocean Wave', 'Konark Sunwheel',
      'Nattu Koothu Beat', 'Mass Tamizha', 'Tollywood Step', 'Carnatic Pop', 'Nadaswaram Groove',
      'Chenda Melam', 'Kalaripayattu Pulse', 'Yakshagana Beat', 'Bhatiyali Boat', 'Jhumur Rhythm',
      'Kalbeliya Spin', 'Maand Melody', 'Dholida Dhol', 'Kajri Monsoon', 'Birha Soul',
      'Sohar Celebration', 'Lavanya Breeze', 'Kalyani Raga Vibe', 'Anandam Theme', 'Sangam Echo',
      'Kovalam Sunset', 'Rameswaram Bridge', 'Golkonda Echoes', 'Kinnera Strings', 'Utsav India',
    ],
  },
  {
    language: 'Instrumental',
    defaultGenres: ['Instrumental', 'Classical'],
    youtubeByGroup: {
      upbeat: ['_VONMkKkdf4', '1Vko01D77Fg'],
      romantic: ['7maJOI3QMu0', '63l5u4J2J8s'],
      sad: ['63l5u4J2J8s', '1Vko01D77Fg'],
      calm: ['UfcAVejslrU', 'sW0mL9bB1aU'],
      relaxed: ['jfKfPfyJRdk', 'UfcAVejslrU'],
      energetic: ['_VONMkKkdf4', 'JRfuAukYTKg'],
      motivated: ['1Vko01D77Fg', '_VONMkKkdf4'],
      focused: ['7maJOI3QMu0', 'jfKfPfyJRdk'],
      neutral: ['UfcAVejslrU', '7maJOI3QMu0'],
    },
    artists: [
      'Ludovico Einaudi', 'Hans Zimmer', 'Yiruma', 'Pandit Ravi Shankar', 'Zakir Hussain',
      'Hariprasad Chaurasia', 'Shivkumar Sharma', 'Max Richter', 'Ólafur Arnalds', 'Ramin Djawadi',
      'Joe Hisaishi', 'Amjad Ali Khan', 'L. Subramaniam', 'Rakesh Chaurasia', 'Nitin Sawhney',
      'Yanni', 'Lindsey Stirling', 'A.R. Rahman Orchestra', 'Kaushiki Chakraborty', 'Niladri Kumar',
    ],
    albums: [
      'Nocturnes in Glass', 'Raga Meditations', 'Orbital Acoustics', 'Rainy Study Lo-Fi',
      'Bansuri at Dawn', 'Santoor Valleys', 'Cinema Strings', 'Zen Frequency',
      'Deep Work Flow', 'Minimalist Horizons',
    ],
    titles: [
      'Bansuri at Dawn', 'Santoor Mist', 'Sitar Reflections', 'Tabla Resonance', 'Raag Bhupali Nocturne',
      'Raag Darbari Midnight', 'Sarod Horizon', 'Violin Cascade', 'Cello Raindrop', 'Grand Piano Waltz',
      'Moonlit Sonata Flow', 'Nordic Aurora', 'Interstellar Drift', 'Ambient Cloudburst', 'Bamboo Wind',
      'Zen Garden Stream', 'Sakura Petals', 'Kyoto Lanterns', 'Alpine Echoes', 'Fjord Silence',
      'Lo-Fi Library', 'Rainy Desk Study', 'Midnight Espresso', 'Analog Tape Warmth', 'Starfield Meditation',
      'Chakra Alignment', '432Hz Healing Wave', 'Tibetan Bowl Stillness', 'Himalayan Flute', 'Desert Oud',
      'Andalusian Guitar', 'Flamenco Fingerpick', 'Harpsichord Etude', 'Orchestral Overture', 'Brass & Percussion',
      'Electric Violin Pulse', 'Synthwave Horizon', 'Modular Arpeggio', 'Binaural Alpha Focus', 'Deep Theta Rest',
      'Morning Raga Yaman', 'Evening Raga Desh', 'Monsoon Raga Megh', 'Spring Raga Basant', 'Veena Serenity',
      'Shehnai Celebration', 'Mridangam Solo', 'Ghatam Groove', 'Harmonium Breathe', 'Acoustic Fingerprints',
      'Glass Conservatory', 'Paper Boat Waltz', 'Winter Solitude', 'Autumn Leaves Piano', 'First Snowfall',
      'Horizon Orchestra', 'Cinematic Sunrise', 'Triumph March', 'Heroic Strings', 'Adrenaline Drums',
      'Kinetic Pulse', 'Quantum Study', 'Code Flow Beats', 'Neural Calm', 'Forest Canopy',
      'Waterfall Reverie', 'Tidepool Ambient', 'Solar Wind Synth', 'Starlight Strings', 'Quiet Cathedral',
      'Twilight Prelude', 'Dawn Improvisation', 'Golden Strings', 'Crystal Chimes', 'Infinite Resonance',
    ],
  },
];

let cachedExpandedSongs = null;

export function buildExpandedCatalog({ includeIds = true } = {}) {
  if (includeIds && cachedExpandedSongs) return cachedExpandedSongs;

  const songs = [];
  let seq = 1;

  for (let langIdx = 0; langIdx < LANGUAGE_SPECS.length; langIdx += 1) {
    const spec = LANGUAGE_SPECS[langIdx];
    const titleCount = spec.titles.length;
    const artistCount = spec.artists.length;
    const albumCount = spec.albums.length;

    for (let t = 0; t < titleCount; t += 1) {
      const baseTitle = spec.titles[t];
      for (let e = 0; e < ARRANGEMENT_EDITIONS.length; e += 1) {
        const ed = ARRANGEMENT_EDITIONS[e];
        const title = ed.label ? `${baseTitle} (${ed.label})` : baseTitle;
        const artist = spec.artists[(t + e * 3 + langIdx) % artistCount];
        const album = spec.albums[(t + e + langIdx * 2) % albumCount];

        const mergedGenres = Array.from(new Set([...spec.defaultGenres, ...ed.genres])).slice(0, 4);
        const ytPool = spec.youtubeByGroup[ed.moodGroup] || spec.youtubeByGroup.upbeat;
        const youtubeId = ytPool[(t + e) % ytPool.length];
        const coverUrl = COVER_URLS[(seq + langIdx * 5 + t) % COVER_URLS.length];

        const tempoJitter = ((t * 7 + e * 11) % 13) - 6;
        const energyJitter = (((t + e) % 7) - 3) * 0.02;
        const valenceJitter = (((t * 3 + e) % 7) - 3) * 0.02;

        const songObj = {
          ...(includeIds ? { _id: `exp_${String(seq).padStart(5, '0')}` } : {}),
          title,
          artist,
          album,
          moodTags: ed.moods,
          genres: mergedGenres,
          language: spec.language,
          ...(spec.regionalTags ? { regionalTag: spec.regionalTags[(t + e) % spec.regionalTags.length] } : {}),
          tempo: Math.max(54, Math.min(160, ed.tempo + tempoJitter)),
          energy: Number(Math.max(0.12, Math.min(0.99, ed.energy + energyJitter)).toFixed(2)),
          valence: Number(Math.max(0.1, Math.min(0.99, ed.valence + valenceJitter)).toFixed(2)),
          durationSeconds: 175 + ((seq * 19 + t * 7) % 165),
          popularity: 64 + ((t * 5 + (18 - e) * 3) % 27), // 64..90 so top 50 signature hits lead 91..99
          likesCount: 25 + ((seq * 13) % 450),
          coverUrl,
          youtubeId,
        };

        songs.push(songObj);
        seq += 1;
      }
    }
  }

  if (includeIds) {
    cachedExpandedSongs = songs;
  }
  return songs;
}
