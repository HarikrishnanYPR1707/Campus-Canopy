export const STATIONS = [
  { id: 'lib', name: 'Andersonian Library', where: 'Curran Building, main entrance', type: 'study', tag: 'Study' },
  { id: 'tic', name: 'Technology & Innovation Centre', where: 'TIC, George Street', type: 'teaching', tag: 'Teaching' },
  { id: 'ltb', name: 'Learning & Teaching Building', where: 'Richmond Street entrance', type: 'teaching', tag: 'Teaching' },
  { id: 'rcb', name: 'Royal College Building', where: 'George Street entrance', type: 'teaching', tag: 'Teaching' },
  { id: 'ghb', name: 'Graham Hills Building', where: 'George Street entrance', type: 'teaching', tag: 'Teaching' },
  { id: 'lt', name: 'Livingstone Tower', where: 'Richmond Street entrance', type: 'teaching', tag: 'Teaching' },
  { id: 'jwb', name: 'James Weir Building', where: 'Montrose Street entrance', type: 'teaching', tag: 'Teaching' },
  { id: 'sport', name: 'Strathclyde Sport', where: 'Cathedral Street entrance', type: 'sport', tag: 'Sport' },
]

export const FAQS = [
  ['Can I return it to a different station?', 'Yes. Return it to any station on campus. Your rental ends when you dock it and scan.'],
  ['What if I forget to return it?', "Return it to any station whenever you're done. The full borrowing terms will be shown in the app before you borrow."],
  ['What if the umbrella breaks?', "Glasgow wind happens. Return it to any station and report it in the app so it can be fixed or replaced."],
  ['Who can borrow?', "Campus Canopy is designed around Strathclyde's campus and students. Who can sign up will be confirmed at launch."],
]

export const mapsQuery = (s) => encodeURIComponent(`${s.name}, University of Strathclyde, Glasgow`)
