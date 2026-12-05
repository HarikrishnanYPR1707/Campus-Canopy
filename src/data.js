export const STATIONS = [
  { name: 'Andersonian Library', where: 'Curran Building, main entrance', type: 'study', tag: 'Study' },
  { name: 'Technology & Innovation Centre', where: 'TIC, George Street', type: 'teaching', tag: 'Teaching' },
  { name: 'Learning & Teaching Building', where: 'Richmond Street entrance', type: 'teaching', tag: 'Teaching' },
  { name: 'Royal College Building', where: 'George Street entrance', type: 'teaching', tag: 'Teaching' },
  { name: 'Graham Hills Building', where: 'George Street entrance', type: 'teaching', tag: 'Teaching' },
  { name: 'Livingstone Tower', where: 'Richmond Street entrance', type: 'teaching', tag: 'Teaching' },
  { name: 'James Weir Building', where: 'Montrose Street entrance', type: 'teaching', tag: 'Teaching' },
  { name: 'Strathclyde Sport', where: 'Cathedral Street entrance', type: 'sport', tag: 'Sport' },
]

export const PRICE_PER_DAY = 1
export const CAP = 12

export const FAQS = [
  ['Can I return it to a different station?', 'Yes. Return it to any station on campus. Your rental ends when you dock it and scan.'],
  ['What if I forget to return it?', "You're charged £1 for each 24 hours you have it. Charges stop at £12, and after that the umbrella is yours to keep."],
  ['What if the umbrella breaks?', "Glasgow wind happens. Return it to any station and report it in the app. You won't be charged extra for normal wear and tear."],
  ['How do I pay?', "With the card you add in the app. You're only charged when you borrow."],
  ['Who can borrow?', "Campus Canopy is designed around Strathclyde's campus and students. Who can sign up will be confirmed at launch."],
]

export const mapsQuery = (s) => encodeURIComponent(`${s.name}, University of Strathclyde, Glasgow`)
