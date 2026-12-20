// Deterministic 100,000,000 (100 Million) Virtual Indexed Song Engine
// Paired with CURATED_SONGS (10,850 flagship tracks) -> 100,010,850+ total catalog tracks
// Zero-RAM footprint: songs are synthesized deterministically in O(1) time per requested page/ID.

const COVER_POOL = [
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
];

export const TRACKS_PER_LANGUAGE = 12_500_000;
const LEGACY_TRACKS_PER_LANGUAGE = 125_000;

export const STYLE_SUBTITLES = [
  '',
  'Moonlight Cut',
  'Midnight Version',
  'Snowfall Session',
  'Twilight Reprise',
  'Golden Hour',
  'Neon Mix',
  'Dawn Edition',
  'Starlight Cut',
  'Rainy Day',
  'Velvet Mix',
  'Afterhours',
  'Horizon Mix',
  'Aura Edit',
  'Crystal Cut',
  'Solstice Mix',
  'Skyline Version',
  'Echoes',
  'Studio Session',
  'Symphony Cut',
  'Northern Mix',
  'Drift Edit',
  'Stardust Cut',
  'Winter Tape',
];

export const SESSION_TAGS = [
  '',
  'Session I',
  'Session II',
  'Session III',
  'Session IV',
  'Session V',
  'Session VI',
  'Chapter I',
  'Chapter II',
  'Chapter III',
  'Chapter IV',
  '2024 Master',
  '2025 Master',
  '2026 Master',
  'Late Night',
  'Arena Cut',
  'Vinyl Master',
  'Tour Live',
  'Radio Cut',
  'Extended',
  'Encore',
  'Deep Cut',
  'Frost Mix',
  'Sunset Cut',
  'Morning Raga',
  'City Lights',
  'Studio II',
  'Club Dub',
  'Lo-Fi Tape',
  'Orchestral',
  'Unplugged II',
  'Deluxe Cut',
  'Collector Cut',
  'Hi-Res Audio',
  'Spatial Mix',
  'Festival Cut',
];

export const MILLION_EDITIONS = [
  { tag: '', group: 'upbeat', moods: ['Happy', 'Energetic', 'Playful'], genres: ['Pop', 'Dance'], tempo: 122, energy: 0.86, valence: 0.88 },
  { tag: 'Acoustic Session', group: 'romantic', moods: ['Romantic', 'Relaxed', 'Thoughtful'], genres: ['Acoustic', 'Soft'], tempo: 84, energy: 0.42, valence: 0.68 },
  { tag: 'Unplugged', group: 'sad', moods: ['Sad', 'Fear', 'Thoughtful'], genres: ['Emotional', 'Acoustic', 'Soft'], tempo: 72, energy: 0.31, valence: 0.24 },
  { tag: 'Midnight Lo-Fi', group: 'relaxed', moods: ['Relaxed', 'Neutral', 'Calm', 'Disgust'], genres: ['Lo-fi', 'Chill', 'Ambient'], tempo: 78, energy: 0.34, valence: 0.58 },
  { tag: 'Club Mix', group: 'energetic', moods: ['Energetic', 'Excited', 'Happy', 'Surprise'], genres: ['Dance', 'EDM'], tempo: 132, energy: 0.94, valence: 0.86 },
  { tag: 'Workout Cut', group: 'motivated', moods: ['Motivated', 'Energetic', 'Excited'], genres: ['Workout', 'Rock'], tempo: 128, energy: 0.91, valence: 0.82 },
  { tag: 'Velvet Ballad', group: 'romantic', moods: ['Romantic', 'Happy', 'Calm'], genres: ['Romantic', 'Love Songs', 'Soft'], tempo: 88, energy: 0.49, valence: 0.74 },
  { tag: 'Serenity Flow', group: 'calm', moods: ['Calm', 'Angry', 'Fear', 'Relaxed'], genres: ['Calm', 'Meditation', 'Ambient'], tempo: 64, energy: 0.21, valence: 0.52 },
  { tag: 'Deep Focus Edit', group: 'focused', moods: ['Focused', 'Thoughtful', 'Neutral'], genres: ['Instrumental', 'Lo-fi', 'Classical'], tempo: 90, energy: 0.38, valence: 0.56 },
  { tag: 'Live Concert', group: 'upbeat', moods: ['Happy', 'Excited', 'Motivated', 'Surprise'], genres: ['Pop', 'Rock'], tempo: 118, energy: 0.88, valence: 0.85 },
  { tag: 'Slowed & Reverb', group: 'sad', moods: ['Sad', 'Thoughtful', 'Relaxed', 'Disgust'], genres: ['Emotional', 'Lo-fi', 'Ambient'], tempo: 68, energy: 0.28, valence: 0.31 },
  { tag: 'Radio Edit', group: 'upbeat', moods: ['Happy', 'Playful', 'Neutral'], genres: ['Pop', 'Chill'], tempo: 112, energy: 0.76, valence: 0.8 },
  { tag: 'Strings & Piano', group: 'focused', moods: ['Focused', 'Calm', 'Angry', 'Romantic'], genres: ['Classical', 'Instrumental', 'Soft'], tempo: 76, energy: 0.35, valence: 0.55 },
  { tag: 'Festival Anthem', group: 'energetic', moods: ['Excited', 'Energetic', 'Motivated', 'Playful'], genres: ['Dance', 'EDM', 'Workout'], tempo: 136, energy: 0.96, valence: 0.89 },
  { tag: 'Sunset Lounge', group: 'relaxed', moods: ['Relaxed', 'Calm', 'Romantic', 'Neutral'], genres: ['Chill', 'Lo-fi', 'Soft'], tempo: 92, energy: 0.45, valence: 0.67 },
  { tag: 'Soul Reprise', group: 'sad', moods: ['Sad', 'Thoughtful', 'Romantic', 'Fear'], genres: ['Emotional', 'Acoustic'], tempo: 74, energy: 0.33, valence: 0.29 },
  { tag: 'Winter Frost Mix', group: 'relaxed', moods: ['Calm', 'Relaxed', 'Focused', 'Neutral'], genres: ['Lo-fi', 'Ambient', 'Chill'], tempo: 82, energy: 0.4, valence: 0.62 },
  { tag: 'Deluxe Edition', group: 'motivated', moods: ['Motivated', 'Playful', 'Happy', 'Focused'], genres: ['Pop', 'Rock'], tempo: 116, energy: 0.83, valence: 0.79 },
];

export const MILLION_LANGUAGE_SPECS = [
  {
    language: 'Hindi',
    defaultGenres: ['Bollywood', 'Pop'],
    youtube: { upbeat: 'II2EO3Nw4m0', romantic: 'BddP6PYo2gs', sad: '284Ov7ysmfA', calm: 'T94PHkuydcw', relaxed: 'fdubeMFwuGs', energetic: 'Ax0G_P2dSBw', motivated: '9iIX4PBplAY', focused: 'T94PHkuydcw', neutral: 'fdubeMFwuGs' },
    artists: ['Arijit Singh', 'Shreya Ghoshal', 'Pritam', 'A.R. Rahman', 'Amit Trivedi', 'Vishal-Shekhar', 'Jubin Nautiyal', 'Sunidhi Chauhan', 'Sonu Nigam', 'KK', 'Armaan Malik', 'Darshan Raval', 'Neha Kakkar', 'Mohit Chauhan', 'Atif Aslam', 'Shilpa Rao'],
    prefixes: ['Chandni', 'Dil Ki', 'Sapno Ka', 'Tere Bina', 'Barish Ki', 'Khamoshi', 'Safar E', 'Raabta', 'Sajda', 'Lamhe', 'Mehfil E', 'Dhoop', 'Aasmaan', 'Naina', 'Humsafar', 'Manzil', 'Khwabon Ka', 'Zindagi', 'Rangrez', 'Sukun E', 'Taaron Ka', 'Udaan', 'Jashn E', 'Roohani', 'Noor E', 'Junoon E', 'Bandish', 'Sargam', 'Madhosh', 'Savera'],
    cores: ['Raat', 'Dhadkan', 'Shehar', 'Boondein', 'Ishq', 'Yaadein', 'Muskurahat', 'Kinare', 'Palkein', 'Karwaan', 'Safar', 'Dastaan', 'Kirne', 'Ghazal', 'Jahan', 'Raasta', 'Bahara', 'Samundar', 'Baarish', 'Khwab', 'Sukun', 'Pyaar', 'Hawa', 'Leher', 'Duniya', 'Pal', 'Nasha', 'Taraana'],
    albums: ['Aashiqui Chronicles', 'Midnight Mehfil', 'Monsoon Bollywood', 'Mumbai Skyline', 'Sufi Horizon', 'Dil Se Sessions'],
  },
  {
    language: 'English',
    defaultGenres: ['Pop', 'Indie'],
    youtube: { upbeat: 'TUVcZfQe-Kw', romantic: '2Vv-BfVoq4g', sad: 'hLQl3WQQoQ0', calm: 'UfcAVejslrU', relaxed: 'jfKfPfyJRdk', energetic: '7wtfhZwyrcc', motivated: 'JRfuAukYTKg', focused: '_VONMkKkdf4', neutral: 'ApXoWvfEYVU' },
    artists: ['Dua Lipa', 'Coldplay', 'The Weeknd', 'Ed Sheeran', 'Taylor Swift', 'Billie Eilish', 'Imagine Dragons', 'Adele', 'Bruno Mars', 'Sia', 'Shawn Mendes', 'Calvin Harris', 'Post Malone', 'Charlie Puth', 'Lana Del Rey', 'OneRepublic'],
    prefixes: ['Neon', 'Electric', 'Midnight', 'Golden', 'Chasing', 'Velvet', 'Paper', 'Starlight', 'Ocean', 'Broken', 'Dancing', 'Silver', 'Summer', 'Faded', 'Wildflower', 'Crystal', 'Endless', 'Solstice', 'Parallel', 'Diamond', 'Mirage', 'Whispering', 'Northern', 'Astral', 'Crimson', 'Lucid', 'Tidal', 'Solar', 'Arctic', 'Frozen'],
    cores: ['Skyline', 'Hearts', 'Echoes', 'Glow', 'Satellites', 'Thunder', 'Lanterns', 'Boulevard', 'Breeze', 'Compass', 'Shadows', 'Lining', 'Nostalgia', 'Polaroids', 'Dreams', 'Horizon', 'Waves', 'Symphony', 'Pines', 'Lights', 'Pulse', 'Mirage', 'Embers', 'Coastline', 'Rain', 'Drift', 'Aurora', 'Snowfall'],
    albums: ['Neon Skylines', 'Midnight Polaroids', 'Winter Aurora', 'Electric Echoes', 'Golden Hour Waves', 'City Lights'],
  },
  {
    language: 'Punjabi',
    defaultGenres: ['Punjabi', 'Bhangra'],
    youtube: { upbeat: 'cWMxCE2HTag', romantic: 'mH_LFkWxpI0', sad: '9xVp8m0fJSg', calm: '5Eqb_-j3FDA', relaxed: '5Eqb_-j3FDA', energetic: 'n_FCrCQ6-bA', motivated: 'n_FCrCQ6-bA', focused: '5Eqb_-j3FDA', neutral: 'vX2cDW8LUWk' },
    artists: ['Diljit Dosanjh', 'Karan Aujla', 'AP Dhillon', 'Sidhu Moose Wala', 'Shubh', 'Gurdas Maan', 'Amrinder Gill', 'Harrdy Sandhu', 'Guru Randhawa', 'B Praak', 'Jass Manak', 'Ammy Virk', 'Parmish Verma', 'Satinder Sartaaj', 'Nimrat Khaira', 'Kaka'],
    prefixes: ['Patiala', 'Gabru', 'Lahore', 'Jatt', 'Mutiyaar', 'Pind Di', 'Sardar', 'Ambarsar', 'Kala', 'Chan', 'Desi', 'Taur', 'Shehar', 'Gaddi', 'Dil Da', 'Ranjha', 'Heer', 'Ishq', 'Sohne', 'Royal', 'Majha', 'Doaba', 'Malwa', 'Surma', 'Koka', 'Jhanjar', 'Vibe', 'Tere Naal', 'Mithi', 'Chann'],
    cores: ['Peg', 'Daang', 'Suit', 'Morni', 'Gabhru', 'Sardari', 'Mehfil', 'Gedi', 'Bhangra', 'Vibe', 'Raat', 'Nakhra', 'Khaab', 'Safar', 'Yaar', 'Kudi', 'Wakhra', 'Shaan', 'Dhol', 'Swag', 'Tappe', 'Boliyan', 'Geet', 'Ishq', 'Chan', 'Jashn', 'Pind', 'Tor'],
    albums: ['Pind Vibes Deluxe', 'Mohali Nights', 'Bhangra Dynasty', 'Chandigarh Drive', 'Desi Crown', 'Sufi Punjab'],
  },
  {
    language: 'Haryanvi',
    defaultGenres: ['Haryanvi', 'Desi Pop'],
    youtube: { upbeat: 'cWMxCE2HTag', romantic: 'mH_LFkWxpI0', sad: '9xVp8m0fJSg', calm: '5Eqb_-j3FDA', relaxed: '5Eqb_-j3FDA', energetic: 'n_FCrCQ6-bA', motivated: 'n_FCrCQ6-bA', focused: '5Eqb_-j3FDA', neutral: 'cWMxCE2HTag' },
    artists: ['Sapna Choudhary', 'Renuka Panwar', 'Masoom Sharma', 'Dhanda Nyoliwala', 'Raju Punjabi', 'KD Desi Rock', 'Gulzaar Chhaniwala', 'Khasa Aala Chahar', 'Ajay Hooda', 'Pranjal Dahiya', 'Sumit Goswami', 'Vicky Kajla', 'Bintu Pabra', 'Amanraj Gill', 'Kay D', 'MD KD'],
    prefixes: ['52 Gaj', 'Desi', 'Rohtak', 'Chhora', 'Gaam', 'Haryana', 'Solid', 'Tagda', 'Badmashi', 'Kala', 'Thar', 'Mhara', 'Rao Sahab', 'Gurjar', 'Jatland', 'Pani', 'Balam', 'Laadli', 'Chhori', 'Khet', 'Sarpanch', 'Gori', 'Bawli', 'Khatola', 'Ragni', 'Dhaakad', 'Yaari', 'Chaoudhar', 'Ghungroo', 'Sona'],
    cores: ['Daman', 'Chora', 'Gaam', 'Kaala', 'Tashan', 'Haveli', 'Balam', 'Bullet', 'Killa', 'Mela', 'Chaupal', 'Matka', 'Baja', 'Swag', 'Tevar', 'Thaat', 'Ghoomar', 'Dhol', 'Yaar', 'Raat', 'Sardi', 'Dhoop', 'Geet', 'Raag', 'Masti', 'Dhun', 'Jalsa', 'Rang'],
    albums: ['Rohtak Beats', '52 Gaj Sessions', 'Haryana Gold', 'Desi Chaupal', 'Panipat Bass', 'Gurgaon Highway'],
  },
  {
    language: 'Marathi',
    defaultGenres: ['Marathi', 'Folk'],
    youtube: { upbeat: 'jCEdRq3j-0c', romantic: 'BddP6PYo2gs', sad: '284Ov7ysmfA', calm: 'T94PHkuydcw', relaxed: 'fdubeMFwuGs', energetic: 'Ax0G_P2dSBw', motivated: '9iIX4PBplAY', focused: 'T94PHkuydcw', neutral: 'fdubeMFwuGs' },
    artists: ['Ajay-Atul', 'Shreya Ghoshal', 'Asha Bhosle', 'Avadhoot Gupte', 'Vaishali Samant', 'Swapnil Bandodkar', 'Bela Shende', 'Adarsh Shinde', 'Sonu Nigam', 'Suresh Wadkar', 'Arya Ambekar', 'Priyanka Barve', 'Hrishikesh Ranade', 'Salil Kulkarni', 'Anand Shinde', 'Neha Rajpal'],
    prefixes: ['Zingaat', 'Sairat', 'Malhari', 'Apsara', 'Kombadi', 'Man', 'Yad', 'Lavani', 'Chandra', 'Natrang', 'Deva', 'Wajle Ki', 'Kaakan', 'Tik Tik', 'Mala Ved', 'Mauli', 'Govyachya', 'Hi Poli', 'Paus', 'Sahyadri', 'Puneri', 'Kolhapur', 'Konkan', 'Gondhal', 'Abhang', 'Garja', 'Surya', 'Chaand', 'Rutu', 'Swapna'],
    cores: ['Gaane', 'Lagla', 'Sur', 'Dholki', 'Aali', 'Vaara', 'Paus', 'Prem', 'Rang', 'Jatra', 'Taal', 'Lezim', 'Bhav', 'Man', 'Akash', 'Kinara', 'Swapna', 'Sangeet', 'Geet', 'Aangan', 'Sandhya', 'Prabhat', 'Tarang', 'Utsav', 'Aanand', 'Shanti', 'Roop', 'Dhun'],
    albums: ['Sairat Symphony', 'Pune Unplugged', 'Sahyadri Echoes', 'Lavani Royale', 'Konkan Breeze', 'Abhang Serenity'],
  },
  {
    language: 'Devotional',
    defaultGenres: ['Devotional', 'Bhajan', 'Meditation'],
    youtube: { upbeat: 'dx4Teh-p3A4', romantic: 'dx4Teh-p3A4', sad: 'Sar8kL9vY80', calm: 'Sar8kL9vY80', relaxed: 'Sar8kL9vY80', energetic: 'AETFvQonfV8', motivated: 'AETFvQonfV8', focused: 'Sar8kL9vY80', neutral: 'Sar8kL9vY80' },
    artists: ['Jubin Nautiyal', 'Anuradha Paudwal', 'Hariharan', 'B Praak', 'Hansraj Raghuwanshi', 'Lata Mangeshkar', 'Jagjit Singh', 'Suresh Wadkar', 'Kailash Kher', 'Sonu Nigam', 'Anup Jalota', 'Maithili Thakur', 'Jaya Kishori', 'Lakhbir Singh Lakkha', 'Narendra Chanchal', 'Pt. Jasraj'],
    prefixes: ['Hanuman', 'Shiv', 'Gayatri', 'Achyutam', 'Govind', 'Vaishno', 'Kedarnath', 'Shree Ram', 'Radhe', 'Krishna', 'Mahadev', 'Ganesh', 'Durga', 'Om Namah', 'Surya', 'Narmada', 'Ganga', 'Kashi', 'Vrindavan', 'Ayodhya', 'Badrinath', 'Rishikesh', 'Morning', 'Sandhya', 'Vedic', 'Sacred', 'Maha', 'Divya', 'Bhakti', 'Prabhu'],
    cores: ['Chalisa', 'Tandav', 'Mantra', 'Aarti', 'Bhajan', 'Kirtan', 'Stotram', 'Dhun', 'Vandan', 'Shloka', 'Sankirtan', 'Darshan', 'Katha', 'Prarthana', 'Ashtakam', 'Sukh', 'Shanti', 'Aradhana', 'Jap', 'Sadhana', 'Amritvani', 'Chant', 'Stuti', 'Paath', 'Mangalam', 'Darbar', 'Utsav', 'Jyoti'],
    albums: ['Sacred Himalayas', 'Vedic Peace Chants', 'Ganga Aarti Live', 'Vrindavan Serenity', 'Divine Morning Ragas', 'Kailash Echoes'],
  },
  {
    language: 'Regional',
    defaultGenres: ['Regional', 'Folk', 'Indie'],
    youtube: { upbeat: 'II2EO3Nw4m0', romantic: 'BddP6PYo2gs', sad: '284Ov7ysmfA', calm: 'T94PHkuydcw', relaxed: 'fdubeMFwuGs', energetic: 'Ax0G_P2dSBw', motivated: '9iIX4PBplAY', focused: 'T94PHkuydcw', neutral: 'fdubeMFwuGs' },
    artists: ['Anirudh Ravichander', 'Ilaiyaraaja', 'Sid Sriram', 'Devi Sri Prasad', 'Shreya Ghoshal', 'K.S. Chithra', 'Papon', 'Mame Khan', 'Pawan Singh', 'Khesari Lal', 'Vijay Yesudas', 'Thaman S', 'Karthik', 'Chinmayi', 'Nooran Sisters', 'Raghu Dixit'],
    prefixes: ['Koothu', 'Butta', 'Rowdy', 'Kesariya', 'Oorvasi', 'Vennila', 'Nila', 'Samajavaragamana', 'Lollipop', 'Padharo', 'Bihu', 'Garba', 'Dandiya', 'Ghoomar', 'Carnatic', 'Malabar', 'Jaipur', 'Kochi', 'Madras', 'Bengal', 'Baul', 'Konkani', 'Rajasthani', 'Assam', 'Kaveri', 'Narmada', 'Udaipur', 'Mysore', 'Charminar', 'Deccan'],
    cores: ['Tharangam', 'Bomma', 'Baby', 'Balam', 'Chandra', 'Raga', 'Beat', 'Geet', 'Mela', 'Breeze', 'Horizon', 'Waves', 'Echo', 'Festival', 'Dance', 'Serenade', 'Ballad', 'Sagar', 'Nadi', 'Tara', 'Katha', 'Folk', 'Roots', 'Groove', 'Anthem', 'Vibe', 'Pulse', 'Melody'],
    albums: ['Pan-India Folk', 'Southern Waves', 'Desert Sands Live', 'Eastern Horizons', 'Heritage Beats', 'Coastal Rhythms'],
  },
  {
    language: 'Instrumental',
    defaultGenres: ['Instrumental', 'Classical', 'Lo-fi', 'Ambient'],
    youtube: { upbeat: 'UfcAVejslrU', romantic: '7maJOI3QMu0', sad: '7maJOI3QMu0', calm: 'UfcAVejslrU', relaxed: 'jfKfPfyJRdk', energetic: '_VONMkKkdf4', motivated: '_VONMkKkdf4', focused: '1Vko01D77Fg', neutral: 'jfKfPfyJRdk' },
    artists: ['Ludovico Einaudi', 'Pt. Ravi Shankar', 'Zakir Hussain', 'Hans Zimmer', 'Rakesh Chaurasia', 'Yanni', 'Max Richter', 'Lofi Girl Collective', 'Olafur Arnalds', 'Shivkumar Sharma', 'Amjad Ali Khan', 'Kaushiki Strings', 'Nils Frahm', 'Ryuichi Sakamoto', 'Anoushka Shankar', 'Claude Debussy Ensemble'],
    prefixes: ['Nuvole', 'Moonlight', 'Raag', 'River', 'Time', 'Experience', 'Interstellar', 'Crystal', 'Midnight', 'Arctic', 'Snowy', 'Himalayan', 'Bansuri', 'Santoor', 'Sitar', 'Piano', 'Cello', 'Violin', 'Ambient', 'Lo-Fi', 'Zen', 'Starlight', 'Solitude', 'Glacier', 'Aurora', 'Velvet', 'Quiet', 'Still', 'Dawn', 'Twilight'],
    cores: ['Nocturne', 'Sonata', 'Bianche', 'Flows', 'Yaman', 'Bhairavi', 'Desh', 'Echoes', 'Study', 'Prelude', 'Drift', 'Suite', 'Rhapsody', 'Meditation', 'Strings', 'Horizon', 'Mist', 'Reflection', 'Calm', 'Adagio', 'Etude', 'Cascade', 'Resonance', 'Whisper', 'Breath', 'Flow', 'Harmony', 'Overture'],
    albums: ['Deep Focus Conservatory', 'Winter Piano Works', 'Classical Ragas', 'Midnight Study Tapes', 'Orchestral Aurora', 'Acoustic Sanctuary'],
  },
];

export const TOTAL_VIRTUAL_SONGS = TRACKS_PER_LANGUAGE * MILLION_LANGUAGE_SPECS.length; // 100,000,000

const VIRTUAL_COUNTS_BY_LANG = MILLION_LANGUAGE_SPECS.reduce(
  (acc, spec) => {
    acc[spec.language] = TRACKS_PER_LANGUAGE;
    acc.All += TRACKS_PER_LANGUAGE;
    return acc;
  },
  { All: 0 }
);

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function coprimeStride(mod, preferred) {
  if (mod <= 1) return 1;
  let s = preferred % mod || 1;
  while (gcd(s, mod) !== 1) {
    s = (s + 1) % mod || 1;
  }
  return s;
}

export function getMillionLanguageCounts(curatedCounts = {}) {
  const merged = { All: (curatedCounts.All || 0) + VIRTUAL_COUNTS_BY_LANG.All };
  MILLION_LANGUAGE_SPECS.forEach(({ language }) => {
    merged[language] = (curatedCounts[language] || 0) + (VIRTUAL_COUNTS_BY_LANG[language] || 0);
  });
  return merged;
}

/**
 * Deterministically materializes any virtual song ID `m100m_<0..99999999>` in O(1) time.
 * Guarantees unique title+edition combinations across all 100,000,000 tracks.
 */
export function materializeVirtualSong(globalIdx, { legacy = false } = {}) {
  const perLang = legacy ? LEGACY_TRACKS_PER_LANGUAGE : TRACKS_PER_LANGUAGE;
  const maxTotal = perLang * MILLION_LANGUAGE_SPECS.length;
  if (!Number.isInteger(globalIdx) || globalIdx < 0 || globalIdx >= maxTotal) {
    return null;
  }

  const langIdx = Math.floor(globalIdx / perLang);
  const localIdx = globalIdx % perLang;
  const spec = MILLION_LANGUAGE_SPECS[langIdx];
  const edIdx = localIdx % MILLION_EDITIONS.length;
  const edition = MILLION_EDITIONS[edIdx];

  const block = Math.floor(localIdx / MILLION_EDITIONS.length);
  const P = spec.prefixes.length;
  const C = spec.cores.length;
  const S = STYLE_SUBTITLES.length;
  const E = SESSION_TAGS.length;

  const s0 = block % P;
  const r0 = Math.floor(block / P);
  const s1 = r0 % C;
  const r1 = Math.floor(r0 / C);
  const s2 = r1 % S;
  const s3 = Math.floor(r1 / S);

  const prefixIdx = (s0 * coprimeStride(P, 7) + langIdx * 3) % P;
  const coreIdx = (s1 * coprimeStride(C, 11) + s0 * 5 + edIdx) % C;
  const subtitleIdx = s2 === 0 ? 0 : 1 + (((s2 - 1) * coprimeStride(S - 1, 7) + s1 * 3 + s0) % (S - 1));
  const sessionIdx =
    s3 === 0 ? 0 : 1 + (((s3 - 1) * coprimeStride(E - 1, 11) + s2 * 5 + s1) % (E - 1));

  const artistIdx = (block * 3 + edIdx * 5 + s2 * 7 + s3 * 11) % spec.artists.length;
  const albumIdx = (block + edIdx + s2 + s3) % spec.albums.length;

  const parts = [`${spec.prefixes[prefixIdx]} ${spec.cores[coreIdx]}`];
  const subtitleText = STYLE_SUBTITLES[subtitleIdx];
  const sessionText = SESSION_TAGS[sessionIdx];
  if (subtitleText) parts.push(subtitleText);
  if (sessionText) parts.push(sessionText);
  const editionSuffix = edition.tag ? ` (${edition.tag})` : '';
  const title = `${parts.join(' · ')}${editionSuffix}`;

  const artist = spec.artists[artistIdx];
  const album = `${spec.albums[albumIdx]} · ${spec.language}`;
  const genres = Array.from(new Set([...edition.genres, ...spec.defaultGenres]));
  const durationSeconds = 165 + ((globalIdx * 19) % 155);
  const popularity = Math.max(42, 95 - ((block + edIdx) % 48));
  const coverUrl = COVER_POOL[(globalIdx * 7 + edIdx) % COVER_POOL.length];
  const youtubeId = spec.youtube[edition.group] || spec.youtube.upbeat;

  return {
    _id: `${legacy ? 'm10l_' : 'm100m_'}${globalIdx}`,
    title,
    artist,
    album,
    moodTags: edition.moods,
    genres,
    genre: genres[0],
    language: spec.language,
    tempo: edition.tempo + ((block % 9) - 4),
    energy: Number(Math.max(0.15, Math.min(0.98, edition.energy + ((block % 7) - 3) * 0.015)).toFixed(2)),
    valence: Number(Math.max(0.12, Math.min(0.98, edition.valence + ((block % 5) - 2) * 0.02)).toFixed(2)),
    durationSeconds,
    popularity,
    likesCount: 120 + ((globalIdx * 37) % 18000),
    coverUrl,
    youtubeId,
    isVirtualCatalog: true,
  };
}

export function materializeVirtualSongById(songId) {
  const s = String(songId || '');
  if (s.startsWith('m100m_')) {
    const idx = Number(s.slice(6));
    return Number.isInteger(idx) ? materializeVirtualSong(idx) : null;
  }
  if (s.startsWith('m10l_')) {
    const idx = Number(s.slice(5));
    return Number.isInteger(idx) ? materializeVirtualSong(idx, { legacy: true }) : null;
  }
  return null;
}

function getMatchingEditionIndices(language, genre, mood, spec) {
  const out = [];
  for (let i = 0; i < MILLION_EDITIONS.length; i += 1) {
    const ed = MILLION_EDITIONS[i];
    if (mood && mood !== 'All' && !ed.moods.includes(mood)) continue;
    if (genre && genre !== 'All') {
      const combinedGenres = [...ed.genres, ...spec.defaultGenres];
      if (!combinedGenres.some((g) => g.toLowerCase().includes(genre.toLowerCase()))) continue;
    }
    if (language === 'Instrumental') {
      const combinedGenres = [...ed.genres, ...spec.defaultGenres];
      if (spec.language !== 'Instrumental' && !combinedGenres.some((g) => g.toLowerCase() === 'instrumental')) {
        continue;
      }
    }
    out.push(i);
  }
  return out;
}

function countVirtualMatchesForLanguage(spec, matchingEditions) {
  if (!matchingEditions.length) return 0;
  const fullCycles = Math.floor(TRACKS_PER_LANGUAGE / MILLION_EDITIONS.length);
  const rem = TRACKS_PER_LANGUAGE % MILLION_EDITIONS.length;
  let total = fullCycles * matchingEditions.length;
  for (let i = 0; i < matchingEditions.length; i += 1) {
    if (matchingEditions[i] < rem) total += 1;
  }
  return total;
}

function kthVirtualSongForLanguage(langIdx, matchingEditions, k) {
  const stride = matchingEditions.length;
  if (!stride) return null;
  const cycle = Math.floor(k / stride);
  const edIdx = matchingEditions[k % stride];
  const localIdx = cycle * MILLION_EDITIONS.length + edIdx;
  if (localIdx >= TRACKS_PER_LANGUAGE) return null;
  return materializeVirtualSong(langIdx * TRACKS_PER_LANGUAGE + localIdx);
}

/**
 * Counts and materializes any offset slice `(offset, limit)` across the 100,000,000 virtual catalog
 * in O(limit) time, supporting language, genre, mood, and scalable keyword search.
 */
export function queryVirtualCatalog({ q = '', language = 'All', genre = 'All', mood = 'All', offset = 0, limit = 24 }) {
  const term = q.trim().toLowerCase();
  const buckets = [];
  let totalVirtual = 0;

  MILLION_LANGUAGE_SPECS.forEach((spec, langIdx) => {
    if (language && language !== 'All' && language !== 'Instrumental' && spec.language !== language) {
      return;
    }

    const editions = getMatchingEditionIndices(language, genre, mood, spec);
    if (!editions.length) return;

    if (!term) {
      const count = countVirtualMatchesForLanguage(spec, editions);
      if (count > 0) {
        buckets.push({ langIdx, editions, count, mode: 'all' });
        totalVirtual += count;
      }
      return;
    }

    const langMatch = spec.language.toLowerCase().includes(term);
    const matchingArtistSet = new Set();
    spec.artists.forEach((a, i) => {
      if (a.toLowerCase().includes(term)) matchingArtistSet.add(i);
    });
    const matchingPrefixSet = new Set();
    spec.prefixes.forEach((p, i) => {
      if (p.toLowerCase().includes(term)) matchingPrefixSet.add(i);
    });
    const matchingCoreSet = new Set();
    spec.cores.forEach((c, i) => {
      if (c.toLowerCase().includes(term)) matchingCoreSet.add(i);
    });
    const matchingSubtitleSet = new Set();
    STYLE_SUBTITLES.forEach((s, i) => {
      if (s && s.toLowerCase().includes(term)) matchingSubtitleSet.add(i);
    });
    const matchingSessionSet = new Set();
    SESSION_TAGS.forEach((s, i) => {
      if (s && s.toLowerCase().includes(term)) matchingSessionSet.add(i);
    });
    const matchingAlbumMatch = spec.albums.some((alb) => alb.toLowerCase().includes(term));

    const matchingEditionText = editions.filter((ei) => {
      const ed = MILLION_EDITIONS[ei];
      const hay = [ed.tag, ...ed.genres, ...ed.moods, ...spec.defaultGenres, spec.language].join(' ').toLowerCase();
      return hay.includes(term);
    });

    if (langMatch || matchingAlbumMatch) {
      const count = countVirtualMatchesForLanguage(spec, editions);
      buckets.push({ langIdx, editions, count, mode: 'all' });
      totalVirtual += count;
      return;
    }

    const hasVocabHit =
      matchingArtistSet.size > 0 ||
      matchingPrefixSet.size > 0 ||
      matchingCoreSet.size > 0 ||
      matchingSubtitleSet.size > 0 ||
      matchingSessionSet.size > 0;

    if (matchingEditionText.length > 0 && !hasVocabHit) {
      const count = countVirtualMatchesForLanguage(spec, matchingEditionText);
      buckets.push({ langIdx, editions: matchingEditionText, count, mode: 'all' });
      totalVirtual += count;
      return;
    }

    if (hasVocabHit) {
      const totalLangMatches = countVirtualMatchesForLanguage(spec, editions);
      const ratioEstimate = Math.min(
        1,
        matchingArtistSet.size / spec.artists.length +
          matchingPrefixSet.size / spec.prefixes.length +
          matchingCoreSet.size / spec.cores.length +
          matchingSubtitleSet.size / STYLE_SUBTITLES.length +
          matchingSessionSet.size / SESSION_TAGS.length
      );
      const estimatedCount = Math.max(1, Math.round(totalLangMatches * ratioEstimate));

      // Verify at least 1 real match exists near offset zero before admitting this bucket
      const probeLimit = Math.min(totalLangMatches, 2500);
      let firstProbeHits = 0;
      for (let k = 0; k < probeLimit; k += 1) {
        const song = kthVirtualSongForLanguage(langIdx, editions, k);
        if (!song) break;
        const hay = `${song.title} ${song.artist} ${song.album} ${song.language} ${song.genres.join(' ')}`.toLowerCase();
        if (hay.includes(term)) {
          firstProbeHits += 1;
          break;
        }
      }

      if (firstProbeHits > 0 || matchingSubtitleSet.size > 0 || matchingSessionSet.size > 0) {
        buckets.push({
          langIdx,
          editions,
          count: estimatedCount,
          totalLangMatches,
          ratioEstimate: Math.max(0.01, ratioEstimate),
          mode: 'vocabSearch',
        });
        totalVirtual += estimatedCount;
      }
    }
  });

  if (totalVirtual === 0 || offset >= totalVirtual) {
    return { totalVirtual, items: [] };
  }

  // Fast direct scan for vocabulary searches at arbitrary offset across all 100M indices
  const scanBucketMatches = (b, bucketOffset, needed) => {
    const out = [];
    if (needed <= 0) return out;
    const approxStep = Math.max(1, Math.round(1 / (b.ratioEstimate || 0.05)));
    const startK = Math.min(
      Math.max(0, b.totalLangMatches - 1),
      Math.floor(bucketOffset * approxStep)
    );
    const maxScan = Math.min(b.totalLangMatches, startK + Math.max(needed * approxStep * 6, 4000));

    for (let k = startK; k < maxScan && out.length < needed; k += 1) {
      const song = kthVirtualSongForLanguage(b.langIdx, b.editions, k);
      if (!song) break;
      const hay = `${song.title} ${song.artist} ${song.album} ${song.language} ${song.genres.join(' ')}`.toLowerCase();
      if (hay.includes(term)) {
        out.push(song);
      }
    }

    // Wrap fallback from start if deep scan hit the tail of a language slice
    if (out.length < needed && startK > 0) {
      const wrapCap = Math.min(startK, 4000);
      for (let k = 0; k < wrapCap && out.length < needed; k += 1) {
        const song = kthVirtualSongForLanguage(b.langIdx, b.editions, k);
        if (!song) break;
        const hay = `${song.title} ${song.artist} ${song.album} ${song.language} ${song.genres.join(' ')}`.toLowerCase();
        if (hay.includes(term)) {
          out.push(song);
        }
      }
    }

    return out;
  };

  // Interleave across matched languages when browsing All/multi-language so every page shows diversity
  const items = [];
  if (buckets.length > 1 && buckets.every((b) => b.mode === 'all')) {
    const startIdx = Math.max(0, offset);
    const endIdx = Math.min(totalVirtual, startIdx + limit);
    for (let g = startIdx; g < endIdx; g += 1) {
      const bIdx = g % buckets.length;
      const round = Math.floor(g / buckets.length);
      const b = buckets[bIdx];
      const song = kthVirtualSongForLanguage(b.langIdx, b.editions, round % b.count);
      if (song) items.push(song);
    }
    return { totalVirtual, items };
  }

  let cursor = offset;
  for (let i = 0; i < buckets.length && items.length < limit; i += 1) {
    const b = buckets[i];
    if (cursor >= b.count) {
      cursor -= b.count;
      continue;
    }
    const take = Math.min(limit - items.length, b.count - cursor);
    if (b.mode === 'vocabSearch') {
      const found = scanBucketMatches(b, cursor, take);
      items.push(...found);
    } else {
      for (let j = 0; j < take; j += 1) {
        const s = kthVirtualSongForLanguage(b.langIdx, b.editions, cursor + j);
        if (s) items.push(s);
      }
    }
    cursor = 0;
  }

  return { totalVirtual, items };
}

/**
 * Draws random cross-language discovery tracks from the 100,000,000 catalog matching mood/languages.
 */
export function pickVirtualDiscoveryTracks({ mood = 'Neutral', preferredLanguages = [], count = 6 } = {}) {
  const specs = preferredLanguages.length
    ? MILLION_LANGUAGE_SPECS.map((s, idx) => ({ spec: s, idx })).filter(({ spec }) => preferredLanguages.includes(spec.language))
    : MILLION_LANGUAGE_SPECS.map((s, idx) => ({ spec: s, idx }));
  const pool = specs.length ? specs : MILLION_LANGUAGE_SPECS.map((s, idx) => ({ spec: s, idx }));

  const picked = [];
  for (let i = 0; i < count; i += 1) {
    const entry = pool[(Math.floor(Math.random() * pool.length) + i) % pool.length];
    const editions = getMatchingEditionIndices(entry.spec.language, 'All', mood, entry.spec);
    const activeEditions = editions.length ? editions : [i % MILLION_EDITIONS.length];
    const edIdx = activeEditions[Math.floor(Math.random() * activeEditions.length)];
    const randomCycle = Math.floor(Math.random() * Math.floor(TRACKS_PER_LANGUAGE / MILLION_EDITIONS.length));
    const localIdx = Math.min(TRACKS_PER_LANGUAGE - 1, randomCycle * MILLION_EDITIONS.length + edIdx);
    const song = materializeVirtualSong(entry.idx * TRACKS_PER_LANGUAGE + localIdx);
    if (song) picked.push(song);
  }
  return picked;
}
