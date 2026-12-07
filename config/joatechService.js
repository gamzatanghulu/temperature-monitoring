const puppeteer = require('puppeteer');
const { JOA_CONFIG } = require('./sensorConfig');

async function fetchJoatechGasData() {
  let browser = null;

  try {
    console.log('시작');

    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--ignore-certificate-errors'
      ]
    });

    const page = await browser.newPage();
    page.setDefaultTimeout(30000);

    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // 1. 로그인
    console.log('로그인시도');
    await page.goto('https://www.joatech.co.kr/login', { waitUntil: 'networkidle2' });

    if (page.url().includes('/login')) {
      console.log('로그인');
      await page.waitForSelector('input[name="userid"]', { visible: true, timeout: 10000 });
      await page.waitForSelector('input[name="password"]', { visible: true, timeout: 10000 });

      await page.type('input[name="userid"]', JOA_CONFIG.id, { delay: 50 });
      await page.type('input[name="password"]', JOA_CONFIG.pw, { delay: 50 });

      await Promise.all([
        page.click('button[type="submit"], input[type="submit"]'),
        page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {})
      ]);

      console.log('완료 사이트이동', page.url());
    }

    // 2. 모니터링 페이지 (LN2, LCO2)
    console.log('모니터링 페이지 이동');
    await page.goto('https://www.joatech.co.kr/GAS_EYE/0/highpressuretank/monitoring?filter=total', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log('LN2 / LCO2 데이터 가져오는 중');
    const tankParsedData = await page.evaluate(() => {
      const parseValue = (text, regex) => {
        const match = text.match(regex);
        return match ? match[1] : null;
      };

      const result = {
        n2: { weight: null, max_weight: 5000, percent: null, pressure: null, status: 'NORMAL' },
        co2: { weight: null, max_weight: 5000, percent: null, pressure: null, status: 'NORMAL' }
      };

      const cards = document.querySelectorAll('div, section');

      cards.forEach(card => {
        const text = card.innerText;
        if (!text) return;

        const isN2 = (text.includes('LN2') || text.includes('질소')) && !text.includes('LCO2');
        const isCO2 = (text.includes('LCO2') || text.includes('탄산')) && !text.includes('LN2');
        const target = isN2 ? result.n2 : isCO2 ? result.co2 : null;

        if (target) {
          if (target.percent === null) {
            const pct = parseValue(text, /(\d+)\s*%/);
            if (pct) target.percent = parseInt(pct, 10);
          }
          if (target.weight === null) {
            const weight = parseValue(text, /([\d,]+)\s*kg/i);
            if (weight) target.weight = parseInt(weight.replace(/,/g, ''), 10);
          }
          if (target.pressure === null) {
            const press = parseValue(text, /([\d.]+)\s*bar/i);
            if (press) target.pressure = parseFloat(press);
          }
        }
      });

      return result;
    });

    // 3. LPG 페이지 (customermanagement)
    console.log('LPG 페이지 이동');
    await page.goto('https://www.joatech.co.kr/GAS_EYE/0/customermanagement/customermanagement', {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log('LPG 데이터 가져오는 중');
    const lpgResult = await page.evaluate(() => {
      // 일반 table 행과 그리드([role="row"]) 행을 모두 탐색
      let rows = Array.from(document.querySelectorAll('table tbody tr'));
      if (rows.length === 0) {
        rows = Array.from(document.querySelectorAll('[role="row"]')).filter(
          r => !r.querySelector('[role="columnheader"]')
        );
      }

      const items = [];
      const rowSamples = [];

      rows.forEach((row, idx) => {
        const cellEls = Array.from(row.querySelectorAll('td, [role="gridcell"]'));
        const rowText = (row.innerText || '').replace(/\s+/g, ' ').trim();
        if (!rowText) return;

        if (idx < 10) {
          rowSamples.push(rowText.slice(0, 120));
        }

        const isLpg =
          (rowText.includes('본델') || rowText.includes('(E1)')) &&
          !rowText.includes('LN2') &&
          !rowText.includes('LCO2');

        if (!isLpg) return;

        // 행 텍스트에서 '숫자 %' 패턴 추출 (예: 74 %, 81 %, 55 %)
        const pctMatch = rowText.match(/(\d+(?:\.\d+)?)\s*%/);
        const percent = pctMatch ? parseFloat(pctMatch[1]) : null;

        const nameFromCells = cellEls
          .map(c => (c.innerText || '').trim())
          .find(t => t.includes('본델') || t.includes('(E1)'));

        items.push({
          name: nameFromCells || rowText,
          percent
        });
      });

      return {
        items,
        rowCount: rows.length,
        rowSamples
      };
    });

    console.log('LN2/LCO2 데이터:', JSON.stringify(tankParsedData, null, 2));
    console.log('LPG 행 개수:', lpgResult.rowCount);
    console.log('LPG 파싱 목록:', JSON.stringify(lpgResult.items, null, 2));

    if (lpgResult.items.length === 0) {
      console.log('LPG 행 미검출 - 상위 행 샘플:', JSON.stringify(lpgResult.rowSamples, null, 2));
    }

    const LPG_MAX_WEIGHT = 2900;
    const lpgParsedList = lpgResult.items;

    const findTankPercent = (keywords) => {
      const matched = lpgParsedList.find(item =>
        keywords.some(kw => item.name.includes(kw))
      );
      return matched?.percent ?? null;
    };

    const buildLpgTank = (percent) => {
      if (percent === null || percent === undefined) {
        return {
          weight: null,
          max_weight: LPG_MAX_WEIGHT,
          percent: null,
          status: 'NO_DATA'
        };
      }
      return {
        weight: Math.round((LPG_MAX_WEIGHT * percent) / 100),
        max_weight: LPG_MAX_WEIGHT,
        percent,
        status: 'NORMAL'
      };
    };

    const finalData = {
      joa_co2: {
        weight: tankParsedData.co2.weight,
        max_weight: 5000,
        percent: tankParsedData.co2.percent,
        pressure: tankParsedData.co2.pressure,
        status: tankParsedData.co2.percent !== null ? 'NORMAL' : 'NO_DATA'
      },
      joa_n2: {
        weight: tankParsedData.n2.weight,
        max_weight: 5000,
        percent: tankParsedData.n2.percent,
        pressure: tankParsedData.n2.pressure,
        status: tankParsedData.n2.percent !== null ? 'NORMAL' : 'NO_DATA'
      },
      joa_lpg_1: buildLpgTank(findTankPercent(['본델메인-A', '메인-A'])),
      joa_lpg_2: buildLpgTank(findTankPercent(['본델메인-B', '메인-B'])),
      joa_lpg_3: buildLpgTank(findTankPercent(['본델기숙사', '기숙사']))
    };

    console.log('최종 데이터:', JSON.stringify(finalData, null, 2));
    return finalData;

  } catch (err) {
    console.error('에러:', err.message);
    return null;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
      console.log('종료');
    }
  }
}

module.exports = { fetchJoatechGasData };