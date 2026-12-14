// The eval set's tasks (0133): screens an agent builds for VolleyXP's web app
// with Squilp, as a product team would ask. Each names the components a correct
// answer must use; the graders check everything else.

export const tasks = [
  {
    id: 'standings',
    prompt: 'Build a standings page for Pool A: rank, team, matches played, win–loss record and set ratio for five teams. Mark the top two teams as reaching the playoffs.',
    uses: ['DataTable', 'Badge'],
  },
  {
    id: 'live-matches',
    prompt: "Build a list of today's matches on a court: the two teams, the start time, and the score. One match is in progress and must be marked as live; two are finished.",
    uses: ['List', 'Badge'],
  },
  {
    id: 'team-form',
    prompt: 'Build a form to register a team: team name (required), captain email (required), division (Open, Recreational or Women’s), and a checkbox to agree to the rules. Show an error under the team name when it is empty on submit.',
    uses: ['TextField', 'RadioGroup', 'Checkbox', 'Button'],
  },
  {
    id: 'empty-schedule',
    prompt: 'Build the schedule page for a new event that has no matches yet. Tell the organizer why it is empty and give them a way to add the first match.',
    uses: ['EmptyState'],
  },
  {
    id: 'remove-match',
    prompt: 'Build a match row with a Remove button. Removing asks for confirmation first, because it cannot be undone.',
    uses: ['Dialog', 'Button'],
  },
  {
    id: 'saved-toast',
    prompt: 'Build a score entry card for one set: two number fields for the teams’ points and a Save button. After saving, confirm it briefly without interrupting.',
    uses: ['TextField', 'Button', 'useToast'],
  },
  {
    id: 'team-search',
    prompt: 'Build a page listing 8 teams with a search field that narrows the list as you type, and a message when nothing matches.',
    uses: ['SearchField', 'List', 'EmptyState'],
  },
  {
    id: 'event-tabs',
    prompt: "Build an event page with three views: Schedule, Standings and Bracket, one shown at a time. Only the Schedule view needs content: a short list of matches.",
    uses: ['Tabs'],
  },
  {
    id: 'loading-standings',
    prompt: 'Build a standings panel that shows a loading state in the shape of its rows while data loads, then the rows. Use a prop to switch between the two.',
    uses: ['Skeleton'],
  },
  {
    id: 'offline-banner',
    prompt: 'Build a banner for the scorekeeper web view that says the device is offline and that scores will sync later, and a version for when a save failed, with a way to retry.',
    uses: ['Alert', 'Button'],
  },
];
