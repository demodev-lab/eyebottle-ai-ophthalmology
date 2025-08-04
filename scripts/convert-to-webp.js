const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/**
 * 이미지를 WebP 포맷으로 변환하는 스크립트
 * 기존 이미지는 유지하고 WebP 버전을 추가로 생성
 */

const INPUT_DIR = path.join(__dirname, '../public/assets');
const SUPPORTED_FORMATS = ['.jpg', '.jpeg', '.png'];
const WEBP_QUALITY = 80;

async function convertImageToWebP(filePath) {
  try {
    const ext = path.extname(filePath).toLowerCase();
    const basename = path.basename(filePath, ext);
    const dirname = path.dirname(filePath);
    const webpPath = path.join(dirname, `${basename}.webp`);

    // WebP 파일이 이미 존재하면 스킵
    if (fs.existsSync(webpPath)) {
      console.log(`⏭️ 이미 존재함: ${webpPath}`);
      return;
    }

    await sharp(filePath)
      .webp({ quality: WEBP_QUALITY, effort: 6 })
      .toFile(webpPath);

    const originalSize = fs.statSync(filePath).size;
    const webpSize = fs.statSync(webpPath).size;
    const reduction = ((originalSize - webpSize) / originalSize * 100).toFixed(1);

    console.log(`✅ 변환 완료: ${path.relative(INPUT_DIR, filePath)}`);
    console.log(`   📊 크기 변화: ${(originalSize / 1024).toFixed(1)}KB → ${(webpSize / 1024).toFixed(1)}KB (${reduction}% 감소)`);
  } catch (error) {
    console.error(`❌ 변환 실패: ${filePath}`, error.message);
  }
}

async function findAndConvertImages(dir) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      await findAndConvertImages(filePath);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (SUPPORTED_FORMATS.includes(ext)) {
        await convertImageToWebP(filePath);
      }
    }
  }
}

async function main() {
  console.log('🚀 WebP 변환 시작...');
  console.log(`📁 대상 디렉토리: ${INPUT_DIR}`);
  console.log(`🎯 품질 설정: ${WEBP_QUALITY}%`);
  console.log('');

  try {
    await findAndConvertImages(INPUT_DIR);
    console.log('');
    console.log('🎉 WebP 변환 완료!');
  } catch (error) {
    console.error('❌ 변환 중 오류 발생:', error);
    process.exit(1);
  }
}

main();