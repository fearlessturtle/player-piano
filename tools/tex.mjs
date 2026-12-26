import sharp from 'sharp';const D='../public/models/';
await Promise.all([['g','girl'],['p','piano']].flatMap(([a,b])=>[
 sharp(a+'_Image_0.jpg').webp({quality:70}).toFile(D+b+'-color.webp'),
 sharp(a+'_Image_0.jpg').resize(2048).webp({quality:80}).toFile(D+b+'-color-2k.webp'),
 sharp(a+'_Image_1.png').removeAlpha().resize(1024).webp({quality:78}).toFile(D+b+'-rough.webp'),
 sharp(a+'_Image_2.png').removeAlpha().resize(2048).webp({quality:84}).toFile(D+b+'-normal.webp')]));
