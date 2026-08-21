/**
 * NOVA QUIZ — ONLINE MULTIPLAYER BACKEND
 * ---------------------------------------------------------
 * Real-time quiz server built with Express + Socket.IO.
 *
 * The SERVER is authoritative: it picks each room's questions,
 * guarantees no repeats during a match, runs the synchronized
 * countdown, and calculates scores — clients never see answers
 * until after they submit.
 *
 * RUN LOCALLY:
 *   cd server
 *   npm install
 *   npm start
 *   -> Server runs on http://localhost:3001
 *
 * DEPLOY (Render.com / Railway.app / Fly.io all work — point
 * them at this folder, they auto-detect Node and run `npm start`).
 *
 * IMPORTANT: after deploying, open quiz-game.html, find the line
 *   const SERVER_URL = "PASTE_YOUR_DEPLOYED_SERVER_URL_HERE";
 * near the top of the <script> section, and paste your deployed
 * URL in ONCE. After that, players never see or type a URL —
 * they just tap Online -> Create Room or Join Room with a code.
 */

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const PORT = process.env.PORT || 3001;

/* ---------------------------------------------------------
   QUESTION BANK — 50 per difficulty, mixed subjects:
   Science, Social Studies, General Knowledge, Computer, Maths
--------------------------------------------------------- */
const QUESTIONS = {
  easy: [
    {q:"What is our planet called?", o:["Mars","Earth","Venus","Jupiter"], a:1},
    {q:"What gas do plants absorb from the air?", o:["Oxygen","Carbon Dioxide","Nitrogen","Hydrogen"], a:1},
    {q:"How many legs does an insect have?", o:["4","6","8","10"], a:1},
    {q:"H2O is commonly known as what?", o:["Salt","Water","Sugar","Oxygen"], a:1},
    {q:"Which organ pumps blood through the body?", o:["Lungs","Heart","Liver","Stomach"], a:1},
    {q:"What force pulls objects toward the Earth?", o:["Magnetism","Gravity","Friction","Tension"], a:1},
    {q:"Which sense organ do we see with?", o:["Ears","Eyes","Nose","Skin"], a:1},
    {q:"What do bees collect from flowers?", o:["Water","Nectar","Sand","Leaves"], a:1},
    {q:"Which season comes right after winter?", o:["Summer","Spring","Autumn","Rainy"], a:1},
    {q:"What is the freezing point of water in Celsius?", o:["0°C","10°C","32°C","100°C"], a:0},
    {q:"What is the capital of France?", o:["Berlin","Madrid","Paris","Rome"], a:2},
    {q:"Which is the largest continent by area?", o:["Asia","Africa","Europe","Australia"], a:0},
    {q:"Which river is the longest in the world?", o:["Nile","Amazon","Ganges","Yangtze"], a:0},
    {q:"What is the capital of Japan?", o:["Beijing","Seoul","Tokyo","Bangkok"], a:2},
    {q:"Which ocean is the largest?", o:["Atlantic","Indian","Pacific","Arctic"], a:2},
    {q:"Which country is called the Land of the Rising Sun?", o:["China","Japan","Korea","Thailand"], a:1},
    {q:"What is the capital of the USA?", o:["New York","Washington D.C.","Los Angeles","Chicago"], a:1},
    {q:"Which country has the Great Wall?", o:["India","China","Japan","Russia"], a:1},
    {q:"How many days are there in a leap year?", o:["365","366","364","367"], a:1},
    {q:"What is the currency of the USA?", o:["Dollar","Pound","Euro","Yen"], a:0},
    {q:"Which animal is known as the King of the Jungle?", o:["Tiger","Lion","Elephant","Bear"], a:1},
    {q:"What do you call a baby dog?", o:["Kitten","Puppy","Cub","Calf"], a:1},
    {q:"Which fruit is said to keep the doctor away?", o:["Banana","Apple","Orange","Grape"], a:1},
    {q:"How many players are on a football (soccer) team on the field?", o:["9","10","11","12"], a:2},
    {q:"What is the tallest animal in the world?", o:["Elephant","Giraffe","Horse","Camel"], a:1},
    {q:"Which month has only 28 or 29 days?", o:["January","February","March","April"], a:1},
    {q:"What do we call a person who flies an airplane?", o:["Sailor","Pilot","Driver","Captain"], a:1},
    {q:"Which shape has four equal sides?", o:["Triangle","Square","Circle","Oval"], a:1},
    {q:"What does 'CPU' stand for?", o:["Central Process Utility","Central Processing Unit","Computer Personal Unit","Core Processing Unit"], a:1},
    {q:"Which of these is an input device?", o:["Monitor","Printer","Keyboard","Speaker"], a:2},
    {q:"What does 'www' stand for?", o:["World Wide Web","World Web Wide","Wide World Web","Web World Wide"], a:0},
    {q:"Which company created the Android operating system?", o:["Apple","Google","Microsoft","Amazon"], a:1},
    {q:"Which of these stores data permanently in a computer?", o:["RAM","Hard Drive","Cache","CPU"], a:1},
    {q:"Which key combination is commonly used to copy text?", o:["Ctrl+X","Ctrl+C","Ctrl+V","Ctrl+Z"], a:1},
    {q:"What is a 'bug' in programming?", o:["A virus","An error in code","A hardware part","A type of chip"], a:1},
    {q:"Which of these is a programming language?", o:["HTML","Python","Photoshop","Excel"], a:1},
    {q:"Which of these is used to browse the internet?", o:["Compiler","Browser","Assembler","Terminal"], a:1},
    {q:"Which company makes the iPhone?", o:["Samsung","Google","Apple","Sony"], a:2},
    {q:"What is 8 + 5?", o:["12","13","14","15"], a:1},
    {q:"What is the square root of 16?", o:["2","4","6","8"], a:1},
    {q:"How many sides does a triangle have?", o:["2","3","4","5"], a:1},
    {q:"What is 10 x 10?", o:["100","110","90","20"], a:0},
    {q:"What is half of 50?", o:["20","25","30","15"], a:1},
    {q:"Which of these numbers is even?", o:["7","9","12","15"], a:2},
    {q:"What is 100 - 45?", o:["55","45","65","50"], a:0},
    {q:"How many minutes are there in an hour?", o:["50","60","70","100"], a:1},
    {q:"What is 7 x 8?", o:["54","56","58","64"], a:1},
    {q:"What is the value of pi (π), approximately?", o:["3.14","2.14","4.14","1.14"], a:0},
    {q:"What color do you get when you mix blue and yellow?", o:["Purple","Green","Orange","Grey"], a:1},
    {q:"How many colors are there in a rainbow?", o:["5","6","7","8"], a:2}
  ],
  medium: [
    {q:"What is the chemical symbol for Gold?", o:["Go","Gd","Au","Ag"], a:2},
    {q:"What is the powerhouse of the cell called?", o:["Nucleus","Mitochondria","Ribosome","Golgi apparatus"], a:1},
    {q:"Which gas is most abundant in Earth's atmosphere?", o:["Oxygen","Nitrogen","Carbon Dioxide","Hydrogen"], a:1},
    {q:"What is the study of living organisms called?", o:["Physics","Chemistry","Biology","Geology"], a:2},
    {q:"Which planet is known as the Red Planet?", o:["Venus","Mars","Jupiter","Saturn"], a:1},
    {q:"What is the SI unit of force?", o:["Joule","Newton","Watt","Pascal"], a:1},
    {q:"Which vitamin is produced when skin is exposed to sunlight?", o:["Vitamin A","Vitamin C","Vitamin D","Vitamin K"], a:2},
    {q:"What is the process by which plants make their own food called?", o:["Respiration","Photosynthesis","Digestion","Transpiration"], a:1},
    {q:"Which blood cells help the body fight infection?", o:["Red blood cells","White blood cells","Platelets","Plasma"], a:1},
    {q:"What is the boiling point of water at sea level, in Celsius?", o:["90°C","100°C","110°C","120°C"], a:1},
    {q:"Who is credited as the chief architect of the Indian Constitution?", o:["Jawaharlal Nehru","B.R. Ambedkar","Mahatma Gandhi","Sardar Patel"], a:1},
    {q:"In what year did World War II end?", o:["1943","1945","1947","1950"], a:1},
    {q:"What is the capital city of Australia?", o:["Sydney","Melbourne","Canberra","Perth"], a:2},
    {q:"Which country hosted the 2016 Summer Olympics?", o:["China","UK","Brazil","Japan"], a:2},
    {q:"What is the largest hot desert in the world?", o:["Sahara","Gobi","Kalahari","Thar"], a:0},
    {q:"Which is the tallest mountain in the world?", o:["K2","Mount Everest","Kangchenjunga","Makalu"], a:1},
    {q:"Who was the first President of the United States?", o:["Abraham Lincoln","George Washington","Thomas Jefferson","John Adams"], a:1},
    {q:"Which country is known as the Land of a Thousand Lakes?", o:["Sweden","Finland","Norway","Denmark"], a:1},
    {q:"What is the smallest country in the world by area?", o:["Monaco","San Marino","Vatican City","Liechtenstein"], a:2},
    {q:"Which ancient empire built the Colosseum?", o:["Greek","Roman","Persian","Egyptian"], a:1},
    {q:"Which language has the most native speakers worldwide?", o:["English","Spanish","Mandarin Chinese","Hindi"], a:2},
    {q:"What is the national animal of India?", o:["Lion","Tiger","Elephant","Peacock"], a:1},
    {q:"What is the currency used in Japan?", o:["Won","Yuan","Yen","Ringgit"], a:2},
    {q:"Who painted the Mona Lisa?", o:["Vincent van Gogh","Pablo Picasso","Leonardo da Vinci","Claude Monet"], a:2},
    {q:"Which sport is often called the 'Gentleman's Game'?", o:["Football","Cricket","Tennis","Golf"], a:1},
    {q:"What is the largest organ of the human body?", o:["Heart","Liver","Skin","Lungs"], a:2},
    {q:"Which festival is known as the Festival of Lights?", o:["Holi","Diwali","Eid","Christmas"], a:1},
    {q:"Which gas do humans breathe out that plants use for photosynthesis?", o:["Oxygen","Carbon Dioxide","Nitrogen","Helium"], a:1},
    {q:"Which is currently the world's tallest building?", o:["Burj Khalifa","Shanghai Tower","Petronas Towers","Empire State Building"], a:0},
    {q:"What does 'RAM' stand for?", o:["Random Access Memory","Read Access Memory","Rapid Application Module","Run Active Memory"], a:0},
    {q:"Which language is primarily used for styling web pages?", o:["HTML","CSS","Python","SQL"], a:1},
    {q:"Which data structure uses 'First In, First Out' (FIFO)?", o:["Stack","Queue","Tree","Graph"], a:1},
    {q:"What does a 'GPU' primarily accelerate?", o:["Network speed","Graphics rendering","Sound processing","File storage"], a:1},
    {q:"In binary, what is the decimal number 5 represented as?", o:["101","110","011","100"], a:0},
    {q:"Which company developed the ChatGPT family of AI models?", o:["Google","Meta","OpenAI","Anthropic"], a:2},
    {q:"What does 'HTTP' stand for?", o:["HyperText Transfer Protocol","High Transfer Text Process","Hyperlink Text Transport Protocol","Home Tool Transfer Protocol"], a:0},
    {q:"What is the main purpose of an algorithm?", o:["Store data permanently","Solve a problem step by step","Design a website","Encrypt a password only"], a:1},
    {q:"What is the square root of 144?", o:["10","11","12","14"], a:2},
    {q:"What is 15% of 200?", o:["20","25","30","35"], a:2},
    {q:"What is the perimeter of a square with a side of 5?", o:["10","15","20","25"], a:2},
    {q:"What is the value of 2 raised to the power 5?", o:["16","32","64","10"], a:1},
    {q:"What is the sum of the interior angles of a triangle?", o:["90°","180°","270°","360°"], a:1},
    {q:"What is the LCM of 4 and 6?", o:["8","10","12","24"], a:2},
    {q:"What is 9 x 9?", o:["72","81","90","99"], a:1},
    {q:"What is 3/4 expressed as a percentage?", o:["65%","70%","75%","80%"], a:2},
    {q:"What is the area of a rectangle with length 8 and width 5?", o:["13","40","45","35"], a:1},
    {q:"What is the next prime number after 7?", o:["9","11","13","10"], a:1},
    {q:"Which of these is a NoSQL database?", o:["MySQL","PostgreSQL","MongoDB","SQLite"], a:2},
    {q:"What does 'IoT' stand for?", o:["Internet of Things","Input Output Terminal","Integration of Technology","Internal Operating Tool"], a:0},
    {q:"Which sensor helps robots detect distance to obstacles?", o:["Thermometer","Ultrasonic sensor","Barometer","Hygrometer"], a:1}
  ],
  hard: [
    {q:"Which subatomic particle carries a negative charge?", o:["Proton","Neutron","Electron","Positron"], a:2},
    {q:"What is the chemical formula for common table salt?", o:["NaCl","KCl","CaCl2","NaOH"], a:0},
    {q:"Which scientist proposed the theory of relativity?", o:["Isaac Newton","Niels Bohr","Albert Einstein","Max Planck"], a:2},
    {q:"What is the SI unit of electrical resistance?", o:["Volt","Watt","Ohm","Ampere"], a:2},
    {q:"Which cell organelle is responsible for protein synthesis?", o:["Mitochondria","Ribosome","Nucleus","Vacuole"], a:1},
    {q:"What kind of bond involves the sharing of electron pairs between atoms?", o:["Ionic","Covalent","Metallic","Hydrogen"], a:1},
    {q:"Which planet has rings that are easily visible with a small telescope?", o:["Mars","Jupiter","Saturn","Neptune"], a:2},
    {q:"What is the pH value of pure water?", o:["5","6","7","8"], a:2},
    {q:"Which law states 'for every action there is an equal and opposite reaction'?", o:["Newton's First Law","Newton's Second Law","Newton's Third Law","Law of Gravitation"], a:2},
    {q:"What is the atomic number of Carbon?", o:["6","8","12","14"], a:0},
    {q:"Who was the first Prime Minister of India?", o:["Mahatma Gandhi","Jawaharlal Nehru","Sardar Patel","Subhas Chandra Bose"], a:1},
    {q:"The Treaty of Versailles formally ended which war?", o:["World War I","World War II","Franco-Prussian War","Crimean War"], a:0},
    {q:"Which is the longest river in Asia?", o:["Ganges","Yangtze","Mekong","Indus"], a:1},
    {q:"Who was known as the 'Iron Chancellor' of Germany?", o:["Adolf Hitler","Otto von Bismarck","Kaiser Wilhelm II","Konrad Adenauer"], a:1},
    {q:"Which ancient civilization built the pyramids of Giza?", o:["Mesopotamian","Egyptian","Indus Valley","Mayan"], a:1},
    {q:"In which year did India gain independence?", o:["1945","1946","1947","1948"], a:2},
    {q:"Which country was formerly known as Persia?", o:["Iraq","Iran","Turkey","Syria"], a:1},
    {q:"Which U.S. president is most associated with the Cold War 'Domino Theory'?", o:["Harry Truman","Dwight Eisenhower","John F. Kennedy","Richard Nixon"], a:1},
    {q:"Which empire was ruled by Genghis Khan?", o:["Ottoman Empire","Mongol Empire","Roman Empire","Persian Empire"], a:1},
    {q:"What form of government means 'rule by the people'?", o:["Monarchy","Democracy","Oligarchy","Autocracy"], a:1},
    {q:"Who was the first man to walk on the Moon?", o:["Buzz Aldrin","Neil Armstrong","Yuri Gagarin","John Glenn"], a:1},
    {q:"Which is the smallest planet in our solar system?", o:["Mercury","Mars","Venus","Pluto"], a:0},
    {q:"What is the national language of Brazil?", o:["Spanish","Portuguese","English","French"], a:1},
    {q:"Alfred Nobel, founder of the Nobel Prizes, made his fortune from inventing what?", o:["Dynamite","The telephone","The light bulb","Radio"], a:0},
    {q:"Which country gifted the Statue of Liberty to the USA?", o:["England","France","Spain","Italy"], a:1},
    {q:"What is the world's largest coral reef system called?", o:["Great Barrier Reef","Red Sea Reef","Coral Triangle","Belize Reef"], a:0},
    {q:"Which instrument is used to measure atmospheric pressure?", o:["Thermometer","Barometer","Hygrometer","Anemometer"], a:1},
    {q:"Who wrote the play 'Romeo and Juliet'?", o:["Charles Dickens","William Shakespeare","Mark Twain","Jane Austen"], a:1},
    {q:"Which country has the most natural freshwater lakes in the world?", o:["USA","Russia","Canada","Finland"], a:2},
    {q:"What is the official language of Egypt?", o:["Arabic","French","English","Turkish"], a:0},
    {q:"What is the time complexity of binary search on a sorted array?", o:["O(n)","O(n log n)","O(log n)","O(1)"], a:2},
    {q:"Which robot became the first humanoid robot in space, aboard the ISS in 2011?", o:["Robonaut 2","Curiosity","Kirobo","Valkyrie"], a:0},
    {q:"What does 'API' stand for?", o:["Application Programming Interface","Advanced Program Integration","Applied Protocol Interface","Automated Program Instruction"], a:0},
    {q:"In neural networks, what does 'backpropagation' primarily do?", o:["Initializes weights randomly","Propagates errors backward to update weights","Compresses the dataset","Encrypts model parameters"], a:1},
    {q:"Which sorting algorithm uses 'divide and conquer' with a pivot element?", o:["Bubble Sort","Insertion Sort","Quicksort","Selection Sort"], a:2},
    {q:"What is a robot's ability to map an unknown area while tracking its own position called?", o:["GPS Tracking","SLAM (Simultaneous Localization and Mapping)","Telemetry","Odometry Lock"], a:1},
    {q:"Which protocol is used to securely encrypt data sent over the web?", o:["FTP","HTTP","TLS/SSL","SMTP"], a:2},
    {q:"In computer architecture, what does 'pipelining' improve?", o:["Memory capacity","Instruction throughput","Screen resolution","Battery life"], a:1},
    {q:"Which company built the quantum processor named 'Sycamore'?", o:["IBM","Google","Intel","Microsoft"], a:1},
    {q:"What is 'overfitting' in machine learning?", o:["A model that performs well only on new data","A model that memorizes training data but fails to generalize","A model with too few parameters","A dataset that's too small"], a:1},
    {q:"What is the derivative of x² with respect to x?", o:["x","2x","x²","2"], a:1},
    {q:"What is the sum of the interior angles of a hexagon?", o:["540°","630°","720°","900°"], a:2},
    {q:"What is the value of log base 10 of 100?", o:["1","2","10","100"], a:1},
    {q:"Solve for x: 2x + 5 = 15", o:["5","10","7.5","4"], a:0},
    {q:"What is the probability of rolling a 6 on a fair six-sided die?", o:["1/2","1/3","1/6","1/12"], a:2},
    {q:"What is the area of a circle with radius 7 (using π ≈ 22/7)?", o:["154","144","164","174"], a:0},
    {q:"What is the value of 5! (5 factorial)?", o:["60","100","120","150"], a:2},
    {q:"Which of these numbers is irrational?", o:["4","√2","9","16"], a:1},
    {q:"What is the formula for the area of a triangle?", o:["base × height","1/2 × base × height","base + height","2 × base × height"], a:1},
    {q:"What is the next number in the sequence: 2, 4, 8, 16, ...?", o:["24","30","32","20"], a:2}
  ],
  impossible: [
    {q:"The Chandrasekhar limit is approximately equal to how many solar masses?", o:["0.7","1.4","2.8","5.0"], a:1},
    {q:"Which particle, theorized by Pauli in 1930, was confirmed experimentally 26 years later?", o:["Muon","Neutrino","Positron","Quark"], a:1},
    {q:"Which enzyme unwinds the DNA double helix during replication?", o:["DNA polymerase","Helicase","Ligase","Primase"], a:1},
    {q:"What is the rarest naturally occurring element in Earth's crust?", o:["Francium","Astatine","Promethium","Technetium"], a:1},
    {q:"Which particle mediates the electromagnetic force?", o:["Gluon","Photon","W boson","Higgs boson"], a:1},
    {q:"What is the term for the point of no return around a black hole?", o:["Photon sphere","Event horizon","Singularity","Accretion disk"], a:1},
    {q:"Which scientist discovered penicillin?", o:["Louis Pasteur","Alexander Fleming","Robert Koch","Joseph Lister"], a:1},
    {q:"The Heisenberg Uncertainty Principle is primarily about what?", o:["The speed of light as a limit","Simultaneous precision of position and momentum","Conservation of energy","Radioactive decay rates"], a:1},
    {q:"Which process do stars primarily use to generate energy?", o:["Nuclear fission","Nuclear fusion","Chemical combustion","Gravitational collapse alone"], a:1},
    {q:"What does the abbreviation 'WIMP', a candidate for dark matter, stand for?", o:["Weakly Interacting Massive Particle","Wave Induced Mass Particle","Warped Ion Mass Particle","Wide Impact Matter Particle"], a:0},
    {q:"Which 1494 treaty divided newly discovered lands between Spain and Portugal?", o:["Treaty of Versailles","Treaty of Tordesillas","Treaty of Paris","Treaty of Utrecht"], a:1},
    {q:"Who was the only U.S. President to serve two non-consecutive terms?", o:["Andrew Jackson","Theodore Roosevelt","Grover Cleveland","William Taft"], a:2},
    {q:"Which empire built the citadel of Machu Picchu?", o:["Aztec","Maya","Inca","Olmec"], a:2},
    {q:"The Peace of Westphalia (1648) is considered the origin of which modern concept?", o:["Human rights","Nation-state sovereignty","Democracy","Capitalism"], a:1},
    {q:"Who was the last active Pharaoh of Egypt?", o:["Nefertiti","Cleopatra VII","Hatshepsut","Tutankhamun"], a:1},
    {q:"Which war was directly triggered by the assassination of Archduke Franz Ferdinand?", o:["World War I","World War II","Franco-Prussian War","Crimean War"], a:0},
    {q:"What is the forced 1830s migration of Native Americans commonly known as?", o:["The Long Walk","The Trail of Tears","The Great Migration","The Middle Passage"], a:1},
    {q:"Which 1815 council redrew the map of Europe after Napoleon's defeat?", o:["Congress of Vienna","Congress of Berlin","Treaty of Paris","Concert of Europe Summit"], a:0},
    {q:"Who is credited as the chief architect of German unification in 1871?", o:["Kaiser Wilhelm I","Otto von Bismarck","Frederick the Great","Wilhelm II"], a:1},
    {q:"Which ancient Babylonian code is among the earliest and most famous written legal codes?", o:["Code of Justinian","Code of Hammurabi","Twelve Tables","Code of Ur-Nammu"], a:1},
    {q:"Which mathematician's name gave rise to the word 'algorithm'?", o:["Euclid","Al-Khwarizmi","Fibonacci","Pythagoras"], a:1},
    {q:"What is a group of crows called?", o:["A murder","A parliament","A flock","A congress"], a:0},
    {q:"Which is the only mammal capable of true, sustained flight?", o:["Flying squirrel","Bat","Colugo","Sugar glider"], a:1},
    {q:"What is the world's longest venomous snake?", o:["Black Mamba","King Cobra","Taipan","Boomslang"], a:1},
    {q:"Which country has the most time zones in the world (due to overseas territories)?", o:["Russia","USA","France","China"], a:2},
    {q:"What is the smallest bone in the human body?", o:["Femur","Stapes","Radius","Patella"], a:1},
    {q:"The chemical symbol 'W' stands for which element?", o:["Tungsten","Tin","Titanium","Zinc"], a:0},
    {q:"What is the rarest blood type in humans?", o:["O negative","AB negative","B negative","A negative"], a:1},
    {q:"Which country is credited with inventing paper money first?", o:["England","China","USA","India"], a:1},
    {q:"What is the collective name for a group of lions?", o:["Pack","Pride","Herd","Flock"], a:1},
    {q:"What is the test proposed by Alan Turing to evaluate machine intelligence called?", o:["Lovelace Test","Turing Test","Chinese Room Test","Winograd Schema"], a:1},
    {q:"Which 1956 conference is considered the founding event of AI as a field?", o:["MIT AI Symposium","Dartmouth Summer Research Project","Stanford Cybernetics Meet","Bell Labs Colloquium"], a:1},
    {q:"What technique does AlphaGo combine with deep neural networks for move selection?", o:["Linear Regression","Monte Carlo Tree Search","K-Means Clustering","Dijkstra's Algorithm"], a:1},
    {q:"In computability theory, what does the 'Halting Problem' concern?", o:["Predicting CPU temperature","Whether a program finishes or loops forever","Measuring network latency","Compressing binary files"], a:1},
    {q:"Which robotics law framework did Isaac Asimov introduce in 'Runaround' (1942)?", o:["The Robot Charter","The Three Laws of Robotics","The Cybernetic Code","The Automation Accord"], a:1},
    {q:"What term describes the hypothetical point where AI surpasses human intelligence and self-improves recursively?", o:["Technological Plateau","The Singularity","Cognitive Ceiling","The Convergence Point"], a:1},
    {q:"Which complexity class contains problems that are both in NP and NP-hard?", o:["P","NP-Complete","PSPACE","EXPTIME"], a:1},
    {q:"What does stochastic gradient descent use, unlike standard gradient descent?", o:["The entire dataset each step","Randomly sampled mini-batches or single examples","Only the final layer's gradients","A fixed, unchanging learning rate always"], a:1},
    {q:"Who introduced 'residual connections' that enabled training very deep neural networks (ResNet)?", o:["Kaiming He et al., 2015","Yann LeCun, 1998","Geoffrey Hinton, 2006","Andrew Ng, 2011"], a:0},
    {q:"In robotics kinematics, what does 'inverse kinematics' calculate?", o:["The robot's power consumption","Joint angles needed for a desired end-effector position","The robot's total weight","Sensor calibration drift"], a:1},
    {q:"What is the value of Euler's number 'e', approximately?", o:["2.72","3.14","1.62","1.41"], a:0},
    {q:"What is the sum of the first 100 natural numbers?", o:["5000","5050","5100","10000"], a:1},
    {q:"What is the value of i² in complex numbers (where i = √-1)?", o:["1","-1","0","i"], a:1},
    {q:"Which theorem relates the sides of a right-angled triangle?", o:["Fermat's Last Theorem","Pythagorean Theorem","Euler's Theorem","Binomial Theorem"], a:1},
    {q:"The golden ratio is approximately equal to what value?", o:["1.41","1.62","2.72","3.14"], a:1},
    {q:"What is the determinant of a 2×2 identity matrix?", o:["0","1","2","-1"], a:1},
    {q:"In statistics, what does 'standard deviation' measure?", o:["Central tendency","Spread of data around the mean","Probability of an event","Correlation between variables"], a:1},
    {q:"What is the value of 0! (zero factorial)?", o:["0","1","Undefined","-1"], a:1},
    {q:"What is the sum of the interior angles of a heptagon (7 sides)?", o:["900°","1080°","720°","540°"], a:0},
    {q:"Which branch of mathematics primarily deals with rates of change?", o:["Algebra","Calculus","Geometry","Statistics"], a:1}
  ]
};

const DIFF_SETTINGS = {
  easy: { time: 20, points: 100 },
  medium: { time: 15, points: 150 },
  hard: { time: 12, points: 200 },
  impossible: { time: 8, points: 300 }
};

const QUESTIONS_PER_GAME = 10;

/* ---------------------------------------------------------
   ROOM STATE (in-memory)
--------------------------------------------------------- */
const rooms = new Map();

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code;
  do {
    code = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  } while (rooms.has(code));
  return code;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Build a fresh no-repeat-within-match question sequence for this room's game. */
function buildQuestionOrder(difficulty) {
  const bank = QUESTIONS[difficulty];
  const shuffled = shuffle(bank.map((q, idx) => idx));
  return shuffled.slice(0, Math.min(QUESTIONS_PER_GAME, bank.length));
}

function publicPlayerList(room) {
  return Array.from(room.players.entries()).map(([id, p]) => ({
    id, name: p.name, score: p.score, streak: p.streak,
    bestStreak: p.bestStreak, correct: p.correct, connected: p.connected !== false
  }));
}

function broadcastLobby(room) {
  io.to(room.code).emit("lobby-update", {
    code: room.code,
    difficulty: room.difficulty,
    players: publicPlayerList(room),
    hostId: room.hostId
  });
}

function sendQuestion(room) {
  room.currentQuestionIndex++;
  if (room.currentQuestionIndex >= room.questionOrder.length) {
    return endGame(room);
  }

  room.phase = "question";
  room.players.forEach(p => (p.answeredThisRound = null));

  const qIdx = room.questionOrder[room.currentQuestionIndex];
  const q = QUESTIONS[room.difficulty][qIdx];
  const settings = DIFF_SETTINGS[room.difficulty];
  room.timeLeft = settings.time;
  room.roundStartedAt = Date.now();

  io.to(room.code).emit("question", {
    index: room.currentQuestionIndex,
    total: room.questionOrder.length,
    question: q.q,
    options: q.o,
    time: settings.time,
    difficulty: room.difficulty
  });

  clearInterval(room.questionTimer);
  room.questionTimer = setInterval(() => {
    room.timeLeft--;
    if (room.timeLeft <= 0 || allPlayersAnswered(room)) {
      clearInterval(room.questionTimer);
      revealAnswer(room, qIdx, q);
    }
  }, 1000);
}

function allPlayersAnswered(room) {
  const connected = Array.from(room.players.values()).filter(p => p.connected !== false);
  return connected.length > 0 && connected.every(p => p.answeredThisRound !== null);
}

function revealAnswer(room, qIdx, q) {
  room.phase = "reveal";
  const settings = DIFF_SETTINGS[room.difficulty];

  room.players.forEach(p => {
    const ans = p.answeredThisRound;
    if (ans && ans.selected === q.a) {
      const timeBonus = Math.round((ans.timeLeft / settings.time) * (settings.points * 0.3));
      p.streak++;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      const streakBonus = p.streak >= 3 ? Math.round(settings.points * 0.2) : 0;
      p.score += settings.points + timeBonus + streakBonus;
      p.correct++;
    } else {
      p.streak = 0;
    }
  });

  io.to(room.code).emit("reveal", {
    correctIndex: q.a,
    players: publicPlayerList(room)
  });

  setTimeout(() => {
    if (room.phase !== "ended") sendQuestion(room);
  }, 3200);
}

function endGame(room) {
  room.phase = "ended";
  clearInterval(room.questionTimer);
  io.to(room.code).emit("game-over", { players: publicPlayerList(room) });
}

/* ---------------------------------------------------------
   SOCKET EVENTS
--------------------------------------------------------- */
io.on("connection", (socket) => {

  socket.on("create-room", ({ name, difficulty }, cb) => {
    const code = generateRoomCode();
    const room = {
      code,
      hostId: socket.id,
      difficulty: DIFF_SETTINGS[difficulty] ? difficulty : "medium",
      players: new Map(),
      questionOrder: [],
      currentQuestionIndex: -1,
      phase: "lobby"
    };
    room.players.set(socket.id, {
      name: (name || "Host").slice(0, 16), score: 0, streak: 0,
      bestStreak: 0, correct: 0, answeredThisRound: null, connected: true
    });
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    cb && cb({ ok: true, code, players: publicPlayerList(room), hostId: room.hostId });
    broadcastLobby(room);
  });

  socket.on("join-room", ({ name, code }, cb) => {
    const room = rooms.get((code || "").toUpperCase());
    if (!room) return cb && cb({ ok: false, error: "Room not found." });
    if (room.phase !== "lobby") return cb && cb({ ok: false, error: "Game already in progress." });
    if (room.players.size >= 8) return cb && cb({ ok: false, error: "Room is full." });

    room.players.set(socket.id, {
      name: (name || "Player").slice(0, 16), score: 0, streak: 0,
      bestStreak: 0, correct: 0, answeredThisRound: null, connected: true
    });
    socket.join(room.code);
    socket.data.roomCode = room.code;
    cb && cb({ ok: true, code: room.code, players: publicPlayerList(room), hostId: room.hostId, difficulty: room.difficulty });
    broadcastLobby(room);
  });

  socket.on("set-difficulty", ({ difficulty }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || socket.id !== room.hostId || room.phase !== "lobby") return;
    if (DIFF_SETTINGS[difficulty]) {
      room.difficulty = difficulty;
      broadcastLobby(room);
    }
  });

  socket.on("start-game", () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || socket.id !== room.hostId || room.phase !== "lobby") return;
    if (room.players.size < 1) return;

    room.questionOrder = buildQuestionOrder(room.difficulty);
    room.currentQuestionIndex = -1;
    room.players.forEach(p => { p.score = 0; p.streak = 0; p.bestStreak = 0; p.correct = 0; });

    io.to(room.code).emit("game-starting", { difficulty: room.difficulty, totalQuestions: room.questionOrder.length });
    setTimeout(() => sendQuestion(room), 1500);
  });

  socket.on("submit-answer", ({ selected, timeLeft }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.phase !== "question") return;
    const player = room.players.get(socket.id);
    if (!player || player.answeredThisRound !== null) return;

    player.answeredThisRound = { selected, timeLeft: Math.max(0, timeLeft) };
    socket.emit("answer-locked");

    if (allPlayersAnswered(room)) {
      clearInterval(room.questionTimer);
      const qIdx = room.questionOrder[room.currentQuestionIndex];
      const q = QUESTIONS[room.difficulty][qIdx];
      revealAnswer(room, qIdx, q);
    }
  });

  socket.on("play-again", () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || socket.id !== room.hostId) return;
    room.phase = "lobby";
    broadcastLobby(room);
  });

  socket.on("leave-room", () => handleLeave(socket));
  socket.on("disconnect", () => handleLeave(socket));

  function handleLeave(sock) {
    const code = sock.data.roomCode;
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;

    room.players.delete(sock.id);

    if (room.players.size === 0) {
      clearInterval(room.questionTimer);
      rooms.delete(code);
      return;
    }
    if (sock.id === room.hostId) {
      room.hostId = room.players.keys().next().value;
    }
    if (room.phase === "lobby") {
      broadcastLobby(room);
    } else {
      io.to(room.code).emit("player-left", { players: publicPlayerList(room), hostId: room.hostId });
      if (allPlayersAnswered(room)) {
        clearInterval(room.questionTimer);
        const qIdx = room.questionOrder[room.currentQuestionIndex];
        const q = QUESTIONS[room.difficulty][qIdx];
        revealAnswer(room, qIdx, q);
      }
    }
  }
});

app.get("/", (req, res) => {
  res.send("Nova Quiz backend is running. Connect via Socket.IO from the game client.");
});

server.listen(PORT, () => {
  console.log(`🤖 Nova Quiz backend listening on port ${PORT}`);
});
