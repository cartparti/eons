// What people want out of life. Each wish has its steps, the things that go wrong on the way, and what is said of it afterwards.
// A card: [what happens, the story, first choice, second choice, outcome of the first, outcome of the second]
// An outcome: [effects, what follows, chance that it goes well, effects if not, what follows then]. Effects: gold, tie (the town's liking), mood, hp, rv (the rival), sway, wait
export const AIMS = {
  found: { n: 'Found a town of my own', w: 'Your own streets, your own rules, your name on the founding stone.', past: 'wanted a town of their own', won: 'founded a town', icon: 'home', rival: 1, sore: 'They want to lead people away too, and the same people.',
    bad: [
      ['The elders are against it', 'They say that you are splitting the town. {r} stands right behind them, nodding.', 'Promise to trade with them', 'Go anyway', ['gold-5 tie+.06', 'They grumble, but they will not stand in your way.'], ['tie-.08 mood+.1', 'Nobody waves when you pass. You sleep well.']],
      ['Somebody drops out', 'One of the people who wanted to come has a new baby, and is afraid of the road.', 'Say that you understand', 'Talk them into it', ['tie+.05 co-1', 'They hug you. One less pair of hands.'], ['co+0', 'They are coming after all. They look at the ground when they say it.', .5, 'tie-.1 co-1', 'They call you heartless, and half the town hears it.']],
      ['The seed is wet', 'The sacks for the journey stood in the rain all night.', 'Dry them by the fire', 'Buy new ones', ['mood+.05', 'You turned every grain by hand. Most of it is saved.', .6, 'gold-9', 'It sprouts in the sack. You have to buy it all again.'], ['gold-7', 'Expensive, but dry.']]] },
  rule: { n: 'Lead my people', w: 'Somebody has to decide. Why should it be somebody else?', past: 'wanted to lead', won: 'led their people', icon: 'crown', rival: 1, sore: 'They want the same seat, and they smile at all the same people.',
    bad: [
      ['A story is going round', '{r} tells everyone that you once stole bread. It is not true. It is a good story, though.', 'Answer in front of everyone', 'Say nothing', ['tie+.08 rv-.12', 'You told them so calmly that {r} had to laugh along.', .6, 'tie-.08 rv+.05', 'You got loud. Now they think that it is true.'], ['tie-.03', 'By next week they talk about something else. Mostly.']],
      ['A favor for a favor', 'A rich family will speak for you. They would like some land by the river afterwards.', 'Accept', 'Refuse', ['sway+.1 mood-.1', 'They speak for you. Every day you feel it a little.', .75, 'tie-.15 rv+.1', 'It came out. {r} made sure of that.'], ['tie+.06', 'The servants heard it. By evening, everyone had.']],
      ['An angry crowd', 'Bread is dear, and they stand at the well shouting. They look at you.', 'Speak to them', 'Share your own food', ['tie+.1 sway+.05', 'You found the words. At the end, somebody even clapped.', .55, 'tie-.05 hp-.06', 'A stone. Only one. It was a small one.'], ['gold-8 tie+.12', 'You cannot feed them all. They saw that you tried.']]] },
  avenge: { n: 'Avenge them', w: 'Somebody took them from you. Somebody is still breathing.', past: 'swore revenge', won: 'took revenge', icon: 'war', rival: 0, sore: '',
    bad: [
      ['The dream', 'They stand at the foot of your bed again, and say nothing at all.', 'Swear it once more', 'Ask them what they want', ['mood-.05 str+.05', 'You are awake before the sun. Your hands are very calm.'], ['mood+.15', 'You say it out loud in the dark. It is a little lighter afterwards.']],
      ['They have children', 'Somebody tells you that {t} has a family. Small ones.', 'It changes nothing', 'Think about it', ['mood-.1 str+.05', 'You say it three times. The third time, it sounds true.'], ['mood+.05', 'You were small too, when it happened to you.']],
      ['A warning', 'An old woman takes your arm. "I did it," she says. "It did not bring him back."', 'Thank her', 'Pull your arm away', ['mood+.08', 'She squeezes your hand, and goes to feed her hens.'], ['tie-.03', 'She watches you for a long time.']]] },
  rich: { n: 'Get rich', w: 'Cold winters, warm floors, and nobody who tells you no.', past: 'wanted to be rich', won: 'got rich', icon: 'coins', rival: 1, sore: 'They undercut you at every corner.',
    bad: [
      ['A sure thing', 'A stranger sells shares in a silver mine. He will only be here today.', 'Put in 15 gold', 'Walk on', ['gold+30', 'There really is silver. There really, really is.', .35, 'gold-15', 'The stranger is gone, and so is the mine.'], ['mood+.03', 'You hear him tell the same thing to {r}.']],
      ['Thieves', 'The lock is broken, and the chest is open.', 'Run after them', 'Count what is left', ['gold-2', 'You caught one by the collar. He dropped nearly all of it.', .5, 'gold-9 hp-.12', 'There were three of them.'], ['gold-9', 'They took what was on top.']],
      ['A poor neighbor', 'They owe you 6 gold, and the winter has been hard.', 'Forget about it', 'Ask for it', ['gold-3 tie+.12 mood+.08', 'They cannot speak. They bring you eggs every week now.'], ['gold+6 tie-.1', 'They pay. They sold the goat for it.']],
      ['{r} sells cheaper', 'The same goods, one street away, for half the price. They cannot make a living like that, and neither can you.', 'Go even lower', 'Offer to work together', ['gold-7 rv-.15', 'It costs you dearly. It costs them more.'], ['gold+5 rv+.05', 'You shake hands. The prices go up the next morning.', .6, 'rv+.1', 'They laugh at you, loudly, in front of customers.']]] },
  work: { n: 'Build something that lasts', w: 'When everyone you know is dust, it will still be standing there.', past: 'wanted to build something that lasts', won: 'built great works', icon: 'hands', rival: 1, sore: 'They have plans of their own, and want the same stones.',
    bad: [
      ['It leans', 'A hand\'s width, no more. Perhaps nobody will see it.', 'Take it down and begin again', 'Leave it', ['gold-5 mood+.1', 'The second one is straight. You can feel it in your teeth.'], ['tie-.04', 'Children call it the drunken one. It holds, though.']],
      ['The workers sit down', 'They are tired, and {r} has told them that they are paid too little.', 'Pay them more', 'Work twice as hard yourself', ['gold-8 tie+.06', 'They are singing again by noon.'], ['hp-.1 tie+.1', 'One after another they got up, because you did not stop.']],
      ['Whose name goes on it?', '{r} says that it was their idea all along.', 'Put both names on it', 'Only yours', ['rv-.2 tie+.06', 'There is room for two. They did not expect that.'], ['rv+.05 mood+.1', 'The letters are deep. {r} walks around it with a stone face.']]] },
  craft: { n: 'Be a true master', w: 'To do one thing better than anyone alive.', past: 'wanted to master their craft', won: 'became a master', icon: 'star', rival: 1, sore: 'They learned faster than you, and mention it.',
    bad: [
      ['Your hands shake', 'You have worked through three nights.', 'Rest for a few days', 'Finish it', ['hp+.1', 'You see the mistake at once, now that you have slept.'], ['mood+.15 art+.02', 'It is the best thing you have ever made.', .4, 'hp-.15 mood-.1', 'You dropped it. And then you fell over.']],
      ['{r} copies you', 'It looks just like yours. Almost.', 'Show them how it is really done', 'Hide your work', ['rv-.15 tie+.08', 'They go very quiet. Then they ask a question, and it is a good one.'], ['mood-.05', 'You work with your back to the door now.']],
      ['A bad batch', 'Everything you made this month is cracked, sour or crooked.', 'Find out why', 'Throw it away', ['art+.03', 'It was the water. Who would have thought of the water?', .7, 'gold-4', 'You never find out. It stops as it began.'], ['gold-5', 'You start again with new tools.']]] },
  champion: { n: 'Win gold at the Games', w: 'One crown of leaves. The whole world watching.', past: 'wanted to win at the Games', won: 'won gold at the Games', icon: 'ring', rival: 1, sore: 'They train at dawn. They know that you know.',
    bad: [
      ['Something tore', 'You heard it before you felt it.', 'Rest it', 'Train through it', ['wait+60', 'It itches, which is good, says the healer.'], ['str+.06', 'It held. You are stronger now than before.', .45, 'hp-.2', 'It did not hold.']],
      ['A little powder', 'Somebody offers you a powder. "All of the others take it."', 'Take it', 'Blow it into the wind', ['str+.1 mood-.05', 'You feel like a horse. Nobody asks.', .5, 'hp-.25 tie-.08', 'You are sick for days, and somebody talked.'], ['mood+.1', 'It makes a pretty little cloud.']],
      ['{r} challenges you', 'Here, now, in front of everybody, from the well to the tree and back.', 'Accept', 'Save your strength', ['rv-.2 tie+.06 mood+.15', 'By a nose. You heard them breathing behind you the whole way.', .5, 'rv+.1 mood-.1', 'They waited for you at the well, drinking.'], ['tie-.03', 'They run alone, and win.']]] },
  legend: { n: 'Be remembered', w: 'Songs about you, in towns that you have never seen.', past: 'wanted to be remembered', won: 'became a legend', icon: 'star', rival: 1, sore: 'They tell your stories, with themselves in them.',
    bad: [
      ['The wrong song', 'A singer has a song about you. In it, you run away.', 'Pay for another verse', 'Sing along', ['gold-6 tie+.05', 'In the new verse you come back, with an axe.'], ['tie+.1 mood+.08', 'You sing the running part the loudest. They love you for it.']],
      ['{r} was there too, they say', 'In their version, they held the spear.', 'Tell it yourself', 'Let them have it', ['rv-.15', 'You show the scar. They have no scar.', .65, 'tie-.05', 'People are bored of the story now.'], ['tie+.04 rv+.08', 'The people who were there know.']],
      ['A child follows you', 'All day, three steps behind, with a stick for a sword.', 'Teach them something', 'Send them home', ['tie+.1 mood+.12', 'They fall over their own feet, and get up like you do.'], ['mood-.03', 'They go. They keep the stick.']]] },
  family: { n: 'Raise a big family', w: 'A long table, too few chairs, and noise from morning to night.', past: 'wanted a big family', won: 'raised a big family', icon: 'heart', rival: 0, sore: '',
    bad: [
      ['The roof leaks', 'Right above the bed, of course.', 'Fix it at night', 'Pay somebody', ['hp-.06 mood+.08', 'You sit up there in the rain, and hear them breathing below.'], ['gold-6', 'Done by evening.']],
      ['An argument', 'It began with a spoon. It is not about the spoon.', 'Say sorry', 'Go for a walk', ['mate+.12 mood+.05', 'You both laugh about the spoon, in the end.'], ['mate-.06', 'It is a long walk. The door is not locked when you come back.']],
      ['A fever in the house', 'The smallest one is hot and very quiet.', 'Stay awake with them', 'Fetch a healer', ['hp-.08 mood+.1', 'Towards morning they ask for bread.'], ['gold-7 mood+.05', 'Bitter tea, twice a day. It works.']]] },
  hunter: { n: 'Be the greatest hunter', w: 'You against everything out there with teeth.', past: 'hunted the biggest beasts', won: 'was the greatest hunter of their time', icon: 'eye', rival: 1, sore: 'They always get to the tracks before you.',
    bad: [
      ['It was watching you', 'You find your own footprints, and on top of them, a paw.', 'Follow it', 'Go home another way', ['str+.05 mood+.1', 'You see it, and it sees you. Both of you go home.', .6, 'hp-.22', 'It was faster than you thought.'], ['mood+.02', 'You do not look behind you. Well, twice.']],
      ['{r} took your kill', 'Your arrow is still in it. They are already skinning it.', 'Claim it', 'Share it', ['rv-.12 gold+5', 'You pull out the arrow, and show them the feather.', .6, 'hp-.08 rv+.05', 'It comes to blows. They keep the hide.'], ['tie+.06 rv-.05', 'You eat together and say nothing. It is a good evening.']],
      ['A mother with cubs', 'She has not noticed you. It is an easy shot.', 'Lower your weapon', 'Take the shot', ['mood+.12 tie+.03', 'You tell nobody. You think about it often.'], ['gold+8 mood-.15', 'The little ones sit next to her.']]] },
  world: { n: 'See the whole world', w: 'There is always one more hill. What is behind it?', past: 'wanted to see the whole world', won: 'saw the whole world', icon: 'pin', rival: 0, sore: '',
    bad: [
      ['The bridge is out', 'It is a whole day around.', 'Go around', 'Cross anyway', ['mood+.03', 'You find a waterfall that nobody has a name for.'], ['mood+.1', 'You are wet to the neck, and very pleased with yourself.', .6, 'hp-.15 gold-4', 'The river takes your bag, and nearly you.']],
      ['Homesick', 'You smell bread somewhere, and it is not your bread.', 'Write home', 'Keep going', ['tie+.06 mood+.1', 'You do not know if it arrives. It helps anyway.'], ['str+.03', 'By the next hill it is gone. Nearly.']],
      ['A guide', 'He knows a shortcut. He has very few teeth.', 'Follow him', 'Thank him, and no', ['gold+6 mood+.1', 'It really is a shortcut. And he knows songs.', .6, 'gold-8', 'You wake up. He is gone. So are your boots.'], ['mood+.01', 'He shrugs. He walks behind you for a while.']]] },
  warrior: { n: 'Win glory in war', w: 'A name that soldiers say quietly.', past: 'wanted glory in war', won: 'won glory in war', icon: 'shield', rival: 1, sore: 'They count louder than you do.',
    bad: [
      ['The night before', 'You cannot sleep. Somebody next to you is crying, very quietly.', 'Talk to them', 'Turn over', ['tie+.1 mood+.05', 'Their name is on your lips the whole next day. They live.'], ['mood-.08', 'In the morning, neither of you mentions it.']],
      ['{r} was first over the wall', 'Or so they say. You remember it differently.', 'Say so', 'Drink to them', ['rv-.12', 'Three others saw it too. {r} goes red.', .55, 'tie-.06 rv+.06', 'You sound jealous. Perhaps you are.'], ['tie+.08', 'They look at you, surprised. Then they pour you one.']],
      ['An old wound', 'It hurts when it is going to rain. It is going to rain a lot.', 'See a healer', 'Ignore it', ['gold-5 hp+.15', 'It had to be opened again. It will heal properly now.'], ['str+.03', 'You do not even limp. Much.', .5, 'hp-.15', 'You fall down in front of everybody.']]] },
  healer: { n: 'Save as many as I can', w: 'Everyone who walks past is somebody\'s whole world.', past: 'wanted to save people', won: 'saved a great many people', icon: 'aid', rival: 0, sore: '',
    bad: [
      ['You could not save them', 'You did everything right.', 'Go to the family', 'Go for the next one', ['tie+.1 mood-.08', 'They hold on to you. You stay until it is dark.'], ['mood-.12 art+.02', 'You work without thinking. That evening, you think.']],
      ['An enemy at the door', 'He is bleeding. Your neighbors have sticks in their hands.', 'Let him in', 'Close the door', ['tie-.06 mood+.15', 'He leaves before sunrise. There is a ring on the table.'], ['tie+.04 mood-.12', 'In the morning there is only a stain.']],
      ['You are ill yourself', 'Of course you are. You touched them all.', 'Lie down', 'Carry on', ['hp+.1 wait+40', 'They bring you soup. All of them. So much soup.'], ['tie+.1', 'Nobody noticed. You noticed.', .45, 'hp-.25', 'You wake up on the floor.']]] },
  secrets: { n: 'Know what nobody knows', w: 'Somebody was here long before us. What did they know?', past: 'searched for the old secrets', won: 'found out what nobody knew', icon: 'eye', rival: 1, sore: 'Their lamp was already burning in there when you arrived.',
    bad: [
      ['A page is missing', 'Torn out, not long ago. {r} has ink on their fingers.', 'Ask for it', 'Work it out yourself', ['rv-.1 mood+.05', 'They hand it over. They could not read it anyway.', .5, 'rv+.1', '"What page?" says {r}.'], ['mood+.1', 'It takes you forty nights. Now you could write it from memory.', .6, 'mood-.1', 'You get it wrong, and do not know where.']],
      ['They say that you are cursed', 'Ever since you came back out of there, the milk has been turning.', 'Laugh about it', 'Have yourself blessed', ['tie-.08 mood+.06', 'You laugh alone.'], ['gold-4 tie+.08', 'Smoke, water, a long song. Everyone feels better. Even you.']],
      ['A light down there', 'You left no lamp burning.', 'Go and look', 'Wait for the morning', ['mood+.15 gold+6', 'A crack in the roof, and the moon. And a coin that is older than the town.', .6, 'hp-.15', 'The floor is not there any more.'], ['mood-.03', 'In the morning there is nothing. There is not even dust.']]] },
  quiet: { n: 'Have a good, quiet life', w: 'A roof, a few people who are glad to see you, and time.', past: 'wanted a quiet life', won: 'had a good life', icon: 'smile', rival: 0, sore: '',
    bad: [
      ['They want you on the council', 'You are sensible, they say. Nobody else is.', 'Say yes, just once', 'Say no, kindly', ['tie+.1 mood-.08 sway+.05', 'It was not just once.'], ['mood+.1', 'You are home before the soup is cold.']],
      ['The neighbor\'s rooster', 'It begins two hours before the sun.', 'Talk to them', 'Learn to love it', ['tie+.05 mood+.06', 'They had no idea. There is a cloth over the cage now.'], ['mood+.04', 'You call him General. You wake up before him now, just to see.']],
      ['An old friend needs money', 'They do not say what it is for.', 'Give them 6 gold', 'Say that you have none', ['gold-6 tie+.1', 'They come back a year later, with seven.'], ['mood-.08', 'They know that it is not true. They nod.']]] },
};
export const PICKS = Object.keys(AIMS).filter(k => k !== 'avenge');
export const TAUNT = {
  ahead: ['You are still trying? How sweet.', 'I will save you a seat. At the back.', 'Did you really think it would be you?', 'Ask me how it feels. Go on.', 'I am nearly there. And you?'],
  behind: ['You were lucky. That is all.', 'Enjoy it. It will not last.', 'I am not finished with you.', 'One mistake. I only need one mistake from you.', 'Everyone cheers for you. I do not.'],
  ally: ['Together, then. Do not make me regret it.', 'Two heads. Why did we not do this before?', 'Fine. Half of the glory, all of the work.'],
  scared: ['All right. All right! I am out.', 'It is not worth my teeth.', 'You are mad. I want nothing to do with this.'],
  firm: ['Is that a threat? Good. Now I want it even more.', 'You do not scare me.', 'Say that again when people are listening.'],
  win: ['I did it. Before you. I will say it every time we meet.', 'Look at me. This could have been you.'],
  lose: ['You won. I said that you would not. I was wrong.', 'Well done. I mean it. It hurts, but I mean it.', 'Go away. Let me be angry for a while.'],
};
// what the living say about the dead, by who they were to each other
export const QUOTE = {
  mate: ['I still put out two cups in the morning.', '{He} snored. I would give anything to hear it.', 'I was angry at {him} the day before. Nobody tells you that you may not get to say sorry.', '{He} always gave me the warm side of the bed.', 'I would do it all again. Even the bad years. Those most of all.'],
  kid: ['{He} never said that {he} was proud of me. {He} told everyone else.', 'I have {his} hands. I keep looking at them.', 'I thought that {he} knew everything. Now I have to know it.', '{He} carried me home once, from very far away. I pretended to be asleep.', 'I will do it differently. And then I catch myself doing it just the same.'],
  far: ['We did not speak for a long time. I was going to go. I was going to go this week.', 'Everyone has a story about {him}. I have the quiet evenings. There were not many.'],
  parent: ['No parent should have to stand here.', '{He} was the loudest baby in the whole town. And now it is so quiet.'],
  friend: ['{He} owed me a drink. I am not letting {him} off.', 'There are people you tell things to. Who do I tell things to now?', 'We laughed until we could not stand. I do not remember what about.', '{He} came when my house was cold. {He} brought wood. {He} never mentioned it again.'],
  foe: ['I will not pretend that I am sorry.', 'We hated each other for so long that I do not know what to do with my evenings.', 'Good. ...No. I thought that I would say good.', '{He} was the only one who was worth the trouble.'],
  pupil: ['I do it the way {he} showed me. Every time I think: {he} would have done it better.', '{He} looked at my work and said "hm". I have lived off that "hm" for years.'],
  master: ['I had nothing left to teach {him}. I never said so. I should have said so.'],
  rival: ['It is no fun to win against nobody.', 'I was faster, I was louder, and they all came to {his} grave. All of them.'],
  other: ['{He} always greeted me first.', 'I did not know {him} well. I wish I had.', 'We are one fewer at the well.', '{He} once gave my boy an apple. He still talks about it.'],
};
export const LAST = ['The world turned once more that evening, as if nothing had happened.', 'The door of the house stood open all day, and people kept coming.', 'It rained a little. Somebody said that this was a good sign.', 'The dog waited at the gate until it was dark.', 'The bed was made, and nobody knew by whom.', 'In the evening somebody began to sing, and one after another they joined in.'];
