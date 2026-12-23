// Interactive Maths Tools: free web apps from The Math Learning Center, framed for teens.
// Every tool opens in a new tab. See LIMITATIONS.md for the embedding decision.

export interface ToolChallenge {
  id: string;
  title: string;
  context: string;
  steps: string[];
  check: string;
  answer?: string;
  mins: number;
}
export interface MathsTool {
  id: string;
  name: string;
  url: string;
  infoUrl: string;
  image: string;
  imageAlt: string;
  tagline: string;
  description: string;
  skills: string[];
  setup: string[];
  focus: string[];
  challenges: ToolChallenge[];
}

export const EMBED_NOTE = "The tools open in a new tab on The Math Learning Center's own site. Come back to this tab to tick off your challenge.";

export const MATHS_TOOLS: MathsTool[] = [
  {
    id: "math-clock",
    name: "Math Clock",
    url: "https://apps.mathlearningcenter.org/math-clock/",
    infoUrl: "https://www.mathlearningcenter.org/apps/math-clock",
    image: "tools/math-clock.png",
    imageAlt: "Screenshot of Math Clock showing an analogue clock with geared hands at 12 o'clock",
    tagline: "See time move, not just read it",
    description: "Analogue clocks with geared or free-moving hands. You can show elapsed time, add fraction overlays and switch on a digital readout to connect the clock face with digital times.",
    skills: ["Reading analogue and digital time", "Working out elapsed time", "Planning journeys and schedules"],
    setup: ["Press the clock icon at the bottom to add a clock, then choose Geared hands.", "Use the mode buttons at the bottom to switch on elapsed time or the digital readout."],
    focus: ["time"],
    challenges: [
      {
        id: "clock-1", title: "Catch the 4:12 pm bus", mins: 5,
        context: "Your bus leaves at 4:12 pm. It is 3:35 pm and the walk to the stop takes 14 minutes.",
        steps: ["Add a clock with geared hands and set it to 3:35.", "Turn on elapsed time mode.", "Move the hands forward 14 minutes to show when you reach the stop.", "Work out how long you wait for the 4:12 pm bus."],
        check: "What time do you reach the stop, and how many minutes do you wait?",
        answer: "You reach the stop at 3:49 pm and wait 23 minutes.",
      },
      {
        id: "clock-2", title: "How long is the movie?", mins: 4,
        context: "A movie starts at 6:45 pm and finishes at 8:50 pm.",
        steps: ["Set a clock to 6:45 and turn on elapsed time mode.", "Move the hands forward to 8:50.", "Read the elapsed time, then check it with the digital readout."],
        check: "How long is the movie in hours and minutes?",
        answer: "2 hours and 5 minutes (125 minutes).",
      },
      {
        id: "clock-3", title: "Study timer with breaks", mins: 5,
        context: "You plan three 25 minute study blocks with a 5 minute break between each one. You start at 5:10 pm.",
        steps: ["Set a clock to 5:10 and turn on elapsed time mode.", "Add 25 minutes, then 5, then 25, then 5, then 25.", "Note the finish time."],
        check: "What time do you finish, and how many minutes pass from start to finish?",
        answer: "You finish at 6:35 pm, 85 minutes after starting.",
      },
      {
        id: "clock-4", title: "Match the clock to match day", mins: 4,
        context: "Netball warm-up starts at 9:20 am. The game starts 25 minutes later and each half lasts 15 minutes with a 5 minute break.",
        steps: ["Set a clock to 9:20 and turn on elapsed time mode.", "Move forward 25 minutes to the start, then 15, then 5, then 15.", "Write each time as you go."],
        check: "What time does the game start and what time does it finish?",
        answer: "The game starts at 9:45 am and finishes at 10:20 am.",
      },
    ],
  },
  {
    id: "number-line",
    name: "Number Line",
    url: "https://apps.mathlearningcenter.org/number-line/",
    infoUrl: "https://www.mathlearningcenter.org/apps/number-line",
    image: "tools/number-line.png",
    imageAlt: "Screenshot of Number Line showing jumps of 7 along a number line from 0 to 18",
    tagline: "Put numbers where you can see them",
    description: "A number line you can set to whole numbers, fractions or decimals, with or without tick marks. Add jumps to show counting on, differences and changes.",
    skills: ["Comparing and ordering numbers", "Decimals and percentages", "Differences and negative numbers"],
    setup: ["Open Line Settings (the gear icon) to choose whole numbers, fractions or decimals and where the line starts.", "Use the jump button to add jumps along the line."],
    focus: ["numbers"],
    challenges: [
      {
        id: "line-1", title: "Phone battery countdown", mins: 4,
        context: "Your phone is at 82%. It drops about 15% per hour of streaming.",
        steps: ["Set the line to whole numbers starting at 0.", "Start at 82 and add jumps back of 15 for each hour.", "Count the jumps until you pass 20%."],
        check: "After how many full hours will the battery be below 20%?",
        answer: "After 5 hours: 82, 67, 52, 37, 22, then 7, so it drops below 20% during the fifth hour.",
      },
      {
        id: "line-2", title: "Savings goal jumps", mins: 4,
        context: "You have $35 saved and want $120 for concert tickets. You save $15 a week.",
        steps: ["Set the line to whole numbers with spacing that fits up to 120.", "Start at 35 and add jumps of 15.", "Count the jumps until you reach or pass 120."],
        check: "How many weeks until you reach $120?",
        answer: "6 weeks: 35, 50, 65, 80, 95, 110, 125.",
      },
      {
        id: "line-3", title: "Decimals on the line", mins: 4,
        context: "Three friends ran 100 m in 14.8, 14.35 and 14.6 seconds.",
        steps: ["Set the line to decimals.", "Place or mark each time on the line.", "Read them from left to right."],
        check: "Who was fastest, and why is 14.35 smaller than 14.6?",
        answer: "14.35 is fastest. 14.35 is 14 and 35 hundredths, while 14.6 is 14 and 60 hundredths.",
      },
      {
        id: "line-4", title: "Temperature swing", mins: 4,
        context: "In winter a mountain town goes from minus 4 degrees at night to 9 degrees in the afternoon.",
        steps: ["Set the line to whole numbers and start it below zero, for example at minus 10.", "Mark minus 4 and 9.", "Count or jump from minus 4 up to 9."],
        check: "How many degrees did the temperature rise?",
        answer: "13 degrees.",
      },
    ],
  },
  {
    id: "math-multiapp",
    name: "Math MultiApp",
    url: "https://multiapp.mathlearningcenter.org/",
    infoUrl: "https://www.mathlearningcenter.org/mathmultiapp",
    image: "tools/math-multiapp.png",
    imageAlt: "Screenshot of Math MultiApp with a clock and a number line together on one workspace",
    tagline: "Several maths tools in one workspace",
    description: "One workspace that holds many tools at once, including clocks, number lines, fraction tiles, number pieces and tables. Useful when a problem needs two ways of seeing it side by side.",
    skills: ["Connecting different representations", "Fractions, decimals and percentages", "Showing your working visually"],
    setup: ["Open the Math Tools panel at the top right and click a tool to add it.", "Choose EN at the top for English.", "Drag tools around the workspace to place them side by side."],
    focus: ["numbers", "practical", "time"],
    challenges: [
      {
        id: "multi-1", title: "Sale price two ways", mins: 5,
        context: "Headphones cost $80 and are 25% off in a sale.",
        steps: ["Add Fraction Tiles and show 25% as one quarter.", "Add a Number Line from 0 to 80 and split it into four equal parts.", "Find one quarter of 80 and take it off the price."],
        check: "What is the sale price, and which tool helped you most?",
        answer: "One quarter of 80 is 20, so the sale price is $60.",
      },
      {
        id: "multi-2", title: "Split the bill with a tip", mins: 6,
        context: "Dinner for four friends costs $96. You add a 10% tip and split the total equally.",
        steps: ["Add a table or Number and Money Pieces to show $96.", "Find 10% of 96.", "Add the tip, then share the total between 4."],
        check: "How much does each person pay?",
        answer: "10% of 96 is 9.60, the total is 105.60, and each person pays $26.40.",
      },
      {
        id: "multi-3", title: "Training plan on a clock and a line", mins: 5,
        context: "Training starts at 4:30 pm. You run for 20 minutes, rest for 5, then do 15 minutes of drills.",
        steps: ["Add a Clock and set it to 4:30.", "Add a Number Line and use jumps of 20, 5 and 15 to track the minutes.", "Move the clock hands to match the end of each part."],
        check: "What time does training finish?",
        answer: "5:10 pm, after 40 minutes.",
      },
      {
        id: "multi-4", title: "Recipe scaled for a crowd", mins: 5,
        context: "A pancake recipe for 4 people uses 300 g of flour. You are cooking for 6.",
        steps: ["Add Fraction Tiles or Number and Money Pieces to show 4 equal shares.", "Find how much flour one person needs.", "Multiply by 6."],
        check: "How much flour do you need for 6 people?",
        answer: "75 g per person, so 450 g for 6 people.",
      },
    ],
  },
  {
    id: "number-pieces",
    name: "Number Pieces",
    url: "https://apps.mathlearningcenter.org/number-pieces/",
    infoUrl: "https://www.mathlearningcenter.org/apps/number-pieces",
    image: "tools/number-pieces.png",
    imageAlt: "Screenshot of Number Pieces showing two hundreds flats, tens rods and ones",
    tagline: "See what each digit is worth",
    description: "Base ten blocks: small ones, rods of ten, flats of a hundred and cubes of a thousand. Build, break apart and regroup numbers to see place value clearly.",
    skills: ["Place value", "Adding and subtracting large numbers", "Estimating sizes of numbers"],
    setup: ["Click a piece on the left, or drag it onto the workspace.", "Use the switch at the bottom left to change between piece styles."],
    focus: ["numbers"],
    challenges: [
      {
        id: "pieces-1", title: "Phone storage check", mins: 4,
        context: "Your phone has 128 GB. Photos and videos use 87 GB.",
        steps: ["Build 128 with flats, rods and ones.", "Take away 87 by regrouping a ten into ones if needed.", "Count what is left."],
        check: "How many GB are free?",
        answer: "41 GB.",
      },
      {
        id: "pieces-2", title: "Fundraising total", mins: 5,
        context: "A school fundraiser made $346 in week one and $278 in week two.",
        steps: ["Build 346 and 278 with pieces.", "Combine the ones, then the tens, then the hundreds, regrouping when you have ten.", "Read the total."],
        check: "What is the total, and where did you regroup?",
        answer: "$624. The ones make 14 (regroup 10 into a ten) and the tens make 12 tens (regroup into a hundred).",
      },
      {
        id: "pieces-3", title: "Steps to 10,000", mins: 4,
        context: "Your step count is 7,640 today and your goal is 10,000.",
        steps: ["Build 7,640 using thousands, hundreds and tens.", "Add pieces until you reach 10,000.", "Note how many of each piece you added."],
        check: "How many more steps do you need?",
        answer: "2,360 steps.",
      },
      {
        id: "pieces-4", title: "Budget for a new bike", mins: 5,
        context: "A bike costs $459. You have $385 saved and earn $20 a week from chores.",
        steps: ["Build 459 and 385.", "Find the difference.", "Work out how many $20 weeks cover the difference."],
        check: "How much more do you need, and how many weeks will that take?",
        answer: "$74 more, which takes 4 weeks (80 dollars).",
      },
    ],
  },
  {
    id: "fractions",
    name: "Fractions",
    url: "https://apps.mathlearningcenter.org/fractions/",
    infoUrl: "https://www.mathlearningcenter.org/apps/fractions",
    image: "tools/fractions.png",
    imageAlt: "Screenshot of the Fractions app showing a fraction circle and a fraction bar",
    tagline: "Fractions you can see and compare",
    description: "Fraction bars and circles that you can split into equal parts and shade. Compare fractions, find equivalents and link fractions to percentages.",
    skills: ["Comparing fractions", "Equivalent fractions", "Fractions, ratios and percentages"],
    setup: ["Use the buttons at the bottom to add a fraction bar or a fraction circle.", "Select a shape to change how many parts it has and to shade parts."],
    focus: ["practical", "numbers"],
    challenges: [
      {
        id: "frac-1", title: "Pizza shares", mins: 4,
        context: "Two pizzas are shared. One is cut into 6 slices and 4 are eaten. The other is cut into 3 slices and 2 are eaten.",
        steps: ["Add two fraction circles.", "Split one into 6 and shade 4. Split the other into 3 and shade 2.", "Compare the shaded amounts."],
        check: "Which pizza has more eaten, or are they equal?",
        answer: "They are equal: 4/6 is the same as 2/3.",
      },
      {
        id: "frac-2", title: "Battery as a fraction", mins: 4,
        context: "Your phone battery shows 75%.",
        steps: ["Add a fraction bar and split it into 4.", "Shade 3 parts.", "Add a bar split into 100 and think about how many parts would be shaded."],
        check: "Which fraction equals 75%, and why?",
        answer: "3/4, because 75 out of 100 is three quarters.",
      },
      {
        id: "frac-3", title: "Smoothie ratio", mins: 5,
        context: "A smoothie uses 2 parts juice to 3 parts milk.",
        steps: ["Add a fraction bar split into 5 equal parts.", "Shade 2 parts for juice.", "Think about a bigger batch with 10 parts in total."],
        check: "What fraction of the smoothie is juice, and how many parts of juice are in a 10 part batch?",
        answer: "2/5 is juice, so a 10 part batch has 4 parts juice.",
      },
      {
        id: "frac-4", title: "Season progress", mins: 4,
        context: "A team has played 12 games of an 18 game season.",
        steps: ["Add a fraction bar split into 18 and shade 12.", "Add a bar split into 3 and compare.", "Simplify the fraction."],
        check: "What fraction of the season is played, in simplest form?",
        answer: "12/18 = 2/3.",
      },
    ],
  },
  {
    id: "number-rack",
    name: "Number Rack",
    url: "https://apps.mathlearningcenter.org/number-rack/",
    infoUrl: "https://www.mathlearningcenter.org/apps/number-rack",
    image: "tools/number-rack.png",
    imageAlt: "Screenshot of Number Rack with red and white beads on two rows",
    tagline: "Think in fives and tens",
    description: "Rows of beads in groups of five red and five white. Slide beads to build numbers and spot groups of 5 and 10, which makes mental adding and subtracting quicker.",
    skills: ["Mental addition and subtraction", "Using fives and tens", "Number bonds to 10 and 20"],
    setup: ["Drag beads along a row to move them.", "Use the buttons at the bottom to add or remove rows."],
    focus: ["numbers"],
    challenges: [
      {
        id: "rack-1", title: "Basketball score", mins: 4,
        context: "Your team has 37 points and scores 8 more.",
        steps: ["Show 37 on the rack.", "Add 8 by first adding 3 to reach 40, then adding 5.", "Read the total."],
        check: "What is the new score, and how did splitting 8 help?",
        answer: "45 points.",
      },
      {
        id: "rack-2", title: "Change from $20", mins: 4,
        context: "You buy lunch for $13.50 and pay with $20.",
        steps: ["Think in half dollars or count up in steps.", "Count up from 13.50 to 14, then 20.", "Show the jumps on the rack or write them down."],
        check: "How much change do you get?",
        answer: "$6.50.",
      },
      {
        id: "rack-3", title: "Group chat members", mins: 3,
        context: "A group chat has 20 people. 6 leave and 9 new people join.",
        steps: ["Show 20 on the rack.", "Take away 6.", "Add 9 using a ten and taking one back."],
        check: "How many people are in the chat now?",
        answer: "23 people.",
      },
    ],
  },
  {
    id: "number-chart",
    name: "Number Chart",
    url: "https://apps.mathlearningcenter.org/number-chart/",
    infoUrl: "https://www.mathlearningcenter.org/apps/number-chart",
    image: "tools/number-chart.png",
    imageAlt: "Screenshot of Number Chart showing a grid of numbers from 1 to 100",
    tagline: "Spot patterns in a grid",
    description: "A grid of numbers that you can resize and fill with multiples, decimals or fractions. Moving across and down shows patterns such as adding 10 or skip counting.",
    skills: ["Number patterns", "Multiplication facts", "Percentages on a hundred grid"],
    setup: ["Use the settings to change the grid size and the numbers in it.", "Click cells to highlight them."],
    focus: ["numbers"],
    challenges: [
      {
        id: "chart-1", title: "Discount patterns", mins: 4,
        context: "A store takes 10% off every week during a clearance.",
        steps: ["Use the hundred chart.", "Highlight 10, 20, 30 and so on.", "Describe the pattern you see going down the columns."],
        check: "What do you notice about the multiples of 10, and how could that help with 10% discounts?",
      },
      {
        id: "chart-2", title: "Timetable every 15 minutes", mins: 4,
        context: "A train leaves every 15 minutes starting at 0 minutes past the hour.",
        steps: ["Highlight every 15th number on the chart.", "Write the pattern: 15, 30, 45, 60.", "Work out which departure is closest to 38 minutes past."],
        check: "Which departure is closest to 38 minutes past the hour?",
        answer: "45 minutes past, which is 7 minutes away, compared with 8 minutes to the 30.",
      },
      {
        id: "chart-3", title: "Multiplication patterns", mins: 4,
        context: "You want to remember the 6 and 9 times tables.",
        steps: ["Highlight multiples of 6 in one colour.", "Highlight multiples of 9 in another.", "Look for numbers that are highlighted twice."],
        check: "Which numbers are multiples of both 6 and 9 under 100? What do you notice?",
        answer: "18, 36, 54, 72 and 90.",
      },
      {
        id: "chart-4", title: "Savings grid", mins: 4,
        context: "You save $5 a week towards a $100 goal.",
        steps: ["Highlight 5, 10, 15 and so on up to 100.", "Count how many highlighted cells there are.", "Find the week when you pass $60."],
        check: "How many weeks to reach $100, and in which week do you pass $60?",
        answer: "20 weeks to reach $100. You pass $60 in week 13 with $65.",
      },
    ],
  },
  {
    id: "partial-product-finder",
    name: "Partial Product Finder",
    url: "https://apps.mathlearningcenter.org/partial-product-finder/",
    infoUrl: "https://www.mathlearningcenter.org/apps/partial-product-finder",
    image: "tools/partial-product-finder.png",
    imageAlt: "Screenshot of Partial Product Finder showing 5 times 5 as a grid rectangle",
    tagline: "Multiplication as a rectangle",
    description: "Shows a multiplication as a rectangle split into parts, so you can see how breaking numbers into tens and ones makes multiplying easier.",
    skills: ["Multiplication", "Breaking numbers into tens and ones", "Area and arrays"],
    setup: ["Type the two numbers and press MAKE.", "Split the rectangle to see the partial products.", "Press ANSWER to check the total."],
    focus: ["numbers", "practical"],
    challenges: [
      {
        id: "ppf-1", title: "Concert tickets", mins: 4,
        context: "Tickets cost $24 each and you buy 6.",
        steps: ["Make a 24 by 6 rectangle.", "Split 24 into 20 and 4.", "Find 20 x 6 and 4 x 6, then add them."],
        check: "What is the total cost?",
        answer: "120 + 24 = $144.",
      },
      {
        id: "ppf-2", title: "Weekly pay", mins: 4,
        context: "You earn $17 an hour and work 8 hours over a weekend.",
        steps: ["Make a 17 by 8 rectangle.", "Split 17 into 10 and 7.", "Add the two partial products."],
        check: "How much do you earn?",
        answer: "80 + 56 = $136.",
      },
      {
        id: "ppf-3", title: "Seats in the hall", mins: 4,
        context: "A hall has 23 rows with 16 seats in each row.",
        steps: ["Make a 23 by 16 rectangle.", "Split 23 into 20 and 3, and 16 into 10 and 6.", "Find the four partial products and add them."],
        check: "How many seats are there?",
        answer: "200 + 120 + 30 + 18 = 368 seats.",
      },
      {
        id: "ppf-4", title: "Meal prep portions", mins: 4,
        context: "You make 14 serves of a recipe and each serve uses 35 g of oats.",
        steps: ["Make a 14 by 35 rectangle.", "Split both numbers into tens and ones.", "Add the partial products."],
        check: "How many grams of oats do you need?",
        answer: "490 g.",
      },
    ],
  },
];

export const toolById = (id: string) => MATHS_TOOLS.find((t) => t.id === id);
export const toolChallengeById = (id: string) => {
  for (const t of MATHS_TOOLS) { const c = t.challenges.find((x) => x.id === id); if (c) return { tool: t, challenge: c }; }
  return undefined;
};
export const ALL_TOOL_CHALLENGES = MATHS_TOOLS.flatMap((t) => t.challenges.map((c) => ({ tool: t, challenge: c })));

/** Picks a guided tool challenge for a session, preferring tools that match the focus and challenges not yet done. */
export function pickToolChallenge(focus: string, doneIds: string[], rnd: () => number, toolIds?: string[]): { toolId: string; id: string } | null {
  const allowed = MATHS_TOOLS.filter((t) => !toolIds || !toolIds.length || toolIds.includes(t.id));
  const matching = allowed.filter((t) => t.focus.includes(focus));
  const pool = (matching.length ? matching : allowed).flatMap((t) => t.challenges.map((c) => ({ toolId: t.id, id: c.id })));
  if (!pool.length) return null;
  const fresh = pool.filter((c) => !doneIds.includes(c.id));
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rnd() * from.length) % from.length];
}
