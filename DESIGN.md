# 유튜브 쇼츠 자동 채널 설계

- **목적:** 생활 지식·트렌드로 궁금증을 만들고 풀어 주는 쇼츠를 하루 2편 자동 게시
- **편성(한국 시간):** 12시쯤 생활 지식, 19시쯤 트렌드·궁금증
- **형식:** 1080x1920, 25~40초. 사건 발생(0~3초) → 캐릭터의 엉뚱한 시도 → 반전과 이유 → 웃긴 마무리
- **화면:** 연구원 캐릭터가 사건을 겪으며 답을 찾는 3D 애니메이션(three.js) + 큰 자막. 유료 AI 영상은 쓰지 않음
- **음성:** Supertonic 3, 후보 1번 목소리(sid 5, 속도 1.25)로 확정. 무료, 컨테이너 안에서 실행. 영상과 설명에 AI 음성 사용을 표시
- **정확성:** 출처 2곳 이상, 다룬 주제 기록으로 중복 방지. 건강·투자 조언 제외
- **검수:** 첫 1주는 승인 후 게시, 이후 자동

## 검토한 업로드 방식
1. **Windsor.ai 커넥터 (1순위):** 공개 URL·100MB 이하 영상 필요. 2026-12-30 비공개 업로드 성공
2. **YouTube Data API 직접 연동 (대안):** 중간 서비스 없음. Google Cloud 설정과 토큰 보관 필요

## 남은 일
- Windsor.ai 체험 종료 후에도 업로드되는지 확인
- 예약 작업 2개 등록

## 샘플 1 출처 (검색 요약으로 확인)
- https://www.afar.com/magazine/why-airplane-windows-have-tiny-holes
- https://www.airhelp.com/en-int/blog/airplane-window-hole/
- https://blog.klm.com/there-is-a-hole-in-the-window/
