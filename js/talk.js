// Puffy's built-in conversation: free, works offline and for players without a Claude account.
// reply(text, ctx) -> { text, act } ; ctx = { lang, name, outfit, low, lowKey, s, coins, tasksLeft, tod, prev }
const PuffyTalk = (() => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const need = {
    zh: {
      food: ['而且…我肚子有點餓了，可以給我吃點東西嗎？🍖', '（肚子咕嚕咕嚕）啊，被你聽到了…'],
      fun: ['不過我好無聊喔，陪我玩球好不好？🎾', '你可以陪我玩一下嗎？'],
      walk: ['對了！我好想出去散步喔 🦮', '外面好像有新的味道，帶我去聞聞嘛！'],
      clean: ['我身上有點癢癢的，想洗香香 🛁', '我是不是有一點點臭臭的…？'],
      energy: ['呼啊～我好睏喔…💤', '眼睛快要張不開了…'],
    },
    en: {
      food: ["Also… I'm a little hungry. Food please? 🍖", '(tummy rumbles) Oops, you heard that…'],
      fun: ["But I'm so bored… play ball with me? 🎾", 'Can you play with me for a bit?'],
      walk: ['Oh! I really want to go for a walk 🦮', 'I smell new smells outside, take me there!'],
      clean: ['I feel itchy… bath time? 🛁', 'Am I a tiny bit stinky…?'],
      energy: ["Yawn~ I'm so sleepy… 💤", "I can't keep my eyes open…"],
    },
  };
  const tasksName = {
    zh: { bath: '洗澡', outfit: '換衣服', butt: '抓屁股', walk: '散步', feed: '吃飯' },
    en: { bath: 'a bath', outfit: 'a new outfit', butt: 'a bottom scratch', walk: 'a walk', feed: 'food' },
  };

  // Each intent: zh / en regex, and zh / en replies (string or function of ctx). act: an animation for Puffy.
  const I = [
    { k: 'trick_sit', re: /坐下|sit\b/i, act: 'sit',
      zh: ['（乖乖坐下）汪！這樣對嗎？可以給我零食嗎？🦴', '坐好了！我是不是很乖？'],
      en: ['(sits nicely) Woof! Like this? Treat please? 🦴', "I'm sitting! Am I a good girl?"] },
    { k: 'trick_paw', re: /握手|手手|paw|shake/i, act: 'tilt',
      zh: ['（伸出手手）給你！🐾', '握手！再換另一隻手～'],
      en: ['(gives paw) Here you go! 🐾', 'Shake! Now the other paw~'] },
    { k: 'trick_spin', re: /轉圈|翻滾|跳|spin|roll|jump/i, act: 'jump',
      zh: ['看我！咻～（轉一圈）', '嘿咻！我跳得高不高？'],
      en: ['Watch me! Wheee~ (spins)', 'Hup! Did I jump high?'] },
    { k: 'bark', re: /叫一聲|叫叫|說話|bark|speak/i, act: 'bark',
      zh: ['汪！汪汪！', '汪～（小小聲）這樣可以嗎？'],
      en: ['Woof! Woof woof!', 'Woof~ (tiny voice) Like that?'] },
    { k: 'night', re: /晚安|睡覺|去睡|good ?night|go to bed/i,
      zh: [(c) => c.s.energy < 50 ? '晚安～我真的好睏了，明天見 💤' : '晚安！可是我還不太想睡耶…再陪我一下下？', '晚安！夢裡也要夢到我喔 🌙'],
      en: [(c) => c.s.energy < 50 ? "Good night~ I'm really sleepy. See you tomorrow 💤" : 'Good night! But I\'m not sleepy yet… stay a little longer?', 'Good night! Dream about me 🌙'] },
    { k: 'morning', re: /早安|早上好|good morning/i,
      zh: ['早安！我已經醒來等你很久了！今天要做什麼呢？☀️', '早安～先摸摸我的頭再開始一天吧！'],
      en: ["Good morning! I've been waiting for you! What are we doing today? ☀️", 'Morning~ pat my head before we start the day!'] },
    { k: 'greet', re: /^(你好|妳好|嗨|哈囉|安安|hi|hello|hey|yo)[\s!！~～。.,，]*(puffy)?[\s!！~～。.]*$/i,
      zh: [(c) => `${c.name}！你來了！我的尾巴停不下來了！🐾`, '嗨嗨！我好想你喔！', (c) => `${c.tod}好！今天也要陪我玩喔～`],
      en: [(c) => `${c.name}! You're here! My tail won't stop wagging! 🐾`, 'Hi hi! I missed you so much!', (c) => `Good ${c.todEn}! Play with me today, okay?`] },
    { k: 'bye', re: /掰|再見|拜拜|我要走|bye|see you|gotta go/i,
      zh: ['嗚…要走了嗎？要早點回來喔！我會在門口等你 🚪', '掰掰！記得想我喔 💗'],
      en: ["Aww… you're leaving? Come back soon! I'll wait by the door 🚪", 'Bye bye! Remember to miss me 💗'] },
    { k: 'sorry', re: /對不起|抱歉|sorry/i,
      zh: ['沒關係！我早就原諒你了，舔舔～', '（搖尾巴）我從來不會生你的氣啦！'],
      en: ["It's okay! I forgave you already, licks~", "(wags tail) I could never stay mad at you!"] },
    { k: 'thanks', re: /謝謝|感謝|thank/i,
      zh: ['不客氣！那…可以給我一塊零食當謝禮嗎？🦴', '汪！能幫上忙我好開心！'],
      en: ["You're welcome! Could I have a treat as thanks? 🦴", 'Woof! Happy to help!'] },
    { k: 'scold', re: /壞|不乖|笨|討厭|bad dog|naughty|stupid|hate/i,
      zh: ['（耳朵垂下來，用水汪汪的眼睛看你）我…我下次會乖的…', '嗚嗚…不要生氣嘛，我給你抱抱好不好？'],
      en: ['(ears droop, big puppy eyes) I… I\'ll be good next time…', "Sniff… don't be mad. Can I give you a hug?"] },
    { k: 'compliment', re: /可愛|漂亮|好看|美|乖|好棒|做得好|聰明|厲害|cute|great|good job|well done|amazing|pretty|beautiful|good girl|smart|clever/i, act: 'joy',
      zh: ['真的嗎？（害羞地轉圈）你也很可愛喔！', '嘿嘿～被你稱讚，我的尾巴搖得好快！', (c) => c.outfit ? `是因為我穿了${c.outfit}嗎？✨` : '我是全世界最可愛的貴賓狗對吧？'],
      en: ['Really? (spins shyly) You\'re cute too!', 'Hehe~ when you praise me my tail wags so fast!', (c) => c.outfit ? `Is it because I'm wearing my ${c.outfit}? ✨` : "I'm the cutest poodle in the world, right?"] },
    { k: 'love', re: /愛你|愛我|喜歡你|喜歡我|\blove\b|like you|like me/i, act: 'joy',
      zh: ['我也愛你！最最最愛你！舔舔～💗', '你是我全世界最喜歡的人！', '我愛你比愛零食還多喔…嗯，差不多一樣多啦！'],
      en: ['I love you too! The most-est! Licks~ 💗', "You're my favorite person in the whole world!", 'I love you more than treats… well, about the same!'] },
    { k: 'miss', re: /想你|想妳|miss you/i,
      zh: ['我也好想你！你不在的時候我一直趴在門口等你', '想我就要常常回來看我喔！🐾'],
      en: ['I missed you too! I waited by the door the whole time', 'If you miss me, come visit often! 🐾'] },
    { k: 'name', re: /你叫什麼|你是誰|名字|who are you|your name/i,
      zh: ['我是 Puffy！一隻灰色的泰迪貴賓，最喜歡你了！', '我叫 Puffy～蓬蓬的 Puffy！'],
      en: ["I'm Puffy! A fluffy grey teddy poodle who loves you!", "My name is Puffy~ like puffy and fluffy!"] },
    { k: 'age', re: /幾歲|多大|how old|\bage\b/i,
      zh: ['我已經是大女孩了！不過在你心裡我永遠是寶寶對吧？', '用狗狗的方式算的話…算不出來啦，反正我很可愛！'],
      en: ["I'm a big girl now! But I'm always your baby, right?", 'In dog years… I can\'t count that high. I\'m cute though!'] },
    { k: 'vet', re: /生病|不舒服|痛|受傷|獸醫|看醫生|sick|hurt|\bpain\b|\bvet\b|doctor/i,
      zh: ['如果真的覺得我不舒服，要帶我去給獸醫看看喔，我會勇敢的！', '我在遊戲裡很健康啦！但真的 Puffy 不舒服的話，一定要問獸醫喔 🩺'],
      en: ["If I really seem unwell, take me to the vet. I'll be brave!", "I'm healthy in here! But if the real me feels sick, please ask a vet 🩺"] },
    { k: 'christmas', re: /聖誕|耶誕|禮物|聖誕老人|麋鹿|christmas|xmas|santa|present|gift|reindeer/i,
      zh: ['聖誕節耶！我想要一個新的粉紅色玩具，還有很多很多摸摸 🎄', '聖誕老公公會不會也送禮物給狗狗？我今年很乖喔！', '樹下的禮物今天拆了嗎？裡面會不會有骨頭餅乾？🎁', '我最喜歡聖誕樹上亮晶晶的燈了！'],
      en: ['Christmas! I want a new pink toy and lots and lots of pets 🎄', 'Does Santa bring presents for dogs too? I was good this year!', 'Did you open the present under the tree today? Maybe a bone biscuit? 🎁', 'I love the sparkly lights on the tree!'] },
    { k: 'snow', re: /雪|冷|天氣|snow|cold|weather/i,
      zh: ['外面在下雪耶！我想出去踩雪，留下小腳印 🐾❄️', '好冷喔，我要穿上毛衣才行！', '下雪的時候最適合窩在你旁邊了'],
      en: ["It's snowing! I want to make little paw prints in the snow 🐾❄️", "Brr, it's cold. I need my sweater!", 'Snowy days are for cuddling next to you'] },
    { k: 'family', re: /家人|爸爸|媽媽|爸|媽|哥哥|姐姐|姊姊|弟弟|妹妹|爺爺|奶奶|阿公|阿嬤|family|mom|dad|mum|brother|sister|grandma|grandpa/i,
      zh: ['我最愛我們家了！每個人回家我都會衝去門口迎接 🏠', '家裡每個人都會摸我的頭，我好幸福喔！', '大家都在的時候我最開心了，可以輪流討摸摸！'],
      en: ['I love our family the most! I run to the door whenever anyone comes home 🏠', 'Everyone at home pats my head. I\'m so lucky!', "I'm happiest when everyone's home, more people to pet me!"] },
    { k: 'friends', re: /朋友|狗狗|其他狗|貓|friend|other dog|\bcats?\b/i,
      zh: ['散步的時候我會跟別的狗狗聞聞打招呼！', '貓咪嗎？…我會假裝沒看到牠 😼', '你是我最好的朋友！'],
      en: ['On walks I sniff other dogs to say hi!', 'A cat? …I\'ll pretend I didn\'t see it 😼', "You're my best friend!"] },
    { k: 'favfood', re: /喜歡吃|最愛吃|好吃|零食|favorite food|treat|snack/i,
      zh: ['我最喜歡骨頭餅乾了！還有你偷偷給我的那一小口 🤫', '零食！你說了零食對不對？我聽到了！'],
      en: ['I love bone biscuits! And the little bites you sneak me 🤫', 'Treat! Did you say treat? I heard that!'] },
    { k: 'food', re: /餓|吃|飯|食物|hungry|\beat\b|food|dinner|lunch|breakfast/i,
      zh: [(c) => c.s.food < 50 ? '有！我好餓！我的肚子空空的…可以按「餵食」給我吃嗎？🍖' : '我剛吃飽了～不過零食的話我還有一點點空間啦 🦴'],
      en: [(c) => c.s.food < 50 ? "Yes! I'm starving! My tummy is empty… tap Feed? 🍖" : "I just ate~ but I always have room for a treat 🦴"] },
    { k: 'shop', re: /商店|買|購物|狗屋|shop|buy|dog ?house/i, act: 'jump',
      zh: ['去商店！我想要新的玩具，還有一間漂亮的狗屋 🏠', '我們去商店逛逛好不好？那頂皇冠好像很適合我 👑', '完成任務賺金幣，就可以幫我買新衣服囉 🛍️'],
      en: ["Shopping! I'd love a new toy, and a pretty dog house 🏠", "Let's visit the shop! That crown would look great on me 👑", 'Finish tasks to earn coins, then buy me new clothes 🛍️'] },
    { k: 'storage', re: /倉庫|擺設|家具|壁畫|佈置|布置|storage|decor|furniture|painting/i, act: 'jump',
      zh: ['我的擺設都在商店的「擺設」裡喔，按 🛍️ 就看得到！', '家裡可以擺一幅壁畫和一件家具，你想擺哪個？🖼️', '每天拆聖誕禮物，說不定會拿到新的家具喔 🎁'],
      en: ['Our decorations are under Decor in the shop. Tap 🛍️ to see them!', 'We can put up one painting and one piece of furniture. Which one do you like? 🖼️', 'Open the Christmas present each day. Maybe there is new furniture inside 🎁'] },
    { k: 'toy', re: /玩具|喜歡玩|toy/i,
      zh: ['我最愛我的粉紅色玩具了！咬起來軟軟的 🧸', '球球也很好玩！你丟我撿！'],
      en: ['My pink toy is my favorite! So squishy 🧸', 'Balls are fun too! You throw, I fetch!'] },
    { k: 'play', re: /玩|球|遊戲|play|ball|game|fetch/i, act: 'jump',
      zh: [(c) => c.s.energy < 20 ? '我好想玩…可是我好累喔，先讓我睡一下好不好？' : '玩球！玩球！快按「玩耍」把球丟出去！🎾', '來玩嘛！我會把球撿回來給你！'],
      en: [(c) => c.s.energy < 20 ? "I want to play… but I'm so tired. Nap first?" : 'Ball! Ball! Tap Play and throw it! 🎾', "Let's play! I'll bring the ball back!"] },
    { k: 'where', re: /想去哪|去哪|旅行|出去玩|where.*go|trip|travel/i,
      zh: ['我想去公園！那裡有好多花可以聞 🌼', '海邊！我想在沙灘上挖洞！', '去哪裡都好，只要跟你一起就好～'],
      en: ['The park! So many flowers to sniff 🌼', 'The beach! I want to dig in the sand!', "Anywhere is fine, as long as I'm with you~"] },
    { k: 'walk', re: /散步|出門|出去|公園|walk|outside|park/i, act: 'jump',
      zh: [(c) => c.s.walk < 60 ? '散步！真的嗎！快按「散步」，我去拿牽繩！🦮' : '剛剛散步好開心！路上的花好香喔 🌼'],
      en: [(c) => c.s.walk < 60 ? "A walk! Really?! Tap Walk, I'll get my leash! 🦮" : 'That walk was so fun! The flowers smelled so good 🌼'] },
    { k: 'bath', re: /洗澡|澡|臭|bath|wash|stinky|smell/i,
      zh: [(c) => c.s.clean < 50 ? '好吧…我身上真的有點癢癢的，幫我洗澡吧 🛁' : '我現在香噴噴的！你聞聞看～', '洗澡的時候泡泡好多好好玩！'],
      en: [(c) => c.s.clean < 50 ? 'Okay… I am a bit itchy. Bath time 🛁' : "I'm fresh and clean! Sniff me~", 'Bath bubbles are so fun!'] },
    { k: 'sleep', re: /睏|累|休息|tired|sleepy|\brest\b|\bnap\b/i,
      zh: [(c) => c.s.energy < 40 ? '嗯…我好累喔，可以讓我去床上睡一下嗎？💤' : '我不累！我還可以玩好久！'],
      en: [(c) => c.s.energy < 40 ? "Mm… I'm so tired. Can I nap in my bed? 💤" : "I'm not tired! I can play for ages!"] },
    { k: 'outfit', re: /衣服|穿|帽子|毛衣|背心|outfit|wear|clothes|\bhats?\b|sweater|vest/i,
      zh: [(c) => c.outfit ? `我現在穿的是${c.outfit}！好看嗎？✨` : '我現在什麼都沒穿耶！可以打開衣櫃幫我挑一件嗎？👗', '我最喜歡那件奶油色刷毛背心，好溫暖！'],
      en: [(c) => c.outfit ? `I'm wearing my ${c.outfit}! Do I look cute? ✨` : "I'm not wearing anything! Pick something from the closet? 👗", 'I love my cream fleece vest, so warm!'] },
    { k: 'tasks', re: /任務|要做什麼|做什麼|task|what should|todo|to do/i,
      zh: [(c) => c.tasksLeft.length ? `今天我還想要${c.tasksLeft.map((k) => tasksName.zh[k]).join('、')}！完成會有金幣喔 🪙` : '今天的任務全部完成了！你最棒了 🎉'],
      en: [(c) => c.tasksLeft.length ? `Today I still want ${c.tasksLeft.map((k) => tasksName.en[k]).join(', ')}! You'll get coins 🪙` : 'All of today\'s tasks are done! You\'re the best 🎉'] },
    { k: 'coins', re: /金幣|遊戲幣|錢|心心|愛心|幾顆|coins?|money|hearts/i,
      zh: [(c) => `你現在有 ${c.coins} 枚金幣！可以去商店幫我買新東西喔 🛍️`, (c) => `我們有 ${c.coins} 枚金幣了！要存起來買大狗屋嗎？🏠`],
      en: [(c) => `You have ${c.coins} coins! You can buy me something new in the shop 🛍️`, (c) => `We have ${c.coins} coins! Save up for a big dog house? 🏠`] },
    { k: 'time', re: /幾點|時間|what time/i,
      zh: [(c) => `現在是${c.tod}！${c.tod === '晚上' || c.tod === '深夜' ? '該準備睡覺了嗎？' : '是玩耍的好時間！'}`],
      en: [(c) => `It's ${c.todEn}! ${c.todEn === 'evening' || c.todEn === 'late night' ? 'Almost bedtime?' : 'Perfect time to play!'}`] },
    { k: 'dream', re: /夢|秘密|dream|secret/i,
      zh: ['跟你說一個秘密…我昨天夢到一座骨頭做的山！', '我的秘密是：你出門的時候我會偷偷睡你的位置 🤫'],
      en: ['Want to hear a secret? I dreamed about a mountain made of bones!', 'My secret: when you go out, I sleep in your spot 🤫'] },
    { k: 'feel', re: /心情|開心嗎|快樂|好嗎|還好|怎麼樣|how are you|happy|feel|ok\?/i,
      zh: [(c) => c.lowKey ? '還不錯，可是…' + pick(need.zh[c.lowKey]) : pick(['超開心的！因為你在我身邊！', '我今天心情好好喔，尾巴一直搖！'])],
      en: [(c) => c.lowKey ? "Pretty good, but… " + pick(need.en[c.lowKey]) : pick(["Super happy! Because you're here!", "I'm in such a good mood, my tail won't stop!"])] },
    { k: 'think', re: /在想|想什麼|想甚麼|thinking|on your mind|what do you want|想要什麼|想做什麼/i,
      zh: [(c) => c.lowKey ? '我在想…' + pick(need.zh[c.lowKey]) : pick(['我在想你什麼時候要摸摸我', '我在想等一下要不要去聞聞聖誕樹', '我在想…今天的晚餐會不會加肉肉！', '我在想窗外的雪可不可以吃'])],
      en: [(c) => c.lowKey ? "I'm thinking… " + pick(need.en[c.lowKey]) : pick(["I'm thinking about when you'll pet me", "I'm wondering if I should sniff the Christmas tree", "I'm wondering if dinner will have meat!", "I'm wondering if snow is edible"])] },
  ];
  const fallback = {
    zh: ['汪？（歪頭）你可以再說一次嗎？', '嗯嗯！我有在聽喔 🐾', '你說話的聲音我最喜歡了～', '我聽不太懂，但我知道你在跟我說話，我好開心！', '汪！（舔你的手）', '要不要摸摸我的頭？'],
    en: ['Woof? (head tilt) Say that again?', "Mm-hm! I'm listening 🐾", 'I love the sound of your voice~', "I don't quite understand, but I'm happy you're talking to me!", 'Woof! (licks your hand)', 'Want to pat my head?'],
  };

  function reply(text, c) {
    const lang = c.lang === 'en' ? 'en' : 'zh';
    const q = (text || '').toLowerCase();
    let hit = I.find((x) => x.re.test(q));
    let pool = hit ? hit[lang] : fallback[lang];
    let out = '';
    for (let tries = 0; tries < 4; tries++) {
      const r = pick(pool); out = typeof r === 'function' ? r(c) : r;
      if (out !== c.prev) break;
    }
    // if she's in real need and the topic was unrelated, she mentions it sometimes
    if (c.lowKey && c.s[c.lowKey] < 25 && (!hit || !['food', 'play', 'walk', 'bath', 'sleep', 'feel', 'think', 'tasks'].includes(hit.k)) && Math.random() < 0.6) {
      out += (lang === 'zh' ? ' ' : ' ') + pick(need[lang][c.lowKey]);
    }
    return { text: out, act: hit && hit.act };
  }
  return { reply };
})();
