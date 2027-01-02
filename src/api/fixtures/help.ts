import { daysAgo } from '@/api/fixtures/history'
import { people } from '@/api/fixtures/people'
import type { HelpArticle, HelpCategory } from '@/api/types'

const { olha, omar } = people

export const helpCategories: HelpCategory[] = [
  { id: 'dogs', name: 'Dogs' },
  { id: 'cats', name: 'Cats' },
  { id: 'cleaning', name: 'Cleaning' },
  { id: 'food', name: 'Food and water' },
]

// The body of an article is Markdown, as a text editor saves it.
const body = (...blocks: string[]) => blocks.join('\n\n')
const warning = (text: string) => `> ${text}`
const heading = (text: string) => `## ${text}`
const bullets = (...items: string[]) =>
  items.map((item) => `- ${item}`).join('\n')
const steps = (...items: string[]) =>
  items.map((item, index) => `${index + 1}. ${item}`).join('\n')

/** In every article with advice about health. */
const exampleNote =
  '*Example text for the demo. A veterinarian has not checked it.*'

/** In the order in which Help shows them. */
export const helpArticles: HelpArticle[] = [
  {
    id: 'bite',
    title: 'An animal bit me',
    categoryIds: [],
    isEmergency: true,
    icon: 'bite',
    body: body(
      'Wash the wound now, then tell a staff member. Do this for a small bite too.',
      exampleNote,
      warning(
        '**Do not hide a bite.** Even a small bite can become dangerous in a few hours.',
      ),
      heading('What to do'),
      steps(
        'Close the cage and leave the animal alone. Do not punish it.',
        'Wash the wound with soap and running water for several minutes.',
        'Tell a staff member which animal it was and when it happened.',
        'See a doctor. The staff member helps you to get there.',
      ),
    ),
    updatedAt: daysAgo(20, '12:10'),
    author: omar,
  },
  {
    id: 'escape',
    title: 'An animal ran away',
    categoryIds: [],
    isEmergency: true,
    icon: 'escape',
    body: body(
      'Tell a staff member at once. Do not run after the animal.',
      warning(
        '**Never run after the animal.** It gets scared and runs further, also onto a road.',
      ),
      heading('What to do'),
      steps(
        'Close all doors and gates.',
        'Call a staff member. Say which animal it is and where you saw it last.',
        'Stay where you can see the animal. Sit down and speak quietly.',
        'Wait for help. Do not try to catch it alone.',
      ),
    ),
    updatedAt: daysAgo(20, '12:35'),
    author: omar,
  },
  {
    id: 'ill',
    title: 'An animal is very ill',
    categoryIds: [],
    isEmergency: true,
    icon: 'ill',
    body: body(
      'Call a staff member or the veterinarian now. Do not wait until the end of your shift.',
      exampleNote,
      warning(
        '**Never give medicine or food on your own.** It can make things worse.',
      ),
      heading('Call at once when the animal'),
      bullets(
        'cannot stand up',
        'breathes with difficulty',
        'bleeds a lot',
        'does not react to you',
      ),
      heading('Until help comes'),
      steps(
        'Stay near the animal and keep the place quiet.',
        'Keep other animals away.',
        'Remember when it started. The veterinarian will ask.',
      ),
    ),
    updatedAt: daysAgo(18, '09:20'),
    author: olha,
  },
  {
    id: 'pull',
    title: 'How do I walk a dog that pulls?',
    categoryIds: ['dogs'],
    isEmergency: false,
    body: body(
      'Walk with two people and two leashes. Stop when the dog pulls, and go on when the leash is loose.',
      warning(
        '**Never wrap the leash around your hand.** If the dog suddenly runs, it can break your fingers.',
      ),
      heading('Take with you'),
      bullets('Harness', 'Two leashes', 'Waste bags', 'Water'),
      heading('What to do'),
      steps(
        'Close the cage door and put on the harness. Two fingers must fit under each strap.',
        'Put one leash on the **harness** and one on the **collar**. Each person holds one leash.',
        'Wait until the dog is calm. Then open the outside door.',
        'When the dog pulls, stand still and say nothing. Go on when the leash is loose.',
        'Keep away from other dogs. Cross the street or turn around early.',
        'Take off the harness only in the cage, with the door closed.',
      ),
    ),
    updatedAt: daysAgo(25, '16:45'),
    author: omar,
  },
  {
    id: 'nowalk',
    title: 'What do I do if a dog does not want to walk?',
    categoryIds: ['dogs'],
    isEmergency: false,
    body: body(
      'Do not pull the dog. Give it time, and go back if it stays scared.',
      heading('What to do'),
      steps(
        'Stop and stand next to the dog. Keep the leash loose.',
        'Speak quietly and wait a few minutes. Many dogs need time to look around.',
        'Take a few steps in another direction. The dog often follows you.',
        'If it still does not want to walk, go back to the cage. Tell a staff member, because the dog can be ill or in pain.',
      ),
    ),
    updatedAt: daysAgo(31, '11:15'),
    author: olha,
  },
  {
    id: 'harness',
    title: 'How do I put on a harness?',
    categoryIds: ['dogs'],
    isEmergency: false,
    body: body(
      'Stay calm, work from the side of the dog, and check every strap.',
      heading('What to do'),
      steps(
        'Close the cage door first.',
        'Stand at the side of the dog. Do not lean over its head.',
        'Put the harness over the head, then close the straps.',
        'Check every strap: two fingers must fit under it.',
        'Put the leash on and pull it gently. The harness must stay in its place.',
      ),
      'If the dog growls or moves away, stop and ask a staff member to help.',
    ),
    updatedAt: daysAgo(25, '17:05'),
    author: omar,
  },
  {
    id: 'fight',
    title: 'What do I do if two dogs fight?',
    categoryIds: ['dogs'],
    isEmergency: false,
    body: body(
      'Call for help and make a loud noise. Never put your hands between the dogs.',
      warning(
        '**Never hold a dog by its collar during a fight.** It can bite you without wanting to.',
      ),
      heading('What to do'),
      steps(
        'Shout for help. Hit a metal bowl or a door to make a loud noise.',
        'Put a board or a blanket between the dogs.',
        'Take each dog to a separate cage.',
        'Tell a staff member, even if you see no wound. Thick hair can hide it.',
      ),
    ),
    updatedAt: daysAgo(22, '10:30'),
    author: olha,
  },
  {
    id: 'play-dog',
    title: 'How do I play with a dog?',
    categoryIds: ['dogs'],
    isEmergency: false,
    body: body(
      'Play in the yard with the toys of the shelter, and stop when the dog gets too excited.',
      heading('What to do'),
      steps(
        'Close the gate of the yard before you take off the leash.',
        'Throw a ball or let the dog look for a toy. Do not play with your hands.',
        'If the dog jumps on you or takes your clothes in its mouth, stop. Stand still until it is calm.',
        'Give the dog fresh water after the game.',
      ),
      'Play with one dog at a time, unless a staff member says that two dogs know each other.',
    ),
    updatedAt: daysAgo(34, '15:00'),
    author: olha,
  },
  {
    id: 'shy',
    title: 'How do I play with a shy cat?',
    categoryIds: ['cats'],
    isEmergency: false,
    body: body(
      'Sit down, be quiet, and let the cat come to you.',
      heading('What to do'),
      steps(
        'Close the door of the room and sit on the floor.',
        'Do not look straight into the eyes of the cat. For a cat, this is a threat.',
        'Move a toy on a string slowly along the floor, away from the cat.',
        'If the cat comes to you, let it smell your hand first.',
      ),
      'If the cat stays in its box, this is fine. Sit there for some time and come again later.',
    ),
    updatedAt: daysAgo(29, '13:25'),
    author: olha,
  },
  {
    id: 'hold',
    title: 'How do I hold a scared cat?',
    categoryIds: ['cats'],
    isEmergency: false,
    body: body(
      'If you can, do not pick it up. Ask a staff member to help.',
      warning(
        '**A scared cat scratches and bites.** Wash every wound at once and tell a staff member.',
      ),
      heading('If you have to move the cat'),
      steps(
        'Close the doors and windows.',
        'Put a large towel over the cat, also over its legs.',
        'Hold the cat in the towel, close to your body. Keep one hand under it.',
        'Put it into a carrier or its cage, and let it go slowly.',
      ),
    ),
    updatedAt: daysAgo(27, '12:50'),
    author: omar,
  },
  {
    id: 'carrier',
    title: 'How do I put a cat into a carrier?',
    categoryIds: ['cats'],
    isEmergency: false,
    body: body(
      'Put the carrier on the floor with a blanket inside, and give the cat time to go in.',
      heading('What to do'),
      steps(
        'Close the door of the room, so that the cat cannot run away.',
        'Open the carrier and put a toy on the blanket.',
        'If the cat does not go in, turn the carrier so that the door is at the top. Put the cat in slowly, back legs first.',
        'Close the door and check the lock. Pull it gently.',
        'Cover the carrier with a towel. In the dark, the cat is calmer.',
      ),
    ),
    updatedAt: daysAgo(27, '13:10'),
    author: omar,
  },
  {
    id: 'litter',
    title: 'How do I clean a litter box?',
    categoryIds: ['cats', 'cleaning'],
    isEmergency: false,
    body: body(
      'Take out the dirty litter every day, and wash the whole box when it smells.',
      heading('What to do'),
      steps(
        'Put on gloves.',
        'Take out the dirty litter with the small shovel and put it into a closed bag.',
        'Add clean litter, so that the bottom of the box is covered.',
        'Put the box back in the same place. Cats do not like changes.',
        'Take off the gloves and wash your hands.',
      ),
      'Tell a staff member if the box is empty all day, or if you see blood.',
    ),
    updatedAt: daysAgo(40, '10:05'),
    author: olha,
  },
  {
    id: 'quarantine',
    title: 'How do I clean a cage in quarantine?',
    categoryIds: ['cleaning'],
    isEmergency: false,
    body: body(
      'Clean it after all other cages, and use only the tools of the quarantine room.',
      exampleNote,
      warning(
        '**Take nothing out of the quarantine room.** You can carry the illness to other animals.',
      ),
      heading('What to do'),
      steps(
        'Put on gloves before you go in.',
        'Put the rubbish into a bag and close it in the room.',
        'Clean the cage with the disinfectant, as its label says.',
        'Leave all tools, bowls and blankets in the room.',
        'Take off the gloves, close the door and wash your hands.',
      ),
    ),
    updatedAt: daysAgo(19, '09:40'),
    author: omar,
  },
  {
    id: 'disinfectant',
    title: 'Which disinfectant do I use?',
    categoryIds: ['cleaning'],
    isEmergency: false,
    body: body(
      'Use only the one from the cleaning room, and mix it as the label says.',
      exampleNote,
      warning(
        '**Never mix two cleaning products.** The gas can harm you and the animals.',
      ),
      heading('What to do'),
      steps(
        'Take the animal out of the cage.',
        'Wash away the dirt with water first.',
        'Put on gloves and open a window.',
        'Use the disinfectant for as long as the label says.',
        'Wash it off with water. Bring the animal back only when the floor is dry.',
      ),
    ),
    updatedAt: daysAgo(19, '10:15'),
    author: omar,
  },
  {
    id: 'laundry',
    title: 'How do I wash blankets and towels?',
    categoryIds: ['cleaning'],
    isEmergency: false,
    body: body(
      'Shake off the hair first, and wash the blankets of dogs and cats separately.',
      heading('What to do'),
      steps(
        'Put on gloves and shake the blankets outside.',
        'Fill the machine, but leave some free space at the top.',
        'Use the programme and the washing powder that are written on the wall next to the machine.',
        'Dry everything fully. Wet blankets make the animals cold.',
      ),
      'Blankets from the quarantine room stay there. If the machine does not work, tell a staff member.',
    ),
    updatedAt: daysAgo(36, '14:20'),
    author: olha,
  },
  {
    id: 'treats',
    title: 'Which treats can I give?',
    categoryIds: ['food'],
    isEmergency: false,
    body: body(
      'Only treats from the kitchen, and only after you read the warnings in the profile of the animal.',
      exampleNote,
      warning(
        '**Some animals have a food allergy.** One wrong treat can make them very ill.',
      ),
      heading('What to do'),
      steps(
        'Open the profile of the animal and look for a red warning.',
        'Take a treat from the kitchen and read what is in it.',
        'Give one small piece at a time.',
        'Do not give food from home. If you are not sure, give nothing and ask a staff member.',
      ),
    ),
    updatedAt: daysAgo(23, '11:55'),
    author: omar,
  },
  {
    id: 'feed-bites',
    title: 'How do I feed a cat that bites?',
    categoryIds: ['food', 'cats'],
    isEmergency: false,
    body: body(
      'Wear thick gloves and do not touch the cat.',
      warning(
        '**Do not put your face near the cage.** A scared cat is very fast.',
      ),
      heading('What to do'),
      steps(
        'Prepare the food and the water before you open the cage.',
        'Put on the thick gloves and speak quietly.',
        'Open the door only as wide as you need. Look where the cat is.',
        'Put the bowl with food near the door. Fill the water bowl too.',
        'Close the door and check the lock.',
      ),
      'If the cat comes to the door, close it and ask a staff member to help.',
    ),
    updatedAt: daysAgo(21, '18:05'),
    author: olha,
  },
  {
    id: 'water',
    title: 'How often do I change the water?',
    categoryIds: ['food'],
    isEmergency: false,
    body: body(
      'Change it every time you feed the animal, and always when it is dirty.',
      heading('What to do'),
      steps(
        'Pour out the old water. Do not only add new water.',
        'Wash the bowl and fill it with fresh, cold water.',
        'Put it away from the food and the litter box.',
        'On a hot day, look at every bowl more often.',
      ),
      'If the bowl is still full since the last time, tell a staff member. An animal that does not drink can be ill.',
    ),
    updatedAt: daysAgo(38, '08:30'),
    author: olha,
  },
]
