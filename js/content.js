// Everything you need to edit is in this file.
export const me = {
  name: 'Ryan Chen',
  hull: 'RYAN CHEN', // painted down the side of the rocket. The rocket splits at the space.
  program: 'Mechanical Engineering',
  school: 'University of Waterloo',
  // The "who am i?" paragraph, shown when the rocket is taken apart.
  // This paragraph keeps your capitals. The rest of the page is shown in lowercase, except your name.
  about: "I'm Ryan Chen, and I study mechanical engineering at the University of Waterloo. I'm drawn to the problems nobody has solved yet. I want to do research: ask a question, build something to test it, watch it break, then figure out why. My favourite part is the moment an idea stops being a sketch and starts to move. If you're working on something that might not work, I want to help.",
  // The contact menu. For email, just type the address. Delete any line you don't want.
  links: [
    { label: 'email', url: 'r487chen@uwaterloo.ca' },
    { label: 'linkedin', url: 'https://www.linkedin.com/in/ryanch3n/' },
    { label: 'github', url: 'https://github.com/ryanch3nn' },
    { label: 'resume', url: 'ryan-chen-resume.pdf' }, // the PDF in this folder. To update it, replace that file and keep its name.
  ],
};

// accent is a stand-in until we choose the real colours. flame runs from its dark edge to its hot core.
export const colours = { accent: '#b9d6e8', flame: ['#08050a', '#54120f', '#cc3612', '#fa6e1f', '#ffc25c', '#fff5d1'] };

// image:  a photo, such as 'photos/talos.png'. A PNG with the background removed gives the cleanest ASCII.
//         While it's empty, the page shows a stand-in model: 'arm', 'cart', 'transit', 'alarm' or 'phone'.
// notes:  sketch labels. x,y is the point on the photo, tx,ty is where the label sits (0 to 1). Move these when you add a photo.
// Type sketch labels exactly as they should look, so units like N·m keep their capitals.
// size, result, link: optional. Leave them out and that line disappears.
// story:  optional. Extra sections further down the project's own page, in order. title, text, image and caption can each be left out:
//         story: [{ title: 'the hard part', text: 'What went wrong and how you fixed it.', image: 'photos/talos-1.jpg', caption: 'first print' }],
// The page's address comes from the title: 'Ground support cart' is at ryanchen.app/#ground-support-cart
export const projects = [
  { title: 'Talos', kind: 'Five-axis robotic arm, 2026 to present',
    does: 'A 3D-printed arm with 420 mm of reach. My software mirrors its joint angles in a MuJoCo simulation.',
    role: 'Co-built the arm. Wrote the servo calibration and the inverse kinematics.',
    result: 'All six servos read within 0.7° of their zero target.',
    link: { label: 'Code on GitHub', url: 'https://github.com/lucaschi2026-code/Talos' },
    image: '', standIn: 'arm', size: 'reach = 420 mm',
    notes: [{ x: .39, y: .62, tx: .15, ty: .42, text: 'shoulder torque\n1.73 N·m predicted' }, { x: .75, y: .5, tx: .87, ty: .7, text: 'gripper' }] },
  { title: 'Ground support cart', kind: 'Waterloo Rocketry, 2026',
    does: "A redesigned base for the cart that holds the team's electrical ground support equipment.",
    role: 'Worked with two teammates. Modelled parts in SOLIDWORKS and machined components.',
    result: 'Moving it takes 75% less time: 60 seconds per metre, down to 15.',
    image: '', standIn: 'cart',
    notes: [{ x: .42, y: .78, tx: .16, ty: .92, text: 'new base' }, { x: .5, y: .4, tx: .84, ty: .12, text: 'electrical equipment' }] },
  { title: 'Exoplanet detection', kind: 'Inspirit AI Scholars, summer 2025',
    does: 'A neural network that finds planets from the brief dip in light as they cross their star.',
    role: "Built the network, after tracing a simpler model's 99% accuracy to imbalanced data.",
    result: "Won the program's Most Innovative Project award.",
    image: '', standIn: 'transit',
    notes: [{ x: .49, y: .44, tx: .86, ty: .1, text: 'planet' }, { x: .5, y: .8, tx: .16, ty: .68, text: 'brightness dips' }] },
  { title: 'Colour-sensing alarm', kind: 'Raspberry Pi',
    does: 'An alarm with colour sensing, a sound alert, and an LCD for countdowns and prompts.',
    role: 'Built the alarm.',
    image: '', standIn: 'alarm',
    notes: [{ x: .45, y: .38, tx: .16, ty: .12, text: 'lcd' }, { x: .66, y: .7, tx: .84, ty: .92, text: 'colour sensor' }] },
  { title: 'Amplyfe', kind: 'Co-founder, July 2025 to June 2026',
    does: "An AI phone agent that answers after-hours calls and books appointments straight into clients' scheduling systems.",
    role: 'Co-founded it. Built the agent with n8n and language models.',
    result: 'Two paying businesses, and about $2,500 in revenue for clients.',
    image: '', standIn: 'phone',
    notes: [{ x: .41, y: .35, tx: .14, ty: .14, text: 'after-hours call' }, { x: .74, y: .74, tx: .84, ty: .48, text: 'booked' }] },
];
