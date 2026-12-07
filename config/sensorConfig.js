module.exports = {
  HASH_KEY: process.env.HASH_KEY || '75597298595310529218112835277866',
  RECEIVER_TO: process.env.RECEIVER_TO || "yhlohna@choheung.co.kr",
  // 쉼표(,) 구분자로 수정 완료
  RECEIVER_CC: process.env.RECEIVER_CC || "joker@choheung.co.kr, ohdonga@choheung.co.kr, moonflair@choheung.co.kr, hojin3131@choheung.co.kr, sh_yoon001@choheung.co.kr, su25@choheung.co.kr, yoonsook.ko@choheung.co.kr, iopen009@choheung.co.kr",
  FETCH_INTERVAL_MS: 5 * 60 * 1000, // 5분

  JOA_CONFIG: {
    id: process.env.JOA_ID || '01095052917',
    pw: process.env.JOA_PW || '5646',
    isLoggedIn: false
  },

  SENSOR_CONFIG: {
    '스마트온도계': { name: '공무팀', zone: '야외 현장', type: 'HEAT', min: -18.0, max: 38.0, sensorId: '6281-7088'},
    '13room':       { name: '야외외부', zone: '야외 현장', type: 'HEAT', min: -18.0, max: 38.0, sensorId: '8629-9794'},
    '2team1':       { name: '쿠커실', zone: '현장 온열', type: 'HEAT', min: -18.0, max: 38.0, sensorId: '7244-3574'},
    '2team':        { name: '유화솥', zone: '현장 온열', type: 'HEAT', min: -18.0, max: 38.0, sensorId: '4289-4748'},
    '1팀외박스실':    { name: '1팀박스실', zone: '현장 온열', type: 'PROD1', min: -18.0, max: 38.0, sensorId: '8555-3600' },
    '슈레드실1,2라인': { name: '슈레드 1,2', zone: '현장 온열', type: 'PROD1', min: -18.0, max: 38.0, sensorId: '7084-4013', channel: 1 },
    '슈레드실3라인':   { name: '슈레드 3', zone: '현장 온열', type: 'PROD1', min: -18.0, max: 38.0, sensorId: '7084-4013', channel: 2 },
    '준비실':   { name: '준비실', zone: '현장 온열', type: 'PROD1', min: -18.0, max: 38.0, sensorId: '6893-9395'},
    '기계실':   { name: '예비품창고', zone: '현장 온열', type: 'PROD1', min: -18.0, max: 38.0, sensorId: '3854-3384'},
    'IQF':   { name: 'IQF실', zone: '현장 온열', type: 'PROD2', min: -18.0, max: 38.0, sensorId: '4283-7378'},
    '2팀천장':      { name: '2팀천장', zone: '현장 온열', type: 'PROD2', min: -18.0, max: 38.0, sensorId: '5704-7896' },
    '골드포장실':    { name: '골드포장실', zone: '현장 온열', type: 'PROD2', min: -18.0, max: 38.0, sensorId: '9318-2714' },
    '원료보관실':    { name: '원료보관실', zone: '현장 온열', type: 'PROD2', min: -18.0, max: 38.0, sensorId: '3848-8683', channel: 1 },
    '소분계량실':    { name: '소분계량실', zone: '현장 온열', type: 'PROD2', min: -18.0, max: 38.0, sensorId: '3848-8683', channel: 2 },
    '10번창고':     { name: '냉동창고1(10)', zone: '10번창고', type: 'FREEZING', min: -25.0, max: -12.0, sensorId: '9751-1833', channel: 2},
    '11번창고':     { name: '냉동창고2(11)', zone: '11번창고', type: 'FREEZING', min: -25.0, max: -12.0, sensorId: '9751-1833', channel: 1, offset: -1.0 },
    '스마트센서':   { name: '냉동창고3(12)', zone: '12번창고', type: 'FREEZING', min: -25.0, max: -5.0, sensorId: '8433-5905', channel: 1 },
    '2채널':       { name: '냉장창고1(13)', zone: '13번창고', type: 'COOLING', min: 0.0, max: 5.0, sensorId: '8433-5905', channel: 2 },
    '14번창고':     { name: '냉동창고5(14)', zone: '14번창고', type: 'FREEZING', min: -25.0, max: -12.0, sensorId: '4595-1501', channel: 1 },
    '15번창고':     { name: '냉장창고4(15)', zone: '15번창고', type: 'COOLING', min: -1.0, max: 5.0, sensorId: '4595-1501', channel: 2 },
    'B동 냉동':     { name: '냉동창고4(B)', zone: 'B동냉동', type: 'FREEZING', min: -25.0, max: -12.0, sensorId: '8405-9325' },
    'B동 냉장1':    { name: '냉장창고2(B1)', zone: 'B동냉장1', type: 'COOLING', min: 0.0, max: 5.0, sensorId: '2830-9035', channel: 1 },
    'B동 냉장2':    { name: '냉장창고3(B2)', zone: 'B동냉장2', type: 'COOLING', min: 0.0, max: 5.0, sensorId: '2830-9035', channel: 2 },
    'joa_co2':      { name: '탄산 고압용기', zone: '가스 저장소', type: 'GAS' },
    'joa_n2':       { name: '질소 고압용기', zone: '가스 저장소', type: 'GAS' },
    'joa_lpg_1':    { name: '본델메인-A(E1)', zone: '가스 저장소', type: 'GAS' },
    'joa_lpg_2':    { name: '본델메인-B(E1)', zone: '가스 저장소', type: 'GAS' },
    'joa_lpg_3':    { name: '본델기숙사(E1)', zone: '가스 저장소', type: 'GAS' }
  }
};