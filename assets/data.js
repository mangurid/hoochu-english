/* 후추 잉글리시 — 학습 콘텐츠
   홍박사(초1)·슬이(초3)·엄마 세 프로필의 유닛/레슨/카드 데이터.
   카드의 실제 문장은 두 아이의 전화영어 기록(2026-11-23~12-02)에서 가져온 표현을 중심으로 구성. */

window.HOOCHU_DATA = {
  appName: "후추 잉글리시",
  profiles: [
    {
      id: "hong",
      name: "홍박사",
      emoji: "🐶",
      tag: "초1 · 입문",
      color: "#58cc02",
      intro: "기초 인사부터 차근차근, 한 문장씩",
      openSections: 1,
      sections: [
        { id: "hong-s1", title: "첫걸음", subtitle: "인사와 색깔", unitIds: ["hong-u1", "hong-u2"] },
        { id: "hong-s2", title: "동물과 놀이", subtitle: "동물·할 수 있는 일", unitIds: ["hong-u3", "hong-u4"] },
        { id: "hong-s3", title: "맛있는 하루", subtitle: "음식과 하루 표현", unitIds: ["hong-u5"] }
      ],
      units: [
        {
          id: "hong-u1",
          title: "안녕! 기분이 어때?",
          subtitle: "인사하고 내 기분 말하기",
          color: "#58cc02",
          lessons: [
            {
              id: "hong-u1-l1",
              title: "Hello, I am happy",
              cards: [
                { en: "Hello!", ko: "안녕!", tip: "만날 때 가장 먼저 하는 말이에요." },
                { en: "How are you?", ko: "어떻게 지내?", tip: "기분을 물어보는 말이에요." },
                { en: "I am happy.", ko: "나는 행복해.", tip: "I am + 기분 단어 순서로 말해요." },
                { en: "I am good.", ko: "나는 좋아." },
                { en: "I am sad.", ko: "나는 슬퍼." }
              ]
            },
            {
              id: "hong-u1-l2",
              title: "I am hungry",
              cards: [
                { en: "I am hungry.", ko: "나는 배고파." },
                { en: "I am sleepy.", ko: "나는 졸려." },
                { en: "I am excited.", ko: "나는 신나." },
                { en: "Are you happy?", ko: "너는 행복해?" },
                { en: "Yes, I am.", ko: "응, 그래." }
              ]
            },
            {
              id: "hong-u1-l3",
              title: "How are you today?",
              cards: [
                { en: "How are you today?", ko: "오늘 기분이 어때?" },
                { en: "I am happy today.", ko: "나는 오늘 행복해." },
                { en: "I am not sad.", ko: "나는 슬프지 않아.", tip: "not을 넣으면 반대 뜻이 돼요." },
                { en: "I am fine, thank you.", ko: "나는 괜찮아, 고마워." },
                { en: "See you tomorrow!", ko: "내일 봐!" }
              ]
            }
          ]
        },
        {
          id: "hong-u2",
          title: "무지개 색깔",
          subtitle: "색깔 말하고 좋아하는 색 말하기",
          color: "#1cb0f6",
          lessons: [
            {
              id: "hong-u2-l1",
              title: "red, blue, yellow",
              cards: [
                { en: "It is red.", ko: "빨간색이야." },
                { en: "It is blue.", ko: "파란색이야." },
                { en: "It is yellow.", ko: "노란색이야." },
                { en: "It is green.", ko: "초록색이야." },
                { en: "What color is it?", ko: "무슨 색이야?" }
              ]
            },
            {
              id: "hong-u2-l2",
              title: "My favorite color is yellow",
              cards: [
                { en: "My favorite color is yellow.", ko: "내가 제일 좋아하는 색은 노란색이야.", tip: "My favorite color is + 색깔 순서!" },
                { en: "My favorite color is purple.", ko: "내가 제일 좋아하는 색은 보라색이야." },
                { en: "I like blue.", ko: "나는 파란색을 좋아해." },
                { en: "Do you like green?", ko: "초록색 좋아해?" },
                { en: "Yes, I do.", ko: "응, 좋아해." }
              ]
            },
            {
              id: "hong-u2-l3",
              title: "I don't like black",
              cards: [
                { en: "I don't like black.", ko: "나는 검은색을 싫어해.", tip: "I don't like ~ 는 '나는 ~을 싫어해'예요." },
                { en: "I don't like gray.", ko: "나는 회색을 싫어해." },
                { en: "I like white.", ko: "나는 흰색을 좋아해." },
                { en: "What is your favorite color?", ko: "네가 제일 좋아하는 색은 뭐야?" },
                { en: "My favorite color is sky blue.", ko: "내가 제일 좋아하는 색은 하늘색이야." }
              ]
            }
          ]
        },
        {
          id: "hong-u3",
          title: "동물 친구들",
          subtitle: "동물 이름과 복수형 -s 익히기",
          color: "#ce82ff",
          lessons: [
            {
              id: "hong-u3-l1",
              title: "I like cats",
              cards: [
                { en: "I like cats.", ko: "나는 고양이를 좋아해.", tip: "고양이가 여러 마리면 cats 처럼 -s 를 꼭 붙여요." },
                { en: "I like dogs.", ko: "나는 강아지를 좋아해." },
                { en: "I like rabbits.", ko: "나는 토끼를 좋아해." },
                { en: "Do you like cats?", ko: "고양이 좋아해?" },
                { en: "Yes, I do.", ko: "응, 좋아해." }
              ]
            },
            {
              id: "hong-u3-l2",
              title: "It is cute",
              cards: [
                { en: "It is cute.", ko: "귀여워." },
                { en: "It is scary.", ko: "무서워." },
                { en: "It is big.", ko: "커." },
                { en: "It is small.", ko: "작아." },
                { en: "The cat is cute.", ko: "그 고양이는 귀여워." }
              ]
            },
            {
              id: "hong-u3-l3",
              title: "I don't like bees",
              cards: [
                { en: "I don't like bees.", ko: "나는 벌을 싫어해.", tip: "벌(bee)은 여러 마리라서 bees!" },
                { en: "I don't like snakes.", ko: "나는 뱀을 싫어해." },
                { en: "I like dogs and cats.", ko: "나는 강아지와 고양이를 좋아해." },
                { en: "Do you like bugs?", ko: "벌레 좋아해?" },
                { en: "No, I don't.", ko: "아니, 싫어해." }
              ]
            }
          ]
        },
        {
          id: "hong-u4",
          title: "I can jump!",
          subtitle: "할 수 있는 일 말하기",
          color: "#ff9600",
          lessons: [
            {
              id: "hong-u4-l1",
              title: "I can jump",
              cards: [
                { en: "I can jump.", ko: "나는 점프할 수 있어." },
                { en: "I can run.", ko: "나는 달릴 수 있어." },
                { en: "I can swim.", ko: "나는 수영할 수 있어." },
                { en: "I can dance.", ko: "나는 춤출 수 있어." },
                { en: "Can you swim?", ko: "수영할 수 있어?" }
              ]
            },
            {
              id: "hong-u4-l2",
              title: "Yes, I can",
              cards: [
                { en: "Yes, I can.", ko: "응, 할 수 있어.", tip: "Can you ~? 에는 Yes, I can 으로 답해요. Yes, I do 가 아니에요!" },
                { en: "No, I can't.", ko: "아니, 못 해." },
                { en: "I can't fly.", ko: "나는 날 수 없어." },
                { en: "I can sing.", ko: "나는 노래할 수 있어." },
                { en: "You can do it!", ko: "너는 할 수 있어!" }
              ]
            },
            {
              id: "hong-u4-l3",
              title: "I can jump and run",
              cards: [
                { en: "I can jump and run.", ko: "나는 점프하고 달릴 수 있어." },
                { en: "I can swim and dance.", ko: "나는 수영하고 춤출 수 있어." },
                { en: "I can run fast.", ko: "나는 빨리 달릴 수 있어." },
                { en: "Let's jump together!", ko: "같이 점프하자!" },
                { en: "I can do it.", ko: "나는 할 수 있어." }
              ]
            }
          ]
        },
        {
          id: "hong-u5",
          title: "맛있는 음식",
          subtitle: "음식 말하고 배고플 때 표현하기",
          color: "#58cc02",
          lessons: [
            {
              id: "hong-u5-l1",
              title: "I like apples",
              cards: [
                { en: "I like apples.", ko: "나는 사과를 좋아해.", tip: "사과가 여러 개면 apples 로 -s 를 붙여요." },
                { en: "I like pizza.", ko: "나는 피자를 좋아해." },
                { en: "I like ice cream.", ko: "나는 아이스크림을 좋아해." },
                { en: "I like hamburgers.", ko: "나는 햄버거를 좋아해." },
                { en: "It is yummy.", ko: "맛있어." }
              ]
            },
            {
              id: "hong-u5-l2",
              title: "I don't like tomatoes",
              cards: [
                { en: "I don't like tomatoes.", ko: "나는 토마토를 싫어해." },
                { en: "I don't like carrots.", ko: "나는 당근을 싫어해." },
                { en: "I like watermelon.", ko: "나는 수박을 좋아해." },
                { en: "Do you like ice cream?", ko: "아이스크림 좋아해?" },
                { en: "No, I don't.", ko: "아니, 좋아하지 않아." }
              ]
            },
            {
              id: "hong-u5-l3",
              title: "I am hungry. Let's eat!",
              cards: [
                { en: "I am hungry.", ko: "나는 배고파." },
                { en: "Let's eat!", ko: "먹자!" },
                { en: "I want pizza.", ko: "나는 피자를 먹고 싶어." },
                { en: "Thank you for the food.", ko: "잘 먹겠습니다." },
                { en: "It is delicious.", ko: "맛있어요." }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "seul",
      name: "슬이",
      emoji: "🦊",
      tag: "초3 · 기초 회화",
      color: "#1cb0f6",
      intro: "단답 대신 완전한 문장으로 말하기",
      openSections: 2,
      sections: [
        { id: "seul-s1", title: "기초 다지기", subtitle: "날씨와 내 물건", unitIds: ["seul-u1", "seul-u2"] },
        { id: "seul-s2", title: "문장 늘리기", subtitle: "색깔과 할 수 있는 일", unitIds: ["seul-u3", "seul-u4"] },
        { id: "seul-s3", title: "이유 붙이기", subtitle: "because로 완전한 문장", unitIds: ["seul-u5"] }
      ],
      units: [
        {
          id: "seul-u1",
          title: "How's the Weather?",
          subtitle: "날씨 말하기 · cloudy 와 crowded 구분",
          color: "#1cb0f6",
          lessons: [
            {
              id: "seul-u1-l1",
              title: "It's sunny",
              cards: [
                { en: "It's sunny.", ko: "화창해.", tip: "sunny(화창한)와 funny(웃긴)를 구분해서 말해 봐요." },
                { en: "It's rainy.", ko: "비가 와." },
                { en: "It's windy.", ko: "바람이 불어." },
                { en: "It's hot.", ko: "더워." },
                { en: "How's the weather?", ko: "날씨 어때?" }
              ]
            },
            {
              id: "seul-u1-l2",
              title: "It's cloudy, not crowded",
              cards: [
                { en: "It's cloudy.", ko: "흐려.", tip: "cloudy = 구름 낀(흐린), crowded = 사람이 붐비는. 발음이 비슷해요!" },
                { en: "The street is crowded.", ko: "거리가 붐벼." },
                { en: "It's not sunny.", ko: "화창하지 않아." },
                { en: "It's cold today.", ko: "오늘은 추워." },
                { en: "It's snowy.", ko: "눈이 와." }
              ]
            },
            {
              id: "seul-u1-l3",
              title: "Is it sunny?",
              cards: [
                { en: "Is it sunny?", ko: "화창해?" },
                { en: "Yes, it is.", ko: "응, 그래." },
                { en: "No, it's cloudy.", ko: "아니, 흐려." },
                { en: "It's sunny and warm.", ko: "화창하고 따뜻해." },
                { en: "I like sunny days.", ko: "나는 화창한 날이 좋아." }
              ]
            }
          ]
        },
        {
          id: "seul-u2",
          title: "I Have a Pencil",
          subtitle: "내 물건 말하기 · have 와 do",
          color: "#58cc02",
          lessons: [
            {
              id: "seul-u2-l1",
              title: "I have a pencil",
              cards: [
                { en: "I have a pencil.", ko: "나는 연필이 있어." },
                { en: "I have a book.", ko: "나는 책이 있어." },
                { en: "I have a dog.", ko: "나는 강아지가 있어." },
                { en: "Do you have a pencil?", ko: "연필 있어?" },
                { en: "Yes, I do.", ko: "응, 있어." }
              ]
            },
            {
              id: "seul-u2-l2",
              title: "Do you have a book?",
              cards: [
                { en: "Do you have a book?", ko: "책 있어?" },
                { en: "No, I don't.", ko: "아니, 없어." },
                { en: "I have two pencils.", ko: "나는 연필이 두 개 있어.", tip: "두 개면 pencils 처럼 복수형!" },
                { en: "I don't have a ruler.", ko: "나는 자가 없어." },
                { en: "Here you are.", ko: "여기 있어." }
              ]
            },
            {
              id: "seul-u2-l3",
              title: "I have a big bag",
              cards: [
                { en: "I have a big bag.", ko: "나는 큰 가방이 있어." },
                { en: "My bag is heavy.", ko: "내 가방은 무거워." },
                { en: "I have a yellow pencil case.", ko: "나는 노란 필통이 있어." },
                { en: "Is this your book?", ko: "이거 네 책이야?" },
                { en: "Yes, it's mine.", ko: "응, 내 거야." }
              ]
            }
          ]
        },
        {
          id: "seul-u3",
          title: "What Color Is It?",
          subtitle: "색깔 묻고 답하기 · I'm sky blue 는 틀려요",
          color: "#ce82ff",
          lessons: [
            {
              id: "seul-u3-l1",
              title: "It's sky blue",
              cards: [
                { en: "It's sky blue.", ko: "하늘색이야." },
                { en: "What color is it?", ko: "무슨 색이야?" },
                { en: "It's purple.", ko: "보라색이야." },
                { en: "It's orange.", ko: "주황색이야." },
                { en: "It's pink.", ko: "분홍색이야." }
              ]
            },
            {
              id: "seul-u3-l2",
              title: "I like sky blue",
              cards: [
                { en: "I like sky blue.", ko: "나는 하늘색을 좋아해.", tip: "I'm sky blue 가 아니라 I like sky blue 예요." },
                { en: "My favorite color is green.", ko: "내가 제일 좋아하는 색은 초록색이야." },
                { en: "Do you like pink?", ko: "분홍색 좋아해?" },
                { en: "Yes, I like it.", ko: "응, 좋아해." },
                { en: "It's a nice color.", ko: "좋은 색이야." }
              ]
            },
            {
              id: "seul-u3-l3",
              title: "What colors do you like?",
              cards: [
                { en: "What colors do you like?", ko: "무슨 색을 좋아해?" },
                { en: "I like red and blue.", ko: "나는 빨강과 파랑을 좋아해." },
                { en: "It's black and white.", ko: "검은색과 흰색이야." },
                { en: "The sky is blue.", ko: "하늘이 파래." },
                { en: "The apples are red.", ko: "사과가 빨개.", tip: "사과가 여러 개면 apples, are 로 말해요." }
              ]
            }
          ]
        },
        {
          id: "seul-u4",
          title: "I Can Swim",
          subtitle: "할 수 있는 것 · can 과 can't",
          color: "#ff9600",
          lessons: [
            {
              id: "seul-u4-l1",
              title: "I can swim",
              cards: [
                { en: "I can swim.", ko: "나는 수영할 수 있어." },
                { en: "I can dance.", ko: "나는 춤출 수 있어." },
                { en: "I can cook.", ko: "나는 요리할 수 있어." },
                { en: "Can you swim?", ko: "수영할 수 있어?" },
                { en: "Yes, I can.", ko: "응, 할 수 있어." }
              ]
            },
            {
              id: "seul-u4-l2",
              title: "I can't swim",
              cards: [
                { en: "I can't swim.", ko: "나는 수영 못 해.", tip: "can't 발음이 어려우면 I cannot swim 이라고 해도 돼요." },
                { en: "I cannot play the piano.", ko: "나는 피아노를 못 쳐." },
                { en: "I can jump very high.", ko: "나는 아주 높이 뛸 수 있어." },
                { en: "I love swimming.", ko: "나는 수영하는 걸 정말 좋아해.", tip: "love 뒤에는 swimming 처럼 -ing 를 붙여요." },
                { en: "What can you do?", ko: "너는 뭐 할 수 있어?" }
              ]
            },
            {
              id: "seul-u4-l3",
              title: "Let's play together",
              cards: [
                { en: "Let's play soccer together.", ko: "같이 축구하자." },
                { en: "I can play soccer well.", ko: "나는 축구를 잘해." },
                { en: "I like playing with my friends.", ko: "나는 친구들과 노는 걸 좋아해." },
                { en: "Can you play with me?", ko: "나랑 놀 수 있어?" },
                { en: "Sure, I can.", ko: "그럼, 좋아." }
              ]
            }
          ]
        },
        {
          id: "seul-u5",
          title: "Because It's Fun",
          subtitle: "이유 붙여 완전한 문장 만들기",
          color: "#58cc02",
          lessons: [
            {
              id: "seul-u5-l1",
              title: "I like pizza because it's yummy",
              cards: [
                { en: "I like pizza because it's yummy.", ko: "나는 피자가 맛있어서 좋아해.", tip: "because 뒤에 이유를 붙이면 문장이 길어져요." },
                { en: "I like soccer because it's fun.", ko: "나는 축구가 재미있어서 좋아해." },
                { en: "I like cats because they're cute.", ko: "나는 고양이가 귀여워서 좋아해." },
                { en: "Why do you like it?", ko: "왜 좋아해?" },
                { en: "Because it's fun.", ko: "재미있으니까." }
              ]
            },
            {
              id: "seul-u5-l2",
              title: "I don't like carrots because...",
              cards: [
                { en: "I don't like carrots because they're bitter.", ko: "나는 당근이 써서 싫어해." },
                { en: "I don't like rainy days.", ko: "나는 비 오는 날이 싫어." },
                { en: "I like apples. They are sweet.", ko: "나는 사과를 좋아해. 달아.", tip: "두 문장으로 나눠 말해도 괜찮아요." },
                { en: "Do you like eggplant?", ko: "가지 좋아해?" },
                { en: "No, I don't like it.", ko: "아니, 싫어해." }
              ]
            },
            {
              id: "seul-u5-l3",
              title: "My favorite day",
              cards: [
                { en: "My favorite day is Saturday.", ko: "내가 좋아하는 날은 토요일이야." },
                { en: "I can play all day.", ko: "나는 하루 종일 놀 수 있어." },
                { en: "I go to school at eight.", ko: "나는 8시에 학교에 가." },
                { en: "What do you do on the weekend?", ko: "주말에 뭐 해?" },
                { en: "I play with my friends.", ko: "나는 친구들과 놀아." }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "mom",
      name: "엄마",
      emoji: "👩",
      tag: "성인 · 실전 회화",
      color: "#ce82ff",
      intro: "카페·길·호텔, 그리고 아이와 쓰는 한마디",
      openSections: 3,
      sections: [
        { id: "mom-s1", title: "일상 회화", subtitle: "아이와 쓰는 영어 · 카페", unitIds: ["mom-u4", "mom-u1"] },
        { id: "mom-s2", title: "여행 회화", subtitle: "길 묻기 · 호텔 체크인", unitIds: ["mom-u2", "mom-u3"] },
        { id: "mom-s3", title: "실전 뉘앙스", subtitle: "부드러운 표현과 대화 이어가기", unitIds: ["mom-u5"] }
      ],
      units: [
        {
          id: "mom-u1",
          title: "카페에서 주문하기",
          subtitle: "커피 주문부터 포장까지",
          color: "#ff9600",
          lessons: [
            {
              id: "mom-u1-l1",
              title: "I'd like a latte, please",
              cards: [
                { en: "I'd like a latte, please.", ko: "라떼 하나 주세요.", tip: "I want 보다 I'd like 가 훨씬 공손해요." },
                { en: "Can I get an iced Americano?", ko: "아이스 아메리카노 하나 주실 수 있나요?" },
                { en: "One cappuccino, please.", ko: "카푸치노 하나 주세요." },
                { en: "Do you have decaf?", ko: "디카페인 있나요?" },
                { en: "For here, please.", ko: "먹고 갈게요." }
              ]
            },
            {
              id: "mom-u1-l2",
              title: "For here or to go?",
              cards: [
                { en: "For here or to go?", ko: "드시고 가세요, 포장이세요?" },
                { en: "To go, please.", ko: "포장이요." },
                { en: "Can I have a glass of water?", ko: "물 한 잔 주시겠어요?" },
                { en: "Could I get extra ice?", ko: "얼음 더 넣어 주실 수 있나요?" },
                { en: "That's all, thank you.", ko: "그게 다예요, 감사합니다." }
              ]
            },
            {
              id: "mom-u1-l3",
              title: "카페에서 문제가 생겼을 때",
              cards: [
                { en: "I think this is the wrong order.", ko: "이건 제 주문이 아닌 것 같아요." },
                { en: "Sorry, could you say that again?", ko: "죄송한데 다시 한 번 말씀해 주시겠어요?" },
                { en: "Can I get a receipt?", ko: "영수증 받을 수 있을까요?" },
                { en: "Is there a restroom here?", ko: "여기 화장실 있나요?" },
                { en: "Thanks, have a nice day!", ko: "감사합니다, 좋은 하루 보내세요!" }
              ]
            }
          ]
        },
        {
          id: "mom-u2",
          title: "길 묻기",
          subtitle: "역·버스·길을 잃었을 때",
          color: "#1cb0f6",
          lessons: [
            {
              id: "mom-u2-l1",
              title: "Excuse me, how do I get to...?",
              cards: [
                { en: "Excuse me, how do I get to the station?", ko: "실례합니다, 역에 어떻게 가나요?" },
                { en: "Is it far from here?", ko: "여기서 먼가요?" },
                { en: "It's about five minutes on foot.", ko: "걸어서 5분쯤 걸려요." },
                { en: "Turn left at the corner.", ko: "모퉁이에서 왼쪽으로 도세요." },
                { en: "Go straight for two blocks.", ko: "두 블록 직진하세요." }
              ]
            },
            {
              id: "mom-u2-l2",
              title: "지하철과 버스",
              cards: [
                { en: "Which line goes to City Hall?", ko: "시청역은 몇 호선이에요?" },
                { en: "Take line 2 and transfer at Sadang.", ko: "2호선 타고 사당에서 갈아타세요." },
                { en: "Where is the bus stop?", ko: "버스 정류장이 어디예요?" },
                { en: "Does this bus go downtown?", ko: "이 버스 시내 가나요?" },
                { en: "How much is the fare?", ko: "요금이 얼마예요?" }
              ]
            },
            {
              id: "mom-u2-l3",
              title: "길을 잃었을 때",
              cards: [
                { en: "I'm lost. Can you help me?", ko: "길을 잃었어요. 도와주실 수 있나요?" },
                { en: "Could you show me on the map?", ko: "지도에서 보여 주시겠어요?" },
                { en: "I'm looking for this address.", ko: "이 주소를 찾고 있어요." },
                { en: "Is it within walking distance?", ko: "걸어갈 수 있는 거리인가요?" },
                { en: "Thank you so much for your help.", ko: "도와주셔서 정말 감사합니다." }
              ]
            }
          ]
        },
        {
          id: "mom-u3",
          title: "호텔 체크인",
          subtitle: "예약 확인부터 체크아웃까지",
          color: "#ce82ff",
          lessons: [
            {
              id: "mom-u3-l1",
              title: "I have a reservation",
              cards: [
                { en: "I have a reservation under Kim.", ko: "김으로 예약했어요." },
                { en: "I'd like to check in, please.", ko: "체크인하고 싶어요." },
                { en: "Here is my passport.", ko: "여기 제 여권이요." },
                { en: "Is breakfast included?", ko: "조식이 포함인가요?" },
                { en: "What time is check-out?", ko: "체크아웃은 몇 시예요?" }
              ]
            },
            {
              id: "mom-u3-l2",
              title: "호텔에서 부탁하기",
              cards: [
                { en: "Could I get a late check-out?", ko: "늦게 체크아웃할 수 있을까요?" },
                { en: "Could you keep my luggage?", ko: "제 짐을 맡아 주실 수 있나요?" },
                { en: "The air conditioner isn't working.", ko: "에어컨이 작동하지 않아요." },
                { en: "Can I get extra towels?", ko: "수건을 더 받을 수 있을까요?" },
                { en: "What's the Wi-Fi password?", ko: "와이파이 비밀번호가 뭐예요?" }
              ]
            },
            {
              id: "mom-u3-l3",
              title: "체크아웃과 문제 해결",
              cards: [
                { en: "I'd like to check out.", ko: "체크아웃하고 싶어요." },
                { en: "Could you call a taxi for me?", ko: "택시를 불러 주시겠어요?" },
                { en: "I think there's a mistake on the bill.", ko: "계산서에 착오가 있는 것 같아요." },
                { en: "Everything was great, thank you.", ko: "모두 좋았어요, 감사합니다." },
                { en: "Could I have a receipt?", ko: "영수증 받을 수 있을까요?" }
              ]
            }
          ]
        },
        {
          id: "mom-u4",
          title: "아이와 쓰는 영어",
          subtitle: "아침부터 잘 시간까지 한마디",
          color: "#58cc02",
          lessons: [
            {
              id: "mom-u4-l1",
              title: "아침 루틴",
              cards: [
                { en: "Let's put on your shoes.", ko: "신발 신자." },
                { en: "Time to brush your teeth.", ko: "양치할 시간이야." },
                { en: "Do you want a snack?", ko: "간식 먹을래?" },
                { en: "Hurry up, we're late!", ko: "서둘러, 늦었어!" },
                { en: "Good job!", ko: "잘했어!" }
              ]
            },
            {
              id: "mom-u4-l2",
              title: "칭찬하고 달래기",
              cards: [
                { en: "You did a great job.", ko: "정말 잘했어." },
                { en: "It's okay, take your time.", ko: "괜찮아, 천천히 해." },
                { en: "Let's try one more time.", ko: "한 번 더 해 보자." },
                { en: "I'm proud of you.", ko: "네가 자랑스러워." },
                { en: "Don't worry, I'm here.", ko: "걱정 마, 내가 있잖아." }
              ]
            },
            {
              id: "mom-u4-l3",
              title: "함께 하는 저녁",
              cards: [
                { en: "What happened at school today?", ko: "오늘 학교에서 무슨 일 있었어?" },
                { en: "Let's read a book together.", ko: "같이 책 읽자." },
                { en: "Turn off the tablet, please.", ko: "태블릿 꺼 줘." },
                { en: "It's time for bed.", ko: "잘 시간이야." },
                { en: "Good night, sleep tight.", ko: "잘 자." }
              ]
            }
          ]
        },
        {
          id: "mom-u5",
          title: "실전 뉘앙스",
          subtitle: "부드러운 거절과 대화 이어 가기",
          color: "#ce82ff",
          lessons: [
            {
              id: "mom-u5-l1",
              title: "부드럽게 거절하고 정중하게 묻기",
              cards: [
                { en: "I'm good, thanks.", ko: "괜찮아요, 고마워요.", tip: "No, thanks 보다 부드러운 거절이에요." },
                { en: "I'd rather not, if that's okay.", ko: "가능하면 사양할게요." },
                { en: "Would you mind if I opened the window?", ko: "창문을 열어도 괜찮을까요?" },
                { en: "Could you do me a favor?", ko: "부탁 하나 들어줄 수 있어요?" },
                { en: "No worries at all.", ko: "전혀 괜찮아요." }
              ]
            },
            {
              id: "mom-u5-l2",
              title: "대화를 이어 가는 표현",
              cards: [
                { en: "That makes sense.", ko: "그렇구나, 이해돼." },
                { en: "Actually, I'm not sure.", ko: "사실 잘 모르겠어요." },
                { en: "Sounds good to me.", ko: "좋아요." },
                { en: "By the way, how was your trip?", ko: "그런데 여행은 어땠어요?" },
                { en: "I see what you mean.", ko: "무슨 말인지 알겠어요." }
              ]
            },
            {
              id: "mom-u5-l3",
              title: "여행지에서 한마디",
              cards: [
                { en: "Could I take a picture here?", ko: "여기서 사진 찍어도 되나요?" },
                { en: "Do you take credit cards?", ko: "카드 되나요?" },
                { en: "Is it okay if I sit here?", ko: "여기 앉아도 될까요?" },
                { en: "This is delicious!", ko: "이거 정말 맛있어요!" },
                { en: "I'll be right back.", ko: "금방 올게요." }
              ]
            }
          ]
        }
      ]
    }
  ]
};

/* ============================================================
   2026-12 업그레이드 — 캐릭터 · 코스튬 · 월간 파티 · 일일 보상 · 그림 단어 · 문장 패턴
   (듀오링고 스크린샷 IMG_7058·7060·7061·7062·7067·7068 참고)
   ============================================================ */
(function () {
  const D = window.HOOCHU_DATA;

  /* 화면에 나오는 친구들: 프로필별 대화 상대 캐릭터 */
  D.chars = {
    dog: { name: "콩이", kind: "dog" },
    fox: { name: "레아", kind: "fox" },
    human: { name: "제니", kind: "human" },
    owl: { name: "후추", kind: "owl" }
  };
  D.profileChar = { hong: "dog", seul: "fox", mom: "human" };

  /* 코스튬 수트: 파티 로드맵에서 하루씩 받아 아바타에게 입혀요 */
  D.costumes = [
    { id: "monster", name: "몬스터볼 수트", suit: "#e8423f", trim: "#ffffff", hat: "⚡", badge: "★" },
    { id: "farape", name: "페라페 수트", suit: "#2fb7c9", trim: "#ffd23f", hat: "🐦", badge: "♪" },
    { id: "ninja", name: "닌자 수트", suit: "#2e3b46", trim: "#9be34a", hat: "🥷", badge: "忍" },
    { id: "santa", name: "산타 수트", suit: "#d92b2b", trim: "#ffffff", hat: "🎅", badge: "★" },
    { id: "space", name: "우주비행사 수트", suit: "#ce82ff", trim: "#e9f4ff", hat: "🚀", badge: "✦" }
  ];

  /* 2×2 그림 카드에 쓸 단어 (art 키는 app.js 그림 상자와 연결) */
  D.pictures = [
    { en: "bag", ko: "가방", art: "bag" },
    { en: "red", ko: "빨간색", art: "red" },
    { en: "skirt", ko: "치마", art: "skirt" },
    { en: "green", ko: "초록색", art: "green" },
    { en: "apple", ko: "사과", art: "apple" },
    { en: "cat", ko: "고양이", art: "cat" },
    { en: "dog", ko: "강아지", art: "dog" },
    { en: "book", ko: "책", art: "book" },
    { en: "pencil", ko: "연필", art: "pencil" },
    { en: "pizza", ko: "피자", art: "pizza" },
    { en: "sun", ko: "해", art: "sun" },
    { en: "cloud", ko: "구름", art: "cloud" },
    { en: "ball", ko: "공", art: "ball" },
    { en: "hat", ko: "모자", art: "hat" },
    { en: "shoes", ko: "신발", art: "shoes" },
    { en: "water", ko: "물", art: "water" },
    { en: "ice cream", ko: "아이스크림", art: "icecream" },
    { en: "tree", ko: "나무", art: "tree" },
    { en: "car", ko: "자동차", art: "car" },
    { en: "house", ko: "집", art: "house" },
    { en: "store", ko: "가게", art: "store" }
  ];

  /* 3줄 빈칸 '새로운 패턴' 문제 */
  D.patterns = [
    {
      id: "color-clothes", unit: "옷과 색깔",
      rows: [
        { pre: "This jacket is ", kw: "green", post: "." },
        { pre: "I like ", kw: "that green", post: " jacket." },
        { pre: "I like ", post: " hat." }
      ],
      options: ["white", "that white"], answer: "that white",
      tip: "색깔 말은 명사 바로 앞에 와요. that green hat 처럼 [that + 색 + 물건] 순서예요."
    },
    {
      id: "color-ball", unit: "색깔",
      rows: [
        { pre: "The ball is ", kw: "red", post: "." },
        { pre: "I like ", kw: "that red", post: " ball." },
        { pre: "I want ", post: " bag." }
      ],
      options: ["that red", "this reds"], answer: "that red",
      tip: "this 는 가까이, that 은 조금 멀리 있는 것을 가리켜요."
    },
    {
      id: "plural", unit: "복수형",
      rows: [
        { pre: "I like ", kw: "cats", post: "." },
        { pre: "I like ", kw: "these cute", post: " cats." },
        { pre: "I like ", post: " dogs." }
      ],
      options: ["these cute", "this cute"], answer: "these cute",
      tip: "여러 마리면 these, 한 마리면 this 예요."
    },
    {
      id: "want", unit: "음식",
      rows: [
        { pre: "I want ", kw: "pizza", post: "." },
        { pre: "I want ", kw: "that big", post: " pizza." },
        { pre: "I want ", post: " apple." }
      ],
      options: ["that big", "those big"], answer: "that big",
      tip: "한 개면 that big apple, 여러 개면 those big apples 예요."
    },
    {
      id: "weather", unit: "날씨",
      rows: [
        { pre: "It is ", kw: "sunny", post: "." },
        { pre: "It is ", kw: "sunny and warm", post: " today." },
        { pre: "It is ", post: " and warm today." }
      ],
      options: ["cloudy", "clouds"], answer: "cloudy",
      tip: "날씨는 It is + 형용사 로 말해요. cloud 는 명사, cloudy 가 날씨 말이에요."
    },
    {
      id: "can", unit: "할 수 있는 일",
      rows: [
        { pre: "I can ", kw: "swim", post: "." },
        { pre: "I can swim ", kw: "very well", post: "." },
        { pre: "I can ", post: " very well." }
      ],
      options: ["dance", "dancing"], answer: "dance",
      tip: "can 뒤에는 동사 원형이 와요. dancing 이 아니라 dance!"
    },
    {
      id: "because", unit: "이유 말하기",
      rows: [
        { pre: "I like ", kw: "pizza", post: "." },
        { pre: "I like pizza ", kw: "because", post: " it's yummy." },
        { pre: "I like soccer ", post: " it's fun." }
      ],
      options: ["because", "but"], answer: "because",
      tip: "이유를 붙일 때는 because, 반대되는 말을 이을 때는 but 이에요."
    },
    {
      id: "feel", unit: "기분",
      rows: [
        { pre: "I am ", kw: "happy", post: "." },
        { pre: "I am happy ", kw: "today", post: "." },
        { pre: "I am ", post: " today." }
      ],
      options: ["sleepy", "sleep"], answer: "sleepy",
      tip: "기분은 I am + 형용사. sleep 은 동사라서 I am sleep 이라고 하지 않아요."
    }
  ];

  /* 월간 이벤트 로드맵 (맵 왼쪽 '12월 파티 · 27일' 배지) */
  D.party = {
    key: "2026-12",
    month: 12,
    day: 27,
    startDay: 1,
    title: "후추의 12월 파티",
    days: [
      { day: 1, type: "costume", name: "몬스터볼 수트", costume: "monster" },
      { day: 2, type: "gems", amount: 20, name: "보석 20개" },
      { day: 3, type: "costume", name: "페라페 수트", costume: "farape" },
      { day: 4, type: "chest", tier: "rare", name: "희귀 보상", gems: 25 },
      { day: 5, type: "costume", name: "닌자 수트", costume: "ninja" },
      { day: 6, type: "chest", tier: "epic", name: "역대급 보상", gems: 35 },
      { day: 7, type: "costume", name: "산타 수트", costume: "santa" },
      { day: 8, type: "costume", name: "우주비행사 수트", costume: "space" }
    ]
  };


  /* 그림 보고 문장 완성 ('문장을 완성하세요') */
  D.picSentences = [
    { art: "jacket", before: "How much is that green", answer: "jacket", after: "?", options: ["pet", "house", "doctor"] },
    { art: "bag", before: "This is my new", answer: "bag", after: ".", options: ["book", "sun", "water"] },
    { art: "hat", before: "I like that", answer: "hat", after: ".", options: ["cat", "car", "house"] },
    { art: "skirt", before: "Her", answer: "skirt", after: " is blue.", options: ["apple", "tree", "ball"] },
    { art: "apple", before: "I want a red", answer: "apple", after: ".", options: ["pizza", "book", "cloud"] },
    { art: "pizza", before: "Let's eat", answer: "pizza", after: " together.", options: ["water", "shoes", "tree"] },
    { art: "book", before: "I read a", answer: "book", after: " every day.", options: ["hat", "dog", "car"] },
    { art: "shoes", before: "Put on your", answer: "shoes", after: ".", options: ["sun", "pizza", "cat"] },
    { art: "water", before: "Can I have a glass of", answer: "water", after: "?", options: ["ball", "book", "tree"] },
    { art: "cat", before: "The", answer: "cat", after: " is sleeping.", options: ["house", "apple", "car"] }
  ];

  /* 일일 보상 타임라인 (보라색 '받기' 보물상자 배지) */
  D.daily = [
    { day: 1, type: "gems", amount: 10, name: "보석 10개" },
    { day: 2, type: "chest", tier: "epic", gems: 30, name: "역대급 보상" },
    { day: 3, type: "gems", amount: 20, name: "보석 20개" },
    { day: 4, type: "chest", tier: "rare", gems: 25, name: "희귀 보상" },
    { day: 5, type: "boost", amount: 10, name: "XP 부스트" },
    { day: 6, type: "gems", amount: 30, name: "보석 30개" },
    { day: 7, type: "chest", tier: "mega", gems: 50, name: "메가 보상" }
  ];
})();
