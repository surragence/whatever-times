// Kept in the browser bundle so previews and PDFs can use the same shuffled deck.
const newspaperExtras = (() => {
  const classifieds = [
    ['For sale','Exercise cycle. Barely ridden. Holds six shirts and a pair of jeans.'],
    ['Flat to let','Sea-facing 1 BHK in Mumbai. Sea visible from the terrace of the building opposite.'],
    ['Wanted','Someone to tell my mother I’ve had enough puris. I’ve tried. She thinks it means two more.'],
    ['Lost & found','Found: a steel dabba at the office. Identify it by naming the three other dabbas inside.'],
    ['For sale','Set of six matching teacups. Five available.'],
    ['Help wanted','Need someone to call my phone. I’m using its torch to look under the sofa for it.'],
    ['To let','Spacious balcony in Bengaluru. Currently occupied by three drying racks. Vacant after monsoon.'],
    ['Free to a good home','One bag full of other bags. Please bring your own bag.'],
    ['Missing','The green chutney that came with four samosas. Last seen leaving the shop in a knot nobody could open.'],
    ['For sale','Barely used diary. January 1 reads “Write daily.” Remaining 364 pages yours.'],
    ['Ride wanted','Office to home. Happy to split petrol, tolls and the blame for taking the shortcut.'],
    ['Situation vacant','Wedding photographer needed. Must know which of the 600 guests is “just immediate family”.'],
    ['Lost & found','Black umbrella left in an auto. Small tear, bent handle. Answers to “Not again!”'],
    ['House exchange','Will swap my upstairs neighbour’s 6 a.m. furniture concert for your next-door flute lessons.'],
    ['For sale','One “Baby on Board” sign. Baby now drives the car.'],
    ['Wanted','Maths tutor for four adults trying to split a restaurant bill after two discounts and a cashback offer.'],
    ['Free pickup','One slightly used cricket ball. You’ll need a ladder and permission from the people in 3B.'],
    ['For sale','Pressure cooker. Whistle so loud that the family next door knows when our dal is ready.'],
    ['Wanted','Two tickets to the school annual day. My son is the third tree from the left.'],
    ['For sale','One very reliable alarm clock. Feathers, beak, starts at 4:45. Buyer must catch it.']
  ]
  const briefs = [
    ['Society notice','The lift is working again. Please stop telling visitors we live on the second floor. We live on the fifth.'],
    ['Traffic update','Bengaluru driver takes a shortcut. Arrives just in time to see the bus he overtook 40 minutes ago.'],
    ['Market watch','Coriander prices fell sharply after Mum asked the sabziwala, “And the free dhaniya?”'],
    ['Sports desk','Play suspended after the ball went into Sharma aunty’s balcony. Both captains have gone upstairs to apologise.'],
    ['Weather','Rain expected at 3:10 p.m., shortly after you put the bedsheets out.'],
    ['Corrections','Yesterday we described the wedding as a small affair. We had counted only the people on the stage.'],
    ['City beat','“I’m downstairs,” says man on phone. Wife, standing beside him, hands him his other sock.'],
    ['Dining out','Family spends 25 minutes choosing a restaurant. Orders the same paneer dish they had at home for lunch.'],
    ['Public notice','Whoever borrowed the society ladder, please return it. The notice asking for it back is stuck halfway up the wall.'],
    ['Match report','Colony XI won by two runs after a slow-motion replay on three phones proved the ball hit the scooter first.'],
    ['Railway news','Passenger on the upper berth promoted to family member after agreeing to swap seats.'],
    ['Job listings','Hiring a family tech expert. Duties include making the TV show TV again. Pay: cut fruit.'],
    ['Local news','A family of five has finished a whole packet of biscuits. All five maintain they had only two.'],
    ['Arts & culture','The wedding DJ announced his last song. That was six songs ago.'],
    ['Business news','Father switches off the fan in an empty room. Announces household finances are back on track.'],
    ['Travel advisory','Allow an extra 20 minutes for goodbyes. Your parents have reached the gate but started a new conversation.'],
    ['Weather','Chennai forecast: sunny. Shade available on the other side of the road. It moves when you cross.'],
    ['Corrections','The 8 p.m. dinner invitation in yesterday’s paper was for guests. The food has been told 10:30.'],
    ['Society notice','Please do not park in front of the “No Parking” sign. We paid good money for it and would like to see it.'],
    ['Breaking news','Local family switches from “Who left the light on?” to “Who switched it off? I was in there.”'],
    ['Food review','Station chai: excellent. The sprint back to coach B4: less so.'],
    ['Consumer news','A man bought a second phone charger for the living room. He now has two chargers in the bedroom.'],
    ['Letters','Sir, please print your crossword in the middle of the paper. My husband takes the back page and half the sports news with it.'],
    ['Sports desk','Umpire gives himself out after his mother calls him in for dinner. He takes the bat home too.']
  ]
  const notes = [
    ['Mum’s text','Reached? You left the house four minutes ago, but still.'],
    ['Shopping list','Milk, bread, and the one thing I actually went to the shop for.'],
    ['Family group','Good morning! Please find attached the same rose from yesterday, now with glitter.'],
    ['Note to self','Check the ice cream tub before getting a spoon. Last time it was dosa batter.'],
    ['Office memo','Please stop replying “Please remove me from this group” to the entire group.'],
    ['Today’s plan','Leave early to beat traffic. Apparently, the entire city has the same plan.'],
    ['Kitchen tip','The easiest way to find the missing lid is to throw away the container.'],
    ['Dad’s directions','Turn left where the old petrol pump used to be. You remember. You were three.'],
    ['Hostel rule','Your Maggi is ready when your roommate walks in with a fork.'],
    ['Lunch plans','Mum packed a little extra in case I got hungry. Does anyone here have a plate? Or six?'],
    ['Chai break','I said half a cup. That was before I saw the pakoras.'],
    ['Dear tailor,','When I said “a little loose”, I meant the waist, not the delivery date.'],
    ['Home remedy','Phone battery at 1%? Tell Mum you’re going to bed. She’ll find the charger in ten seconds.'],
    ['Lucky number','Your OTP is 4821. It expired while you were looking for your glasses.'],
    ['Note to self','Take the cloth bag out of the car before walking into the market. For once.']
  ]
  const facts = [
    ['India in a minute','India’s standard time is based on 82°30′ east longitude. That meridian passes near Mirzapur in Uttar Pradesh.'],
    ['Postcard','There’s a floating post office on Dal Lake in Srinagar. You can post a letter from a houseboat.'],
    ['Word origins','The English word “shampoo” comes from Hindi chāmpo, an instruction to massage.'],
    ['Word origins','“Bungalow” comes from bangla, a word for a house built in the Bengal style.'],
    ['Postal trivia','The PIN in your address stands for Postal Index Number. India introduced the six-digit system in 1972.'],
    ['Look up','Jaipur’s Hawa Mahal has 953 little windows. They’re called jharokhas.'],
    ['Small change','The Reserve Bank issues Indian banknotes, with one exception: the one-rupee note is issued by the Government of India.'],
    ['First journey','India’s first passenger train ran from Bori Bunder in Bombay to Thane in 1853. Three locomotives pulled it.'],
    ['Did you know?','A cashew nut grows outside the fleshy cashew apple, hanging from its bottom like a little comma.'],
    ['From the kitchen','Peanuts grow underground. After pollination, a stalk bends down and pushes the developing pod into the soil.'],
    ['Stamp corner','The first stamp issued by independent India showed the national flag and the words “Jai Hind”.'],
    ['Nature notes','Mumbai’s Sanjay Gandhi National Park is home to wild leopards as well as the ancient Kanheri Caves.']
  ]
  const tiles = [
    ['IHAC','A biscuit’s favourite swimming pool.','CHAI'],
    ['OSAD','Crisp, round and often rolled around potato.','DOSA'],
    ['MASSOA','A triangle with a spicy filling.','SAMOSA'],
    ['GOMAN','The king of summer fruit.','MANGO'],
    ['KETICW','Three stumps and two bails.','WICKET'],
    ['FINTIF','A packed lunch, often in stacked steel boxes.','TIFFIN'],
    ['TUKAR','A long tunic for festive occasions.','KURTA'],
    ['RENEAP','The cheese in palak ___.','PANEER'],
    ['ISLAS','A yoghurt drink, sweet or salty.','LASSI'],
    ['TEKCIRC','A game with a bat, a ball and a tea break.','CRICKET'],
    ['KLAODH','A fluffy Gujarati snack, often yellow.','DHOKLA'],
    ['LAJIBE','A sweet orange spiral soaked in syrup.','JALEBI'],
    ['RITAN','A vehicle that runs on tracks.','TRAIN']
  ]
  const puzzles = [
    ['Chai maths','Two teas and a bun cost ₹50. A bun costs ₹20. How much for one tea?','₹15'],
    ['Gully cricket','You need 10 off two balls. No extras. Which two boundaries win the game?','A four and a six'],
    ['Tiny riddle','I have six digits and tell the postman where to go. What am I?','A PIN code'],
    ['Next number','An auto meter reads 30, 35, 45, 60, 80. What comes next if the jumps keep growing by five?','105'],
    ['Tea break','A biscuit packet has 12 biscuits. You take away five. How many do you have?','Five. You took them.'],
    ['Clock watch','A film starts at 6:40 p.m. and lasts 125 minutes including the interval. When does it end?','8:45 p.m.'],
    ['Who am I?','I have a head and a tail. I settle who bats first.','A coin'],
    ['At the station','You’re fifth in the queue from the front and eighth from the back. How many people are waiting?','12, including you'],
    ['Quick quiz','Which Indian state has the longest coastline?','Gujarat'],
    ['Travel quiz','In which city would you find the Charminar?','Hyderabad'],
    ['Cricket maths','A batter scores 54 in sixes alone. How many sixes is that?','Nine'],
    ['Tiny riddle','You can crack me, make me, tell me or play me on a friend. What am I?','A joke']
  ]
  const cartoons = [
    ['chai','“One more dip,” he said. Those were his last words.'],
    ['box','“She’s going to be so happy when she sees the leftover dal.”'],
    ['ball','“If I land on that balcony, tell Mum I went for six.”'],
    ['phone','“Just one more reel,” he said, two battery charges ago.'],
    ['chai','“You said a quick dip. We’ve been here since the first over.”'],
    ['box','“It says vanilla. Should we tell him about the rajma?”'],
    ['ball','“New rule. Whoever hits the car has to ring the doorbell.”'],
    ['phone','“I’ve seen this sunrise in five family groups. It’s still dark outside.”']
  ]
  const drawings={
    chai:`<path d="M14 85Q80 97 144 85M26 43H115Q110 93 71 88Q29 88 26 43ZM115 49Q145 44 132 63Q125 72 110 69"/>
      <ellipse cx="70" cy="43" rx="44" ry="6"/><path fill="#eee0b9" d="M54 43L62 7Q65 1 72 4L94 10Q99 12 96 18L89 44Z"/>
      <path d="M65 14L69 15M87 19L90 20M72 33Q78 24 84 35M69 24L73 25M84 26L88 27M58 58V64M79 58V64M62 76Q68 70 76 76M17 35L7 29M24 28L18 15M113 26L121 13M119 35L134 29"/>`,
    box:`<path d="M22 36L33 86H127L137 36ZM19 35V26H140V36ZM39 43L45 79H116L122 43Z"/>
      <path d="M58 51V56M98 51V56M69 54Q78 64 88 54M27 55L12 49L6 36M134 55L148 49L153 35M57 87L49 95H35M100 87L108 95H121"/>
      <text x="80" y="73" text-anchor="middle" font-family="serif" font-size="12" stroke="none" fill="currentColor">ICE CREAM</text>
      <path d="M54 18Q46 12 54 5M79 18Q71 12 79 5M104 18Q96 12 104 5"/>`,
    ball:`<circle cx="88" cy="47" r="35"/><path d="M65 23Q89 44 67 73M60 25Q84 43 62 69M93 37V43M110 36V42M93 58Q101 48 108 57M56 34L34 26L24 35M55 54L34 61L23 54M84 82L67 94H55M107 77L113 91H127M44 12L10 8M44 79L5 79M40 44H13M128 20L141 8M132 31L151 25"/>`,
    phone:`<rect x="46" y="5" width="65" height="89" rx="8"/><path d="M53 15H104V80H53ZM74 87H84M46 47L28 64L15 56M111 48L130 59L145 44M64 36H73M85 36H94M68 37V41M89 37V41M73 54H84M69 65H88V73H69ZM88 68H91M72 68V71M26 34L9 29M30 23L21 10M126 32L149 24M123 22L134 8"/>`
  }
  const groups={classifieds,tiles,briefs,cartoons,facts,notes,puzzles}
  const count=Object.values(groups).reduce((n,items)=>n+items.length,0)
  function deck(seed){
    // Round-robin categories, with the same order in preview and print.
    let x=(seed+1)>>>0
    function shuffle(values){
      const a=[...values]
      for(let i=a.length-1;i>0;i--){
        x=(Math.imul(x,1664525)+1013904223)>>>0
        const j=x%(i+1)
        ;[a[i],a[j]]=[a[j],a[i]]
      }
      return a
    }
    const keys=shuffle(Object.keys(groups))
    const stacks=keys.map(kind=>shuffle(groups[kind]).map(parts=>({kind,parts})))
    const cards=[]
    while(cards.length<count)for(const stack of stacks)if(stack.length)cards.push(stack.pop())
    return cards
  }
  function render(parent,{kind,parts}){
    const [title,line,answer]=parts
    const box=el('div',parent,null,'extra '+kind)
    if(kind==='cartoons'){
      box.innerHTML=`<svg viewBox="0 0 160 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[title]}</svg>`
    }else if(kind==='tiles'){
      el('b',box,'Word jumble')
      const rack=el('div',box,null,'rack')
      for(const letter of title)el('span',rack,letter)
    }else el('b',box,title)
    box.append(line)
    if(answer)el('small',box,`Answer: ${answer}`,'answer')
    return box
  }
  return {count,deck,render}
})()
