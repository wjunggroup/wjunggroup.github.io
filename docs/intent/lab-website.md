# 연구실 홈페이지 이전 및 리디자인: 작업 의도

- 확정일: 2026-12-21 (같은 날 범위 확장: People 시범 → 전체 페이지)
- 대상 사이트: https://www.wjunggroup.com (Sustainable Energy Materials Lab, 정우철 교수 연구실)
- 새 사이트: https://wjunggroup.github.io (GitHub 저장소 wjunggroup/wjunggroup.github.io)

## 목표 (Why)
- Wix 유료 사이트 요금을 없애려고 연구실 홈페이지를 자체 제작 사이트(무료 호스팅)로 옮긴다.
- 디자인은 지금보다 살짝 세련되게 다듬는다.

## 관리 대상 (Who)
- 코딩을 모르는 학생도 데이터 파일 한 곳만 고치면 구성원, 논문, 뉴스, 사진을 업데이트할 수 있어야 한다.

## 진행 상황
- [완료] People 페이지: A안(클래식, 2열 카드) 디자인, _data/people.yml 로 관리, GitHub Pages 배포
- [완료] 나머지 6개 페이지: Home, Research, News, Publications, Photo, Contact (2026-12-21 배포)
- [완료] 1차 피드백 반영 → 1차 완성본 (2026-12-22)
  - Research: 맨 위 3D 연료전지 장면, Thermochemical Catalysis 추가(3D 그림 새로 제작), Plastic Upcycling 삭제(더 이상 하지 않는 연구)
  - People: 교수님 정보 표시 오류 수정, Education 펼치기, 멤버별 Publications 링크
  - Publications: 검색(전체/제목/저자/저널), 논문별 TOC 그림, 표지 1.4배
  - Home: Lab News 밝은 디자인 + 클릭 시 해당 소식으로 이동, 헤더 한국어 부제 삭제
- [완료] 마무리 수정 (2026-12-22): Research 배너에 비전 문구, TOC 검은 띠 제거, People 인원 수 표시, 교수님 사진 교체
- [결정] Home 맨 위 슬라이드: 연구 분야로 고정 (저널 표지 버전은 _data/home.yml 의 hero: covers 로 언제든 전환 가능)
- [완료] Home 최신 논문 카드: 155번 PDF 첫 페이지, 157번 "Accepted" 표시
- [완료] Home 연구실 소개 영상 (원래 Wix 영상, 720p 26MB로 변환)
- [완료] 논문 저자 전체 이름으로 변경 (2016년 이후 136편, Crossref 등록 이름 기준). 157번은 미출판이라 약어 유지, 출판되거나 저자 명단을 받으면 교체하고 search_names 줄 삭제
- [완료] 전체 점검 (2026-12-22): 데이터 파일 검증, 내부 링크/앵커, 중복 ID, 이미지 대체텍스트, 스크립트 문법, 실제 사이트 7개 페이지 데스크톱/휴대폰 오류·가로넘침·3D·영상 재생 확인, Wix PDF 66개 접속 확인
- [완료] 논문 PDF 66개(약 200MB)를 `papers/<논문번호>.pdf`로 이전 (2026-12-23). 사이트가 Wix 주소를 더 이상 쓰지 않음
- [남은 일] 도메인 연결, 그다음 Wix 사이트 플랜 해지

## 나머지 페이지 결정 사항 (2026-12-21)
- 배너: 서울대 정문 사진, 모든 페이지 공통 (모션 배너는 _config.yml 설정으로 남겨둠)
- Home: 강기석 교수님 연구실(energylab.snu.ac.kr) 홈처럼 구성
  - 연구 분야 슬라이드 → 연구실 소개 → 최신 News 자동 표시 → 최신 논문 카드 자동 표시
- Publications: 저널 표지 갤러리 + 연도별 목록
- Photo: 기존 사진 전부 옮기기, 행사별 그리드, 연도별 묶음
- 수정사항은 6개 페이지를 모두 만든 뒤 한 번에 받는다.

## 연락처, 지도 (2026-12-22)
- Contact는 위치 두 곳을 따로 보여준다: 실험실 = 신소재공동연구소(131동), 교수님 오피스 = 33동 203호. 데이터는 `_data/lab.yml`의 `locations`.
- 모든 이메일 옆 복사 버튼은 `assets/js/site.js`가 자동으로 붙인다 (새 구성원도 이메일만 적으면 됨).

## 완료 기준 (Success)
- 7개 페이지가 https://wjunggroup.github.io 에서 모두 열리고, 지금 사이트의 내용이 빠짐없이 옮겨져 있다.
- 구성원, 뉴스, 논문, 사진을 추가할 때 각 데이터 파일만 수정하면 반영된다.

## 하지 않을 것 (Out of scope)
- 실제 도메인(wjunggroup.com) 연결과 Wix 해지: 전체 페이지 확정 뒤 별도로 진행
- 관리자 로그인 화면(CMS)
- 연구실 정체성(이름, 로고 등)이 바뀔 만큼 큰 디자인 변경

## 도메인 관련 메모 (미결정)
- wjunggroup.com 도메인은 사이트 플랜과 별도로 결제 중이고, 이 도메인으로 이메일은 쓰지 않는다.
- 선택지: (a) wjunggroup.com 유지 + GitHub Pages 연결 (연 1~2만 원)
  (b) 서울대 서브도메인 발급 후 외부 호스팅 연결 (비용 여부는 snunet@snu.ac.kr에 문의 필요)
