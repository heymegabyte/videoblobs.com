import * as sharp from 'sharp';

async function run() {
    const metadata = await sharp('./test.jpg').metadata();
    console.log(metadata);
    sharp('./test.jpg')
    .resize(350, 200, {
        fit: sharp.fit.cover,
        position: sharp.strategy.entropy
    })
    .toFile('output.png');
}

run();