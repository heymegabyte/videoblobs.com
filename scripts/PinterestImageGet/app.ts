const puppeteer = require('puppeteer');



async function acquirePinterestImage(id: string, title: string, views: number, likes: number, dislikes: number, language: string = 'en') {
    const url = 'https://videoblobs.com/assets/html/pinterest-share.html'
        + '?id=' + id + '&title=' + title + '&views=' + views + '&likes=' + likes + '&dislikes=' + dislikes;
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    await page.setViewport({
        width: 600,
        height: 900
    });
    await page.setViewport({
        width: 600,
        height: 900
    });
    await page.goto(url);
    await new Promise(resolve => setTimeout(() => resolve(), 4000));
    await page.screenshot({ path: id + '-pinterest-' + language + '.png' });

    await browser.close();
}

acquirePinterestImage('--94trD_92w', 'Hey There You Homie', 105340004, 9, 1, 'en');
