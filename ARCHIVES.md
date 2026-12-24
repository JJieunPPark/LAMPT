# LAMPT Studio 부서 페이지 운영 안내

프로젝트 루트에서 npm ci 후 npm run dev로 개발 서버를 시작합니다. npm run build는 dist에 정적 사이트를 만듭니다. npm run preview로 빌드를 확인할 수 있습니다.

## 공통

공개 가능한 자료만 public 아래에 두고 /images/example.webp 같은 사이트 루트 기준 경로를 사용합니다. 개발용 예시는 실제 프로젝트, M6B1의 원작이나 발매 음반이 아닙니다. 각 파일에서 배열을 생성하는 예시 코드를 실제 배열로 교체합니다. 미디어와 외부 링크는 공개 권한과 출처를 확인한 자료를 사용합니다.

## Technologies

src/archive/projects.ts의 Project 타입을 따릅니다. category는 categories 항목과 일치시킵니다. media 배열의 src와 caption으로 원본 이미지와 설명을 등록합니다. 비교 이미지에는 Before, After, Rendering pass 등의 설명을 달고 영상 항목은 video를 true로 설정합니다. github.profile에 프로필 주소를, github.repositories에 프로젝트 id별 URL을 설정합니다. 비어 있으면 링크가 생성되지 않습니다.

## Arts

src/archive/works.ts의 works에 한 점 이상 등록합니다. original은 갤러리와 상세 감상에서 함께 사용하며 process는 러프와 작업 과정을 순서대로 담습니다. demo 속성을 제거한 후 author, year, rights, related를 실제 정보로 채웁니다. 갤러리에는 동일 출처에서 제공하는 이미지가 적합합니다. 외부 서버의 이미지는 WebGL의 CORS 허용이 필요합니다. Apollo 출처는 작품 데이터와 독립적으로 유지됩니다.

## Sounds

src/archive/albums.ts의 albums에 한 장 이상 등록합니다. 테스트 음반을 교체할 때 demo를 제거합니다. cover와 label은 정사각형 이미지 경로입니다. label이 빈 문자열이면 cover를 사용합니다. tracks에는 title, audio를 입력하며 트랙 주소가 없으면 앨범 audio를 사용합니다. 둘 다 비어 있으면 무음으로 동작합니다. 오디오가 있을 경우 LP 장착 후 사용자가 재생 버튼으로 시작합니다. Spotify와 YouTube 주소가 등록되면 외부 링크가 표시됩니다.

회전판과 톤암의 노드 번호는 제공된 turntable.glb 전용입니다. 원본 및 런타임 변경 내역은 THIRD_PARTY_LICENSES.md와 public/credits.txt를 참조합니다.
