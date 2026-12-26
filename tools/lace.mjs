import sharp from 'sharp';const D='/home/user/player-piano/public/models/';
await sharp('veil.png').webp({quality:72}).toFile(D+'veil.webp');await sharp('lace.png').grayscale().resize(1536).webp({quality:76}).toFile(D+'lace.webp');await sharp('net.png').grayscale().webp({quality:80}).toFile(D+'net.webp');
