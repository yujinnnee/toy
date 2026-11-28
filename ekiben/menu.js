const meals = [
  {
    id: "sendai", jp: "仙台牛たん弁当", ko: "센다이 규탄 도시락", region: "宮城・仙台", regionKo: "미야기 · 센다이",
    short: "牛たん", price: 1380, shape: "square", ink: "#a74f4d",
    source: ["고바야시 · 아미야키 규탄 도시락", "https://onlineshop.kobayashibento.jp/products/detail/10"],
    food: [
      { label: "보리밥", area: [10, 56, 65, 31], layers: [["barley",12,36,75,50,-7],["barley",11,48,43,34,9]] },
      { label: "숯불에 구운 규탄", area: [15, 13, 72, 43], layers: [["tongue",19,10,64,54,-6],["tongue",28,13,59,53,10]] },
      { label: "꽃당근과 채소 절임", area: [73, 54, 20, 35], layers: [["sendai-pickles",69,57,24,32,-20]] }
    ]
  },
  {
    id: "hokkaido", jp: "北海道海鮮弁当", ko: "홋카이도 해산물 도시락", region: "北海道・苫小牧", regionKo: "홋카이도 · 도마코마이",
    short: "海の幸", price: 1680, shape: "round", ink: "#316e86",
    source: ["카이센 파크 · 북방조개 지라시", "https://kaisen-park.com/menu/"],
    food: [
      { label: "눈꽃게 살이 올라간 초밥", area: [12, 24, 42, 50], layers: [["rice",13,17,75,65,0],["crab",10,24,57,51,-12],["crab",11,35,47,44,19]] },
      { label: "홋카이도 북방조개", area: [53, 16, 31, 34], layers: [["clam",49,9,38,45,-11],["clam",55,18,34,39,18]] },
      { label: "간장에 절인 연어알", area: [54, 51, 31, 31], layers: [["roe",51,46,36,35,7],["roe",60,60,26,26,-17]] }
    ]
  },
  {
    id: "unagi", jp: "浜松うなぎ飯", ko: "하마마쓰 장어 도시락", region: "静岡・浜松", regionKo: "시즈오카 · 하마마쓰",
    short: "うなぎ", price: 1580, shape: "lacquer", ink: "#675268",
    source: ["지쇼테이 · 하마마쓰 장어 도시락", "https://jishowtay.co.jp/2024/03/17/%E8%87%AA%E7%AC%91%E4%BA%AD%E3%81%AE%E3%80%8C%E3%81%86%E3%81%AA%E3%81%8E%E5%BC%81%E5%BD%93%E3%80%8D/"],
    food: [
      { label: "장어 양념밥과 가늘게 썬 지단", area: [10, 63, 63, 24], layers: [["soy-rice",7,11,84,76,0],["egg",11,50,63,35,-3],["egg",10,19,65,33,10]] },
      { label: "간장 소스를 바른 장어구이", area: [10, 12, 79, 52], layers: [["eel",12,15,76,49,-8],["eel",24,32,70,43,6]] },
      { label: "자소 향 채소 절임", area: [72, 66, 19, 23], layers: [["pink-pickles",75,62,18,30,3]] }
    ]
  },
  {
    id: "katsu", jp: "千葉とんかつ弁当", ko: "지바 돈카츠 도시락", region: "千葉", regionKo: "지바",
    short: "とんかつ", price: 1180, shape: "paper", ink: "#9b6740",
    source: ["만요켄 · 지바 돈카츠 도시락", "https://riei-manyoken.jp/menu/582388"],
    food: [
      { label: "소스가 스민 로스 돈카츠", area: [10, 12, 58, 54], layers: [["katsu",7,12,63,61,-10]] },
      { label: "깨를 뿌린 쌀밥", area: [66, 12, 26, 75], layers: [["rice",58,11,35,68,12],["rice",58,30,33,63,-7]] },
      { label: "죽순 조림과 시바즈케", area: [10, 66, 50, 23], layers: [["bamboo",12,63,31,29,-3],["pink-pickles",43,64,17,28,12]] }
    ]
  },
  {
    id: "salmon", jp: "越後 鮭はらこめし", ko: "에치고 연어와 연어알 도시락", region: "新潟・越後", regionKo: "니가타 · 에치고",
    short: "鮭はらこ", price: 1280, shape: "cedar", ink: "#867047",
    source: ["니가타 관광 공식 사이트 · 연어 하라코 도시락", "https://niigata-kankou.or.jp/feature/eki-ben/"],
    food: [
      { label: "잘게 뜯은 연어 구이와 고시히카리", area: [12, 16, 48, 62], layers: [["rice",8,13,82,73,4],["salmon",11,21,56,58,6],["salmon",16,45,42,38,-9]] },
      { label: "미림 간장에 절인 연어알", area: [61, 14, 24, 43], layers: [["roe",60,14,24,42,2],["roe",64,31,20,30,7]] },
      { label: "가늘게 썬 지단과 표고조림", area: [61, 57, 25, 25], layers: [["egg",57,53,26,31,6],["shiitake",73,62,15,26,-18]] }
    ]
  },
  {
    id: "tako", jp: "大阪たこめし", ko: "오사카 타코메시 도시락", region: "大阪・なにわ", regionKo: "오사카 · 나니와",
    short: "たこ飯", price: 1230, shape: "clay", ink: "#a05a48",
    source: ["아와지야 · 아카시 문어밥과 문어 항아리", "https://all.awajiya.co.jp/?pid=147329936"],
    food: [
      { label: "간장에 지은 문어 솥밥", area: [15, 52, 57, 32], layers: [["soy-rice",12,15,76,69,0],["soy-rice",19,40,58,43,13]] },
      { label: "탱글한 문어 조림", area: [13, 15, 58, 38], layers: [["octopus",17,10,54,54,-8],["octopus",17,22,47,54,16]] },
      { label: "유채나물과 표고조림", area: [70, 29, 18, 47], layers: [["greens",67,29,23,46,-17],["shiitake",67,53,22,25,12]] }
    ]
  }
];