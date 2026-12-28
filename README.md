# LAMPT Studio

React, TypeScript, Vite, Three.js, GSAP 기반의 단일 페이지 사이트입니다.

## GitHub Pages 배포

1. 이 README와 package.json, .github 폴더가 저장소 최상위에 오도록 준비합니다. ZIP을 사용한다면 압축을 풀고 숨김 파일을 포함해 옮깁니다. outputs 폴더 자체를 하위 디렉터리로 올리지 않습니다.
2. GitHub 저장소의 Settings → Pages → Build and deployment → Source에서 **GitHub Actions**를 선택합니다. 저장소에서 Actions 실행도 허용해야 합니다.
3. 공개할 코드와 에셋을 검토합니다. models/apollo_head.glb는 원본 보관용이며 배포에는 public/bust.bin을 사용합니다. 공개 저장소에 커밋한 원본은 사이트 배포와 별개로 공개됩니다. 데모 콘텐츠와 외부 링크 설정은 ARCHIVES.md를 참고합니다.
4. 배포 준비가 끝나면 main 브랜치에 푸시합니다. .github/workflows/pages.yml이 Node.js 24에서 npm ci, 타입 검사 및 Vite 빌드를 수행하고 dist만 배포합니다.
5. Actions → Deploy LAMPT Studio to Pages에서 실행 결과와 배포 URL을 확인합니다. 재배포하려면 Run workflow에서 main을 선택합니다.

기존 저장소가 있다면 해당 저장소의 작업 사본에서 변경 파일을 검토하고 커밋합니다. 빈 원격 저장소에 처음 연결하는 경우에만 다음 명령을 사용합니다. OWNER와 REPO를 실제 값으로 바꿉니다. 마지막 명령이 자동 배포를 시작합니다.

```sh
git init -b main
git remote add origin https://github.com/OWNER/REPO.git
git add .github .gitignore README.md ARCHIVES.md THIRD_PARTY_LICENSES.md index.html package.json package-lock.json tsconfig.json vite.config.ts src public scripts
git status
git commit -m "Prepare LAMPT Studio for GitHub Pages"
git push -u origin main
```

원본 GLB는 위 초기 커밋 목록에 포함되지 않습니다. scripts/apollo.mjs로 흉상을 다시 생성할 때만 로컬 models/apollo_head.glb가 필요합니다.

## 경로 및 새로고침

Actions가 GitHub Pages 설정에서 읽은 base_url을 PAGES_URL로 전달합니다. vite.config.ts가 이 주소에서 base와 canonical, og:url을 생성합니다. 프로젝트 사이트는 /REPO/를, 루트 사이트는 /를 사용합니다. 주소가 바뀌면 다시 빌드합니다.

현재 부서 전환은 URL을 바꾸지 않습니다. 새로고침하면 초기 Hero가 열립니다. 알 수 없는 경로는 GitHub Pages가 dist/404.html을 제공한 뒤 사이트 홈으로 복귀하며 쿼리와 해시는 유지합니다. 임의 경로의 첫 HTTP 응답은 404입니다.

공개 에셋은 public 아래에 두고 콘텐츠 설정에는 images/example.webp처럼 입력합니다. src/asset.ts가 배포 경로를 붙입니다. 외부 URL과 data URI는 그대로 사용합니다. HTML에는 %BASE_URL%을 사용합니다.

## 로컬 확인

Node.js 24에서 npm ci 후 npm run dev를 실행합니다. 기본 사이트는 npm run build 후 npm run preview로 확인합니다. GitHub Pages 하위 경로는 다음 PowerShell 예시로 테스트합니다.

```powershell
$env:PAGES_URL = 'https://OWNER.github.io/REPO/'
npm run build
npm run preview
```

터미널에 표시된 /REPO/ 주소를 엽니다. 로고와 파비콘, 부서별 파티클, 세 부서 진입, 턴테이블 장착 및 새로고침을 확인합니다. 종료 후 같은 터미널에서 Remove-Item Env:PAGES_URL로 테스트 설정을 해제합니다.

## 다국어 문구 관리

- `src/locales/en.json`, `ko.json`, `ja.json`에서 같은 키의 값을 수정합니다. 영어가 기본값이며 `{{category}}`, `{{n}}` 등의 변수 이름은 세 파일 모두 동일하게 유지합니다.
- 프로젝트 이름, 분류, 설명, 미디어 캡션은 `src/archive/`의 해당 데이터에 번역 키를 지정합니다. 선택 상태를 유지하려면 프로젝트 ID와 분류 키는 언어별로 바꾸지 않습니다.
- 첫 방문에는 브라우저 언어를 사용합니다. 직접 선택하면 `localStorage`의 `lampt.language`에 저장합니다. 브라우저 감지를 다시 테스트할 때는 이 키를 삭제하고 새로고침합니다.
- 초기 HTML의 제목과 설명은 영어 JSON에서 생성됩니다. 브라우저에서는 선택 언어에 맞춰 lang, title, description과 Open Graph 메타데이터가 갱신됩니다.
- Technologies 영문에는 Cozette를, 한글·가나·한자에는 Galmuri11을 사용합니다. 폰트 라이선스는 `public/fonts/`에 있습니다.
