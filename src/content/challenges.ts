export interface Challenge { id: string; cat: string; title: string; desc: string; mins: number; steps: string[] }
export const CHALLENGE_CATS: Record<string, string> = {
  "home": "At home",
  "supermarket": "At the supermarket",
  "kitchen": "In the kitchen",
  "travelling": "While travelling",
  "money": "Managing money",
  "projects": "Personal projects",
  "family": "Time with family"
};
export const REFLECT_PROMPTS = ["What did I notice?", "What helped?", "Was anything easier than expected?", "What could I try differently next time?"];
export const CHALLENGES: Challenge[] = [
 {
  "id": "home-1",
  "cat": "home",
  "title": "Predict your getting-ready time",
  "desc": "Before school, predict how long getting ready will take. Time it and compare.",
  "mins": 5,
  "steps": [
   "Write your prediction.",
   "Start a timer when you begin.",
   "Stop it when you are ready and note the difference."
  ]
 },
 {
  "id": "home-2",
  "cat": "home",
  "title": "Analogue clock spotting",
  "desc": "Read an analogue clock at three different times during the day.",
  "mins": 3,
  "steps": [
   "Find an analogue clock or use the Clock Master.",
   "Read it in the morning, after school and in the evening.",
   "Say each time aloud in words and in digital."
  ]
 },
 {
  "id": "home-3",
  "cat": "home",
  "title": "Tidy-up estimate",
  "desc": "Guess how long tidying your bedroom will take, then time it.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "home-4",
  "cat": "home",
  "title": "Pack the bag challenge",
  "desc": "Time how long it takes to pack your school bag using a checklist.",
  "mins": 5,
  "steps": [
   "Make a short checklist.",
   "Time yourself packing.",
   "Was the checklist helpful?"
  ]
 },
 {
  "id": "home-5",
  "cat": "home",
  "title": "Screen-time maths",
  "desc": "Add up how many minutes you used a screen yesterday and convert it to hours and minutes.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "home-6",
  "cat": "home",
  "title": "Count the stairs",
  "desc": "Estimate the number of steps in a staircase or path, then count them.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "home-7",
  "cat": "home",
  "title": "Room measure",
  "desc": "Estimate the length of your bed in centimetres, then measure it with a tape.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "home-8",
  "cat": "home",
  "title": "Weekly calendar",
  "desc": "Fill in a week planner with your activities and the time each one starts.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "supermarket-1",
  "cat": "supermarket",
  "title": "Basket before checkout",
  "desc": "Estimate the cost of the shopping basket before checkout, then compare with the receipt.",
  "mins": 10,
  "steps": [
   "Round each item to the nearest dollar.",
   "Keep a running total in your head or on your phone.",
   "Compare with the receipt."
  ]
 },
 {
  "id": "supermarket-2",
  "cat": "supermarket",
  "title": "Compare two discounts",
  "desc": "Find two items on special and work out which discount saves more money.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "supermarket-3",
  "cat": "supermarket",
  "title": "Unit price detective",
  "desc": "Compare the unit price (per 100 g or per litre) of two pack sizes of the same product.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "supermarket-4",
  "cat": "supermarket",
  "title": "Five items, $25",
  "desc": "Choose five items for a family lunch with a $25 limit.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "supermarket-5",
  "cat": "supermarket",
  "title": "Change check",
  "desc": "When paying with cash, work out the change before the cashier hands it over.",
  "mins": 2,
  "steps": []
 },
 {
  "id": "supermarket-6",
  "cat": "supermarket",
  "title": "Fruit weigh-in",
  "desc": "Estimate the weight of a bag of apples, then weigh it on the scales.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "supermarket-7",
  "cat": "supermarket",
  "title": "Specials hunt",
  "desc": "Find three items that are 'half price' and calculate the normal price of each.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "supermarket-8",
  "cat": "supermarket",
  "title": "Shopping list sort",
  "desc": "Sort the family shopping list by supermarket aisle to save time.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "kitchen-1",
  "cat": "kitchen",
  "title": "Double a favourite recipe",
  "desc": "Double a favourite recipe on paper, then check with a parent before cooking.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "kitchen-2",
  "cat": "kitchen",
  "title": "Halve a recipe",
  "desc": "Halve a recipe and work out tricky amounts like half of 3 eggs.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "kitchen-3",
  "cat": "kitchen",
  "title": "Measuring cup match",
  "desc": "Fill a 250 mL cup with water and pour it into a measuring jug. Does it match?",
  "mins": 5,
  "steps": []
 },
 {
  "id": "kitchen-4",
  "cat": "kitchen",
  "title": "Bake-time countdown",
  "desc": "Work out what time something will come out of the oven and set a timer.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "kitchen-5",
  "cat": "kitchen",
  "title": "Recipe for a crowd",
  "desc": "Scale a recipe from 4 people to 10 people.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "kitchen-6",
  "cat": "kitchen",
  "title": "Fraction pizza",
  "desc": "Cut a pizza or sandwich into equal parts and name the fraction each person gets.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "kitchen-7",
  "cat": "kitchen",
  "title": "Spoon swap",
  "desc": "Find out how many teaspoons make a tablespoon using water (Australian tablespoon: 20 mL).",
  "mins": 5,
  "steps": []
 },
 {
  "id": "kitchen-8",
  "cat": "kitchen",
  "title": "Dinner timeline",
  "desc": "Help plan dinner so everything is ready at the same time by working backwards.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "travelling-1",
  "cat": "travelling",
  "title": "Plan a journey using a map",
  "desc": "Plan a short journey on a map app or paper map with a parent before leaving.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "travelling-2",
  "cat": "travelling",
  "title": "Leave-time calculator",
  "desc": "Calculate when you need to leave for an appointment, including a buffer.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "travelling-3",
  "cat": "travelling",
  "title": "Navigator seat",
  "desc": "Give your parents directions during a drive, using left, right and landmarks.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "travelling-4",
  "cat": "travelling",
  "title": "Arrival guess",
  "desc": "Before a trip, estimate the arrival time and check it when you arrive.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "travelling-5",
  "cat": "travelling",
  "title": "Speed sign maths",
  "desc": "At 60 km/h, how far does the car travel in 10 minutes? Work it out on the trip.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "travelling-6",
  "cat": "travelling",
  "title": "Landmark route",
  "desc": "Describe the route to school using only landmarks.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "travelling-7",
  "cat": "travelling",
  "title": "Timetable reading",
  "desc": "Read a bus or train timetable and find the next two services.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "travelling-8",
  "cat": "travelling",
  "title": "Distance sign estimate",
  "desc": "Read a distance sign and estimate how long it will take at the speed limit.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "money-1",
  "cat": "money",
  "title": "Eight-week savings",
  "desc": "Estimate how much money you will save over eight weeks at your current rate.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "money-2",
  "cat": "money",
  "title": "Budget a small project",
  "desc": "Create a budget for a small project such as a craft kit or a magazine issue.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "money-3",
  "cat": "money",
  "title": "Pet-sitting income",
  "desc": "Calculate income from several pet-sitting visits, minus any costs.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "money-4",
  "cat": "money",
  "title": "Price a service",
  "desc": "Decide a fair price for a dog walk by comparing what local services charge.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "money-5",
  "cat": "money",
  "title": "Spending diary",
  "desc": "Write down everything you spend in one week, then total it.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "money-6",
  "cat": "money",
  "title": "Goal countdown",
  "desc": "Choose a goal item, then work out how many weeks of saving it will take.",
  "mins": 5,
  "steps": []
 },
 {
  "id": "money-7",
  "cat": "money",
  "title": "Matching maths",
  "desc": "If a parent matches every dollar you save, how fast can you reach your goal?",
  "mins": 5,
  "steps": []
 },
 {
  "id": "money-8",
  "cat": "money",
  "title": "Gift budget",
  "desc": "Plan gifts for a birthday with a fixed budget and stay under it.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "projects-1",
  "cat": "projects",
  "title": "Project steps",
  "desc": "Break a personal project into at least five tasks and order them.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "projects-2",
  "cat": "projects",
  "title": "Time box",
  "desc": "Give a project task 25 minutes and see how much you get done.",
  "mins": 25,
  "steps": []
 },
 {
  "id": "projects-3",
  "cat": "projects",
  "title": "Estimate versus actual",
  "desc": "Before working on a project, estimate each task's time and record the actual times.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "projects-4",
  "cat": "projects",
  "title": "Magazine maths",
  "desc": "Work out how many pages your next magazine issue needs and how long each will take.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "projects-5",
  "cat": "projects",
  "title": "Material list",
  "desc": "List materials for a craft project with prices and a total.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "projects-6",
  "cat": "projects",
  "title": "Deadline plan",
  "desc": "Plan backwards from a deadline and mark each step on a calendar.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "projects-7",
  "cat": "projects",
  "title": "Score keeper",
  "desc": "Keep score in a family game using tallies and mental adding.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "projects-8",
  "cat": "projects",
  "title": "Pattern design",
  "desc": "Design a repeating pattern for a card or poster and describe its rule.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "family-1",
  "cat": "family",
  "title": "Dog walk duration",
  "desc": "Estimate how long a dog walk will take, then time it.",
  "mins": 20,
  "steps": []
 },
 {
  "id": "family-2",
  "cat": "family",
  "title": "Family cook-off maths",
  "desc": "Help work out the shopping list quantities for a family meal.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "family-3",
  "cat": "family",
  "title": "Board game banker",
  "desc": "Be the banker in a board game and handle all the change.",
  "mins": 30,
  "steps": []
 },
 {
  "id": "family-4",
  "cat": "family",
  "title": "Card game 21",
  "desc": "Play a game of 21 or a similar card game that involves adding.",
  "mins": 15,
  "steps": []
 },
 {
  "id": "family-5",
  "cat": "family",
  "title": "Restaurant tip",
  "desc": "At a family meal, estimate 10% of the bill.",
  "mins": 3,
  "steps": []
 },
 {
  "id": "family-6",
  "cat": "family",
  "title": "Weekend schedule",
  "desc": "Plan a Saturday with family, including start times and travel.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "family-7",
  "cat": "family",
  "title": "Teach it back",
  "desc": "Teach a family member a maths strategy you like.",
  "mins": 10,
  "steps": []
 },
 {
  "id": "family-8",
  "cat": "family",
  "title": "Guess the time",
  "desc": "During a family outing, guess the time without looking, then check.",
  "mins": 1,
  "steps": []
 }
];
