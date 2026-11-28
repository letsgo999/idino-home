# IDINO JEJU — 제주 펜션형 연수원 랜딩페이지

제주 서귀포시 안덕면 대평리 난드르에 위치한 펜션형 연수원 · Membership Boutique Stay **IDINO(아이디노)**의 반응형 랜딩페이지 및 실시간 예약·견적 페이지 소스입니다.

## 주요 구성
- `index.html`: 메인 랜딩페이지 (브랜드 소개, 차별화된 특징 3가지, 추천 숙박룸 4종 및 제휴/멤버십 요금 전환, 2026-2027 멤버십 가입 안내, 공간 갤러리 라이트박스, 영업시간 및 오시는 길)
- `reserve.html`: 객실 복수 선택 및 실시간 숙박·워크숍 대관 견적 계산 페이지
- `assets/css/style.css`: 베이지 & 브라운 톤 반응형 스타일시트 (데스크톱 · 모바일 대응)
- `assets/js/main.js`: 요금 전환, 모바일 메뉴, 갤러리 라이트박스, 계좌/주소 복사, 실시간 견적 계산 스크립트
- `assets/images/`: 아이디노 실제 외관·라운지·야외 수영장·해안 전경 사진

## 외부 예약 URL 연결 방법
`assets/js/main.js` 상단의 `EXTERNAL_BOOKING_URL` 상수에 외부 예약 URL을 입력하면 페이지 내 모든 예약 버튼이 해당 주소로 자동 연결됩니다. 비워두면 기본 내장 페이지(`reserve.html`)로 연결됩니다.

## GitHub Pages 배포
저장소 **Settings → Pages → Build and deployment**에서 `main` 브랜치의 `/ (root)`를 선택하면 별도 빌드 없이 정적 사이트로 바로 공개됩니다.
